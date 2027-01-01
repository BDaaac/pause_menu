package main

import (
	"encoding/binary"
	"os"
	"path/filepath"
	"regexp"
	"strconv"
	"strings"
	"sync"
	"time"
	"unsafe"

	"golang.org/x/sys/windows"
	"golang.org/x/sys/windows/registry"
)

func itoa(n int) string { return strconv.Itoa(n) }

/* ---------- windows ---------- */

type topWin struct {
	hwnd  uintptr
	pid   uint32
	exe   string
	Title string
	App   string
	Min   bool
}

var (
	listMu  sync.Mutex
	listOut []topWin
	listCB  = windows.NewCallback(func(h, _ uintptr) uintptr {
		if v, _, _ := u32.NewProc("IsWindowVisible").Call(h); v == 0 {
			return 1
		}
		if o, _, _ := u32.NewProc("GetWindow").Call(h, 4); o != 0 {
			return 1
		}
		var cloaked uint32
		dwm.NewProc("DwmGetWindowAttribute").Call(h, 14, uintptr(unsafe.Pointer(&cloaked)), 4)
		ex, _, _ := u32.NewProc("GetWindowLongW").Call(h, ^uintptr(19))
		if cloaked != 0 || ex&0x80 != 0 || ex&0x08000000 != 0 {
			return 1
		}
		var cls [64]uint16
		u32.NewProc("GetClassNameW").Call(h, uintptr(unsafe.Pointer(&cls[0])), 64)
		switch windows.UTF16ToString(cls[:]) {
		case "Progman", "WorkerW", "Shell_TrayWnd", "Shell_SecondaryTrayWnd":
			return 1
		}
		var t [512]uint16
		n, _, _ := u32.NewProc("InternalGetWindowText").Call(h, uintptr(unsafe.Pointer(&t[0])), 512) // never blocks on a hung window
		if n == 0 {
			return 1
		}
		w := topWin{hwnd: h, Title: windows.UTF16ToString(t[:])}
		u32.NewProc("GetWindowThreadProcessId").Call(h, uintptr(unsafe.Pointer(&w.pid)))
		if w.pid == uint32(os.Getpid()) {
			return 1
		}
		ic, _, _ := u32.NewProc("IsIconic").Call(h)
		w.Min = ic != 0
		listOut = append(listOut, w)
		return 1
	})
)

// topWindows lists the windows a person can switch to, front to back.
func topWindows(ps map[uint32]proc) []topWin {
	listMu.Lock()
	listOut = nil
	u32.NewProc("EnumWindows").Call(listCB, 0)
	out := listOut
	listMu.Unlock()
	for i := range out {
		w := &out[i]
		w.exe = exeOf(ps[w.pid])
		w.App = appName(w.exe, "")
		if strings.EqualFold(filepath.Base(w.exe), "applicationframehost.exe") {
			w.App = w.Title
		}
	}
	return out
}

func focusWindow(h uintptr) {
	if ic, _, _ := u32.NewProc("IsIconic").Call(h); ic != 0 {
		u32.NewProc("ShowWindow").Call(h, 9)
	}
	u32.NewProc("SetForegroundWindow").Call(h)
}

/* ---------- starting programs ---------- */

func start(verb, file, args, dir string) bool {
	opt := func(s string) uintptr {
		if s == "" {
			return 0
		}
		return s16(s)
	}
	ok := false
	withCOM(func() {
		r, _, _ := shell.NewProc("ShellExecuteW").Call(0, opt(verb), s16(file), opt(args), opt(dir), 1)
		ok = r > 32
	})
	return ok
}

// aumid is the store identity of a running program, empty for ordinary ones.
func aumid(pid uint32) string {
	h, err := windows.OpenProcess(0x1000, false, pid)
	if err != nil {
		return ""
	}
	defer windows.CloseHandle(h)
	b := make([]uint16, 256)
	n := uint32(len(b))
	if r, _, _ := k32.NewProc("GetApplicationUserModelId").Call(uintptr(h), uintptr(unsafe.Pointer(&n)), uintptr(unsafe.Pointer(&b[0]))); r != 0 {
		return ""
	}
	return windows.UTF16ToString(b)
}

/* ---------- programs on the taskbar ---------- */

type actT struct {
	Label string `json:"label"`
	Kind  string `json:"kind"` // open, close, or a verb for ShellExecute with file and args
	file  string
	args  string
}
type appT struct {
	Name   string  `json:"name"`
	Mem    float64 `json:"mem"` // GB
	Wins   int     `json:"wins"`
	Run    bool    `json:"run"`
	Acts   []actT  `json:"acts"`
	launch string
	home   string // folder of the program, lower case
	hwnds  []uintptr
}

func shortcutTarget(lnk string) (path string) {
	withCOM(func() {
		l := create("{00021401-0000-0000-C000-000000000046}", "{000214F9-0000-0000-C000-000000000046}")
		if l == nil {
			return
		}
		defer l.free()
		f := l.query("{0000010B-0000-0000-C000-000000000046}")
		if f == nil {
			return
		}
		defer f.free()
		if f.call(5, s16(lnk), 0) != 0 {
			return
		}
		var b [1024]uint16
		l.call(3, uintptr(unsafe.Pointer(&b[0])), 1024, 0, 0)
		path = windows.UTF16ToString(b[:])
	})
	return
}

var reAumid = regexp.MustCompile(`[A-Za-z0-9.\-]{3,}_[a-z0-9]{13}![A-Za-z0-9.\-_]+`)

type pinT struct{ name, launch, exe, family string }

var (
	pinMu    sync.Mutex
	pinBlob  string
	pinCache []pinT
)

// pinned reads the taskbar pins in their order on the screen.
func pinned() []pinT {
	k, err := registry.OpenKey(registry.CURRENT_USER, `Software\Microsoft\Windows\CurrentVersion\Explorer\Taskband`, registry.QUERY_VALUE)
	if err != nil {
		return nil
	}
	defer k.Close()
	b, _, err := k.GetBinaryValue("Favorites")
	if err != nil {
		return nil
	}
	pinMu.Lock()
	defer pinMu.Unlock()
	if string(b) == pinBlob {
		return pinCache
	}
	dir := filepath.Join(os.Getenv("APPDATA"), `Microsoft\Internet Explorer\Quick Launch\User Pinned\TaskBar`)
	links, _ := os.ReadDir(dir)
	var out []pinT
	for o := 0; o+5 <= len(b) && b[o] != 0xff; {
		n := int(binary.LittleEndian.Uint32(b[o+1:]))
		if n <= 0 || o+5+n > len(b) {
			break
		}
		seg := b[o+5 : o+5+n]
		o += 5 + n
		p := pinT{}
		for shift := 0; shift < 2 && p.launch == ""; shift++ { // text inside may start at an odd byte
			u := make([]uint16, (len(seg)-shift)/2)
			for i := range u {
				u[i] = binary.LittleEndian.Uint16(seg[shift+i*2:])
			}
			s := string(utf16runes(u))
			for _, l := range links {
				m := l.Name()
				f := filepath.Join(dir, m)
				if len(strings.TrimSuffix(m, ".lnk")) > len(p.name) && strings.HasSuffix(m, ".lnk") && strings.Contains(s, m) {
					p = pinT{name: strings.TrimSuffix(m, ".lnk"), launch: f, exe: shortcutTarget(f)}
					if strings.EqualFold(m, "File Explorer.lnk") {
						p.name = tr("Проводник", "File Explorer")
					}
				}
			}
			if a := reAumid.FindString(s); a != "" && p.launch == "" {
				p = pinT{name: storeName(a), launch: `shell:AppsFolder\` + a, family: strings.SplitN(a, "!", 2)[0]}
			}
		}
		if p.launch != "" {
			out = append(out, p)
		}
	}
	pinBlob, pinCache = string(b), out
	return out
}

func utf16runes(u []uint16) []rune {
	r := make([]rune, len(u))
	for i, c := range u {
		r[i] = rune(c)
	}
	return r
}

// storeName asks Windows for the title of a store program.
func storeName(id string) (name string) {
	withCOM(func() {
		var it *comObj
		if r, _, _ := shell.NewProc("SHCreateItemFromParsingName").Call(s16(`shell:AppsFolder\`+id), 0, uintptr(unsafe.Pointer(guid("{43826D1E-E718-42EE-BC55-A1E261C37BFE}"))), uintptr(unsafe.Pointer(&it))); r != 0 {
			return
		}
		defer it.free()
		var p *uint16
		if it.call(5, 0, uintptr(unsafe.Pointer(&p))) == 0 {
			name = taskStr(p)
		}
	})
	if name == "" {
		name = strings.SplitN(id, "_", 2)[0]
		name = name[strings.LastIndex(name, ".")+1:]
	}
	return
}

// taskbarApps: what is pinned, then Firefox and Claude, which always live on this taskbar. No calculator.
func taskbarApps(ps map[uint32]proc, ws []topWin) []appT {
	pins := pinned()
	has := func(s string) bool {
		for _, p := range pins {
			if strings.Contains(strings.ToLower(p.exe+p.family), s) {
				return true
			}
		}
		return false
	}
	list := append([]pinT{}, pins...)
	if !has("firefox") {
		for _, d := range []string{os.Getenv("ProgramFiles"), os.Getenv("ProgramFiles(x86)"), filepath.Join(os.Getenv("LOCALAPPDATA"))} {
			if f := filepath.Join(d, `Mozilla Firefox\firefox.exe`); d != "" && exists(f) {
				list = append(list, pinT{name: "Firefox", launch: f, exe: f})
				break
			}
		}
	}
	if !has("claude") {
		if n := storeName("Claude_pzs8sxrjxfjjc!Claude"); n == "Claude" {
			list = append(list, pinT{name: n, launch: `shell:AppsFolder\Claude_pzs8sxrjxfjjc!Claude`, family: "Claude_pzs8sxrjxfjjc"})
		}
	}
	var out []appT
	for _, p := range list {
		if strings.Contains(p.family, "WindowsCalculator") || len(out) == 8 {
			continue
		}
		a := appT{Name: p.name, launch: p.launch}
		in := func(string) bool { return false }
		switch {
		case p.family != "":
			i := strings.LastIndex(p.family, "_")
			pre, post := strings.ToLower(`\windowsapps\`+p.family[:i]+"_"), strings.ToLower(p.family[i:]+`\`)
			in = func(e string) bool { return strings.Contains(e, pre) && strings.Contains(e, post) }
		case strings.EqualFold(filepath.Base(p.exe), "explorer.exe"):
			in = func(e string) bool { return e == strings.ToLower(p.exe) }
		case p.exe != "":
			a.home = strings.ToLower(filepath.Dir(p.exe)) + `\`
			in = func(e string) bool { return strings.HasPrefix(e, a.home) && !strings.Contains(e, `\steamapps\`) }
		}
		var ws64 int64
		for _, q := range ps {
			if in(strings.ToLower(exeOf(q))) {
				a.Run = true
				ws64 += q.ws
			}
		}
		a.Mem = float64(ws64) / gb
		for _, w := range ws {
			if in(strings.ToLower(w.exe)) {
				a.hwnds = append(a.hwnds, w.hwnd)
			}
		}
		a.Wins = len(a.hwnds)
		first := tr("Запустить", "Start")
		if a.Wins > 0 {
			first = tr("Перейти к окну", "Switch to window")
		} else if a.Run {
			first = tr("Открыть окно", "Open window")
		}
		a.Acts = append(a.Acts, actT{Label: first, Kind: "open"})
		a.Acts = append(a.Acts, appExtras(p)...)
		if a.Wins > 0 {
			a.Acts = append(a.Acts, actT{Label: tr("Закрыть", "Close"), Kind: "close"})
		}
		out = append(out, a)
	}
	return out
}

func appExtras(p pinT) []actT {
	base := strings.ToLower(filepath.Base(p.exe))
	switch {
	case base == "firefox.exe":
		return []actT{{tr("Новое окно", "New window"), "open_", p.exe, "-new-window about:home"}, {tr("Приватное окно", "Private window"), "open_", p.exe, "-private-window"}}
	case strings.HasPrefix(p.family, "Microsoft.WindowsTerminal"):
		return []actT{{tr("Новое окно", "New window"), "open_", wtPath(), "-w new"}, {tr("От администратора", "As administrator"), "runas", wtPath(), ""}}
	case base == "steam.exe":
		return []actT{{tr("Библиотека", "Library"), "open_", "steam://open/games", ""}, {tr("Друзья", "Friends"), "open_", "steam://open/friends", ""}}
	case strings.HasPrefix(base, "playnite"):
		if f := filepath.Join(filepath.Dir(p.exe), "Playnite.FullscreenApp.exe"); exists(f) {
			return []actT{{tr("На весь экран", "Full screen"), "open_", f, ""}}
		}
	case strings.HasPrefix(p.family, "Claude_"):
		return []actT{{tr("Claude Code в терминале", "Claude Code in terminal"), "open_", wtPath(), "cmd /k claude"}}
	}
	return nil
}

func exists(f string) bool { _, err := os.Stat(f); return err == nil }
func wtPath() string {
	if f := filepath.Join(os.Getenv("LOCALAPPDATA"), `Microsoft\WindowsApps\wt.exe`); f != "" {
		return f
	}
	return "wt.exe"
}

func (a appT) run(i int) string {
	if i < 0 || i >= len(a.Acts) {
		return tr("Нет такого действия", "There is no such action")
	}
	x := a.Acts[i]
	switch x.Kind {
	case "open":
		if len(a.hwnds) > 0 {
			afterHide(func() { focusWindow(a.hwnds[0]) })
			return "close"
		}
		afterHide(func() { go start("", a.launch, "", "") })
	case "close":
		for _, h := range a.hwnds {
			u32.NewProc("PostMessageW").Call(h, 0x10, 0, 0)
		}
		return tr("Закрываю ", "Closing ") + a.Name
	default:
		verb := ""
		if x.Kind == "runas" {
			verb = "runas"
		}
		afterHide(func() { go start(verb, x.file, x.args, "") })
	}
	return "close"
}

/* ---------- saved workplaces ---------- */

type savedWin struct {
	Exe, Aumid, Title, App string
	Place                  [11]int32 // WINDOWPLACEMENT
}
type savedDesk struct {
	Name string
	Time int64
	Wins []savedWin
}

func placement(h uintptr) (p [11]int32) {
	p[0] = 44
	u32.NewProc("GetWindowPlacement").Call(h, uintptr(unsafe.Pointer(&p[0])))
	return
}

func snapshotDesk(ws []topWin) savedDesk {
	d := savedDesk{Time: time.Now().Unix()}
	seen := map[string]bool{}
	var names []string
	for _, w := range ws {
		if w.exe == "" {
			continue
		}
		d.Wins = append(d.Wins, savedWin{w.exe, aumid(w.pid), w.Title, w.App, placement(w.hwnd)})
		if !seen[w.App] && len(names) < 3 {
			seen[w.App] = true
			names = append(names, w.App)
		}
	}
	d.Name = strings.Join(names, ", ")
	return d
}

// match pairs saved windows with open ones of the same program, the same title first.
func match(d savedDesk, ws []topWin, used map[uintptr]bool, done map[int]bool) (pairs map[int]uintptr) {
	pairs = map[int]uintptr{}
	for _, exact := range []bool{true, false} {
		for i, s := range d.Wins {
			if done[i] || pairs[i] != 0 {
				continue
			}
			for _, w := range ws {
				same := strings.EqualFold(filepath.Base(w.exe), filepath.Base(s.Exe)) // the folder of a store program changes with updates
				if !used[w.hwnd] && same && (!exact || w.Title == s.Title) {
					pairs[i], used[w.hwnd] = w.hwnd, true
					break
				}
			}
		}
	}
	return
}

// restoreDesk puts open windows back and starts the programs that are missing.
func restoreDesk(d savedDesk) {
	used, done, began := map[uintptr]bool{}, map[int]bool{}, map[string]bool{}
	apply := func(first bool) {
		pairs := match(d, topWindows(processes()), used, done)
		for i := len(d.Wins) - 1; i >= 0; i-- { // back to front keeps the order of the windows
			h := pairs[i]
			if h == 0 {
				continue
			}
			done[i] = true
			p := d.Wins[i].Place
			if p[2] == 2 {
				p[2] = 7 // minimized, without taking the focus
			}
			u32.NewProc("SetWindowPlacement").Call(h, uintptr(unsafe.Pointer(&p[0])))
			if first && p[2] != 7 {
				u32.NewProc("SetWindowPos").Call(h, 0, 0, 0, 0, 0, 0x13)
			}
		}
	}
	apply(true)
	for i, s := range d.Wins {
		if k := strings.ToLower(filepath.Base(s.Exe)); !done[i] && !began[k] {
			began[k] = true
			if s.Aumid != "" {
				start("", `shell:AppsFolder\`+s.Aumid, "", "")
			} else if exists(s.Exe) {
				start("", s.Exe, "", "")
			}
		}
	}
	for t := time.Now(); len(began) > 0 && len(done) < len(d.Wins) && time.Since(t) < 20*time.Second; {
		time.Sleep(700 * time.Millisecond)
		apply(false)
	}
}

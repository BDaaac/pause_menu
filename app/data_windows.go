package main

import (
	"encoding/json"
	"net/http"
	"os"
	"path/filepath"
	"strconv"
	"strings"
	"sync"
	"time"
	"unsafe"

	"golang.org/x/sys/windows"
)

// everything the nine sections show, collected anew each time the menu opens
type winT struct {
	Title string `json:"title"`
	App   string `json:"app"`
	Min   bool   `json:"min"`
	Pic   int    `json:"pic"` // number of its picture in the menu, -1 without one
	hwnd  uintptr
}
type deskT struct {
	Name  string `json:"name"`
	Time  int64  `json:"time"`
	Count int    `json:"count"`
}
type dataT struct {
	Lang   string   `json:"lang"`
	Host   string   `json:"host"`
	Load   loadT    `json:"load"`
	Sound  soundT   `json:"sound"`
	Mic    soundT   `json:"mic"`
	Bright int      `json:"bright"`
	Net    string   `json:"net"`
	Files  []fileT  `json:"files"`
	Devs   []devT   `json:"devs"`
	Apps   []appT   `json:"apps"`
	Agents []agentT `json:"agents"`
	Wins   []winT   `json:"wins"`
	Desks  []*deskT `json:"desks"`
	Back   string   `json:"back"` // the window to return to
	BackA  string   `json:"backApp"`
	Took   []int64  `json:"took"` // ms spent on each part
}

var (
	dataMu  sync.Mutex
	data    dataT
	dataOK  chan struct{} // closed when the current collection is ready
	deskWin []topWin
	hideMu  sync.Mutex
	hideFn  func()
)

// afterHide runs f once the menu has left the screen, instead of returning to the previous window.
func afterHide(f func()) { hideMu.Lock(); hideFn = f; hideMu.Unlock() }
func takeHide() func()   { hideMu.Lock(); defer hideMu.Unlock(); f := hideFn; hideFn = nil; return f }

// collect starts gathering. capt are the windows whose pictures the menu has, prev is the window in use.
func collect(capt []winInfo, prev uintptr) {
	ready := make(chan struct{})
	dataMu.Lock()
	dataOK = ready
	dataMu.Unlock()
	go func() {
		t := time.Now()
		load.restart()
		var d dataT
		d.Lang = langCode()
		d.Host, _ = os.Hostname()
		ps := processes()
		ws := topWindows(ps)
		var wg sync.WaitGroup
		parts := []func(){
			func() { withCOM(func() { d.Sound = readSound(0); d.Mic = readSound(1) }); d.Devs = devices(d.Sound) },
			func() { withCOM(func() { d.Net = network() }) },
			func() { d.Bright = brightness() },
			func() { d.Files = downloads() },
			func() { d.Agents = agents() },
			func() { d.Apps = taskbarApps(ps, ws) },
			func() { d.Desks = deskList() },
		}
		d.Took = make([]int64, len(parts)+1)
		for i, f := range parts {
			wg.Add(1)
			go func() { defer wg.Done(); f(); d.Took[i] = time.Since(t).Milliseconds() }()
		}
		for _, w := range ws {
			x := winT{w.Title, w.App, w.Min, -1, w.hwnd}
			for _, c := range capt {
				if c.hwnd == w.hwnd {
					x.Pic = c.ID
				}
			}
			d.Wins = append(d.Wins, x)
			if w.hwnd == prev {
				d.Back, d.BackA = w.Title, w.App
			}
		}
		wg.Wait()
		d.Load = load.read()
		d.Took[len(parts)] = time.Since(t).Milliseconds()
		dataMu.Lock()
		data, deskWin = d, ws
		dataMu.Unlock()
		close(ready)
	}()
}

func deskList() []*deskT {
	out := []*deskT{}
	for _, d := range loadDesks() {
		if d == nil {
			out = append(out, nil)
			continue
		}
		out = append(out, &deskT{d.Name, d.Time, len(d.Wins)})
	}
	return out
}

func reply(w http.ResponseWriter, v any) {
	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(v)
}

// serveData answers the data requests of the page; false: not one of them.
func serveData(w http.ResponseWriter, r *http.Request, p string) bool {
	switch {
	case p == "data":
		dataMu.Lock()
		c := dataOK
		dataMu.Unlock()
		if c != nil {
			select {
			case <-c:
			case <-time.After(8 * time.Second):
			}
		}
		dataMu.Lock()
		defer dataMu.Unlock()
		reply(w, data)
	case p == "load":
		var s, m soundT
		withCOM(func() { s, m = readSound(0), readSound(1) })
		reply(w, map[string]any{"load": load.read(), "sound": s, "mic": m, "bright": brightness()})
	case strings.HasPrefix(p, "thumb/"):
		n, _ := strconv.Atoi(p[6:])
		if n < 0 || n >= slots {
			w.WriteHeader(404)
			return true
		}
		b, err := os.ReadFile(thumbPath(n))
		if err != nil {
			w.WriteHeader(404)
			return true
		}
		w.Header().Set("Content-Type", "image/jpeg")
		w.Write(b)
	case strings.HasPrefix(p, "do/"):
		if r.Method != "POST" {
			w.WriteHeader(405)
			return true
		}
		n := func(k string) int { v, err := strconv.Atoi(r.URL.Query().Get(k)); return pickInt(err == nil, v, -1) }
		done := false
		note := do(p[3:], n("i"), n("a"), &done)
		out := map[string]any{"note": note, "ok": done}
		if note == "close" {
			out = map[string]any{"close": true}
		}
		reply(w, out)
	default:
		return false
	}
	return true
}

func pickInt(c bool, a, b int) int {
	if c {
		return a
	}
	return b
}

// do runs an action of the menu on item i of the data the page shows. Returns a note, or "close" to leave the menu.
// done is set where the page must know that the action succeeded, whatever the language of the note.
func do(what string, i, a int, done *bool) string {
	dataMu.Lock()
	d := data
	ws := deskWin
	dataMu.Unlock()
	open := func(file, args string) string { afterHide(func() { go start("", file, args, "") }); return "close" }
	switch what {
	case "volume":
		setVolume(min(100, max(0, i)))
		return ""
	case "bright":
		if !setBrightness(min(100, max(0, i))) {
			return tr("Яркость этого экрана нельзя менять отсюда", "The brightness of this screen cannot be changed from here")
		}
		return ""
	case "mute":
		setMute(0, i == 1)
		return ""
	case "mic":
		setMute(1, i == 1)
		return ""
	case "lang":
		*done = setLang(i == 1)
		// names and actions are gathered in one language, so gather them again
		mu.Lock()
		capt := wins
		mu.Unlock()
		collect(capt, prevFg)
		if !*done {
			*done = true
			return tr("Язык изменён, но не сохранился", "The language is changed, but not saved")
		}
		return ""
	case "net":
		return open("ms-settings:network-status", "")
	case "status":
		if i == 3 {
			return open("ms-settings:storagesense", "")
		}
		if i == 4 {
			return open("ms-settings:powersleep", "")
		}
		return open("taskmgr.exe", "")
	case "device":
		if u := []string{"ms-settings:sound", "ms-settings:mousetouchpad", "ms-settings:typing", "ms-settings:display", "ms-settings:bluetooth"}; i >= 0 && i < len(u) {
			return open(u[i], "")
		}
	case "file":
		if i < 0 || i >= len(d.Files) {
			break
		}
		f := d.Files[i]
		if !exists(f.path) {
			return tr("Этого файла уже нет", "This file is gone")
		}
		switch a {
		case 0:
			return open(f.path, "")
		case 1:
			return open("explorer.exe", `/select,"`+f.path+`"`)
		case 2:
			if recycle(f.path) {
				*done = true
				return tr("В корзине: ", "In the Recycle Bin: ") + filepath.Base(f.path)
			}
			return tr("Файл остался на месте", "The file was not moved")
		}
	case "app":
		if i >= 0 && i < len(d.Apps) {
			return d.Apps[i].run(a)
		}
	case "agent":
		if i >= 0 && i < len(d.Agents) {
			return d.Agents[i].run(a)
		}
	case "window":
		if i < 0 || i >= len(d.Wins) {
			break
		}
		h := d.Wins[i].hwnd
		switch a {
		case 0:
			afterHide(func() { focusWindow(h) })
			return "close"
		case 1:
			u32.NewProc("ShowWindowAsync").Call(h, 7)
			return tr("Свёрнуто: ", "Minimized: ") + d.Wins[i].App
		case 2:
			u32.NewProc("PostMessageW").Call(h, 0x10, 0, 0)
			return tr("Закрываю: ", "Closing: ") + d.Wins[i].App
		}
	case "save":
		if i >= 0 && i < slots {
			mu.Lock()
			s := shot
			mu.Unlock()
			if e := saveDesk(i, ws, s); e != "" {
				return e
			}
			l := deskList()
			dataMu.Lock()
			data.Desks = l
			dataMu.Unlock()
			*done = true
			return tr("Сохранено в слот ", "Saved to slot ") + itoa(i+1)
		}
	case "restore":
		if i >= 0 && i < slots {
			if s := loadDesks()[i]; s != nil {
				afterHide(func() { go restoreDesk(*s) })
				return "close"
			}
			return tr("Этот слот пуст", "This slot is empty")
		}
	case "lock":
		afterHide(func() { u32.NewProc("LockWorkStation").Call() })
		return "close"
	case "sleep":
		afterHide(func() { go sleepNow() })
		return "close"
	}
	return tr("Этого больше нет, открой меню заново", "This is gone, open the menu again")
}

func sleepNow() {
	time.Sleep(400 * time.Millisecond)
	var t windows.Token
	if windows.OpenProcessToken(windows.CurrentProcess(), windows.TOKEN_ADJUST_PRIVILEGES|windows.TOKEN_QUERY, &t) == nil {
		defer t.Close()
		tp := windows.Tokenprivileges{PrivilegeCount: 1}
		if windows.LookupPrivilegeValue(nil, windows.StringToUTF16Ptr("SeShutdownPrivilege"), &tp.Privileges[0].Luid) == nil {
			tp.Privileges[0].Attributes = windows.SE_PRIVILEGE_ENABLED
			windows.AdjustTokenPrivileges(t, false, &tp, uint32(unsafe.Sizeof(tp)), nil, nil)
		}
	}
	if r, _, _ := powrprof.NewProc("SetSuspendState").Call(0, 0, 0); r&0xff == 0 {
		// laptops with modern standby fall asleep once the screen is off
		u32.NewProc("PostMessageW").Call(hwndMain, 0x112, 0xF170, 2)
	}
}

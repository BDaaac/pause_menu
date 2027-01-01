// PAUSE: game-style pause menu overlay for Windows.
package main

import (
	"crypto/rand"
	"embed"
	"encoding/binary"
	"encoding/hex"
	"encoding/json"
	"fmt"
	"io/fs"
	"net"
	"net/http"
	"os"
	"path/filepath"
	"runtime"
	"strconv"
	"strings"
	"sync"
	"sync/atomic"
	"time"
	"unsafe"

	"github.com/jchv/go-webview2/pkg/edge"
	"golang.org/x/sys/windows"
)

//go:embed web
var webFS embed.FS

var (
	u32 = windows.NewLazySystemDLL("user32.dll")
	g32 = windows.NewLazySystemDLL("gdi32.dll")
	k32 = windows.NewLazySystemDLL("kernel32.dll")
	dwm = windows.NewLazySystemDLL("dwmapi.dll")
)

type rect struct{ L, T, R, B int32 }
type point struct{ X, Y int32 }
type msgT struct {
	Hwnd    uintptr
	Message uint32
	W, L    uintptr
	Time    uint32
	Pt      point
	Private uint32
}
type monInfo struct {
	Size          uint32
	Monitor, Work rect
	Flags         uint32
}
type wndClass struct {
	Size, Style            uint32
	Proc                   uintptr
	ClsExtra, WndExtra     int32
	Inst, Icon, Cursor, Bg uintptr
	Menu, Name             *uint16
	IconSm                 uintptr
}
type bmi struct {
	Size          uint32
	W, H          int32
	Planes, Bits  uint16
	Comp, SizeImg uint32
	Xp, Yp        int32
	Used, Imp     uint32
	Pal           uint32
}

const (
	wmApp    = 0x8000
	appShown = wmApp + 1
	appHide  = wmApp + 2
	appTray  = wmApp + 3
	appKey   = wmApp + 4
	offX     = -32000
)

type img struct {
	W, H int
	Pix  []byte // RGBA, bottom-up
}
type winInfo struct {
	ID   int  `json:"id"`
	Rect rect `json:"rect"` // relative to monitor
	hwnd uintptr
}

var (
	hwndMain uintptr
	web      *edge.Chromium
	token    string
	mon      rect
	monH     uintptr
	open     atomic.Bool
	pending  atomic.Bool
	session  atomic.Int64
	prevFg   uintptr
	mu       sync.Mutex
	shot     *img
	wins     []winInfo
	winImgs  map[int]chan *img
	shownAt  time.Time
	pressAt  time.Time
)

var strs sync.Map // string -> *uint16

// s16 gives the address of a string for Windows. Strings are kept, or the garbage collector could free one in use.
func s16(s string) uintptr {
	p, ok := strs.Load(s)
	if !ok {
		n, err := windows.UTF16PtrFromString(s)
		if err != nil {
			return 0
		}
		p, _ = strs.LoadOrStore(s, n)
	}
	return uintptr(unsafe.Pointer(p.(*uint16)))
}
func box(text string, flags uintptr) {
	u32.NewProc("MessageBoxW").Call(0, s16(text), s16("PAUSE"), flags|0x40000)
}

// grab copies a w*h area through draw into a bottom-up RGBA buffer.
func grab(w, h int, draw func(memdc uintptr) bool) *img {
	if w <= 0 || h <= 0 {
		return nil
	}
	screen, _, _ := u32.NewProc("GetDC").Call(0)
	if screen == 0 {
		return nil
	}
	defer u32.NewProc("ReleaseDC").Call(0, screen)
	mem, _, _ := g32.NewProc("CreateCompatibleDC").Call(screen)
	defer g32.NewProc("DeleteDC").Call(mem)
	bi := bmi{Size: 40, W: int32(w), H: int32(h), Planes: 1, Bits: 32}
	var bits unsafe.Pointer
	bm, _, _ := g32.NewProc("CreateDIBSection").Call(screen, uintptr(unsafe.Pointer(&bi)), 0, uintptr(unsafe.Pointer(&bits)), 0, 0)
	if bm == 0 {
		return nil
	}
	defer g32.NewProc("DeleteObject").Call(bm)
	old, _, _ := g32.NewProc("SelectObject").Call(mem, bm)
	ok := draw(mem)
	g32.NewProc("GdiFlush").Call()
	g32.NewProc("SelectObject").Call(mem, old)
	if !ok {
		return nil
	}
	src := unsafe.Slice((*uint32)(bits), w*h)
	out := make([]byte, w*h*4)
	n := runtime.NumCPU()
	var wg sync.WaitGroup
	for k := 0; k < n; k++ {
		a, b := w*h*k/n, w*h*(k+1)/n
		wg.Add(1)
		go func() {
			defer wg.Done()
			for i := a; i < b; i++ {
				v := src[i] // BGRA little endian = 0xAARRGGBB
				binary.LittleEndian.PutUint32(out[i*4:], 0xff000000|(v&0xff)<<16|(v&0xff00)|(v>>16)&0xff)
			}
		}()
	}
	wg.Wait()
	return &img{w, h, out}
}

func grabScreen(r rect) *img {
	w, h := int(r.R-r.L), int(r.B-r.T)
	screen, _, _ := u32.NewProc("GetDC").Call(0)
	defer u32.NewProc("ReleaseDC").Call(0, screen)
	return grab(w, h, func(dc uintptr) bool {
		ok, _, _ := g32.NewProc("BitBlt").Call(dc, 0, 0, uintptr(w), uintptr(h), screen, uintptr(r.L), uintptr(r.T), 0x00CC0020)
		return ok != 0
	})
}

func frame(h uintptr) (win, vis rect) {
	u32.NewProc("GetWindowRect").Call(h, uintptr(unsafe.Pointer(&win)))
	vis = win
	var e rect
	if hr, _, _ := dwm.NewProc("DwmGetWindowAttribute").Call(h, 9, uintptr(unsafe.Pointer(&e)), 16); hr == 0 && e.R > e.L && e.B > e.T {
		vis = e
	}
	return
}

// grabWindow renders one window even if others cover it.
func grabWindow(h uintptr) *img {
	if hung, _, _ := u32.NewProc("IsHungAppWindow").Call(h); hung != 0 {
		return nil
	}
	wr, vr := frame(h)
	w, ht := int(wr.R-wr.L), int(wr.B-wr.T)
	im := grab(w, ht, func(dc uintptr) bool {
		ok, _, _ := u32.NewProc("PrintWindow").Call(h, dc, 2) // PW_RENDERFULLCONTENT
		return ok != 0
	})
	if im == nil {
		return nil
	}
	// a fully black picture means the app refused; the page keeps the screenshot crop
	lit := false
	for i := 0; i < len(im.Pix) && !lit; i += 4 * 97 {
		lit = im.Pix[i]|im.Pix[i+1]|im.Pix[i+2] > 8
	}
	if !lit {
		return nil
	}
	x0, x1 := max(int(vr.L-wr.L), 0), min(int(vr.R-wr.L), w)
	b0, b1 := max(int(wr.B-vr.B), 0), min(ht-int(vr.T-wr.T), ht)
	if x1 <= x0 || b1 <= b0 {
		return nil
	}
	step := 1
	if (x1-x0)*(b1-b0) > 2600000 {
		step = 2
	}
	cw, ch := (x1-x0)/step, (b1-b0)/step
	out := &img{cw, ch, make([]byte, cw*ch*4)}
	for y := 0; y < ch; y++ {
		row := im.Pix[(b0+y*step)*w*4:]
		if step == 1 {
			copy(out.Pix[y*cw*4:(y+1)*cw*4], row[x0*4:])
			continue
		}
		row2 := im.Pix[(b0+y*2+1)*w*4:]
		for x := 0; x < cw; x++ {
			a := (x0 + x*2) * 4
			for c := 0; c < 4; c++ {
				out.Pix[(y*cw+x)*4+c] = byte((int(row[a+c]) + int(row[a+4+c]) + int(row2[a+c]) + int(row2[a+4+c])) / 4)
			}
		}
	}
	return out
}

var enumOut []winInfo
var enumCB = windows.NewCallback(func(h, _ uintptr) uintptr {
	if h == hwndMain || len(enumOut) >= 7 {
		return 1
	}
	if v, _, _ := u32.NewProc("IsWindowVisible").Call(h); v == 0 {
		return 1
	}
	if v, _, _ := u32.NewProc("IsIconic").Call(h); v != 0 {
		return 1
	}
	var cloaked uint32
	dwm.NewProc("DwmGetWindowAttribute").Call(h, 14, uintptr(unsafe.Pointer(&cloaked)), 4)
	if cloaked != 0 {
		return 1
	}
	ex, _, _ := u32.NewProc("GetWindowLongW").Call(h, ^uintptr(19))
	if ex&0x80 != 0 || ex&0x20 != 0 { // tool or click-through
		return 1
	}
	if n, _, _ := u32.NewProc("GetWindowTextLengthW").Call(h); n == 0 {
		return 1
	}
	var cls [64]uint16
	u32.NewProc("GetClassNameW").Call(h, uintptr(unsafe.Pointer(&cls[0])), 64)
	switch windows.UTF16ToString(cls[:]) {
	case "Progman", "WorkerW", "Shell_TrayWnd", "Shell_SecondaryTrayWnd":
		return 1
	}
	if m, _, _ := u32.NewProc("MonitorFromWindow").Call(h, 2); m != monH {
		return 1
	}
	_, r := frame(h)
	if r.R-r.L < 140 || r.B-r.T < 90 {
		return 1
	}
	enumOut = append(enumOut, winInfo{ID: len(enumOut), hwnd: h, Rect: rect{r.L - mon.L, r.T - mon.T, r.R - mon.L, r.B - mon.T}})
	return 1
})

func pickMonitor() {
	var p point
	u32.NewProc("GetCursorPos").Call(uintptr(unsafe.Pointer(&p)))
	monH, _, _ = u32.NewProc("MonitorFromPoint").Call(*(*uintptr)(unsafe.Pointer(&p)), 1)
	mi := monInfo{Size: uint32(unsafe.Sizeof(monInfo{}))}
	u32.NewProc("GetMonitorInfoW").Call(monH, uintptr(unsafe.Pointer(&mi)))
	mon = mi.Monitor
}

func place(x int32, top bool) {
	after, flags := uintptr(1), uintptr(0x10) // bottom, no activate
	if top {
		after, flags = ^uintptr(0), 0
	}
	u32.NewProc("SetWindowPos").Call(hwndMain, after, uintptr(x), uintptr(mon.T), uintptr(mon.R-mon.L), uintptr(mon.B-mon.T), flags)
}

// capture freezes the current screen into memory and starts copying windows.
func capture() bool {
	pickMonitor()
	s := grabScreen(mon)
	if s == nil {
		return false
	}
	enumOut = nil
	u32.NewProc("EnumWindows").Call(enumCB, 0)
	m := map[int]chan *img{}
	for _, w := range enumOut {
		c := make(chan *img, 1)
		m[w.ID] = c
		go func() { c <- grabWindow(w.hwnd) }()
	}
	mu.Lock()
	shot, wins, winImgs = s, enumOut, m
	mu.Unlock()
	return true
}

func openMenu() {
	if !pending.CompareAndSwap(false, true) {
		return
	}
	pressAt = time.Now()
	prevFg, _, _ = u32.NewProc("GetForegroundWindow").Call()
	if !capture() {
		pending.Store(false)
		return
	}
	// opened from the icon near the clock: the window in use is the one under the taskbar
	var cls [64]uint16
	u32.NewProc("GetClassNameW").Call(prevFg, uintptr(unsafe.Pointer(&cls[0])), 64)
	switch windows.UTF16ToString(cls[:]) {
	case "PauseMenuOverlay", "Shell_TrayWnd", "Shell_SecondaryTrayWnd", "NotifyIconOverflowWindow", "TopLevelWindowForOverflowXamlIsland":
		if prevFg = 0; len(wins) > 0 {
			prevFg = wins[0].hwnd
		}
	}
	collect(wins, prevFg)
	place(offX, false)
	id := session.Add(1)
	mu.Lock()
	meta, _ := json.Marshal(map[string]any{"id": id, "w": shot.W, "h": shot.H, "wins": wins, "capMs": time.Since(pressAt).Milliseconds()})
	mu.Unlock()
	web.Eval("live.open(" + string(meta) + ")")
	go func() { // never leave the hotkey stuck
		time.Sleep(4 * time.Second)
		if session.Load() == id && !open.Load() {
			pending.Store(false)
		}
	}()
}

func askClose() {
	id := session.Load()
	web.Eval("live.close()")
	go func() { // if the page is stuck, give the desktop back anyway
		time.Sleep(3500 * time.Millisecond)
		if open.Load() && session.Load() == id {
			u32.NewProc("PostMessageW").Call(hwndMain, appHide, 0, 0)
		}
	}()
}

func hide() {
	if !open.Load() {
		return
	}
	open.Store(false)
	// give focus back only if the user has not already moved to another window
	if next := takeHide(); next != nil {
		next()
	} else if fg, _, _ := u32.NewProc("GetForegroundWindow").Call(); prevFg != 0 && fg == hwndMain {
		u32.NewProc("SetForegroundWindow").Call(prevFg)
	}
	place(offX, false)
	pending.Store(false)
	mu.Lock()
	shot, wins, winImgs = nil, nil, nil
	mu.Unlock()
}

func wndProc(h, m, w, l uintptr) uintptr {
	switch m {
	case 0x0312: // WM_HOTKEY
		if w == 2 {
			u32.NewProc("PostQuitMessage").Call(0)
		} else if open.Load() {
			askClose()
		} else {
			openMenu()
		}
		return 0
	case appShown:
		if int64(w) == session.Load() && !open.Load() {
			open.Store(true)
			shownAt = time.Now()
			place(mon.L, true)
			u32.NewProc("SetForegroundWindow").Call(h)
			if fg, _, _ := u32.NewProc("GetForegroundWindow").Call(); fg != h {
				// Windows refused: a neutral key event makes us the last input owner
				u32.NewProc("keybd_event").Call(0xFF, 0, 2, 0)
				u32.NewProc("SetForegroundWindow").Call(h)
			}
			web.Focus()
			web.Eval(fmt.Sprintf("live.shown(%d)", time.Since(pressAt).Milliseconds()))
		}
		return 0
	case appHide:
		hide()
		return 0
	case appTray:
		trayEvent(uint32(l) & 0xffff)
		return 0
	case appKey:
		if setKey(keyT{int(w), int(l)}) {
			return 1
		}
		return 0
	case 0x031D: // WM_CLIPBOARDUPDATE
		clipChanged()
		return 0
	case 0x0005: // WM_SIZE
		if web != nil && web.GetController() != nil {
			web.Resize()
		}
	case 0x0006: // WM_ACTIVATE
		if web != nil && open.Load() {
			if w&0xffff != 0 {
				web.Focus()
			} else if time.Since(shownAt) > 700*time.Millisecond {
				askClose()
			}
		}
	case 0x02E0: // WM_DPICHANGED: we size the window ourselves
		return 0
	case 0x0010: // WM_CLOSE
		if open.Load() {
			askClose()
		}
		return 0
	}
	if m == uintptr(taskbarBack) && m != 0 {
		trayShow(0)
		return 0
	}
	r, _, _ := u32.NewProc("DefWindowProcW").Call(h, m, w, l)
	return r
}

func serve() (string, error) {
	var b [16]byte
	rand.Read(b[:])
	token = hex.EncodeToString(b[:])
	ln, err := net.Listen("tcp4", "127.0.0.1:0")
	if err != nil {
		return "", err
	}
	host := ln.Addr().String()
	sub, _ := fs.Sub(webFS, "web")
	files := http.StripPrefix("/"+token, http.FileServer(http.FS(sub)))
	send := func(w http.ResponseWriter, im *img) {
		if im == nil {
			w.WriteHeader(204)
			return
		}
		w.Header().Set("X-Size", fmt.Sprintf("%dx%d", im.W, im.H))
		w.Header().Set("Content-Length", strconv.Itoa(len(im.Pix)))
		w.Header().Set("Content-Type", "application/octet-stream")
		w.Write(im.Pix)
	}
	go http.Serve(ln, http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if r.Host != host || !strings.HasPrefix(r.URL.Path, "/"+token+"/") {
			http.Error(w, "no", 403)
			return
		}
		w.Header().Set("Cache-Control", "no-store")
		p := strings.TrimPrefix(r.URL.Path, "/"+token+"/")
		switch {
		case p == "shot":
			mu.Lock()
			s := shot
			mu.Unlock()
			send(w, s)
		case strings.HasPrefix(p, "win/"):
			n, _ := strconv.Atoi(p[4:])
			mu.Lock()
			c := winImgs[n]
			mu.Unlock()
			if c == nil {
				send(w, nil)
				return
			}
			select {
			case im := <-c:
				send(w, im)
			case <-time.After(1500 * time.Millisecond):
				send(w, nil)
			}
		default:
			if filmed(w, r, p) {
				return
			}
			if strings.HasSuffix(p, ".js") {
				w.Header().Set("Content-Type", "text/javascript")
			}
			if serveData(w, r, p) {
				return
			}
			files.ServeHTTP(w, r)
		}
	}))
	return "http://" + host + "/" + token + "/", nil
}

func main() {
	runtime.LockOSThread()
	u32.NewProc("SetProcessDpiAwarenessContext").Call(^uintptr(3)) // per-monitor v2
	initLang()
	if len(os.Args) == 3 && os.Args[1] == "-selftest" {
		selftest(os.Args[2])
		return
	}
	if len(os.Args) == 3 && os.Args[1] == "-data" {
		dumpData(os.Args[2])
		return
	}
	if len(os.Args) >= 3 && os.Args[1] == "-film" {
		startFilm(os.Args[2:])
	}
	quiet := film != "" || len(os.Args) == 2 && os.Args[1] == "-quiet" // started together with Windows: speak only if something is not as usual
	one := "PauseMenuSingle"
	if film != "" {
		one = "PauseMenuFilm" // the usual PAUSE may go on working
	}
	if _, err := windows.CreateMutex(nil, false, windows.StringToUTF16Ptr(one)); err == windows.ERROR_ALREADY_EXISTS {
		if !quiet {
			box(tr("PAUSE уже запущена.", "PAUSE is already running."), 0x40)
		}
		return
	}
	url, err := serve()
	if err != nil {
		box(tr("Не удалось запустить: ", "Could not start: ")+err.Error(), 0x10)
		return
	}
	os.Setenv("WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS", "--disable-features=CalculateNativeWinOcclusion --disable-backgrounding-occluded-windows --disable-renderer-backgrounding --disable-background-timer-throttling")
	inst, _, _ := k32.NewProc("GetModuleHandleW").Call(0)
	cur, _, _ := u32.NewProc("LoadCursorW").Call(0, 32512)
	name := windows.StringToUTF16Ptr("PauseMenuOverlay")
	wc := wndClass{Proc: windows.NewCallback(wndProc), Inst: inst, Cursor: cur, Name: name}
	wc.Size = uint32(unsafe.Sizeof(wc))
	u32.NewProc("RegisterClassExW").Call(uintptr(unsafe.Pointer(&wc)))
	pickMonitor()
	x := int32(offX)
	hwndMain, _, _ = u32.NewProc("CreateWindowExW").Call(0x80, uintptr(unsafe.Pointer(name)), s16("PAUSE"), 0x80000000|0x02000000,
		uintptr(x), uintptr(mon.T), uintptr(mon.R-mon.L), uintptr(mon.B-mon.T), 0, 0, inst, 0)
	if hwndMain == 0 {
		box(tr("Не удалось создать окно.", "Could not create the window."), 0x10)
		return
	}
	keys := defKeys
	if k := loadSettings().Key; k != nil && k.fits() {
		keys = append([]keyT{*k}, keys...)
	}
	key := ""
	if film != "" {
		keys, key = nil, "film"
	}
	for i, k := range keys {
		if k.register() {
			hotkey, key = k, k.String()
			if k == defKeys[0] {
				key += tr(" (клавиша под Esc)", " (the key under Esc)")
			}
			quiet = quiet && i == 0 // another key than usual: say which
			break
		}
	}
	if key == "" {
		box(tr("Все варианты горячей клавиши заняты другими программами.", "Other programs have taken every hotkey PAUSE can use."), 0x10)
		return
	}
	u32.NewProc("RegisterHotKey").Call(hwndMain, 2, 0x4003, 0x51)
	tb, _, _ := u32.NewProc("RegisterWindowMessageW").Call(s16("TaskbarCreated"))
	taskbarBack = uint32(tb)
	if film == "" {
		trayShow(0)
		defer trayShow(2)
		watchClipboard()
		go watchUpdates()
		go watchEvents()
		go watchLoad()
	}
	collect(nil, 0) // fills the caches, so that the first opening is quick

	ed := edge.NewChromium()
	ed.DataPath = filepath.Join(os.Getenv("LOCALAPPDATA"), "PauseMenu")
	if film != "" {
		ed.DataPath = filepath.Join(os.TempDir(), "PauseMenuFilm")
	}
	ready := false
	ed.MessageCallback = func(m string) {
		switch {
		case m == "ready" && !ready:
			ready = true
			if film != "" {
				time.AfterFunc(filmWait, func() { u32.NewProc("PostMessageW").Call(hwndMain, 0x0312, 1, 0) })
			}
			if quiet {
				return
			}
			go box(tr("PAUSE работает.\n\nОткрыть меню:  ", "PAUSE is running.\n\nOpen the menu:  ")+key+
				tr("\nВернуться:  Esc или пункт RETURN\nПолностью закрыть программу:  Ctrl + Alt + Q", "\nGo back:  Esc or RETURN\nQuit the program:  Ctrl + Alt + Q"), 0x40)
		case strings.HasPrefix(m, "shown:"):
			n, _ := strconv.Atoi(m[6:])
			u32.NewProc("PostMessageW").Call(hwndMain, appShown, uintptr(n), 0)
		case m == "closed":
			u32.NewProc("PostMessageW").Call(hwndMain, appHide, 0, 0)
			if film != "" {
				time.AfterFunc(filmWait, func() { u32.NewProc("PostMessageW").Call(hwndMain, 0x0312, 2, 0) })
			}
		case strings.HasPrefix(m, "error:") && !ready:
			ready = true
			go box(tr("Не удалось загрузить меню:\n", "Could not load the menu:\n")+m[6:], 0x10)
		}
	}
	u32.NewProc("ShowWindow").Call(hwndMain, 4)
	if !ed.Embed(hwndMain) || ed.GetController() == nil {
		box(tr("Нужен компонент Microsoft Edge WebView2 Runtime.\nВ Windows 11 он уже есть, для Windows 10 его можно скачать с сайта Microsoft.",
			"PAUSE needs the Microsoft Edge WebView2 Runtime.\nWindows 11 already has it, for Windows 10 it can be downloaded from the Microsoft website."), 0x10)
		return
	}
	web = ed
	if s, err := ed.GetSettings(); err == nil {
		s.PutAreDefaultContextMenusEnabled(false)
		s.PutIsZoomControlEnabled(false)
		s.PutIsStatusBarEnabled(false)
		s.PutAreBrowserAcceleratorKeysEnabled(false)
	}
	ed.Resize()
	ed.Show()
	ed.Navigate(url + "index.html?lang=" + langCode() + "&theme=" + strconv.Itoa(view().Theme))

	var m msgT
	for {
		r, _, _ := u32.NewProc("GetMessageW").Call(uintptr(unsafe.Pointer(&m)), 0, 0, 0)
		if int32(r) <= 0 {
			return
		}
		u32.NewProc("TranslateMessage").Call(uintptr(unsafe.Pointer(&m)))
		u32.NewProc("DispatchMessageW").Call(uintptr(unsafe.Pointer(&m)))
	}
}

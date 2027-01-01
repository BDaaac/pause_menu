package main

import (
	"bytes"
	"image"
	"image/color"
	"image/png"
	"strings"
	"sync/atomic"
	"time"
	"unsafe"

	"golang.org/x/sys/windows"
)

/* ---------- the key that opens the menu ---------- */

type keyT struct {
	Mod int `json:"mod"` // 1 Alt, 2 Ctrl, 4 Shift
	VK  int `json:"vk"`
}

var (
	hotkey  keyT // the one in use
	defKeys = []keyT{{1, 0xC0}, {1, 0x20}, {3, 0x20}, {6, 0x20}}
)

// fits: can the key open the menu without taking away something people need, like Ctrl+C or Alt+F4.
func (k keyT) fits() bool {
	if k.Mod&3 == 0 || k.Mod&^7 != 0 || k == (keyT{3, 0x51}) { // Ctrl+Alt+Q quits the program
		return false
	}
	two := k.Mod&(k.Mod-1) != 0
	switch v := k.VK; {
	case v >= '0' && v <= '9', v >= 'A' && v <= 'Z':
		return two
	case v == 0x73: // F4
		return k.Mod&1 == 0 && two
	case v == 0x20, v >= 0x60 && v <= 0x7B, v >= 0xBA && v <= 0xC0, v >= 0xDB && v <= 0xDE:
		return true
	}
	return false
}

func (k keyT) String() string {
	s := ""
	for _, m := range []struct {
		bit  int
		name string
	}{{2, "Ctrl + "}, {1, "Alt + "}, {4, "Shift + "}} {
		if k.Mod&m.bit != 0 {
			s += m.name
		}
	}
	switch v := k.VK; {
	case v == 0xC0:
		return s + tr("Ё", "`")
	case v == 0x20:
		return s + tr("Пробел", "Space")
	case v >= 0x70 && v <= 0x7B:
		return s + "F" + itoa(v-0x6F)
	case v >= 0x60 && v <= 0x69:
		return s + "Num " + itoa(v-0x60)
	}
	c, _, _ := u32.NewProc("MapVirtualKeyW").Call(uintptr(k.VK), 2)
	if c &= 0xffff; c > 0x20 {
		return s + strings.ToUpper(string(rune(c)))
	}
	return s + "#" + itoa(k.VK)
}

func (k keyT) register() bool {
	r, _, _ := u32.NewProc("RegisterHotKey").Call(hwndMain, 1, uintptr(k.Mod)|0x4000, uintptr(k.VK))
	return r != 0
}

// setKey changes the key. Only the thread of the window may do it.
func setKey(k keyT) bool {
	if k == hotkey {
		return true
	}
	u32.NewProc("UnregisterHotKey").Call(hwndMain, 1)
	if !k.register() {
		hotkey.register()
		return false
	}
	hotkey = k
	trayShow(1)
	return true
}

func changeKey(k keyT) (note string, ok bool) {
	if !k.fits() {
		return tr("Так не получится: нужен Ctrl или Alt, а для букв и цифр ещё один из них или Shift", "This will not work: use Ctrl or Alt, and for letters and digits one more of them or Shift"), false
	}
	if r, _, _ := u32.NewProc("SendMessageW").Call(hwndMain, appKey, uintptr(k.Mod), uintptr(k.VK)); r != 1 {
		return tr("Это сочетание занято другой программой: ", "Another program uses this combination: ") + k.String(), false
	}
	if !changeSettings(func(s *settingsT) { s.Key = &k }) {
		return tr("Клавиша изменена, но не сохранилась", "The key is changed, but not saved"), true
	}
	return tr("Теперь меню открывает ", "The menu now opens with ") + k.String(), true
}

/* ---------- the icon near the clock ---------- */

type trayT struct {
	size     uint32
	hwnd     uintptr
	id       uint32
	flags    uint32
	msg      uint32
	icon     uintptr
	tip      [128]uint16
	state    uint32
	mask     uint32
	info     [256]uint16
	timeout  uint32
	title    [64]uint16
	infoFlag uint32
	guid     windows.GUID
	balloon  uintptr
}

var (
	trayIcon    uintptr
	taskbarBack uint32 // Windows sends it when the taskbar starts again
)

// drawIcon: a moon under water with the two bars of a pause.
func drawIcon(n int) []byte {
	const k = 6
	o := image.NewRGBA(image.Rect(0, 0, n, n))
	in := func(x, y, x0, x1, y0, y1 float64) bool {
		s := (.5 - y) * .22
		return x > x0+s && x < x1+s && y > y0 && y < y1
	}
	for y := range n {
		for x := range n {
			var c [4]float64
			for j := range k {
				for i := range k {
					u, v := (float64(x)+(float64(i)+.5)/k)/float64(n), (float64(y)+(float64(j)+.5)/k)/float64(n)
					var p [3]float64
					switch d := (u-.5)*(u-.5) + (v-.5)*(v-.5); {
					case in(u, v, .30, .45, .24, .76), in(u, v, .55, .70, .24, .76):
						p = [3]float64{4, 21, 90}
					case d < .47*.47 && v > .80-.10*u:
						p = [3]float64{255, 47, 85}
					case d < .47*.47:
						p = [3]float64{225 - 90*v, 250 - 20*v, 255}
					default:
						continue
					}
					c[0], c[1], c[2], c[3] = c[0]+p[0], c[1]+p[1], c[2]+p[2], c[3]+1
				}
			}
			if c[3] > 0 {
				o.Set(x, y, color.NRGBA{uint8(c[0] / c[3]), uint8(c[1] / c[3]), uint8(c[2] / c[3]), uint8(255 * c[3] / (k * k))})
			}
		}
	}
	var b bytes.Buffer
	png.Encode(&b, o)
	return b.Bytes()
}

func copy16(to []uint16, s string) {
	u := windows.StringToUTF16(s)
	if len(u) > len(to) {
		u = append(u[:len(to)-1:len(to)-1], 0)
	}
	copy(to, u)
}

// trayShow: 0 adds the icon, 1 renews its text, 2 removes it.
func trayShow(what uintptr, note ...string) bool {
	if trayIcon == 0 {
		n, _, _ := u32.NewProc("GetSystemMetrics").Call(49)
		b := drawIcon(int(max(n, 16)))
		trayIcon, _, _ = u32.NewProc("CreateIconFromResourceEx").Call(uintptr(unsafe.Pointer(&b[0])), uintptr(len(b)), 1, 0x30000, n, n, 0)
	}
	d := trayT{hwnd: hwndMain, id: 1, flags: 1 | 2 | 4, msg: appTray, icon: trayIcon}
	d.size = uint32(unsafe.Sizeof(d))
	copy16(d.tip[:], "PAUSE   "+hotkey.String())
	if len(note) == 2 {
		d.flags |= 0x10
		copy16(d.title[:], note[0])
		copy16(d.info[:], note[1])
	}
	r, _, _ := shell.NewProc("Shell_NotifyIconW").Call(what, uintptr(unsafe.Pointer(&d)))
	return r != 0
}

var noteTap atomic.Pointer[func()] // what a click on the last message does

func trayNote(title, text string, tap func()) bool { noteTap.Store(&tap); return trayShow(1, title, text) }

func openPage() { go start("", releasePage, "", "") }

// openFromTray: the panel with hidden icons needs a moment to close, or it gets into the picture.
func openFromTray() {
	if !open.Load() {
		go func() {
			time.Sleep(220 * time.Millisecond)
			u32.NewProc("PostMessageW").Call(hwndMain, 0x312, 1, 0)
		}()
	}
}

// trayEvent: a click on the icon or on its message.
func trayEvent(ev uint32) {
	switch ev {
	case 0x202: // left button
		openFromTray()
	case 0x205:
		trayMenu()
	case 0x405:
		if f := noteTap.Load(); f != nil {
			(*f)()
		}
	}
}

func trayMenu() {
	m, _, _ := u32.NewProc("CreatePopupMenu").Call()
	defer u32.NewProc("DestroyMenu").Call(m)
	add := func(id uintptr, s string) { u32.NewProc("AppendMenuW").Call(m, 0, id, s16(s)) }
	line := func() { u32.NewProc("AppendMenuW").Call(m, 0x800, 0, 0) }
	add(1, tr("Открыть меню", "Open the menu")+"\t"+hotkey.String())
	u := updates()
	if u.New != "" {
		add(2, tr("Скачать новую версию ", "Get the new version ")+u.New)
	} else {
		add(3, tr("Проверить обновления", "Check for updates"))
	}
	line()
	add(4, tr("Выйти", "Quit")+"\tCtrl + Alt + Q")
	u32.NewProc("SetMenuDefaultItem").Call(m, 1, 0)
	var p point
	u32.NewProc("GetCursorPos").Call(uintptr(unsafe.Pointer(&p)))
	u32.NewProc("SetForegroundWindow").Call(hwndMain) // or the list stays after a click elsewhere
	r, _, _ := u32.NewProc("TrackPopupMenu").Call(m, 0x180|0x20, uintptr(p.X), uintptr(p.Y), 0, hwndMain, 0)
	u32.NewProc("PostMessageW").Call(hwndMain, 0, 0, 0)
	switch r {
	case 1:
		trayEvent(0x202)
	case 2:
		go start("", releasePage, "", "")
	case 3:
		go func() {
			if v, ok := checkUpdate(); !ok {
				trayNote(tr("Нет связи с GitHub", "GitHub does not answer"), tr("Попробуй позже", "Try again later"), openPage)
			} else if v != "" {
				trayNote(tr("Вышла PAUSE ", "PAUSE is out: ")+v, tr("Нажми, чтобы открыть страницу с новой версией", "Click to open the page with the new version"), openPage)
			} else {
				trayNote(tr("У тебя последняя версия", "You have the latest version"), "PAUSE "+version, openPage)
			}
		}()
	case 4:
		u32.NewProc("PostQuitMessage").Call(0)
	}
}

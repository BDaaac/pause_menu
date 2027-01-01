package main

import (
	"bytes"
	"compress/flate"
	"crypto/sha256"
	"encoding/binary"
	"image/jpeg"
	"io"
	"path/filepath"
	"regexp"
	"runtime"
	"strings"
	"sync"
	"time"
	"unicode/utf8"
	"unsafe"

	"golang.org/x/sys/windows"
)

// MEMO: what was copied lately. It lives in memory only and is gone when the program or the computer is turned off:
// passwords are copied too. What a password manager marks as secret is not kept at all.

type clipT struct {
	ID    int64  `json:"id"`
	Kind  string `json:"kind"` // text, link, pic, files, secret
	Text  string `json:"text"` // the beginning of the text, or the name of the first file
	Ext   string `json:"ext"`
	Len   int    `json:"len"` // letters in a text, number of files
	W     int    `json:"w"`
	H     int    `json:"h"`
	Time  int64  `json:"time"`
	From  string `json:"from"`
	full  string
	files []string
	dib   []byte // packed picture
	thumb []byte
	sum   [32]byte
}

const (
	clipMost  = 24
	clipText  = 400
	clipBytes = 96 << 20 // all pictures together
)

var (
	clipMu   sync.Mutex
	clips    []*clipT // newest first
	clipID   int64
	clipWake = make(chan struct{}, 1)
	reLink   = regexp.MustCompile(`^https?://[^\s<>"]{3,}$`)
)

func clipFormat(name string) uintptr {
	r, _, _ := u32.NewProc("RegisterClipboardFormatW").Call(s16(name))
	return r
}

// watchClipboard starts the history. Windows tells the window about every change, the reading is done here,
// because the program that owns the clipboard can be slow to hand over its data.
func watchClipboard() {
	u32.NewProc("AddClipboardFormatListener").Call(hwndMain)
	go func() {
		runtime.LockOSThread()
		for range clipWake {
			time.Sleep(80 * time.Millisecond) // programs often write in several steps
			select {
			case <-clipWake:
			default:
			}
			if c := readClipboard(); c != nil {
				keepClip(c)
			}
		}
	}()
	clipChanged()
}

func clipChanged() {
	select {
	case clipWake <- struct{}{}:
	default:
	}
}

func openClipboard(owner uintptr) bool {
	for range 12 {
		if r, _, _ := u32.NewProc("OpenClipboard").Call(owner); r != 0 {
			return true
		}
		time.Sleep(20 * time.Millisecond)
	}
	return false
}

func clipData(format uintptr, limit int) []byte {
	h, _, _ := u32.NewProc("GetClipboardData").Call(format)
	if h == 0 {
		return nil
	}
	n, _, _ := k32.NewProc("GlobalSize").Call(h)
	p, _, _ := k32.NewProc("GlobalLock").Call(h)
	if p == 0 {
		return nil
	}
	defer k32.NewProc("GlobalUnlock").Call(h)
	if n == 0 || int(n) > limit {
		return nil
	}
	return bytes.Clone(unsafe.Slice((*byte)(at(p)), int(n)))
}

func readClipboard() *clipT {
	if !openClipboard(0) {
		return nil
	}
	defer u32.NewProc("CloseClipboard").Call()
	has := func(f uintptr) bool { r, _, _ := u32.NewProc("IsClipboardFormatAvailable").Call(f); return r != 0 }
	if has(clipFormat("ExcludeClipboardContentFromMonitorProcessing")) || has(clipFormat("Clipboard Viewer Ignore")) {
		return nil
	}
	if f := clipFormat("CanIncludeInClipboardHistory"); has(f) {
		if b := clipData(f, 64); len(b) >= 4 && binary.LittleEndian.Uint32(b) == 0 {
			return nil
		}
	}
	c := &clipT{Time: time.Now().Unix()}
	if o, _, _ := u32.NewProc("GetClipboardOwner").Call(); o != 0 {
		var pid uint32
		u32.NewProc("GetWindowThreadProcessId").Call(o, uintptr(unsafe.Pointer(&pid)))
		if p, ok := processes()[pid]; ok && pid != windows.GetCurrentProcessId() {
			c.From = appName(exeOf(p), p.name)
		}
	}
	switch {
	case has(15): // files
		h, _, _ := u32.NewProc("GetClipboardData").Call(15)
		if h == 0 {
			return nil
		}
		q := shell.NewProc("DragQueryFileW")
		n, _, _ := q.Call(h, 0xFFFFFFFF, 0, 0)
		for i := range min(n, 500) {
			b := make([]uint16, 32768)
			q.Call(h, i, uintptr(unsafe.Pointer(&b[0])), uintptr(len(b)))
			if s := windows.UTF16ToString(b); s != "" {
				c.files = append(c.files, s)
			}
		}
		return fileClip(c)
	case has(13): // text
		b := clipData(13, 16<<20)
		if len(b) < 2 {
			return nil
		}
		return textClip(c, windows.UTF16ToString(unsafe.Slice((*uint16)(unsafe.Pointer(&b[0])), len(b)/2)))
	case has(8): // picture
		return picClip(c, clipData(8, 160<<20))
	}
	return nil
}

func fileClip(c *clipT) *clipT {
	if len(c.files) == 0 {
		return nil
	}
	f := c.files[0]
	c.Kind, c.Len = "files", len(c.files)
	c.Ext = strings.ToLower(strings.TrimPrefix(filepath.Ext(f), "."))
	c.Text = strings.TrimSuffix(filepath.Base(f), filepath.Ext(f))
	c.sum = sha256.Sum256([]byte("f" + strings.Join(c.files, "\x00")))
	return c
}

func textClip(c *clipT, s string) *clipT {
	t := strings.TrimSpace(s)
	if t == "" {
		return nil
	}
	c.Kind, c.full, c.Len = "text", s, utf8.RuneCountInString(s)
	if len(t) < 2000 && reLink.MatchString(t) {
		c.Kind = "link"
	}
	if r := []rune(t[:min(len(t), clipText*4)]); len(r) > clipText {
		c.Text = string(r[:clipText])
	} else {
		c.Text = strings.ToValidUTF8(string(r), "")
	}
	if c.Kind == "text" && looksSecret(t) {
		c.Kind, c.Text, c.Len = "secret", "", 0 // the page never gets it
	}
	c.sum = sha256.Sum256([]byte("t" + s))
	return c
}

// looksSecret: one word with small and capital letters, or signs, and digits. Such a text is shown as dots, but can be pasted.
func looksSecret(s string) bool {
	if len(s) < 8 || len(s) > 64 {
		return false
	}
	var low, up, num, sign int
	for _, r := range s {
		switch {
		case r <= ' ' || r > 126:
			return false
		case r >= 'a' && r <= 'z':
			low = 1
		case r >= 'A' && r <= 'Z':
			up = 1
		case r >= '0' && r <= '9':
			num = 1
		default:
			sign = 1
		}
	}
	return num == 1 && low+up+sign >= 2
}

func picClip(c *clipT, b []byte) *clipT {
	if len(b) < 40 {
		return nil
	}
	c.Kind = "pic"
	c.W, c.H = int(int32(binary.LittleEndian.Uint32(b[4:]))), int(int32(binary.LittleEndian.Uint32(b[8:])))
	if im := dibImage(b); im != nil {
		var o bytes.Buffer
		if jpeg.Encode(&o, small(im, min(480, im.W)), &jpeg.Options{Quality: 84}) == nil {
			c.thumb = o.Bytes()
		}
	}
	c.H = max(c.H, -c.H)
	c.sum = sha256.Sum256(b)
	var z bytes.Buffer
	w, _ := flate.NewWriter(&z, flate.BestSpeed)
	w.Write(b)
	w.Close()
	c.dib = z.Bytes()
	return c
}

// dibImage reads the two kinds of pictures programs really put on the clipboard: 24 and 32 bits.
func dibImage(b []byte) *img {
	u := func(i int) int { return int(int32(binary.LittleEndian.Uint32(b[i:]))) }
	head, w, h, bits, comp := u(0), u(4), u(8), int(binary.LittleEndian.Uint16(b[14:])), u(16)
	down := h < 0
	h = max(h, -h)
	if head < 40 || head > 200 || w <= 0 || h <= 0 || w > 30000 || h > 30000 || bits != 24 && bits != 32 || comp != 0 && comp != 3 {
		return nil
	}
	o := head
	if comp == 3 {
		if len(b) < 52 || u(40) != 0xff0000 {
			return nil
		}
		if head == 40 {
			o += 12
		}
	}
	n := bits / 8
	row := (w*n + 3) &^ 3
	if len(b) < o+row*h {
		return nil
	}
	im := &img{w, h, make([]byte, w*h*4)}
	for y := range h {
		from := y
		if down {
			from = h - 1 - y
		}
		s, d := b[o+from*row:], im.Pix[y*w*4:]
		for x := range w {
			d[x*4], d[x*4+1], d[x*4+2], d[x*4+3] = s[x*n+2], s[x*n+1], s[x*n], 255
		}
	}
	return im
}

func keepClip(c *clipT) {
	clipMu.Lock()
	defer clipMu.Unlock()
	for i, o := range clips {
		if o.sum == c.sum { // copied again: move it to the front
			o.Time = c.Time
			if c.From != "" {
				o.From = c.From
			}
			copy(clips[1:i+1], clips[:i])
			clips[0] = o
			return
		}
	}
	clipID++
	c.ID = clipID
	clips = append([]*clipT{c}, clips...)
	total := 0
	for i, o := range clips {
		if total += len(o.dib) + len(o.full); i > 0 && (i >= clipMost || total > clipBytes) {
			clips = clips[:i:i]
			break
		}
	}
}

func clipList() []clipT {
	clipMu.Lock()
	defer clipMu.Unlock()
	out := []clipT{}
	for _, c := range clips {
		out = append(out, *c)
	}
	return out
}

func clipByID(id int) *clipT {
	for _, c := range clipList() {
		if c.ID == int64(id) {
			return &c
		}
	}
	return nil
}

// dropClip forgets one record, or all of them with id -1.
func dropClip(id int) {
	clipMu.Lock()
	defer clipMu.Unlock()
	var out []*clipT
	for _, c := range clips {
		if id >= 0 && c.ID != int64(id) {
			out = append(out, c)
		}
	}
	clips = out
}

// put writes the record to the clipboard.
func (c *clipT) put() bool {
	format, b := uintptr(13), []byte(nil)
	switch c.Kind {
	case "pic":
		format = 8
		b, _ = io.ReadAll(flate.NewReader(bytes.NewReader(c.dib)))
	case "files":
		format = 15
		b = make([]byte, 20)
		b[0], b[16] = 20, 1 // the list starts after the header, in UTF-16
		for _, f := range c.files {
			u, err := windows.UTF16FromString(f)
			if err != nil {
				return false
			}
			for _, x := range u {
				b = binary.LittleEndian.AppendUint16(b, x)
			}
		}
		b = append(b, 0, 0)
	default:
		u, err := windows.UTF16FromString(c.full)
		if err != nil {
			return false
		}
		for _, x := range u {
			b = binary.LittleEndian.AppendUint16(b, x)
		}
	}
	if len(b) == 0 {
		return false
	}
	runtime.LockOSThread()
	defer runtime.UnlockOSThread()
	h, _, _ := k32.NewProc("GlobalAlloc").Call(2, uintptr(len(b)))
	if h == 0 {
		return false
	}
	p, _, _ := k32.NewProc("GlobalLock").Call(h)
	if p != 0 {
		copy(unsafe.Slice((*byte)(at(p)), len(b)), b)
		k32.NewProc("GlobalUnlock").Call(h)
		if openClipboard(hwndMain) {
			defer u32.NewProc("CloseClipboard").Call()
			u32.NewProc("EmptyClipboard").Call()
			if r, _, _ := u32.NewProc("SetClipboardData").Call(format, h); r != 0 {
				return true // the memory belongs to Windows now
			}
		}
	}
	k32.NewProc("GlobalFree").Call(h)
	return false
}

// paste leaves the menu and presses Ctrl+V in the window the person came from.
func (c *clipT) paste() string {
	if !c.put() {
		return tr("Буфер обмена занят другой программой", "Another program is using the clipboard")
	}
	to := prevFg
	afterHide(func() {
		if to == 0 {
			return
		}
		focusWindow(to)
		go func() {
			for range 20 {
				time.Sleep(50 * time.Millisecond)
				if fg, _, _ := u32.NewProc("GetForegroundWindow").Call(); fg == to {
					time.Sleep(80 * time.Millisecond)
					for _, k := range [][2]uintptr{{0x11, 0}, {0x56, 0}, {0x56, 2}, {0x11, 2}} {
						u32.NewProc("keybd_event").Call(k[0], 0, k[1], 0)
					}
					return
				}
			}
		}()
	})
	return "close"
}

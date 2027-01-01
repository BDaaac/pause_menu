package main

import (
	"crypto/sha256"
	"encoding/hex"
	"path/filepath"
	"regexp"
	"runtime"
	"strings"
	"sync"
	"time"
	"unsafe"

	"golang.org/x/sys/windows"
)

// What is playing now. Windows collects it from every player that shows its track to the system:
// Spotify, browsers, the built-in player. The numbers of the methods come from Windows.Media.winmd.

var (
	combase = windows.NewLazySystemDLL("combase.dll")
	shcore  = windows.NewLazySystemDLL("shcore.dll")
)

type trackT struct {
	App    string  `json:"app"`
	Title  string  `json:"title"`
	Artist string  `json:"artist"`
	Album  string  `json:"album"`
	Play   bool    `json:"play"`
	Cur    bool    `json:"cur"` // the one the media keys of the keyboard go to
	Pos    float64 `json:"pos"`
	Dur    float64 `json:"dur"`
	Cover  string  `json:"cover"` // key of the picture, empty without one
	Prev   bool    `json:"prev"`
	Next   bool    `json:"next"`
	Toggle bool    `json:"toggle"`
}

/* ---------- a thread of its own ---------- */

var (
	mediaOnce sync.Once
	mediaJobs = make(chan func())
)

// onMedia runs f on the media thread. A player that does not answer must not hold the menu: after the limit ok is false.
func onMedia[T any](limit time.Duration, f func() T) (v T, ok bool) {
	mediaOnce.Do(func() {
		go func() {
			runtime.LockOSThread()
			combase.NewProc("RoInitialize").Call(1)
			for j := range mediaJobs {
				j()
			}
		}()
	})
	out := make(chan T, 1)
	stop := time.After(limit)
	select {
	case mediaJobs <- func() { out <- f() }:
	case <-stop:
		return
	}
	select {
	case v = <-out:
		return v, true
	case <-stop:
		return
	}
}

// get calls a method whose only argument is the place for an object.
func (o *comObj) get(i int) *comObj {
	var p *comObj
	if int32(o.call(i, uintptr(unsafe.Pointer(&p)))) < 0 {
		return nil
	}
	return p
}
func (o *comObj) flag(i int) bool {
	var b byte
	return int32(o.call(i, uintptr(unsafe.Pointer(&b)))) >= 0 && b != 0
}
func (o *comObj) int64(i int) (v int64) { o.call(i, uintptr(unsafe.Pointer(&v))); return }
func (o *comObj) str(i int) string {
	var h uintptr
	if int32(o.call(i, uintptr(unsafe.Pointer(&h)))) < 0 || h == 0 {
		return ""
	}
	defer combase.NewProc("WindowsDeleteString").Call(h)
	var n uint32
	p, _, _ := combase.NewProc("WindowsGetStringRawBuffer").Call(h, uintptr(unsafe.Pointer(&n)))
	if p == 0 || n == 0 {
		return ""
	}
	return windows.UTF16ToString(unsafe.Slice((*uint16)(at(p)), n))
}

// at turns an address given by Windows into a pointer.
func at(p uintptr) unsafe.Pointer { return *(*unsafe.Pointer)(unsafe.Pointer(&p)) }

// wait finishes an operation of Windows and frees it; false: it failed or took too long.
func (o *comObj) wait() bool {
	in := o.query("{00000036-0000-0000-C000-000000000046}")
	if in == nil {
		return false
	}
	defer in.free()
	for end := time.Now().Add(1200 * time.Millisecond); time.Now().Before(end); time.Sleep(2 * time.Millisecond) {
		var s int32
		if in.call(7, uintptr(unsafe.Pointer(&s))) != 0 || s > 1 {
			return false
		}
		if s == 1 {
			return true
		}
	}
	in.call(9)
	return false
}

// result of a method that answers later
func (o *comObj) later(i int) *comObj {
	op := o.get(i)
	if op == nil {
		return nil
	}
	defer op.free()
	if !op.wait() {
		return nil
	}
	return op.get(8)
}

var mediaMgr *comObj // used on the media thread only

func manager() *comObj {
	if mediaMgr != nil {
		return mediaMgr
	}
	const cls = "Windows.Media.Control.GlobalSystemMediaTransportControlsSessionManager"
	var h uintptr
	combase.NewProc("WindowsCreateString").Call(s16(cls), uintptr(len(cls)), uintptr(unsafe.Pointer(&h)))
	defer combase.NewProc("WindowsDeleteString").Call(h)
	var f *comObj
	if r, _, _ := combase.NewProc("RoGetActivationFactory").Call(h, uintptr(unsafe.Pointer(guid("{2050C4EE-11A0-57DE-AED7-C97C70338245}"))), uintptr(unsafe.Pointer(&f))); int32(r) < 0 || f == nil {
		return nil
	}
	defer f.free()
	mediaMgr = f.later(6)
	return mediaMgr
}

// sessions calls f for every player. Media thread only.
func sessions(f func(i int, id string, s *comObj)) {
	m := manager()
	if m == nil {
		return
	}
	l := m.get(7)
	if l == nil {
		mediaMgr = nil // ask Windows for a new one next time
		return
	}
	defer l.free()
	var n uint32
	l.call(7, uintptr(unsafe.Pointer(&n)))
	for i := range min(n, 12) {
		var s *comObj
		if int32(l.call(6, uintptr(i), uintptr(unsafe.Pointer(&s)))) < 0 || s == nil {
			continue
		}
		f(int(i), s.str(6), s)
		s.free()
	}
}

/* ---------- covers ---------- */

type coverT struct {
	track string // what it belongs to
	key   string
	since time.Time
	again bool
}

var (
	coverMu   sync.Mutex
	coverPics = map[string][]byte{}
	coverKeys []string
	coverOf   = map[string]*coverT{} // player -> its cover; media thread only
)

func coverBytes(key string) []byte { coverMu.Lock(); defer coverMu.Unlock(); return coverPics[key] }

func keepCover(b []byte) string {
	h := sha256.Sum256(b)
	k := hex.EncodeToString(h[:8])
	coverMu.Lock()
	defer coverMu.Unlock()
	if coverPics[k] == nil {
		coverPics[k] = b
		if coverKeys = append(coverKeys, k); len(coverKeys) > 12 {
			delete(coverPics, coverKeys[0])
			coverKeys = coverKeys[1:]
		}
	}
	return k
}

// readStream takes the bytes of a picture that a player gave to Windows.
func readStream(ref *comObj) []byte {
	ra := ref.later(6)
	if ra == nil {
		return nil
	}
	defer ra.free()
	var st *comObj
	if r, _, _ := shcore.NewProc("CreateStreamOverRandomAccessStream").Call(uintptr(unsafe.Pointer(ra)), uintptr(unsafe.Pointer(guid("{0000000C-0000-0000-C000-000000000046}"))), uintptr(unsafe.Pointer(&st))); r != 0 || st == nil {
		return nil
	}
	defer st.free()
	var out []byte
	buf := make([]byte, 64<<10)
	for len(out) < 12<<20 {
		var n uint32
		if r := st.call(3, uintptr(unsafe.Pointer(&buf[0])), uintptr(len(buf)), uintptr(unsafe.Pointer(&n))); int32(r) < 0 || n == 0 {
			return out
		}
		out = append(out, buf[:n]...)
	}
	return nil
}

func cover(id, track string, props *comObj) string {
	c := coverOf[id]
	if c == nil || c.track != track {
		c = &coverT{track: track, since: time.Now()}
		coverOf[id] = c
	}
	// players often send the name first and the picture a moment later: look once more
	old := time.Since(c.since) > 2500*time.Millisecond
	if c.key != "" && (c.again || !old) {
		return c.key
	}
	c.again = old
	if ref := props.get(15); ref != nil {
		if b := readStream(ref); len(b) > 100 {
			c.key = keepCover(b)
		}
		ref.free()
	}
	return c.key
}

/* ---------- names of the players ---------- */

var (
	playerNames = map[string]string{}
	reHexID     = regexp.MustCompile(`^[0-9A-F]{16}$`)
)

// playerName: a program is known to Windows by an exe name or by an identity from the Start menu. Media thread only.
func playerName(id string) string {
	if n, ok := playerNames[id]; ok {
		return n
	}
	n := ""
	if strings.HasSuffix(strings.ToLower(id), ".exe") {
		for _, p := range processes() {
			if strings.EqualFold(p.name, filepath.Base(id)) {
				n = appName(exeOf(p), p.name)
				break
			}
		}
		if n == "" {
			return appName("", filepath.Base(id)) // not running yet: do not remember
		}
	} else if n = storeName(id); reHexID.MatchString(n) {
		n = "Firefox" // the only common player whose identity is a number
	}
	playerNames[id] = n
	return n
}

/* ---------- reading and control ---------- */

func tracks(limit time.Duration) []trackT {
	v, _ := onMedia(limit, func() []trackT {
		out := []trackT{}
		cur := ""
		if m := manager(); m != nil {
			if c := m.get(6); c != nil {
				cur = c.str(6)
				c.free()
			}
		}
		sessions(func(_ int, id string, s *comObj) {
			p := s.later(7)
			if p == nil {
				return
			}
			defer p.free()
			t := trackT{Title: p.str(6), Artist: p.str(9), Album: p.str(10), Cur: id == cur}
			if t.Artist == "" {
				t.Artist = p.str(8)
			}
			if t.Title == "" {
				return
			}
			t.App = playerName(id)
			if in := s.get(9); in != nil {
				var st int32
				in.call(7, uintptr(unsafe.Pointer(&st)))
				t.Play = st == 4
				if c := in.get(6); c != nil {
					t.Next, t.Prev = c.flag(12), c.flag(13)
					t.Toggle = c.flag(16) || c.flag(6) || c.flag(7)
					c.free()
				}
				in.free()
			}
			if l := s.get(8); l != nil {
				start, end, pos, at := l.int64(6), l.int64(7), l.int64(10), l.int64(11)
				t.Dur = float64(end-start) / 1e7
				t.Pos = float64(pos-start) / 1e7
				// players report the place only from time to time; at counts from the year 1601
				if gone := time.Since(time.Unix(0, (at-116444736000000000)*100)).Seconds(); t.Play && at > 116444736000000000 && gone > 0 && gone < 86400 {
					t.Pos += gone
				}
				t.Pos = min(max(t.Pos, 0), max(t.Dur, 0))
				l.free()
			}
			t.Cover = cover(id, t.Title+"\x00"+t.Artist, p)
			out = append(out, t)
		})
		return out
	})
	return v
}

// control: 0 pause or play, 1 previous, 2 next. app and title say which player the page means.
func control(app, title string, a int) bool {
	m := map[int]int{0: 20, 1: 17, 2: 16}[a]
	if m == 0 {
		return false
	}
	ok, _ := onMedia(3*time.Second, func() (ok bool) {
		best, score := -1, 0
		sessions(func(i int, id string, s *comObj) {
			if playerName(id) != app {
				return
			}
			n := 1
			if p := s.later(7); p != nil {
				if p.str(6) == title {
					n = 2
				}
				p.free()
			}
			if n > score {
				best, score = i, n
			}
		})
		sessions(func(i int, _ string, s *comObj) {
			if i != best {
				return
			}
			if op := s.get(m); op != nil {
				if op.wait() {
					ok = op.flag(8)
				}
				op.free()
			}
		})
		return
	})
	return ok
}

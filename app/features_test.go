package main

import (
	"encoding/binary"
	"net/http"
	"net/http/httptest"
	"os"
	"os/exec"
	"path/filepath"
	"reflect"
	"runtime"
	"strings"
	"testing"
	"time"
)

func testWindow(t *testing.T) uintptr {
	h, _, e := u32.NewProc("CreateWindowExW").Call(0, s16("STATIC"), s16("test"), 0, 0, 0, 10, 10, 0, 0, 0, 0)
	if h == 0 {
		t.Fatal("no window ", e)
	}
	return h
}

// The clipboard belongs to a window station. The test runs itself in a new one: what the person has copied stays untouched.
func TestClipboard(t *testing.T) {
	if os.Getenv("PAUSE_CLIP_TEST") == "" {
		c := exec.Command(os.Args[0], "-test.run=^TestClipboard$", "-test.v")
		c.Env = append(os.Environ(), "PAUSE_CLIP_TEST=1")
		out, err := c.CombinedOutput()
		if err != nil || !strings.Contains(string(out), "checked in a separate window station") {
			t.Fatalf("%v\n%s", err, out)
		}
		return
	}
	runtime.LockOSThread()
	ws, _, e := u32.NewProc("CreateWindowStationW").Call(0, 0, 0x37F, 0)
	if ws == 0 {
		t.Fatal(e)
	}
	if r, _, e := u32.NewProc("SetProcessWindowStation").Call(ws); r == 0 {
		t.Fatal(e)
	}
	dk, _, e := u32.NewProc("CreateDesktopW").Call(s16("pause"), 0, 0, 0, 0x1FF, 0)
	if dk == 0 {
		t.Fatal(e)
	}
	u32.NewProc("SetThreadDesktop").Call(dk)
	hwndMain = testWindow(t)
	if readClipboard() != nil {
		t.Fatal("the new clipboard is not empty")
	}
	text := "строка один\r\nline two 😀"
	a := textClip(&clipT{}, text)
	if !a.put() {
		t.Fatal("text not written")
	}
	if b := readClipboard(); b == nil || b.full != text || b.sum != a.sum || b.Kind != "text" {
		t.Errorf("text came back as %+v", b)
	}
	files := []string{`C:\Windows\notepad.exe`, `C:\Тест\два слова.txt`}
	if f := fileClip(&clipT{files: files}); !f.put() {
		t.Error("files not written")
	}
	if b := readClipboard(); b == nil || b.Kind != "files" || !reflect.DeepEqual(b.files, files) || b.Text != "notepad" || b.Ext != "exe" || b.Len != 2 {
		t.Errorf("files came back as %+v", b)
	}
	p := picClip(&clipT{}, testDIB(40, 30))
	if !p.put() {
		t.Error("picture not written")
	}
	if b := readClipboard(); b == nil || b.Kind != "pic" || b.W != 40 || b.H != 30 || len(b.thumb) == 0 || b.sum != p.sum {
		t.Errorf("picture came back as %+v", b)
	}
	// what a password manager marks as secret
	for _, n := range []string{"ExcludeClipboardContentFromMonitorProcessing", "CanIncludeInClipboardHistory"} {
		a.put()
		openClipboard(hwndMain)
		h, _, _ := k32.NewProc("GlobalAlloc").Call(0x42, 4) // four zero bytes
		u32.NewProc("SetClipboardData").Call(clipFormat(n), h)
		u32.NewProc("CloseClipboard").Call()
		if b := readClipboard(); b != nil {
			t.Errorf("%s: the secret was kept: %+v", n, b)
		}
	}
	t.Log("checked in a separate window station")
}

func testDIB(w, h int) []byte {
	b := make([]byte, 40+w*h*4)
	binary.LittleEndian.PutUint32(b, 40)
	binary.LittleEndian.PutUint32(b[4:], uint32(w))
	binary.LittleEndian.PutUint32(b[8:], uint32(h))
	b[12], b[14] = 1, 32
	for i := 40; i < len(b); i += 4 {
		b[i], b[i+1], b[i+2] = 10, 20, 200
	}
	return b
}

func TestDIB(t *testing.T) {
	im := dibImage(testDIB(5, 4))
	if im == nil || im.W != 5 || im.H != 4 || im.Pix[0] != 200 || im.Pix[2] != 10 || im.Pix[3] != 255 {
		t.Fatalf("%+v", im)
	}
	b := testDIB(5, 4)
	for _, n := range []int{0, 10, 39, 40, 60, len(b) - 1} { // a broken picture must not stop the program
		dibImage(append(b[:n:n], make([]byte, max(0, 40-n))...))
		picClip(&clipT{}, b[:n])
	}
	if dibImage(b[:len(b)-1]) != nil {
		t.Error("a cut picture was accepted")
	}
}

func TestClipHistory(t *testing.T) {
	defer func(c []*clipT) { clips = c }(clips)
	clips = nil
	for _, s := range []string{"один", "https://example.com/a?b=1", "один", "  \n ", strings.Repeat("ж", 5000)} {
		if c := textClip(&clipT{}, s); c != nil {
			keepClip(c)
		}
	}
	l := clipList()
	if len(l) != 3 || l[1].full != "один" || l[2].Kind != "link" || l[0].Len != 5000 || len([]rune(l[0].Text)) != clipText {
		t.Fatalf("%d %+v", len(l), l)
	}
	dropClip(int(l[1].ID))
	if l = clipList(); len(l) != 2 || clipByID(int(l[0].ID)) == nil {
		t.Error("the wrong record was removed")
	}
	for i := range 40 {
		keepClip(textClip(&clipT{}, "n"+itoa(i)))
	}
	if l = clipList(); len(l) != clipMost || l[0].full != "n39" {
		t.Error("the history has ", len(l))
	}
	dropClip(-1)
	if len(clipList()) != 0 {
		t.Error("not cleared")
	}
}

func TestSecret(t *testing.T) {
	for s, want := range map[string]bool{"Qwerty123": true, "x9$kdLq02!": true, "hello world 1A": false, "сообщение123A": false, "password": false, "1234567890": false, "Ab1": false} {
		c := textClip(&clipT{}, s)
		if (c.Kind == "secret") != want || want && c.Text != "" || c.full != s {
			t.Errorf("%q: %+v", s, c)
		}
	}
}

func TestShelf(t *testing.T) {
	t.Setenv("USERPROFILE", t.TempDir())
	f := filepath.Join(t.TempDir(), "отчёт.pdf")
	os.WriteFile(f, []byte("123"), 0o600)
	if _, ok := shelfAdd(f, f, "relative.txt"); !ok {
		t.Fatal("not added")
	}
	if _, ok := shelfAdd(strings.ToUpper(f)); ok {
		t.Error("the same file twice")
	}
	if s := shelf(); len(s) != 1 || s[0].Name != "отчёт" || s[0].Ext != "pdf" || s[0].Size != 3 || s[0].Gone {
		t.Errorf("%+v", s)
	}
	os.Remove(f)
	if s := shelf(); len(s) != 1 || !s[0].Gone {
		t.Errorf("a missing file: %+v", s)
	}
	for i := range 30 {
		shelfAdd(`C:\f` + itoa(i))
	}
	if len(shelf()) != shelfMost {
		t.Error("no limit")
	}
	if !shelfRemove(f) || hasPath(shelfPaths(), f) {
		t.Error("not removed")
	}
}

func TestKeys(t *testing.T) {
	defer langNow.Store(langNow.Load())
	langNow.Store(0)
	for _, c := range []struct {
		k    keyT
		fits bool
		name string
	}{
		{keyT{1, 0xC0}, true, "Alt + Ё"}, {keyT{2, 0x20}, true, "Ctrl + Пробел"}, {keyT{3, 'P'}, true, "Ctrl + Alt + P"}, {keyT{6, '1'}, true, "Ctrl + Shift + 1"}, {keyT{1, 0x77}, true, "Alt + F8"},
		{keyT{2, 'C'}, false, ""}, {keyT{1, 0x73}, false, ""}, {keyT{3, 'Q'}, false, ""}, {keyT{0, 0x77}, false, ""}, {keyT{4, 'A'}, false, ""}, {keyT{1, 9}, false, ""}, {keyT{3, 0x2E}, false, ""}, {keyT{9, 'A'}, false, ""},
	} {
		if c.k.fits() != c.fits {
			t.Errorf("%v fits: %v", c.k, !c.fits)
		}
		if c.fits && c.k.String() != c.name {
			t.Errorf("%q, expected %q", c.k.String(), c.name)
		}
	}
	for _, k := range defKeys {
		if !k.fits() {
			t.Error("a usual key does not fit: ", k)
		}
	}
}

// A taken key must leave the old one working.
func TestSetKey(t *testing.T) {
	runtime.LockOSThread()
	defer runtime.UnlockOSThread()
	defer func(h uintptr, k keyT) { hwndMain, hotkey = h, k }(hwndMain, hotkey)
	other := testWindow(t)
	hwndMain = testWindow(t)
	a, b, c := keyT{7, 0x79}, keyT{7, 0x7A}, keyT{7, 0x78} // Ctrl+Alt+Shift+F10, F11, F9
	if r, _, _ := u32.NewProc("RegisterHotKey").Call(other, 5, uintptr(b.Mod), uintptr(b.VK)); r == 0 || !a.register() {
		t.Skip("the test keys are taken")
	}
	hotkey = a
	if setKey(b) || hotkey != a {
		t.Error("a taken key was accepted")
	}
	if r, _, _ := u32.NewProc("RegisterHotKey").Call(other, 6, uintptr(a.Mod), uintptr(a.VK)); r != 0 {
		t.Error("the old key was lost")
	}
	if !setKey(c) || hotkey != c {
		t.Error("a free key was refused")
	}
	trayShow(2)
	u32.NewProc("UnregisterHotKey").Call(hwndMain, 1)
	u32.NewProc("UnregisterHotKey").Call(other, 5)
}

func TestSettingsKeepEachOther(t *testing.T) {
	t.Setenv("USERPROFILE", t.TempDir())
	defer langNow.Store(langNow.Load())
	changeSettings(func(s *settingsT) { s.Key = &keyT{3, 'P'}; s.NoUpdates = true })
	setLang(1)
	if s := loadSettings(); s.Lang != "en" || s.Key == nil || *s.Key != (keyT{3, 'P'}) || !s.NoUpdates {
		t.Errorf("%+v", s)
	}
}

func TestUpdate(t *testing.T) {
	t.Setenv("USERPROFILE", t.TempDir())
	for _, c := range []struct {
		a, b string
		want bool
	}{{"v1.2.0", "1.1.0", true}, {"v1.10.0", "1.9.9", true}, {"1.1.0", "1.1.0", false}, {"v1.0.0", "1.1.0", false}, {"2.0", "1.9.1", true}, {"latest", "1.0.0", false}, {"v9.9.9-beta", "1.0.0", false}} {
		if newer(c.a, c.b) != c.want {
			t.Errorf("newer(%s, %s)", c.a, c.b)
		}
	}
	body, code := "", 200
	s := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if r.UserAgent() != "PAUSE" || len(r.URL.RawQuery) > 0 {
			t.Error("the request says too much: ", r.UserAgent(), r.URL)
		}
		w.WriteHeader(code)
		w.Write([]byte(body))
	}))
	defer s.Close()
	defer func(u string) { latestURL, updNew = u, "" }(latestURL)
	latestURL = s.URL
	for _, c := range []struct {
		body, v string
		code    int
		ok      bool
	}{{`{"tag_name":"v99.0.1"}`, "99.0.1", 200, true}, {`{"tag_name":"v1.0.0"}`, "", 200, true}, {`{"tag_name":"<b>"}`, "", 200, false}, {`oops`, "", 200, false}, {`{}`, "", 403, false}} {
		body, code = c.body, c.code
		if v, ok := checkUpdate(); v != c.v || ok != c.ok {
			t.Errorf("%s: %q %v", c.body, v, ok)
		}
	}
}

// Reads the real players and programs; changes nothing.
func TestMediaAndMixer(t *testing.T) {
	began := time.Now()
	for _, x := range tracks(4 * time.Second) {
		t.Logf("player %s, playing %v, has a cover %v, %.0f of %.0f s", x.App, x.Play, x.Cover != "", x.Pos, x.Dur)
	}
	t.Log("players took ", time.Since(began))
	began = time.Now()
	tracks(4 * time.Second)
	t.Log("players again ", time.Since(began))
	withCOM(func() { readMix(processes()) })
	began = time.Now()
	withCOM(func() {
		for _, m := range readMix(processes()) {
			t.Logf("program %s, volume %d, sounds now %v", m.Name, m.Vol, m.Live)
		}
	})
	t.Log("mixer took ", time.Since(began))
	for range 3 {
		began = time.Now()
		ps := processes()
		a := time.Since(began)
		withCOM(func() { readMix(ps) })
		t.Log("mixer again ", time.Since(began), ", list of programs ", a)
	}
}

// Puts the icon near the clock for a moment. ICON=file.png also writes the picture, enlarged.
func TestTray(t *testing.T) {
	runtime.LockOSThread()
	defer runtime.UnlockOSThread()
	defer func(h uintptr) { hwndMain = h }(hwndMain)
	hwndMain = testWindow(t)
	if !trayShow(0) {
		t.Skip("there is no taskbar here")
	}
	if trayIcon == 0 {
		t.Error("the icon was not made")
	}
	if !trayShow(1) || !trayShow(2) {
		t.Error("the icon does not change or does not go away")
	}
	if f := os.Getenv("ICON"); f != "" {
		os.WriteFile(f+"-256.png", drawIcon(256), 0o600)
		os.WriteFile(f+"-24.png", drawIcon(24), 0o600)
	}
}

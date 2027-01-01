package main

import (
	"encoding/json"
	"net/http/httptest"
	"os"
	"path/filepath"
	"strings"
	"testing"
	"time"
)

func TestCalendar(t *testing.T) {
	t.Setenv("USERPROFILE", t.TempDir())
	defer langNow.Store(langNow.Load())
	langNow.Store(0)
	now := time.Date(2027, 3, 10, 14, 0, 0, 0, time.Local)
	at := func(day, h, m int) int64 { return time.Date(2027, 3, day, h, m, 0, 0, time.Local).Unix() }
	add := func(e eventT) int64 {
		id, note, ok := putEvent(e, now.Unix())
		if !ok || id == 0 {
			t.Fatal(note)
		}
		return id
	}
	soon := add(eventT{Title: "  Созвон\n с  командой ", Time: at(10, 14, 30), Warn: 10})
	late := add(eventT{Title: "Чай", Time: at(10, 14, 5), Warn: 60}) // an hour before has passed already
	add(eventT{Title: "Тихо", Time: at(10, 14, 20), Warn: -1})
	add(eventT{Title: "Билет", Time: at(11, 0, 0), All: true, Warn: 1440}) // today at nine: passed as well
	day := add(eventT{Title: "Поезд", Time: at(11, 0, 0), All: true})
	if l := events(); len(l) != 5 || l[0].Title != "Чай" || l[2].Title != "Созвон с командой" {
		t.Fatalf("%+v", l)
	}
	if _, _, ok := putEvent(eventT{Title: " \n", Time: 1}, now.Unix()); ok {
		t.Error("an event without a name was saved")
	}
	var said []string
	see := func(tm time.Time) string {
		said = nil
		remind(tm, func(a, b string) bool { said = append(said, a+": "+b); return true })
		return strings.Join(said, "; ")
	}
	for _, c := range []struct {
		t    time.Time
		want string
	}{
		{now, ""}, {now.Add(5 * time.Minute), "Чай: Сегодня, 14:05"}, {now.Add(6 * time.Minute), ""},
		{now.Add(25 * time.Minute), "Созвон с командой: Сегодня, 14:30"}, {now.Add(40 * time.Minute), ""},
		{time.Date(2027, 3, 11, 8, 59, 0, 0, time.Local), ""}, {time.Date(2027, 3, 11, 12, 0, 0, 0, time.Local), "Поезд: Сегодня"}, // the computer was off at nine
	} {
		if got := see(c.t); got != c.want {
			t.Errorf("%v: %q, expected %q", c.t, got, c.want)
		}
	}
	// a moved event reminds again, an event that could not be shown stays
	if _, _, ok := putEvent(eventT{ID: soon, Title: "Созвон", Time: at(10, 18, 0), Warn: 0}, now.Unix()); !ok || len(events()) != 5 {
		t.Fatal("not changed")
	}
	remind(time.Unix(at(10, 18, 0), 0), func(a, b string) bool { return false })
	if got := see(time.Unix(at(10, 18, 1), 0)); got != "Созвон: Сегодня, 18:00" {
		t.Errorf("%q", got)
	}
	if !dropEvent(late) || !dropEvent(day) || len(events()) != 3 {
		t.Error("not deleted")
	}
	// a spoilt file is kept beside the new one
	p := filepath.Join(storeDir(), "calendar.json")
	os.WriteFile(p, []byte("[{broken"), 0o600)
	add(eventT{Title: "Снова", Time: at(12, 9, 0)})
	if b, _ := os.ReadFile(p + ".broken"); string(b) != "[{broken" || len(events()) != 1 {
		t.Error("the spoilt file is lost")
	}
}

func TestNotesAndLooks(t *testing.T) {
	t.Setenv("USERPROFILE", t.TempDir())
	call := func(p, body string, v any) {
		w := httptest.NewRecorder()
		if !serveData(w, httptest.NewRequest("POST", "/"+p, strings.NewReader(body)), strings.SplitN(p, "?", 2)[0]) {
			t.Fatal("no answer to " + p)
		}
		if err := json.Unmarshal(w.Body.Bytes(), v); err != nil {
			t.Fatal(err)
		}
	}
	type answer struct {
		OK   bool
		Note string
		ID   int64
	}
	var a, b, r answer
	call("put/note", `{"text":"Первая\nстрока"}`, &a)
	call("put/note", `{"text":"<b>Вторая</b>"}`, &b)
	if !a.OK || !b.OK || a.ID == b.ID || len(data.Notes) != 2 {
		t.Fatalf("%+v %+v %+v", a, b, data.Notes)
	}
	call("do/note?i="+itoa(int(a.ID))+"&a=3", "", &r)
	if l := notes(); !r.OK || l[0].ID != a.ID || !l[0].Pin {
		t.Errorf("not pinned: %+v", l)
	}
	call("put/note", `{"id":`+itoa(int(a.ID))+`,"text":"Новая"}`, &r)
	if l := notes(); len(l) != 2 || l[0].Text != "Новая" || !l[0].Pin {
		t.Errorf("not changed: %+v", l)
	}
	r = answer{}
	call("do/note?i="+itoa(int(b.ID))+"&a=2", "", &r)
	if !r.OK || len(notes()) != 1 {
		t.Error("not deleted")
	}
	r = answer{}
	if call("put/note", "{", &r); r.OK || len(notes()) != 1 {
		t.Error("a broken request was saved")
	}
	if view().Tilt != 50 {
		t.Error("the usual tilt is 50")
	}
	call("do/view?i=0&a=3", "", &r)
	call("do/view?i=2&a=0", "", &r)
	if v := view(); v != (viewT{Theme: 3}) || data.View != v {
		t.Errorf("%+v", v)
	}
	r = answer{}
	if call("do/view?i=0&a=99", "", &r); r.OK || view().Theme != 3 {
		t.Error("there is no such theme")
	}
}

func TestHistory(t *testing.T) {
	var h histT
	for i := range histMost + 5 {
		h.add(loadT{CPU: i, Mem: 8, MemAll: 16, GPU: -1, Busy: 7, Bat: 50})
	}
	if len(h.CPU) != histMost || h.CPU[0] != 5 || h.Mem[0] != 50 || h.Disk[9] != 7 || h.GPU[3] != -1 {
		t.Errorf("%d %v", len(h.CPU), h.CPU[:3])
	}
	load.restart()
	time.Sleep(1100 * time.Millisecond)
	l := load.read()
	t.Logf("disks are busy for %d%%, processor %d%%, graphics %d%%", l.Busy, l.CPU, l.GPU)
	if l.Busy < -1 || l.Busy > 100 {
		t.Error(l.Busy)
	}
}

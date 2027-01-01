package main

import (
	"encoding/json"
	"os"
	"path/filepath"
	"slices"
	"strings"
	"sync"
	"time"
)

// CALENDAR and NOTES. Both live in files of this computer and are never sent anywhere.

type eventT struct {
	ID    int64  `json:"id"`
	Title string `json:"title"`
	Time  int64  `json:"time"`           // the start; of a whole day its first second
	All   bool   `json:"all"`            // takes the whole day
	Warn  int    `json:"warn"`           // minutes between the reminder and the start, -1: no reminder
	Told  int64  `json:"told,omitempty"` // the moment of the reminder that was already shown
}

type noteT struct {
	ID   int64  `json:"id"`
	Text string `json:"text"`
	Time int64  `json:"time"`
	Pin  bool   `json:"pin"`
}

const (
	eventsMost = 1000
	notesMost  = 300
	noteLong   = 20000
)

var diaryMu sync.Mutex

func readStore(name string, v any) {
	if b, err := os.ReadFile(filepath.Join(storeDir(), name+".json")); err == nil {
		json.Unmarshal(b, v)
	}
}

// changeStore gives the saved list to f and saves what f returns.
func changeStore[E any](name string, f func([]E) []E) bool {
	diaryMu.Lock()
	defer diaryMu.Unlock()
	l := []E{}
	p := filepath.Join(storeDir(), name+".json")
	if b, err := os.ReadFile(p); err == nil && json.Unmarshal(b, &l) != nil {
		os.WriteFile(p+".broken", b, 0o600) // the file cannot be read: keep a copy before it is replaced
		l = []E{}
	} else if err != nil && !os.IsNotExist(err) {
		return false
	}
	b, _ := json.MarshalIndent(f(l), "", " ")
	return writeStore(name, b)
}

func events() []eventT {
	diaryMu.Lock()
	defer diaryMu.Unlock()
	l := []eventT{}
	readStore("calendar", &l)
	slices.SortStableFunc(l, func(a, b eventT) int {
		if a.Time != b.Time {
			return int(max(-1, min(1, a.Time-b.Time)))
		}
		return strings.Compare(a.Title, b.Title)
	})
	return l
}

// notes: the pinned ones first, then the newest.
func notes() []noteT {
	diaryMu.Lock()
	defer diaryMu.Unlock()
	l := []noteT{}
	readStore("notes", &l)
	slices.SortStableFunc(l, func(a, b noteT) int {
		if a.Pin != b.Pin {
			if a.Pin {
				return -1
			}
			return 1
		}
		return int(max(-1, min(1, b.Time-a.Time)))
	})
	return l
}

func newID[E any](l []E, id func(E) int64) int64 {
	n := time.Now().UnixMilli()
	for _, x := range l {
		n = max(n, id(x)+1)
	}
	return n
}

func cutRunes(s string, n int) string {
	if r := []rune(s); len(r) > n {
		return string(r[:n])
	}
	return s
}

// moment of the reminder; of a whole day it is nine in the morning. 0: none.
func (e eventT) moment() int64 {
	if e.Warn < 0 {
		return 0
	}
	t := time.Unix(e.Time, 0)
	if e.All {
		t = time.Date(t.Year(), t.Month(), t.Day(), 9, 0, 0, 0, t.Location())
	}
	return t.Add(-time.Duration(e.Warn) * time.Minute).Unix()
}

// due: is it time to remind. A reminder that was missed while the computer was off is shown later,
// but not after the event is over.
func (e eventT) due(now int64) bool {
	m, end := e.moment(), e.Time+3600
	if e.All {
		end = e.Time + 86400
	}
	return m > 0 && m <= now && now < end && e.Told != m
}

func putEvent(e eventT, now int64) (id int64, note string, ok bool) {
	e.Title = cutRunes(strings.Join(strings.Fields(e.Title), " "), 200)
	if e.Title == "" {
		return 0, tr("Напиши, что это за событие", "Write what the event is"), false
	}
	if e.Time < 0 || e.Time > 1<<33 {
		return 0, tr("Такой даты нет", "There is no such date"), false
	}
	e.Warn, e.Told = min(max(e.Warn, -1), 7*1440), 0
	if m := e.moment(); m > 0 && m <= now {
		if e.All || e.Time <= now {
			e.Told = m
		} else {
			e.Warn = 0 // too late to warn in advance: remind at the start
		}
	}
	full := false
	ok = changeStore("calendar", func(l []eventT) []eventT {
		for i := range l {
			if l[i].ID == e.ID && e.ID != 0 {
				l[i] = e
				return l
			}
		}
		if full = len(l) >= eventsMost; full {
			return l
		}
		e.ID = newID(l, func(x eventT) int64 { return x.ID })
		return append(l, e)
	})
	switch {
	case full:
		return 0, tr("Календарь заполнен, сначала удали старое", "The calendar is full, delete something old first"), false
	case !ok:
		return 0, tr("Не удалось сохранить", "Could not save"), false
	}
	return e.ID, "", true
}

func dropEvent(id int64) bool {
	return changeStore("calendar", func(l []eventT) []eventT {
		return slices.DeleteFunc(l, func(e eventT) bool { return e.ID == id })
	})
}

func putNote(n noteT) (id int64, note string, ok bool) {
	n.Text, n.Time = cutRunes(strings.ReplaceAll(n.Text, "\r\n", "\n"), noteLong), time.Now().Unix()
	full := false
	ok = changeStore("notes", func(l []noteT) []noteT {
		for i := range l {
			if l[i].ID == n.ID && n.ID != 0 {
				n.Pin = l[i].Pin
				l[i] = n
				return l
			}
		}
		if full = len(l) >= notesMost; full {
			return l
		}
		n.ID = newID(l, func(x noteT) int64 { return x.ID })
		return append(l, n)
	})
	switch {
	case full:
		return 0, tr("Заметок слишком много, сначала удали старую", "Too many notes, delete an old one first"), false
	case !ok:
		return 0, tr("Не удалось сохранить", "Could not save"), false
	}
	return n.ID, "", true
}

func changeNote(id int64, f func(*noteT) (keep bool)) bool {
	return changeStore("notes", func(l []noteT) []noteT {
		for i := range l {
			if l[i].ID == id {
				if !f(&l[i]) {
					return slices.Delete(l, i, i+1)
				}
				break
			}
		}
		return l
	})
}

// when: the start of an event in words, for a reminder.
func (e eventT) when(now time.Time) string {
	t, s := time.Unix(e.Time, 0).In(now.Location()), ""
	day := func(t time.Time) time.Time { return time.Date(t.Year(), t.Month(), t.Day(), 12, 0, 0, 0, time.UTC) }
	switch int(day(t).Sub(day(now)).Hours() / 24) {
	case 0:
		s = tr("Сегодня", "Today")
	case 1:
		s = tr("Завтра", "Tomorrow")
	default:
		s = t.Format("02.01")
	}
	if e.All {
		return s
	}
	return s + ", " + t.Format("15:04")
}

// remind shows what is due and remembers it.
func remind(now time.Time, show func(title, text string) bool) {
	for _, e := range events() {
		if !e.due(now.Unix()) || !show(e.Title, e.when(now)) {
			continue
		}
		changeStore("calendar", func(l []eventT) []eventT {
			for i := range l {
				if l[i].ID == e.ID {
					l[i].Told = e.moment()
				}
			}
			return l
		})
	}
}

func watchEvents() {
	for ; ; time.Sleep(15 * time.Second) {
		remind(time.Now(), func(title, text string) bool { return trayNote(title, text, openFromTray) })
	}
}

/* ---------- the last hour of the computer, for the graphs of STATUS ---------- */

const (
	histStep = 20 * time.Second
	histMost = 180
)

type histT struct {
	CPU  []int `json:"cpu"`
	Mem  []int `json:"mem"`
	GPU  []int `json:"gpu"`
	Disk []int `json:"disk"`
	Bat  []int `json:"bat"`
}

var (
	histMu sync.Mutex
	hist   histT
)

func (h *histT) add(l loadT) {
	put := func(s *[]int, v int) {
		if *s = append(*s, v); len(*s) > histMost {
			*s = slices.Clone((*s)[1:])
		}
	}
	m := 0
	if l.MemAll > 0 {
		m = int(100*l.Mem/l.MemAll + .5)
	}
	put(&h.CPU, l.CPU)
	put(&h.Mem, m)
	put(&h.GPU, l.GPU)
	put(&h.Disk, l.Busy)
	put(&h.Bat, l.Bat)
}

func history() histT {
	histMu.Lock()
	defer histMu.Unlock()
	return histT{slices.Clone(hist.CPU), slices.Clone(hist.Mem), slices.Clone(hist.GPU), slices.Clone(hist.Disk), slices.Clone(hist.Bat)}
}

func watchLoad() {
	for {
		time.Sleep(histStep)
		if l := load.read(); l.Ready {
			histMu.Lock()
			hist.add(l)
			histMu.Unlock()
		}
	}
}

/* ---------- the looks of the menu ---------- */

type viewT struct {
	Theme  int `json:"theme"`
	Accent int `json:"accent"`
	Tilt   int `json:"tilt"`  // how strongly the picture follows the mouse, 50 is the usual
	Clock  int `json:"clock"` // 0: 24 hours, 1: 12 hours, 2: hidden
}

func view() viewT {
	if v := loadSettings().View; v != nil {
		return *v
	}
	return viewT{Tilt: 50}
}

func changeView(what, v int) bool {
	most := []int{5, 4, 100, 2} // the last theme, colour, tilt and clock in look.js
	if what < 0 || what >= len(most) || v < 0 || v > most[what] {
		return false
	}
	return changeSettings(func(s *settingsT) {
		if s.View == nil {
			s.View = &viewT{Tilt: 50}
		}
		*[]*int{&s.View.Theme, &s.View.Accent, &s.View.Tilt, &s.View.Clock}[what] = v
	})
}

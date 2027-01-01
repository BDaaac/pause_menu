package main

import (
	"bufio"
	"bytes"
	"encoding/json"
	"image"
	"image/jpeg"
	"io"
	"io/fs"
	"os"
	"path/filepath"
	"regexp"
	"sort"
	"strings"
	"time"
	"unsafe"

	"golang.org/x/sys/windows"
)

func home() string { h, _ := os.UserHomeDir(); return h }

/* ---------- downloads ---------- */

type fileT struct {
	Name string `json:"name"`
	Ext  string `json:"ext"`
	Size int64  `json:"size"`
	Time int64  `json:"time"`
	Kind string `json:"kind"` // doc, pic, zip, dir, or empty
	Gone bool   `json:"gone"` // a file of the shelf that is not there any more
	path string
}

var kinds = map[string]string{}

func init() {
	for k, l := range map[string]string{"doc": "pdf doc docx xls xlsx ppt pptx txt md csv rtf odt epub fb2 djvu", "pic": "png jpg jpeg webp gif bmp svg heic avif psd", "zip": "zip rar 7z tar gz iso"} {
		for _, e := range strings.Fields(l) {
			kinds[e] = k
		}
	}
}

func downloads() []fileT {
	dir, err := windows.KnownFolderPath(windows.FOLDERID_Downloads, 0)
	if err != nil {
		return nil
	}
	es, _ := os.ReadDir(dir)
	out := []fileT{}
	for _, e := range es {
		i, err := e.Info()
		if err != nil || !i.Mode().IsRegular() || strings.EqualFold(e.Name(), "desktop.ini") {
			continue
		}
		x := strings.ToLower(strings.TrimPrefix(filepath.Ext(e.Name()), "."))
		if x == "crdownload" || x == "part" || x == "tmp" {
			continue
		}
		out = append(out, fileT{strings.TrimSuffix(e.Name(), filepath.Ext(e.Name())), x, i.Size(), i.ModTime().Unix(), kinds[x], false, filepath.Join(dir, e.Name())})
	}
	sort.Slice(out, func(i, j int) bool { return out[i].Time > out[j].Time })
	return out
}

// recycle moves a file to the Recycle Bin. If Windows can only erase it for good, Windows asks first.
func recycle(path string) bool {
	from, err := windows.UTF16FromString(path)
	if err != nil {
		return false
	}
	from = append(from, 0)
	op := struct {
		hwnd    uintptr
		fn      uint32
		from    *uint16
		to      uintptr
		flags   uint16
		aborted int32
		maps    uintptr
		title   uintptr
	}{hwnd: hwndMain, fn: 3, from: &from[0], flags: 0x40 | 0x10 | 0x4000}
	r := uintptr(1)
	withCOM(func() { r, _, _ = shell.NewProc("SHFileOperationW").Call(uintptr(unsafe.Pointer(&op))) })
	return r == 0 && op.aborted == 0 && !exists(path)
}

/* ---------- AI assistants ---------- */

type agentT struct {
	Name string `json:"name"`
	Time int64  `json:"time"`
	Text string `json:"text"` // the last thing the person asked
	Dir  string `json:"dir"`
	cwd  string
	id   string
	cmd  string
}

var reID = regexp.MustCompile(`^[0-9A-Za-z-]{6,64}$`)

func newest(root string, depth int, ok func(rel string) bool, n int) []string {
	type f struct {
		p string
		t time.Time
	}
	var fs_ []f
	filepath.WalkDir(root, func(p string, d fs.DirEntry, err error) error {
		if err != nil {
			return nil
		}
		rel, _ := filepath.Rel(root, p)
		if d.IsDir() {
			if rel != "." && strings.Count(rel, `\`)+1 >= depth {
				return filepath.SkipDir
			}
			return nil
		}
		if ok(rel) {
			if i, err := d.Info(); err == nil {
				fs_ = append(fs_, f{p, i.ModTime()})
			}
		}
		return nil
	})
	sort.Slice(fs_, func(i, j int) bool { return fs_[i].t.After(fs_[j].t) })
	var out []string
	for i := 0; i < len(fs_) && i < n; i++ {
		out = append(out, fs_[i].p)
	}
	return out
}

// tailLines gives the last lines of a file, the newest first.
func tailLines(p string, size int64, f func([]byte) bool) {
	h, err := os.Open(p)
	if err != nil {
		return
	}
	defer h.Close()
	st, err := h.Stat()
	if err != nil {
		return
	}
	at := max(0, st.Size()-size)
	b := make([]byte, st.Size()-at)
	n, _ := h.ReadAt(b, at)
	ls := bytes.Split(b[:n], []byte("\n"))
	for i := len(ls) - 1; i >= 0; i-- {
		if len(ls[i]) > 2 && f(ls[i]) {
			return
		}
	}
}

func textOf(raw json.RawMessage) string {
	var s string
	if json.Unmarshal(raw, &s) == nil {
		return s
	}
	var a []struct{ Type, Text string }
	json.Unmarshal(raw, &a)
	for _, x := range a {
		if x.Text != "" && person(x.Text) != "" && (x.Type == "text" || x.Type == "input_text" || x.Type == "") {
			return x.Text
		}
	}
	return ""
}

// person drops texts that programs, not people, put into a conversation.
func person(s string) string {
	if i := strings.LastIndex(s, "\n## My request"); i >= 0 { // Codex puts a list of files before the question
		_, s, _ = strings.Cut(s[i+1:], ":")
	}
	s = strings.TrimSpace(s)
	if s == "" || strings.HasPrefix(s, "<") || strings.HasPrefix(s, "# AGENTS.md") || strings.HasPrefix(s, "This session is being continued") || strings.HasPrefix(s, "[Request interrupted") || strings.HasPrefix(s, "Caveat:") {
		return ""
	}
	r := []rune(strings.Join(strings.Fields(s), " "))
	if len(r) > 160 {
		r = append(r[:157], '…')
	}
	return string(r)
}

func modTime(p string) int64 {
	if i, err := os.Stat(p); err == nil {
		return i.ModTime().Unix()
	}
	return 0
}

func agents() []agentT {
	h := home()
	out := []agentT{}
	add := func(a agentT) {
		if a.cwd == "" || !exists(a.cwd) {
			a.cwd = h
		}
		a.Dir = filepath.Base(a.cwd)
		if a.cwd == h {
			a.Dir = tr("домашняя папка", "home folder")
		}
		out = append(out, a)
	}
	type line struct {
		Type, Cwd   string
		IsSidechain bool
		IsMeta      bool
		Message     struct{ Content json.RawMessage }
		LastPrompt  string // Claude repeats the last question near the end of the file
	}
	scan := func(p string, a *agentT) {
		for _, size := range []int64{1 << 20, 12 << 20} {
			tailLines(p, size, func(l []byte) bool {
				if !bytes.Contains(l, []byte(`"user"`)) && !bytes.Contains(l, []byte(`"last-prompt"`)) && a.cwd != "" {
					return false
				}
				var x line
				if json.Unmarshal(l, &x) != nil {
					return false
				}
				if a.cwd == "" {
					a.cwd = x.Cwd
				}
				if a.Text == "" && x.Type == "last-prompt" {
					a.Text = person(x.LastPrompt)
				}
				if a.Text == "" && x.Type == "user" && !x.IsMeta && !x.IsSidechain {
					a.Text = person(textOf(x.Message.Content))
				}
				return a.Text != "" && a.cwd != ""
			})
			if a.Text != "" {
				return
			}
		}
	}
	for _, p := range newest(filepath.Join(h, `.claude\projects`), 2, func(r string) bool {
		return strings.HasSuffix(r, ".jsonl") && strings.Count(r, `\`) == 1 && !strings.HasPrefix(filepath.Base(r), "agent-")
	}, 1) {
		a := agentT{Name: "Claude", Time: modTime(p), id: strings.TrimSuffix(filepath.Base(p), ".jsonl"), cmd: "claude --resume "}
		scan(p, &a)
		add(a)
	}
	for _, p := range newest(filepath.Join(h, `.codex\sessions`), 5, func(r string) bool { return strings.HasSuffix(r, ".jsonl") }, 12) {
		f, err := os.Open(p)
		if err != nil {
			continue
		}
		first, _ := bufio.NewReaderSize(f, 1<<16).ReadBytes('\n')
		f.Close()
		var meta struct {
			Payload struct {
				ID, Cwd string
				Parent  string `json:"parent_thread_id"`
			}
		}
		if json.Unmarshal(first, &meta) != nil || meta.Payload.Parent != "" { // a helper started by another conversation
			continue
		}
		a := agentT{Name: "Codex", Time: modTime(p), id: meta.Payload.ID, cwd: meta.Payload.Cwd, cmd: "codex resume "}
		tailLines(p, 8<<20, func(l []byte) bool {
			if !bytes.Contains(l, []byte(`"user"`)) {
				return false
			}
			var x struct {
				Payload struct {
					Type, Role string
					Content    json.RawMessage
				}
			}
			if json.Unmarshal(l, &x) == nil && x.Payload.Type == "message" && x.Payload.Role == "user" {
				a.Text = person(textOf(x.Payload.Content))
			}
			return a.Text != ""
		})
		add(a)
		break
	}
	for _, p := range newest(filepath.Join(h, `.gemini\tmp`), 3, func(r string) bool {
		return strings.Contains(r, `\chats\`) && (strings.HasSuffix(r, ".json") || strings.HasSuffix(r, ".jsonl"))
	}, 1) {
		a := agentT{Name: "Gemini", Time: modTime(p), id: "latest", cmd: "gemini --resume "}
		b, _ := os.ReadFile(filepath.Join(filepath.Dir(filepath.Dir(p)), ".project_root"))
		a.cwd = strings.TrimSpace(string(b))
		type gm struct {
			Type    string
			Content json.RawMessage
		}
		take := func(m gm) {
			if m.Type == "user" {
				if t := person(textOf(m.Content)); t != "" {
					a.Text = t
				}
			}
		}
		if f, err := os.Open(p); err == nil {
			t, _ := io.ReadAll(io.LimitReader(f, 16<<20))
			f.Close()
			var whole struct{ Messages []gm }
			if strings.HasSuffix(p, ".json") && json.Unmarshal(t, &whole) == nil {
				for _, m := range whole.Messages {
					take(m)
				}
			} else {
				for _, l := range bytes.Split(t, []byte("\n")) {
					var m gm
					if json.Unmarshal(l, &m) == nil {
						take(m)
					}
				}
			}
		}
		add(a)
	}
	for _, p := range newest(filepath.Join(h, `.qwen\projects`), 4, func(r string) bool { return strings.HasSuffix(r, ".jsonl") }, 1) {
		a := agentT{Name: "Qwen", Time: modTime(p), id: strings.TrimSuffix(filepath.Base(p), ".jsonl"), cmd: "qwen --resume "}
		scan(p, &a)
		add(a)
	}
	sort.SliceStable(out, func(i, j int) bool { return out[i].Time > out[j].Time })
	if len(out) > 3 {
		out = out[:3]
	}
	return out
}

func (a agentT) run(i int) string {
	tool := strings.Fields(a.cmd)[0]
	dir := strings.ReplaceAll(a.cwd, ";", `\;`)
	switch i {
	case 0:
		if !reID.MatchString(a.id) {
			return tr("Не нашёл, какой разговор продолжить", "Could not find the chat to continue")
		}
		afterHide(func() { go start("", wtPath(), `-d "`+dir+`" cmd /k `+a.cmd+a.id, "") })
	case 1:
		afterHide(func() { go start("", wtPath(), `-d "`+dir+`" cmd /k `+tool, "") })
	default:
		afterHide(func() { go start("", a.cwd, "", "") })
	}
	return "close"
}

/* ---------- saved workplaces on disk ---------- */

const slots = 3

func storeDir() string { return filepath.Join(home(), ".pause-menu") }

func loadDesks() (d [slots]*savedDesk) {
	if b, err := os.ReadFile(filepath.Join(storeDir(), "desks.json")); err == nil {
		json.Unmarshal(b, &d)
	}
	return
}

func saveDesk(i int, ws []topWin, s *img) string {
	if len(ws) == 0 {
		return tr("Нет открытых окон", "No windows are open")
	}
	all := loadDesks()
	d := snapshotDesk(ws)
	all[i] = &d
	b, _ := json.MarshalIndent(all, "", " ")
	if os.MkdirAll(storeDir(), 0o700) != nil {
		return tr("Не удалось создать папку для сохранений", "Could not create the folder for saves")
	}
	tmp := filepath.Join(storeDir(), "desks.tmp")
	if os.WriteFile(tmp, b, 0o600) != nil || os.Rename(tmp, filepath.Join(storeDir(), "desks.json")) != nil {
		return tr("Не удалось сохранить", "Could not save")
	}
	if s != nil {
		var o bytes.Buffer
		jpeg.Encode(&o, small(s, 480), &jpeg.Options{Quality: 82})
		os.WriteFile(thumbPath(i), o.Bytes(), 0o600)
	}
	return ""
}

func thumbPath(i int) string { return filepath.Join(storeDir(), "desk"+itoa(i+1)+".jpg") }

func small(s *img, w int) image.Image {
	h := s.H * w / s.W
	o := image.NewRGBA(image.Rect(0, 0, w, h))
	for y := range h {
		for x := range w {
			x0, x1, y0, y1 := x*s.W/w, (x+1)*s.W/w, y*s.H/h, (y+1)*s.H/h
			var c [3]int
			n := 0
			for yy := y0; yy < max(y1, y0+1); yy++ {
				for xx := x0; xx < max(x1, x0+1); xx++ {
					p := s.Pix[((s.H-1-yy)*s.W+xx)*4:]
					c[0], c[1], c[2], n = c[0]+int(p[0]), c[1]+int(p[1]), c[2]+int(p[2]), n+1
				}
			}
			q := o.Pix[y*o.Stride+x*4:]
			q[0], q[1], q[2], q[3] = byte(c[0]/n), byte(c[1]/n), byte(c[2]/n), 255
		}
	}
	return o
}

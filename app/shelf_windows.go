package main

import (
	"encoding/json"
	"os"
	"path/filepath"
	"strings"
	"sync"
)

// The shelf: files kept at hand. Only their addresses are stored, the files stay where they are.

const shelfMost = 18

var shelfMu sync.Mutex

func shelfPath() string { return filepath.Join(storeDir(), "shelf.json") }

func shelfPaths() (l []string) {
	if b, err := os.ReadFile(shelfPath()); err == nil {
		json.Unmarshal(b, &l)
	}
	return
}

func saveShelf(l []string) bool {
	b, _ := json.MarshalIndent(l, "", " ")
	return writeStore("shelf", b)
}

// writeStore replaces a file of the program in one step: a crash in the middle cannot spoil it.
func writeStore(name string, b []byte) bool {
	if os.MkdirAll(storeDir(), 0o700) != nil {
		return false
	}
	p := filepath.Join(storeDir(), name)
	return os.WriteFile(p+".tmp", b, 0o600) == nil && os.Rename(p+".tmp", p+".json") == nil
}

func fileInfo(path string) fileT {
	x := strings.ToLower(strings.TrimPrefix(filepath.Ext(path), "."))
	f := fileT{Name: strings.TrimSuffix(filepath.Base(path), filepath.Ext(path)), Ext: x, Kind: kinds[x], path: path}
	i, err := os.Stat(path)
	if err != nil {
		f.Gone = true
		return f
	}
	f.Size, f.Time = i.Size(), i.ModTime().Unix()
	if i.IsDir() {
		f.Name, f.Ext, f.Kind, f.Size = filepath.Base(path), "", "dir", 0
	}
	return f
}

func shelf() []fileT {
	shelfMu.Lock()
	defer shelfMu.Unlock()
	out := []fileT{}
	for _, p := range shelfPaths() {
		out = append(out, fileInfo(p))
	}
	return out
}

func shelfAdd(paths ...string) (note string, ok bool) {
	shelfMu.Lock()
	defer shelfMu.Unlock()
	l := shelfPaths()
	n := 0
	for _, p := range paths {
		if !filepath.IsAbs(p) || hasPath(l, p) {
			continue
		}
		if len(l) >= shelfMost {
			if n == 0 {
				return tr("Полка заполнена, сначала убери что-нибудь", "The shelf is full, remove something first"), false
			}
			break
		}
		l = append([]string{p}, l...)
		n++
	}
	if n == 0 {
		return tr("Это уже на полке", "This is already on the shelf"), false
	}
	if !saveShelf(l) {
		return tr("Не удалось сохранить", "Could not save"), false
	}
	if n > 1 {
		return tr("На полке, файлов: ", "On the shelf, files: ") + itoa(n), true
	}
	return tr("На полке: ", "On the shelf: ") + filepath.Base(l[0]), true
}

func shelfRemove(path string) bool {
	shelfMu.Lock()
	defer shelfMu.Unlock()
	out := []string{}
	for _, p := range shelfPaths() {
		if !strings.EqualFold(p, path) {
			out = append(out, p)
		}
	}
	return saveShelf(out)
}

func hasPath(l []string, p string) bool {
	for _, x := range l {
		if strings.EqualFold(x, p) {
			return true
		}
	}
	return false
}

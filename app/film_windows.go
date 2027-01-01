package main

import (
	"bytes"
	"net/http"
	"os"
	"path/filepath"
	"strings"
	"time"
)

// PAUSE.exe -film folder [lang] shows the menu over the real desktop for a video: it opens by itself, walks through
// the sections and closes. The water, the screenshot and the windows are real; files, talks and notes come from the
// made-up computer in the folder (demo of the repository), and no action reaches Windows.
var film string

const filmWait = 1500 * time.Millisecond

func startFilm(a []string) {
	film = a[0]
	if len(a) > 1 {
		for i, l := range langs {
			if l == a[1] {
				langNow.Store(int32(i))
			}
		}
	}
}

// filmed answers what is different while a video is made.
func filmed(w http.ResponseWriter, r *http.Request, p string) bool {
	if film == "" {
		return false
	}
	switch {
	case p == "index.html":
		b, _ := webFS.ReadFile("web/index.html")
		w.Header().Set("Content-Type", "text/html; charset=utf-8")
		w.Write(bytes.Replace(b, []byte("<head>"), []byte(`<head><script src="film/film.js"></script>`), 1))
	case p == "film/film.js", p == "film/world.mjs":
		b, err := os.ReadFile(filepath.Join(film, filepath.Base(p)))
		if err != nil {
			w.WriteHeader(404)
			return true
		}
		w.Header().Set("Content-Type", "text/javascript; charset=utf-8")
		w.Write(b)
	case p == "data", p == "load", p == "media", strings.HasPrefix(p, "do/"), strings.HasPrefix(p, "put/"),
		strings.HasPrefix(p, "thumb/"), strings.HasPrefix(p, "clip/"), strings.HasPrefix(p, "cover/"):
		w.WriteHeader(403) // nothing of the real computer but the picture of the screen
	default:
		return false
	}
	return true
}

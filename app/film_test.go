package main

import (
	"io"
	"net/http"
	"strings"
	"testing"
)

// While a video is made, nothing of the real computer but the picture of the screen may get out.
func TestFilmHidesTheComputer(t *testing.T) {
	film = "../demo"
	defer func() { film = "" }()
	url, err := serve()
	if err != nil {
		t.Fatal(err)
	}
	get := func(method, p string) (int, string) {
		q, _ := http.NewRequest(method, url+p, strings.NewReader("{}"))
		r, err := http.DefaultClient.Do(q)
		if err != nil {
			t.Fatal(err)
		}
		defer r.Body.Close()
		b, _ := io.ReadAll(r.Body)
		return r.StatusCode, string(b)
	}
	for _, p := range []string{"data", "load", "media", "thumb/0", "clip/1", "cover/x"} {
		if c, _ := get("GET", p); c != 403 {
			t.Errorf("%s: %d", p, c)
		}
	}
	for _, p := range []string{"do/file?i=0&a=2", "do/lock?i=0", "put/note"} {
		if c, _ := get("POST", p); c != 403 {
			t.Errorf("%s: %d", p, c)
		}
	}
	if c, b := get("GET", "index.html?lang=ru"); c != 200 || !strings.Contains(b, `src="film/film.js"`) {
		t.Errorf("page: %d", c)
	}
	for _, p := range []string{"film/film.js", "film/world.mjs", "live.js"} {
		if c, b := get("GET", p); c != 200 || len(b) < 1000 {
			t.Errorf("%s: %d, %d bytes", p, c, len(b))
		}
	}
	if c, _ := get("GET", "film/../../app/go.mod"); c == 200 {
		t.Error("other files of the folder are served")
	}
}

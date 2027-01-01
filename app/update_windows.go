package main

import (
	"encoding/json"
	"io"
	"net/http"
	"regexp"
	"strconv"
	"strings"
	"sync"
	"time"
)

// Once a day the program asks GitHub for the number of the newest version. Nothing about the person is sent,
// nothing is downloaded by itself: the release page opens when the person asks for it. SYSTEM has a switch for this.

const (
	version     = "1.1.1"
	releasePage = "https://github.com/BDaaac/pause_menu/releases/latest"
)

type updT struct {
	Now  string `json:"now"`
	New  string `json:"new"` // empty: nothing newer is known
	Auto bool   `json:"auto"`
}

var (
	latestURL = "https://api.github.com/repos/BDaaac/pause_menu/releases/latest"
	updMu     sync.Mutex
	updNew    string
	reVersion = regexp.MustCompile(`^v?(\d{1,4})\.(\d{1,4})(?:\.(\d{1,4}))?$`)
)

func updates() updT {
	updMu.Lock()
	defer updMu.Unlock()
	return updT{version, updNew, !loadSettings().NoUpdates}
}

// newer: is version a later than b. What does not look like a version is never later.
func newer(a, b string) bool {
	x, y := reVersion.FindStringSubmatch(a), reVersion.FindStringSubmatch(b)
	if x == nil || y == nil {
		return false
	}
	for i := 1; i < 4; i++ {
		p, _ := strconv.Atoi(x[i])
		q, _ := strconv.Atoi(y[i])
		if p != q {
			return p > q
		}
	}
	return false
}

// checkUpdate returns the newer version, empty if there is none; ok is false without an answer from GitHub.
func checkUpdate() (v string, ok bool) {
	q, err := http.NewRequest("GET", latestURL, nil)
	if err != nil {
		return
	}
	q.Header.Set("User-Agent", "PAUSE")
	q.Header.Set("Accept", "application/vnd.github+json")
	r, err := (&http.Client{Timeout: 8 * time.Second}).Do(q)
	if err != nil {
		return
	}
	defer r.Body.Close()
	var x struct {
		Tag string `json:"tag_name"`
	}
	if r.StatusCode != 200 || json.NewDecoder(io.LimitReader(r.Body, 1<<20)).Decode(&x) != nil || !reVersion.MatchString(x.Tag) {
		return
	}
	if newer(x.Tag, version) {
		v = strings.TrimPrefix(x.Tag, "v")
	}
	updMu.Lock()
	updNew = v
	updMu.Unlock()
	return v, true
}

func watchUpdates() {
	time.Sleep(90 * time.Second)
	for last := (time.Time{}); ; time.Sleep(30 * time.Minute) {
		if loadSettings().NoUpdates || time.Since(last) < 24*time.Hour {
			continue
		}
		v, ok := checkUpdate()
		if !ok {
			continue
		}
		last = time.Now()
		if v != "" && loadSettings().Told != v && trayNote(tr("Вышла PAUSE ", "PAUSE is out: ")+v, tr("Нажми, чтобы открыть страницу с новой версией", "Click to open the page with the new version"), openPage) {
			changeSettings(func(s *settingsT) { s.Told = v }) // one message for each version
		}
	}
}

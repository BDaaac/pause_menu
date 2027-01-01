package main

import (
	"encoding/json"
	"os"
	"path/filepath"
	"slices"
	"sync"
	"sync/atomic"
)

// The menu speaks five languages. The Russian and the English version of a text stand together where it is used:
// tr("Закрыть", "Close") here, L('Закрыть','Close') in web/*.js. The others are in web/texts.json, found by the English one.
var (
	langs   = []string{"ru", "en", "zh", "ja", "ko"}
	langNow atomic.Int32 // number in langs
	texts   = sync.OnceValue(func() map[string][]string {
		var l [][]string
		b, _ := webFS.ReadFile("web/texts.json")
		json.Unmarshal(b, &l)
		m := map[string][]string{}
		for _, x := range l {
			if len(x) == len(langs)-1 {
				m[x[0]] = x
			}
		}
		return m
	})
)

func tr(ru, en string) string {
	switch n := langNow.Load(); n {
	case 0:
		return ru
	case 1:
		return en
	default:
		if t := texts()[en]; t != nil {
			return t[n-1]
		}
		return en
	}
}

func langCode() string { return langs[langNow.Load()] }

type settingsT struct {
	Lang      string `json:"lang"`          // one of langs, or empty: the language of Windows decides
	Key       *keyT  `json:"key,omitempty"` // opens the menu; without it the usual keys are tried
	NoUpdates bool   `json:"noUpdates,omitempty"`
	Told      string `json:"told,omitempty"` // the new version the person already knows about
	View      *viewT `json:"view,omitempty"`
}

var settingsMu sync.Mutex

func loadSettings() (s settingsT) {
	settingsMu.Lock()
	defer settingsMu.Unlock()
	return readSettings()
}
func readSettings() (s settingsT) {
	if b, err := os.ReadFile(settingsPath()); err == nil {
		json.Unmarshal(b, &s)
	}
	return
}

// changeSettings saves one change and keeps the rest. Returns false if it could not be saved.
func changeSettings(f func(*settingsT)) bool {
	settingsMu.Lock()
	defer settingsMu.Unlock()
	s := readSettings()
	f(&s)
	b, _ := json.Marshal(s)
	return writeStore("settings", b)
}

func settingsPath() string { return filepath.Join(storeDir(), "settings.json") }

func initLang() {
	s := loadSettings()
	id, _, _ := k32.NewProc("GetUserDefaultUILanguage").Call()
	langNow.Store(int32(startLang(s.Lang, uint16(id))))
}

// startLang: the choice made in the menu comes first, then the language of Windows.
func startLang(chosen string, windowsID uint16) int {
	if i := slices.Index(langs, chosen); i >= 0 {
		return i
	}
	switch windowsID & 0x3ff { // the lower bits are the language, the rest is the country
	case 0x19, 0x23, 0x3f: // Russian, Belarusian, Kazakh
		return 0
	case 0x04:
		return 2
	case 0x11:
		return 3
	case 0x12:
		return 4
	}
	return 1
}

// setLang switches the menu and remembers the choice. Returns false if it could not be saved.
func setLang(n int) bool {
	langNow.Store(int32(min(max(n, 0), len(langs)-1)))
	return changeSettings(func(s *settingsT) { s.Lang = langCode() })
}

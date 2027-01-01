package main

import (
	"encoding/json"
	"os"
	"path/filepath"
	"sync/atomic"
)

// The menu speaks Russian or English. Both versions of a text stand together where it is used:
// tr("Закрыть", "Close") here, L('Закрыть','Close') in web/*.js.
var english atomic.Bool

func tr(ru, en string) string {
	if english.Load() {
		return en
	}
	return ru
}

func langCode() string { return tr("ru", "en") }

type settingsT struct {
	Lang string `json:"lang"` // "ru", "en", or empty: the language of Windows decides
}

func settingsPath() string { return filepath.Join(storeDir(), "settings.json") }

func initLang() {
	var s settingsT
	if b, err := os.ReadFile(settingsPath()); err == nil {
		json.Unmarshal(b, &s)
	}
	id, _, _ := k32.NewProc("GetUserDefaultUILanguage").Call()
	english.Store(startsEnglish(s.Lang, uint16(id)))
}

// startsEnglish: the choice made in the menu comes first, then the language of Windows.
func startsEnglish(chosen string, windowsID uint16) bool {
	switch chosen {
	case "en":
		return true
	case "ru":
		return false
	}
	switch windowsID & 0x3ff { // the lower bits are the language, the rest is the country
	case 0x19, 0x23, 0x3f: // Russian, Belarusian, Kazakh
		return false
	}
	return true
}

// setLang switches the menu and remembers the choice. Returns false if it could not be saved.
func setLang(en bool) bool {
	english.Store(en)
	b, _ := json.Marshal(settingsT{langCode()})
	if os.MkdirAll(storeDir(), 0o700) != nil {
		return false
	}
	tmp := filepath.Join(storeDir(), "settings.tmp")
	return os.WriteFile(tmp, b, 0o600) == nil && os.Rename(tmp, settingsPath()) == nil
}

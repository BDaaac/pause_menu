package main

import (
	"encoding/json"
	"go/ast"
	"go/parser"
	gotoken "go/token"
	"net/http/httptest"
	"os"
	"path/filepath"
	"regexp"
	"strings"
	"testing"
	"time"
)

var cyr = regexp.MustCompile(`\p{Cyrillic}`)

func TestStartLang(t *testing.T) {
	for _, c := range []struct {
		chosen string
		id     uint16
		want   string
	}{
		{"", 0x0419, "ru"}, {"", 0x043f, "ru"}, {"", 0x0423, "ru"}, // Windows in Russian, Kazakh, Belarusian
		{"", 0x0409, "en"}, {"", 0x0809, "en"}, {"", 0x0407, "en"}, // English (US, UK), German
		{"", 0x0804, "zh"}, {"", 0x0404, "zh"}, {"", 0x0411, "ja"}, {"", 0x0412, "ko"},
		{"en", 0x0419, "en"}, {"ru", 0x0409, "ru"}, {"ja", 0x0419, "ja"}, {"??", 0x0419, "ru"},
	} {
		if got := langs[startLang(c.chosen, c.id)]; got != c.want {
			t.Errorf("startLang(%q, %#x) = %v", c.chosen, c.id, got)
		}
	}
}

func TestSetLangIsRemembered(t *testing.T) {
	t.Setenv("USERPROFILE", t.TempDir())
	defer langNow.Store(langNow.Load())
	for n, code := range langs {
		if !setLang(n) {
			t.Fatal("not saved")
		}
		langNow.Store(int32((n + 1) % len(langs)))
		if initLang(); langCode() != code {
			t.Errorf("chosen %s, after a restart %s", code, langCode())
		}
	}
}

// The way the page does it: ask for the other language, then take the data again. Runs on the real Windows.
func TestSwitchLanguage(t *testing.T) {
	t.Setenv("USERPROFILE", t.TempDir())
	defer langNow.Store(langNow.Load())
	collect(nil, 0) // fills the caches, as at the start of the program
	<-dataOK
	call := func(method, p string, v any) {
		w := httptest.NewRecorder()
		if !serveData(w, httptest.NewRequest(method, "/"+p, nil), strings.SplitN(p, "?", 2)[0]) {
			t.Fatal("no answer to " + p)
		}
		if err := json.Unmarshal(w.Body.Bytes(), v); err != nil {
			t.Fatal(err)
		}
	}
	for _, c := range []struct{ p, lang, start string }{{"do/lang?i=1", "en", "Start"}, {"do/lang?i=3", "ja", "起動"}, {"do/lang?i=0", "ru", "Запустить"}} {
		began := time.Now()
		var r struct {
			OK   bool
			Note string
		}
		call("POST", c.p, &r)
		if !r.OK || r.Note != "" {
			t.Fatalf("%s: %+v", c.p, r)
		}
		var d dataT
		call("GET", "data", &d)
		if d.Lang != c.lang {
			t.Errorf("%s: the data is in %q", c.p, d.Lang)
		}
		n := 0
		for _, a := range d.Apps {
			for _, x := range a.Acts {
				if n++; cyr.MatchString(x.Label) != (c.lang == "ru") && x.Label != "Claude Code in terminal" {
					t.Errorf("%s: action %q", c.lang, x.Label)
				}
			}
			if !a.Run && len(a.Acts) > 0 && a.Acts[0].Label != c.start {
				t.Errorf("%s: a program that is not running offers %q", c.lang, a.Acts[0].Label)
			}
		}
		t.Logf("%s: %d programs, %d actions, %d ms", c.lang, len(d.Apps), n, time.Since(began).Milliseconds())
	}
}

// Every Russian text in the Go code must have its English version beside it: be the first argument of tr,
// or the first of a pair in niceNames.
func TestEveryTextHasEnglish(t *testing.T) {
	files, _ := filepath.Glob("*.go")
	for _, f := range files {
		if strings.HasSuffix(f, "_test.go") {
			continue
		}
		fset := gotoken.NewFileSet()
		tree, err := parser.ParseFile(fset, f, nil, 0)
		if err != nil {
			t.Fatal(err)
		}
		ok := map[ast.Node]bool{}
		pair := func(l []ast.Expr) {
			if len(l) == 2 {
				if b, is := l[1].(*ast.BasicLit); !is || !cyr.MatchString(b.Value) && len(b.Value) > 2 {
					ast.Inspect(l[0], func(n ast.Node) bool { ok[n] = true; return true })
				}
			}
		}
		ast.Inspect(tree, func(n ast.Node) bool {
			switch x := n.(type) {
			case *ast.CallExpr:
				if id, is := x.Fun.(*ast.Ident); is && id.Name == "tr" {
					pair(x.Args)
				}
			case *ast.CompositeLit:
				if x.Type == nil {
					pair(x.Elts)
				}
			case *ast.BasicLit:
				if x.Kind == gotoken.STRING && cyr.MatchString(x.Value) && !ok[x] {
					t.Errorf("%s: no English for %s", fset.Position(x.Pos()), x.Value)
				}
			}
			return true
		})
	}
}

// Every English text has a Chinese, a Japanese and a Korean version in web/texts.json, with the same inserted values.
func TestEveryTextHasEveryLanguage(t *testing.T) {
	str := `"((?:[^"\\]|\\.)*)"`
	one := `(?:'((?:[^'\\]|\\.)*)'|` + "`((?:[^`\\\\]|\\\\.)*)`)"
	inGo := regexp.MustCompile(`(?:\btr\(|\{)\s*` + str + `\s*,\s*` + str + `\s*[,)}]`)
	inPage := regexp.MustCompile(`(?:\bL\(|\[)\s*` + one + `\s*,\s*` + one)
	count := regexp.MustCompile(`\bpl\([^']*'[^']*','[^']*','[^']*','([^']*)'`)
	value := regexp.MustCompile(`\$\{[^{}]*(?:\{[^{}]*\}[^{}]*)*\}`)
	seen := map[string]string{}
	add := func(s, f string) {
		s = strings.NewReplacer(`\n`, "\n", `\'`, "'", `\"`, `"`).Replace(s)
		n := 0
		seen[value.ReplaceAllStringFunc(s, func(string) string { n++; return "{" + itoa(n) + "}" })] = f
	}
	files, _ := filepath.Glob("*.go")
	page, _ := filepath.Glob("web/*.js")
	for _, f := range append(files, page...) {
		b, _ := os.ReadFile(f)
		switch {
		case strings.HasSuffix(f, "_test.go"), strings.HasSuffix(f, "lang.js"):
		case strings.HasSuffix(f, ".go"):
			for _, m := range inGo.FindAllStringSubmatch(string(b), -1) {
				if cyr.MatchString(m[1]) {
					add(m[2], f)
				}
			}
		default:
			for _, m := range inPage.FindAllStringSubmatch(string(b), -1) {
				if (cyr.MatchString(m[1]+m[2]) || m[1]+m[2] == "" && m[3] == " open") && !strings.Contains(m[4], "FPS") {
					add(m[3]+m[4], f)
				}
			}
			for _, m := range count.FindAllStringSubmatch(string(b), -1) {
				add("#"+m[1], f)
			}
		}
	}
	if len(seen) < 300 {
		t.Fatal("only ", len(seen), " texts were found in the code")
	}
	holes := regexp.MustCompile(`\{\d?\}`)
	for s, f := range seen {
		x := texts()[s]
		if x == nil {
			t.Errorf("%s: no translation of %q", f, s)
			continue
		}
		for i, y := range x[1:] {
			if y == "" || cyr.MatchString(y) {
				t.Errorf("%s: %q in %s is %q", f, s, langs[i+2], y)
			}
			if a, b := len(holes.FindAllString(s, -1)), len(holes.FindAllString(y, -1)); a != b && s[0] != '#' || s[0] == '#' && b != 1 {
				t.Errorf("%s: %q in %s has other inserted values: %q", f, s, langs[i+2], y)
			}
		}
	}
	for s := range texts() {
		if seen[s] == "" {
			t.Errorf("%q is translated, but the code has no such text", s)
		}
	}
	t.Logf("%d texts", len(seen))
}

// The same for the page: in a line with Russian text every such text is inside L('…','…') or a pair ['…','…'].
func TestEveryPageTextHasEnglish(t *testing.T) {
	pairs := regexp.MustCompile("(?:L\\(|\\[)(?:'[^']*'|`[^`]*`),(?:'[^'\\p{Cyrillic}]+'|`[^`\\p{Cyrillic}]+`)" +
		`|pl\([^']*'[^']*','[^']*','[^']*','[^'\p{Cyrillic}]+'\)`) // pl(n, one, two, many, English)
	for _, f := range []string{"music.js", "calendar.js", "notes.js", "edit.js", "look.js", "themes/neon.js", "themes/pixel.js", "themes/fantasy.js", "screens.js", "live.js", "main.js"} {
		b, err := os.ReadFile(filepath.Join("web", f))
		if err != nil {
			t.Fatal(err)
		}
		for i, l := range strings.Split(string(b), "\n") {
			if f == "main.js" && (strings.Contains(l, "c:win(") || strings.Contains(l, "document.fonts.load")) {
				continue // the made-up windows of the first mock-up, never shown by the program
			}
			rest := pairs.ReplaceAllString(l, "")
			if at := cyr.FindStringIndex(rest); at != nil && !strings.Contains(rest, "/науш|") {
				t.Errorf("%s:%d: no English near %q", f, i+1, rest[at[0]:min(len(rest), at[0]+60)])
			}
		}
	}
}

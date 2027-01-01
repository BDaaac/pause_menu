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

func TestStartsEnglish(t *testing.T) {
	for _, c := range []struct {
		chosen string
		id     uint16
		want   bool
	}{
		{"", 0x0419, false}, {"", 0x043f, false}, {"", 0x0423, false}, // Windows in Russian, Kazakh, Belarusian
		{"", 0x0409, true}, {"", 0x0809, true}, {"", 0x0407, true}, // English (US, UK), German
		{"en", 0x0419, true}, {"ru", 0x0409, false}, {"??", 0x0419, false},
	} {
		if got := startsEnglish(c.chosen, c.id); got != c.want {
			t.Errorf("startsEnglish(%q, %#x) = %v", c.chosen, c.id, got)
		}
	}
}

func TestSetLangIsRemembered(t *testing.T) {
	t.Setenv("USERPROFILE", t.TempDir())
	defer english.Store(english.Load())
	for _, en := range []bool{true, false} {
		if !setLang(en) {
			t.Fatal("not saved")
		}
		english.Store(!en)
		initLang()
		if english.Load() != en {
			t.Errorf("chosen english=%v, after a restart %v", en, english.Load())
		}
	}
}

// The way the page does it: ask for the other language, then take the data again. Runs on the real Windows.
func TestSwitchLanguage(t *testing.T) {
	t.Setenv("USERPROFILE", t.TempDir())
	defer english.Store(english.Load())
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
	for _, c := range []struct{ p, lang, start string }{{"do/lang?i=1", "en", "Start"}, {"do/lang?i=0", "ru", "Запустить"}} {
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

// The same for the page: in a line with Russian text every such text is inside L('…','…') or a pair ['…','…'].
func TestEveryPageTextHasEnglish(t *testing.T) {
	pairs := regexp.MustCompile("(?:L\\(|\\[)(?:'[^']*'|`[^`]*`),(?:'[^'\\p{Cyrillic}]+'|`[^`\\p{Cyrillic}]+`)" +
		`|pl\([^']*'[^']*','[^']*','[^']*','[^'\p{Cyrillic}]+'\)`) // pl(n, one, two, many, English)
	for _, f := range []string{"screens.js", "live.js", "main.js"} {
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

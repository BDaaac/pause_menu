// Used by PAUSE.exe -film: gives the menu a made-up computer and walks through it by itself.
(() => {
  const real = fetch.bind(window), lang = new URLSearchParams(location.search).get('lang') == 'ru' ? 'ru' : 'en';
  let w; const ready = import(new URL('film/world.mjs', location.href)).then(m => w = m.default(lang, Math.round(Date.now() / 1e3)));
  const json = o => new Response(JSON.stringify(o), { headers: { 'content-type': 'application/json' } });
  window.fetch = async (p, o) => { p = String(p); if (!/^(data|load|media|do\/|put\/)/.test(p)) return real(p, o); await ready;
    const u = new URL(p, 'http://x/'), a = u.pathname.slice(1), n = k => +u.searchParams.get(k);
    if (a == 'data') { w.D.lang = lang; return json(w.D) } if (a == 'load') return json(w.load()); if (a == 'media') return json(w.D.media);
    return json(a.startsWith('put/') ? w.putIt(a.slice(4), JSON.parse(o.body)) : a == 'do/lang' ? { note: '', ok: true } : w.doIt(a.slice(3), n('i'), n('a'))) };
  const wait = ms => new Promise(r => setTimeout(r, ms)), press = async (code, ms) => { dispatchEvent(new KeyboardEvent('keydown', { code, key: code, cancelable: true, bubbles: true })); await wait(ms) };
  const mouse = async (ms, x0, x1) => { const t0 = performance.now(); for (let k = 0; k < 1;) { k = Math.min(1, (performance.now() - t0) / ms); const s = k * k * (3 - 2 * k); dispatchEvent(new MouseEvent('mousemove', { clientX: innerWidth * (x0 + (x1 - x0) * s), clientY: innerHeight * (.5 + .2 * Math.sin(k * 6)) })); await new Promise(requestAnimationFrame) } };
  async function tour() {
    await mouse(1400, .5, .9); await mouse(1000, .9, .35);
    for (const t of [260, 260, 260, 420]) await press('ArrowDown', t); for (const t of [240, 240, 240, 420]) await press('ArrowUp', t);
    await press('Enter', 2600);
    await press('KeyE', 1500); await press('ArrowRight', 320); await press('ArrowRight', 900);
    for (let i = 0; i < 4; i++) await press('KeyE', 1250);
    await press('KeyE', 2000); await press('ArrowRight', 300); await press('Enter', 900);
    await press('KeyE', 1400); for (const t of [260, 260, 700]) await press('ArrowRight', t);
    await press('KeyE', 1300); await press('ArrowDown', 1100);
    await press('KeyE', 1700);
    await press('KeyE', 1300); await press('Tab', 700); for (const t of [650, 650, 650, 650, 800]) await press('ArrowRight', t);
    await press('KeyE', 1800); await press('Enter', 0);
  }
  // pictures inside the menu
  const early = setInterval(() => { if (!window.X || !w) return; clearInterval(early); const cover = 'data:image/svg+xml,' + encodeURIComponent(w.COVER) + '#'; X.img = kind => kind == 'cover' ? `"${cover}"` : '"data:,"' }, 5);
  addEventListener('DOMContentLoaded', () => { const t = setInterval(() => { if (window.live?.state.st == 'open' && live.state.t > 2.2) { clearInterval(t); tour() } }, 50) });
})();

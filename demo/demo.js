// The menu of PAUSE in a browser. It is the page of the program itself in a frame; this file plays the part of Windows:
// it gives the menu a made-up computer and answers its requests. Nothing is sent anywhere.
import world, { W, H } from './world.mjs';
const $ = s => document.querySelector(s), frame = $('#menu'), stage = $('#stage'), say = $('#say'), touch = matchMedia('(pointer:coarse)').matches;
const LANGS = ['ru', 'en', 'zh', 'ja', 'ko'], q = new URLSearchParams(location.search).get('lang');
let lang = LANGS.includes(q) ? q : LANGS.find(l => navigator.language.toLowerCase().startsWith(l)) || 'en';
const pics = () => lang == 'ru' ? 'ru' : 'en', now = () => Math.round(Date.now() / 1e3), L = (ru, en) => lang == 'ru' ? ru : en;
let w = world(lang, now()), D = w.D, state = 'loading', wanted = false, id = 0, told = '', pressed = 0;
const fill = () => { D.lang = lang; D.back = w.WINS[0].t; if (/Mac|iPhone|iPad/.test(navigator.platform)) D.key = '⌥ + `' };
fill();
// ?theme=5 opens the demo with that theme from look.js
const theme = new URLSearchParams(location.search).get('theme'); if (/^[0-5]$/.test(theme)) D.view.theme = +theme;

/* the words on the desktop */
function words() {
  document.documentElement.lang = lang; document.title = L('PAUSE: демо меню паузы для Windows', 'PAUSE: demo of a pause menu for Windows');
  $('#go span').textContent = L('Поставить на паузу', 'Pause the desktop');
  $('#how').textContent = touch ? L('Касание выбирает, второе открывает. Можно листать пальцем.', 'Tap selects, a second tap opens. Swipes work too.') : L('или Alt + Ё. Дальше стрелки, Enter и Esc, мышь или геймпад', 'or Alt + `. Then arrows, Enter and Esc, a mouse or a gamepad');
  $('#about').textContent = L('Это демо. Рабочий стол, файлы и окна выдуманы, к твоему компьютеру страница доступа не имеет.', 'This is a demo. The desktop, files and windows are made up; the page has no access to your computer.');
  $('#get').textContent = L('Скачать PAUSE для Windows', 'Get PAUSE for Windows'); $('#lang').textContent = L('English', 'Русский');
  $('#turn').textContent = L('Поверни телефон, меню станет больше', 'Turn the phone to make the menu bigger');
  $('#desk').src = `pics/${pics()}-desk.webp`;
}

/* the computer */
// a picture as the program sends it: RGBA, rows from the bottom to the top
const pixels = async (name) => { const p = await createImageBitmap(await (await fetch(new URL(`pics/${pics()}-${name}.webp`, location.href))).blob()), c = document.createElement('canvas'); c.width = p.width; c.height = p.height;
  const x = c.getContext('2d'); x.translate(0, p.height); x.scale(1, -1); x.drawImage(p, 0, 0); return { b: x.getImageData(0, 0, p.width, p.height).data.buffer, w: p.width, h: p.height } };
const kept = {}, pic = name => kept[pics() + name] ||= pixels(name);
const walk = (v, to, by, lo, hi) => Math.round(Math.max(lo, Math.min(hi, v + (to - v) * .2 + (Math.random() - .5) * by)));
let last = Date.now();
function live() { const s = (Date.now() - last) / 1e3; last = Date.now(); const l = D.load; l.cpu = walk(l.cpu, 23, 14, 3, 96); l.gpu = walk(l.gpu, 41, 12, 5, 96); l.up += Math.round(s);
  for (const t of D.media) if (t.play && (t.pos += s) >= t.dur) { w.doIt('track', D.media.indexOf(t), 2) } return w.load() }
async function answer(path, body) {
  const u = new URL(path, 'http://x/'), p = u.pathname.slice(1), i = +u.searchParams.get('i'), a = +u.searchParams.get('a');
  if (p == 'data') return live(), D;
  if (p == 'load') return live();
  if (p == 'media') return live(), D.media;
  if (p.startsWith('put/')) return w.putIt(p.slice(4), JSON.parse(body));
  if (p == 'do/lang') { const old = D; lang = LANGS[i]; w = world(lang, now()); D = w.D; fill();
    // what the person has written and chosen stays
    D.view = old.view; D.sound.vol = old.sound.vol; D.sound.mute = old.sound.mute; D.bright = old.bright;
    for (const k of ['events', 'notes']) D[k] = [...D[k], ...old[k].filter(x => x.id > 1e6)];
    D.events.sort((a, b) => a.time - b.time); D.notes.sort((a, b) => b.pin - a.pin || b.time - a.time);
    words(); return { note: '', ok: true } }
  const r = w.doIt(p.slice(3), i, a); if (r.say) told = r.say; return r;
}
const json = o => new Response(JSON.stringify(o), { headers: { 'content-type': 'application/json' } });

/* the frame with the menu */
async function start() {
  words();
  let html = await (await fetch('../app/web/index.html')).text();
  html = html.replace('<head>', `<head><base href="${new URL('../app/web/', location.href)}"><script>parent.demo(window)<\/script>`);
  frame.srcdoc = html;
}
window.demo = win => {
  const real = win.fetch.bind(win);
  win.fetch = async (p, o) => { p = String(p);
    if (p == 'shot' || p.startsWith('win/')) { const x = await pic(p == 'shot' ? 'desk' : 'win' + p.slice(4)); return new win.Response(x.b.slice(0), { headers: { 'X-Size': x.w + 'x' + x.h } }) }
    return /^(data|load|media|do\/|put\/)/.test(p) ? json(await answer(p, o?.body)) : real(p, o) };
  win.chrome = win.chrome || {}; win.chrome.webview = { postMessage: heard };
  win.addEventListener('keydown', hot, true); swipes(win);
};
// pictures in the menu: the cover of a song, a copied picture, a saved set of windows
const addresses = () => { const X = frame.contentWindow.X, cover = 'data:image/svg+xml,' + encodeURIComponent(w.COVER) + '#', saved = new URL(`pics/${pics()}-saved.webp`, location.href), desk = new URL(`pics/${pics()}-desk.webp`, location.href);
  X.img = (kind, n) => `"${kind == 'cover' ? cover : kind == 'clip' || n ? saved : desk}"` };
function heard(m) {
  if (m == 'ready') { state = 'closed'; document.body.className = 'closed'; addresses(); pic('desk'); for (let i = 0; i < w.WINS.length; i++) pic('win' + i); if (wanted) open() }
  else if (m == 'shown:' + id) { frame.contentWindow.live.shown(Math.round(performance.now() - pressed)); state = 'open'; document.body.className = 'open'; frame.contentWindow.focus() }
  else if (m == 'closed') { state = 'closed'; document.body.className = 'closed'; window.focus(); frame.blur(); if (told) { say.textContent = told; say.className = 'on'; clearTimeout(heard.t); heard.t = setTimeout(() => say.className = '', 5200); told = '' } }
  else if (m.startsWith('error')) { console.error(m); if (state == 'loading') { $('#go span').textContent = L('Не запустилось: нужен браузер с WebGL 2', 'Could not start: a browser with WebGL 2 is needed'); document.body.className = 'broken' } }
}
function open() {
  if (state == 'loading') { wanted = true; document.body.classList.add('wait'); return } if (state != 'closed') return;
  wanted = false; state = 'opening'; told = ''; say.className = ''; pressed = performance.now(); addresses();
  frame.contentWindow.live.open({ id: ++id, w: W, h: H, capMs: 0, wins: w.WINS.map((o, i) => ({ id: i, rect: { L: o.x, T: o.y, R: o.x + o.w, B: o.y + o.h } })) });
}
// the key of the program opens and closes the menu
function hot(e) { if (e.altKey && e.code == 'Backquote') { e.preventDefault(); e.stopImmediatePropagation(); if (e.repeat) return; state == 'open' ? frame.contentWindow.live.close() : open() } }
addEventListener('keydown', e => { hot(e); if (!e.defaultPrevented && e.code == 'Enter' && e.target == document.body) open() });
$('#go').onclick = open;
$('#lang').onclick = () => { const to = lang == 'ru' ? 1 : 0; frame.contentWindow?.X?.turn && state == 'closed' ? (answer('do/lang?i=' + to)) : (lang = LANGS[to], words()) };

/* fingers: a swipe is an arrow, the buttons are Esc and the next section */
const press = code => { const c = frame.contentWindow; c.dispatchEvent(new c.KeyboardEvent('keydown', { code, key: code, cancelable: true, bubbles: true })) };
for (const b of document.querySelectorAll('#pad button')) b.onclick = () => press(b.dataset.key);
function swipes(win) { let s = null;
  win.addEventListener('touchstart', e => s = e.touches.length == 1 ? [e.touches[0].clientX, e.touches[0].clientY] : null, { passive: true });
  win.addEventListener('touchmove', e => { if (!s) return; const t = e.touches[0], x = t.clientX - s[0], y = t.clientY - s[1], far = Math.max(28, win.innerWidth / 16); if (Math.max(Math.abs(x), Math.abs(y)) < far) return;
    press(Math.abs(x) > Math.abs(y) ? x < 0 ? 'ArrowRight' : 'ArrowLeft' : y < 0 ? 'ArrowDown' : 'ArrowUp'); s = [t.clientX, t.clientY] }, { passive: true }) }
if (touch) document.documentElement.classList.add('touch');

const fit = () => { const k = Math.min(innerWidth / 16, innerHeight / 9); stage.style.width = k * 16 + 'px'; stage.style.height = k * 9 + 'px'; stage.style.fontSize = k * 16 / 100 + 'px' };
addEventListener('resize', fit); fit(); start();

// Records the demo video and the pictures of the README. Everything on the screen is made up: the desktop, files, windows and talks.
// Usage: node demo.cjs outdir      needs Playwright and ffmpeg; FPS=5 gives a quick draft, PAUSE_LANG=en records the English menu
const http = require('http'), fs = require('fs'), path = require('path'), { spawn, spawnSync } = require('child_process'), { chromium } = require('playwright');
const W = 1920, H = 1080, FPS = +process.env.FPS || 30, out = path.resolve(process.argv[2] || 'demo'), root = path.join(__dirname, '../web');
fs.mkdirSync(out, { recursive: true });
const L = (ru, en) => process.env.PAUSE_LANG == 'en' ? en : ru;

/* ---------- a desktop that does not exist ---------- */
const bar = (w, c, o = 1) => `<i style="display:inline-block;height:9px;border-radius:5px;margin:0 9px 0 0;width:${w}px;background:${c};opacity:${o}"></i>`;
let seed = 11; const R = () => (seed = seed * 16807 % 2147483647) / 2147483647;
const code = Array.from({ length: 25 }, (_, i) => `<div style="height:23px;padding-left:${[0, 28, 56, 56, 28][i % 5]}px">${Array.from({ length: 2 + R() * 4 | 0 }, () => bar(30 + R() * 110, ['#6fd3ff', '#c5a5ff', '#ffd28a', '#8fe3b0', '#c8d0e0'][R() * 5 | 0])).join('')}</div>`).join('');
const WINS = [
  { t: 'water.glsl', dark: 1, x: 96, y: 92, w: 960, h: 650, b: `<div style="display:flex;height:100%"><div style="width:190px;background:#15181f;padding:22px 18px">${Array.from({ length: 13 }, (_, i) => `<div style="height:31px;padding-left:${i % 4 ? 16 : 0}px">${bar(66 + R() * 64, i == 5 ? '#6fd3ff' : '#4c556a')}</div>`).join('')}</div><div style="padding:24px 28px">${code}</div></div>` },
  { t: L('Как светится вода', 'How water glows'), x: 830, y: 200, w: 900, h: 700, b: `<div style="padding:44px 70px;background:#fff;height:100%"><h1 style="font-size:44px;margin:0 0 20px;color:#14203a">${L('Как светится вода', 'How water glows')}</h1>${[640, 700, 610, 690, 420].map(w => `<div style="height:24px">${bar(w, '#c3cad8')}</div>`).join('')}<div style="height:230px;margin:22px 0;border-radius:10px;background:radial-gradient(circle at 70% 25%,#fff 0 6%,#8fe6ff 8%,transparent 40%),linear-gradient(#1fb6ff,#0a2f9c)"></div>${[660, 590, 700].map(w => `<div style="height:24px">${bar(w, '#c3cad8')}</div>`).join('')}</div>` },
  { t: L('Плеер', 'Player'), dark: 1, x: 1270, y: 690, w: 560, h: 220, b: `<div style="display:flex;gap:26px;padding:26px"><div style="width:122px;height:122px;border-radius:10px;background:linear-gradient(135deg,#ff8a5c,#7a3cff)"></div><div><div style="font-size:28px;color:#fff;margin:6px 0 10px">${L('Полночь под водой', 'Midnight underwater')}</div>${bar(150, '#7d879c')}<div style="margin-top:36px;width:330px;height:6px;border-radius:3px;background:linear-gradient(90deg,#6fd3ff 42%,#3b4252 42%)"></div></div></div>` },
];
const winHTML = (w, i, at) => `<div id="w${i}" style="position:absolute;left:${at ? w.x : 0}px;top:${at ? w.y : 0}px;width:${w.w}px;height:${w.h}px;overflow:hidden;background:${w.dark ? '#1c1f27' : '#fbfbfc'};${at ? 'border-radius:10px;box-shadow:0 24px 70px #0007' : ''}"><div style="height:42px;line-height:42px;padding:0 18px;font-size:17px;background:${w.dark ? '#272b35' : '#e9edf3'};color:${w.dark ? '#cfd5e2' : '#333a48'}">${w.t}<span style="float:right;letter-spacing:22px;margin-right:-14px">–□✕</span></div><div style="height:${w.h - 42}px">${w.b}</div></div>`;
const deskHTML = (list, wall) => `<body style="margin:0;width:${W}px;height:${H}px;overflow:hidden;font-family:'Segoe UI',sans-serif;background:${wall}"><svg style="position:absolute;inset:0" viewBox="0 0 1920 1080"><path d="M0 760Q400 560 820 720T1920 600V1080H0z" fill="#7d4f86" opacity=".55"/><path d="M0 880Q520 700 1000 860T1920 760V1080H0z" fill="#3c2f63" opacity=".8"/></svg>${list.map(i => winHTML(WINS[i], i, 1)).join('')}<div style="position:absolute;left:0;right:0;bottom:0;height:56px;background:#e8eef7ee;text-align:center;padding-top:11px;box-sizing:border-box">${['#1f6bff', '#ffcf5c', '#1c1f27', '#28b487', '#ff6b4a', '#7a3cff', '#12a5c4'].map(c => `<i style="display:inline-block;width:34px;height:34px;border-radius:8px;margin:0 9px;background:${c}"></i>`).join('')}<b style="position:absolute;right:26px;top:16px;font-weight:400;font-size:18px;color:#1b2333">23:47</b></div></body>`;
const WALL = 'linear-gradient(#5b7fc4,#e8a07c 70%)';

/* ---------- what the sections show ---------- */
const now = Math.floor(new Date(2026, 5, 12, 23, 47, 8) / 1e3), act = (...l) => l.map(label => ({ label, kind: label == L('Закрыть', 'Close') ? 'close' : 'open' }));
const D = {
  lang: L('ru', 'en'), host: 'NIGHT-PC', load: { cpu: 23, cpuTop: 'Blender', cpuTopV: 14, gpu: 41, mem: 9.4, memAll: 16, memTop: 'Firefox', memTopV: 2.1, free: 212, disk: 512, ac: false, bat: 64, left: 9300, up: 190000, threads: 16, ready: true },
  sound: { ok: true, vol: 40, mute: false, name: L('Наушники (Studio)', 'Headphones (Studio)') }, mic: { ok: true, vol: 90, mute: false, name: L('Микрофон', 'Microphone') }, bright: 70, net: 'Home',
  files: [[L('Билеты на концерт', 'Concert tickets'), 'pdf', 'doc', 4.2e5], [L('Луна над морем', 'Moon over the sea'), 'jpg', 'pic', 6.1e6], [L('Шрифты', 'Fonts'), 'zip', 'zip', 2.4e7], [L('План поездки', 'Trip plan'), 'docx', 'doc', 8.8e4], [L('Обложка альбома', 'Album cover'), 'png', 'pic', 3.3e6], [L('Бюджет', 'Budget'), 'xlsx', 'doc', 5.1e4], [L('Волны', 'Waves'), 'mp4', '', 4.8e8]].map(([name, ext, kind, size], i) => ({ name, ext, kind, size, time: now - 900 - i * 21000 })),
  devs: [{ kind: 'sound', name: L('Наушники (Studio)', 'Headphones (Studio)'), bus: 'bt', bat: 72 }, { kind: 'mouse', name: 'MX Master', bus: 'bt', bat: 18 }, { kind: 'keyboard', name: '', bus: 'in', bat: -1 }, { kind: 'screen', name: '', bus: 'in', bat: -1, size: '2560×1440', hz: 144, count: 1 }, { kind: 'pad', name: L('Геймпад', 'Gamepad'), bus: 'usb', bat: -1 }],
  apps: [['Firefox', 1.9, 1], [L('Код', 'Code'), .8, 2], [L('Плеер', 'Player'), .21, 1], ['Blender', 3.4, 1], [L('Заметки', 'Notes'), 0, 0], ['Steam', 0, 0], [L('Терминал', 'Terminal'), 0, 0]].map(([name, mem, wins]) => ({ name, mem, run: !!wins, wins, acts: wins ? act(L('Перейти к окну', 'Switch to window'), L('Новое окно', 'New window'), L('Закрыть', 'Close')) : act(L('Запустить', 'Start')) })),
  agents: [{ name: 'Claude', time: now - 20, text: L('Сделай, чтобы лунный свет дрожал на воде', 'Make the moonlight shimmer on the water'), dir: 'moonlight' }, { name: 'Codex', time: now - 5400, text: L('Напиши тесты для сохранения окон', 'Write tests for saving windows'), dir: 'desktop' }, { name: 'Gemini', time: now - 190000, text: L('Подбери маршрут на три дня у моря', 'Plan a three-day route by the sea'), dir: 'trip' }],
  wins: [[L('Код', 'Code'), 'water.glsl', 0], ['Firefox', L('Как светится вода', 'How water glows'), 1], [L('Плеер', 'Player'), L('Полночь под водой', 'Midnight underwater'), 2]].map(([app, title, pic]) => ({ app, title, pic, min: false })),
  desks: [{ name: L('Код, Firefox, Плеер', 'Code, Firefox, Player'), time: now - 7300, count: 3 }, { name: L('Blender, Заметки', 'Blender, Notes'), time: now - 180000, count: 2 }, null], back: 'water.glsl', backApp: L('Код', 'Code'), took: [],
};
const doIt = (what, i) => { if (what == 'volume') D.sound.vol = i; if (what == 'bright') D.bright = i; return { volume: {}, bright: {} }[what] || { close: true } };

const run = (cmd, a, o = {}) => { const r = spawnSync(cmd, a, { maxBuffer: 1 << 28, ...o }); if (r.status) throw Error(cmd + ' ' + (r.stderr || r.error)); return r.stdout };
const raw = png => run('ffmpeg', ['-v', 'error', '-i', '-', '-vf', 'vflip', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-'], { input: png });

(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const pg = await b.newPage({ viewport: { width: W, height: H } }), log = [];
  const paint = async (html, w = W, h = H) => { await pg.setViewportSize({ width: w, height: h }); await pg.setContent(html); return pg.screenshot() };
  const shot = raw(await paint(deskHTML([1, 2, 0], WALL))), thumbs = [await paint(deskHTML([1, 2, 0], WALL)), await paint(deskHTML([0], 'linear-gradient(#26345e,#7b5a9c 70%)'))], wins = [];
  for (const [i, w] of WINS.entries()) wins.push(raw(await paint(`<body style="margin:0;font-family:'Segoe UI',sans-serif">${winHTML(w, i)}</body>`, w.w, w.h)));
  await pg.setViewportSize({ width: W, height: H });

  const T = { js: 'text/javascript', html: 'text/html', woff2: 'font/woff2' };
  const srv = http.createServer((q, r) => {
    const u = new URL(q.url, 'http://x'), p = u.pathname.slice(1), json = o => { r.writeHead(200, { 'content-type': 'application/json' }); r.end(JSON.stringify(o)) }, send = (x, w, h) => { r.writeHead(200, { 'X-Size': w + 'x' + h }); r.end(x) };
    if (p == 'shot') return send(shot, W, H);
    if (p.startsWith('win/')) return send(wins[+p[4]], WINS[+p[4]].w, WINS[+p[4]].h);
    if (p.startsWith('thumb/')) { r.writeHead(200, { 'content-type': 'image/png' }); return r.end(thumbs[+p[6]]) }
    if (p == 'data') return json(D);
    if (p == 'load') return json({ load: D.load, sound: D.sound, mic: D.mic, bright: D.bright });
    if (p.startsWith('do/')) return json(doIt(p.slice(3), +u.searchParams.get('i')));
    const f = path.join(root, p); if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end() }
    r.writeHead(200, { 'content-type': T[f.split('.').pop()] || 'text/plain' }); r.end(fs.readFileSync(f));
  });
  await new Promise(r => srv.listen(0, '127.0.0.1', r));

  // the page lives in a time of its own, which moves by one frame per picture: the video is smooth on any computer
  pg.on('pageerror', e => log.push(e.message));
  await pg.addInitScript(start => {
    const Real = Date; let t = 0, q = new Map, n = 0;
    performance.now = () => t;
    window.requestAnimationFrame = f => (q.set(++n, f), n); window.cancelAnimationFrame = i => q.delete(i);
    window.Date = class extends Real { constructor(...a) { a.length ? super(...a) : super(start + t) } static now() { return start + t } };
    window.tick = ms => { t += ms; const l = q; q = new Map; for (const f of l.values()) f(t) };
    window.msgs = []; window.chrome = window.chrome || {}; window.chrome.webview = { postMessage: s => msgs.push(s) };
  }, now * 1e3);
  await pg.goto(`http://127.0.0.1:${srv.address().port}/index.html?lang=${D.lang}`);
  const real = ms => new Promise(r => setTimeout(r, ms)), tick = ms => pg.evaluate(ms => tick(ms), ms), told = s => pg.evaluate(s => msgs.includes(s), s);
  const wait = async (f, what) => { for (let i = 0; i < 400; i++) { if (await f()) return; await tick(1); await real(25) } throw Error('waited for ' + what + ' ' + log) };
  await wait(() => told('ready'), 'ready');
  await pg.evaluate(o => live.open(o), { id: 1, w: W, h: H, capMs: 20, wins: WINS.map((w, id) => ({ id, rect: { L: w.x, T: w.y, R: w.x + w.w, B: w.y + w.h } })) });
  await wait(() => told('shown:1'), 'shown'); await real(500);

  const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-c:v', 'mjpeg', '-r', FPS, '-i', '-', '-c:v', 'libx264', '-preset', 'slow', '-crf', '20', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', path.join(out, 'demo.mp4')], { stdio: ['pipe', 'inherit', 'inherit'] });
  let frames = 0; const marks = [];
  const film = async (sec, still) => { for (let i = 0, n = Math.round(sec * FPS); i < n; i++) { if (!still) await tick(1e3 / FPS); const j = await pg.screenshot({ type: 'jpeg', quality: 94 }); if (!ff.stdin.write(j)) await new Promise(r => ff.stdin.once('drain', r)); frames++ } };
  const key = async (k, sec) => { await pg.keyboard.press(k); await real(30); await film(sec) };
  const snap = async n => { marks.push(n + ' ' + (frames / FPS).toFixed(1)); await pg.screenshot({ path: path.join(out, n + '.png') });
    // the same moment without text and panels: art.cjs uses it as a background
    await pg.evaluate(() => ui.style.visibility = 'hidden'); await pg.screenshot({ path: path.join(out, n + '-clean.png') }); await pg.evaluate(() => ui.style.visibility = '') };
  const at = async id => { const v = await pg.evaluate(() => live.state.view); if (v != id) throw Error('expected ' + id + ', the page shows ' + v) };

  await film(.9, true);
  await pg.evaluate(() => live.shown(80)); await film(4); await snap('menu');
  for (const s of [.32, .32, .7]) await key('ArrowDown', s);
  for (const s of [.32, .32, .6]) await key('ArrowUp', s);
  await key('Enter', 2.7); await at('status'); await snap('status');
  await key('KeyE', 1.9); await at('inventory'); for (const s of [.4, .4, 1.2]) await key('ArrowRight', s); await snap('inventory');
  await key('KeyE', 1.8); await at('equipment'); await key('ArrowDown', .7); await key('ArrowDown', .7); await key('ArrowDown', 1); await snap('equipment');
  await key('KeyE', 1.8); await at('skills'); await key('ArrowRight', .5); await key('ArrowRight', .5); await key('ArrowRight', 1.2); await snap('skills');
  await key('KeyE', 2.2); await at('party'); await snap('party'); await key('ArrowDown', 1.1);
  await key('KeyE', 2.2); await at('map'); await key('ArrowDown', 1.2); await snap('map');
  await key('KeyE', 2.4); await at('save'); await snap('save'); await key('ArrowDown', .9);
  await key('KeyE', 1.8); await at('system'); for (let i = 0; i < 6; i++) await key('ArrowRight', .16); await film(.8); await snap('system');
  await key('KeyE', 2.6); await at('return'); await snap('return');
  await key('Enter', 1.9); await film(.6, true);
  ff.stdin.end(); await new Promise(r => ff.on('close', r));
  const err = await pg.evaluate(() => msgs.filter(m => m.startsWith('error')));
  console.log('frames', frames, 'seconds', (frames / FPS).toFixed(1), 'errors', [...err, ...log].join(' ') || 'none', 'state', await pg.evaluate(() => live.state.st)); console.log(marks.join(' | '));
  await b.close(); srv.close();
})().catch(e => { console.error('FAIL', e.message); process.exit(1) });

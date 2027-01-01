// Records the demo video and the pictures of the README. Everything on the screen is made up: the desktop, files, windows and talks.
// Usage: node demo.cjs outdir      needs Playwright and ffmpeg; FPS=5 gives a quick draft, PAUSE_LANG=en records the English menu
const http = require('http'), fs = require('fs'), path = require('path'), { spawn, spawnSync } = require('child_process'), { chromium } = require('playwright');
const W = 1920, H = 1080, FPS = +process.env.FPS || 30, out = path.resolve(process.argv[2] || 'demo'), root = path.join(__dirname, '../web');
fs.mkdirSync(out, { recursive: true });

const run = (cmd, a, o = {}) => { const r = spawnSync(cmd, a, { maxBuffer: 1 << 28, ...o }); if (r.status) throw Error(cmd + ' ' + (r.stderr || r.error)); return r.stdout };
const raw = png => run('ffmpeg', ['-v', 'error', '-i', '-', '-vf', 'vflip', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-'], { input: png });

(async () => {
  const now = Math.floor(new Date(2026, 5, 12, 23, 47, 8) / 1e3), { default: world } = await import('../../demo/world.mjs'), { D, WINS, winHTML, desk, COVER, doIt, putIt, load } = world(process.env.PAUSE_LANG == 'en' ? 'en' : 'ru', now);
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const pg = await b.newPage({ viewport: { width: W, height: H } }), log = [];
  const paint = async (html, w = W, h = H) => { await pg.setViewportSize({ width: w, height: h }); await pg.setContent(html); return pg.screenshot() };
  const shot = raw(await paint(desk(0))), thumbs = [await paint(desk(0)), await paint(desk(1))], wins = [];
  for (const [i, w] of WINS.entries()) wins.push(raw(await paint(`<body style="margin:0;font-family:'Segoe UI',sans-serif">${winHTML(w, i)}</body>`, w.w, w.h)));
  await pg.setViewportSize({ width: W, height: H });

  const T = { json: 'application/json', js: 'text/javascript', html: 'text/html', woff2: 'font/woff2' };
  const srv = http.createServer((q, r) => {
    const u = new URL(q.url, 'http://x'), p = u.pathname.slice(1), json = o => { r.writeHead(200, { 'content-type': 'application/json' }); r.end(JSON.stringify(o)) }, send = (x, w, h) => { r.writeHead(200, { 'X-Size': w + 'x' + h }); r.end(x) };
    if (p == 'shot') return send(shot, W, H);
    if (p.startsWith('win/')) return send(wins[+p[4]], WINS[+p[4]].w, WINS[+p[4]].h);
    if (p.startsWith('thumb/')) { r.writeHead(200, { 'content-type': 'image/png' }); return r.end(thumbs[+p[6]]) }
    if (p.startsWith('cover/')) { r.writeHead(200, { 'content-type': 'image/svg+xml' }); return r.end(COVER) }
    if (p.startsWith('clip/')) { r.writeHead(200, { 'content-type': 'image/png' }); return r.end(thumbs[1]) }
    if (p == 'data') return json(D);
    if (p == 'load') return json(load());
    if (p == 'media') return json(D.media);
    if (p.startsWith('put/')) { let b = ''; q.on('data', c => b += c); return q.on('end', () => json(putIt(p.slice(4), JSON.parse(b)))) }
    if (p.startsWith('do/')) return json(doIt(p.slice(3), +u.searchParams.get('i'), +u.searchParams.get('a')));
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

  const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-c:v', 'mjpeg', '-r', FPS, '-i', '-', '-c:v', 'libx264', '-preset', 'slow', '-crf', '25', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', path.join(out, 'demo.mp4')], { stdio: ['pipe', 'inherit', 'inherit'] });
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
  await key('KeyE', 2.2); await at('music'); await snap('music');
  await key('KeyE', 1.6); await at('calendar'); for (const s of [.3, .3, 1]) await key('ArrowRight', s); await snap('calendar');
  await key('KeyE', 1.4); await at('notes'); await key('ArrowDown', 1.3); await snap('notes');
  await key('KeyE', 2.4); await at('save'); await snap('save'); await key('ArrowDown', .9);
  await key('KeyE', 1.8); await at('system'); for (let i = 0; i < 6; i++) await key('ArrowRight', .16); await film(.8); await snap('system');
  await key('Tab', .6); for (const s of [.7, .7, .9]) await key('ArrowRight', s); await snap('theme'); for (const s of [.2, .5]) await key('ArrowRight', s);
  await key('KeyE', 2.6); await at('return'); await snap('return');
  await key('Enter', 1.9); await film(.6, true);
  ff.stdin.end(); await new Promise(r => ff.on('close', r));
  const err = await pg.evaluate(() => msgs.filter(m => m.startsWith('error')));
  console.log('frames', frames, 'seconds', (frames / FPS).toFixed(1), 'errors', [...err, ...log].join(' ') || 'none', 'state', await pg.evaluate(() => live.state.st)); console.log(marks.join(' | ')); fs.writeFileSync(path.join(out, 'marks.json'), JSON.stringify(Object.fromEntries(marks.map(m => m.split(' ')).map(([n, t]) => [n, +t]))));
  await b.close(); srv.close();
})().catch(e => { console.error('FAIL', e.message); process.exit(1) });

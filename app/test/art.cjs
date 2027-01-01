// Draws every panel of the README from the pictures that demo.cjs leaves in its folder.
// Usage: node art.cjs demodir outdir      needs Playwright and ffmpeg
// PAUSE_LANG=ru draws only what differs in Russian: the cover, the twelve section banners, the keys and the last panel (names end with -ru)
const fs = require('fs'), path = require('path'), { spawn, spawnSync } = require('child_process'), { chromium } = require('playwright');
const from = path.resolve(process.argv[2] || 'demo'), out = path.resolve(process.argv[3] || 'art'), fonts = path.join(__dirname, '../web/fonts'), RU = process.env.PAUSE_LANG == 'ru', W = 1760;
fs.mkdirSync(out, { recursive: true });
const NAVY = '#03124f', DEEP = '#020b36', RED = '#ff2e55', ICE = '#bff3ff', CYAN = '#38c8ff', BLUE = '#0b3fb8';

/* ---------- the page that draws ---------- */
const b64 = f => fs.readFileSync(f).toString('base64');
// a browser drops a CSS picture longer than 2 MB, so the PNG files go in as JPEG
const jpg = f => { const r = spawnSync('ffmpeg', ['-v', 'error', '-i', f, '-f', 'image2pipe', '-c:v', 'mjpeg', '-q:v', '2', '-'], { maxBuffer: 1 << 26 }); if (r.status) throw Error('ffmpeg ' + f); return r.stdout.toString('base64') };
const face = (fam, file, w, st) => ['latin', 'cyrillic'].map(s => `@font-face{font-family:"${fam}";font-weight:${w};font-style:${st};src:url(data:font/woff2;base64,${b64(path.join(fonts, `${file}-${s}-${w}-${st}.woff2`))});unicode-range:${s == 'latin' ? 'U+0000-00FF,U+2000-206F' : 'U+0400-045F'}}`).join('');
const PICS = ['menu', 'status', 'inventory', 'equipment', 'skills', 'party', 'map', 'music', 'calendar', 'notes', 'save', 'system', 'return'], clean = n => `var(--${n}-clean)`, shot = n => `var(--${n})`;
const CSS = face('Cond', 'sofia-sans-extra-condensed', 900, 'italic') + face('Cond', 'sofia-sans-extra-condensed', 900, 'normal') + face('Sofia', 'sofia-sans', 600, 'normal') +
  `:root{${PICS.flatMap(n => [n, n + '-clean']).map(n => `--${n}:url(data:image/jpeg;base64,${jpg(path.join(from, n + '.png'))})`).join(';')}}
  *{box-sizing:border-box;margin:0}body{width:max-content;background:transparent;font:italic 900 40px/1 Cond,"Yu Gothic UI","Microsoft YaHei UI","Malgun Gothic";color:#fff}
  #x{position:relative}#x *{position:absolute;white-space:nowrap}#x.in,#x .in{position:relative}#x .fill{inset:0}.sm{font:600 30px/1.2 Sofia;letter-spacing:.02em}.up{font-style:normal}`;
const poly = (pts, bg) => `<div class="fill" style="background:${bg};clip-path:polygon(${pts})"></div>`;
const shards = list => list.map(([p, c]) => poly(p, c)).join('');
const outline = (t, css, c = '#ffffff40', w = 3) => `<div style="color:transparent;-webkit-text-stroke:${w}px ${c};letter-spacing:.01em;${css}">${t}</div>`;
// the moon of the menu, lit from 0 (new) to 1 (full)
const moon = (r, k, css) => {
  const q = Math.abs(1 - 2 * k) * r, lit = `M${r} 0A${r} ${r} 0 0 1 ${r} ${2 * r}A${q} ${r} 0 0 ${k > .5 ? 1 : 0} ${r} 0Z`, z = r / 217;
  return `<div style="width:${2 * r}px;height:${2 * r}px;${css}"><div class="fill" style="border-radius:50%;background:#0a2a7c;box-shadow:0 0 0 3px #7fd4ff88,0 0 ${r}px #38a8ff99"></div><div class="fill" style="background:${clean('save')} ${-(1536 - 217) * z}px ${-(280 - 217) * z}px/${1920 * z}px auto;${k >= 1 ? 'border-radius:50%' : `clip-path:path('${lit}')`}"></div></div>`;
};
let seed = 5; const R = () => (seed = seed * 16807 % 2147483647) / 2147483647;
const bubbles = (n, w, h) => Array.from({ length: n }, () => { const s = 6 + R() * R() * 30; return `<div style="left:${R() * w | 0}px;top:${R() * h | 0}px;width:${s}px;height:${s}px;border-radius:50%;border:2px solid #9be8ff99;background:#9be8ff22"></div>` }).join('');
const frame = (w, h, body, css = '') => `<div id="x" style="width:${w}px;height:${h}px;overflow:hidden;${css}">${body}</div>`;
const SLAB = 'polygon(0 6%,100% 0,98% 94%,1.5% 100%)', TORN = 'clip-path:polygon(0 4%,100% 0,100% 96%,0 100%)';
const slab = (x, y, w, h, bg, red) => `${red ? `<div style="left:${x + red}px;top:${y + red}px;width:${w}px;height:${h}px;background:${RED};clip-path:${SLAB}"></div>` : ''}<div style="left:${x}px;top:${y}px;width:${w}px;height:${h}px;background:${bg};clip-path:${SLAB}"></div>`;
const title = (t, size, css, red = 16) => `<div style="transform-origin:0 50%;width:max-content;${css}"><div class="in" style="width:max-content"><div class="fill" style="background:${RED};transform:translate(${red}px,${red}px);clip-path:${SLAB}"></div><div class="fill" style="inset:-5px;background:${NAVY};clip-path:${SLAB}"></div><div class="fill" style="background:#fff;clip-path:${SLAB}"></div><div class="in" style="font-size:${size}px;line-height:.82;letter-spacing:-.01em;color:${NAVY};padding:${size * .08}px ${size * .36}px ${size * .1}px ${size * .26}px">${t}</div></div></div>`;
const note = (t, css) => `<div style="background:${NAVY};color:${ICE};font-size:34px;line-height:1.2;padding:3px 30px 5px 22px;transform-origin:0 50%;clip-path:polygon(0 0,100% 0,calc(100% - 12px) 100%,8px 100%);${css}">${t}</div>`;

/* ---------- cover ---------- */
const LIST = PICS.slice(1).map(n => n.toUpperCase()), TINT = ['#fff', '#7fe0ff', '#bff3ff', '#4fbfff', '#8fe6ff', '#d5f8ff', '#5cc6ff', '#9be8ff', '#c9f5ff', '#6fd6ff', '#a8ecff', '#dffaff'];
const key = (x, w, t) => `<div class="up" style="left:${x}px;top:0;width:${w}px;height:100px;background:#fff;color:${NAVY};font-size:72px;line-height:98px;text-align:center;box-shadow:12px 12px 0 ${RED}">${t}</div>`;
const hero = () => frame(W, 1400, `
  <div class="fill" style="background:${clean('menu')} 72% 0/2490px 1400px"></div>
  ${poly('0 0,100% 0,100% 100%,0 100%', `linear-gradient(0deg,${DEEP} 3%,#020b3600 34%),linear-gradient(90deg,#021a72d8,#021a7200 62%)`)}
  ${outline('PAUSE', 'right:-40px;bottom:150px;font-size:620px;line-height:.8;transform:rotate(-8deg)', '#9be8ff30', 4)}
  ${shards([['0 47%,70% 27.5%,70% 29.5%,0 56%', RED], ['0 14%,82% 0,70% 27.5%,0 47%', '#fff'], ['74% 24%,79% 14%,83% 16.5%', RED], ['80% 24%,82% 17%,88% 19%', '#fff'], ['72% 31%,76% 27%,77% 32%', CYAN]])}
  <div class="up" style="left:64px;top:170px;font-size:520px;line-height:.8;letter-spacing:-8px;color:${NAVY};transform:rotate(-7.6deg) skewX(-9deg);transform-origin:0 50%">PAUSE</div>
  <div class="up" style="right:60px;top:40px;font-size:128px;color:${NAVY};transform:rotate(-7.6deg)">23:47</div>
  <div class="sm" style="right:70px;top:176px;color:${NAVY};font-size:34px;transform:rotate(-7.6deg)">${RU ? 'полнолуние' : 'full moon'}</div>
  ${LIST.map((t, i) => { const x = [96, 140, 92, 176, 120, 190, 128, 168, 104, 150, 118, 92][i], y = 716 + i * 52; return i ? `<div style="left:${x}px;top:${y}px;font-size:62px;line-height:.8;color:${TINT[i]};transform:rotate(-7.6deg);transform-origin:0 50%">${t}</div>` : `${title(t, 88, `left:66px;top:${y - 30}px;transform:rotate(-7.6deg)`, 14)}` }).join('')}
  <div style="right:70px;bottom:194px;font-size:86px;text-shadow:0 4px 30px ${DEEP}">${RU ? 'Твой Windows, но это JRPG' : 'Your Windows, but it is a JRPG'}</div>
  <div class="sm" style="right:520px;bottom:92px;font-size:34px;color:${ICE}">${RU ? 'нажми, чтобы открыть' : 'press to open'}</div>
  <div style="right:70px;bottom:62px;width:390px;height:100px">${key(0, 170, 'Alt')}<div class="up" style="left:190px;top:20px;width:60px;text-align:center;font-size:64px">+</div>${key(260, 120, RU ? 'Ё' : '~ `')}</div>
  ${bubbles(26, W, 1400)}`, 'clip-path:polygon(0 0,100% 0,100% 97.5%,0 100%)');

/* ---------- section headings: the moon grows from the first to the last ---------- */
const HEADS = [['install', 'INSTALL', 'inventory', 'ONE FILE AND A HOTKEY'], ['sections', 'SECTIONS', 'skills', 'TWELVE SCREENS WITH REAL DATA'], ['controls', 'CONTROLS', 'equipment', 'KEYBOARD / MOUSE / GAMEPAD'], ['data', 'YOUR DATA', 'map', 'WHAT IS READ AND WHAT IS KEPT'], ['build', 'BUILD', 'system', 'MAKE PAUSE.exe YOURSELF'], ['credits', 'CREDITS', 'skills', 'IDEAS AND LICENSES']];
const head = ([, t, bg, sub], i) => frame(W, 300, `
  <div class="fill" style="background:${clean(bg)} 0 0/${W}px auto;clip-path:polygon(0 27%,100% 7%,100% 83%,0 97%)"><div class="fill" style="background:linear-gradient(90deg,#020b3600,#020b36a0)"></div>${outline(t, 'right:210px;top:20px;font-size:330px;line-height:.9;transform:rotate(-3.5deg)', '#ffffff38')}</div>
  ${shards([['0 27%,57% 15.6%,57% 18%,0 31%', CYAN], ['59% 10%,61.5% 2%,63% 14%', '#fff'], ['63.6% 17%,65.5% 9%,68% 15%', RED]])}
  ${title(t, 172, 'left:36px;top:66px;transform:rotate(-3.5deg)', 18)}
  ${note(sub, 'left:80px;top:246px;transform:rotate(-3.5deg)')}
  ${moon(84, [.14, .3, .5, .7, .86, 1][i], 'right:54px;top:52px')}
  <div style="right:252px;top:150px;width:150px;height:92px;text-align:right;font-size:92px;line-height:.8;text-shadow:0 2px 20px ${DEEP}">${i + 1}<span class="in" style="font-size:44px;color:${ICE}"> / 6</span></div>${bubbles(9, W, 260)}`);

/* ---------- smaller headings and labels ---------- */
const SUBS = [['keys', 'BUTTONS', 'and the same on a gamepad'], ['language', 'LANGUAGE', 'EN / RU / 中文 / 日本語 / 한국어'], ['inside', 'INSIDE', 'Go / WebView2 / three.js']];
const sub = ([, t, n]) => frame(W, 104, `${poly('0 22%,62% 8%,61% 84%,.8% 96%', `linear-gradient(90deg,${BLUE},${BLUE}cc 40%,#0b3fb800 62%)`)}${poly('0 22%,1.4% 21.6%,2.2% 95.6%,.8% 96%', RED)}
  <div style="left:70px;top:20px;font-size:78px;line-height:.82;transform:rotate(-.7deg)">${t}<span class="in" style="font:600 32px/1 Sofia,'Yu Gothic UI','Microsoft YaHei UI','Malgun Gothic';color:${ICE};top:-10px;left:26px">${n}</span></div>`);
const CHIPS = ['DOWNLOAD', 'RUN', 'OPEN', 'QUIT', 'AUTOSTART', 'NETWORK', 'SCREEN', 'CHATS', 'SLOTS', 'INSPIRED BY', 'CODE', '3D', 'FONTS', 'LIBRARIES', 'MOVE', 'SELECT', 'SECTION', 'MOUSE', 'BUSY KEY'];
const chip = t => frame(290, 76, `${slab(10, 10, 272, 62, NAVY)}${slab(0, 0, 272, 62, CYAN)}<div style="left:0;top:7px;width:272px;text-align:center;font-size:52px;line-height:.9;color:${NAVY}">${t}</div>`);

/* ---------- buttons ---------- */
const ICON = { file: '<path d="M6 3h14l8 8v20H6zM19 4v8h8"/>', law: '<path d="M17 4v26M7 30h20M5 10h24M9 10l-5 11h10zM25 10l-5 11h10z"/>', win: '<path d="M4 7l11-2v11H4zM18 5l13-2v13H18zM4 19h11v11L4 28zM18 19h13v13l-13-2z"/>', talk: '<path d="M4 6h26v18H17l-7 7v-7H4z"/>', star: '<path d="M17 3l4 10 11 1-8 7 3 11-10-6-10 6 3-11-8-7 11-1z"/>' };
const BADGES = [['release', 'RELEASE', 'LATEST', 'file', 330], ['license', 'LICENSE', 'MIT', 'law', 300], ['platform', 'PLATFORM', 'WINDOWS 10 / 11', 'win', 450], ['feedback', 'FEEDBACK', 'BUGS / IDEAS', 'talk', 400], ['star', 'LIKE IT?', 'GIVE A STAR', 'star', 390]];
const badge = ([, a, b, i, w]) => frame(w, 124, `${slab(0, 0, w - 14, 108, '#fff', 12)}<div style="left:0;top:0;width:${w - 14}px;height:108px;clip-path:${SLAB}"><div style="left:0;top:0;width:100px;height:108px;background:${BLUE};clip-path:polygon(0 0,100% 0,84% 100%,0 100%)"></div></div><svg viewBox="0 0 34 34" width="56" height="56" fill="none" stroke="#fff" stroke-width="2.6" style="left:20px;top:26px">${ICON[i]}</svg><div style="left:112px;top:17px;font:600 24px/1 Sofia;color:${BLUE}">${a}</div><div style="left:110px;top:44px;font-size:56px;line-height:.9;color:${NAVY}">${b}</div>`);
const button = (t, bg, fg, sh, size) => `<div id="x" class="in" style="padding:0 14px 14px 0;width:max-content"><div class="in"><div class="fill" style="background:${sh};transform:translate(12px,12px);clip-path:${SLAB}"></div><div class="in" style="background:${bg};color:${fg};font-size:${size}px;padding:${size * .3}px ${size}px ${size * .36}px ${size * .8}px;clip-path:${SLAB}">${t}</div></div></div>`;
const LANGS = { en: 'English', ru: 'Русский', zh: '简体中文', ja: '日本語', ko: '한국어' };

/* ---------- banners ---------- */
// one screen of the menu: its water, its name on a slab, its picture behind a slanted cut
const TAGS = { status: 'CPU / MEMORY / GPU / DISK / BATTERY', inventory: 'YOUR DOWNLOADS', equipment: 'MOUSE / SOUND / SCREEN / GAMEPAD', skills: 'PINNED PROGRAMS', party: 'CLAUDE / CODEX / GEMINI / QWEN', map: 'OPEN WINDOWS', music: 'PLAYER / VOLUME OF EVERY APP', calendar: 'EVENTS AND REMINDERS', notes: 'WRITE IT DOWN', save: 'THREE WINDOW LAYOUTS', system: 'SOUND / SCREEN / THEMES', return: 'BACK TO WORK' };
const PART = { status: [1500, 260, -30], inventory: [1300, 560, -236], equipment: [1010, 800, -14], skills: [1210, 556, -96], party: [1060, 716, -84], map: [1250, 620, -214], music: [1060, 730, -176], calendar: [1060, 716, -130], notes: [1060, 716, -130], save: [1110, 716, -186], system: [1160, 716, -170], return: [960, 800, -24] };
const section = (n, i) => {
  const light = ['status', 'party', 'calendar', 'return'].includes(n), t = n.toUpperCase(), [w, x, y] = PART[n];
  return frame(W, 420, `<div class="fill" style="background:${clean(n)} 0 ${n == 'save' ? '12%' : '4%'}/${W}px auto"></div>${light ? '' : poly('0 0,60% 0,46% 100%,0 100%', 'linear-gradient(90deg,#020b36b0,#020b3620)')}
  ${outline(t, 'left:-16px;top:-34px;font-size:400px;line-height:.9;transform:rotate(-5deg)', light ? '#0b3fb833' : '#ffffff26')}
  <div class="fill" style="clip-path:polygon(47% 0,100% 0,100% 100%,40% 100%);background:${clean(n)} 0 0/${W}px auto"><div style="left:${x}px;top:${y}px;width:${w}px;height:${w * .5625}px;background:${shot(n)} 0 0/100% 100%"></div></div>
  ${shards([['45% 0,47.2% 0,40.2% 100%,38% 100%', RED], ['44% 0,45.2% 0,38.2% 100%,37% 100%', '#fff'], ['36.4% 12%,39.4% 3%,40.6% 20%', light ? BLUE : CYAN], ['34.5% 92%,37% 78%,38% 96%', RED]])}
  ${title(t, t.length > 8 ? 148 : 178, 'left:40px;top:134px;transform:rotate(-5deg)')}
  <div style="left:58px;top:34px;font-size:92px;line-height:.8;color:${light ? NAVY : '#fff'};transform:rotate(-5deg)">${String(i + 1).padStart(2, 0)}<span class="in" style="font-size:40px;opacity:.75"> / 12</span></div>${note(TAGS[n], 'left:70px;top:342px;transform:rotate(-5deg)')}`, TORN);
};
const windows = frame(W, 420, `<div class="fill" style="background:${clean('menu')} 100% 22%/2300px auto"></div>${poly('0 0,64% 0,50% 100%,0 100%', 'linear-gradient(90deg,#020b36e8,#020b3640)')}
  ${outline('PAUSE.exe', 'right:-10px;top:60px;font-size:380px;line-height:.9;transform:rotate(-4deg)', '#ffffff4d', 4)}
  ${shards([['47% 0,49% 0,42% 100%,40% 100%', RED], ['46% 0,47.2% 0,40.2% 100%,39% 100%', '#fff'], ['50% 18%,54% 6%,53% 26%', CYAN], ['43.4% 94%,47% 80%,46.5% 98%', '#fff']])}
  <div style="left:64px;top:62px;font:600 34px/1 Sofia;color:${ICE}">FREE / OPEN SOURCE</div><div style="left:58px;top:108px;font-size:230px;line-height:.85;letter-spacing:-.02em">Windows</div>
  <div style="left:62px;top:318px;font-size:56px;line-height:1;padding:8px 44px 12px 30px;background:${RED};clip-path:${SLAB}">ONE EXE / NOTHING TO INSTALL</div>${bubbles(14, W, 420)}`, TORN);
const cap = (x, y, k, t, c = RED, w = 96) => `<div style="left:${x}px;top:${y}px;width:${w}px;height:96px"><div class="up" style="left:0;top:0;width:${w}px;height:96px;background:#fff;color:${NAVY};font-size:60px;line-height:94px;text-align:center;box-shadow:9px 9px 0 ${c}">${k}</div>${t ? word(0, 122, w, t) : ''}</div>`, word = (x, y, w, t) => `<div style="left:${x}px;top:${y}px;width:${w}px;text-align:center;font-size:44px;color:${ICE}">${t}</div>`;
const arrow = a => `<svg viewBox="0 0 40 40" width="52" height="52" style="left:22px;top:22px;transform:rotate(${a}deg)"><path d="M20 4l15 17h-9v15H14V21H5z" fill="${NAVY}"/></svg>`;
const controls = frame(W, 420, `<div class="fill" style="background:${clean('system')} 0 0/${W}px auto"></div>${outline('PRESS ANY KEY', 'left:-20px;top:40px;font-size:400px;line-height:.9;transform:rotate(-4deg)', '#ffffff1c')}
  ${shards([['0 0,4% 0,1.4% 100%,0 100%', RED], ['97% 0,100% 0,100% 100%,95% 100%', RED]])}
  ${cap(130, 128, 'Alt', '', RED, 140)}${cap(292, 128, RU ? 'Ё' : '~ `', '', RED, 120)}${word(130, 250, 282, 'OPEN')}
  ${cap(560, 72, arrow(0), '', CYAN)}${cap(452, 184, arrow(-90), '', CYAN)}${cap(560, 184, arrow(180), '', CYAN)}${cap(668, 184, arrow(90), '', CYAN)}${word(452, 306, 312, 'MOVE')}
  ${cap(880, 128, 'Enter', 'SELECT', RED, 190)}${cap(1126, 128, 'Esc', 'BACK', CYAN, 140)}${cap(1340, 128, 'Q', '', CYAN)}${cap(1458, 128, 'E', '', CYAN)}${word(1340, 250, 214, 'SECTION')}${bubbles(16, W, 420)}`, TORN);
const end = frame(W, 560, `<div class="fill" style="background:${clean('save')} 0 62%/${W}px auto"></div>${poly('0 0,70% 0,40% 100%,0 100%', 'linear-gradient(90deg,#020b36b0,#020b3600)')}
  ${shards([['0 56%,58% 42%,58% 44.6%,0 68%', RED], ['60% 41%,64% 30%,65% 44%', '#fff'], ['66% 46%,69% 38%,70% 50%', RED]])}
  <div style="left:60px;top:70px;width:970px;height:210px;transform:rotate(-4.6deg);transform-origin:0 50%">${slab(0, 0, 970, 210, '#fff')}<div style="left:50px;top:22px;font-size:204px;line-height:.82;letter-spacing:-.02em;color:${NAVY}">PAUSE IS OVER</div></div>
  <div style="left:80px;top:392px;font-size:76px;text-shadow:0 2px 20px ${DEEP}">Save your windows. Go back to work.</div><div class="sm" style="left:84px;top:480px;color:${ICE}">Alt + ${RU ? 'Ё' : '`'} whenever you need the sea again</div>${bubbles(12, W, 560)}`, TORN);

(async () => {
  const b = await chromium.launch(), pg = await b.newPage({ viewport: { width: W, height: 1400 } }), jobs = [], end_ = RU ? '-ru' : '';
  await pg.setContent(`<style>${CSS}</style><main></main>`);
  // WebP keeps the cut edges transparent and stays small
  const draw = async (name, html) => {
    await pg.evaluate(async h => { const m = document.querySelector('main'); m.innerHTML = h; await document.fonts.ready; m.querySelectorAll('.fit').forEach(e => { const k = 530 / e.offsetWidth; if (k < 1) e.style.transform = `scaleX(${k})` }) }, html);
    const png = await pg.locator('#x').screenshot({ omitBackground: true });
    jobs.push(new Promise((ok, no) => { const f = spawn('ffmpeg', ['-v', 'error', '-y', '-i', '-', '-c:v', 'libwebp', '-quality', '86', path.join(out, name + '.webp')], { stdio: ['pipe', 'inherit', 'inherit'] }); f.on('close', c => c ? no(Error('ffmpeg ' + name)) : ok()); f.stdin.end(png) }));
  };
  await draw('hero' + end_, hero()); for (const [i, n] of PICS.slice(1).entries()) await draw('menu-' + n + end_, section(n, i));
  await draw('controls' + end_, controls); await draw('end' + end_, end);
  if (!RU) {
    for (const [i, h] of HEADS.entries()) await draw('head-' + h[0], head(h, i));
    for (const s of SUBS) await draw('sub-' + s[0], sub(s));
    for (const c of CHIPS) await draw('chip-' + c.toLowerCase().replace(/ /g, '-'), chip(c));
    for (const x of BADGES) await draw('badge-' + x[0], badge(x));
    for (const [n, h] of Object.entries({ windows, download: button('DOWNLOAD PAUSE.exe', RED, '#fff', NAVY, 84), try: button('TRY IN BROWSER', CYAN, NAVY, NAVY, 84), video: button('WATCH VIDEO', BLUE, '#fff', NAVY, 84), bug: button('REPORT A BUG', RED, '#fff', NAVY, 64) })) await draw(n, h);
    for (const [id, t] of Object.entries(LANGS)) { await draw(`lang-${id}`, button(t, BLUE, '#fff', NAVY, 50)); await draw(`lang-${id}-on`, button(t, RED, '#fff', NAVY, 50)) }
  }
  await Promise.all(jobs); await b.close(); console.log('drawn', jobs.length, 'pictures in', out);
})().catch(e => { console.error('FAIL', e.message); process.exit(1) });

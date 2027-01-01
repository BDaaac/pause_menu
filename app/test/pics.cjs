// Draws the pictures for the demo in the browser: the desktop, its windows and the preview of a saved set.
// Usage: node pics.cjs      needs Playwright and ffmpeg; writes demo/pics
const fs = require('fs'), path = require('path'), { spawnSync } = require('child_process'), { chromium } = require('playwright');
const out = path.join(__dirname, '../../demo/pics');
(async () => {
  fs.mkdirSync(out, { recursive: true });
  const { default: world, W, H } = await import('../../demo/world.mjs'), b = await chromium.launch(), pg = await b.newPage();
  const draw = async (name, html, w = W, h = H, to = w) => {
    await pg.setViewportSize({ width: w, height: h }); await pg.setContent(html);
    const r = spawnSync('ffmpeg', ['-v', 'error', '-y', '-i', '-', '-vf', `scale=${to}:-1`, '-c:v', 'libwebp', '-quality', '88', path.join(out, name + '.webp')], { input: await pg.screenshot() });
    if (r.status) throw Error(String(r.stderr)) };
  for (const lang of ['ru', 'en']) {
    const w = world(lang, Math.floor(new Date(2026, 5, 12, 23, 47) / 1e3), '');
    await draw(lang + '-desk', w.desk(0)); await draw(lang + '-saved', w.desk(1), W, H, 640);
    for (const [i, o] of w.WINS.entries()) await draw(lang + '-win' + i, `<body style="margin:0;font-family:'Segoe UI',sans-serif">${w.winHTML(o, i)}</body>`, o.w, o.h);
  }
  await b.close();
})().catch(e => { console.error('FAIL', e.message); process.exit(1) });

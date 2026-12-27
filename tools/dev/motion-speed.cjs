/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved. */
/* 7.0.0: what the movement of the tray costs (www/js/motion.js, M.content, M.tray; scene.js, SC.rise). The same taps on two builds, on a page four times slower than this computer: a tab, a step of the Build tab, a card
   opened and closed, the tray down and up, a thing added; once with the 3D view at rest and once while it glides. Of each, the middle of several times:
     first     ms from the tap to the first picture that shows the new screen
     longest   the longest frame of the 400 ms after that one, ms: what a stutter is
     frames    how many frames were drawn in those 400 ms
     layouts   how often the page was laid out from the tap to the end of them, and the ms of that: a movement by transform and opacity alone adds none
     view      how many pictures of the 3D view were drawn in them
   NODE_PATH=/opt/node-tools/node_modules flock -w 3000 /tmp/suryax-heavy.lock node tools/dev/motion-speed.cjs <www before> <www now> [--slow 4] [--times 7] */
const fs = require('fs'), path = require('path'), http = require('http');
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const [A, B] = process.argv.slice(2).filter((x, i, l) => !/^--/.test(x) && !/^--/.test(l[i - 1] || '')), SLOW = Number(arg('slow', 4)), TIMES = Number(arg('times', 7));
const TYPE = { html: 'text/html', js: 'text/javascript', css: 'text/css', svg: 'image/svg+xml', json: 'application/json', png: 'image/png', jpg: 'image/jpeg', ttf: 'font/ttf' };
const serve = (www) => new Promise((ok) => { const s = http.createServer((q, r) => { const f = path.join(www, path.normalize(decodeURIComponent(new URL(q.url, 'http://x').pathname)).replace(/^[/\\]+/, '') || 'index.html'); if (!f.startsWith(www) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': TYPE[f.split('.').pop()] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); }).listen(0, '127.0.0.1', () => ok({ s, url: 'http://127.0.0.1:' + s.address().port })); });
const mid = (l) => { const q = l.slice().sort((a, b) => a - b); return q.length ? q[Math.floor(q.length / 2)] : null; };
/* [name, what is done, what puts it back] */
const DO = [
  ['tab', () => RP.app.setTab('solar'), () => RP.app.setTab('build')],
  ['tab back', () => RP.app.setTab('build'), () => RP.app.setTab('solar')],
  ['step', () => RP.adding.go(2), () => RP.adding.go(1)],
  ['card', () => RP.app.select({ kind: 'block', id: RP.app.state.res.W.list.find((w) => w.kind === 'mumty' && w.own).id }), () => RP.app.select(null)],
  ['card closed', () => RP.app.select(null), () => RP.app.select({ kind: 'block', id: RP.app.state.res.W.list.find((w) => w.kind === 'mumty' && w.own).id })],
  ['tray down', () => RP.app.trayLow(true), () => RP.app.trayLow(false)],
  ['tray up', () => RP.app.trayLow(false), () => RP.app.trayLow(true)],
  ['add', () => RP.app.change((p) => { const H = RP.app.state.res.W.house, q = H.inner, m = (i) => q.reduce((a, v) => a + v[i], 0) / q.length; p.blocks.push(RP.plan.makeBlock(p, 'ac', [m(0), m(1)], { on: H.id })); }, { keepPanels: true }), () => RP.app.undo()],
];
async function measure(browser, www) {
  const { s, url } = await serve(path.resolve(www)), out = {};
  const ctx = await browser.newContext({ viewport: { width: 360, height: 740 }, deviceScaleFactor: 1, hasTouch: true, isMobile: true });
  // the pictures of the view as light as the finger tests have them, the same in both builds; a thing that is added rises
  await ctx.addInitScript(() => { for (const [k, v] of [['SURYAX_GATHER', 1], ['SURYAX_BAKE', 0], ['SURYAX_SUN', 1024]]) if (window[k] == null) window[k] = v; });
  const p = await ctx.newPage(), cdp = await ctx.newCDPSession(p), errs = []; p.on('pageerror', (e) => errs.push(e.message));
  await cdp.send('Performance.enable');
  const got = async () => { const m = (await cdp.send('Performance.getMetrics')).metrics, v = (n) => m.find((x) => x.name === n).value; return [v('LayoutCount'), v('LayoutDuration') * 1000]; };
  await p.goto(url + '/index.html?demo=1&opening=0');
  await p.waitForFunction(() => window.RP && RP.app && RP.app.state.res && RP.app.state.res.shade && !RP.app.state.busy && RP.app.state.res.pending, null, { timeout: 90000 }); await p.waitForTimeout(2500);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: SLOW });
  for (const glide of [false, true]) for (const [name, act, back] of DO) {
    await p.evaluate(back); await p.waitForTimeout(1500);
    const rows = [];
    for (let i = 0; i < TIMES; i++) {
      const at = await got();
      // (the first picture is on the screen when the frame after the one that drew it begins)
      const r = await p.evaluate(([f, glide]) => new Promise((ok) => {
        const act = (0, eval)('(' + f + ')'), t0 = performance.now(), l = []; let n0 = 0, t1 = 0, last = 0;
        if (glide) RP.views.go();
        act();
        const tick = () => { const t = performance.now(); if (!t1) { t1 = last = t; n0 = RP.scene.frames(); requestAnimationFrame(tick); return; } l.push(t - last); last = t; if (t - t1 < 400) requestAnimationFrame(tick); else ok({ first: t1 - t0, longest: Math.max(...l), frames: l.length, view: RP.scene.frames() - n0 }); };
        requestAnimationFrame(() => requestAnimationFrame(tick));
      }), [String(act), glide]).catch((e) => { errs.push(e.message.slice(0, 200)); return null; });
      const end = await got();
      if (r) rows.push(Object.assign(r, { lay: [end[0] - at[0], end[1] - at[1]] }));
      await p.waitForTimeout(700); await p.evaluate(back); await p.waitForTimeout(1300);
    }
    const m = (k) => mid(rows.map((r) => r[k]));
    out[name + (glide ? ', the view gliding' : '')] = { first: Math.round(m('first')), longest: Math.round(m('longest')), frames: m('frames'), view: m('view'), layouts: mid(rows.map((r) => r.lay[0])), layms: Math.round(mid(rows.map((r) => r.lay[1])) * 10) / 10 };
  }
  if (errs.length) console.log('page errors', www, [...new Set(errs)].slice(0, 3));
  await ctx.close(); s.close(); return out;
}
(async () => {
  const { chromium } = require('playwright'), browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const a = await measure(browser, A), b = await measure(browser, B); await browser.close();
  const col = (t, n) => String(t).padStart(n);
  console.log('\n' + 'before / now'.padEnd(34) + ['first ms', 'longest ms', 'frames', 'view', 'layouts', 'layout ms'].map((t) => col(t, 14)).join(''));
  for (const k of Object.keys(b)) console.log(k.padEnd(34) + ['first', 'longest', 'frames', 'view', 'layouts', 'layms'].map((x) => col(a[k][x] + ' / ' + b[k][x], 14)).join(''));
})();

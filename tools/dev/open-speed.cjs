/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved. */
/* 7.0.0: does a screen open as quickly as before? Two builds of the app, the same plan, on a page four times slower than this computer (a cheap phone): the settings, the cards, the tabs and
   the number pad, each opened again and again, the two builds in turn so that a busy moment of the computer falls on both.
   Counted: from the call to the screen worked out and laid out (its script and its layout). The painting is not in it, nor the 3D view, which stands still meanwhile.
     NODE_PATH=/opt/node-tools/node_modules node tools/dev/open-speed.cjs <www of build A> <www of build B> [--slow 4] [--times 15] [--json file]
   MOTION=1 in front: with the movement of the screens (motion.js), else without it.
   Its exit code is 1 when something opens slower than before by more than a tenth and by more than 4 ms (under that the clock says nothing). */
const fs = require('fs'), path = require('path'), http = require('http');
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const [A, B] = process.argv.slice(2).filter((x, i, l) => !/^--/.test(x) && !/^--/.test(l[i - 1] || '')), SLOW = Number(arg('slow', 4)), TIMES = Number(arg('times', 15));
const PLAN = JSON.parse(fs.readFileSync(path.join(__dirname, '../../test/fixtures/plans-180.json'), 'utf8')).plans.find((x) => x.name === 'sample site').plan;
const TYPE = { html: 'text/html', js: 'text/javascript', css: 'text/css', svg: 'image/svg+xml', json: 'application/json', png: 'image/png', jpg: 'image/jpeg', ttf: 'font/ttf', mp3: 'audio/mpeg', m4a: 'audio/mp4' };
const serve = (www) => new Promise((ok) => { const s = http.createServer((q, r) => { const f = path.join(www, path.normalize(decodeURIComponent(new URL(q.url, 'http://x').pathname)).replace(/^[/\\]+/, '') || 'index.html'); if (!f.startsWith(path.resolve(www)) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': TYPE[f.split('.').pop()] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); }); s.listen(0, '127.0.0.1', () => ok({ s, url: 'http://127.0.0.1:' + s.address().port })); });
const mid = (l) => { const q = l.slice().sort((a, b) => a - b); return q[Math.floor(q.length / 2)]; };

/* what is opened, in the page: [name, what stands before it, the opening]. A name both builds have; the settings of before 7.0.0 were one list (App settings) */
function LIST() {
  const A = RP.app, thing = (k) => A.state.res.W.list.find((w) => w.kind === k && w.own), pick = (w) => A.select({ kind: 'block', id: w.id }), none = () => { while (RP.ui.back()) { /* every sheet */ } A.select(null); };
  const build = () => { none(); A.setTab('build'); }, solar = () => { none(); A.setTab('solar'); }, set = RP.settings;
  return [
    ['settings of the company', build, () => (set ? set.company() : RP.share.settings())],
    ['settings of the phone', build, () => (set ? set.phone() : RP.share.settingsPart('phone'))],
    ['structure types', build, () => (set ? set.part('structures') : RP.share.settingsPart('structures'))],
    ['card of the house', build, () => pick(A.state.res.W.house)],
    ['card of the staircase headroom', build, () => pick(thing('mumty'))],
    ['card of a tank', build, () => pick(thing('tank'))],
    ['card of a neighbour', build, () => pick(A.state.res.W.roots.find((w) => !w.own && w.kind === 'neighbour'))],
    ['card of a table', solar, () => A.select({ kind: 'table', id: A.state.res.ours[0].id })],
    ['tab Build', solar, () => A.setTab('build')], ['tab Solar', build, () => A.setTab('solar')], ['tab Sun', build, () => A.setTab('sun')], ['tab Share', build, () => A.setTab('share')],
    ['number pad', () => { build(); pick(thing('mumty')); }, () => [...document.querySelectorAll('#tray .cd')].find((c) => /^Height/.test(c.textContent)).click()],
    ['menu of the plan', build, () => RP.share.planMenu()],
  ];
}

(async () => {
  const { chromium } = require('playwright'), browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), side = [];
  for (const www of [A, B]) {
    const { s, url } = await serve(path.resolve(www)), ctx = await browser.newContext({ viewport: { width: 360, height: 740 }, deviceScaleFactor: 1, hasTouch: true, isMobile: true, reducedMotion: process.env.MOTION ? 'no-preference' : 'reduce' });
    await ctx.addInitScript(() => { for (const [k, v] of [['SURYAX_GATHER', 1], ['SURYAX_BAKE', 0], ['SURYAX_SUN', 1024], ['SURYAX_DOORS', 0]]) if (window[k] == null) window[k] = v; });
    const p = await ctx.newPage(), errs = []; p.on('pageerror', (e) => errs.push(e.message));
    await p.goto(url + '/index.html?opening=0'); await p.waitForFunction(() => window.RP && RP.app && RP.app.state.screen === 'home' && !!document.querySelector('#homeBody > *'), null, { timeout: 60000 });
    await p.evaluate(async (plan) => { const q = JSON.parse(JSON.stringify(plan)); q.id = 'speed2'; await RP.store.savePlan(q); await RP.app.openPlan('speed2'); }, PLAN);
    await p.waitForFunction(() => { const st = RP.app.state; return st.res && !st.busy && !st.layDue && !st.shadeDue && st.res.shade && st.res.count > 0; }, null, { timeout: 120000 }); await p.waitForTimeout(6000);
    await p.evaluate((f) => { window.__list = (0, eval)('(' + f + ')')(); RP.scene.setPaused(true); }, String(LIST));
    const names = await p.evaluate(() => window.__list.map((x) => x[0]));
    await (await ctx.newCDPSession(p)).send('Emulation.setCPUThrottlingRate', { rate: SLOW });
    side.push({ p, s, errs, names, ms: names.map(() => []) });
  }
  const once = (q, i) => q.p.evaluate(async (k) => { const [, before, open] = window.__list[k], rest = () => new Promise((r) => requestAnimationFrame(() => setTimeout(r, 30))); before(); await rest(); await rest(); const t0 = performance.now(); open(); void document.body.offsetHeight; const s = [...document.querySelectorAll('.sheet')].pop(); if (s) void s.offsetHeight; const t = performance.now() - t0; await rest(); return t; }, i);
  // (the first time of each is thrown away: the code of a screen is read then)
  for (let n = -1; n < TIMES; n++) for (let i = 0; i < side[0].names.length; i++) for (const q of n % 2 ? side : side.slice().reverse()) { const t = await once(q, i); if (n >= 0) q.ms[i].push(t); }
  const out = side[0].names.map((name, i) => { const a = mid(side[0].ms[i]), b = mid(side[1].ms[i]); return { name, before: Math.round(a * 10) / 10, now: Math.round(b * 10) / 10, slower: b > a * 1.1 && b - a > 4 }; });
  for (const x of out) console.log(String(x.before).padStart(7) + String(x.now).padStart(8) + ' ms  ' + (x.slower ? 'SLOWER  ' : '        ') + x.name);
  for (const q of side) { if (q.errs.length) console.log('page errors: ' + q.errs.join(' | ')); q.s.close(); }
  if (arg('json')) fs.writeFileSync(arg('json'), JSON.stringify(out, null, 1));
  await browser.close(); process.exit(out.some((x) => x.slower) || side.some((q) => q.errs.length) ? 1 : 0);
})();

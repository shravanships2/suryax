/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved. */
/* 7.0.0: is the new building process as quick as the old one? The same script on two builds of the app, on a page four times slower than this computer (a cheap phone):
   1. from the last typed number (the width of a headroom, changed as its pad changes it) to the panels laid out again, and to their shade and units on the screen;
   2. the frames while a finger moves the view: how many a second, the middle one and the slow ones, with a plan open on Build (in the new build: in its second and third step, and on
      Solar too).
     NODE_PATH=/opt/node-tools/node_modules node tools/dev/process-speed.cjs <www of build A> <www of build B> [--slow 4] [--times 5] [--json file]
   The plans are those of test/fixtures/plans-180.json, which both builds open. */
const fs = require('fs'), path = require('path'), http = require('http');
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const [A, B] = process.argv.slice(2).filter((x, i, l) => !/^--/.test(x) && !/^--/.test(l[i - 1] || '')), SLOW = Number(arg('slow', 4)), TIMES = Number(arg('times', 5));
const PLANS = JSON.parse(fs.readFileSync(path.join(__dirname, '../../test/fixtures/plans-180.json'), 'utf8')).plans, PICK = ['sample site', 'example lshape', 'training i1'].map((n) => PLANS.find((x) => x.name === n));
const TYPE = { html: 'text/html', js: 'text/javascript', css: 'text/css', svg: 'image/svg+xml', json: 'application/json', png: 'image/png', jpg: 'image/jpeg', ttf: 'font/ttf', mp3: 'audio/mpeg', m4a: 'audio/mp4' };
const serve = (www) => new Promise((ok) => { const s = http.createServer((q, r) => { const f = path.join(www, path.normalize(decodeURIComponent(new URL(q.url, 'http://x').pathname)).replace(/^[/\\]+/, '') || 'index.html'); if (!f.startsWith(path.resolve(www)) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': TYPE[f.split('.').pop()] || 'application/octet-stream', 'Cache-Control': 'no-store' }); fs.createReadStream(f).pipe(r); }).listen(0, '127.0.0.1', () => ok({ s, url: 'http://127.0.0.1:' + s.address().port })); });
const mid = (l) => { const q = l.slice().sort((a, b) => a - b); return q.length ? q[Math.floor(q.length / 2)] : null; }, r0 = (v) => (v == null ? null : Math.round(v));

async function measure(browser, www) {
  const { s, url } = await serve(path.resolve(www)), out = { laid: {}, shaded: {}, frames: {} };
  for (const x of PICK) {
    const ctx = await browser.newContext({ viewport: { width: 360, height: 740 }, deviceScaleFactor: 1, hasTouch: true, isMobile: true });
    // the pictures drawn as lightly as the finger tests have them, the same in both builds
    await ctx.addInitScript(() => { for (const [k, v] of [['SURYAX_GATHER', 1], ['SURYAX_BAKE', 0], ['SURYAX_SUN', 1024], ['SURYAX_DOORS', 0]]) if (window[k] == null) window[k] = v; });
    const p = await ctx.newPage(), cdp = await ctx.newCDPSession(p), errs = []; p.on('pageerror', (e) => errs.push(e.message));
    await p.goto(url + '/index.html?opening=0'); await p.waitForFunction(() => window.RP && RP.app && RP.app.state.screen === 'home' && !!document.querySelector('#homeBody > *'), null, { timeout: 60000 });
    await p.evaluate(async (plan) => { const q = JSON.parse(JSON.stringify(plan)); q.id = 'speed1'; await RP.store.savePlan(q); await RP.app.openPlan('speed1'); }, x.plan);
    const idle = async () => { try { await p.waitForFunction(() => { const st = RP.app.state; return st.res && !st.busy && !st.layDue && !st.shadeDue && st.res.shade && st.res.count > 0; }, null, { timeout: 90000 }); } catch (e) { console.log("not idle", www, x.name, await p.evaluate(() => { const st = RP.app.state; return JSON.stringify({ busy: st.busy, lay: st.layDue, sh: st.shadeDue, shade: !!(st.res && st.res.shade), n: st.res && st.res.count, tab: st.tab }); }), errs.slice(0, 3)); throw e; } };
    await p.evaluate(() => { if (!RP.app.state.res || !RP.app.state.res.count) RP.app.setTab('solar'); }); await idle(); await p.waitForTimeout(2500); await p.evaluate(() => RP.app.setTab('build')); await p.waitForTimeout(800);
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: SLOW });
    const laid = [], shaded = [];
    for (let i = 0; i < TIMES; i++) {
      const t = await p.evaluate((wide) => new Promise((ok) => {
        const A = RP.app, st = A.state, m = st.plan.blocks.find((b) => b.kind === 'mumty' || b.kind === 'tank' || b.kind === 'duct') || st.plan.blocks[0], t0 = performance.now(); let a = 0;
        A.change((q) => { const b = q.blocks.find((y) => y.id === m.id); if (b.pts) { const w = Math.max(...b.pts.map((v) => v[1])); b.pts = b.pts.map((v) => [v[0], v[1] === w ? w - wide : v[1]]); } else b.cy -= wide; });
        const look = () => { if (!a && !st.busy && !st.layDue && st.res && st.res.count > 0) a = performance.now() - t0; if (a && st.res && st.res.shade && !st.busy && !st.shadeDue) { ok([a, performance.now() - t0]); return; } requestAnimationFrame(look); };
        requestAnimationFrame(look);
      }), i % 2 ? -120 : 120);
      laid.push(t[0]); shaded.push(t[1]); await p.waitForTimeout(1600);
    }
    out.laid[x.name] = r0(mid(laid)); out.shaded[x.name] = r0(mid(shaded));
    // a finger over the view for two seconds
    const drag = async () => {
      const v = await p.locator('#view').boundingBox(); await p.evaluate(() => { const l = (window.__fr = []); let t = performance.now(); const f = (n) => { l.push(n - t); t = n; if (window.__fr === l) requestAnimationFrame(f); }; requestAnimationFrame(f); });
      const touch = (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map(([a, b], id) => ({ x: a, y: b, id })) }), t0 = Date.now(); let n = 0;
      await touch('touchStart', [[v.x + 120, v.y + 160]]); while (Date.now() - t0 < 2000) { n++; await touch('touchMove', [[v.x + 120 + 70 * Math.sin(n / 6), v.y + 160 + 40 * Math.sin(n / 9)]]); await p.waitForTimeout(16); } await touch('touchEnd', []);
      const l = await p.evaluate(() => { const q = window.__fr.slice(2); window.__fr = null; return q; }), q = l.slice().sort((a, b) => a - b);
      await p.waitForTimeout(700); return { fps: Math.round((1000 * l.length) / l.reduce((a, b) => a + b, 0)), mid: r0(q[Math.floor(q.length / 2)]), slow: r0(q[Math.floor(q.length * 0.95)]) };
    };
    const views = { build: null }; await p.evaluate(() => { RP.app.setTab('build'); if (RP.app.select) RP.app.select(null); }); await p.waitForTimeout(600); views.build = await drag();
    if (await p.evaluate(() => !!(RP.adding && RP.adding.go))) for (const [k, n] of [['step 2', 1], ['step 3', 2]]) { await p.evaluate((n) => RP.adding.go(n), n); await p.waitForTimeout(1200); views[k] = await drag(); }
    await p.evaluate(() => RP.app.setTab('solar')); await p.waitForTimeout(800); views.solar = await drag();
    out.frames[x.name] = views; if (errs.length) console.log('page errors', www, x.name, errs.slice(0, 2));
    await ctx.close();
  }
  s.close(); return out;
}
(async () => {
  const { chromium } = require('playwright'), browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), all = {};
  for (const [k, w] of [['before', A], ['now', B]]) { all[k] = await measure(browser, w); console.log(k, JSON.stringify(all[k])); }
  await browser.close();
  for (const what of ['laid', 'shaded']) for (const n of Object.keys(all.before[what])) console.log(what, n, all.before[what][n] + ' ms', all.now[what][n] + ' ms', (all.now[what][n] / all.before[what][n]).toFixed(2));
  for (const n of Object.keys(all.before.frames)) { const b = all.before.frames[n], w = all.now.frames[n]; for (const k of Object.keys(w)) { const c = b[k] || b.build; console.log('frames', n, k, 'before ' + c.fps + ' a second (middle ' + c.mid + ' ms, slow ' + c.slow + ')', 'now ' + w[k].fps + ' (' + w[k].mid + ', ' + w[k].slow + ')'); } }
  if (arg('json')) fs.writeFileSync(arg('json'), JSON.stringify(all, null, 1));
})();

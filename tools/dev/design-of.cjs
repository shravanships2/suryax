// SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved.
/* 7.0.0: a design file for the customer's page from a plan made in the app itself, without Arka: node tools/dev/design-of.cjs <design.json> '<body of a function>'
   The body gets A (RP.app) and PL (RP.plan) and returns a plan, for example  return RP.training.build("b3", A.S)
   Then: node tools/dev/page-shots.cjs <design.json> <folder> ... */
const { chromium } = require('playwright'), { spawn } = require('child_process'), fs = require('fs'), path = require('path');
const [out, body] = process.argv.slice(2), PORT = 8900 + Math.floor(Math.random() * 40);
(async () => {
  const srv = spawn('node', [path.join(__dirname, '..', 'serve.mjs'), String(PORT)], { stdio: 'ignore' });
  for (let i = 0; i < 60; i++) { try { if ((await fetch('http://localhost:' + PORT + '/index.html')).ok) break; } catch (e) { await new Promise((r) => setTimeout(r, 250)); } }
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  try {
    const p = await (await b.newContext({ viewport: { width: 360, height: 740 }, deviceScaleFactor: 1 })).newPage();
    p.on('pageerror', (e) => console.log('error', e.message));
    await p.goto('http://localhost:' + PORT + '/index.html?opening=0');
    await p.waitForFunction(() => window.RP && RP.app && RP.app.state.screen === 'home' && document.querySelector('#homeBody') && document.querySelector('#homeBody').children.length, null, { timeout: 60000 });
    await p.waitForTimeout(500);
    const d = await p.evaluate(async (src) => {
      const A = RP.app, PL = RP.plan, pl = await new Function('A', 'PL', 'return (async () => {' + src + '})()')(A, PL);
      pl.id = 'design-of'; Object.assign(pl.site, { customer: pl.site.customer || 'Sample house', city: pl.site.city || 'Agra', executive: '', address: '', mobile: '' });
      await RP.store.savePlan(pl); await A.openPlan(pl.id);
      for (let i = 0; i < 600 && (A.state.busy || A.state.shadeDue || !(A.state.res && A.state.res.shade)); i++) await new Promise((ok) => setTimeout(ok, 100));
      return RP.linkui.pack({ poster: false });
    }, body);
    fs.writeFileSync(out, JSON.stringify(d)); console.log('design', d.sum && d.sum.units, 'units a year,', JSON.stringify(d).length, 'bytes');
  } finally { await b.close(); srv.kill(); }
})();

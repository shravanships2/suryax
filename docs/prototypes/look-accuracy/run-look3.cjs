/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved.
   Developed by Shravan Chaudhary for ST Green Energy, Agra. Proprietary software:
   not for copying or redistribution without his written permission. */
/* Renders the views of the third look paper (docs/look-real-proposal.md) from a file of specs.
   With the app served (node tools/serve.mjs 8770 for 6.14; a checkout of d8f8d39 on 8771 for the true steel sections):
     NODE_PATH=/opt/node-tools/node_modules PORT=8771 node run-look3.cjs <outdir> look3-proposed.json [names...]
     NODE_PATH=/opt/node-tools/node_modules PORT=8770 node run-look3.cjs <outdir> look3-now.json
   A spec: view (hero, diorama, near2, pathview, custom with eye and target, axon, ortho with fwd, box and cut), hour, N
   (frames gathered; 1 draws once, as the app does), sunMap, lens, ch (the changes), dims, notes, marks, arrows, poche. */
const { chromium, devices } = require('playwright');
const fs = require('fs'), path = require('path');
(async () => {
  const out = process.argv[2], specs = JSON.parse(fs.readFileSync(process.argv[3], 'utf8')), only = process.argv.slice(4);
  fs.mkdirSync(out, { recursive: true });
  const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const ctx = await browser.newContext({ ...devices['Pixel 7'], deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => console.log('pageerror', e.message));
  page.on('console', (m) => { if (m.type() === 'error' && !/toNonIndexed/.test(m.text())) console.log('console', m.text().slice(0, 300)); });
  await page.goto('http://localhost:' + (process.env.PORT || 8771) + '/index.html?' + (process.env.Q || 'demo=1'));
  await page.waitForTimeout(9000);
  await page.addScriptTag({ path: path.join(__dirname, 'look3-page.js') });
  for (let i = 0; i < 30 && !(await page.evaluate(() => L3.ready())); i++) await page.waitForTimeout(1000);
  for (const [name, spec] of Object.entries(specs)) {
    if (only.length && !only.includes(name)) continue;
    const t0 = Date.now();
    try {
      const r = await page.evaluate(async (s) => await L3.shot(s), spec);
      if (!r || !r.data) { console.log(name, 'no picture'); continue; }
      fs.writeFileSync(path.join(out, name + '.jpg'), Buffer.from(r.data.split(',')[1], 'base64'));
      console.log(name, 'ok', Date.now() - t0, 'ms', 'gather', r.ms);
    } catch (e) { console.log(name, 'failed', String(e).slice(0, 600)); }
  }
  await browser.close();
})();

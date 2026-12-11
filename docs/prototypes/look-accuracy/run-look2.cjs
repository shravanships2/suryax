/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved.
   Developed by Shravan Chaudhary for ST Green Energy, Agra. Proprietary software:
   not for copying or redistribution without his written permission. */
/* Renders the views of the second look paper (docs/look-design-proposal.md), now and changed.
   With the app served (node tools/serve.mjs) and the bundle made (node build-lab.mjs):
     NODE_PATH=/opt/node-tools/node_modules node run-look2.cjs <outdir> "demo=1" "d-now:diorama:12:none" "d-pro:diorama:12:light,glass,gaps,ao,under,trees,studio,massing,edges"
   A spec is name:view:hour:changes; PORT picks another server (6.13.1 served on 8771 for the steel). */
const { chromium, devices } = require('playwright');
const fs = require('fs'), path = require('path');
(async () => {
  const out = process.argv[2], q = process.argv[3], specs = process.argv.slice(4);
  const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const ctx = await browser.newContext({ ...devices['Pixel 7'], deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => console.log('pageerror', e.message));
  await page.goto('http://localhost:' + (process.env.PORT || 8770) + '/index.html?' + q);
  await page.waitForTimeout(9000);
  await page.addScriptTag({ path: path.join(__dirname, 'lab-bundle.js') });
  await page.addScriptTag({ path: path.join(__dirname, 'look2-page.js') });
  for (let i = 0; i < 30 && !(await page.evaluate(() => L2.ready())); i++) await page.waitForTimeout(1000);
  for (const s of specs) {
    const [name, view, hour, chs] = s.split(':');
    const ch = {};
    for (const c of (chs || '').split(',')) { if (!c || c === 'none') continue; const [k, v] = c.split('='); ch[k] = v == null ? true : Number(v); }
    const t0 = Date.now();
    const d = await page.evaluate(([v, h, c]) => L2.shot(v, Number(h), c), [view, hour, ch]);
    if (!d) { console.log(name, 'no picture'); continue; }
    fs.writeFileSync(path.join(out, name + '.jpg'), Buffer.from(d.split(',')[1], 'base64'));
    console.log(name, Date.now() - t0, 'ms');
  }
  await browser.close();
})();

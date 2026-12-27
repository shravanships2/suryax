/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved.
   Developed by Shravan Chaudhary for ST Green Energy, Agra. Proprietary software:
   not for copying or redistribution without his written permission. */
/* Renders the specs of specs-hat.json with look3-page.js and, where a spec says hat: true, the hat purlin of
   hat-page.js. The true steel sections are 6.13.1's (serve d8f8d39 on 8771); the pictures of 6.14 as it is come from
   8770:  NODE_PATH=/opt/node-tools/node_modules PORT=8771 node run-hat.cjs boards/img specs-hat.json hat-f3 sunpath-dec
          NODE_PATH=/opt/node-tools/node_modules PORT=8770 node run-hat.cjs boards/img specs-hat.json hat-f3-now */
const { chromium, devices } = require('playwright');
const fs = require('fs'), path = require('path');
const PAGE = path.join(__dirname, '..', 'look-accuracy', 'look3-page.js');
(async () => {
  const out = process.argv[2], specs = JSON.parse(fs.readFileSync(process.argv[3], 'utf8')), only = process.argv.slice(4);
  const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const ctx = await browser.newContext({ ...devices['Pixel 7'], deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => console.log('pageerror', e.message));
  page.on('console', (m) => { if (m.type() === 'error' && !/toNonIndexed/.test(m.text())) console.log('console', m.text().slice(0, 400)); });
  await page.goto('http://localhost:' + (process.env.PORT || 8771) + '/index.html?' + (process.env.Q || 'demo=1'));
  await page.waitForTimeout(9000);
  await page.addScriptTag({ path: PAGE });
  await page.addScriptTag({ path: path.join(__dirname, 'hat-page.js') });
  for (let i = 0; i < 30 && !(await page.evaluate(() => L3.ready())); i++) await page.waitForTimeout(1000);
  for (const [name, spec] of Object.entries(specs)) {
    if (only.length && !only.includes(name)) continue;
    await page.evaluate((s) => { window.HAT = !!s.hat; }, spec);
    const r = await page.evaluate(async (s) => await L3.shot(s), spec);
    fs.writeFileSync(path.join(out, name + '.jpg'), Buffer.from(r.data.split(',')[1], 'base64'));
    console.log(name, 'ok', JSON.stringify(await page.evaluate(() => window.HATLOG || null)));
  }
  await browser.close();
})().catch((e) => { console.log('failed', e.message.split('\n')[0]); process.exit(1); });

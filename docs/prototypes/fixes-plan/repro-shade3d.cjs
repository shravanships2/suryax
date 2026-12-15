/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved.
   Developed by Shravan Chaudhary for ST Green Energy, Agra. Proprietary software:
   not for copying or redistribution without his written permission. */
/* The duct with a tin shade where a slide leaves it, against walls 2 and 3: its sheet through the parapet (6.14),
   seen in 3D. NODE_PATH=/opt/node-tools/node_modules node repro-shade3d.cjs <outdir> */
const { chromium, devices } = require('playwright');
const fs = require('fs'), path = require('path');
const PAGE = path.join(__dirname, '..', 'look-accuracy', 'look3-page.js');
(async () => {
  const out = process.argv[2] || path.join(__dirname, 'out');
  fs.mkdirSync(out, { recursive: true });
  const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const ctx = await browser.newContext({ ...devices['Pixel 7'], deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => console.log('pageerror', e.message));
  await page.goto('http://localhost:8770/index.html?demo=1');
  await page.waitForTimeout(8000);
  await page.addScriptTag({ path: PAGE });
  for (let i = 0; i < 30 && !(await page.evaluate(() => L3.ready())); i++) await page.waitForTimeout(1000);
  // where a finger's slide leaves it: the opening against the inside faces of walls 2 and 3
  await page.evaluate(() => RP.app.change((p) => { const b = p.blocks.find((x) => x.kind === 'duct'); b.pts = [[6650, 10650], [7850, 10650], [7850, 11850], [6650, 11850]]; b.shade = Object.assign({}, RP.plan.DSHADE || {}, { sheet: 'tin', h: 1000, slope: 10, low: 2, over: 150 }); }));
  await page.waitForTimeout(1500);
  console.log(await page.evaluate(() => { const W = RP.app.state.res.W, d = W.list.find((x) => x.kind === 'duct'), s = W.extra.find((x) => x.id === d.id + '~s'); return JSON.stringify({ duct: d.bb.map(Math.round), b: d.b.shade, sheet: s && s.bb.map(Math.round) }); }));
  const shot = async (name, spec) => { const r = await page.evaluate(async (s) => await L3.shot(s), Object.assign({ N: 1, w: 900, h: 640, hour: 11, day: '12-21', ch: {} }, spec)); fs.writeFileSync(path.join(out, name + '.jpg'), Buffer.from(r.data.split(',')[1], 'base64')); console.log('shot', name); };
  await shot('3-duct-shade-a', { view: 'custom', eye: [4200, 8600, 8500], target: [7300, 11300, 7050], fov: 36 });
  await shot('3-duct-shade-b', { view: 'custom', eye: [5200, 14200, 9400], target: [7200, 11500, 7000], fov: 36 });
  await shot('3-duct-shade-c', { view: 'custom', eye: [6000, 9300, 7600], target: [7500, 11600, 7150], fov: 40 });
  await browser.close();
})().catch((e) => { console.log('failed', e.message.split('\n')[0]); process.exit(1); });

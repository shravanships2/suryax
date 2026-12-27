/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved.
   Developed by Shravan Chaudhary for ST Green Energy, Agra. Proprietary software:
   not for copying or redistribution without his written permission. */
/* The phone screens of 6.14 the boards of the sixth paper use (412 x 892, twice the size): the Build tab and the
   Solar tab of the sample site. 6.14 served on 8770.
   NODE_PATH=/opt/node-tools/node_modules node screens.cjs   (into boards/img) */
const { chromium, devices } = require('playwright');
const out = require('path').join(__dirname, 'boards', 'img');
(async () => {
  const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  for (const [q, name] of [['demo=1&tab=build', 'now-build'], ['demo=1&tab=solar', 'now-solar']]) {
    const ctx = await browser.newContext({ ...devices['Pixel 7'], viewport: { width: 412, height: 892 }, deviceScaleFactor: 2 }), p = await ctx.newPage();
    await p.goto('http://localhost:8770/index.html?' + q);
    await p.waitForFunction(() => window.RP && RP.app && RP.app.state.res && !RP.app.state.busy && RP.app.state.res.count > 0, null, { timeout: 60000 });
    await p.waitForTimeout(2800);
    await p.screenshot({ path: out + '/' + name + '.jpg', type: 'jpeg', quality: 90 });
    console.log('shot', name);
    await ctx.close();
  }
  await browser.close();
})().catch((e) => { console.log('failed', e.message.split('\n')[0]); process.exit(1); });

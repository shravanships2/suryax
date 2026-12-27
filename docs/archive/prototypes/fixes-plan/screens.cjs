/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved.
   Developed by Shravan Chaudhary for ST Green Energy, Agra. Proprietary software:
   not for copying or redistribution without his written permission. */
/* The phone screens of 6.14 the boards use (412 x 892, twice the size): the Sun tab, the mumty card, the duct (as it is
   and stretched through wall 3), App settings and a structure type's page. Wall n marks hidden where a proposal draws
   its own. NODE_PATH=/opt/node-tools/node_modules node screens.cjs   (into boards/img) */
const { chromium, devices } = require('playwright');
const out = require('path').join(__dirname, 'boards', 'img');
require('fs').mkdirSync(out, { recursive: true });
(async () => {
  const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const go = async (q) => { const ctx = await browser.newContext({ ...devices['Pixel 7'], viewport: { width: 412, height: 892 }, deviceScaleFactor: 2 }); const p = await ctx.newPage();
    await p.goto('http://localhost:8770/index.html?' + q);
    await p.waitForFunction(() => window.RP && RP.app && RP.app.state.res && !RP.app.state.busy && RP.app.state.res.count > 0, null, { timeout: 60000 });
    await p.waitForTimeout(2800); return { ctx, p }; };
  let { ctx, p } = await go('demo=1&tab=sun');
  await p.screenshot({ path: out + '/now-sun.jpg', type: 'jpeg', quality: 90 }); await ctx.close();
  ({ ctx, p } = await go('demo=1&tab=build&sel=b:mumty'));
  await p.screenshot({ path: out + '/now-mumty.jpg', type: 'jpeg', quality: 90 });
  await p.addStyleTag({ content: '.wl.wn{display:none!important}' });
  await p.screenshot({ path: out + '/v-mumty.jpg', type: 'jpeg', quality: 90 }); await ctx.close();
  ({ ctx, p } = await go('demo=1&tab=build&sel=b:duct&view=top'));
  await p.screenshot({ path: out + '/now-duct.jpg', type: 'jpeg', quality: 90 });
  await p.evaluate(() => RP.app.change((pl) => { const b = pl.blocks.find((x) => x.kind === 'duct'); b.pts = [[6200, 9000], [7400, 9000], [7400, 12900], [6200, 12900]]; }));
  await p.waitForTimeout(1500);
  await p.addStyleTag({ content: '.wl.wn{display:none!important}' });
  await p.screenshot({ path: out + '/v-duct-out.jpg', type: 'jpeg', quality: 90 }); await ctx.close();
  ({ ctx, p } = await go('demo=1&sheet=settings'));
  await p.waitForTimeout(5000);
  await p.screenshot({ path: out + '/now-settings.jpg', type: 'jpeg', quality: 90 }); await ctx.close();
  ({ ctx, p } = await go('demo=1&sheet=type'));
  await p.waitForTimeout(5000);
  await p.screenshot({ path: out + '/now-type.jpg', type: 'jpeg', quality: 90 }); await ctx.close();
  await browser.close();
  console.log('done');
})().catch((e) => { console.log('failed', e.message.split('\n')[0]); process.exit(1); });

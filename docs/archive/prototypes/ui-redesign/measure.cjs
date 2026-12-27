/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved. */
/* The eighth paper: the screen as it is, measured (412 x 826, the app area of a common phone).
   NODE_PATH=/opt/node-tools/node_modules node docs/prototypes/ui-redesign/measure.cjs   (the app served on 8770) */
const { chromium, devices } = require('playwright');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const ctx = await b.newContext({ ...devices['Pixel 7'], viewport: { width: 412, height: 826 }, deviceScaleFactor: 1 });
  const p = await ctx.newPage();
  const calm = async () => { await p.waitForFunction(() => window.RP && RP.app && RP.app.state.res && !RP.app.state.busy && !RP.app.state.shadeDue, null, { timeout: 90000 }); await p.waitForTimeout(400); };
  const box = (sel) => p.evaluate((s) => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return { top: Math.round(r.top), h: Math.round(r.height), scroll: e.scrollHeight }; }, sel);
  for (const [name, q] of [['build', 'demo=1&tab=build'], ['solar', 'demo=1&tab=solar'], ['table card', 'demo=1&tab=solar&sel=t%3A1'], ['mumty card', 'demo=1&tab=build&sel=b%3Amumty'], ['sun', 'demo=1&tab=sun'], ['share', 'demo=1&tab=share']]) {
    await p.goto('http://localhost:8770/index.html?' + q); await calm();
    const v = await box('#view'), t = await box('#tray'), c = await box('#view canvas');
    console.log(name.padEnd(11), 'view', JSON.stringify(v || c), 'tray', JSON.stringify(t), t ? 'screens of tray: ' + (t.scroll / t.h).toFixed(1) : '');
  }
  for (const [name, q] of [['add sheet', 'demo=1&sheet=add'], ['sets', 'demo=1&sheet=sets'], ['fit check', 'demo=1&sheet=fits'], ['settings', 'demo=1&sheet=settings']]) {
    await p.goto('http://localhost:8770/index.html?' + q); await calm(); await p.waitForTimeout(900);
    const s = await box('.sheet.in'); console.log(name.padEnd(11), 'sheet', JSON.stringify(s), s ? Math.round((s.h / 826) * 100) + '% of the screen' : '');
  }
  // the number pad
  await p.goto('http://localhost:8770/index.html?demo=1&tab=build&sel=b%3Amumty'); await calm();
  await p.evaluate(() => { const c = [...document.querySelectorAll('#tray .cd')].find((x) => /Height/.test(x.textContent)); c && c.click(); }); await p.waitForTimeout(700);
  const s = await box('.sheet.in'); console.log('number pad ', 'sheet', JSON.stringify(s), s ? Math.round((s.h / 826) * 100) + '% of the screen' : '');
  await b.close();
})().catch((e) => { console.error(e); process.exit(1); });

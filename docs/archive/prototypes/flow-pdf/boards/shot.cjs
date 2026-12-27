/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved.
   Developed by Shravan Chaudhary for ST Green Energy, Agra. Proprietary software:
   not for copying or redistribution without his written permission. */
/* Captures a board of the sixth paper at twice its size:
     NODE_PATH=/opt/node-tools/node_modules node shot.cjs g1.html out/g1.jpg     (then g2 to g4)
   Before it: the renders in img/ (../run-look.cjs), the PDF pages of 6.14 as img/pdf-01.jpg to pdf-12.jpg and a screen of the app as img/now-build.jpg. */
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1100, height: 900 }, deviceScaleFactor: 2 });
  const page = await ctx.newPage();
  page.on('console', (m) => { if (m.type() === 'error') console.log('console', m.text().slice(0, 200)); });
  page.on('requestfailed', (r) => console.log('failed', r.url().slice(-60)));
  await page.goto('file://' + path.resolve(process.argv[2]));
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(400);
  await page.screenshot({ path: process.argv[3], fullPage: true, type: 'jpeg', quality: 90 });
  const s = await page.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.scrollHeight]);
  console.log(process.argv[3], s.join(' x '));
  await browser.close();
})();

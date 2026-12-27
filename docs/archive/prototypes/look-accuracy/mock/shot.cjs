/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved.
   Developed by Shravan Chaudhary for ST Green Energy, Agra. Proprietary software:
   not for copying or redistribution without his written permission. */
/* Captures a mock-up board of the fourth paper at twice its size:
     NODE_PATH=/opt/node-tools/node_modules node shot.cjs b24.html out/b24.jpg     (then b25, b26)
   Before it: the renders in img/ and the Hindi type in fonts/ (the first lines of mock.css say where they come from). */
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

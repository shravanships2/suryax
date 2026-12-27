/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved.
   Developed by Shravan Chaudhary for ST Green Energy, Agra. Proprietary software:
   not for copying or redistribution without his written permission. */
/* Trial for the seventh paper (docs/critic-proposal.md, 16 Dec 2026): what a screen of 6.14 offers, as text.
   NODE_PATH=/opt/node-tools/node_modules node probe.cjs   (6.14 served on 8770) */
const { chromium, devices } = require('playwright');
(async () => {
  const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const ctx = await browser.newContext({ ...devices['Pixel 7'] });
  const p = await ctx.newPage();
  p.on('pageerror', (e) => console.log('pageerror', e.message));
  await p.goto('http://localhost:8770/index.html');
  await p.waitForFunction(() => window.RP && RP.app, null, { timeout: 30000 });
  await p.waitForTimeout(1500);
  const dump = async (t) => console.log('== ' + t + '\n' + (await p.evaluate(() => [...document.querySelectorAll('button, .kv, .cd, [role=button]')].filter((n) => n.offsetParent).map((n) => (n.innerText || n.getAttribute('aria-label') || '').replace(/\s*\n\s*/g, ' | ').trim().slice(0, 60)).filter(Boolean).join(' ; '))).slice(0, 1500));
  await dump('home');
  await p.locator('button', { hasText: /New plan/ }).first().click(); await p.waitForTimeout(700);
  await dump('new plan');
  console.log(await p.evaluate(() => document.querySelector('.sheet') ? document.querySelector('.sheet').innerText.replace(/\s*\n\s*/g, ' | ').slice(0, 900) : 'no sheet'));
  await browser.close();
})().catch((e) => { console.log('failed', e.message.split('\n')[0]); process.exit(1); });

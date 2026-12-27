/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved.
   Developed by Shravan Chaudhary for ST Green Energy, Agra. Proprietary software:
   not for copying or redistribution without his written permission. */
/* Trial for the seventh paper (docs/critic-proposal.md, 16 Dec 2026): a plan of a usual house made from New plan as a
   person would, every tap counted. 6.14 served on 8770.
   NODE_PATH=/opt/node-tools/node_modules node walk.cjs [stage] */
const { chromium, devices } = require('playwright');
const stage = process.argv[2] || 'all';
(async () => {
  const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const ctx = await browser.newContext({ ...devices['Pixel 7'] });
  const p = await ctx.newPage();
  p.setDefaultTimeout(8000);
  p.on('pageerror', (e) => console.log('pageerror', e.message));
  await p.goto('http://localhost:8770/index.html');
  await p.waitForFunction(() => window.RP && RP.app, null, { timeout: 30000 });
  await p.waitForTimeout(1200);
  const C = { taps: 0, numbers: 0, digits: 0, texts: 0 }, log = [];
  const mark = (name) => { log.push([name, C.taps, C.numbers]); };
  const tap = async (loc, w) => { await loc.first().click(); C.taps++; await p.waitForTimeout(w || 450); };
  const btn = (re) => p.locator('button:visible, .cd:visible, .kv:visible, .chip:visible, .tile:visible', { hasText: re });
  const type = async (n) => { for (const k of String(n)) { await p.locator('.kp-k', { hasText: new RegExp('^' + k + '$') }).first().click(); C.taps++; C.digits++; } await p.locator('.kp-k.go').click(); C.taps++; C.numbers++; await p.waitForTimeout(650); };
  const idle = () => p.waitForFunction(() => RP.app.state.res && !RP.app.state.busy, null, { timeout: 40000 });
  const tray = () => p.evaluate(() => { const t = document.querySelector('.sheet.in') || document.getElementById('tray'); return t ? t.innerText.replace(/\s*\n\s*/g, ' | ').slice(0, 700) : ''; });
  const cellsTxt = () => p.evaluate(() => [...document.querySelectorAll('.cards .cd')].filter((n) => n.offsetParent).map((x) => x.innerText.replace(/\s*\n\s*/g, ' | ').slice(0, 50)).join(' ; ').slice(0, 900));
  const cell = (label) => p.locator('.cards .cd:visible', { has: p.locator('small', { hasText: new RegExp('^' + label) }) });
  const num = async (label, n) => { await tap(cell(label)); await type(n); };
  // 1 the house
  await tap(btn(/^New plan$/));
  for (const [ph, v] of [['Customer name', 'Ramesh Kumar'], ['Mobile', '9800000000'], ['Address or area', 'Kamla Nagar, Agra']]) { await p.getByPlaceholder(ph).fill(v).catch(async () => { const i = p.locator('.sheet.in input').nth(C.texts); await i.fill(v); }); C.texts++; }
  await tap(p.locator('.sheet.in button', { hasText: /Front/ })); await type(7700);
  await tap(p.locator('.sheet.in button', { hasText: /Side/ })); await type(11700);
  await tap(p.locator('.sheet.in button', { hasText: /^G\+1$/ }));
  await tap(p.locator('.sheet.in button', { hasText: /^S$/ }));
  await tap(p.locator('.sheet.in button', { hasText: /^Start$/ }), 2500);
  await idle(); mark('house');
  if (stage === 'a') { console.log('TRAY', await tray()); await tap(btn(/^Add$/)); console.log('ADD', await tray()); await browser.close(); return; }
  // 2 the mumty
  await tap(btn(/^Add$/)); await tap(p.locator('.sheet.in button, .sheet.in .tile, .sheet.in .cd', { hasText: /^Mumty$/ }), 1200); await idle();
  if (stage === 'b') { console.log('CELLS', await cellsTxt()); console.log('TRAY', await tray()); await browser.close(); return; }
  await num('Length', 3000); await num('Width', 2900); await num('Height', 2400); await num('From wall 2', 4500); await num('From wall 1', 8700); await idle(); await tap(p.locator(`button[aria-label="Done"]:visible, button:visible:text-is("Done")`)); mark('mumty');
  // 3 a duct and an AC: the same five numbers each
  if (stage === 'c0') { console.log('BTNS', await p.evaluate(() => [...document.querySelectorAll('button')].filter((n) => n.offsetParent).map((n) => (n.innerText || n.getAttribute('aria-label') || '').replace(/\s*\n\s*/g, ' | ').trim().slice(0, 30)).filter(Boolean).join(' ; ').slice(0, 900))); console.log('SHEET', await p.evaluate(() => !!document.querySelector('.sheet.in'))); await browser.close(); return; }
  for (const [kind, nm] of [[/^Duct/, 'duct'], [/^AC$/, 'ac']]) {
    await tap(btn(/^Add$/)); await tap(p.locator('.sheet.in button, .sheet.in .tile, .sheet.in .cd', { hasText: kind }), 1200); await idle();
    if (stage === 'c' && nm === 'duct') console.log('DUCT', await cellsTxt());
    if (stage === 'c' && nm === 'ac') console.log('AC', await cellsTxt());
    await tap(p.locator(`button[aria-label="Done"]:visible, button:visible:text-is("Done")`)); mark(nm + ' added');
  }
  // 4 a neighbour
  await tap(btn(/^Add$/)); await tap(p.locator('.sheet.in button, .sheet.in .tile, .sheet.in .cd', { hasText: /^Neighbour$/ }), 1500); await idle();
  if (stage === 'c') { console.log('NEIGHBOUR', await cellsTxt()); console.log('TRAY', (await tray()).slice(0, 500)); console.log(JSON.stringify({ C, log })); await browser.close(); return; }
  await num('Length', 8000); await num('Width', 12000);
  await tap(cell('Height')); const hs = await tray(); if (stage === 'd') console.log('HEIGHT SHEET', hs.slice(0, 420));
  await p.keyboard.press('Escape').catch(() => {}); await p.evaluate(() => RP.app.back && RP.app.back()); await p.waitForTimeout(500);
  await tap(p.locator(`button[aria-label="Done"]:visible, button:visible:text-is("Done")`)); mark('neighbour');
  // 5 Solar, Sun, Share
  await tap(p.locator('button:visible', { hasText: /^Solar$/ }), 1500); await idle(); const solar = await tray(); mark('solar tab');
  await tap(p.locator('button:visible', { hasText: /^Sun$/ }), 1500); const sun = await tray(); mark('sun tab');
  await tap(p.locator('button:visible', { hasText: /^Share$/ }), 1200); const share = await tray(); mark('share tab');
  if (stage === 'd') { console.log('SOLAR', solar.slice(0, 600)); console.log('SUN', sun.slice(0, 500)); console.log('SHARE', share.slice(0, 600)); }
  const t0 = Date.now();
  await tap(p.locator('button:visible, .tile:visible, .cd:visible', { hasText: /^Design PDF/ }), 500);
  await p.waitForFunction(() => { const b = document.querySelector('.docv-foot .bt.f'); return b && !b.disabled; }, null, { timeout: 240000 });
  const pages = await p.evaluate(() => [...document.querySelectorAll('.docv-page small')].map((x) => x.textContent).join(' ; '));
  console.log('PDF', Math.round((Date.now() - t0) / 100) / 10 + ' s', pages.slice(0, 400)); mark('pdf ready');
  console.log(JSON.stringify({ C, log }));
  await browser.close();
})().catch((e) => { console.log('failed', e.message.split('\n').slice(0, 3).join(' / ')); process.exit(1); });

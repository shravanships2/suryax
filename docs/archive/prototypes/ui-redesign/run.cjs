/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved. */
/* The eighth paper (docs/ui-redesign-proposal.md): the screens of its boards. Each is the app's own page in a phone-size
   Chrome, as it is ("now-...") or with the proposal drawn over it by mock.js ("new-...").
   node tools/serve.mjs   (the app on 8770), then
   NODE_PATH=/opt/node-tools/node_modules node docs/prototypes/ui-redesign/run.cjs [out folder] [names...] */
const { chromium, devices } = require('playwright');
const path = require('path');
const out = process.argv[2] || '/tmp/ux', only = process.argv.slice(3);
const W = Number(process.env.UXW || 412), H = Number(process.env.UXH || 826);   // the app area of a common phone
const hand = `RP.app.change((pl) => { const t = pl.tables.find((x) => x.ours !== false); t.cx = 5600; t.cy = 6000; pl.solar.mode = 'hand'; }, { keepPanels: true })`;
const six = `RP.app.change((pl) => { pl.solar.target = { kw: 6 }; delete pl.solar.sets; }, { placeAgain: true })`;
const split = `RP.app.change((pl) => { pl.solar.target = { kw: 6 }; pl.solar.sets = ['2x4', '2x2']; }, { placeAgain: true })`;
const top = `document.getElementById('tray').scrollTop = 0`;
const narrow = (kw) => `RP.app.change((pl) => { pl.solar.target = { kw: ${kw} }; delete pl.solar.sets; pl.site.open = true; }, { placeAgain: true })`;
const plans = `(async () => { for (const [id, name, area] of [['house', 'Rakesh Agarwal', 'Kamla Nagar, Agra'], ['things', 'Sunita Sharma', 'Dayal Bagh, Agra'], ['sixkw', 'Mohit Bansal', 'Sikandra, Agra']]) { const pl = RP.guide.plan(id); pl.id = 'p' + id; pl.site.customer = name; pl.site.address = area; delete pl.temp; delete pl.example; await RP.store.savePlan(pl); } await RP.app.showHome(); })()`;
/* name, the page, then steps: a string is run in the page (and waited for), a number waits that many ms, 'calm' waits
   for the layout and the shade */
const SCREENS = [
  // Solar, 6 kW on the standard house: as it is (two parts of its tray) and as proposed
  ['now-solar-a', 'demo=1&example=house&tab=solar', [six, 'calm', top]],
  ['now-solar-b', 'demo=1&example=house&tab=solar', [six, 'calm', `document.querySelector('#tray .btns.three').scrollIntoView({ block: 'start' }); document.getElementById('tray').scrollTop -= 96`]],
  ['now-solar-c', 'demo=1&example=house&tab=solar', [six, 'calm', `document.getElementById('tray').scrollTop = 9999`]],
  ['new-solar', 'demo=1&example=house&tab=solar', [six, 'calm', `window.__t = UX.solar({ lay: { value: 'Auto', note: 'shadow-free alternative', link: 'Options' } }); console.log('UX tray ' + JSON.stringify(window.__t))`]],
  ['new-layout', 'demo=1&example=house&tab=solar', [six, 'calm', `UX.solar({ lay: { value: 'Auto', note: 'shadow-free alternative', link: 'Options' } })`, `UX.layoutSheet({ show: 4 }).then((r) => console.log('LAYOUT ' + JSON.stringify(r)))`, 700]],
  ['new-solar-split', 'demo=1&example=house&tab=solar', [split, 'calm', `UX.solar({ lay: { value: '2 tables · 8 + 4 panels', note: 'selected', link: 'Options' } })`]],
  ['now-sets', 'demo=1&example=house&tab=solar', [six, 'calm', `[...document.querySelectorAll('#tray .cd')].find((x) => /^Sets/.test(x.textContent)).click()`, 800]],
  // the layout states, 3 kW on the standard house
  ['new-state-auto', 'demo=1&example=house&tab=solar', ['calm', `console.log('UX tray ' + JSON.stringify(UX.solar()))`]],
  ['now-hand', 'demo=1&example=house&tab=solar', [hand, 'calm', top]],
  ['now-hand-ask', 'demo=1&example=house&tab=solar', [hand, 'calm', top, `[...document.querySelectorAll('.tray .chip')].find((x) => x.textContent === '4 kW').click()`, 900]],
  ['new-state-hand', 'demo=1&example=house&tab=solar', [hand, 'calm', `UX.handLoss().then((d) => { console.log('HANDLOSS ' + d); UX.solar({ manual: [RP.app.state.res.ours[0].id], lay: { tone: 'gold', lock: true, value: 'Manual', note: '−' + RP.units.num(d) + ' units a year*', act: 'Optimise' } }); })`]],
  // a size that does not fit whole: the narrow roof at 8 kW
  ['now-nofit', 'demo=1&example=tight&tab=solar', [narrow(8), 'calm', top]],
  ['new-nofit', 'demo=1&example=tight&tab=solar', [narrow(8), 'calm', `UX.sizes().then((l) => { const max = l[l.length - 1], no = l.filter((x) => x.short).map((x) => x.kwAsked), r = RP.app.state.res; console.log('UX narrow ' + JSON.stringify(l.map((x) => [x.kwAsked, x.count, x.want === Infinity ? 'max' : x.want, x.kw, x.units]))); UX.solar({ nofit: no, lay: { tone: 'bad', value: r.count + ' of ' + r.want + ' panels placed', act: 'Set ' + max.kw + ' kW' } }); })`]],
  ['new-compare-narrow', 'demo=1&example=tight&tab=solar', [narrow(5), 'calm', `UX.solar()`, `UX.compareSheet().then((r) => console.log('SIZES ' + JSON.stringify(r)))`, 700]],
  // each size
  ['new-compare', 'demo=1&example=house&tab=solar', ['calm', `UX.solar()`, `UX.compareSheet().then((r) => console.log('SIZES ' + JSON.stringify(r)))`, 700]],
  // the panel lowered
  ['now-view', 'demo=1&example=house&tab=solar', [six, 'calm', top]],
  ['new-lowered', 'demo=1&example=house&tab=solar', [six, 'calm', `UX.lower()`, 1200]],
  // measuring
  ['now-tomeasure', 'demo=1&sheet=tomeasure', ['calm', 600]],
  ['now-pad', 'demo=1&sheet=tomeasure', ['calm', 600, `[...document.querySelectorAll('.sheet.in button')].find((x) => /Height of Neighbour 2/.test(x.innerText)).click()`, 1400]],
  ['new-run', 'demo=1&tab=build', ['calm', `RP.app.select({ kind: 'block', id: 'b9' })`, 900, `console.log('UX pad ' + UX.runPad({ title: 'Height of Neighbour 2', sub: '1 of 23 · from floor count, ±500 mm', value: '9,600 mm', also: '= 31\\' 6" · 9.60 m', floors: 'G+2', next: 'Gap to the house' }) + ' ' + JSON.stringify(UX.dimHeight('b9', '9,600')))`]],
  // a table's card, the table placed by hand
  ['now-table', 'demo=1&example=house&tab=solar', [hand, 'calm', `RP.app.select({ kind: 'table', id: RP.app.state.res.ours[0].id })`, 700]],
  ['new-table', 'demo=1&example=house&tab=solar', [hand, 'calm', `RP.app.select({ kind: 'table', id: RP.app.state.res.ours[0].id })`, 700, `UX.handLoss().then((d) => UX.tableCard({ lay: { label: 'Position', tone: 'gold', lock: true, value: 'Manual', note: '−' + RP.units.num(d) + ' units a year*', act: 'Optimise' } }))`]],
  ['new-lowered-move', 'demo=1&example=house&tab=solar', [six, 'calm', `RP.app.select({ kind: 'table', id: RP.app.state.res.ours[0].id })`, 600, `UX.lower()`, 1200]],
  ['now-home', '', [plans, 900]],
  ['new-home', '', [plans, 900, `UX.home({ day: 'Tue 22 Dec', visits: [{ time: '11:30', ap: 'am', name: 'Rakesh Agarwal', code: 'AG1058', area: 'Kamla Nagar' }, { time: '3:00', ap: 'pm', name: 'Sunita Sharma', code: 'AG1061', area: 'Dayal Bagh', note: 'Draft', open: true }], plans: [{ name: 'Sunita Sharma', code: 'AG1061', area: 'Dayal Bagh', size: '4.06 kW', state: 'Draft', tone: 'gold', date: '9 to measure' }, { name: 'Mohit Bansal', code: 'AG1049', area: 'Sikandra', size: '6.38 kW', state: 'Shared', tone: 'ok', date: '21 Dec' }, { name: 'Anil Verma', code: 'AG1037', area: 'Shastripuram', size: '3.48 kW', state: 'Ready', date: '20 Dec' }] })`]],
  // the words: the Sun tab whole, as it is and in the terms of the standard (a tall phone, to show the whole tray)
  ['now-sun-tall', 'demo=1&tab=sun', ['calm', 600], { h: 1560 }],
  ['new-sun-tall', 'demo=1&tab=sun', ['calm', 600, `console.log('UX terms ' + UX.terms(UX.SUN_TERMS))`], { h: 1560 }],
  // Home and App settings
  ['now-settings', 'demo=1&sheet=settings', ['calm', 700]],
  ['new-settings', 'demo=1&sheet=settings', ['calm', 700, `UX.settingsScope()`]],
  ['new-settings-b', 'demo=1&sheet=settings', ['calm', 700, `UX.settingsScope()`, `document.querySelector('.sheet.in .sheet-body').scrollTop = 99999`]],
];
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  for (const [name, q, steps, opt] of SCREENS) {
    if (only.length && !only.includes(name)) continue;
    // a browser of its own for each screen: nothing of one screen is left in the next (the plans on Home)
    const ctx = await b.newContext({ ...devices['Pixel 7'], viewport: { width: W, height: (opt && opt.h) || H }, deviceScaleFactor: 2 });
    await ctx.addInitScript(() => { window.SURYAX_GATHER = 1; });
    const p = await ctx.newPage();
    p.on('pageerror', (e) => console.log('pageerror:', String(e.stack || e).slice(0, 400)));
    p.on('console', (m) => { const t = m.text(); if (/^(LAYOUT|SIZES|HANDLOSS|UX) /.test(t) || /ROOFAPP (error|failed|rejection)/.test(t)) console.log(t.slice(0, 1500)); });
    const calm = async () => { await p.waitForTimeout(250); await p.waitForFunction(() => window.RP && RP.app && RP.app.state.res && !RP.app.state.busy && !RP.app.state.shadeDue, null, { timeout: 120000 }); await p.waitForTimeout(500); };
    await p.goto('http://localhost:8770/index.html' + (q ? '?' + q : '')); if (q) await calm(); else await p.waitForTimeout(1500);
    await p.addScriptTag({ path: path.join(__dirname, 'mock.js') });
    if (opt && opt.h) { await p.addStyleTag({ content: '.tray{max-height:none!important;height:' + Math.round(opt.h * 0.72) + 'px!important;flex:0 0 auto!important}' }); await p.evaluate(() => RP.scene.resize()); await p.waitForTimeout(600); }
    for (const s of steps) {
      if (s === 'calm') await calm();
      else if (typeof s === 'number') await p.waitForTimeout(s);
      else { await p.evaluate('(async () => { const v = ' + s + '; if (v && v.then) await v; })()'); await p.waitForTimeout(350); }
    }
    await p.waitForTimeout(500);
    await p.screenshot({ path: path.join(out, name + '.png') });
    console.log('made', name);
    await ctx.close();
  }
  await b.close();
})().catch((e) => { console.error(e); process.exit(1); });

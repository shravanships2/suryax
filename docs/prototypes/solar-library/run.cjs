/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved. */
/* The ninth paper (docs/solar-training-proposal.md): the screens of its boards. Each is the app's own page in a phone-size
   Chrome, as it is ("now-...") or with the proposal drawn over it by mock.js ("new-..."); "thumb-<id>" is the 3D view
   of a proposed sample plan, opened in the app unsaved, with the buttons of the view hidden.
   node tools/serve.mjs   (the app on 8770), then
   NODE_PATH=/opt/node-tools/node_modules node docs/prototypes/solar-library/run.cjs [out folder] [names...] */
const { chromium, devices } = require('playwright');
const path = require('path'), fs = require('fs');
const out = process.argv[2] || '/tmp/u2', only = process.argv.slice(3);
const W = 412, H = 826;
const SP = (() => { globalThis.RP = { plan: {}, kit: {} }; const l = require('./plans.js').LIST; delete globalThis.RP; return l; })();
const six = `RP.app.change((pl) => { pl.solar.target = { kw: 6 }; delete pl.solar.sets; }, { placeAgain: true })`;
const split = `RP.app.change((pl) => { pl.solar.target = { kw: 6 }; pl.solar.sets = ['2x4', '2x2']; }, { placeAgain: true })`;
const hand = `RP.app.change((pl) => { const t = pl.tables.find((x) => x.ours !== false); t.cx = 5600; t.cy = 6000; pl.solar.mode = 'hand'; }, { keepPanels: true })`;
const openPlan = (id) => `RP.app.openTemp(SAMPLE_PLANS.build('${id}', RP.app.S), { kind: 'example', id: '${id}', title: 'Sample plan' })`;
const bare = `(() => { const s = document.createElement('style'); s.textContent = '.view-tl,.view-tr,.view-bl,.overlay,.sunlegend{display:none!important}'; document.head.appendChild(s); })()`;
const SCREENS = [
  ...SP.map((x) => ['thumb-' + x.id, 'demo=1&tab=solar', ['calm', openPlan(x.id), 'calm', `RP.app.setTab('solar')`, 'calm', bare, 400], { clip: 'view' }]),
  // Solar: as it is, and as proposed (the rule of Auto layout after his answer takes 8 + 4 panels at 6 kW)
  ['now-solar', 'demo=1&example=house&tab=solar', [six, 'calm', `document.getElementById('tray').scrollTop = 0`]],
  ['new-solar', 'demo=1&example=house&tab=solar', [split, 'calm', `UX2.solar()`]],
  ['new-solar-params', 'demo=1&example=house&tab=solar', [split, 'calm', `UX2.solar()`, `document.getElementById('tray').scrollTop = 9999`]],
  ['new-solar-manual', 'demo=1&example=house&tab=solar', [hand, 'calm', `UX2.solar({ manual: true })`]],
  ['new-solar-nofit', 'demo=1&example=tight&tab=solar', [`RP.app.change((pl) => { pl.solar.target = { kw: 8 }; delete pl.solar.sets; pl.site.open = true; }, { placeAgain: true })`, 'calm', 3400, `UX2.solar({ nofit: true })`]],
  // Training
  ['now-howto', 'demo=1&sheet=guide', ['calm', 600]],
  ['new-training', '', [`UX2.training({ level: 'Basic' })`, 600]],
  ['new-training-adv', '', [`UX2.training({ level: 'Advanced' })`, 600]],
  ['new-guides', '', [`UX2.training({ tab: 'Guides' })`, 600]],
  ['new-brief', 'demo=1&tab=solar', ['calm', openPlan('i3'), 'calm', `RP.app.setTab('solar')`, 'calm', `UX2.icons()`, `UX2.brief('i3')`, 500]],
  // the icons on a working screen, and the Add sheet
  ['now-add', 'demo=1&sheet=add', ['calm', 700]],
  ['new-add', 'demo=1&sheet=add', ['calm', 700, `UX2.addSheet()`, 400]],
];
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const thumbs = {}; for (const x of SP) { const f = path.join(out, 'thumb-' + x.id + '.png'); if (fs.existsSync(f)) thumbs[x.id] = 'data:image/png;base64,' + fs.readFileSync(f).toString('base64'); }
  const data = fs.existsSync(path.join(__dirname, 'plans.json')) ? JSON.parse(fs.readFileSync(path.join(__dirname, 'plans.json'), 'utf8')) : {};
  const sym = {}; { const dir = '/tmp/icons/node_modules/@material-symbols/svg-500/rounded/'; if (fs.existsSync(dir)) for (const n of fs.readFileSync(path.join(__dirname, 'symbols.txt'), 'utf8').split(/\s+/).filter(Boolean)) for (const f of ['', '-fill']) { const p = dir + n + f + '.svg'; if (fs.existsSync(p)) sym[n + f] = fs.readFileSync(p, 'utf8'); } }
  const obj = fs.existsSync(path.join(out, 'obj.json')) ? JSON.parse(fs.readFileSync(path.join(out, 'obj.json'), 'utf8')) : {};
  for (const [name, q, steps, opt] of SCREENS) {
    if (only.length && !only.some((o) => name === o || (o.endsWith('*') && name.startsWith(o.slice(0, -1))))) continue;
    const ctx = await b.newContext({ ...devices['Pixel 7'], viewport: { width: W, height: (opt && opt.h) || H }, deviceScaleFactor: 2 });
    await ctx.addInitScript(() => { window.SURYAX_GATHER = 1; });
    const p = await ctx.newPage();
    p.on('pageerror', (e) => console.log('pageerror:', String(e.stack || e).slice(0, 400)));
    p.on('console', (m) => { const t = m.text(); if (/^UX /.test(t) || /ROOFAPP (error|failed|rejection)/.test(t)) console.log(t.slice(0, 1500)); });
    const calm = async () => { await p.waitForTimeout(250); await p.waitForFunction(() => window.RP && RP.app && RP.app.state.res && !RP.app.state.busy && !RP.app.state.shadeDue, null, { timeout: 120000 }); await p.waitForTimeout(500); };
    await p.goto('http://localhost:8770/index.html' + (q ? '?' + q : '')); if (q) await calm(); else await p.waitForTimeout(1500);
    await p.evaluate(([t, d, s, o]) => { window.UX_THUMBS = t; window.UX_DATA = d; window.UX_SYM = s; window.UX_OBJ = o; }, [thumbs, data, sym, obj]);
    for (const f of ['../ui-redesign/mock.js', 'plans.js', 'icons.js', 'mock.js']) await p.addScriptTag({ path: path.join(__dirname, f) });
    for (const s of steps) {
      if (s === 'calm') await calm();
      else if (typeof s === 'number') await p.waitForTimeout(s);
      else { await p.evaluate('(async () => { const v = ' + s + '; if (v && v.then) await v; })()'); await p.waitForTimeout(350); }
    }
    await p.waitForTimeout(500);
    if (opt && opt.clip) { const el = await p.$('#' + opt.clip); await el.screenshot({ path: path.join(out, name + '.png') }); }
    else await p.screenshot({ path: path.join(out, name + '.png') });
    console.log('made', name);
    await ctx.close();
  }
  await b.close();
})().catch((e) => { console.error(e); process.exit(1); });

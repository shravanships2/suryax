/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved. */
/* The tenth paper (docs/models-proposal.md): its pictures. Each is the app's own 3D view of a plan, as build 143 draws
   it ("now-...") and with the models of models.js in place ("new-..."), from one camera, with the cost of a frame.
   node tools/serve.mjs   (the app on 8770), then
   NODE_PATH=/opt/node-tools/node_modules node docs/prototypes/models/run.cjs [out folder] [names...] */
const { chromium } = require('playwright');
const path = require('path');
const out = process.argv[2] || '/tmp/m3', only = process.argv.slice(3);
const LIB = path.join(__dirname, '../solar-library/');
// name, how the plan is made in the page, width, height, camera (or none: the app's own best view), options of MODELS.all
const SHOTS = [
  ['roof', `LINEUP.roof(RP.app.S)`, 1500, 470, { yaw: 0, pitch: 0.52, pos: [16.5, 10, 14.2] }, {}],
  ['around', `LINEUP.around(RP.app.S)`, 1500, 560, { yaw: 0, pitch: 0.36, pos: [-3.5, 13, 27] }, {}],
  ['trees', `LINEUP.around(RP.app.S)`, 1300, 620, { yaw: 0, pitch: 0.27, pos: [-12.3, 9.4, 22.5] }, {}],
  ['house', `LINEUP.house(RP.app.S)`, 1300, 640, { yaw: 0, pitch: 0.3, pos: [5.5, 8.5, 17] }, {}],
  ['heater', `LINEUP.roof(RP.app.S)`, 1300, 620, { yaw: 0, pitch: 0.42, pos: [12.4, 6.6, 3.6] }, {}],
  ['street', `RP.examples.build('showcase', RP.app.S)`, 1300, 700, { yaw: -0.62, pitch: 0.1, pos: [-10, 6, 20] }, { street: true }],
  ['corner', `SAMPLE_PLANS.build('b3', RP.app.S)`, 900, 760, null, { street: true }],
  ['obstructed', `SAMPLE_PLANS.build('i1', RP.app.S)`, 900, 760, null, { street: true }],
  ['seasonal', `SAMPLE_PLANS.build('a1', RP.app.S)`, 900, 760, null, { street: true }],
];
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  for (const [name, make, w, h, cam, opt] of SHOTS) {
    if (only.length && !only.includes(name)) continue;
    const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, hasTouch: true, isMobile: true });
    await ctx.addInitScript(() => { window.SURYAX_GATHER = 1; });
    const p = await ctx.newPage();
    p.on('pageerror', (e) => console.log('pageerror:', String(e.stack || e).slice(0, 500)));
    p.on('console', (m) => { const t = m.text(); if (/ROOFAPP (error|failed|rejection)/.test(t)) console.log(t.slice(0, 600)); });
    const calm = async () => { await p.waitForTimeout(250); await p.waitForFunction(() => window.RP && RP.app && RP.app.state.res && !RP.app.state.busy && !RP.app.state.shadeDue, null, { timeout: 120000 }); await p.waitForTimeout(600); };
    await p.goto('http://localhost:8770/index.html?demo=1'); await calm();
    for (const f of ['plans.js', 'lineup.js']) await p.addScriptTag({ path: LIB + f });
    await p.addScriptTag({ path: path.join(__dirname, 'models.js') });
    await p.evaluate((m) => RP.app.openTemp(eval(m), { kind: 'example', id: 'm', title: 'Models' }), make); await calm();
    await p.addStyleTag({ content: '.view-tl,.view-tr,.view-bl,.overlay,.sunlegend,.tray,.tabs,.topbar{display:none!important}' });
    await p.evaluate(() => RP.scene.resize()); await p.waitForTimeout(700);
    if (cam) await p.evaluate((c) => { RP.cam.setState(c); RP.scene.request(); }, cam);
    await p.waitForTimeout(1600);
    const c0 = await p.evaluate(() => MODELS.cost());
    await (await p.$('#view')).screenshot({ path: path.join(out, 'now-' + name + '.png') });
    const made = await p.evaluate((o) => MODELS.all(o), opt);
    await p.waitForTimeout(1800);
    const c1 = await p.evaluate(() => MODELS.cost());
    await (await p.$('#view')).screenshot({ path: path.join(out, 'new-' + name + '.png') });
    console.log(name, 'made', JSON.stringify(made), 'now', JSON.stringify(c0), 'new', JSON.stringify(c1));
    await ctx.close();
  }
  await b.close();
})().catch((e) => { console.error(e); process.exit(1); });

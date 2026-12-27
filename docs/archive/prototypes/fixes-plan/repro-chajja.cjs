/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved.
   Developed by Shravan Chaudhary for ST Green Energy, Agra. Proprietary software:
   not for copying or redistribution without his written permission. */
/* The parapet on the chajja edge on 6.14 (his message of 15 Dec 2026): the house with wall 1 on the edge and a double
   gate on it, then the mumty with one wall and with all four. The plan is changed as its own cards change it; the
   pictures are taken by the trial page of the look papers. It prints the outline, the walls below (w.body), every
   chajja of ours that runs into a neighbour, where the gate and the mumty's door stand.
   NODE_PATH=/opt/node-tools/node_modules node repro-chajja.cjs <outdir> */
const { chromium, devices } = require('playwright');
const fs = require('fs'), path = require('path');
const PAGE = path.join(__dirname, '..', 'look-accuracy', 'look3-page.js');
(async () => {
  const out = process.argv[2] || path.join(__dirname, 'out');
  fs.mkdirSync(out, { recursive: true });
  const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const ctx = await browser.newContext({ ...devices['Pixel 7'], deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => console.log('pageerror', e.message));
  await page.goto('http://localhost:8770/index.html?demo=1');
  await page.waitForTimeout(8000);
  await page.addScriptTag({ path: PAGE });
  for (let i = 0; i < 30 && !(await page.evaluate(() => L3.ready())); i++) await page.waitForTimeout(1000);
  const shot = async (name, spec) => {
    const r = await page.evaluate(async (s) => await L3.shot(s), Object.assign({ N: 1, w: 900, h: 640, hour: 10, day: '12-21', ch: {} }, spec));
    fs.writeFileSync(path.join(out, name + '.jpg'), Buffer.from(r.data.split(',')[1], 'base64'));
    console.log('shot', name);
  };
  const V = {
    front: { view: 'custom', eye: [3200, -13500, 5600], target: [4200, 0, 3700], fov: 44 },
    corner: { view: 'custom', eye: [12500, -6500, 9300], target: [7700, 300, 6500], fov: 26 },
    gate: { view: 'custom', eye: [5200, -8200, 2300], target: [4000, 0, 1900], fov: 42 },
    mumty: { view: 'custom', eye: [6500, 4200, 9900], target: [1900, 9600, 8200], fov: 34 },
    top: { view: 'custom', eye: [4000, -2500, 26000], target: [4000, 5800, 6400], fov: 40 },
  };
  await shot('0-front-before', V.front);
  // 1. the house: a chajja as its card makes it (600 out, 100 thick, all walls), the parapet of wall 1 on its edge
  await page.evaluate(() => RP.app.change((p) => { const b = p.blocks.find((x) => x.kind === 'house'); b.ch = { out: 600, t: 100, down: 0, pe: [true, false, false, false] }; }));
  await page.waitForTimeout(1500);
  // a double gate on wall 1, made as Add makes it
  await page.evaluate(() => RP.app.change((p) => {
    const PL = RP.plan, G = RP.geo, host = RP.app.state.res.W.house, e = G.edge(host.poly, 0);
    const b = PL.makeBlock(p, 'gate', host.c, { on: host.id }); b.att = 1;
    b.pts = PL.wallPts(host.poly, 0, e.len / 2, 3000, PL.KINDS.gate.w); b.leaves = 2; b.lift = 0; b.h = PL.KINDS.gate.h; p.blocks.push(b);
  }, { keepPanels: true }));
  await page.waitForTimeout(1500);
  const facts = await page.evaluate(() => {
    const A = RP.app, W = A.state.res.W, G = RP.geo, PL = RP.plan, H = W.house;
    const r = (p) => p.map((q) => q.map(Math.round));
    const ext = W.extra.filter((c) => c.of === H.id).map((c) => ({ id: c.id, wall: c.wall, edge: !!c.edge, bb: c.bb.map(Math.round), z0: c.z0, z1: c.z1 }));
    // every neighbour's building a chajja of ours runs into: the area they share
    const hits = [];
    for (const c of W.extra.filter((x) => x.of === H.id)) for (const n of W.roots.filter((x) => !x.own && x.shape === 'prism')) {
      if (!G.bbOverlap(c.bb, n.bb)) continue;
      const ov = G.overlap(n.poly, G.inset(c.poly, 5) || c.poly);
      if (ov) hits.push({ chajja: 'wall ' + (c.wall + 1), into: n.label, neighbourTop: n.z1, chajjaTop: c.z1 });
    }
    const gate = W.list.find((x) => x.kind === 'gate');
    return { poly: r(H.poly), inner: r(H.inner), body: H.body ? r(H.body) : null, pe: H.pe, chajjas: ext, intoNeighbours: hits,
      gate: gate ? { bb: gate.bb.map(Math.round), wallOfOutlineY: Math.round(G.edge(H.poly, 0).a[1]), wallOfBodyY: H.body ? Math.round(G.edge(H.body, 0).a[1]) : null } : null,
      card: [...document.querySelectorAll('.cards .cd, .cards .wd')].map((x) => x.textContent.replace(/\s+/g, ' ').slice(0, 60)).slice(0, 8) };
  });
  console.log(JSON.stringify(facts, null, 1));
  await shot('1-front-chajja-edge', V.front);
  await shot('1-corner', V.corner);
  await shot('1-gate', V.gate);
  await shot('1-top', V.top);
  // 2. the mumty: a parapet as its card starts it (200 high, 115 thick), a chajja, the parapet of its door wall on the edge
  await page.evaluate(() => RP.app.change((p) => { const b = p.blocks.find((x) => x.kind === 'mumty' && x.on === p.blocks.find((y) => y.kind === 'house').id); b.par = { h: 200, t: 115 }; b.ch = { out: 600, t: 100, down: 0, pe: [true, false, false, false] }; }));
  await page.waitForTimeout(1500);
  const m1 = await page.evaluate(() => { const W = RP.app.state.res.W, M = W.list.find((x) => x.kind === 'mumty' && x.own), D = RP.plan.doorOf(M, W), r = (p) => p.map((q) => q.map(Math.round)); return { poly: r(M.poly), inner: r(M.inner), body: M.body ? r(M.body) : null, pe: M.pe, doorWall: D && D.wall, doorEdgeA: D && D.e.a.map(Math.round), doorEdgeB: D && D.e.b.map(Math.round) }; });
  console.log('mumty, wall 1 on the edge', JSON.stringify(m1));
  await shot('2-mumty-wall1', V.mumty);
  for (const pe of [[false, true, false, false], [true, true, true, true]]) {
    await page.evaluate((pe) => RP.app.change((p) => { const b = p.blocks.find((x) => x.kind === 'mumty' && x.on === p.blocks.find((y) => y.kind === 'house').id); b.ch = { out: 600, t: 100, down: 0, pe }; }), pe);
    await page.waitForTimeout(1200);
    const m = await page.evaluate(() => { const W = RP.app.state.res.W, M = W.list.find((x) => x.kind === 'mumty' && x.own), D = RP.plan.doorOf(M, W), r = (p) => p.map((q) => q.map(Math.round)); return { body: M.body ? r(M.body) : null, doorWall: D && D.wall, doorEdgeA: D && D.e.a.map(Math.round) }; });
    console.log('mumty pe', JSON.stringify(pe), JSON.stringify(m));
    await shot('2-mumty-' + pe.map((x) => (x ? 1 : 0)).join(''), V.mumty);
  }
  await browser.close();
})();

/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved.
   Developed by Shravan Chaudhary for ST Green Energy, Agra. Proprietary software:
   not for copying or redistribution without his written permission. */
/* What a slide does (6.14, 15 Dec 2026): 1 the duct with a tin shade slid toward walls 3 and 2: the opening stops at
   the inside face, the sheet (150 past the duct) runs through the parapet to its outer face; 2 the AC slid north:
   over the roof of Neighbour 3 (6,400 high, as ours) it is put on that roof and is theirs.
   NODE_PATH=/opt/node-tools/node_modules node repro-slide.cjs <outdir> */
const path = require('path');
const { open } = require('./lib.cjs');
const out = process.argv[2] || path.join(__dirname, 'out');
require('fs').mkdirSync(out, { recursive: true });
(async () => {
  const res = {};
  let T = await open('demo=1&tab=build&sel=b:duct&view=top');
  await T.p.locator('button', { hasText: /^\s*Tin/ }).first().click(); await T.wait(900); await T.idle();
  const shade = () => T.p.evaluate(() => { const W = RP.app.state.res.W, d = W.list.find((x) => x.kind === 'duct' && x.own), s = W.extra.find((x) => x.id === d.id + '~s'), H = W.by.get(d.parent);
    if (!s) return null; const sh = RP.plan.sheetOf(s), G = RP.geo;
    return { duct: d.bb.map(Math.round), sheet: s.bb.map(Math.round), sheetAboveRoof: s.poly.map((q) => Math.round(sh.z(q) - H.top)), parapetTop: H.par.h, inside: G.bbox(H.inner).map(Math.round), outside: H.bb.map(Math.round),
      sheetInsideTheParapet: G.inside(s.poly, H.inner, 5) }; });
  res.before = await shade();
  let a = await T.scr(6800, 9600, 6400), b = await T.scr(6800, 13400, 6400);
  await T.drag(a[0], a[1], b[0], b[1], 20, 350); await T.idle();
  res.slidNorth = await shade();
  const d = res.slidNorth.duct;
  a = await T.scr((d[0] + d[2]) / 2, (d[1] + d[3]) / 2, 6400); b = await T.scr((d[0] + d[2]) / 2 + 3000, (d[1] + d[3]) / 2, 6400);
  await T.drag(a[0], a[1], b[0], b[1], 20, 350); await T.idle();
  res.slidEast = await shade();
  await T.shot(out + '/p-duct-5-slid-corner.jpg');
  await T.close();
  T = await open('demo=1&tab=build&sel=b:ac&view=top');
  a = await T.scr(7300, 1100, 7050); b = await T.scr(5200, 15500, 7050);
  await T.drag(a[0], a[1], b[0], b[1], 30, 350); await T.idle();
  res.ac = await T.p.evaluate(() => { const W = RP.app.state.res.W, w = W.list.find((x) => x.kind === 'ac'); return { bb: w.bb.map(Math.round), on: W.by.get(w.parent).label, ours: w.own }; });
  await T.shot(out + '/p-ac-2-slid-north.jpg');
  await T.close();
  console.log(JSON.stringify(res, null, 1));
})().catch((e) => { console.log('failed', e.message.split('\n')[0]); process.exit(1); });

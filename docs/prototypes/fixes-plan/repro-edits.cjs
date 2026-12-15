/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved.
   Developed by Shravan Chaudhary for ST Green Energy, Agra. Proprietary software:
   not for copying or redistribution without his written permission. */
/* What changes a thing's outline with no check against the walls (6.14, 15 Dec 2026), tried with fingers on the
   sample site: 1 a stretch dot of the duct, 2 a typed distance from a wall, 3 Copy, 4 Turn by the pad (the mumty),
   5 a typed length (the AC). After each it prints where the thing is and what PL.clash says of that place.
   NODE_PATH=/opt/node-tools/node_modules node repro-edits.cjs <outdir> */
const path = require('path');
const { open } = require('./lib.cjs');
const out = process.argv[2] || path.join(__dirname, 'out');
require('fs').mkdirSync(out, { recursive: true });
(async () => {
  const res = {};
  // 1. the stretch dot of the duct, toward wall 3 (north)
  let T = await open('demo=1&tab=build&sel=b:duct&view=top');
  res.start = await T.block('duct');
  const hs = await T.handles();
  const mid = await T.scr(6800, 10200, 6400), far = await T.scr(6800, 12900, 6400);
  const dots = hs.filter((h) => /^hd\s*$/.test(h.cls));
  dots.sort((p, q) => Math.hypot(p.x - mid[0], p.y - mid[1]) - Math.hypot(q.x - mid[0], q.y - mid[1]));
  const d = dots[0];
  await T.drag(d.x, d.y, d.x + (far[0] - mid[0]), d.y + (far[1] - mid[1]));
  await T.idle();
  res.stretch = await T.block('duct');
  await T.shot(out + '/p-duct-1-stretched.jpg');
  await T.close();
  // 2. a typed distance from a wall: the roof is 7,700 wide inside; 9,000 from wall 2 is past wall 4
  T = await open('demo=1&tab=build&sel=b:duct&view=top');
  await T.cell('From wall 2').click(); await T.wait(500);
  await T.press(['9', '0', '0', '0']); await T.idle();
  res.typedDist = await T.block('duct');
  await T.shot(out + '/p-duct-2-typed.jpg');
  await T.close();
  // 3. Copy
  T = await open('demo=1&tab=build&sel=b:duct&view=top');
  await T.p.locator('button', { hasText: /^\s*Copy\s*$/ }).first().click(); await T.wait(900); await T.idle();
  res.copy = await T.p.evaluate(() => { const W = RP.app.state.res.W; return W.list.filter((x) => x.kind === 'duct' && x.own).map((w) => { const cl = RP.plan.clash(W, w.poly, w.parent, [w.id], { wallsOnly: true }); return { bb: w.bb.map(Math.round), on: W.by.get(w.parent).label, clash: cl ? (cl.wall ? 'wall of ' + cl.wall.label : 'block') : null }; }); });
  await T.shot(out + '/p-duct-3-copy.jpg');
  await T.close();
  // 4. Turn the mumty 45 degrees by its pad
  T = await open('demo=1&tab=build&sel=b:mumty&view=top');
  await T.p.locator('button', { hasText: /^\s*Turn\s*$/ }).first().click(); await T.wait(500);
  await T.press(['4', '5']); await T.idle();
  res.turn = await T.block('mumty');
  await T.shot(out + '/p-mumty-1-turned.jpg');
  await T.close();
  // 5. a typed length of the AC
  T = await open('demo=1&tab=build&sel=b:ac&view=top');
  await T.cell('Length').click(); await T.wait(500); await T.press(['4', '0', '0', '0']); await T.idle();
  res.typedLen = await T.block('ac');
  await T.shot(out + '/p-ac-1-typed.jpg');
  await T.close();
  console.log(JSON.stringify(res, null, 1));
})().catch((e) => { console.log('failed', e.message.split('\n')[0]); process.exit(1); });

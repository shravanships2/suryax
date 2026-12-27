/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved. */
/* 6.14.1: things stay on the roof. The one check for every change of an outline (PL.misfit, PL.settle), the chajja
   that stops at a building, the duct's sheet that stops at a wall, a mumty typed inside its parapet, the civil block.
   node --test test/fit141.test.js */
const test = require('node:test');
const assert = require('node:assert');
for (const f of ['units', 'geo', 'sun', 'kit', 'profiles', 'types', 'looks', 'cities', 'plan', 'solar', 'la', 'equip', 'shade', 'layout', 'report', 'elec', 'examples']) require('../www/js/engine/' + f + '.js');
const { geo: G, plan: PL, report: R } = globalThis.RP;
const S = PL.SETTINGS, world = (p) => PL.world(p, S), r = (a) => a.map(Math.round);
// a change tried on a copy of the plan: what is wrong with the block there
// the blocks of the sample plan by what they are (their ids count on from plan to plan)
const who = (p) => { const H = p.blocks.find((b) => b.kind === 'house'), mum = p.blocks.find((b) => b.kind === 'mumty' && b.on === H.id), nbs = p.blocks.filter((b) => b.kind === 'neighbour'); return { H, mum, tank: p.blocks.find((b) => b.on === mum.id), nbs }; };
const tried = (p, id, fn) => { const q = PL.clone(p), b = q.blocks.find((x) => x.id === id); fn(b, q); const W = world(q); return PL.misfit(W, W.by.get(id)); };

test('6.14.1: every thing of the sample site stands where it may', () => {
  const p = PL.samplePlan(S), W = world(p);
  for (const w of W.list) assert.equal(PL.misfit(W, w), null, w.label);
  assert.ok(R.checks(p, S, R.evaluate(p, S)).find((c) => c.key === 'inside').ok);
});

test('6.14.1: a typed size, a stretch and a turn are stopped at the wall, with the wall and the mm', () => {
  const p = PL.samplePlan(S), ac = p.blocks.find((b) => b.kind === 'ac'), duct = p.blocks.find((b) => b.kind === 'duct');
  // the AC, 850 long, typed 4,000: its end would stand in Neighbour 2
  const acLong = (L) => tried(p, ac.id, (b) => { b.pts = PL.edgeLenPts(b.pts, 0, L); });
  const m = acLong(4000);
  assert.ok(m.wall && m.i === 1 && m.by === 3025, 'past wall 2 by 3,025');
  assert.equal(PL.misfitText(m), '3,025 beyond the right wall');
  assert.equal(PL.settle(850, 4000, acLong).x, 975, 'the most that fits: to the inside face of wall 2');
  assert.equal(PL.settle(850, 900, acLong).why, null, 'a length that fits is kept');
  // the duct stretched north by 2,700: through wall 3 onto Neighbour 3
  const di = G.ccw(duct.pts).findIndex((_, i) => G.edge(G.ccw(duct.pts), i).n[1] > 0.9);
  const ductUp = (d) => tried(p, duct.id, (b) => { b.pts = PL.stretchPts(b.pts, di, d); });
  assert.equal(PL.misfitText(ductUp(2700)), '1,050 beyond the rear wall');
  assert.equal(PL.settle(0, 2700, ductUp).x, 1650);
  // the mumty turned 45 degrees: a corner past the wall; turned square it fits
  const mid = who(p).mum.id, turned = (deg) => { const q = PL.clone(p), W0 = world(p); PL.turnBy(q, [mid].concat(PL.descendants(q, mid)), W0.by.get(mid).c, (deg * Math.PI) / 180); const W = world(q); return PL.misfit(W, W.by.get(mid)); };
  assert.ok(turned(45).wall && turned(45).by > 400);
  assert.equal(turned(90), null);
  // a thing put on another thing: said by its name
  const onMumty = tried(p, ac.id, (b) => { b.pts = b.pts.map((v) => [v[0] - 5000, v[1] + 9000]); });
  assert.ok(onMumty && (onMumty.block || onMumty.wall));
});

test('6.14.1: a plan made before says what stands past a wall', () => {
  const p = PL.samplePlan(S), ac = p.blocks.find((b) => b.kind === 'ac');
  ac.pts = PL.edgeLenPts(ac.pts, 0, 1400);
  const res = R.evaluate(p, S), line = R.issues(p, S, res).find((x) => x.ref && x.ref.past);
  assert.equal(line.text, 'The AC unit extends 425 mm beyond the right wall of the house. Move it inside.');
  assert.ok(res.clash.includes(ac.id), 'red on the view');
  assert.equal(R.checks(p, S, res).find((c) => c.key === 'inside').ok, false);
});

test('6.14.1: a chajja stops at a building that stands against the wall', () => {
  const p = PL.samplePlan(S);
  const hid = who(p).H.id;
  who(p).H.ch = { out: 600, t: 100 };
  const W = world(p), H = W.by.get(hid), cs = W.extra.filter((x) => x.kind === 'chajja' && x.of === hid);
  // the street side whole; wall 2 only its free 1,000 at the front, with the corner; none on walls 3 and 4
  assert.deepEqual(cs.map((x) => [x.wall, r(x.bb)]), [[0, [0, -600, 8000, 0]], [1, [8000, -600, 8600, 1000]]]);
  assert.deepEqual(H.chCut.map((x) => [x.i, x.none]), [[1, false], [2, true], [3, true]]);
  // with a gap of 300 to the neighbour the chajja is 300 deep there
  const q = PL.clone(p), n2 = who(q).nbs[1];
  const gap = G.bbox(n2.pts)[0] - 8000;
  n2.pts = n2.pts.map((v) => [v[0] + 300 - gap, v[1]]);
  const W2 = world(q), c1 = W2.extra.filter((x) => x.kind === 'chajja' && x.of === hid && x.wall === 1).map((x) => r(x.bb));
  assert.ok(c1.some((bb) => bb[2] === 8300), 'as deep as the gap: ' + JSON.stringify(c1));
});

test('6.14.1: the sheet over a duct stops at the inside face of a wall it is lower than', () => {
  const p = PL.samplePlan(S), d = p.blocks.find((b) => b.kind === 'duct');
  d.pts = [[6650, 10650], [7850, 10650], [7850, 11850], [6650, 11850]];
  d.shade = { sheet: 'tin' };
  const W = world(p), sh = W.extra.find((x) => x.kind === 'dshade');
  assert.deepEqual(r(sh.bb), [6500, 10500, 7850, 11850], 'cut at walls 2 and 3');
  assert.ok(sh.cut);
  // its slope is that of the whole sheet: the high side keeps its height
  const so = PL.sheetOf(sh);
  assert.equal(Math.round(so.hi - so.lo), Math.round(1500 * Math.tan((10 * Math.PI) / 180)));
  // a sheet whose low side is above the wall's top by 50 runs on to the outer face
  d.shade = { sheet: 'tin', h: 2000, slope: 5 };
  const W2 = world(p), sh2 = W2.extra.find((x) => x.kind === 'dshade');
  assert.deepEqual(r(sh2.bb), [6500, 10500, 8000, 12000]);
  // in the middle of the roof nothing is cut
  const p3 = PL.samplePlan(S); p3.blocks.find((b) => b.kind === 'duct').shade = { sheet: 'tin' };
  assert.equal(world(p3).extra.find((x) => x.kind === 'dshade').cut, false);
});

test('6.14.1: a mumty and a room are typed inside their parapet; a plan of 6.14 is taken in and nothing moves', () => {
  assert.ok(PL.INSIDE.mumty && PL.INSIDE.room && !PL.INSIDE.neighbour);
  // a new plan: the parapet stands outside what was typed
  const p = PL.samplePlan(S), m = who(p).mum, tid = who(p).tank.id;
  p.blocks = p.blocks.filter((b) => b.id !== tid);
  m.pts = [[1000, 5000], [4000, 5000], [4000, 7900], [1000, 7900]];
  m.par = { h: 300, t: 150 };
  let w = world(p).by.get(m.id);
  assert.deepEqual(r(G.bbox(w.inner)), [1000, 5000, 4000, 7900]);
  assert.deepEqual(r(w.bb), [850, 4850, 4150, 8050]);
  assert.ok(w.ins);
  // with the parapet on the chajja edge the walls stand in by the projection less the thickness: 600 less 150
  m.ch = { out: 600, t: 100, pe: [true, true, true, true] };
  const W = world(p); w = W.by.get(m.id);
  assert.deepEqual(r(G.bbox(w.body)), [1450, 5450, 3550, 7450], 'walls of 2,100 by 2,000');
  assert.deepEqual(r(G.bbox(w.inner)), [1000, 5000, 4000, 7900], 'the roof as typed');
  assert.equal(PL.misfit(W, w), null);
  // its door stands on a wall, not on the line of the parapet
  const D = PL.doorOf(w, W), onBody = PL.onWall(w.body, D.H);
  assert.ok(onBody.d < 1, 'the hinge is on the wall');
  // the room a building takes on the roof below is its walls
  assert.deepEqual(r(G.bbox(PL.bodyOf(w))), [1450, 5450, 3550, 7450]);
  // a plan of 6.14: its mumty was typed to the outside of its parapet
  const old = PL.samplePlan(S), om = who(old).mum;
  om.par = { h: 300, t: 115 };
  old.inside = true;
  const a = world(old).by.get(om.id), before = [r(a.bb), r(G.bbox(a.inner))];
  PL.normalise(old, S);
  assert.equal(old.inside, 2);
  const b = world(old).by.get(om.id);
  assert.deepEqual([r(b.bb), r(G.bbox(b.inner))], before);
  assert.deepEqual(who(old).mum.pts, [[265, 9065], [3035, 9065], [3035, 11735], [265, 11735]]);
  assert.ok(b.ins);
  // a neighbour stays typed by its outside
  assert.ok(!world(old).by.get(who(old).nbs[0].id).ins);
});

test('6.14.1: the civil block of a new plan is 250 x 250 x 140', () => {
  assert.deepEqual(PL.SETTINGS.structure.civil, { l: 250, w: 250, h: 140 });
  assert.deepEqual(PL.samplePlan(S).solar.structure.civil, { l: 250, w: 250, h: 140 });
});

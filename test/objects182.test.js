/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved. */
/* 6.18.2: the objects of the eleventh paper (section 6) and Mounting: the new kinds, the rainwater outlet's surround,
   the clearance of an overhead power line, a thing on the parapet or on a wall face.
   node --test test/objects182.test.js */
const test = require('node:test');
const assert = require('node:assert');
for (const f of ['units', 'geo', 'sun', 'kit', 'profiles', 'types', 'looks', 'cities', 'plan', 'solar', 'la', 'equip', 'shade', 'layout', 'report', 'elec', 'examples']) require('../www/js/engine/' + f + '.js');
const { geo: G, plan: PL, solar: SO, shade: SH, report: R } = globalThis.RP;
const S = PL.mergeDeep(PL.SETTINGS, {});
const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, (msg || '') + ' ' + a + ' vs ' + b);

/* a house 9 x 12 m of one floor, its parapet 900 x 230, one table of the default kit in its middle */
function site(edit) {
  const plan = PL.newPlan(S, { l: 9000, w: 12000, floors: 1, faces: 180 });
  const house = plan.blocks[0];
  house.par = { h: 900, t: 230 };
  if (edit) edit(plan, house);
  plan.tables.push(SO.makeTable(plan, house.id, [4500, 6000], 0, null, null, '2x3'));
  const res = R.evaluate(plan, S);
  return { plan, house, res, g: res.tables[0], W: res.W };
}
const again = (o) => { o.res = R.evaluate(o.plan, S); o.g = o.res.tables[0]; o.W = o.res.W; return o; };
const add = (plan, kind, at, opts) => { const b = PL.makeBlock(plan, kind, at, opts); plan.blocks.push(b); return b; };

test('6.18.2: the kinds of the eleventh paper, each with its group, its shape and its usual size', () => {
  const K = PL.KINDS;
  const want = {
    cooler: ['roof', 'prism', 900, 900, 1000], piperun: ['roof', 'prism', 3000, 150, 150], stub: ['roof', 'prism', 300, 300, 900],
    vent: ['roof', 'round', 110, null, 1500], mast: ['roof', 'round', 50, null, 3000], outlet: ['roof', 'round', 150, null, 20],
    walk: ['roof', 'zone', 4000, 600, null], powerline: ['around', 'prism', 12000, 1000, 100],
  };
  for (const k of Object.keys(want)) {
    const [group, shape, a, b, h] = want[k];
    assert.ok(K[k], k);
    assert.equal(K[k].group, group, k); assert.equal(K[k].shape, shape, k);
    if (shape === 'round') assert.equal(K[k].d, a, k); else { assert.equal(K[k].l, a, k); assert.equal(K[k].w, b, k); }
    if (h != null) assert.equal(K[k].h, h, k);
  }
  assert.equal(K.pots.label, 'Plant pots');
  assert.equal(K.outlet.keep, 300);
  assert.equal(K.powerline.lift, 6000); assert.equal(K.powerline.own, false);
  // a kind's name on the screen is a term, never a sentence
  for (const k of Object.keys(want)) assert.ok(/^[A-Z][A-Za-z ]+$/.test(K[k].label), K[k].label);
});

test('6.18.2: the clearances of an overhead line as the CEA safety regulations of 2023 give them', () => {
  const L = PL.LINES;
  // regulation 62, lines not exceeding 650 V: 2.5 m above the highest point, 1.2 m beside the nearest
  assert.deepEqual([L.lt.v, L.lt.h, L.lt.reg], [2500, 1200, 62]);
  // regulation 63, above 650 V: 3.7 m above up to 33 kV and 0.3 m for every further 33 kV or part of it;
  // beside: 1.2 m up to 11 kV, 2.0 m up to 33 kV and 0.3 m for every further 33 kV or part of it
  assert.deepEqual([L[11].v, L[11].h, L[11].reg], [3700, 1200, 63]);
  assert.deepEqual([L[33].v, L[33].h], [3700, 2000]);
  assert.deepEqual([L[66].v, L[66].h], [4000, 2300]);
  assert.deepEqual([L[132].v, L[132].h], [4600, 2900]);
  assert.equal(PL.lineOf({}).key, 'lt'); assert.equal(PL.lineOf({ kv: 11 }).key, '11'); assert.equal(PL.lineOf({ kv: 7 }).key, 'lt');
});

test('6.18.2: a table under a power line or inside its horizontal clearance does not fit, and says by how much', () => {
  const o = site();
  assert.ok(o.g.fit.ok, o.g.fit.why);
  const top = o.g.base + o.g.kg.topEdge, foot = o.g.steelFoot, bb = G.bbox(foot);
  // a low voltage line along the table's right side, its nearest conductor 800 mm from the steel
  const line = add(o.plan, 'powerline', [bb[2] + 800 + 500, 6000], { a: Math.PI / 2, l: 12000 });
  line.lift = Math.round(top);
  again(o);
  assert.ok(!o.g.fit.ok); assert.equal(o.g.fit.kind, 'line');
  assert.match(o.g.fit.why, /^800 mm beside the low voltage line: 1,200 mm needed$/);
  near(o.g.fit.mm, 400, 2);
  // the horizontal clearance holds at any height of the conductors
  line.lift = 30000;
  again(o);
  assert.match(o.g.fit.why, /^800 mm beside the low voltage line: 1,200 mm needed$/);
  // 1,200 mm away: it fits
  line.pts = line.pts.map((v) => [v[0] + 400, v[1]]);
  again(o);
  assert.ok(o.g.fit.ok, o.g.fit.why);
  // the line over the table: no structure under an overhead line, of any voltage and at any height (regulations 62 (1)
  // and 63 (1)); the 2.5 m above a roof are for a line over a building that stands already
  line.pts = line.pts.map((v) => [v[0] - 1200 - 2000, v[1]]);
  line.lift = Math.round(top + 2500);
  again(o);
  assert.match(o.g.fit.why, /^Under the low voltage line: no structure under an overhead power line$/);
  line.lift = 30000;
  again(o);
  assert.match(o.g.fit.why, /^Under the low voltage line: no structure under an overhead power line$/);
  line.kv = 11;
  again(o);
  assert.match(o.g.fit.why, /^Under the 11 kV line: no structure under an overhead power line$/);
  // beside an 11 kV line 1,200, beside a 33 kV line 2,000
  line.pts = line.pts.map((v) => [v[0] + 2000 + 1500, v[1]]); line.lift = Math.round(top);
  again(o);
  assert.ok(o.g.fit.ok, o.g.fit.why);                      // 1,500 beside an 11 kV line
  line.kv = 33;
  again(o);
  assert.match(o.g.fit.why, /^1,500 mm beside the 33 kV line: 2,000 mm needed$/);
  // a table cut on site is checked the same way
  const p2 = PL.newPlan(PL.mergeDeep(PL.SETTINGS, { structure: { kind: 'raised' } }), { l: 9000, w: 12000, floors: 1, faces: 180 });
  const S2 = PL.mergeDeep(PL.SETTINGS, { structure: { kind: 'raised' } });
  p2.tables.push(SO.makeTable(p2, p2.blocks[0].id, [4500, 6000], 0, 2, 3));
  let r2 = R.evaluate(p2, S2);
  assert.ok(r2.tables[0].fit.ok, r2.tables[0].fit.why);
  const l2 = PL.makeBlock(p2, 'powerline', [4500, 6000], { l: 12000 }); p2.blocks.push(l2);
  r2 = R.evaluate(p2, S2);
  assert.match(r2.tables[0].fit.why, /^Under the low voltage line: no structure under an overhead power line$/);
  // the line takes no room on the ground, throws no shade and is nothing a block can stand on
  const w = o.W.by.get(line.id);
  assert.ok(PL.soft(w)); assert.equal(PL.misfit(o.W, w), null);
  assert.ok(!SH.casters(o.W, [], {}).some((c) => c.id === line.id));
});

test('6.18.2: a civil block keeps 300 mm from a rainwater outlet; a vent pipe under the table obstructs it', () => {
  const o = site();
  const leg = o.g.fit.legs.list[0];
  // the outlet's rim 100 mm from the corner of the first block
  const half = leg.blockL / 2;
  const out = add(o.plan, 'outlet', [leg.x - half - 100 - 75, leg.y], { on: o.house.id });
  again(o);
  assert.ok(!o.g.fit.ok); assert.equal(o.g.fit.kind, 'leg');
  assert.match(o.g.fit.why, /block 1 is 100 mm from the rainwater outlet: 300 mm needed$/);
  out.cx -= 200;
  again(o);
  assert.ok(o.g.fit.ok, o.g.fit.why);
  // under the block
  out.cx = Math.round(leg.x); out.cy = Math.round(leg.y);
  again(o);
  assert.match(o.g.fit.why, /block 1 is on the rainwater outlet$/);
  // under the glass, clear of the blocks: the table stands over it
  out.cx = 4500; out.cy = 6000;
  again(o);
  assert.ok(o.g.fit.ok, o.g.fit.why);
  assert.ok(o.g.fit.over.some((w) => w.id === out.id));
  // an antenna mast of 3 m in the same place stands in the structure
  const mast = add(o.plan, 'mast', [4500, 6300], { on: o.house.id });
  again(o);
  assert.ok(!o.g.fit.ok);
  assert.match(o.g.fit.why, /antenna mast obstructs the structure/);
  o.plan.blocks = o.plan.blocks.filter((b) => b.id !== mast.id);
  // a pipe run 150 high and a column stub 900 high pass under an elevated table
  add(o.plan, 'piperun', [4500, 6000], { on: o.house.id });
  again(o);
  assert.ok(o.g.fit.ok, o.g.fit.why);
  // a walkway is a keep-out area
  add(o.plan, 'walk', [4500, 6000], { on: o.house.id });
  again(o);
  assert.match(o.g.fit.why, /^Over the walkway$/);
});

test('6.18.2: a vent pipe and a mast throw shade; an outlet flush with the roof next to none', () => {
  const o = site();
  const vent = add(o.plan, 'vent', [1500, 1500], { on: o.house.id });
  const mast = add(o.plan, 'mast', [7500, 1500], { on: o.house.id });
  again(o);
  const cs = SH.casters(o.W, [], {});
  const cv = cs.find((c) => c.id === vent.id), cm = cs.find((c) => c.id === mast.id);
  assert.ok(cv && cm);
  near(cv.z1 - cv.z0, 1500, 1); near(cm.z1 - cm.z0, 3000, 1);
});

test('6.18.2: Mounting, On the parapet: the thing stands on the wall nearest to it, at the height of its parapet', () => {
  const o = site();
  const top = o.W.by.get(o.house.id).top;
  // a dish 600 mm inside wall 1 (the front), 2 m along it
  const dish = add(o.plan, 'dish', [2000, 800], { on: o.house.id });
  dish.mount = 'par';
  again(o);
  let w = o.W.by.get(dish.id), P = o.W.by.get(o.house.id);
  const par = P.par.edges[w.onPar];
  assert.equal(w.onPar, PL.parSpot(P, [2000, 800]).i);
  near(w.base, top + par.h, 0.5, 'on the top of the parapet');
  near(w.z0, top + par.h, 0.5);
  // on the centre line of that wall's parapet
  const e = G.edge(P.poly, w.onPar);
  near(G.distSeg(w.c, e.a, e.b), par.t / 2, 1, 'centre line');
  // it takes no room on the roof, and it is no fault that it is past the inside face
  assert.ok(PL.soft(w)); assert.equal(PL.misfit(o.W, w), null); assert.equal(PL.misfit(o.W, P), null);
  // moved along the roof it follows on the parapet; near another wall it goes to that wall
  dish.cx = 8500; dish.cy = 6000;
  again(o);
  w = o.W.by.get(dish.id);
  assert.notEqual(w.onPar, PL.parSpot(P, [2000, 800]).i);
  near(w.c[1], 6000, 1);
  // an AC unit on the parapet is a box at that height: it throws its shade from there
  const ac = add(o.plan, 'ac', [4500, 500], { on: o.house.id });
  ac.mount = 'par';
  again(o);
  const wa = o.W.by.get(ac.id);
  near(wa.z0, top + par.h, 0.5); near(wa.z1, top + par.h + ac.h, 0.5);
  const c = SH.casters(o.W, [], {}).find((x) => x.id === ac.id);
  near(c.z0, wa.z0, 1); near(c.z1, wa.z1, 1);
  // back on the roof
  delete ac.mount;
  again(o);
  near(o.W.by.get(ac.id).z0, top, 0.5);
});

test('6.18.2: On the parapet where the walls differ: each wall by its own height, a wall without a parapet not at all', () => {
  const o = site((plan, house) => { house.par = { h: 900, t: 230, hs: [0, null, 600, null] }; });
  const top = o.W.by.get(o.house.id).top;
  const dish = add(o.plan, 'dish', [4500, 600], { on: o.house.id });
  dish.mount = 'par';
  again(o);
  let w = o.W.by.get(dish.id);
  // wall 1 has no parapet: the dish stays on the roof where it is
  assert.equal(w.onPar, undefined); near(w.z0, top, 0.5); near(w.c[1], 600, 1);
  assert.equal(PL.parSpot(o.W.by.get(o.house.id), [4500, 600]).h, 0);
  // near wall 3 (600 high) it stands on that wall
  dish.cy = 11500;
  again(o);
  w = o.W.by.get(dish.id);
  assert.equal(w.onPar, 2); near(w.z0, top + 600, 0.5);
});

test('6.18.2: Mounting, On a wall face: the thing hangs outside the wall, at its height above the ground', () => {
  const o = site();
  const P0 = o.W.by.get(o.house.id);
  const ac = add(o.plan, 'ac', [4500, 500], { on: o.house.id });
  const at = PL.onWall(P0.poly, [4500, 500]);
  ac.att = 1; ac.pts = PL.wallPts(P0.poly, at.i, at.s, 780, 290); ac.lift = 2400;
  again(o);
  const w = o.W.by.get(ac.id), P = o.W.by.get(o.house.id);
  near(w.z0, P.base + 2400, 0.5); near(w.z1 - w.z0, ac.h, 0.5);
  // outside the wall: no corner of it inside the house
  assert.ok(!G.inPoly(P.poly, w.c[0], w.c[1]));
  assert.ok(PL.soft(w)); assert.equal(PL.misfit(o.W, w), null);
  assert.ok(o.g.fit.ok, o.g.fit.why);
});

test('6.18.2: a plan made before reads as before: no kind of it is renamed but Pots', () => {
  const o = site();
  const pots = add(o.plan, 'pots', [1000, 11000], { on: o.house.id });
  again(o);
  assert.equal(o.W.by.get(pots.id).label, 'Plant pots');
  const back = PL.normalise(JSON.parse(JSON.stringify(o.plan)), S);
  assert.equal(back.blocks.length, o.plan.blocks.length);
  assert.equal(back.blocks.find((b) => b.id === pots.id).kind, 'pots');
});

/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved. */
/* The engine of the Blocks app: lengths in mm, the site stacked, tables and their fit, the shade,
   the panels placed by themselves.   node --test test/blocks.test.js */
const test = require('node:test');
const assert = require('node:assert');
for (const f of ['units', 'geo', 'sun', 'kit', 'profiles', 'types', 'looks', 'cities', 'plan', 'solar', 'la', 'equip', 'shade', 'layout', 'report', 'elec', 'examples']) require('../www/js/engine/' + f + '.js');
const { units: U, geo: G, plan: PL, solar: SO, shade: SH, layout: LY, report: R } = globalThis.RP;
const RP = globalThis.RP;
// the older tests are about a structure cut on site (raised 6 x 8); the kit has its own tests below
const S = PL.mergeDeep(PL.SETTINGS, { structure: { kind: 'raised' } });
// the kit's rules were written with the civil block of before 6.13.0, 300 × 300 × 300 (new plans took 240 × 200 × 130 in
// 6.13.0 and take 250 × 250 × 140 from 6.14.1)
const SK = PL.mergeDeep(PL.SETTINGS, { structure: { civil: { l: 300, w: 300, h: 300 } } });
const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, (msg || '') + ' ' + a + ' vs ' + b);

test('lengths: the pad units to mm and back', () => {
  assert.equal(U.parse("12'6", 'ft'), 3810);
  assert.equal(U.parse('12', 'ft'), 3658);
  assert.equal(U.parse("12'6½", 'ft'), 3823);
  assert.equal(U.parse("0'6", 'ft'), 152);
  assert.equal(U.parse("12'13", 'ft'), null);
  assert.equal(U.parse('3810', 'mm'), 3810);
  assert.equal(U.parse('3.81', 'm'), 3810);
  assert.equal(U.any('3.81 m'), 3810);
  assert.equal(U.any("12' 6\""), 3810);
  assert.equal(U.ft(3810), "12' 6\"");
  assert.equal(U.ft(3048), "10'");
  assert.equal(U.mm(3810), '3,810');
  assert.equal(U.inUnit(3810, 'ft'), "12'6");
});

test('geometry: inset, inside, clip', () => {
  const sq = [[0, 0], [1000, 0], [1000, 1000], [0, 1000]];
  const i = G.inset(sq, 100);
  assert.deepEqual(G.round(i), [[100, 100], [900, 100], [900, 900], [100, 900]]);
  assert.equal(G.inset(sq, 600), null);
  assert.ok(G.inside([[100, 100], [200, 100], [200, 200], [100, 200]], sq));
  assert.ok(!G.inside([[900, 100], [1100, 100], [1100, 200], [900, 200]], sq));
  const L = [[0, 0], [2000, 0], [2000, 1000], [1000, 1000], [1000, 2000], [0, 2000]];
  assert.ok(G.inset(L, 100), 'an L shape insets');
  assert.ok(!G.inside([[1100, 1100], [1900, 1100], [1900, 1900], [1100, 1900]], L), 'the notch of an L is outside');
  near(Math.abs(G.area(G.clipConvex(L, sq))), 1e6, 1);
});

test('the site: blocks stand on blocks', () => {
  const p = PL.samplePlan(S);
  const W = PL.world(p, S);
  const house = W.house;
  assert.equal(house.label, 'House');
  assert.equal(house.z1, 6400, 'two floors of 3,200');
  const mumty = W.list.find((w) => w.kind === 'mumty' && w.own);
  assert.equal(mumty.z0, 6400);
  assert.equal(mumty.z1, 8800);
  const tank = W.list.find((w) => w.kind === 'tank' && w.parent === mumty.id);
  assert.equal(tank.z0, 8800, 'the tank stands on the mumty');
  assert.ok(tank.own, 'a tank on our mumty is ours');
  const n1 = W.list.find((w) => w.label === 'Left neighbour');
  assert.equal(n1.z1, 12800);
  assert.ok(!n1.own);
  const ntank = W.list.find((w) => w.kind === 'tank' && !w.own);
  assert.ok(ntank.z0 > 12800, 'their tank on their mumty');
  // a loop is cut
  const q = PL.clone(p);
  q.blocks.find((b) => b.id === house.id).on = tank.id;
  assert.doesNotThrow(() => PL.world(q, S));
});

test('stretching a wall and typing a length keep a rectangle square', () => {
  const pts = [[0, 0], [9000, 0], [9000, 12000], [0, 12000]];
  const a = PL.stretchPts(pts, 1, 500);
  assert.deepEqual(a, [[0, 0], [9500, 0], [9500, 12000], [0, 12000]]);
  const b = PL.edgeLenPts(pts, 0, 10000);
  assert.deepEqual(b, [[0, 0], [10000, 0], [10000, 12000], [0, 12000]]);
  const c = PL.edgeLenPts(pts, 1, 11000);
  assert.deepEqual(c, [[0, 0], [9000, 0], [9000, 11000], [0, 11000]]);
  assert.ok(PL.isRect(c));
});

function flatSite(o) {
  const p = PL.newPlan(S, { l: o.l || 8000, w: o.w || 12000, floors: 1, faces: 180 });
  // these sites are typed to the outside of the parapet, as before 6.14 (the world reads such a plan as before)
  p.inside = false;
  p.blocks[0].par = o.par === false ? null : { h: 900, t: 150 };
  p.solar.target = o.target || { panels: 6 };
  return p;
}

test('a table keeps the wall gap from the inside face of the parapet', () => {
  const p = flatSite({});
  const W = PL.world(p, S);
  const t = SO.makeTable(p, p.blocks[0].id, [4000, 6000], 0, 2, 3);
  p.tables.push(t);
  let g = SO.build(p, PL.world(p, S), S)[0];
  assert.ok(g.fit.ok, g.fit.why);
  near(g.Wu, 3 * 1134 + 2 * 20, 0.5);
  near(g.tiltDeg, 7.66, 0.05, 'two rows on 6 x 8 legs');
  // push it to the left wall: inside face at 150, gap 300, so its edge may come to x = 450
  const half = g.Wu / 2;
  t.cx = Math.round(450 + half - 1);
  g = SO.build(p, PL.world(p, S), S)[0];
  assert.ok(!g.fit.ok);
  assert.match(g.fit.why, /left wall/);
  t.cx = Math.round(450 + half + 1);
  g = SO.build(p, PL.world(p, S), S)[0];
  assert.ok(g.fit.ok, g.fit.why);
  // off the roof
  t.cx = -2000;
  g = SO.build(p, PL.world(p, S), S)[0];
  assert.match(g.fit.why, /Off the roof/);
});

test('a raised table over the mumty lifts itself, its legs stand on the mumty or step aside', () => {
  const p = flatSite({});
  const h = p.blocks[0];
  const W0 = PL.world(p, S);
  const mumty = PL.makeBlock(p, 'mumty', [2000, 6000], { on: h.id, l: 2500, w: 2000 });
  p.blocks.push(mumty);
  const t = SO.makeTable(p, h.id, [2700, 6000], 0, 2, 3);
  p.tables.push(t);
  const g = SO.build(p, PL.world(p, S), S)[0];
  assert.ok(g.fit.ok, g.fit.why);
  assert.ok(g.dz > 0, 'lifted');
  assert.ok(g.fit.over.some((w) => w.kind === 'mumty'));
  // over the front edge of the mumty (y = 5000) the underside clears its top by 300
  const v = g.local([2000, 5000])[1];
  const under = SO.under(g, v, g.dz);
  near(under, 3200 + 2400 + 300, 2, 'clears the mumty by 300');
  // a tank where a leg would go: the pair steps along
  const tank = PL.makeBlock(p, 'tank', [0, 0], { on: h.id });
  const leg = g.legs[0];
  tank.cx = Math.round(leg.x); tank.cy = Math.round(leg.y); tank.d = 500; tank.h = 600;
  p.blocks.push(tank);
  const g2 = SO.build(p, PL.world(p, S), S)[0];
  if (g2.fit.ok) for (const L of g2.legs) assert.ok(Math.hypot(L.x - tank.cx, L.y - tank.cy) > 250 + 140, 'no leg on the tank');
  else assert.match(g2.fit.why, /tank|leg/i);
  // a low table cannot go over the mumty
  p.tables[0].kind = 'low'; p.tables[0].front = 305; p.tables[0].back = 914;
  const g3 = SO.build(p, PL.world(p, S), S)[0];
  assert.ok(!g3.fit.ok);
});

test('shade: a 1 m pole in Agra on 21 December throws 2.64 m at 9 am', () => {
  const p = flatSite({ l: 20000, w: 20000, par: false });
  const pole = PL.makeBlock(p, 'pole', [10000, 10000], { on: p.blocks[0].id, h: 1000, d: 20 });
  pole.d = 20;
  p.blocks.push(pole);
  const W = PL.world(p, S);
  const cs = SH.casters(W, []);
  const sun = SH.sunAt(S.location, 180, '12-21', 9);
  near(sun.el, 20.7, 0.2);
  const dir = [-sun.s[0], -sun.s[1]], l = Math.hypot(dir[0], dir[1]);
  const top = W.house.top;
  const at = (d) => [10000 + (dir[0] / l) * d, 10000 + (dir[1] / l) * d, top + 1];
  assert.ok(SH.blocked(at(2500), sun.s, cs), 'in its shadow at 2.5 m');
  assert.ok(!SH.blocked(at(2800), sun.s, cs), 'clear at 2.8 m');
});

test('the panels are placed by themselves, with the sun and no winter shade', async () => {
  const p = PL.samplePlan(S);
  p.solar.target = { kw: 3 };
  const r = await LY.place(p, S);
  assert.equal(r.placed, 6, JSON.stringify(r));
  const res = R.evaluate(p, S);
  assert.equal(res.count, 6);
  assert.ok(res.ours.every((g) => g.fit.ok), res.ours.map((g) => g.fit.why).join());
  R.shadeOf(p, S, res);
  // 3.48 kW: about 5,200 units with no shade; the tall neighbours take some of it
  assert.ok(res.units > 3500 && res.units < 5300, 'units a year ' + res.units);
  // 6.16.0: with the wiring of the cells and the light from the sky, in a crowded street
  assert.ok(res.shade.score > 0.72 && res.shade.score <= 1, String(res.shade.score));
  const msg = R.message(p, S, res);
  assert.match(msg, /3\.48 kW, 6 panels of 580 W/);
  // all that fit on a plain roof makes more
  const q = flatSite({ target: null });
  q.solar.target = null;
  const r2 = await LY.place(q, S);
  assert.ok(r2.placed >= 12, 'all that fit: ' + r2.placed);
  const res2 = R.evaluate(q, S);
  assert.ok(res2.ours.every((g) => g.fit.ok));
  // an odd count leaves one spot empty at an end
  const z = flatSite({ target: { panels: 5 } });
  await LY.place(z, S);
  const rz = R.evaluate(z, S);
  assert.equal(rz.count, 5);
  assert.equal(z.tables[0].skip.length, 1);
});

test('a size too big for one table is split', async () => {
  const p = PL.newPlan(S, { l: 5000, w: 14000, floors: 1, faces: 180 });
  p.blocks[0].par = { h: 900, t: 150 };
  p.solar.target = { panels: 12 };
  const r = await LY.place(p, S);
  assert.equal(r.placed, 12, JSON.stringify(r));
  assert.ok(p.tables.filter((t) => t.ours).length >= 2);
  const res = R.evaluate(p, S);
  assert.ok(res.ours.every((g) => g.fit.ok), res.ours.map((g) => g.fit.why).join());
});

test('an old plan (the app before the blocks) is read into blocks', async () => {
  // the old engine in its own RP
  const keep = globalThis.RP;
  globalThis.RP = {};
  const load = (f) => { const p = require.resolve(f); delete require.cache[p]; require(p); };
  for (const f of ['../www/js/v4/geom.js', '../www/js/engine/sun.js', '../www/js/v4/units.js', '../www/js/v4/plan.js', '../www/js/v4/model.js']) load(f);
  const O = globalThis.RP;
  globalThis.RP = keep;
  load('../www/js/v4/convert.js');
  const old = O.plan.samplePlan();
  const p = globalThis.RP.v4.fromOld(old, O, S);
  PL.normalise(p, S);
  const W = PL.world(p, S);
  assert.equal(W.house.kind, 'house');
  const sc = O.model.build(old, O.plan.DEFAULT_SETTINGS);
  near(W.house.area, Math.abs(O.geom.area(sc.outerPoly || sc.roofPoly)) * 304.8 * 304.8, 5e4, 'the same house area');
  assert.ok(W.list.filter((w) => w.parent === W.house.id).length >= 2, 'things on the roof');
  const mumty = W.list.find((w) => w.kind === 'mumty');
  assert.ok(mumty && mumty.parent === W.house.id);
  // the front wall is wall 1, facing the same way
  assert.equal(p.site.faces, old.roof.aFaces);
  near(W.frontAngle, 0, 0.01);
  // panels placed again
  await LY.place(p, S);
  const res = R.evaluate(p, S);
  assert.ok(res.count > 0 && res.ours.every((g) => g.fit.ok), res.ours.map((g) => g.fit.why).join());
});

test('the duct (tattar): legs may stand on its cover, not in an open one', () => {
  const p = flatSite({});
  const h = p.blocks[0];
  const t = SO.makeTable(p, h.id, [4000, 6000], 0, 2, 3);
  p.tables.push(t);
  const g0 = SO.build(p, PL.world(p, S), S)[0];
  const leg = g0.legs[0];
  const duct = PL.makeBlock(p, 'duct', [Math.round(leg.x), Math.round(leg.y)], { on: h.id, l: 900, w: 900 });
  assert.equal(duct.cover, 'tattar');
  assert.equal(duct.kerb, 0);
  p.blocks.push(duct);
  let g = SO.build(p, PL.world(p, S), S)[0];
  assert.ok(g.fit.ok, g.fit.why);
  assert.ok(g.legs.some((L) => Math.hypot(L.x - leg.x, L.y - leg.y) < 1), 'a leg stands on the tattar where it was');
  duct.cover = 'open';
  g = SO.build(p, PL.world(p, S), S)[0];
  assert.ok(g.fit.ok ? g.legs.every((L) => !RP.geo.inPoly(duct.pts, L.x, L.y)) : /leg/.test(g.fit.why), 'no leg in an open duct');
});

/* ---------- the prefabricated kit, the panels, walls of their own height, chajjas, Draw ---------- */
require('../www/js/engine/shapefit.js');
const K = RP.kit, SF = RP.shapefit;
const B = { L: 2382, W: 1134, T: 35 };     // the panel ASK draws: Waaree, Adani and Premier G12R

test('the kit: tilt, heights and reach as on the dealer drawing', () => {
  const g = K.geom(K.KIT, '2x3', B, { h: 300 });
  near(g.tiltDeg, 12.39, 0.01, 'tilt');
  // 6.4: the base plate is anchored on the roof and the civil block cast round the column's foot, so
  // the columns' tops are the plate and the column: 1,805 and 2,405 above the roof
  near(g.colTopF, 1805, 0.01, 'front column top'); near(g.colTopB, 2405, 0.01, 'back column top');
  near(g.lowEdge, 1676, 1, 'low edge'); near(g.topEdge, 2736, 1, 'top edge');
  near(g.pastFront, 990, 1, 'glass past the front column'); near(g.pastBack, 956, 1, 'past the back column');
  assert.equal(g.rowGap, 18);
  const a = K.geom(K.KIT, '2x3', { L: 2278, W: 1134, T: 35 }, { h: 300 });
  assert.equal(a.rowGap, 122); near(a.lowEdge, 1687, 1); near(a.topEdge, 2725, 1);
  // a taller civil block raises nothing (it is round the column's foot)
  near(K.geom(K.KIT, '2x3', B, { h: 450 }).topEdge - g.topEdge, 0, 0.01);
  near(K.geom(K.KIT, '2x3', B, { h: 0 }).lowEdge - g.lowEdge, 0, 0.01);
  // the extra column height lifts everything by the same amount, and the columns are that much longer
  const x = K.geom(K.KIT, '2x3', B, { h: 300 }, 300);
  near(x.topEdge - g.topEdge, 300, 0.01); near(x.lowEdge - g.lowEdge, 300, 0.01);
  assert.deepEqual([x.colF, x.colB, x.extra], [2100, 2700, 300]);
  assert.deepEqual(Object.keys(K.bom(K.KIT, '2x3', { extra: 300 }).columns).map(Number).sort((p, q) => p - q), [2100, 2700]);
  // 6.4.1: below zero the columns are shorter and everything on them lower by as much
  const y = K.geom(K.KIT, '2x3', B, { h: 300 }, -150);
  near(y.lowEdge - g.lowEdge, -150, 0.01); near(y.topEdge - g.topEdge, -150, 0.01);
  assert.deepEqual([y.colF, y.colB, y.extra, y.colTopF, y.colTopB], [1650, 2250, -150, 1655, 2255]);
  assert.deepEqual(Object.keys(K.bom(K.KIT, '2x3', { extra: -300 }).columns).map(Number).sort((p, q) => p - q), [1500, 2100]);
  // from 600 shorter to 3,000 longer; at 600 shorter the low bolt of every rear bracing stays well above the block
  assert.deepEqual([K.adjust(-900), K.adjust(-600), K.adjust(0), K.adjust('x'), K.adjust(4000)], [-600, -600, 0, 0, 3000]);
  for (const key of ['2x3', '2x4', '2x5', '2x3+2x3']) {
    const lo = K.members(K.geom(K.KIT, key, B, { h: 300 }, -600)).filter((m) => m.type === 'rear').map((m) => Math.min(m.a[2], m.b[2]));
    assert.ok(lo.length && Math.min(...lo) > 300 + 250, key + ': the rear bracing ' + Math.round(Math.min(...lo)) + ' above the roof');
  }
  // in the steel, the plate lies on the roof and the column starts on it, inside its civil block
  const st = K.members(g), col = st.find((m) => m.type === 'column'), pl = st.find((m) => m.type === 'plate'), bl = st.find((m) => m.type === 'block');
  assert.deepEqual([pl.a[2], pl.b[2], col.a[2], bl.a[2], bl.b[2]], [0, 5, 5, 0, 300]);
  // a panel too long for the two purlin pairs is refused
  assert.ok(K.geom(K.KIT, '2x3', { L: 2465, W: 1134, T: 35 }, {}).bad);
});

test('the kit: panels across follow the panel width', () => {
  assert.deepEqual(['2x3', '2x4', '2x5'].map((k) => K.across(K.KIT, k, 1134)), [3, 4, 5]);
  assert.deepEqual(['2x3', '2x4', '2x5'].map((k) => K.across(K.KIT, k, 1303)), [2, 3, 4]);
  const gr = K.groups();
  assert.equal(gr.length, 3);
  assert.equal(gr[0].label, '2382 × 1134');                 // the size most of our panels share
  assert.equal(gr[0].panels.length, 3);
});

test('the kit: the material list equals both invoices', () => {
  const list = (t) => K.bomSum(Object.entries(t).flatMap(([k, n]) => Array.from({ length: n }, () => K.bom(K.KIT, k, { panels: K.slots(K.KIT, k, 1134) }))));
  const h = list({ '2x5': 8, '2x4': 8, '2x3': 20 });
  assert.deepEqual(h.columns, { 1800: 88, 2400: 88 });
  assert.deepEqual(h.purlins, { 2470: 64, 3050: 64, 3630: 80 });
  assert.deepEqual(h.rear, { 2440: 20, 2500: 16, 2575: 16 });
  assert.equal(h.rafters, 88); assert.equal(h.side, 88);
  assert.equal(h.m10, 1336); assert.equal(h.m8, 1312);     // ordered 1400 and 1350
  const z = list({ '2x5': 10, '2x3': 20 });
  assert.deepEqual(z.columns, { 1800: 70, 2400: 70 });
  assert.deepEqual(z.purlins, { 3050: 80, 3630: 80 });
  assert.deepEqual(z.rear, { 2440: 20, 2500: 20 });
  assert.equal(z.m10, 1060); assert.equal(z.m8, 1040);
  assert.deepEqual(K.mixes(K.KIT, 'hdg', 1134, 14)[0].sizes, ['2x4', '2x3']);
  // 6.6.2: the ZAM kit has the 4 kW set as the hot dip kit has (before: 8 panels went on the 5 kW set)
  assert.deepEqual(K.mixes(K.KIT, 'zam', 1134, 8)[0].sizes, ['2x4']);
});

/* a house l x w with one parapet height, the panel ASK draws, one 2x3 with its middle at (cx, cy) */
function kitSite(l, w, parH, at, edit) {
  const plan = PL.newPlan(SK, { l, w, floors: 1, faces: 180 });
  plan.inside = false;   // typed to the outside of the parapet, as before 6.14
  Object.assign(plan.solar, B, { watt: 620 });
  const house = plan.blocks[0];
  if (parH) house.par = { h: parH, t: 130 };
  if (edit) edit(plan, house);
  const t = SO.makeTable(plan, house.id, at, 0, null, null, '2x3');
  plan.tables.push(t);
  const res = R.evaluate(plan, SK);
  return { plan, res, g: res.tables[0], house };
}
const KG = K.geom(K.KIT, '2x3', B, { h: 300 });
const cyFor = (frontColY) => frontColY - KG.vF;      // the table's middle for a front column at y

test('a kit table by a low wall: its glass passes over it, and that is told', () => {
  // front blocks against a 700 wall: the column 280 from the outside of the wall
  const { g } = kitSite(8000, 12000, 700, [4000, cyFor(280)]);
  assert.ok(g.fit.ok, g.fit.why);
  assert.equal(g.kind, 'prefab'); assert.equal(g.count, 6); assert.equal(g.legs.length, 4);
  near(g.fit.out[0].mm, 710, 3, 'outside the house');
  assert.equal(g.fit.out[0].i, 0);
  near(g.fit.walls[0].above, 982, 5, 'above the wall');   // the rafter is what is lowest over the wall (6.4: on the roof, no block under it)
  assert.match(SO.fitText(g), /^Fits\. Panels overhang the front wall by 7\d\d mm, clearance 9\d\d mm/);
  // standing back so the glass ends inside the wall: nothing to tell
  const b = kitSite(8000, 12000, 700, [4000, cyFor(1300)]).g;
  assert.ok(b.fit.ok); assert.equal(b.fit.out.length, 0); assert.equal(b.fit.walls.length, 0);
});

test('a kit table by a high wall must stand back', () => {
  let g = kitSite(8000, 12000, 2200, [4000, cyFor(280)]).g;
  assert.ok(!g.fit.ok); assert.match(g.fit.why, /^The front wall is too high to pass over/);
  g = kitSite(8000, 12000, 2200, [4000, cyFor(130 + 990 + 100)]).g;        // glass 100 from the wall
  assert.ok(!g.fit.ok); assert.match(g.fit.why, /Too close to the front wall/);
  g = kitSite(8000, 12000, 2200, [4000, cyFor(130 + 990 + 320)]).g;
  assert.ok(g.fit.ok, g.fit.why);
});

test('each wall its own parapet: the front low, the others high', () => {
  const { g, res, house } = kitSite(8000, 12000, 2200, [4000, cyFor(280)], (plan, h) => { h.par.hs = [700, null, null, null]; });
  const w = res.W.by.get(house.id);
  assert.deepEqual(w.par.edges.map((e) => e.h), [700, 2200, 2200, 2200]);
  assert.ok(g.fit.ok, g.fit.why);
  // no parapet on the front wall: the roof runs to the edge there
  const w2 = kitSite(8000, 12000, 900, [4000, 6000], (plan, h) => { h.par.hs = [0, null, null, null]; }).res.W.by.get(house.id) || null;
  const s2 = kitSite(8000, 12000, 900, [4000, 6000], (plan, h) => { h.par.hs = [0, null, null, null]; });
  const inner = s2.res.W.by.get(s2.house.id).inner;
  near(Math.min(...inner.map((q) => q[1])), 0, 0.5); near(Math.min(...inner.map((q) => q[0])), 130, 0.5);
  // the casters carry one wall prism per wall with a parapet
  const cs = SH.casters(s2.res.W, []);
  assert.equal(cs.filter((c) => c.z1 > 3200 + 800).length, 3);
});

test('a civil block may not stand on a wall, a tank, a duct or a kept free area', () => {
  let g = kitSite(8000, 12000, 700, [4000, cyFor(240)]).g;                     // 40 on the wall
  assert.ok(!g.fit.ok); assert.match(g.fit.why, /Front block \d is 40 mm on the front wall/);
  const put = (kind, o) => kitSite(8000, 12000, 700, [4000, 6000], (plan, h) => { plan.blocks.push(PL.makeBlock(plan, kind, [4000 - 1090, 6000 + KG.vF], Object.assign({ on: h.id }, o || {}))); }).g;
  g = put('tank'); assert.ok(!g.fit.ok); assert.match(g.fit.why, /Front block 1 is on the water tank/);
  g = put('duct'); assert.ok(!g.fit.ok); assert.match(g.fit.why, /is on the duct/);
  g = put('free'); assert.ok(!g.fit.ok); assert.match(g.fit.why, /keep-out area$/);
});

test('things under a kit table need room below the steel', () => {
  const mid = (kind, o) => kitSite(8000, 12000, 700, [4000, 6000], (plan, h) => { plan.blocks.push(PL.makeBlock(plan, kind, [4000, 6000], Object.assign({ on: h.id }, o || {}))); }).g;
  let g = mid('box', { l: 600, w: 600, h: 1500 });
  assert.ok(g.fit.ok, g.fit.why); assert.equal(g.fit.over.length, 1);
  g = mid('box', { l: 600, w: 600, h: 2300 });
  assert.ok(!g.fit.ok); assert.match(g.fit.why, /box|object/i);
  // a tall thing right behind a back column, between the back columns: the rear bracing
  g = kitSite(8000, 12000, 700, [4000, 6000], (plan, h) => { plan.blocks.push(PL.makeBlock(plan, 'box', [4000, 6000 + KG.vB + 30], { on: h.id, l: 300, w: 100, h: 1900 })); }).g;
  assert.ok(!g.fit.ok); assert.match(g.fit.why, /rear bracing/);
});

test('a chajja on a side of a mumty is a slab of its own: for the fit and for the shade', () => {
  const site = kitSite(8000, 12000, 700, [4000, 5000], (plan, h) => {
    const m = PL.makeBlock(plan, 'mumty', [4000, 10500], { on: h.id, l: 3000, w: 2500, h: 2700 });
    m.ch = { out: 600, t: 100, down: 0, es: [true, false, false, false] };       // its front wall only
    plan.blocks.push(m);
  });
  const W = site.res.W;
  assert.equal(W.extra.length, 1);
  const c = W.extra[0];
  assert.equal(c.label, 'Sunshade of the staircase headroom'); near(c.z1, 3200 + 2700, 1); near(c.h, 100, 0.1);
  near(Math.min(...c.poly.map((q) => q[1])), 10500 - 1250 - 600, 1);
  assert.ok(SH.casters(W, []).some((x) => x.id === c.id));
  // every side: four slabs that meet at the corners
  site.plan.blocks[1].ch.es = null;
  assert.equal(PL.world(site.plan, SK).extra.length, 4);
  // a table whose top edge would run into the slab is stopped (a lower slab it would pass over)
  const t = site.plan.tables[0];
  t.cy = 10500 - 1250 - 600 - KG.Dv / 2 + 300;
  const g = R.evaluate(site.plan, SK).tables[0];
  assert.ok(!g.fit.ok); assert.match(g.fit.why, /sunshade of the staircase headroom/);
});

test('glass may never be over a neighbour', () => {
  const g = kitSite(8000, 12000, 700, [4000, cyFor(280)], (plan) => { const n = PL.makeBlock(plan, 'neighbour', [4000, -3000], { l: 8000, w: 6000, floors: 1 }); plan.blocks.push(n); }).g;
  assert.ok(!g.fit.ok); assert.match(g.fit.why, /^Overhangs the front neighbour/);
});

test('trees and towers: the shape decides the shadow, leaves and lattice stop a share of the sun', async () => {
  const make = (add) => {
    const plan = PL.newPlan(SK, { l: 9000, w: 12000, floors: 1, faces: 180 });
    Object.assign(plan.solar, B, { watt: 580, target: { kw: 3 } });
    plan.tables.push(SO.makeTable(plan, plan.blocks[0].id, [4500, 4000], 0, null, null, '2x3'));
    plan.la = [];   // 6.7: the lightning arrester has tests of its own
    if (add) add(plan);
    const res = R.evaluate(plan, SK);
    R.shadeOf(plan, SK, res);
    return res.shade;
  };
  const tree = (o) => (plan) => { const b = PL.makeBlock(plan, 'tree', [4500, -3500], { d: 7000, h: 12000 }); Object.assign(b, o); plan.blocks.push(b); };
  const open = make(null), dense = make(tree({})), thin = make(tree({ leaves: 'thin' })), palm = make(tree({ form: 'palm', trunk: 10000, d: 3500 }));
  assert.ok(open.score > 0.995 && open.decPanels === 0);
  assert.ok(dense.decPanels > 0 && dense.score < thin.score && thin.score < open.score, [dense.score, thin.score, open.score].join(' '));
  assert.equal(thin.decPanels, 0);                       // under half the sun stopped: not counted as in shade, but the units are less
  assert.ok(palm.score > dense.score);                   // a bare trunk with a small crown at the top
  // a crown of each form: the tall one is leaves from near the ground, the palm only at the top
  assert.ok(PL.treeOf({ form: 'tall', trunk: 500, d: 2500 }, 9000).slices[0].z0 === 500);
  assert.ok(PL.treeOf({ form: 'palm', trunk: 99999, d: 3000 }, 10000).trunk <= 9200);
  assert.ok(PL.treeOf({ form: 'wide', d: 9000 }, 10000).slices[0].r > PL.treeOf({ form: 'wide', d: 9000 }, 10000).slices[5].r);
  // a lattice tower to the south: a thin net of shadow, a single pole: a full narrow one
  const tower = (o) => (plan) => { const b = PL.makeBlock(plan, 'tower', [4500, -6000], { h: 30000 }); Object.assign(b, o); plan.blocks.push(b); };
  const lat = make(tower({})), mono = make(tower({ form: 'mono', d: 900, top: 450 }));
  assert.equal(lat.decPanels, 0); assert.ok(lat.score < open.score && lat.score > dense.score, lat.score + ' ' + open.score);
  assert.ok(mono.score < open.score);
  const tw = PL.towerOf({ d: 3000, top: 900 }, 30000);
  assert.equal(tw.form, 'lattice'); assert.ok(tw.parts[0].op === 0.6 && tw.parts[1].op === 0.25 && tw.parts[1].w === 3000);
});

test('sets joined by their purlins: frames, bracing, places, what the store gives', () => {
  const kit = K.KIT;
  // two 3 kW sets: purlins 3,630 + 3,630 lapped 150; the columns at the joint stand 725 + 725 - 150 apart
  const z = K.sizeOf(kit, '2x3+2x3');
  assert.deepEqual(z.J, [2180, 1300, 2180]); assert.equal(K.lineOf(kit, '2x3+2x3'), 7110); assert.equal(z.kw, 6);
  assert.deepEqual([K.across(kit, '2x3+2x3', 1134), K.across(kit, '2x3+2x3', 1303)], [6, 5]);
  const g = K.geom(kit, '2x3+2x3', B, { h: 300 });
  assert.deepEqual(g.us, [-2830, -650, 650, 2830]); assert.equal(g.count, 12); near(g.topEdge, KG.topEdge, 0.01);
  const m = K.members(g);
  assert.deepEqual(m.filter((x) => x.type === 'rear').map((x) => [x.bay, x.nominal]), [[0, 2440], [2, 2440]]);   // none across the joint
  assert.equal(m.filter((x) => x.type === 'column').length, 8);
  // 6.14: each purlin line is drawn as one length; its pieces are kept for the parts list
  const pl = m.filter((x) => x.type === 'purlin');
  assert.equal(pl.length, 4); assert.deepEqual(pl[0].pieces, [3630, 3630]); assert.equal(pl[0].nominal, 7110);
  // the 4 kW set has its end columns 75 from the purlin ends: two of them share the frame at the joint
  assert.deepEqual(K.sizeOf(kit, '2x4+2x4').J, [2320, 2320, 2320, 2320]);
  assert.deepEqual(K.sizeOf(kit, '2x5+2x5').J, [2250, 2250, 1300, 2250, 2250]);
  // 6.16.0 (Bharat, 22 Dec): sets with different ends too: an 8 and a 6-panel set stand 75 + 725 - 150 apart at the
  // joint, the frames 325 off the middle of the table
  const mx = K.geom(kit, '2x4+2x3', B, { h: 300 });
  assert.deepEqual(K.sizeOf(kit, '2x4+2x3').J, [2320, 2320, 650, 2180]); assert.equal(mx.line, 4790 + 3630 - 150); assert.equal(mx.count, 14);
  assert.deepEqual(mx.us, [-4060, -1740, 580, 1230, 3410]); assert.equal(mx.umid, -325); assert.equal(K.joinKey(kit, ['2x3', '2x4']), '2x3+2x4');
  // what the store gives is the two sets, with the bolts of the four purlin joints
  const b2 = K.bom(kit, '2x3+2x3', { panels: 10 }), b1 = K.bom(kit, '2x3', { panels: 0 });
  assert.equal(b2.rafters, 2 * b1.rafters); assert.deepEqual(b2.purlins, { 3630: 8 }); assert.equal(b2.m8, 10 * 4 + 4 * 4);
  // the choice for a system: the sets that add up to it first, joined before separate
  const first = (watt, kw) => K.options(kit, 'hdg', 1134, Math.ceil((kw * 1000) / watt - 1e-9), kw, 6)[0].tables;
  assert.deepEqual(first(620, 3), ['2x3']); assert.deepEqual(first(620, 5), ['2x5']);
  // 6 kW (Bharat, 6 Dec): with 600 W and up, 10 panels on one 5 kW set; below 600 W, 11 panels on two 3 kW sets joined
  assert.deepEqual(first(620, 6), ['2x5']); assert.deepEqual(first(600, 6), ['2x5']); assert.deepEqual(first(580, 6), ['2x3+2x3']);
  assert.deepEqual(K.options(kit, 'hdg', 1134, 10, 6, 6).slice(1, 3).map((o) => o.tables), [['2x3+2x3'], ['2x3', '2x3']], 'then two 6-panel sets joined, then two tables');
  assert.deepEqual(K.options(kit, 'zam', 1134, 10, 6, 6)[0].tables, ['2x5'], 'ZAM has the 5 kW set too');
  // 6.16.0: the fewest empty places: 13 panels on a 14-panel table and 17 on an 18-panel one (before, two 8-panel sets
  // with three places empty, two 10-panel sets with three)
  assert.deepEqual(first(620, 8), ['2x4+2x3']); assert.deepEqual(first(620, 10), ['2x5+2x4']);
  assert.deepEqual(K.options(kit, 'zam', 1134, 13, 8, 6)[0].tables, ['2x4+2x3']);
  // asked in panels, not kW: fewest empty places as before
  assert.deepEqual(K.options(kit, 'hdg', 1134, 10, null, 6)[0].tables, ['2x5']);
});

test('the kit placed by the app: sizes from the count, never past the house line', async () => {
  const plan = PL.newPlan(SK, { l: 9000, w: 14000, floors: 1, faces: 180 });
  Object.assign(plan.solar, B, { watt: 620, target: { panels: 14 } });
  plan.blocks[0].par = { h: 900, t: 150 };
  const out = await LY.place(plan, SK, {});
  assert.equal(out.placed, 14);
  // 6.16.0: one 14-panel table, an 8 and a 6-panel set joined (either way round)
  assert.deepEqual(plan.tables.map((t) => K.partsOf(t.size).sort().join('+')), ['2x3+2x4']);
  const res = R.evaluate(plan, SK);
  for (const g of res.ours) { assert.ok(g.fit.ok, g.fit.why); assert.equal(g.fit.out.length, 0); }
  // 600 W and up: a 3 kW system is 5 panels, on the 3 kW set with one place left empty
  const p5 = PL.newPlan(SK, { l: 9000, w: 14000, floors: 1, faces: 180 });
  Object.assign(p5.solar, B, { watt: 620, target: { kw: 3 } });
  const o5 = await LY.place(p5, SK, {});
  assert.equal(o5.placed, 5); assert.deepEqual(p5.tables.map((t) => t.size), ['2x3']); assert.equal(p5.tables[0].skip.length, 1);
  // the empty place in the middle of the front row (Bharat, 6 Dec): slot 1 is row 0 (front), column 1
  assert.deepEqual(p5.tables[0].skip, [1]);
  // more than one column of places left empty: 3 panels on the 3 kW set, and 11 on a 4 kW and a 3 kW set
  // 6.14.2: 3 panels go on the 4-panel table, offered now (Bharat, 11 Dec), with one place empty
  const p4 = PL.newPlan(SK, { l: 9000, w: 14000, floors: 1, faces: 180 });
  Object.assign(p4.solar, B, { watt: 620, target: { panels: 3 } });
  const o4 = await LY.place(p4, SK, {});
  assert.equal(o4.placed, 3); assert.deepEqual(p4.tables.map((t) => t.size), ['2x2']); assert.equal(p4.tables[0].skip.length, 1);
  const p3 = PL.newPlan(SK, { l: 9000, w: 14000, floors: 1, faces: 180 });
  Object.assign(p3.solar, B, { watt: 620, target: { panels: 3 } });
  p3.solar.sets = ['2x3'];
  const o3 = await LY.place(p3, SK, {});
  assert.equal(o3.placed, 3); assert.equal(p3.tables[0].skip.length, 3); assert.equal(new Set(p3.tables[0].skip).size, 3);
  const p11 = PL.newPlan(SK, { l: 9000, w: 14000, floors: 1, faces: 180 });
  Object.assign(p11.solar, B, { watt: 580, target: { kw: 6 } });
  p11.solar.sets = ['2x3', '2x4'];
  const o11 = await LY.place(p11, SK, {});
  assert.equal(o11.placed, 11); assert.deepEqual(p11.tables.map((t) => t.size), ['2x4', '2x3']); assert.equal(p11.tables[1].skip.length, 3);
  // 6 kW (Bharat, 6 Dec): with 600 W and up, 10 panels on one 5 kW set, no place empty
  const p6 = PL.newPlan(SK, { l: 9000, w: 14000, floors: 1, faces: 180 });
  Object.assign(p6.solar, B, { watt: 620, target: { kw: 6 } });
  const f6 = await LY.place(p6, SK, {});
  assert.equal(f6.placed, 10); assert.deepEqual(p6.tables.map((t) => [t.size, t.skip]), [['2x5', []]]);
  // below 600 W, 11 panels: two 3 kW sets joined by their purlins into one table (5 Dec), the one empty
  // place in the middle of the front row of one set
  const P580 = { L: 2278, W: 1134, T: 35 };
  const j6 = PL.newPlan(SK, { l: 9000, w: 14000, floors: 1, faces: 180 });
  Object.assign(j6.solar, P580, { watt: 580, target: { kw: 6 } });
  const o6j = await LY.place(j6, SK, {});
  assert.equal(o6j.placed, 11); assert.deepEqual(j6.tables.map((t) => t.size), ['2x3+2x3']); assert.deepEqual(j6.tables[0].skip, [1]);
  const r6 = R.evaluate(j6, SK);
  assert.ok(r6.ours[0].fit.ok, r6.ours[0].fit.why); assert.equal(r6.ours[0].legs.length, 8);
  // picked by hand they stand as two tables; on a roof too narrow for the joined table the app takes two by itself
  j6.solar.sets = ['2x3', '2x3'];
  const o6 = await LY.place(j6, SK, {});
  assert.equal(o6.placed, 11); assert.deepEqual(j6.tables.map((t) => t.size), ['2x3', '2x3']);
  const n6 = PL.newPlan(SK, { l: 6400, w: 16000, floors: 1, faces: 180 });
  Object.assign(n6.solar, P580, { watt: 580, target: { kw: 6 } });
  const s6 = await LY.place(n6, SK, {});
  assert.equal(s6.placed, 11); assert.deepEqual(n6.tables.map((t) => t.size), ['2x3', '2x3']);
  assert.equal(n6.tables.reduce((a, t) => a + t.skip.length, 0), 1);
  // the one 5 kW set fits a roof where the joined 3 kW sets do not
  const w6 = PL.newPlan(SK, { l: 6400, w: 16000, floors: 1, faces: 180 });
  Object.assign(w6.solar, B, { watt: 620, target: { kw: 6 } });
  await LY.place(w6, SK, {});
  assert.deepEqual(w6.tables.map((t) => t.size), ['2x5']);
  // 1303 wide panels: the same frames carry 2, 3 and 4 across
  const p2 = PL.newPlan(SK, { l: 9000, w: 14000, floors: 1, faces: 180 });
  Object.assign(p2.solar, { L: 2384, W: 1303, T: 35, watt: 720, target: { panels: 8 } });
  const o2 = await LY.place(p2, SK, {});
  assert.equal(o2.placed, 8); assert.deepEqual(p2.tables.map((t) => t.size), ['2x5']);
});

test('empty places: the middle of each set by default, the front row or the end as Settings say', async () => {
  const one = (o) => { const p = PL.newPlan(SK, { l: 9000, w: 14000, floors: 1, faces: 180 }); Object.assign(p.solar, B, { watt: 620 }, o); return p; };
  // the front row, and the old way (whole columns from the end with less sun)
  const f5 = one({ target: { kw: 3 } });
  await LY.place(f5, Object.assign({}, SK, { emptyAt: 'front' }), {});
  assert.deepEqual(f5.tables[0].skip, [1]);
  const e5 = one({ target: { kw: 3 } });
  await LY.place(e5, Object.assign({}, SK, { emptyAt: 'end' }), {});
  assert.equal(e5.tables[0].skip.length, 1);
  assert.ok([0, 2, 3, 5].includes(e5.tables[0].skip[0]), 'at an end: ' + e5.tables[0].skip);
  // two empty places on one set: the whole middle column; on a 4 kW set the two middle places of the back row
  const g3 = { rows: 2, cols: 3, kg: null }, g4 = { rows: 2, cols: 4, kg: null };
  const flat = () => 0;
  assert.deepEqual(LY.emptyPlaces(g3, 1, flat, flat), [1], 'the front row when nothing is said');
  assert.deepEqual(LY.emptyPlaces(g3, 2, flat, flat, 'back'), [1, 4]);
  assert.deepEqual(LY.emptyPlaces(g4, 2, flat, flat, 'back'), [5, 6]);
  assert.deepEqual(LY.emptyPlaces(g4, 1, (i) => (i === 6 ? -1 : 0), flat, 'back'), [6], 'of the two middle places, the one with less sun');
  // a place in shade on 21 December stays empty before the middle one
  assert.deepEqual(LY.emptyPlaces(g3, 1, flat, (i) => (i === 3 ? 1 : 0), 'back'), [3]);
  // joined sets: one place each; wide panels over the joint make the table one set
  const kit = K.KIT, P = { L: 2278, W: 1134, T: 35 };
  const kj = K.geom(kit, '2x3+2x3', P, { h: 300 });
  const gj = { rows: 2, cols: kj.cols, kg: kj, pw: 1134, gapU: kit.panelGapX, Wu: kj.cols * 1134 + (kj.cols - 1) * kit.panelGapX };
  assert.deepEqual(LY.setsOf(gj), [[0, 1, 2], [3, 4, 5]]);
  assert.deepEqual(LY.emptyPlaces(gj, 2, flat, flat, 'back'), [7, 10]);
  const kw = K.geom(kit, '2x3+2x3', { L: 2384, W: 1303, T: 35 }, { h: 300 });
  const gw = { rows: 2, cols: kw.cols, kg: kw, pw: 1303, gapU: kit.panelGapX, Wu: kw.cols * 1303 + (kw.cols - 1) * kit.panelGapX };
  assert.deepEqual(LY.setsOf(gw), [[0, 1, 2, 3, 4]]);
  assert.deepEqual(LY.emptyPlaces(gw, 1, flat, flat, 'back'), [7]);
  // 4 kW sets share a frame at the joint: split there
  const k4 = K.geom(kit, '2x4+2x4', P, { h: 300 });
  const g44 = { rows: 2, cols: k4.cols, kg: k4, pw: 1134, gapU: kit.panelGapX, Wu: k4.cols * 1134 + (k4.cols - 1) * kit.panelGapX };
  assert.equal(LY.setsOf(g44).length, 2);
});

test('the coordinator\'s paper roof: one small pocket for a 2x3 facing south, none for the bigger tables', () => {
  // the paper has south up: the far end of the plan (y = 12810) is the south, so the front wall at y = 0 faces north
  const plan = PL.newPlan(SK, { l: 4380, w: 12810, floors: 1, faces: 0 });
  plan.inside = false;   // read as before 6.14, to the outside of the parapet (the 6.14 test reads it inside)
  Object.assign(plan.solar, B, { watt: 620 });
  const h = plan.blocks[0];
  h.par = { h: 700, t: 130 };
  const add = (kind, x0, x1, y0, y1, hh) => plan.blocks.push(PL.makeBlock(plan, kind, [(x0 + x1) / 2, (y0 + y1) / 2], { on: h.id, l: x1 - x0, w: y1 - y0, h: hh }));
  add('mumty', 2670, 4380, 6320, 12810, 2300); add('mumty', 3130, 4380, 4950, 6320, 2280);
  add('box', 0, 1200, 2320, 4040, 550); add('ac', 0, 900, 1920, 2320, 550); add('ac', 0, 1100, 12310, 12810, 600);
  const W = PL.world(plan, SK), south = G.norm360(W.faces - 180);
  const r3 = LY.fitsHere(plan, SK, W, W.house, '2x3', south, []);
  assert.ok(r3.ok && !r3.out, JSON.stringify(r3));
  assert.ok(r3.playU <= 300 && r3.playV <= 500, 'a tight place: ' + r3.playU + ' x ' + r3.playV);
  // the place it gives does fit
  plan.tables.push(SO.makeTable(plan, h.id, r3.at, south, null, null, '2x3'));
  assert.ok(R.evaluate(plan, SK).tables[0].fit.ok);
  for (const size of ['2x4', '2x5']) {
    const r = LY.fitsHere(plan, SK, W, W.house, size, south, []);
    assert.ok(!r.ok); assert.match(r.why, /civil blocks need 4,[89]\d0 across, roof has 4,120/);
  }
  // facing east the steel meets the lower mumty (6.4: the civil block raises nothing); on columns 300
  // longer it passes over it, with glass outside the house, and that is said
  const e = LY.fitsHere(plan, SK, W, W.house, '2x3', G.norm360(W.faces - 90), []);
  assert.ok(!e.ok); assert.match(e.why, /staircase headroom 2 obstructs the structure: 2,280 mm high/);
  plan.solar.structure.extra = 300;
  const e2 = LY.fitsHere(plan, SK, PL.world(plan, SK), W.house, '2x3', G.norm360(W.faces - 90), []);
  assert.ok(e2.ok && e2.out > 0, JSON.stringify(e2));
});

test('Draw: square walls close by themselves, and a slip is named', () => {
  let s = SF.walk([{ dir: 'r', L: 4380 }, { dir: 'u', L: 12810 }, { dir: 'l', L: 4380 }]);
  assert.ok(s.ok); assert.deepEqual(s.pts, [[0, 0], [4380, 0], [4380, 12810], [0, 12810]]);
  assert.equal(s.walls[3].L, 12810); assert.equal(s.walls[3].typed, false); assert.equal(s.diag, 13538);
  s = SF.walk([{ dir: 'r', L: 4380 }, { dir: 'u', L: 12810 }, { dir: 'l', L: 4830 }]);
  assert.ok(!s.ok); assert.match(s.issues[0], /Walls 1 and 3 differ by 450 mm/);
  // an L shape: five walls drawn, the sixth worked out
  s = SF.walk([{ dir: 'r', L: 8000 }, { dir: 'u', L: 5000 }, { dir: 'l', L: 3500 }, { dir: 'u', L: 4000 }, { dir: 'l', L: 4500 }]);
  assert.ok(s.ok); assert.equal(s.walls[5].L, 9000);
});

test('Draw: slanted walls from tape lengths and a diagonal, no angle asked', () => {
  // a trapezium: three square walls, the app works out the slanted one
  let s = SF.walk([{ dir: 'r', L: 6000 }, { dir: 'u', L: 4000 }, { dir: 'l', L: 5000 }]);
  assert.ok(!s.ok && s.slip);                       // asked first: a slip, or does the last wall slant?
  s = SF.walk([{ dir: 'r', L: 6000 }, { dir: 'u', L: 4000 }, { dir: 'l', L: 5000 }], null, { slant: true });
  assert.ok(s.ok); assert.equal(s.walls[3].L, 4123); assert.equal(s.walls[3].slant, true);
  // any four sided roof: two walls tapped roughly with their lengths; then the last wall and a diagonal typed
  const walls = [{ dir: 'r', L: 5206 }, { to: [6300, 3500], L: 3954 }, { to: [-100, 4900], L: 6343 }];
  s = SF.walk(walls);
  assert.equal(s.exact, false); assert.deepEqual(s.need, { wall: 3 });
  s = SF.walk(walls, { len: [{ a: 3, b: 0, L: 4612 }] });
  assert.equal(s.exact, false); assert.deepEqual(s.need, { a: 0, b: 2 });
  s = SF.walk(walls, { len: [{ a: 3, b: 0, L: 4612 }, { a: 0, b: 2, L: 7082, diag: true }] });
  assert.ok(s.ok, s.issues.join(' ')); assert.equal(s.exact, true);
  const truth = [[0, 0], [5200, 0], [5900, 3900], [-400, 4600]];           // the readings were up to 10 mm off
  s.pts.forEach((p, i) => assert.ok(Math.hypot(p[0] - truth[i][0], p[1] - truth[i][1]) < 25, 'corner ' + (i + 1) + ' ' + p));
  // numbers that cannot all be right are named
  s = SF.walk(walls, { len: [{ a: 3, b: 0, L: 4612 }, { a: 0, b: 2, L: 7082, diag: true }, { a: 1, b: 3, L: 9000, diag: true }] });
  assert.ok(!s.ok); assert.match(s.issues.join(' '), /inconsistent with the other measurements/);
});

/* ---------- 6.10: Draw closes on corner 1; the door of the mumty ---------- */
test('6.10, Draw: walls back at corner 1 close there, a tap on corner 1 is no wall, a gap is named', () => {
  // four walls round, back at corner 1 (Bharat: "it makes 5th wall it's not joining"): four walls, not a fifth of 0 mm
  let s = SF.walk([{ dir: 'r', L: 6000 }, { dir: 'u', L: 9000 }, { dir: 'l', L: 6000 }, { dir: 'd', L: 9000 }]);
  assert.ok(s.ok && s.back); assert.equal(s.walls.length, 4); assert.deepEqual(s.pts, [[0, 0], [6000, 0], [6000, 9000], [0, 9000]]);
  assert.ok(s.walls.every((w) => w.typed));
  // the same, then a tap on corner 1 (a slanted wall with no length, a little off): still four
  s = SF.walk([{ dir: 'r', L: 6000 }, { dir: 'u', L: 9000 }, { dir: 'l', L: 6000 }, { dir: 'd', L: 9000 }, { to: [80, -60] }]);
  assert.ok(s.ok); assert.equal(s.walls.length, 4);
  // three walls and a tap on corner 1: the fourth worked out, as Close does
  s = SF.walk([{ dir: 'r', L: 6000 }, { dir: 'u', L: 9000 }, { dir: 'l', L: 6000 }, { to: [150, 120] }]);
  assert.ok(s.ok && s.exact && !s.back); assert.equal(s.walls.length, 4); assert.equal(s.walls[3].L, 9000); assert.equal(s.walls[3].typed, false);
  // 20 mm off is closed; the last wall stays square
  s = SF.walk([{ dir: 'r', L: 6000 }, { dir: 'u', L: 9000 }, { dir: 'l', L: 6020 }, { dir: 'd', L: 9000 }]);
  assert.ok(s.ok); assert.equal(s.walls.length, 4); assert.deepEqual(s.pts[3], [0, 9000]);
  // 100 mm off is not a wall of 100: the sides that differ are named
  s = SF.walk([{ dir: 'r', L: 6000 }, { dir: 'u', L: 9000 }, { dir: 'l', L: 6100 }, { dir: 'd', L: 9000 }]);
  assert.ok(!s.ok); assert.match(s.issues[0], /^Walls 1 and 3 differ by 100 mm, so the outline does not close at corner 1/);
  s = SF.walk([{ dir: 'r', L: 6000 }, { dir: 'u', L: 9000 }, { dir: 'l', L: 6000 }, { dir: 'd', L: 8900 }]);
  assert.ok(!s.ok); assert.match(s.issues[0], /^Walls 2 and 4 differ by 100 mm/);
  // a slanted last wall tapped on corner 1 with its length typed: it is the closing wall, as measured
  s = SF.walk([{ dir: 'r', L: 5206 }, { to: [6300, 3500], L: 3954 }, { to: [-100, 4900], L: 6343 }, { to: [0, 0], L: 4612 }], { len: [{ a: 0, b: 2, L: 7082, diag: true }] });
  assert.ok(s.ok && s.exact && s.back); assert.equal(s.walls.length, 4); assert.equal(s.walls[3].L, 4612); assert.equal(s.walls[3].typed, true);
  // a rectangle drawn before 6.10 with Close after three walls is as it was
  s = SF.walk([{ dir: 'r', L: 4380 }, { dir: 'u', L: 12810 }, { dir: 'l', L: 4380 }]);
  assert.ok(s.ok && !s.back); assert.deepEqual(s.pts, [[0, 0], [4380, 0], [4380, 12810], [0, 12810]]);
});

test('6.10: the door of the mumty, where it is set, and what stands where it opens', async () => {
  const plan = PL.samplePlan(SK);
  await LY.place(plan, SK);
  let res = R.evaluate(plan, SK);
  const m = res.W.list.find((w) => w.kind === 'mumty' && w.own), b = plan.blocks.find((x) => x.id === m.id);
  const doorIssues = () => res.issues.filter((i) => i.ref && i.ref.door);
  // none set: as before 6.10, the longest wall looking onto the roof, in its middle, 900 wide, opening out
  let D = PL.doorOf(m, res.W);
  assert.equal(D.wall, 0); assert.equal(D.w, 900); assert.equal(D.at, (G.edge(m.poly, 0).len - 900) / 2); assert.equal(D.h, 2100);
  assert.ok(D.out && D.swing && !D.set);
  assert.deepEqual(D.H.map(Math.round), [Math.round(m.poly[0][0] + D.at), Math.round(m.poly[0][1])]);
  assert.equal(doorIssues().length, 0);
  // the hinges on the right: the hinge at the other side of the opening
  b.door = { wall: 0, hinge: 'r' };
  res = R.evaluate(plan, SK);
  D = PL.doorOf(res.W.by.get(m.id), res.W);
  assert.equal(Math.round(D.H[0]), Math.round(m.poly[0][0] + D.at + D.w)); assert.ok(D.set);
  // on the wall against the parapet: the parapet stops it; opening in, nothing to check on the roof
  b.door = { wall: 2 };
  res = R.evaluate(plan, SK);
  assert.equal(doorIssues().length, 1);
  assert.match(doorIssues()[0].text, /^Door of the staircase headroom cannot open fully: the parapet of the rear wall of the house obstructs it\. Move the door or the object\.$/);
  b.door = { wall: 2, out: false };
  res = R.evaluate(plan, SK);
  assert.equal(doorIssues().length, 0); assert.equal(PL.doorOf(res.W.by.get(m.id), res.W).swing, null);
  // back on wall 1: Table 1 turned round with its low edge over the swing; a column in the swing; a tank; an LA's pillar
  b.door = { wall: 0 };
  const t = plan.tables.find((x) => x.ours !== false);
  Object.assign(t, { cx: 2400, cy: 6200, az: 180 });
  res = R.evaluate(plan, SK);
  assert.match(doorIssues()[0].text, /Table 1 is 1,615 mm above the roof in its swing area, the door 2,100 mm high/);
  Object.assign(t, { cx: 2400, cy: 6800, az: 0 });
  res = R.evaluate(plan, SK);
  assert.match(doorIssues()[0].text, /column R1 of Table 1 is in its swing area/);
  Object.assign(t, { cx: 4790, cy: 2445, az: 0 });
  const house = plan.blocks.find((x) => x.kind === 'house').id;
  plan.blocks.push({ id: 'bt', kind: 'tank', on: house, cx: 1700, cy: 8500, d: 700, h: 900, litres: 500, m: {}, lift: 0 });
  res = R.evaluate(plan, SK);
  // (7.0.0: nobody said where in that wall it is: it stands beside the tank; its place typed, the tank is in its way)
  assert.equal(doorIssues().length, 0); assert.equal(PL.doorOf(res.W.by.get(m.id), res.W).wall, 0);
  b.door = { wall: 0, at: D.at };
  res = R.evaluate(plan, SK);
  assert.match(doorIssues()[0].text, /the water tank 500\s?L is in its swing area/);
  plan.blocks.pop();
  plan.la = [{ id: 'la1', on: 'pillar', at: [1500, 8400], s: house, h: 1000 }];
  res = R.evaluate(plan, SK);
  assert.match(doorIssues()[0].text, /the lightning arrester pillar is in its swing area/);
  plan.la = [];
  res = R.evaluate(plan, SK);
  assert.equal(doorIssues().length, 0);
});

/* ---------- 6.3: a balcony on a wall, the legs of a hoarding ---------- */
test('a balcony hangs on the outside of a wall: its floor counted from the foot of the house, moved along the walls', () => {
  const plan = PL.newPlan(SK, { l: 8000, w: 12000, floors: 2 });
  const house = plan.blocks[0];
  const W0 = PL.world(plan, SK), hp = W0.house.poly;
  const b = PL.makeBlock(plan, 'balcony', [0, 0], { on: house.id });
  b.att = 1; b.lift = 3200 - 150; b.par = { h: 1000, t: 115, hs: [0, null, null, null] };
  b.pts = PL.wallPts(hp, 0, 4000, 3000, 1200);
  plan.blocks.push(b);
  const W = PL.world(plan, SK), w = W.by.get(b.id);
  near(w.base, 0, 0.1); near(w.z0, 3050, 0.1); near(w.z1, 3200, 0.1);      // the first floor of a G+1 house, not on its roof
  assert.equal(w.parent, house.id);
  // outside wall 1, 1,200 out, centred on it, and its railing on the three open sides only
  const wo = PL.wallOf(hp, b.pts);
  assert.equal(wo.i, 0); near(wo.s, 4000, 1); near(wo.L, 3000, 1); near(wo.P, 1200, 1);
  assert.ok(!G.inPoly(hp, w.c[0], w.c[1]));
  assert.deepEqual(w.par.edges.map((e) => e.h), [0, 1000, 1000, 1000]);
  // not a fault: it is meant to stand outside the house
  const res = R.evaluate(plan, SK);
  assert.ok(!res.issues.some((x) => /balcony goes over the edge/i.test(x.text)), res.issues.map((x) => x.text).join(' | '));
  // round the corner: the nearest wall to a point beside wall 2 is wall 2, and the balcony turns with it
  const at = PL.onWall(hp, [8800, 6000]);
  assert.equal(at.i, 1); near(at.s, 6000, 1);
  const pts2 = PL.wallPts(hp, at.i, at.s, 3000, 1200), wo2 = PL.wallOf(hp, pts2);
  assert.equal(wo2.i, 1); near(wo2.L, 3000, 1); near(wo2.P, 1200, 1);
  assert.ok(pts2.every((q) => q[0] >= 8000 - 1), 'outside wall 2');
  // it moves with the house, and goes with it
  assert.ok(PL.descendants(plan, house.id).includes(b.id));
});

test('a hoarding stands on steel legs: drawn and counted for the shade', () => {
  const plan = PL.newPlan(SK, { l: 8000, w: 12000, floors: 1 });
  const ho = PL.makeBlock(plan, 'hoarding', [4000, -6000]);
  plan.blocks.push(ho);
  let W = PL.world(plan, SK), w = W.by.get(ho.id);
  near(w.z0, 3000, 0.1); near(w.z1, 6000, 0.1);
  let legs = PL.legsOf(w);
  assert.equal(legs.length, 2);
  for (const L of legs) { near(L.z0, 0, 0.1); near(L.z1, 3000, 0.1); }
  const cs = SH.casters(W, []).filter((c) => c.id === ho.id);
  assert.equal(cs.length, 3, 'the board and its two legs');
  // a longer board stands on more legs; the number can be set
  ho.pts = G.round(G.rect(4000, -6000, 10000, 200, 0));
  assert.equal(PL.legsOf(PL.world(plan, SK).by.get(ho.id)).length, 3);
  ho.legs = 4;
  assert.equal(PL.legsOf(PL.world(plan, SK).by.get(ho.id)).length, 4);
  // with no height to the board there are no legs
  ho.lift = 0;
  assert.equal(PL.legsOf(PL.world(plan, SK).by.get(ho.id)).length, 0);
});

test('column distances on an L-shaped roof: from walls the whole table faces, never a minus', () => {
  // an L: 9 m along the front, 11 m on the left, the inner corner at 5 m by 6 m
  const L = G.ccw([[0, 0], [9000, 0], [9000, 6000], [5000, 6000], [5000, 11000], [0, 11000]]);
  const table = [[1300, 1000], [6100, 1000], [6100, 4800], [1300, 4800]];
  const ds = PL.distsFrom(table, L, true);
  assert.equal(ds.length, 2);
  for (const d of ds) { assert.ok(d.d >= 0, 'no minus: wall ' + (d.i + 1) + ' ' + d.d); assert.ok(d.full, 'the whole table faces wall ' + (d.i + 1)); }
  // the inner corner walls (x = 5000 up from y 6000, and y = 6000 from x 5000) are not taken
  const inner = ds.filter((d) => { const e = d.e; return (Math.abs(e.a[0] - 5000) < 1 && Math.abs(e.b[0] - 5000) < 1) || (Math.abs(e.a[1] - 6000) < 1 && Math.abs(e.b[1] - 6000) < 1); });
  assert.equal(inner.length, 0);
  // a block over the parapet line (flush with the outer wall) keeps that wall, as 0 in the PDF
  const inset = G.inset(G.ccw([[0, 0], [8000, 0], [8000, 12000], [0, 12000]]), 150);
  const mumty = [[0, 9000], [3000, 9000], [3000, 12000], [0, 12000]];
  const dm = PL.distsFrom(mumty, inset, true);
  assert.equal(dm.length, 2);
  for (const d of dm) assert.ok(d.d <= 0 && d.d > -400, 'flush with the outer wall: ' + d.d);
});

test('6.3.2 units as SolarSquare: 1,310 a kW for UP, spread by their month table, then tilt, facing and shade', () => {
  assert.equal(PL.SETTINGS.unitsPerKwp, 1310);
  near(R.GEN_SHARE.reduce((a, v) => a + v, 0), 1, 1e-9, 'the month shares make a year');
  // a plain roof, nothing round it: about 1,310 units per kW, March to May the best, December and January the lowest
  const { plan, res } = kitSite(8000, 12000, 0, [4000, cyFor(2000)]);
  R.shadeOf(plan, SK, res);
  near(res.unitsMonth.reduce((a, v) => a + v, 0), res.units, 1e-6, 'the months add up to the year');
  const perKw = res.units / res.kwp;
  assert.ok(perKw > 1250 && perKw < 1330, 'units per kW ' + perKw);
  const bm = R.bestMonths(res.unitsMonth);
  assert.ok(bm.best.includes('May') || bm.best.includes('April'), JSON.stringify(bm));
  assert.ok(bm.low.includes('January'), JSON.stringify(bm));
  assert.ok(res.unitsDay[0] < res.unitsDay[1]);
  // the sample site's tall neighbours take a share, month by month
  const p = PL.samplePlan(SK);
  const r2 = R.evaluate(p, SK);
  const SKx = PL.mergeDeep(SK, {});
  return LY.place(p, SKx).then(() => {
    const r3 = R.evaluate(p, SKx);
    R.shadeOf(p, SKx, r3);
    assert.ok(r3.units < r3.kwp * 1310, 'shade takes a share: ' + r3.units);
    assert.ok(r3.units > r3.kwp * 1000, 'not too much: ' + r3.units);
    assert.ok(r2);
  });
});

test('6.3.2 the floor height is the plan\'s own; a building may have its own; App settings give it to new plans', () => {
  const p = PL.newPlan(SK, { l: 8000, w: 12000, floors: 2 });
  assert.equal(p.floorH, SK.floorH, 'a new plan takes App settings');
  let W = PL.world(p, SK);
  assert.equal(W.house.h, 2 * SK.floorH);
  // App settings changed later: the plan keeps its own
  const S2 = PL.mergeDeep(SK, { floorH: 3600 });
  W = PL.world(p, S2);
  assert.equal(W.house.h, 2 * SK.floorH, 'the plan keeps its floor height');
  // the plan's floor height changed: every building of it, a building with its own keeps that
  p.floorH = 3000;
  const n = PL.makeBlock(p, 'neighbour', [-6000, 6000], { l: 9000, w: 12000, floors: 3 }); p.blocks.push(n);
  W = PL.world(p, SK);
  assert.equal(W.house.h, 6000);
  assert.equal(W.by.get(n.id).h, 9000);
  n.floorH = 3500;
  W = PL.world(p, SK);
  assert.equal(W.by.get(n.id).h, 10500, 'a building with its own floor height');
  // a plan made before 6.3.2 (no floor height of its own) follows App settings, as before
  delete p.floorH;
  assert.equal(PL.world(p, S2).house.h, 7200);
});

test('6.3.2 existing panels on our roof take their space: our table may not go over them', () => {
  const { plan, house } = kitSite(9000, 14000, 0, [4500, cyFor(6000)]);
  const t = { id: PL.newId(plan, 't'), ours: false, on: house.id, cx: 4500, cy: 6200, az: 0, rows: 2, cols: 3, portrait: true, skip: [], front: 900, back: 1500, kind: 'raised' };
  plan.tables.push(t);
  let res = R.evaluate(plan, SK);
  const g = res.tables.find((x) => x.ours);
  assert.ok(!g.fit.ok, 'over the existing panels');
  assert.match(g.fit.why, /Over the existing panels/);
  // moved well clear of them: fits
  t.cy = 12500;
  res = R.evaluate(plan, SK);
  assert.ok(res.tables.find((x) => x.ours).fit.ok, res.tables.find((x) => x.ours).fit.why);
  assert.equal(res.tables.find((x) => !x.ours).name, 'Existing panels 1');
});

test('6.5: a table\'s own column height, else the system\'s; the least that makes it fit', () => {
  const p = PL.samplePlan(SK);
  // the ids of a sample plan depend on the plans made before it in this file: found by kind
  const hid = p.blocks.find((b) => b.kind === 'house').id;
  p.tables = p.tables.filter((t) => t.ours === false);
  const az = 0;
  p.tables.push({ id: 'ta', ours: true, on: hid, cx: 2400, cy: 2300, az, size: '2x3', skip: [] }, { id: 'tb', ours: true, on: hid, cx: 4790, cy: 7300, az, size: '2x5', skip: [] });
  p.solar.structure.extra = 0;
  let res = R.evaluate(p, SK);
  const ga = res.ours.find((g) => g.id === 'ta'), gb = res.ours.find((g) => g.id === 'tb');
  assert.equal(SO.extraOf(p, ga.t), 0);
  // the 5 kW set reaches over the mumty, too low by a little: longer columns of this table only
  assert.ok(!gb.fit.ok && /Too low over the staircase headroom/.test(gb.fit.why), gb.fit.why);
  const up = SO.raiseToFit(p, gb, res.W, SK, SO.othersOf(res.tables, gb));
  assert.ok(up > 0 && up % 50 === 0 && up <= 300, String(up));
  p.tables.find((t) => t.id === 'tb').extra = up;
  res = R.evaluate(p, SK);
  const ga2 = res.ours.find((g) => g.id === 'ta'), gb2 = res.ours.find((g) => g.id === 'tb');
  assert.ok(gb2.fit.ok, gb2.fit.why);
  assert.equal(gb2.kg.colF, 1800 + up);
  assert.equal(ga2.kg.colF, 1800, 'the other table keeps the standard columns');
  // the system's adjustment reaches only the tables without their own
  p.solar.structure.extra = 150;
  res = R.evaluate(p, SK);
  assert.equal(res.ours.find((g) => g.id === 'ta').kg.colF, 1950);
  assert.equal(res.ours.find((g) => g.id === 'tb').kg.colF, 1800 + up);
  // longer columns do not help a table standing on another table
  p.solar.structure.extra = 0;
  p.tables.find((t) => t.id === 'tb').cx = 2400; p.tables.find((t) => t.id === 'tb').cy = 2300; delete p.tables.find((t) => t.id === 'tb').extra;
  res = R.evaluate(p, SK);
  const gb3 = res.ours.find((g) => g.id === 'tb');
  assert.ok(!gb3.fit.ok);
  assert.equal(SO.raiseToFit(p, gb3, res.W, SK, SO.othersOf(res.tables, gb3)), null);
});

test('6.5: two solid things never share the same space; a free place near; a thing by distance and direction', () => {
  const p = PL.samplePlan(SK);
  const id = (kind, on) => p.blocks.find((b) => b.kind === kind && (!on || b.on === on)).id;
  const hid = id('house'), mid = id('mumty', hid), tid = id('tank', mid), aid = id('ac');
  let W = PL.world(p, SK);
  const mumty = W.by.get(mid), tank = W.by.get(tid);
  assert.equal(PL.overlaps(W).length, 0, 'the sample site has no two things in the same space');
  // a tank on the roof slid into the mumty clashes with it; touching it does not
  const tk = G.circle(mumty.bb[2] + 550, mumty.c[1], 550, 24);
  assert.equal(PL.clash(W, tk, hid, [tid]), null, 'touching the mumty is allowed');
  const inside = G.circle(mumty.bb[2] + 300, mumty.c[1], 550, 24);
  assert.equal(((PL.clash(W, inside, hid, [tid]) || {}).block || {}).id, mid);
  // on a roof a thing stays inside the inside face of the parapet; a room may stand up to the outer face
  const H = W.house;
  const edge = G.rect(H.bb[0] + 100, H.c[1], 600, 600, 0);
  assert.ok(PL.clash(W, edge, hid, []).wall, 'a thing in the parapet clashes with it');
  // a free place near where it was put
  const d = PL.freeSpot(W, inside, hid, [tid]);
  assert.ok(d && !PL.clash(W, inside.map((v) => [v[0] + d[0], v[1] + d[1]]), hid, [tid]), String(d));
  assert.ok(Math.hypot(d[0], d[1]) < 1000, 'and near: ' + d);
  // a plan with an AC inside the mumty: named
  const ac = p.blocks.find((b) => b.id === aid), acw = W.by.get(aid);
  const mv = [mumty.c[0] - acw.c[0], mumty.c[1] - acw.c[1]];
  if (ac.pts) ac.pts = ac.pts.map((v) => [v[0] + mv[0], v[1] + mv[1]]); else { ac.cx += mv[0]; ac.cy += mv[1]; }
  const res = R.evaluate(p, SK);
  assert.ok(res.issues.some((i) => i.text === 'The AC unit overlaps the staircase headroom. Move it clear.'), JSON.stringify(res.issues.map((i) => i.text)));
  assert.ok(res.clash.includes(aid) && res.clash.includes(mid));
  // a thing around the house: its distance from our house and its direction, there and back. 6.6: the
  // distance is the gap from our house to its nearest side (a tree: its trunk), as a tape or a map measures it
  W = res.W;
  const tree = W.list.find((w) => w.kind === 'tree');
  const moved = (w, c) => Object.assign({}, w, { c, poly: w.poly.map((v) => [v[0] + c[0] - w.c[0], v[1] + c[1] - w.c[1]]) });
  const f = PL.fromHouse(W, tree);
  near(f.d, G.polyDist(W.house.poly, PL.bodyOf(tree)), 1, 'the gap to the trunk');
  const at = PL.atFromHouse(W, f.d, f.bearing, tree);
  assert.ok(Math.hypot(at[0] - tree.c[0], at[1] - tree.c[1]) < 5, JSON.stringify([at, tree.c]));
  const at25 = PL.atFromHouse(W, 25000, f.bearing, tree);
  near(PL.fromHouse(W, moved(tree, at25)).d, 25000, 2);
  assert.ok(Math.abs(G.norm180(PL.fromHouse(W, moved(tree, at25)).bearing - f.bearing)) < 0.1);
  // the compass: north of the house is a bearing of 0
  const north = PL.atFromHouse(W, 10000, 0, tree);
  assert.ok(Math.abs(PL.bearingOf(W, [north[0] - W.house.c[0], north[1] - W.house.c[1]])) < 0.1 || Math.abs(PL.bearingOf(W, [north[0] - W.house.c[0], north[1] - W.house.c[1]]) - 360) < 0.1);
  // any direction: a thing off a corner is measured from that corner, one in front of a wall square to it
  const bb = W.house.bb, corner = [bb[2], bb[3]], k = 6000 / Math.SQRT2;
  const diag = moved(tree, [corner[0] + k, corner[1] + k]), r = Math.hypot(PL.bodyOf(tree)[0][0] - tree.c[0], PL.bodyOf(tree)[0][1] - tree.c[1]);
  near(PL.fromHouse(W, diag).d, 6000 - r, 15, 'off a corner, from the corner (the trunk is a 12-sided outline)');
  const front = moved(tree, [(bb[0] + bb[2]) / 2, bb[1] - 5000]);
  near(PL.fromHouse(W, front).d, 5000 - r, 15, 'in front of a wall, square to it');
  for (const b of [0, 45, 100, 222, 300]) {
    const c = PL.atFromHouse(W, 7500, b, tree), q = PL.fromHouse(W, moved(tree, c));
    near(q.d, 7500, 3, 'distance at ' + b + '°');
    assert.ok(Math.abs(G.norm180(q.bearing - b)) < 0.2, 'direction ' + b + ': ' + q.bearing);
  }
  void tank;
});

test('6.6: the annual shade analysis: every day of the year, by object, and the same as 21 December', async () => {
  // the sample site: neighbours east and west shade the ends of the day all year
  const p = PL.samplePlan(SK);
  p.solar.target = { kw: 3 };
  await LY.place(p, SK, {});
  let res = R.evaluate(p, SK);
  R.shadeOf(p, SK, res);
  const y = await SH.yearShade(res.W, res.tables, SK, {});
  assert.equal(y.n, res.count);
  // 21 December is the 355th day: the year counts the panels of that day as the check of 21 December does
  assert.equal(y.dayPanels[354], res.shade.decPanels, 'the year and the 21 December check agree');
  assert.equal(y.days, 365);
  assert.ok(y.objects.length >= 2 && y.objects.every((o) => o.days > 0 && o.panels <= y.n && o.minutes <= 360 && o.from >= SK.checkFrom && o.to <= SK.checkTo && o.worst));
  for (const o of y.objects) o.name = R.shadeName(res.W, res.tables, o.id);
  assert.ok(y.objects.some((o) => /^(Right|Rear|Left) neighbour$/.test(o.name)), y.objects.map((o) => o.name).join());
  assert.equal(R.yearText(y, SK, true).head, 'Shade between 9 am and 3 pm every day of the year');
  assert.equal(y.chart.length, 12);
  assert.ok(y.chart.every((r) => r.length === 21 && r.every((v) => v === -1 || (v >= 0 && v <= 1))));
  // a house with nothing round it: no shade on any day
  const q = PL.newPlan(SK, { l: 9000, w: 12000, floors: 2, faces: 180 });
  q.solar.target = { kw: 3 };
  q.la = [];   // 6.7: no lightning arrester (its thin shadow has a test of its own)
  await LY.place(q, SK, {});
  res = R.evaluate(q, SK);
  const z = await SH.yearShade(res.W, res.tables, SK, {});
  assert.equal(z.days, 0);
  assert.ok(R.yearText(z, SK, true).ok);
  assert.equal(R.yearText(z, SK, true).head, 'No shade between 9 am and 3 pm on any day of the year');
  assert.equal(R.yearLine(z, SK).text, 'No shade on the panels, 9 am to 3 pm, all year');
  // a building across a lane to the south, 9 m above our roof: shade in winter only, the period across
  // the new year
  const H = q.blocks[0], hb = G.bbox(H.pts), lane = 4500;
  const n = PL.makeBlock(q, 'neighbour', [(hb[0] + hb[2]) / 2, -lane - 5000], { l: 10000, w: 10000 });
  n.pts = [[hb[0] - 2000, -lane - 10000], [hb[2] + 2000, -lane - 10000], [hb[2] + 2000, -lane], [hb[0] - 2000, -lane]];
  delete n.floors; n.h = res.W.house.top + 9000; n.how = 'tape';
  q.blocks.push(n);
  res = R.evaluate(q, SK);
  const s = await SH.yearShade(res.W, res.tables, SK, {});
  assert.ok(s.days > 30 && s.days < 160, String(s.days));
  assert.equal(s.periods.length, 1);
  assert.ok(s.periods[0].wrap, 'from the end of one year into the next');
  for (let d = 100; d < 250; d++) assert.equal(s.dayPanels[d], 0, 'no shade in summer: day ' + d);
  const t = R.yearText(s, SK, true);
  assert.ok(!t.ok && /^Shade between 9 am and 3 pm for about/.test(t.head) && /No shade for the rest of the year\.$/.test(t.sub), JSON.stringify(t));
  assert.ok(/^Some shade 9 am to 3 pm: (early|mid|late) [A-Z][a-z]{2} to (early|mid|late) [A-Z][a-z]{2}$/.test(R.yearLine(s, SK).text), R.yearLine(s, SK).text);
  // periods in words
  assert.deepEqual(SH.runsOf([0, 1, 2, 3, 300, 301, 304, 360, 361, 362, 363, 364]), [{ a: 360, b: 3, wrap: true }, { a: 300, b: 304 }]);
  assert.equal(R.periodText({ a: 306, b: 38, wrap: true }), '3 Nov to 8 Feb');
  assert.equal(R.periodText({ a: 306, b: 38, wrap: true }, true), 'early November to early February');
  assert.equal(R.periodText({ a: 52, b: 57 }, true), 'late February (6 days)');
  assert.equal(R.lengthText(98), 'for about 3 months a year');
  assert.equal(R.lengthText(104), 'for about 3.5 months a year');
  assert.equal(R.lengthText(20), 'for about 3 weeks a year');
  assert.equal(R.minText(80), '1 h 20 min');
  assert.equal(R.dayKey(7), '1-8');
});

test('6.6: the 2 kW set: one bay of the 4 kW set, offered only by a setting; 6.16.0: joined like the others', async () => {
  const K = RP.kit, kit = PL.clone(K.KIT);
  assert.ok(!kit.sets.hdg.sizes.includes('2x2'), 'not offered until App settings say so');
  assert.equal(K.slots(kit, '2x2', 1134), 4);
  assert.equal(K.slots(kit, '2x2', 1303), 2);
  // 6.16.0: beside an 8-panel set they share a frame: twelve panels on four frames 2,320 apart
  assert.deepEqual(K.sizeOf(kit, '2x4+2x2').J, [2320, 2320, 2320]); assert.equal(K.lineOf(kit, '2x4+2x2'), 7110);
  assert.equal(K.joinKey(kit, ['2x4', '2x2']), '2x4+2x2');
  const b = K.bom(kit, '2x2', { panels: 4 });
  assert.deepEqual(b.columns, { 1800: 2, 2400: 2 });
  assert.equal(b.rafters, 2); assert.deepEqual(b.purlins, { 2470: 4 }); assert.deepEqual(b.rear, { 2575: 1 });
  assert.equal(b.plates, 4); assert.equal(b.anchors, 16);
  const g = K.geom(kit, '2x2', { L: 2278, W: 1134, T: 35 });
  assert.equal(g.frames, 2); assert.equal(g.count, 4);
  near(g.lowEdge, 1687, 2); near(g.topEdge, 2725, 2);
  // offered: a 2 kW system stands on it; every other size keeps its sets as before
  const on = PL.clone(kit);
  on.sets.hdg.sizes = ['2x2'].concat(on.sets.hdg.sizes);
  assert.deepEqual(K.options(on, 'hdg', 1134, 4, 2)[0].tables, ['2x2']);
  for (const [n, kw] of [[6, 3], [7, 4], [9, 5], [11, 6], [10, 6], [13, 7], [14, 8], [16, 9], [18, 10], [17, 10]]) {
    const a = K.options(kit, 'hdg', 1134, n, kw)[0], c = K.options(on, 'hdg', 1134, n, kw)[0];
    assert.deepEqual(c.tables, a.tables, n + ' panels, ' + kw + ' kW');
  }
  assert.deepEqual(K.options(on, 'hdg', 1134, 5, null)[0].tables, ['2x3'], 'five panels do not fit it');
  // a plan made with it offered: 2 kW of 580 W, four panels on one 2 kW set
  // 6.13.0: offered on the set of his hot dip type in App settings, Structures
  const S2 = PL.mergeDeep(PL.SETTINGS, {});
  RP.types.byId(S2, 'ask-150-hdg').sets['2x2'].offered = true;
  const p = PL.newPlan(S2, { l: 9000, w: 12000, floors: 2, faces: 180 });
  p.solar.target = { kw: 2 };
  await LY.place(p, S2, {});
  const res = R.evaluate(p, S2);
  assert.deepEqual(res.ours.map((t) => t.size), ['2x2']);
  assert.equal(res.count, 4);
  assert.ok(res.ours[0].fit.ok);
});

test('6.6.2: the ZAM kit has the 4 kW set, in a plan made before too; no plan is changed for it', async () => {
  // Bharat, 9 Dec: "where is the 4k.w set in the table section only 3 and 5 when im doing the 4kw system
  // it's automatically fetching 5 k.w set": a 4 kW system of 580 W panels is 7 panels on the 4 kW set
  assert.deepEqual(K.KIT.sets.zam.sizes, ['2x3', '2x4', '2x5']);
  assert.deepEqual(K.options(K.KIT, 'zam', 1134, 7, 4, 6)[0].tables, ['2x4']);
  assert.deepEqual(K.options(K.KIT, 'zam', 1134, 7, 4, 6)[0].tables, K.options(K.KIT, 'hdg', 1134, 7, 4, 6)[0].tables);
  for (const kw of [3, 4, 5, 6, 8, 10]) for (const watt of [550, 580, 620]) {
    const n = Math.ceil((kw * 1000) / watt - 1e-9);
    assert.deepEqual(K.options(K.KIT, 'zam', 1134, n, kw, 6)[0].tables, K.options(K.KIT, 'hdg', 1134, n, kw, 6)[0].tables, kw + ' kW of ' + watt + ' W: the same sets in ZAM as in hot dip');
  }
  // a kit as a plan or the settings kept it before 6.6.2: the list is made whole where it is read
  const old = PL.clone(K.KIT); old.sets.zam.sizes = ['2x3', '2x5'];
  assert.deepEqual(K.setSizes(old, 'zam'), ['2x3', '2x4', '2x5']);
  assert.deepEqual(old.sets.zam.sizes, ['2x3', '2x5'], 'the kit itself is not changed');
  assert.deepEqual(K.options(old, 'zam', 1134, 7, 4, 6)[0].tables, ['2x4']);
  assert.deepEqual(K.setSizes(K.KIT, 'hdg'), ['2x3', '2x4', '2x5'], 'the 2 kW set is not offered by this');
  // the 2 kW set stays where App settings put it, and only there
  const two = PL.clone(K.KIT); two.sets.hdg.sizes = ['2x2', '2x3', '2x4', '2x5'];
  assert.deepEqual(K.setSizes(two, 'hdg'), ['2x2', '2x3', '2x4', '2x5']);
  assert.deepEqual(K.setSizes(two, 'zam'), ['2x3', '2x4', '2x5']);
  // a kit without the 4 kW set at all (its numbers removed) gets nothing it cannot draw
  const bare = PL.clone(K.KIT); delete bare.sizes['2x4']; bare.sets.zam.sizes = ['2x3', '2x5'];
  assert.deepEqual(K.setSizes(bare, 'zam'), ['2x3', '2x5']);
  // a ZAM plan made before 6.6.2, asked for 4 kW: the 4 kW set with 7 panels, one place empty
  const p = PL.newPlan(SK, { l: 9000, w: 14000, floors: 1, faces: 180 });
  Object.assign(p.solar, { L: 2278, W: 1134, T: 35, watt: 580, target: { kw: 4 } });
  // a plan made before 6.13.0 keeps the kit of that day, with the two steels in it
  p.solar.kit = PL.clone(K.KIT);
  p.solar.structure.set = 'zam'; p.solar.kit.sets.zam.sizes = ['2x3', '2x5'];
  const before = JSON.stringify(p.solar.kit);
  assert.deepEqual(SO.sizesOf(p), ['2x3', '2x4', '2x5']);
  const o = await LY.place(p, SK, {});
  assert.equal(o.placed, 7); assert.deepEqual(p.tables.map((t) => t.size), ['2x4']);
  assert.equal(p.tables[0].skip.length, 1);
  assert.equal(JSON.stringify(p.solar.kit), before, "the plan's kit is as it was saved");
});


test('6.7: the lightning arrester: on a purlin end by default, its rod and its thin shadow, on a pillar, none', async () => {
  const LA = RP.la;
  const make = (la) => {
    const plan = PL.newPlan(SK, { l: 9000, w: 12000, floors: 1, faces: 180 });
    Object.assign(plan.solar, { watt: 580, target: { kw: 3 } });
    plan.tables.push(SO.makeTable(plan, plan.blocks[0].id, [4500, 4000], 0, null, null, '2x3'));
    if (la !== undefined) plan.la = la;
    return plan;
  };
  // a plan made before 6.7 (no la at all): one LA of 1 m on the top purlin of the table, at its left end
  let plan = make(undefined), res = R.evaluate(plan, SK);
  assert.equal(res.la.length, 1);
  const L = res.la[0], g = res.ours[0];
  assert.equal(L.on, 'purlin'); assert.equal(L.h, 1000); assert.equal(L.k, 3); assert.equal(L.side, -1);
  assert.equal(L.where, 'Table 1, top purlin, west end');    // a table facing south: its left end is to the west
  assert.equal(L.tip[2] - L.foot[2], 1000);
  near(L.foot[2], L.top - K.KIT.frame.hat.h / 2 - LA.FOOT, 1, 'the rod foot 120 below the middle of the purlin');
  // 45 mm out from the end of the purlin line, along the table
  const lu = g.local(L.foot);
  near(Math.abs(lu[0]), g.kg.line / 2 + LA.CLAMP, 1);
  assert.equal(res.W.rods.length, 2);                         // the rod and its spike head
  assert.equal(R.shadeName(res.W, res.tables, 'la1'), 'Lightning arrester');
  // its shadow: a thin line that crosses a panel of the top row on afternoons all year, a small loss
  R.shadeOf(plan, SK, res);
  const y = await SH.yearShade(res.W, res.tables, SK, {});
  const o = y.objects.find((x) => x.id === 'la1');
  assert.ok(o && o.thin && o.panels >= 1 && o.panels <= 2, JSON.stringify(o));
  assert.ok(y.objects.every((x) => x.thin));
  // its line is an object of its own: not in the days, the periods, the chart or the 21 December count
  assert.equal(y.days, 0); assert.ok(y.chart.every((r) => r.every((v) => v <= 0)));
  assert.equal(res.shade.decPanels, 0); assert.ok(res.shade.decThin >= 1, JSON.stringify(res.shade.decThin));
  assert.ok(!R.issues(plan, SK, res).some((i) => /21 December/.test(i.text)), 'no check for the line alone');
  const yt = R.yearText(y, SK, true);
  assert.ok(yt.ok && yt.line); assert.match(yt.head, /^Only the thin shadow line of the lightning arrester between 9 am and 3 pm, every day$/);
  assert.match(yt.sub, /^The lightning arrester's thin shadow line crosses one panel, .* every day\. No other shading of the panels between 9 am and 3 pm/);
  assert.match(R.yearLine(y, SK).text, /^Only the lightning arrester's thin shadow line, /);
  const none = make([]), r0 = R.evaluate(none, SK);
  R.shadeOf(none, SK, r0);
  assert.equal(r0.la.length, 0); assert.equal(r0.W.rods.length, 0);
  assert.ok(res.units < r0.units && res.units > r0.units * 0.98, res.units + ' ' + r0.units);
  // a rod beside a level panel, the sun low from the west: the line takes about a quarter of the panel; far away, nothing
  const p = { o: [0, 0, 0], e1: [1134, 0, 0], e2: [0, 2278, 0], n: [0, 0, 1] };
  const s = [Math.cos(0.5), 0, Math.sin(0.5)];                // from the east (+x), 28.6 degrees up: the rod east of the panel
  const rod = (x) => ({ id: 'r', a: [x, 1100, 0], b: [x, 1100, 1000], d: 25 });
  const near1 = SH.rodBand(p, s, rod(1300));
  assert.ok(near1 && near1.cover === 1 && near1.loss > 0.2 && near1.loss <= 1 / 3, JSON.stringify(near1));
  assert.equal(SH.rodBand(p, s, rod(9000)), null, 'past 6.6 m of the ray less than half the sun is stopped');
  assert.equal(SH.rodBand(p, [-Math.cos(0.5), 0, Math.sin(0.5)], rod(1300)), null, 'the sun from the west throws it away from the panel');
  // on a pillar: by default its top level with the highest edge of the panels; the LA on top of it
  plan = make([{ id: 'la1', on: 'pillar', at: [8000, 10500], s: null, h: 2000 }]);
  res = R.evaluate(plan, SK);
  const P = res.la[0];
  assert.equal(P.on, 'pillar'); assert.equal(P.ph, Math.round(res.ours[0].back / 50) * 50);
  assert.equal(P.tip[2], P.base + P.ph + 2000);
  assert.equal(res.W.rods.length, 3);                         // the rod, its head and the pillar
  // a table gone: the LA goes to the first table, at the same purlin end
  plan = make([{ id: 'la1', on: 'purlin', t: 'gone', k: 0, side: 1, h: 3000 }]);
  res = R.evaluate(plan, SK);
  assert.ok(res.la[0].moved); assert.equal(res.la[0].k, 0); assert.equal(res.la[0].side, 1);
  assert.equal(res.la[0].where, 'Table 1, front purlin, east end');
  // every purlin end of a kit table: four lines, two ends each
  assert.equal(LA.ends(res.ours[0]).length, 8);
});

test('6.7: the inverters with their sizes; the default of each kind; the smallest model of a brand that carries the system', () => {
  const EQ = globalThis.RP.equip;
  assert.deepEqual(EQ.DEFAULT, { ongrid: 'Havells', hybrid: 'Deye' });
  assert.deepEqual(EQ.makes('ongrid'), ['Havells', 'Polycab', 'Sungrow', 'Luminous', 'Deye', 'Waaree']);
  assert.deepEqual(EQ.makes('hybrid'), ['Deye', 'V-TAC', 'Cellcronic', 'Su-Kam']);
  assert.equal(EQ.pick('ongrid', 3).id, 'havells-3');
  assert.equal(EQ.pick('ongrid', 3.2).id, 'havells-3');          // 3.2 kWp of panels on a 3 kW inverter
  assert.equal(EQ.pick('ongrid', 4.5, 'sungrow').id, 'sungrow-5');
  assert.equal(EQ.pick('ongrid', 8, 'Polycab').id, 'polycab-5');  // none bigger: the biggest of the brand
  assert.equal(EQ.pick('hybrid', 5).id, 'deye-h5');
  assert.equal(EQ.pick('ongrid', 3, 'Nobody'), null);
  assert.equal(EQ.sizeText(EQ.byId('sungrow-3')), '320 × 225 × 120 mm');
  assert.equal(EQ.sizeText(EQ.byId('havells-5')), 'Size to measure');
  for (const x of EQ.INVERTERS) assert.ok(x.src && (x.W == null || (x.W > 200 && x.H > 200 && x.D > 100)), x.id);
});

test('6.8: the Electrical layout laid by hand: parts, cables joined along the building, lengths, words', () => {
  const EL = RP.elec;
  const plan = PL.newPlan(SK, { l: 9000, w: 12000, floors: 2, faces: 180 });
  plan.inside = false;   // typed to the outside of the parapet, as before 6.14
  Object.assign(plan.solar, { watt: 580, target: { kw: 3 } });
  const H = plan.blocks[0].id;
  plan.tables.push(SO.makeTable(plan, H, [4500, 6000], 0, null, null, '2x3'));
  // off: nothing
  assert.equal(EL.resolve(plan, R.evaluate(plan, SK).W, R.evaluate(plan, SK), SK), null);
  plan.elec = EL.make();
  let res = R.evaluate(plan, SK), E = EL.resolve(plan, res.W, res, SK);
  const tid = res.ours[0].id;
  assert.deepEqual(E.cables.map((c) => c.id), ['dc:' + tid, 'ac', 'e:structure', 'e:inverter', 'la:la1']);
  assert.ok(E.cables.every((c) => c.state === 'wait'), 'nothing placed: every cable waits for its ends');
  assert.equal(E.inv.id, 'havells-3', '3.48 kWp on the 3 kW model of the default make (DC to AC up to 1.25)');
  const P = (id) => plan.elec.parts.find((x) => x.id === id);
  P('inv').at = { on: H, wall: 0, side: 'out', s: 6500, z: 4700 };
  P('meter').at = { on: H, wall: 0, side: 'out', s: 1000, z: 1500 };
  P('pit1').at = { on: 'ground', at: [2000, -1500] };
  P('pit2').at = { on: 'ground', at: [6500, -1500] };
  P('pit3').at = { on: 'ground', at: [8000, -1500] };
  res = R.evaluate(plan, SK); E = EL.resolve(plan, res.W, res, SK);
  assert.equal(E.placed, 5);
  assert.equal(E.parts[0].where, 'Wall 1 of the house, outside, G+1, 1,500 above the floor');
  assert.ok(E.cables.every((c) => c.state === 'open'), 'placed but not laid: open, no length guessed');
  plan.elec.cables = [
    { id: 'dc:' + tid, pts: [{ on: H, at: [6500, 3000] }, { on: H, wall: 0, side: 'out', s: 6500, z: 5200 }], laid: true },
    { id: 'ac', pts: [], laid: true },
    { id: 'e:inverter', pts: [], laid: true },
  ];
  res = R.evaluate(plan, SK); E = EL.resolve(plan, res.W, res, SK);
  const dc = E.cables[0], ac = E.cables[1], ei = E.cables[3];
  assert.equal(dc.state, 'laid'); assert.ok(dc.rise > 3000 && dc.rise < 5000, 'on the structure: along the top purlin, down the back column');
  // every run of a rectangular house goes along one axis
  for (const c of [dc, ac, ei]) for (const g of c.legs) {
    const d = [0, 1, 2].filter((k) => Math.abs(g.to[k] - g.from[k]) > 1).length;
    assert.ok(d <= 1, c.id + ' ' + g.kind + ' ' + JSON.stringify(g));
  }
  assert.deepEqual([...new Set(dc.legs.map((g) => g.kind))], ['roof', 'wall-in', 'over', 'wall-out']);
  assert.equal(dc.order, EL.order(dc.L, 2)); assert.equal(dc.order, 2 * Math.ceil((dc.L / 1000) * 1.1 + 2));
  assert.match(dc.way, /^On the structure of Table 1, \d+\.\d m; across the roof of the house, \d+\.\d m; over the roof edge at wall 1; down the outside of wall 1, \d+\.\d m/);
  // the AC cable on the same wall: down, then along
  assert.deepEqual(ac.legs.map((g) => g.kind), ['wall-out', 'wall-out']);
  const acdb = E.parts[0].ports.ac, mt = E.parts[1].ports.ac;
  near(ac.L, Math.abs(acdb.z - mt.z) + Math.abs(acdb.s - mt.s), 1);
  // the inverter's earthing: down the wall, across the ground to the pit
  assert.deepEqual(ei.legs.map((g) => g.kind), ['wall-out', 'ground']);
  assert.equal(E.totals.conduit.route, dc.L - dc.rise + ac.L);
  // through the wall, a typed run, and a join the app will not guess
  const J = E.J, w0 = { on: H, wall: 0, side: 'out', s: 3000, z: 4000 };
  const thru = J.join(w0, Object.assign({}, w0, { side: 'in', thru: true }));
  assert.equal(thru[0].kind, 'thru'); near(J.cable([w0, Object.assign({}, w0, { side: 'in', thru: true })]).L, EL.WALL + 2 * EL.GAP, 1);
  assert.equal(J.cable([w0, { on: H, wall: 2, side: 'in', s: 2000, z: 1500, typed: 12500 }]).L, 12500);
  assert.match(J.join({ on: H, at: [3000, 3000] }, { on: H, wall: 1, side: 'in', s: 4000, z: 4000 }).need, /Below the roof/);
  assert.match(J.join({ on: H, at: [3000, 3000] }, { on: 'ground', at: [0, -2000] }).need, /add a point on the outside of a wall/);
  // a tap on the view: on a wall, or on the roof
  const hw = EL.pointOf(res.W, { kind: 'block', id: H, p: [3000, -5, 2500], up: false }, 'out');
  assert.deepEqual([hw.wall, hw.side, hw.s, hw.z], [0, 'out', 3000, 2500]);
  const ht = EL.pointOf(res.W, { kind: 'block', id: H, p: [3000, 4000, res.W.house.top], up: true });
  assert.deepEqual(ht, { on: H, at: [3000, 4000] });
  // with a parapet: a tap on its top is the roof at its foot; a tap on its inside face is inside
  plan.blocks[0].par = { h: 900, t: 150 };
  const rp = R.evaluate(plan, SK), tp = EL.pointOf(rp.W, { kind: 'block', id: H, p: [3000, 60, rp.W.house.top + 900], up: true });
  assert.deepEqual(tp, { on: H, at: [3000, 230] }, 'the foot of the parapet of wall 1, 80 in from its inside face');
  const ip = EL.pointOf(rp.W, { kind: 'block', id: H, p: [3000, 150, rp.W.house.top + 500], up: false }, 'out');
  assert.equal(ip.side, 'in'); assert.equal(ip.wall, 0);
  delete plan.blocks[0].par;
  // no LA, no LA cable
  plan.la = [];
  res = R.evaluate(plan, SK); E = EL.resolve(plan, res.W, res, SK);
  assert.ok(!E.cables.some((c) => c.kind === 'la'));
});

test('6.9: the Electrical layout: a duct, the cable to order by App settings, the checks, what lies on a face', () => {
  const EL = RP.elec;
  const plan = PL.samplePlan(SK);
  plan.solar.target = { kw: 3 };
  const H = plan.blocks[0].id;
  plan.tables.push(SO.makeTable(plan, H, [4000, 5000], 0, null, null, '2x3'));
  plan.elec = EL.make();
  let res = R.evaluate(plan, SK);
  const duct = res.W.list.find((w) => w.kind === 'duct'), tid = res.ours[0].id, P = (id) => plan.elec.parts.find((x) => x.id === id);
  // a tap on the duct is a point on it
  assert.deepEqual(EL.pointOf(res.W, { kind: 'block', id: duct.id, p: [6800, 9600, duct.top], up: true }), { on: duct.id, at: [6800, 9600] });
  // the inverter inside on G+1; the DC cable down the duct, along the ceiling, down the inside of the wall
  P('inv').at = { on: H, wall: 1, side: 'in', s: 9000, z: 4700 };
  plan.elec.cables = [{ id: 'dc:' + tid, pts: [{ on: duct.id, at: [6800, 9600] }], laid: true }];
  res = R.evaluate(plan, SK);
  const dc = res.elec.cables[0];
  assert.equal(dc.state, 'laid');
  assert.deepEqual([...new Set(dc.legs.map((g) => g.kind))], ['roof', 'duct', 'ceil', 'wall-in']);
  const dg = dc.legs.find((g) => g.kind === 'duct');
  assert.equal(dg.from[2], res.W.house.top); assert.equal(dg.to[2], res.W.house.top - 300, 'down the duct to 300 under the ceiling of G+1');
  assert.match(dc.way, /across the roof of the house, \d+\.\d m; down the duct, 0\.3 m; along the ceiling of G\+1, \d+\.\d m; down the inside of wall 2, \d+\.\d m\.$/);
  // to a floor lower down: further down the duct
  P('inv').at = { on: H, wall: 1, side: 'in', s: 9000, z: 1500 };
  res = R.evaluate(plan, SK);
  near(res.elec.cables[0].legs.find((g) => g.kind === 'duct').len, 3500, 1, 'the roof at 6,400 to 300 under the ceiling of G at 3,200');
  // the duct never goes out, or up
  const J = res.elec.J;
  assert.match(J.join({ on: duct.id, at: [6800, 9600] }, { on: H, wall: 1, side: 'out', s: 9000, z: 1500 }).need, /inside face/);
  assert.match(J.join({ on: duct.id, at: [6800, 9600] }, { on: H, wall: 1, side: 'in', s: 9000, z: 6900 }).need, /goes down/);
  // the cable to order by the rule of App settings
  const S2 = PL.mergeDeep(SK, { cableRule: { slack: 20, ends: 1.5 } });
  const r2 = R.evaluate(plan, S2), c2 = r2.elec.cables[0];
  assert.equal(c2.order, 2 * Math.ceil((c2.L / 1000) * 1.2 + 3));
  assert.equal(r2.elec.ruleText, 'the route plus 20% and 1.5 m at each end');
  assert.equal(res.elec.ruleText, 'the route plus 10% and 1 m at each end');
  // the checks: a part on a wall a neighbour stands against; a cable across a keep free area; the inverter's sun
  P('meter').at = { on: H, wall: 3, side: 'out', s: 6000, z: 1500 };
  P('inv').at = { on: H, wall: 0, side: 'out', s: 5000, z: 1500 };
  plan.blocks.push(PL.makeBlock(plan, 'free', [5500, 7000], { on: H, l: 1500, w: 1500 }));
  plan.elec.cables = [{ id: 'dc:' + tid, pts: [{ on: H, at: [5500, 7000] }, { on: H, wall: 0, side: 'out', s: 5800, z: 2400 }], laid: true }];
  res = R.evaluate(plan, SK);
  let el = res.issues.filter((q) => q.ref && q.ref.elec);
  assert.ok(el.some((q) => q.level === 'warn' && /^The meter board is on wall 4, where the left neighbour stands against it/.test(q.text) && q.ref.part === 'meter'));
  assert.ok(el.some((q) => q.level === 'warn' && /^The DC cable \(Table 1 to the DCDB\) crosses the keep-out area/.test(q.text) && q.ref.cable === 'dc:' + tid));
  assert.ok(!el.some((q) => /direct sun/.test(q.text)), 'the sun only once the shade is counted');
  assert.ok(el.some((q) => q.level === 'note' && /not laid yet/.test(q.text)));
  R.shadeOf(plan, SK, res);
  el = res.issues.filter((q) => q.ref && q.ref.elec);
  const sun = el.find((q) => /direct sun/.test(q.text));
  assert.ok(sun && sun.level === 'warn' && /^The inverter on wall 1 gets about \d+(½)? hours? of direct sun between 11 am and 4 pm in April/.test(sun.text), sun && sun.text);
  // on the north face it is in shade in those hours
  plan.site.faces = 0;
  res = R.evaluate(plan, SK); R.shadeOf(plan, SK, res);
  assert.ok(EL.sunOn(res.elec, res.W, res.elec.parts[0], plan, SK, res).hours <= 1);
  plan.site.faces = 180;
  // what lies on one face: the inverter, the DC cable's runs, over the parapet
  res = R.evaluate(plan, SK);
  const F = EL.onFace(res.elec, res.W, res.W.house, 0, 'out');
  assert.deepEqual(F.parts.map((q) => q.P.id), ['inv']);
  assert.equal(F.parts[0].boards.length, 2);
  assert.ok(F.runs.some((r) => r.c.id === 'dc:' + tid && r.L > 2000));
  assert.ok(F.marks.some((m) => m.kind === 'over'));
  assert.equal(EL.onFace(res.elec, res.W, res.W.house, 0, 'in').parts.length, 0);
});

test('6.9: nine worked examples in three levels, every one a whole plan (6.15.0: the nine of How to use, and those of 6.9)', async () => {
  const EX = RP.examples;
  assert.deepEqual(EX.LEVELS.map((L) => L[0]), ['easy', 'medium', 'tough']);
  assert.deepEqual(EX.ids(), ['house', 'sixkw', 'free', 'lshape', 'things', 'tight', 'colony', 'most', 'big']);
  for (const id of EX.ids().concat(['simple', 'sixone', 'joined', 'shape', 'over', 'around', 'wiring'])) {
    const p = EX.build(id, SK);
    assert.equal(p.id, 'example-' + id);
    if (p.solar.mode === 'auto') assert.ok(await RP.layout.place(p, SK, {}), id + ': the layout places the panels');
    const res = R.evaluate(p, SK);
    assert.ok(res.ours.length && res.ours.every((g) => g.fit.ok), id + ': every table fits');
    assert.equal(res.count, res.want, id + ': the panels the size needs');
    assert.equal((res.clash || []).length, 0, id + ': nothing in the space of another');
  }
  // over the mumty: 750 longer is what the app offers
  const ov = EX.build('over', SK), t = ov.tables[0];
  t.extra = 0;
  let res = R.evaluate(ov, SK);
  assert.ok(!res.ours[0].fit.ok && /staircase headroom/.test(res.ours[0].fit.why));
  assert.equal(SO.raiseToFit(ov, res.ours[0], res.W, SK, SO.othersOf(res.tables, res.ours[0])), 750);
  // two roofs, one system; the arrester on its pillar
  const bg = EX.build('big', SK);
  res = R.evaluate(bg, SK);
  assert.deepEqual(res.ours.map((g) => g.size), ['2x3+2x3', '2x4']);
  assert.notEqual(res.ours[0].on, res.ours[1].on);
  assert.equal(res.kwp, 18 * 0.58);
  assert.equal(res.la[0].on, 'pillar');
  // the electrical layout: every part placed, every cable laid, the duct, through the wall, clear of the gate
  const wr = EX.build('wiring', SK);
  res = R.evaluate(wr, SK);
  const E = res.elec;
  assert.equal(E.placed, 5); assert.equal(E.laid, 5);
  assert.ok(E.cables.every((c) => c.state === 'laid' && !c.need));
  assert.ok(E.cables.find((c) => c.kind === 'dc').legs.some((g) => g.kind === 'duct'));
  assert.ok(E.cables.find((c) => c.id === 'ac').legs.some((g) => g.kind === 'thru'));
  assert.ok(!res.issues.some((q) => q.ref && q.ref.elec && q.level === 'warn'), 'no check: nothing in the way');
  assert.match(R.message(wr, SK, res), /\uD83D\uDD0C Inverter: G\+1, rear wall of the house, inside\n\uD83D\uDCCF Cable lengths: DC \d+ m, AC \d+ m, earthing \d+ m, LA \d+ m/);
});

test('6.11: the roof edge: a railing on a wall, sections taller and lower, the steel and the shade read them', () => {
  const plan = PL.newPlan(SK, { l: 8000, w: 12000, floors: 2, faces: 180 }), H = plan.blocks[0];
  plan.inside = false;   // typed to the outside of the parapet, as before 6.14
  H.par = { h: 900, t: 150, ks: [null, 'rail', null, null], secs: [{ i: 0, at: 300, len: 2300, h: 1500 }, { i: 2, at: 1000, len: 2000, h: 300 }] };
  const res = R.evaluate(plan, SK), w = res.W.house, E = w.par.edges;
  assert.equal(w.par.same, false);
  assert.ok(E[1].rail && E[1].h === 1000 && E[1].base === 150, 'wall 2: a railing 1,000 on a base wall of 150');
  assert.equal(E[0].wall, 900); assert.equal(E[0].h, 1500, 'wall 1: its highest part counts for the steel');
  assert.deepEqual(PL.parPieces(w, 0).map((q) => [q.s0, q.s1, q.h]), [[0, 300, 900], [300, 2600, 1500], [2600, 8000, 900]]);
  assert.equal(PL.parAt(w, 0, 0, 200), 900, 'beside the section: the parapet');
  assert.equal(PL.parAt(w, 0, 0, 400), 1500, 'over the section: the section');
  assert.equal(PL.parAt(w, 2, 1200, 1800), 300, 'a section lower than the parapet');
  // the shade: the railing's bars stop a share of the sun, its base wall all of it
  const cs = SH.casters(res.W, []);
  assert.ok(cs.some((c) => c.op && Math.abs(c.op - 0.22) < 1e-9), 'the bars: 22% of the sun');
  // a parapet on a mumty, two courses of brick: the civil blocks stand inside it
  const p2 = PL.newPlan(SK, { l: 9000, w: 12000, floors: 2, faces: 180 }), H2 = p2.blocks[0];
  H2.solar = false;
  const m = PL.makeBlock(p2, 'mumty', [4500, 7000], { on: H2.id, l: 3600, w: 3400 }); m.solar = true; m.h = 2700; p2.blocks.push(m); p2.la = [];
  p2.tables.push(SO.makeTable(p2, m.id, [4500, 7000], 0, null, null, '2x3')); p2.solar.mode = 'hand';
  let r2 = R.evaluate(p2, SK);
  assert.ok(r2.ours[0].fit.ok, 'no parapet: the 3 kW set fits on a mumty of 3,600 × 3,400');
  m.par = { h: 200, t: 230 };
  r2 = R.evaluate(p2, SK);
  // 6.14.1: a mumty is typed inside its parapet, like the house: the parapet stands outside what was typed
  assert.ok(r2.ours[0].fit.ok, 'typed inside its parapet, the mumty keeps its room');
  assert.deepEqual(G.bbox(r2.W.by.get(m.id).poly).map(Math.round), [4500 - 1800 - 230, 7000 - 1700 - 230, 4500 + 1800 + 230, 7000 + 1700 + 230], 'its walls stand the parapet thickness outside');
  // a plan of 6.14 not yet taken in (inside: true): its mumty is still typed to the outside of its parapet
  p2.inside = true;
  r2 = R.evaluate(p2, SK);
  assert.ok(!r2.ours[0].fit.ok, 'typed outside, a parapet of 230 takes the room of the civil blocks');
});

test('6.11: the tank: its air vent pipe, the gap to a civil block, the overhang measured from the house', async () => {
  const mk = () => {
    const plan = PL.newPlan(SK, { l: 9000, w: 12000, floors: 2, faces: 180 }), H = plan.blocks[0];
    H.solar = false;
    const m = PL.makeBlock(plan, 'mumty', [4500, 7000], { on: H.id, l: 3600, w: 3200 }); m.solar = true; m.h = 2700; plan.blocks.push(m);
    const t = PL.makeBlock(plan, 'tank', [4500 + 1150, 7000 + 950], { on: m.id }); plan.blocks.push(t);
    plan.la = [];
    return { plan, m, t };
  };
  // Auto layout keeps 20 mm (App settings) between a civil block and the tank
  const { plan, t } = mk();
  plan.solar.target = { kw: 3 };
  await RP.layout.place(plan, SK);
  let res = R.evaluate(plan, SK), g = res.ours[0];
  assert.ok(g && g.fit.ok && !g.fit.near.length, 'placed, clear of the tank');
  assert.ok(g.legs.some((l) => G.distToPoly(l.sq, res.W.by.get(t.id).c) - 550 < 60), 'and close to it: the mumty is tight');
  // by hand 10 mm nearer: it still fits, with a warning for the team (not in the customer's PDF)
  plan.tables[0].cx += 10; plan.solar.mode = 'hand';
  res = R.evaluate(plan, SK); g = res.ours[0];
  assert.ok(g.fit.ok, 'nearer than 20 mm is allowed');
  assert.equal(g.fit.near.length, 1);
  assert.ok(g.fit.near[0].d < 20);
  const warn = res.issues.find((i) => i.ref && i.ref.team);
  assert.match(warn.text, /^Civil block R\d of Table 1 is \d+ mm from the water tank; 20 mm clearance is required for casting\.$/);
  assert.equal(warn.level, 'warn');
  // the pipe: beside the tank, 100 from it, on the side nearest the edge of the roof, a rod for the shade
  t.pipe = PL.pipeSpot(res.W, res.W.by.get(t.id));
  res = R.evaluate(plan, SK);
  const P = PL.pipeOf(res.W.by.get(t.id));
  near(P.gap, 100, 0.5, 'the gap'); assert.equal(P.d, 75); assert.equal(P.z1 - P.z0, 1500);
  assert.ok(res.W.extra.some((x) => x.kind === 'pipe' && x.of === t.id));
  assert.ok(res.W.rods.some((r) => r.d === 75), 'its shade as a rod');
  // the overhang of a table on a mumty at the house's edge: from the house's own wall
  const p3 = PL.newPlan(SK, { l: 9000, w: 12000, floors: 2, faces: 180 }), H3 = p3.blocks[0];
  H3.solar = false;
  const c = [9000 - 150 - 1800, 12000 - 150 - 1600];
  const m3 = PL.makeBlock(p3, 'mumty', c, { on: H3.id, l: 3600, w: 3200 }); m3.solar = true; m3.h = 2700; p3.blocks.push(m3); p3.la = [];
  p3.tables.push(SO.makeTable(p3, m3.id, c, 0, null, null, '2x3')); p3.solar.mode = 'hand';
  const r3 = R.evaluate(p3, SK);
  assert.ok(r3.issues.some((i) => i.text === 'Table 1: panels overhang the rear wall of the house by 535 mm.'), r3.issues.map((i) => i.text).join(' / '));
});

test('6.11: a sloped shed, the shade over a duct, things that keep their distances, starting over', () => {
  const plan = PL.newPlan(SK, { l: 8000, w: 12000, floors: 2, faces: 180 }), H = plan.blocks[0];
  const sh = PL.makeBlock(plan, 'shed', [4000, 6000], { on: H.id }); plan.blocks.push(sh);
  let res = R.evaluate(plan, SK), so = PL.sheetOf(res.W.by.get(sh.id));
  assert.equal(so.slope, 10); assert.equal(so.form, 'posts');
  near(so.hi - so.lo, 3000 * Math.tan((10 * Math.PI) / 180), 1, 'the fall across 3,000');
  assert.equal(so.strips.length, 4); assert.equal(so.posts.length, 4);
  sh.form = 'wall';
  so = PL.sheetOf(R.evaluate(plan, SK).W.by.get(sh.id));
  assert.equal(so.posts.length, 2, 'fixed to a wall: posts on the open side only');
  // a duct with a tin shade on posts
  const d = PL.makeBlock(plan, 'duct', [2000, 9000], { on: H.id }); d.shade = { sheet: 'tin', h: 1000, slope: 10, low: 2, over: 150 }; plan.blocks.push(d);
  res = R.evaluate(plan, SK);
  const ds = res.W.extra.find((x) => x.of === d.id && x.kind === 'dshade');
  assert.ok(ds, 'the shade over the duct'); assert.equal(Math.round(ds.z1 - ds.base), 1000);
  // the house made 600 wider: the mumty near wall 2 and its tank move with wall 2
  const p2 = PL.newPlan(SK, { l: 8000, w: 12000, floors: 2, faces: 180 }), H2 = p2.blocks[0];
  const mm = PL.makeBlock(p2, 'mumty', [6500, 10000], { on: H2.id, l: 2000, w: 2000 }); p2.blocks.push(mm);
  const tk = PL.makeBlock(p2, 'tank', [6500, 10000], { on: mm.id }); p2.blocks.push(tk);
  const old = G.ccw(H2.pts).map((v) => v.slice());
  H2.pts = PL.edgeLenPts(H2.pts, 0, 8600);
  PL.followWalls(p2, H2.id, old);
  assert.deepEqual(G.bbox(mm.pts), [6100, 9000, 8100, 11000]);
  assert.deepEqual([tk.cx, tk.cy], [7100, 10000]);
  // start over: the roof cleared, the neighbours and the house kept
  const sp = PL.samplePlan(SK), n0 = sp.blocks.length;
  PL.clearPlan(sp, 'roof');
  assert.ok(sp.blocks.length < n0);
  assert.ok(sp.blocks.some((b) => b.kind === 'house') && sp.blocks.some((b) => b.kind === 'neighbour'));
  const ours = new Set(); for (let more = true; more;) { more = false; for (const b of sp.blocks) if (!ours.has(b.id) && (b.kind === 'house' || ours.has(b.on))) { ours.add(b.id); more = true; } }
  assert.deepEqual(sp.blocks.filter((b) => ours.has(b.id)).map((b) => b.kind), ['house'], 'on our house nothing is left');
  assert.equal(sp.tables.filter((t) => t.ours !== false).length, 0);
  PL.clearPlan(sp, 'site');
  assert.equal(sp.blocks.length, 0); assert.equal(sp.tables.length, 0);
});

test('6.13.0: the profiles: codes as the invoices write them, read back; weights; what is wrong', () => {
  const PF = RP.prof;
  // ASK's drawing and invoices, as written there
  assert.deepEqual(PF.parse('C-150x60x15x2mm'), { kind: 'lipc', d: { D: 150, B: 60, C: 15, t: 2 } });
  assert.deepEqual(PF.parse('150x60x2', 'c'), { kind: 'c', d: { D: 150, B: 60, t: 2 } });
  assert.deepEqual(PF.parse('C 160×60×2'), { kind: 'c', d: { D: 160, B: 60, t: 2 } });
  assert.deepEqual(PF.parse('70HAT-40x20x06'), { kind: 'hat', d: { H: 70, A: 40, F: 20, L: 6 } });
  assert.deepEqual(PF.parse('70HAT-40x20x06x0.6mm'), { kind: 'hat', d: { H: 70, A: 40, F: 20, L: 6, t: 0.6 } });
  assert.deepEqual(PF.parse('A-32x32x3mm'), { kind: 'angle', d: { A: 32, B: 32, t: 3 } });
  assert.deepEqual(PF.parseFlat('Flat-200x200x5mm'), { l: 200, w: 200, t: 5 });
  assert.equal(PF.parse('two by four'), null, 'a code that does not read is not guessed');
  // written back
  const hat = { H: 70, A: 40, B: 56, F: 20, L: 6, lip: 'up', t: 0.9 };
  assert.equal(PF.code('lipc', { D: 150, B: 60, C: 15, t: 2 }), 'C 150×60×15×2');
  assert.equal(PF.code('c', { D: 160, B: 60, t: 2 }), 'C 160×60×2');
  assert.equal(PF.code('hat', hat), 'Hat 70×40×20×6×0.9');
  for (const [kind, d] of [['lipc', { D: 75, B: 40, C: 15, t: 1.6 }], ['hat', hat], ['angle', { A: 32, B: 32, t: 3 }], ['rhs', { H: 60, W: 40, t: 2.6 }]]) {
    const back = PF.parse(PF.code(kind, d), kind);
    for (const L of Object.keys(back.d)) assert.equal(back.d[L], d[L], kind + ' ' + L);
  }
  // kg a metre from the centre line with round bends: a little under the square-cornered figure
  near(PF.kgm('lipc', { D: 150, B: 60, C: 15, t: 2 }), 4.48, 0.02);
  near(PF.kgm('c', { D: 160, B: 60, t: 2 }), 4.28, 0.02);
  near(PF.kgm('hat', hat), 1.59, 0.02);
  near(PF.kgm('angle', { A: 32, B: 32, t: 3 }), 1.38, 0.02);
  // the hat: the sides lean out from the top to the foot; its lips turn up from the flanges
  const r = PF.rings('hat', hat)[0], xs = r.map((q) => q[0]), ys = r.map((q) => q[1]);
  near(Math.max(...xs) - Math.min(...xs), 56 + 2 * 20, 0.01, 'across: the foot and the two flanges');
  near(Math.max(...ys), 70, 0.01); near(Math.min(...ys), 0, 0.01);
  const top = r.filter((q) => q[1] > 69.5).map((q) => q[0]);
  assert.ok(Math.max(...top) - Math.min(...top) <= 40 + 0.01, 'the top no wider than 40');
  assert.ok(PF.rings('hat', Object.assign({}, hat, { lip: 'down' }))[0].some((q) => q[1] < 0), 'lips turned down hang below the flanges');
  // what is wrong is said, by its letter
  assert.deepEqual(PF.problems('lipc', { D: 150, B: 60, C: 15, t: 2 }), []);
  assert.equal(PF.problems('lipc', { D: 150, B: 20, C: 25, t: 2 })[0].L, 'C');
  assert.equal(PF.problems('hat', Object.assign({}, hat, { B: 30 }))[0].L, 'B');
  assert.equal(PF.problems('c', { D: 160, B: 60, t: 9 })[0].L, 't');
  assert.equal(PF.problems('angle', { A: 32, t: 3 })[0].L, 'B');
});

test('6.13.0: structure types: his two filled in, the kit of the hot dip type gives the numbers of before to the mm', async () => {
  const T = RP.types, kit = T.toKit(T.ASK_HDG), zam = T.toKit(T.ASK_ZAM);
  assert.equal(T.nameOf(T.ASK_HDG), 'ASK 6 × 8 ft · HDG'); assert.equal(T.nameOf(T.ASK_ZAM), 'ASK 6 × 8 ft · ZAM');   // 6.18.0: by the height
  assert.equal(T.madeName(Object.assign(T.clone(T.ASK_HDG), { frame: Object.assign(T.clone(T.ASK_HDG.frame), { colFront: 2700, colBack: 3300 }) })), 'ASK 9 × 11 ft · HDG');
  for (const t of T.DEFAULTS) assert.ok(T.ready(t), T.nameOf(t) + ' is Ready');
  // every number of the engine as it was with the kit of 5 Dec
  for (const key of ['2x2', '2x3', '2x4', '2x5']) for (const P of [{ L: 2278, W: 1134, T: 35 }, { L: 2384, W: 1303, T: 35 }]) for (const extra of [0, 300, -150]) {
    const a = K.geom(K.KIT, key, P, { h: 300 }, extra), b = K.geom(kit, key, P, { h: 300 }, extra);
    for (const k of Object.keys(a)) if (typeof a[k] === 'number') near(b[k], a[k], 1e-9, key + ' ' + k);
    const ma = K.members(a), mb = K.members(b);
    assert.equal(mb.length, ma.length);
    ma.forEach((m, i) => { for (const j of [0, 1, 2]) { near(mb[i].a[j], m.a[j], 1e-9); near(mb[i].b[j], m.b[j], 1e-9); } });
    assert.deepEqual(K.bom(kit, key, { panels: 8 }), K.bom(K.KIT, key, { panels: 8 }));
  }
  for (const [n, kw] of [[6, 3], [7, 4], [10, 6], [11, 6], [14, 8], [17, 10]]) assert.deepEqual(K.options(kit, 'hdg', 1134, n, kw, 6)[0].tables, K.options(K.KIT, 'hdg', 1134, n, kw, 6)[0].tables, kw + ' kW');
  // 6.14.2 (Bharat, 11 Dec: "switch it on we can install 4 panels plant too"; "2.yes" for ZAM): the 4-panel table offered
  assert.deepEqual(K.setSizes(kit, 'hdg'), ['2x2', '2x3', '2x4', '2x5'], 'the 4-panel table is offered');
  // ASK 160 ZAM: the same frame and sets; its column 160 deep with no lip
  assert.deepEqual(K.setSizes(zam, 'zam'), ['2x2', '2x3', '2x4', '2x5']);
  assert.equal(zam.frame.colW, 160); assert.equal(zam.parts.column.kind, 'c');
  near(K.geom(zam, '2x4', { L: 2278, W: 1134, T: 35 }, { h: 300 }).lowEdge, K.geom(K.KIT, '2x4', { L: 2278, W: 1134, T: 35 }, { h: 300 }).lowEdge, 1e-9);
  // settings kept before 6.13.0: the kit's numbers go into both types, the 2 kW set as it was offered
  const old = PL.clone(K.KIT); old.frame.colBack = 2500; old.sets.hdg.sizes = ['2x2', '2x3', '2x4', '2x5'];
  // 6.14.2: then version 14 of the settings: the 4-panel table offered in both, not on trial
  const two = T.upgrade14(T.fromKit(old));
  assert.equal(two[0].frame.colBack, 2500); assert.equal(two[1].frame.colBack, 2500);
  assert.ok(two[0].sets['2x2'].offered && !two[0].sets['2x2'].trial); assert.ok(two[1].sets['2x2'].offered && !two[1].sets['2x2'].trial);
  assert.deepEqual(T.upgrade14(T.fromKit(PL.clone(K.KIT))).map((t) => T.toKit(t)), T.DEFAULTS.map((t) => T.toKit(t)));
  // 6.13.0 (Bharat, 22:40): the civil block of new plans 240 along the table, 200 front to back, 130 high.
  // 6.14.1 (Bharat, 16 Dec: "the new dimensions of our civil is l and b = 250mm and height will be 140mm")
  assert.deepEqual(PL.SETTINGS.structure.civil, { l: 250, w: 250, h: 140 });
  assert.deepEqual(PL.newPlan(PL.SETTINGS, { l: 9000, w: 12000 }).solar.structure.civil, { l: 250, w: 250, h: 140 });
  // new plans take the default type: its kit, its steel; old plans are read by their steel and not changed
  const S = PL.mergeDeep(PL.SETTINGS, { typeId: 'ask-160-zam' }), p = PL.newPlan(S, { l: 9000, w: 12000 });
  assert.equal(p.solar.kit.type.name, 'ASK 6 × 8 ft · ZAM'); assert.equal(p.solar.structure.set, 'zam');
  assert.equal(T.ofPlan(p, S).name, 'ASK 6 × 8 ft · ZAM'); assert.ok(!T.ofPlan(p, S).changed);
  const before = PL.newPlan(SK, { l: 9000, w: 12000 });
  before.solar.kit = PL.clone(K.KIT); before.solar.structure.set = 'zam';
  const canon = (o) => JSON.stringify(o, (k, v) => (v && typeof v === 'object' && !Array.isArray(v) ? Object.fromEntries(Object.keys(v).sort().map((x) => [x, v[x]])) : v));
  const json = canon(before);
  PL.normalise(before, S);
  assert.equal(canon(before), json, 'a plan made before 6.13.0 is not changed by being read');
  assert.equal(T.ofPlan(before, S).name, 'ASK 6 × 8 ft · ZAM'); assert.ok(T.ofPlan(before, S).old);
  // a type changed in App settings: the plan keeps its copy and is told
  const S2 = PL.mergeDeep(PL.SETTINGS, {}); T.byId(S2, 'ask-150-hdg').frame.colFront = 1500;
  const q = PL.newPlan(SK, { l: 9000, w: 12000 });
  assert.ok(T.ofPlan(q, S2).changed); assert.equal(q.solar.kit.frame.colFront, 1800);
  // a type as a file, read on another phone: a free id and name
  // (6.18.0: a name is made from the column heights, so the type is read into settings that hold his type as it is)
  const back = T.fromFile(T.fileOf(T.ASK_HDG), PL.mergeDeep(PL.SETTINGS, {}));
  assert.equal(back.id, 'ask-150-hdg-2'); assert.equal(T.nameOf(back), 'ASK 6 × 8 ft · HDG (from file)');
  assert.equal(T.fromFile('{"a":1}', S2), null);
});

test('6.13.0: checks, the foot on a pedestal, bracing kinds, the purlin holes of the 4 and 5 kW sets', () => {
  const T = RP.types, P = { L: 2278, W: 1134, T: 35 };
  // what fails is said and makes the type a Draft
  const bad = T.clone(T.ASK_HDG); bad.parts.column.d.C = 70;
  assert.equal(T.checks(bad).find((c) => c.id === 'parts').state, 'bad'); assert.ok(!T.ready(bad));
  const short = T.clone(T.ASK_HDG); short.sets['2x4'].rear = 2000;
  assert.equal(T.checks(short).find((c) => c.id === 'rear').state, 'bad');
  const flat = T.clone(T.ASK_HDG); flat.frame.colBack = 1800;
  assert.equal(T.checks(flat).find((c) => c.id === 'stands').state, 'bad');
  // Bharat, 21:41: "anchored on the top of civil ... with correct height": a pedestal raises it all by the block
  const kit = T.toKit(T.ASK_HDG), roof = K.geom(kit, '2x4', P, { h: 300 }, 0), ped = K.geom(kit, '2x4', P, { h: 300 }, 0, 'pedestal');
  near(ped.lowEdge - roof.lowEdge, 300, 1e-9); near(ped.topEdge - roof.topEdge, 300, 1e-9); near(ped.base, 305, 1e-9);
  const plate = K.members(ped).find((m) => m.type === 'plate'), block = K.members(ped).find((m) => m.type === 'block');
  assert.deepEqual([plate.a[2], plate.b[2]], [300, 305]); assert.deepEqual([block.a[2], block.b[2]], [0, 300]);
  near(K.geom(kit, '2x4', P, { h: 0 }, 0, 'pedestal').lowEdge, roof.lowEdge, 1e-9, 'no block, nothing raised');
  // a type with a cross in each bay, and one without side bracing
  const x = T.clone(T.ASK_HDG); x.build.rear = 'cross'; x.build.side = 'none';
  const kx = T.toKit(x), bx = K.bom(kx, '2x4', { panels: 8 }), b0 = K.bom(kit, '2x4', { panels: 8 });
  assert.deepEqual(bx.rear, { 2575: 4 }); assert.equal(bx.side, 0);
  assert.equal(bx.m10, b0.m10 + 2 * 2 * 1 - 3 * 2 * 1);
  const mx = K.members(K.geom(kx, '2x4', P, { h: 300 }, 0));
  assert.equal(mx.filter((m) => m.type === 'rear').length, 4); assert.equal(mx.filter((m) => m.type === 'side').length, 0);
  // the holes: on the 4 kW set the middle frame has a panel joint over it, so the lap of the two purlins carries the
  // bolt holes of a panel on each side; on the 5 kW set a panel's middle is over it and the holes are past the lap,
  // one side on each purlin (Bharat, 21:41)
  const h4 = T.holesOf(T.ASK_HDG, '2x4'), h5 = T.holesOf(T.ASK_HDG, '2x5');
  const inLap = (h) => h.panels.filter((u) => u >= h.laps[0][0] && u <= h.laps[0][1]);
  assert.equal(inLap(h4).length, 2); assert.ok(inLap(h4)[0] < h4.frames[1] && inLap(h4)[1] > h4.frames[1]);
  assert.equal(inLap(h5).length, 0);
  assert.deepEqual(h5.pieces.map((pc) => [pc.a, pc.b, pc.len, pc.end, pc.measured]), [[0, 3050, 3050, 'right', false], [2900, 5950, 3050, 'left', false]]);
  assert.equal(h5.frames[0], 725);
  assert.equal(h4.panels.length, 8); assert.equal(h5.panels.length, 10);
  // each piece's holes as worked out, measured from the end that laps (the way a man with a tape reads them)
  assert.deepEqual(h4.pieces[0].worked, [48, 103, 1207, 1262, 2366]); assert.deepEqual(h5.pieces[0].worked, [627, 682, 1786, 1841, 2945]);
  // Bharat, 22:40: "main measurements we gotta take from distributor": the holes of a piece as measured take the place
  // of the worked-out ones on every piece of that length; a panel bolted where no hole was measured is said
  const m = T.clone(T.ASK_HDG); m.holes = { punched: true, panelW: 1134, from: 15, measured: { 3050: [25, 75, 125, 627, 682, 1786, 1841] } };
  const hm = T.holesOf(m, '2x5');
  assert.ok(hm.pieces.every((pc) => pc.measured)); assert.deepEqual(hm.pieces[0].holes.slice(0, 3), [3025, 2975, 2925]);
  assert.deepEqual(hm.pieces[0].miss, [105]); assert.deepEqual(hm.pieces[1].miss, [5845]);
  assert.equal(T.checks(m).find((c) => c.id === 'measured').state, 'warn');
  assert.equal(T.holesOf(m, '2x4').pieces[0].measured, false, 'another length keeps its worked-out holes');
  assert.deepEqual(T.readHoles('25, 75; 125 627', 3050), [25, 75, 125, 627]); assert.deepEqual(T.readHoles('25, 4000', 3050), [25]);
});

/* ---------- 6.14 ---------- */
test('6.14: the roof is measured inside the parapet; a plan made before is taken in, and nothing moves', () => {
  const p = PL.newPlan(SK, { l: 4380, w: 12810, floors: 1, faces: 180 });
  assert.equal(p.inside, 2);
  const H = p.blocks[0];
  H.par = { h: 700, t: 130 };
  const W = PL.world(p, SK), w = W.house;
  assert.ok(w.ins);
  assert.deepEqual(w.inner.map((q) => q.map(Math.round)), [[0, 0], [4380, 0], [4380, 12810], [0, 12810]], 'the inside face is what was typed');
  assert.deepEqual(w.bb.map(Math.round), [-130, -130, 4510, 12940], 'the walls stand outside it');
  // a thing put against the inside face of wall 4 is clear of the wall, and its From wall is 0
  const duct = PL.makeBlock(p, 'duct', [600, 3180], { on: H.id, l: 1200, w: 1720 });
  p.blocks.push(duct);
  const W2 = PL.world(p, SK);
  assert.equal(PL.clash(W2, W2.by.get(duct.id).poly, H.id, [duct.id], { wallsOnly: true }), null);
  near(PL.wallDists(W2, W2.by.get(duct.id)).find((d) => d.i === 3).d, 0, 1, 'from wall 4');
  // a plan saved before 6.14: its outline was the outside of the walls; read now, it is taken in by the parapet
  const old = PL.clone(p);
  delete old.inside;
  old.blocks[0].pts = [[0, 0], [4380, 0], [4380, 12810], [0, 12810]];
  old.blocks[0].par = { h: 700, t: 130, secs: [{ i: 0, at: 500, len: 1000, h: 1200 }] };
  const before = PL.world(Object.assign(PL.clone(old), { inside: false }), SK);
  PL.normalise(old, SK);
  assert.equal(old.inside, 2);
  assert.deepEqual(old.blocks[0].pts, [[130, 130], [4250, 130], [4250, 12680], [130, 12680]]);
  const after = PL.world(old, SK);
  assert.deepEqual(after.house.poly.map((q) => q.map(Math.round)), before.house.poly.map((q) => q.map(Math.round)), 'the walls stay where they were');
  assert.deepEqual(after.by.get(duct.id).poly, before.by.get(duct.id).poly, 'the things on it too');
  assert.equal(old.blocks[0].par.secs[0].at, 370, 'a section is now measured from the inside corner');
  assert.deepEqual(PL.parPieces(after.house, 0).map((q) => [q.s0, q.s1, q.h]), PL.parPieces(before.house, 0).map((q) => [q.s0, q.s1, q.h]), 'and stands where it stood');
});

test('6.14: the tight roof of the guide: its duct and AC units stand inside the parapet, and the tables fit', async () => {
  const p = RP.examples.build('tight', SK), W = PL.world(p, SK), H = W.house;
  near(G.edge(H.inner, 0).len, 4380, 0.5, 'the roof as measured inside the parapet');
  assert.ok(H.ins);
  for (const w of W.list.filter((x) => x.parent === H.id && (x.kind === 'duct' || x.kind === 'ac' || x.kind === 'box'))) {
    assert.equal(PL.clash(W, w.poly, H.id, [w.id], { wallsOnly: true }), null, w.label + ' is clear of the walls');
  }
  if (p.solar.mode === 'auto') assert.ok(await RP.layout.place(p, SK, {}));
  const res = R.evaluate(p, SK);
  assert.ok(res.ours.length && res.ours.every((g) => g.fit.ok), res.ours.map((g) => g.fit.why).join());
});

test('6.14: tables are named by their panels', () => {
  assert.equal(K.setName('2x3'), '6-panel table (2 × 3)');
  assert.equal(K.setName('2x4'), '8-panel table (2 × 4)');
  assert.equal(K.setName('2x5'), '10-panel table (2 × 5)');
  assert.equal(K.setName('2x2', { short: true }), '4-panel');
  assert.equal(K.setName('2x3+2x3'), '12-panel table (two 6-panel sets joined)');
  assert.equal(K.setName('2x3+2x5'), '16-panel table (6-panel and 10-panel sets joined)');
  assert.equal(K.sizeOf(K.KIT, '2x3+2x3').label, '12-panel');
  assert.equal(RP.types.setText(RP.types.ASK_HDG), 'Tables of 4, 6, 8, 10 panels');
  assert.equal(K.sizeOf(K.KIT, '2x3').kw, 3, 'a set keeps its kW for the system');
});

test('6.14: purlin joints: one piece, lapped over a frame, spliced end to end', () => {
  const T = RP.types, t = T.clone(T.ASK_HDG);
  assert.equal(K.jointOf(t.sets['2x3']), 'one'); assert.equal(K.jointOf(t.sets['2x5']), 'lap');
  let kit = T.toKit(t);
  assert.equal(K.lineOf(kit, '2x5'), 3050 + 3050 - 150, 'lapped: the lap off the line');
  t.sets['2x5'].joint = 'splice';
  kit = T.toKit(t);
  assert.equal(K.lineOf(kit, '2x5'), 6100, 'spliced: end to end');
  assert.equal(kit.sizes['2x5'].K, (6100 - 4500) / 2, 'the purlin past the end frames grows by half the lap');
  // two sets joined: each set's own line, the sets lapped at the joint between them
  assert.equal(K.lineOf(kit, '2x5+2x5'), 2 * 6100 - 150);
  // the 3D draws each line as one length; the parts list keeps the pieces and the joint's bolts
  const g = K.geom(kit, '2x5', B, { h: 300 }), m = K.members(g).filter((x) => x.type === 'purlin');
  assert.equal(m.length, 4); assert.deepEqual(m[0].pieces, [3050, 3050]);
  const bom = K.bom(kit, '2x5', { panels: 10 });
  assert.equal(bom.purlins[3050], 8); assert.equal(bom.m8, 10 * 4 + 1 * 4 * 4);
});

test('6.14: a parapet on the chajja edge: the chajja is roof, the wall below stands in, no column on the chajja', () => {
  const p = PL.newPlan(SK, { l: 8000, w: 12000, floors: 1, faces: 180 });
  Object.assign(p.solar, B, { watt: 620 });
  const H = p.blocks[0];
  H.par = { h: 900, t: 150 };
  H.ch = { out: 600, t: 120, down: 0, es: [true, false, false, false], pe: [true, false, false, false] };
  const W = PL.world(p, SK), w = W.house;
  assert.ok(w.body && w.pe[0] && !w.pe[1]);
  near(w.body[0][1], w.poly[0][1] + 600, 0.5, 'the wall below wall 1 is 600 in from the parapet\'s outer face');
  near(w.body[2][1], w.poly[2][1], 0.5, 'the other walls stand where they were');
  const strip = W.extra.find((x) => x.kind === 'chajja' && x.wall === 0);
  assert.ok(strip && strip.edge && strip.z1 === w.z1, 'the chajja of wall 1 is a strip of the roof slab');
  assert.ok(!W.extra.some((x) => x.kind === 'chajja' && x.wall === 1), 'no chajja on the other walls');
  // a 6-panel table with its front columns on the strip: refused, with the mm; 600 further back it fits
  const t = SO.makeTable(p, H.id, [4000, cyFor(200)], 0, null, null, '2x3');
  p.tables.push(t);
  let g = R.evaluate(p, SK).tables[0];
  assert.ok(!g.fit.ok); assert.match(g.fit.why, /on the sunshade of the front wall, .* mm beyond the wall below it: a cantilever/);
  t.cy = cyFor(200 + 600);
  g = R.evaluate(p, SK).tables[0];
  assert.ok(g.fit.ok, g.fit.why);
  // a drop below the roof takes the parapet off its edge
  H.ch.down = 300;
  assert.ok(!PL.world(p, SK).house.body);
});

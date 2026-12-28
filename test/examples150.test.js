/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved. */
/* 6.15.0: the worked examples that show what the app does (Bharat, 17 Dec, 21:07), the sample site of Home's menu, and a
   new table that never shades the tables already placed. node --test test/examples150.test.js */
const test = require('node:test');
const assert = require('node:assert');
for (const f of ['units', 'geo', 'sun', 'kit', 'profiles', 'types', 'looks', 'cities', 'plan', 'solar', 'la', 'equip', 'shade', 'layout', 'report', 'elec', 'examples']) require('../www/js/engine/' + f + '.js');
const { plan: PL, report: R, layout: LY, solar: SO, shade: SH, examples: X, kit: K } = globalThis.RP;
const S = PL.SETTINGS;
const run = (p) => { const r = R.evaluate(p, S); R.shadeOf(p, S, r); return r; };
const open = async (id) => { const p = X.build(id, S); if (p.solar.mode === 'auto') await LY.place(p, S, {}); return { p, r: run(p) }; };
const sizes = (r) => r.ours.map((g) => g.size + ':' + g.count).join(' ');

test('6.15.0: a usual house: the app finds the sunny place, the middle of the roof would be shaded', async () => {
  const { p, r } = await open('house');
  assert.equal(sizes(r), '2x3:6');
  assert.equal(r.shade.decPanels, 0, 'no panel in shade on 21 December where the app put the table');
  const g = r.ours[0];
  assert.ok(g.t.cx < 4500 && g.t.cy < 6000, 'at the front left of the roof: ' + [g.t.cx, g.t.cy]);
  const q = PL.clone(p), t = q.tables.find((x) => x.ours !== false);
  t.cx = 4500; t.cy = 6000; q.solar.mode = 'hand';
  const m = run(q);
  assert.ok(m.ours[0].fit.ok);
  assert.equal(m.shade.decPanels, 3, 'in the middle the taller neighbour shades 3 panels on winter mornings');
  assert.equal(r.W.list.filter((w) => w.kind === 'neighbour').map((w) => w.b.floors).join(), '2,3');
  assert.ok(['heater', 'ac', 'dish', 'tree', 'tank', 'mumty'].every((k) => r.W.list.some((w) => w.kind === k)));
});

test('6.15.0: 6 kW: two 6-panel sets joined with 580 W panels, one 10-panel table with 620 W', async () => {
  const { p, r } = await open('sixkw');
  assert.equal(sizes(r), '2x3+2x3:11');
  assert.deepEqual(p.tables.filter((t) => t.ours !== false).map((t) => t.skip), [[1]]);
  const x = K.panelById(S.panels, 'waaree-g12r');
  Object.assign(p.solar, { panel: x.id, watt: 620, L: x.L, W: x.W, T: x.T });
  await LY.place(p, S, {});
  const r2 = run(p);
  assert.equal(sizes(r2), '2x5:10');
  assert.equal(r2.kwp, 6.2);
});

test('6.15.0: the roof kept usable: the free area takes no table, the table raised 600 to walk under', async () => {
  const { p, r } = await open('free');
  const g = r.ours[0];
  assert.equal(sizes(r), '2x3:6');
  assert.ok(g.fit.ok);
  assert.deepEqual([g.kg.colF, g.kg.colB], [2400, 3000]);
  assert.equal(SO.extraOf(p, g.t), 600);
  // moved onto the free area: refused, and the app's own layout keeps off it
  const q = PL.clone(p); q.tables.find((t) => t.ours !== false).cy = 2600;
  const bad = R.evaluate(q, S).ours[0];
  assert.ok(!bad.fit.ok && /keep-out area/i.test(bad.fit.why), bad.fit.why);
  const a = PL.clone(p); a.tables = []; a.solar.mode = 'auto';
  await LY.place(a, S, {});
  const ra = R.evaluate(a, S), zone = ra.W.list.find((w) => w.kind === 'free');
  assert.ok(ra.ours.length && ra.ours.every((t) => t.fit.ok && t.blockFoot.every((q) => !RP.geo.inPoly(zone.poly, q[0], q[1]))));
});

test('6.15.0: an L roof with a slanted wall; a roof full of things; a crowded colony', async () => {
  let { p, r } = await open('lshape');
  assert.equal(r.W.house.poly.length, 7);
  assert.equal(sizes(r), '2x5:9');
  const e = RP.geo.edge(p.blocks[0].pts, 5);
  assert.equal(Math.round(e.len), 2121, 'the slanted wall');
  assert.equal(Math.round(RP.geo.edge(p.blocks[0].pts, 6).len), 9500, 'the last wall, closed by the app');
  ({ p, r } = await open('things'));
  assert.equal(sizes(r), '2x4:7');
  assert.equal(r.shade.decPanels, 0);
  const H = r.W.house;
  assert.ok(H.par.edges[0].rail && H.par.edges[1].secs && H.par.edges[1].h === 1800, 'a railing on wall 1, a screen wall on wall 2');
  for (const k of ['shed', 'stand', 'duct', 'ac', 'dish', 'pots', 'mumty', 'tank']) assert.ok(r.W.list.some((w) => w.kind === k), k);
  assert.equal((r.clash || []).length, 0);
  ({ p, r } = await open('colony'));
  assert.equal(sizes(r), '2x5:9');
  assert.equal(r.shade.decPanels, 0);
  for (const k of ['neighbour', 'tree', 'tower', 'ohtank', 'pole', 'hoarding']) assert.ok(r.W.list.some((w) => w.kind === k), k);
  assert.deepEqual(r.W.list.filter((w) => w.kind === 'tree').map((w) => w.b.form).sort(), ['palm', 'tall', 'wide']);
  assert.ok(r.tables.some((g) => !g.ours), 'a neighbour with its own panels');
  const y = await SH.yearShade(r.W, r.tables, S, {});
  const kinds = y.objects.map((o) => { const w = r.W.by.get(o.id); return w ? w.kind : o.id; });
  assert.ok(kinds.includes('tower') && kinds.every((k) => k === 'tower' || /^la/.test(k)), 'only the tower and the arrester\'s line: ' + kinds);
});

test('6.16.0: 25 kW on a school roof: a 20, a 16 and an 8-panel table, none shading another, the order', async () => {
  const { p, r } = await open('most');
  assert.equal(r.count, 44); assert.equal(r.kwp, 25.52);
  assert.deepEqual(r.ours.map((g) => g.size).sort(), ['2x4', '2x4+2x4', '2x5+2x5']);
  assert.equal(r.shade.decPanels, 0, 'no panel in shade on 21 December');
  // the two 8-panel sets joined share a frame, counted once as it stands: 14 frames, 28 columns
  const m = SO.partsOf(p, r), legs = r.ours.reduce((a, g) => a + g.legs.length, 0);
  assert.equal(legs, 2 * (6 + 5 + 3)); assert.deepEqual([m.plates, m.anchors, m.blocks, m.spare], [legs, legs * 4, legs, 1]);
  // Maximum on the same roof: as many tables as fit, none in the shade of another
  const q = X.build('most', S); q.solar.target = null;
  await LY.place(q, S, {});
  const rq = run(q);
  assert.ok(rq.count > 60 && rq.ours.length >= 7, rq.count + ' panels on ' + rq.ours.length);
  // (7.0.0: 88 panels along the other walls, east and west, where 70 stood towards the south; one of them in shade for a while on 21 December)
  assert.ok(rq.count >= 86 && rq.shade.decPanels <= 1, rq.count + ' panels, ' + rq.shade.decPanels + ' shaded');
});

test('6.15.0: a new table is never put where it shades a table already placed (found on the school roof)', async () => {
  // the second table of 25 kW used to stand 30 mm in front of the first and keep five of its panels in shade all day
  const p = X.build('most', S);
  await LY.place(p, S, {});
  const r = run(p);
  assert.equal(r.shade.decPanels, 0);
  // the long tables stand one behind the other
  const [a, b] = r.ours.filter((g) => g.size.includes('+')).slice(0, 2);
  assert.ok(a && b && Math.abs(a.t.cy - b.t.cy) > 5000, 'two joined tables one behind the other');
  const [back, front] = a.t.cy > b.t.cy ? [a, b] : [b, a];
  // put the front one where it stood before 6.15.0: 30 mm in front of the other
  const q = PL.clone(p), t = q.tables.find((x) => x.id === front.t.id);
  const yBack0 = Math.min(...back.foot.map((v) => v[1])), yFront1 = Math.max(...front.foot.map((v) => v[1]));
  t.cy = Math.round(front.t.cy + (yBack0 - 30 - yFront1)); q.solar.mode = 'hand';
  const rq = run(q);
  assert.ok(rq.ours.every((g) => g.fit.ok), 'it fits there');
  assert.ok(rq.shade.decPanels >= 5, 'and shades the table behind: ' + rq.shade.decPanels);
});

test('6.15.0: the sample site of Home\'s menu shows the range of the app; the first plan stays the plain one', async () => {
  const { p, r } = await open('showcase');
  assert.equal(p.site.customer, 'Sanjay Mittal');
  assert.equal(sizes(r), '2x3+2x3:11');
  assert.ok(r.ours[0].fit.ok);
  assert.equal(r.shade.decPanels, 0);
  for (const k of ['mumty', 'tank', 'heater', 'shed', 'duct', 'ac', 'dish', 'pots', 'neighbour', 'tree', 'tower', 'ohtank', 'pole']) assert.ok(r.W.list.some((w) => w.kind === k), k);
  assert.ok(r.W.house.par.edges[0].rail, 'a railing on the front');
  assert.ok(r.tables.some((g) => !g.ours), 'a neighbour with its own panels');
  assert.equal(PL.samplePlan(S).site.customer, 'Divesh Gupta');
});

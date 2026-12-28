/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved. */
/* 7.0.0, the fifth improvement round (28 Dec 2026): a house in Noida with a lift room before the headroom, six AC units in a row and two trees. node --test test/fifth700.test.js */
const test = require('node:test');
const assert = require('node:assert');
const { RP } = require('./sites700.js');
const PL = RP.plan, R = RP.report, G = RP.geo, S = PL.mergeDeep(PL.SETTINGS, {});
const noida = () => { const p = JSON.parse(JSON.stringify(require('./fixtures/row-of-units.json'))); PL.normalise(p, S); return p; };
const units = (p) => p.blocks.filter((b) => b.kind === 'ac'), front = (b) => Math.min(...b.pts.map((v) => v[1])), long = (b) => Math.round(G.edge(G.ccw(b.pts), 0).len);
const seen = (p) => { const r = R.evaluate(p, S); R.shadeOf(p, S, r); return r; };

test('a door nobody has placed stands where nothing is before it; one that somebody placed stays and is told', () => {
  const p = noida(), r = R.evaluate(p, S), w = r.W.list.find((x) => x.kind === 'mumty'), lift = r.W.list.find((x) => x.kind === 'room'), D = PL.doorOf(w, r.W);
  assert.ok(!G.overlap(D.swing, lift.poly)); assert.deepEqual(R.toReview(r).map((i) => i.short), []);
  // its wall chosen, its place in it not: beside the lift room; its place typed: there, and in the way
  const q = noida(), b = q.blocks.find((x) => x.id === w.id); b.door = { wall: 1 }; let r2 = R.evaluate(q, S); assert.equal(R.toReview(r2).length, 0); assert.equal(PL.doorOf(r2.W.by.get(w.id), r2.W).wall, 1);
  b.door = { wall: 1, at: 600 }; r2 = R.evaluate(q, S); assert.equal(PL.doorOf(r2.W.by.get(w.id), r2.W).at, 600); const i = R.toReview(r2); assert.equal(i[0].short, 'Door blocked by an object'); assert.ok(!i[0].ref.by && !i[0].ref.table);
  // no other wall can hold it: it stays in the best one, and is told (three rooms round a headroom in a corner)
  const n = PL.newPlan(S, { l: 9000, w: 12000, floors: 1, measured: true }), H = n.blocks[0], put = (k, at, l, d) => { const x = PL.makeBlock(n, k, at, { on: H.id, l, w: d, h: 2400 }); n.blocks.push(x); return x; };
  put('mumty', [1350, 2000], 2700, 4000); put('room', [3700, 2000], 2000, 4000); put('room', [1350, 5000], 2700, 2000);
  const r3 = R.evaluate(n, S), D3 = PL.doorOf(r3.W.list.find((x) => x.kind === 'mumty'), r3.W); assert.ok(D3); assert.equal(R.toReview(r3).length, 1);
});
test('six copies in a row: one size and one place are asked, not seven numbers; what is typed holds for all', () => {
  const p = noida(), r = seen(p), P = R.pending(p, S, r), ac = units(p), ids = ac.map((b) => b.id), size = P.required.find((x) => x.all), pos = P.required.find((x) => x.row);
  assert.equal(size.label, 'Size of the 6 AC units'); assert.deepEqual(size.all.slice().sort(), ids.slice().sort()); assert.equal(size.n, 2);
  assert.equal(pos.id, ids[5]); assert.deepEqual(pos.row, ids); assert.match(pos.label, /AC unit 6, the last of the row$/);
  assert.equal(P.required.filter((x) => ids.includes(x.id)).length, 2); assert.equal(P.standard.filter((x) => ids.includes(x.id) && x.what !== 'height').length, 0); assert.equal(P.n, P.required.reduce((a, x) => a + (x.n || 1), 0));
  // the last one 900 further: the four between stand evenly
  PL.moveBy(p, [ids[5]], 0, 900); p.blocks.find((x) => x.id === ids[5]).m.pos = 1; assert.equal(PL.spread(p, pos.row), true);
  const at = units(p).map(front); assert.deepEqual(at.map((v, i) => Math.abs(v - (800 + (i * (7450 - 800)) / 5)) <= 1), [true, true, true, true, true, true]); assert.ok(units(p).every((b) => b.m.pos));
  // the size of one is that of all, each where it stood
  const one = p.blocks.find((x) => x.id === size.id), off = PL.offsets(p, one.id, size.all); PL.wallTo(one, 0, 950); one.m = Object.assign({}, one.m, { e0: 1, e2: 1 }); PL.sameAs(p, one.id, off, 'size');
  assert.deepEqual(units(p).map(long), [950, 950, 950, 950, 950, 950]); assert.ok(units(p).every((b) => b.m.e0)); assert.equal(R.pending(p, S, seen(p)).required.filter((x) => x.what === 'pos' && ids.includes(x.id)).length, 0);
});
test('no row: another size, another line, another step, or both ends measured', () => {
  const row = (f) => { const p = noida(), ac = units(p); f(p, ac); return PL.rowOf(p, ac[5]); };
  assert.ok(row(() => {})); assert.equal(row((p, ac) => { ac[2].pts = ac[2].pts.map((v) => [v[0] - 200, v[1]]); }), null); assert.equal(row((p, ac) => { ac[3].pts = ac[3].pts.map((v) => [v[0], v[1] + 100]); }), null);
  assert.equal(row((p, ac) => { ac[5].m.pos = 1; }), null); assert.equal(row((p, ac) => { delete ac[0].m.pos; }), null);
  // the step typed between the first two: the row begins at the second
  assert.deepEqual(row((p, ac) => { ac[1].m.pos = 1; }).ids.length, 5);
  // a row that would stand in itself is not laid
  const p = noida(), ids = units(p).map((b) => b.id); PL.moveBy(p, [ids[5]], 0, -4000); assert.equal(PL.spread(p, ids), false);
});
test('a tree nobody measured can be 5 m higher than it is drawn: where it would shade then, its height is asked', () => {
  const make = (q, m) => { const p = PL.newPlan(S, { l: 8000, w: 6000, floors: 2, faces: 180, measured: true, target: { kw: 3 } }), t = PL.makeBlock(p, 'tree', [4000, -3000]); t.m = Object.assign({ pos: 1, d: 1 }, m || {}); p.blocks.push(t); p.q = q; return p; };
  const h = (p) => R.toMeasure(p, S, R.evaluate(p, S)).find((x) => x.key.startsWith('height:'));
  assert.equal(h(make(2)).margin, 5000); assert.equal(h(make(1)).margin, 1500); assert.equal(h(make(2, { h: 1 })), undefined);
  const p = make(2); return RP.layout.place(p, S, {}).then(() => { const r = seen(p); assert.ok(r.count > 0 && !r.shade.decPanels); assert.ok(R.pending(p, S, r).required.some((x) => x.what === 'height'), 'the tree shades nothing as it is drawn, and its height is asked'); });
});

/* ---------- the reviewer's house: a corner house in Lucknow that faces 40, 9,250 by 15,300 (fixtures/corner-house.json) ---------- */
const { site, rng } = require('./sites700.js');
const LY = RP.layout, SO = RP.solar, SH = RP.shade, LK = RP.link;
const corner = (faces, kw) => { const p = JSON.parse(JSON.stringify(require('./fixtures/corner-house.json'))); PL.normalise(p, S); if (faces != null) PL.setFaces(p, faces, S); if (kw !== undefined) p.solar.target = kw ? { kw } : null; return p; };
const lay = async (p) => { await LY.place(p, S, { all: true }); return R.evaluate(p, S); };

test('the tables of a system look one way; two ways only where one leaves panels out, and then it is told', async () => {
  for (const [f, kw] of [[40, 5], [41, 5], [40, 8]]) { const p = corner(f, kw), r = await lay(p); assert.equal(r.count, r.want); assert.equal(LY.waysNow(r.ours).length, 1, f + ' ' + kw); assert.equal(R.waysText(r), ''); }
  // (houses near a diagonal, of the kind that had one table turned in build 235: 9 panels as before, one way)
  for (const k of [153, 342]) { const { p } = site(k, { city: 'lucknow' }), r0 = rng(k * 31 + 5); p.site.faces = Math.round((45 + 90 * Math.floor(r0() * 4) + (r0() * 2 - 1) * 5) * 10) / 10; p.solar.target = { kw: 5 }; const r = await lay(p); assert.equal(r.count, 9); assert.equal(LY.waysNow(r.ours).length, 1, 'house ' + k); }
  // a roof of 8,120 by 10,740 that takes 21 panels only two ways
  const { p } = site(26, { city: 'lucknow' }), r1 = rng(26 * 31 + 5); p.site.faces = Math.round((45 + 90 * Math.floor(r1() * 4) + (r1() * 2 - 1) * 4) * 10) / 10; p.solar.target = { kw: 12 };
  const r = await lay(p); assert.equal(r.count, 21); assert.equal(LY.waysNow(r.ours).length, 2); assert.match(R.waysText(r), /^SE 16 panels, SW 5 panels: one MPPT input each$/);
  // a table added beside others looks where they look
  const q = corner(40, 5); await lay(q); const W = PL.world(q, S), x = await LY.spot(q, S, W, ['2x2'], {}); assert.ok(x && Math.abs(G.norm180(x.t.az - q.tables[0].az)) < 45);
});
test('the clearances typed for a plan are kept by every table, and nothing moves where none is typed', async () => {
  const kept = (r, d) => { const e = r.W.house.inner, inn = (q, i) => { const x = G.edge(e, i); return -((q[0] - x.a[0]) * x.n[0] + (q[1] - x.a[1]) * x.n[1]); }; return r.ours.every((g) => g.fit.legs.list.reduce((a, l) => a.concat(l.sq), g.steelFoot.concat(g.foot)).every((q) => e.every((_, i) => inn(q, i) >= d - 1))); };
  const p0 = corner(), was = JSON.stringify(p0.tables.map((t) => [t.cx, t.cy, t.az, t.size])), a = await lay(p0); assert.equal(JSON.stringify(a.ours.map((g) => [g.t.cx, g.t.cy, g.t.az, g.t.size])), was, 'the layout the fixture was made with');
  assert.equal(kept(a, 600), false);
  const p1 = corner(); p1.solar.wallGap = 600; let r = R.evaluate(p1, S); assert.ok(r.ours.some((g) => !g.fit.ok && /600 mm clearance needed$/.test(g.fit.why)), r.ours.map((g) => g.fit.why).join()); r = await lay(p1); assert.equal(r.count, 9); assert.ok(kept(r, 600));
  // round what stands there: a block of a table 600 from the tank, the headroom, the units
  const p2 = corner(); p2.solar.itemGap = 600; r = await lay(p2); assert.equal(r.count, 9);
  const things = r.W.list.filter((w) => w.own && w.poly && w.id !== r.W.house.id && !w.virtual && !w.b.att && w.shape !== 'hole' && w.shape !== 'zone' && w.parent === r.W.house.id);
  for (const g of r.ours) for (const l of g.fit.legs.list) for (const w of things) assert.ok(G.polyDist(w.poly, l.sq) > 598, l.name + ' to ' + w.label + ' ' + Math.round(G.polyDist(w.poly, l.sq)));
  // more than the roof has: fewer panels, never a table that breaks it
  const p3 = corner(40, 8); p3.solar.wallGap = 1500; r = await lay(p3); assert.ok(r.count < r.want && r.ours.every((g) => g.fit.ok) && kept(r, 1500));
});
test('no panels above an opening whose owner wants it under the sky', async () => {
  const p = corner(), d = p.blocks.find((b) => b.kind === 'duct'); d.pts = d.pts.map((v) => [v[0] + 1500, v[1] - 2000]); let r = await lay(p); const over = (x) => x.ours.some((g) => G.overlap(g.steelFoot, d.pts)); assert.ok(over(r), 'a raised table passes over it as before');
  d.clear = 1; r = R.evaluate(p, S); assert.ok(r.ours.some((g) => !g.fit.ok && /Over the duct opening, no panels above it/.test(g.fit.why))); r = await lay(p); assert.ok(r.count >= 6 && !over(r) && r.ours.every((g) => g.fit.ok));
});
test('a concrete tank stands on its columns: its shade begins at its underside', () => {
  const p = corner(), t = p.blocks.find((b) => b.tank), r = R.evaluate(p, S), w = r.W.by.get(t.id); assert.equal(PL.concreteTank(t), true); assert.deepEqual([w.z0 - r.W.house.top, w.z1 - r.W.house.top], [2100, 3100]);
  assert.equal(PL.concreteTank({ kind: 'box', name: 'Concrete tank 2' }), true); assert.equal(PL.concreteTank({ kind: 'box', name: 'Generator' }), false);
});
test('a plan from a phone call: nothing in it counts as measured, and it vouches for nothing', () => {
  const p = corner(), r = seen(p), n0 = R.pending(p, S, r).n; assert.equal(n0, 0); assert.equal(R.surveyed(p, S, r), true);
  const q = corner(); q.told = 1; const r2 = seen(q), P = R.pending(q, S, r2), keys = P.required.map((x) => x.key);
  assert.ok(P.n >= 8 && keys.includes('faces') && keys.includes('walls'), P.required.map((x) => x.label).join()); assert.equal(R.surveyed(q, S, r2), false); assert.equal(q.told, 1); assert.equal(q.site.facesHow, 'typed', 'the plan itself is not touched');
  // the same result to the last digit: only what is known of it differs
  assert.deepEqual([r2.count, r2.units, r2.shade.score], [r.count, r.units, r.shade.score]); assert.equal(LK.mark(q, S), LK.mark(p, S));
  const d = LK.pack(q, S, r2, {}); assert.equal(d.told, 1); assert.equal(d.measured, 0); assert.equal(d.plan.told, undefined); assert.equal(LK.pack(p, S, r, {}).told, undefined);
  assert.ok(!/approve/i.test(R.shareText(q, S, r2, null, { kind: 'link', url: 'x' }) + R.shareText(q, S, r2, null, { kind: 'pdf' }))); assert.match(R.shareText(p, S, r, null, { kind: 'link', url: 'x' }), /approve/);
  // on site: the numbers stay, the marks go, and the same list is asked
  const was = JSON.stringify(q.blocks.map((b) => [b.pts, b.cx, b.cy, b.h, b.d, b.over])); PL.untold(q); assert.equal(q.told, undefined); assert.equal(JSON.stringify(q.blocks.map((b) => [b.pts, b.cx, b.cy, b.h, b.d, b.over])), was); assert.ok(q.blocks.every((b) => !Object.keys(b.m).length)); assert.equal(q.site.facesHow, 'chip');
  const r3 = seen(q); assert.deepEqual(R.pending(q, S, r3).required.map((x) => x.key), keys);
});

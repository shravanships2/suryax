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

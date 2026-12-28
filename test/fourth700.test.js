/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved. */
/* 7.0.0, the fourth improvement round (28 Dec 2026): a slanted plot in Bhopal and an L in Indore, whose typed numbers were gone once they were typed; a dish antenna under the panels. node --test test/fourth700.test.js */
const test = require('node:test');
const assert = require('node:assert');
const { RP } = require('./sites700.js');
require('../www/js/engine/words.js');
const PL = RP.plan, SO = RP.solar, R = RP.report, LY = RP.layout, G = RP.geo, SF = RP.shapefit, S = PL.mergeDeep(PL.SETTINGS, {});
const len = (p, i) => Math.hypot(p[(i + 1) % p.length][0] - p[i][0], p[(i + 1) % p.length][1] - p[i][1]);
// numbers without chance: the same houses every time
let seed = 11; const rnd = (a, b) => { seed = (seed * 16807) % 2147483647; return Math.round(a + (seed / 2147483647) * (b - a)); };
const turned = (pts, a, dx, dy) => pts.map(([x, y]) => [Math.round(x * Math.cos(a) - y * Math.sin(a) + dx), Math.round(x * Math.sin(a) + y * Math.cos(a) + dy)]);
const QUAD = [8600, 12400, 7318, 11897, 14803];
function house(pts, nums, m) {
  const p = PL.newPlan(S, { l: 9000, w: 12000, floors: 2, faces: 145, target: { kw: 5 } }), H = p.blocks[0];
  H.id = 'b1'; H.pts = pts; if (nums) H.nums = nums; H.m = m || {}; H.par = { h: 900, t: 150 }; p.q = 2; RP.cities.put(p, RP.cities.get('bhopal', S)); return { p, H };
}

test('an L and a slanted roof are read back by the numbers they were typed by, turned and moved as well', () => {
  for (let k = 0; k < 600; k++) {
    const c = k % 4, l = rnd(5000, 15000), w = rnd(6000, 20000), v = [l, w, rnd(1000, l - 1500), rnd(1000, w - 1500)], pts = turned(SF.cutCorner(...v, c).pts, k % 3 ? 0 : rnd(-1500, 1500) / 10000, rnd(-5000, 5000), rnd(-5000, 5000));
    const N = SF.numbersOf(pts, { k: 'l', c, v }); assert.ok(N && N.same && N.k === 'l' && N.c === c, JSON.stringify([c, v])); assert.deepEqual(N.v, v);
    // without the typed ones: from the outline, to the mm the corners are kept in
    SF.numbersOf(pts).v.forEach((x, i) => assert.ok(Math.abs(x - v[i]) <= 2, JSON.stringify([c, v, i, x])));
  }
  let n = 0;
  for (let k = 0; k < 600; k++) {
    const f = rnd(6000, 14000), r = rnd(6000, 14000), v = [f, r, f + rnd(-1500, 1500), r + rnd(-1500, 1500)]; v.push(Math.round(Math.hypot(f, r) + rnd(-900, 900)));
    const q = SF.slanted(...v); if (!q.pts) continue;
    const N = SF.numbersOf(q.pts, { k: 'quad', v }); n++; assert.ok(N && N.same, JSON.stringify(v)); assert.deepEqual(N.v, v);
  }
  assert.ok(n > 300);
  // a rectangle has none; four typed sides stay four, however little they are off square; six walls that are no L are no L
  assert.equal(SF.numbersOf([[0, 0], [9000, 0], [9000, 12000], [0, 12000]]), null);
  const near = SF.slanted(12000, 10000, 12090, 10000, 15620); assert.ok(PL.isRect(near.pts)); assert.equal(SF.numbersOf(near.pts), null); assert.deepEqual(SF.numbersOf(near.pts, { k: 'quad', v: [12000, 10000, 12090, 10000, 15620] }).v, [12000, 10000, 12090, 10000, 15620]);
  assert.equal(SF.numbersOf([[0, 0], [9000, 0], [9500, 5000], [6000, 5000], [6000, 9000], [0, 9000]]), null);
});
test('one number put right: every other number stays, the front left corner too', () => {
  for (let k = 0; k < 300; k++) {
    const c = k % 4, l = rnd(6000, 15000), w = rnd(7000, 20000), v = [l, w, rnd(1500, l - 2500), rnd(1500, w - 2500)], pts = turned(SF.cutCorner(...v, c).pts, k % 2 ? 0 : 0.11, 700, -300), N = SF.numbersOf(pts, { k: 'l', c, v });
    for (let i = 0; i < 4; i++) { const to = v[i] + rnd(-300, 300), q = SF.withNumber(pts, N, i, to), want = v.slice(); want[i] = to; assert.deepEqual(SF.numbersOf(q.pts, { k: 'l', c, v: want }).v, want); }
    // by a wall on the card: it has the typed length, whichever of the six it is
    for (let i = 0; i < 6; i++) { const to = Math.round(len(pts, i)) + rnd(-250, 250), x = SF.numberOfWall(pts, N, i, to), q = SF.withNumber(pts, N, x.k, x.v); assert.ok(Math.abs(len(q.pts, i) - to) <= 2, JSON.stringify([c, v, i, to])); }
  }
  // the house of the round: its rear is 7,400, and its front and its left that were taped are what they were
  const b = { pts: SF.slanted(...QUAD).pts, nums: { k: 'quad', v: QUAD, t: [1, 1, 1, 1, 1] }, m: { e0: 1, e1: 1, e2: 1, e3: 1 } };
  assert.ok(PL.wallTo(b, 2, 7400)); assert.deepEqual(PL.partsOf(b).v, [8600, 12400, 7400, 11897, 14803]); [8600, 12400, 7400, 11897].forEach((x, i) => assert.ok(Math.abs(len(b.pts, i) - x) <= 1.5)); assert.ok(Math.abs(Math.hypot(b.pts[2][0] - b.pts[0][0], b.pts[2][1] - b.pts[0][1]) - 14803) <= 1.5);
  assert.deepEqual(b.pts[0], SF.slanted(...QUAD).pts[0]);
  // a length that does not meet the others is refused, by its reason, and nothing changes
  const was = JSON.stringify(b); assert.match(PL.wallWhy(b, 1, 30000), /do not close|does not meet/); assert.equal(PL.wallTo(b, 1, 30000), false); assert.equal(JSON.stringify(b), was);
});
test('a wall corrected on the card: what is known stays known, a measured wall that changed with it is not measured any more', () => {
  const v = [9200, 13400, 3500, 4800], pts = SF.cutCorner(...v, 2).pts, m = { e0: 1, e1: 1, e2: 1, e3: 1, e4: 1, e5: 1 };
  // by its four numbers: the right wall is the whole side less the missing corner
  const a = { pts, nums: { k: 'l', c: 2, v, t: [1, 1, 1, 1] }, m }; PL.wallTo(a, 1, 8500); assert.deepEqual(PL.partsOf(a).v, [9200, 13400, 3500, 4900]); assert.deepEqual(Object.keys(a.m).sort(), Object.keys(m));
  // the same outline drawn wall by wall, each taped: the wall that is shorter for it is to be measured again
  const d = { pts, m }; PL.wallTo(d, 1, 8500); assert.equal(Math.round(len(G.ccw(d.pts), 1)), 8500); assert.equal(d.m.e3, undefined); assert.ok(d.m.e0 && d.m.e2 && d.m.e4 && d.m.e5);
  // an outline of another kind: eight walls
  const T = [[0, 0], [9000, 0], [9000, 5000], [6000, 5000], [6000, 9000], [3000, 9000], [3000, 5000], [0, 5000]], t = { pts: T, m: Object.fromEntries(T.map((_, i) => ['e' + i, 1])) }; PL.wallTo(t, 1, 5200);
  const L = G.ccw(t.pts); T.forEach((_, i) => { if (i !== 1) assert.equal(!!t.m['e' + i], Math.abs(len(L, i) - len(T, i)) <= 2.5, 'wall ' + (i + 1)); }); assert.ok(T.some((_, i) => !t.m['e' + i]));
  // a rectangle is two numbers
  const q = { pts: [[0, 0], [9000, 0], [9000, 12000], [0, 12000]], m: { e0: 1, e1: 1, e2: 1, e3: 1 } }; PL.wallTo(q, 0, 9100); assert.ok(q.m.e2); assert.equal(Math.round(len(q.pts, 2)), 9100);
});
test('what is not measured is named by its own number, in the checks and in the list', () => {
  const v = [9200, 13400, 3500, 4000], L = house(SF.cutCorner(...v, 2).pts, { k: 'l', c: 2, v, t: [1, 1, 1, 0] }, {}), r = R.evaluate(L.p, S), row = R.toMeasure(L.p, S, r).find((x) => x.key === 'walls');
  assert.equal(row.label, 'Cut side of the roof'); assert.equal(row.n, 1); assert.ok(r.issues.some((i) => i.text === 'Not measured: cut side of the roof.')); assert.equal(R.checks(L.p, S, r).find((c) => c.key === 'walls').ok, false);
  const D = house(SF.slanted(...QUAD).pts, { k: 'quad', v: QUAD, t: [1, 1, 1, 1, 0] }, { e0: 1, e1: 1, e2: 1, e3: 1 }), rd = R.evaluate(D.p, S);
  assert.equal(R.toMeasure(D.p, S, rd).find((x) => x.key === 'walls').label, 'Diagonal of the roof'); D.H.nums.t[4] = 1; assert.ok(!R.toMeasure(D.p, S, R.evaluate(D.p, S)).some((x) => x.key === 'walls'));
  D.H.nums.t = [0, 0, 0, 0, 0]; D.H.m = {}; assert.equal(R.toMeasure(D.p, S, R.evaluate(D.p, S)).find((x) => x.key === 'walls').label, 'Dimensions of the roof');
  // one drawn before 7.0 with all its walls taped has nothing open
  const old = house(SF.slanted(...QUAD).pts, null, { e0: 1, e1: 1, e2: 1, e3: 1 }); assert.ok(!R.toMeasure(old.p, S, R.evaluate(old.p, S)).some((x) => x.key === 'walls'));
});
test('the document has the lengths as they were typed and the diagonal of a slanted roof', () => {
  const { p } = house(SF.slanted(...QUAD).pts, { k: 'quad', v: QUAD, t: [1, 1, 1, 1, 1] }, { e0: 1, e1: 1, e2: 1, e3: 1 }), M = PL.measured(PL.world(p, S).house);
  assert.deepEqual(M.sides.map((s) => s.len), QUAD.slice(0, 4)); assert.equal(M.diag.len, 14803); assert.ok(Math.abs(Math.hypot(M.diag.b[0] - M.diag.a[0], M.diag.b[1] - M.diag.a[1]) - 14803) <= 1.5);
  const r = house([[0, 0], [9000, 0], [9000, 12000], [0, 12000]], null, {}); assert.equal(PL.measured(PL.world(r.p, S).house).diag, null);
});

test('a dish antenna: its lines to the satellites, and a table that lies in them', async () => {
  // Agra: the satellite at 83.0 degrees east stands 11 degrees east of south and 58 up, that at 108.2 stands 52 east of south and 44 up (the look angles of a geostationary satellite)
  const A = PL.newPlan(S, { l: 11000, w: 12000, faces: 180, target: { kw: 5 }, measured: true }); A.blocks[0].id = 'b1'; A.blocks.push({ id: 'b2', kind: 'dish', on: 'b1', lift: 0, m: { h: 1, pos: 1 }, cx: 600, cy: 600, d: 700, h: 1300 });
  await LY.place(A, S, { weigh: true });
  const see = () => { const r = R.evaluate(A, S); return { r, d: SO.dishes(r.W, S)[0], i: r.issues.find((x) => x.ref && x.ref.dish) }; };
  const a0 = see(), up = (k) => (Math.asin(a0.d.suns[k].s[2]) * 180) / Math.PI, az = (k) => (Math.atan2(a0.d.suns[k].s[0], -a0.d.suns[k].s[1]) * 180) / Math.PI;
  assert.equal(a0.d.suns.length, 5); assert.ok(Math.abs(up(0) - 58) < 0.6 && Math.abs(up(4) - 44) < 0.6, [up(0), up(4)].join()); assert.ok(Math.abs(az(0) - 11) < 0.6 && Math.abs(az(4) - 52) < 0.6, [az(0), az(4)].join());
  // in front of the table: nothing is said. Under its middle: it loses its signal, by its table, for everyone. Two metres behind its rear edge the sky is open again
  assert.equal(a0.i, undefined);
  const g = a0.r.ours[0], b = A.blocks[1], at = (q) => { b.cx = Math.round(q[0]); b.cy = Math.round(q[1]); return see(); }, put = (u, v) => at(g.at(u, v));
  const mid = at(g.panels.filter((x) => !x.skip)[1].mid); assert.match(mid.i.text, new RegExp('^The dish antenna is under ' + g.name + ' and loses its signal\\. Move it before the installation\\.$')); assert.equal(mid.i.short, 'Dish antenna under ' + g.name + ', to be moved'); assert.ok(R.toReview(mid.r).includes(mid.i));
  const rear = put(0, g.Dv / 2 + 500); assert.match(rear.i.short, /^Dish antenna behind /); assert.equal(put(0, g.Dv / 2 + 2500).i, undefined);
});
test('the search: where a thing has the whole word, the first letters of other words count no more', () => {
  const W = RP.words, has = (q, k) => (W.find(q) || []).includes(k);
  assert.deepEqual(W.find('dish'), ['dish']); assert.ok(has('disha', '@faces')); assert.ok(has('chhatri', 'dish')); assert.ok(!has('chhat', 'dish')); assert.ok(has('chhat', '@concrete'));
  // every thing is still found by each of its own words
  for (const e of W.LIST) if (e.keys.length) for (const w of [e.w].concat(W.cut(e.en || ''), W.localOf(e))) if (w) assert.ok(e.keys.some((k) => has(w, k)), e.w + ': ' + w);
});

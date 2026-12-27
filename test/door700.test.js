/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved. */
/* 7.0.0: the door of our staircase headroom: the automatic layout keeps it open where the roof leaves a choice; the wall it is in is asked only where it can matter; where a table keeps it shut the
   checks say so. (30 small roofs with a known door, 28 Dec 2026: shut on 2 before, on none now, as many panels, units -0.002%.) */
const test = require('node:test'), assert = require('node:assert');
require('./sites700.js');
const PL = RP.plan, G = RP.geo, R = RP.report, SO = RP.solar, S = JSON.parse(JSON.stringify(PL.SETTINGS));
// a roof of l x w, a headroom of ml x mw in its corner c (0 front left, 1 front right, 2 rear right, 3 rear left)
function site(l, w, faces, kw, c, ml, mw, door) {
  const p = PL.newPlan(S, { l, w, floors: 2, faces, measured: true }), H = p.blocks[0]; p.site.open = true; p.solar.target = { kw };
  const b = G.bbox(PL.world(p, S).house.inner), at = [[b[0] + ml / 2, b[1] + mw / 2], [b[2] - ml / 2, b[1] + mw / 2], [b[2] - ml / 2, b[3] - mw / 2], [b[0] + ml / 2, b[3] - mw / 2]][c], m = PL.makeBlock(p, 'mumty', at, { on: H.id, l: ml, w: mw, h: 2400 });
  if (door != null) m.door = { wall: door }; p.blocks.push(m); return { p, m };
}
const laid = async (p) => { await RP.layout.place(p, S, {}); const res = R.evaluate(p, S); R.shadeOf(p, S, res); return res; };
const shut = (res) => (res.issues || []).filter((x) => /^The door of the staircase headroom cannot open fully: (Table|column)/.test(x.text));

test('a known door is kept open by the automatic layout, with as many panels', async () => {
  for (const [a, side, n] of [[[6192, 8734, 298, 4, 1, 2700, 3000, 2], 'rear', 7], [[6672, 10155, 171, 6, 3, 2700, 2900, 1], 'right', 11]]) {
    const { p, m } = site(...a), off = PL.clone(p), was = SO.doors;
    SO.doors = () => []; let r0; try { r0 = await laid(off); } finally { SO.doors = was; }
    assert.equal(shut(r0).length, 1, 'without the rule the table stands before the door');
    const r = await laid(p); assert.equal(shut(r).length, 0, 'the door opens'); assert.equal(r.count, n); assert.equal(r0.count, n); assert.ok(r.units > r0.units * 0.995);
    assert.equal(R.doorWalls(r, r.W.by.get(m.id)).find((x) => x.i === a[7]).side, side);
    assert.ok(!R.pending(p, S, r).required.some((x) => x.what === 'door'), 'a door that is known is not asked');
  }
});

test('the side of the door is asked only where a table would keep it shut in one of its walls', async () => {
  // a small roof: the table comes up to the headroom
  const { p, m } = site(5772, 9627, 55, 5, 3, 2500, 3300), r = await laid(p), q = R.pending(p, S, r).required.filter((x) => x.what === 'door');
  assert.equal(q.length, 1); assert.equal(q[0].id, m.id); assert.equal(q[0].label, 'Door of the staircase headroom');
  const l = R.doorWalls(r, r.W.by.get(m.id)); assert.ok(l.some((x) => x.by === 'Table 1') && l.some((x) => !x.by), JSON.stringify(l.map((x) => [x.side, x.by])));
  // never a wall that stands against the parapet
  assert.ok(l.every((x) => x.side === 'front' || x.side === 'right'), l.map((x) => x.side).join());
  m.door = { wall: l.find((x) => !x.by).i }; const r2 = await laid(p); assert.equal(shut(r2).length, 0); assert.ok(!R.pending(p, S, r2).required.some((x) => x.what === 'door'));
  // a large roof: nothing near it, nothing asked
  const big = site(10000, 15000, 180, 5, 3, 2700, 3000), rb = await laid(big.p); assert.ok(!R.pending(big.p, S, rb).required.some((x) => x.what === 'door')); assert.equal(shut(rb).length, 0);
});

test('a table put before the door by hand: the check says which one, and why', async () => {
  const { p, m } = site(10000, 15000, 180, 5, 3, 2700, 3000), r = await laid(p), D = PL.doorOf(r.W.by.get(m.id), r.W), c = G.centroid(D.swing), t = p.tables[0]; t.cx = Math.round(c[0] + D.e.n[0] * 900); t.cy = Math.round(c[1] + D.e.n[1] * 900); t.locked = 'pos';
  const r2 = R.evaluate(p, S), x = shut(r2); assert.equal(x.length, 1, JSON.stringify((r2.issues || []).map((y) => y.text))); assert.match(x[0].text, /Table 1/);
  // and it is said where everyone looks, in a few words; the plan is not "ready" with it
  const v = R.toReview(r2); assert.equal(v.length, 1); assert.equal(v[0].short, 'Door blocked by Table 1'); assert.equal(v[0].ref.block, m.id);
  const c2 = R.next(p, S, r2).steps.find((y) => y.key === 'check'); assert.equal(c2.state, 'todo'); assert.ok(c2.lines.includes('Door blocked by Table 1'));
  assert.equal(R.toReview(r).length, 0);
});

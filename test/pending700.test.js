/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved. */
/* 7.0.0: the pending measurements split in two by the engine. What is said to need no measuring is proved to need none: each such number is put wrong at random within the error
   it can have, and neither the shade of any day of the year nor the fit of a table may change. node --test test/pending700.test.js */
const test = require('node:test');
const assert = require('node:assert');
const { RP, site, rng } = require('./sites700.js');
const { cities: C, plan: PL, report: R, shade: SH, geo: G, layout: LY } = RP, S0 = PL.SETTINGS;

const outcome = (p, S) => { const r = R.evaluate(p, S), y = SH.yearCheck(r.W, r.tables, C.settings(p, S)); return JSON.stringify([r.ours.map((g) => [g.id, !!g.fit.ok]), y ? [y.days, y.panels, y.steps, y.periods] : null]); };
/* a number of the plan wrong by at most its margin, at random */
function wrong(p, x, r) {
  const q = PL.clone(p), b = q.blocks.find((y) => y.id === x.id), e = x.margin, u = () => (r() * 2 - 1) * e, S = S0, w = PL.world(p, S).by.get(x.id);
  if (x.what === 'height') { delete b.floors; b.h = Math.max(50, w.h + (r() < 0.5 ? e : u())); }
  else if (x.what === 'parapet') { b.par.h = Math.max(0, b.par.h + (r() < 0.5 ? e : u())); }
  else if (x.what === 'size') { if (b.pts) { const c = G.ccw(b.pts), d = [u(), u()], ed = [0, 1].map((i) => G.edge(c, i)); b.pts = c.map((v, i) => { const k = i === 1 || i === 2 ? d[0] : 0, m = i >= 2 ? d[1] : 0; return [v[0] + ed[0].d[0] * k + ed[1].d[0] * m, v[1] + ed[0].d[1] * k + ed[1].d[1] * m]; }); } else b.d = Math.max(50, b.d + u()); }
  else if (x.what === 'pos') {
    const a = r() * 6.283, d = Math.sqrt(r()) * e; let dx = Math.cos(a) * d, dy = Math.sin(a) * d;
    const ids = [b.id].concat(PL.descendants(q, b.id));
    // a neighbour never into our house
    if (!w.parent) { const H = PL.world(p, S).house; for (let i = 0; i < H.poly.length; i++) { const ed = G.edge(H.poly, i); if (w.poly.every((v) => (v[0] - ed.a[0]) * ed.n[0] + (v[1] - ed.a[1]) * ed.n[1] > -60)) { const gap = Math.min(...w.poly.map((v) => (v[0] - ed.a[0]) * ed.n[0] + (v[1] - ed.a[1]) * ed.n[1])), k = dx * ed.n[0] + dy * ed.n[1]; if (k < -gap) { dx -= ed.n[0] * (k + gap); dy -= ed.n[1] * (k + gap); } break; } } }
    PL.moveBy(q, ids, dx, dy);
  }
  return q;
}
// LONG=1: 80 houses (three minutes); else 10
const HOUSES = process.env.LONG ? 80 : 10;
test('7.0.0: the numbers called standard change neither the shade of any day nor a fit, however wrong they are, one by one and all at once', async () => {
  const ids = ['agra', 'chennai', 'delhi', 'mumbai', 'bengaluru', 'kolkata', 'bhopal', 'jaipur'];
  let standard = 0, required = 0, tries = 0, moved = 0, together = 0;
  for (let i = 0; i < HOUSES; i++) {
    const { p, S } = site(200 + i, { city: ids[i % 8], hand: i % 2 === 0 });
    if (i % 2) await LY.place(p, S, {});
    const res = R.evaluate(p, S); if (!res.count) continue;
    R.shadeOf(p, S, res);
    const q = R.pending(p, S, res), was = outcome(p, S), r = rng(9000 + i), std = q.standard.filter((x) => x.what !== 'door');
    // (the side of a door is a question, not a number: test/door700.test.js)
    assert.equal(q.required.filter((x) => x.what !== 'door').length + std.length, R.toMeasure(p, S, res).length);
    for (const x of std) { standard++; for (let k = 0; k < 4; k++) { tries++; assert.equal(outcome(wrong(p, x, r), S), was, 'house ' + (200 + i) + ': ' + x.label); } }
    // all of them wrong at once
    if (std.length > 1) for (let k = 0; k < 6; k++) { let w = p; for (const x of std) w = wrong(w, x, r); together++; assert.equal(outcome(w, S), was, 'house ' + (200 + i) + ', all standard values wrong at once'); }
    for (const x of q.required) { if (x.why === 'always' || x.what === 'door') continue; required++; for (let k = 0; k < 12; k++) if (outcome(wrong(p, x, r), S) !== was) { moved++; break; } }
  }
  // not everything is called required to be safe: most that is does change something when it is wrong
  assert.ok(standard > HOUSES * 5 && tries >= standard * 4 && together > HOUSES * 4, 'standard ' + standard); assert.ok(required > HOUSES, 'required ' + required); assert.ok(moved / required > 0.4, moved + ' of ' + required);
  console.log('# standard ' + standard + ', required ' + required + ', of these ' + moved + ' change the result in 12 random tries; ' + tries + ' wrong one by one, ' + together + ' times all at once');
});
test('7.0.0: always required: the facing, the walls of the roof, the surroundings; nothing pending on a measured site', async () => {
  const p = PL.newPlan(S0, {}); await LY.place(p, S0, {}); let res = R.evaluate(p, S0); R.shadeOf(p, S0, res); let q = R.pending(p, S0, res);
  assert.deepEqual(q.required.map((x) => [x.what, x.why]), [['facing', 'always'], ['walls', 'always'], ['open', 'always']]); assert.equal(q.standard.length, 0); assert.equal(q.n, 4);
  assert.equal(R.pending(p, S0, res), q);   // kept on the result
  R.shadeOf(p, S0, res); assert.equal(res.pending, undefined);
  p.site.faces = 180; p.site.facesHow = 'typed'; p.site.open = true; for (const i of [0, 1, 2, 3]) p.blocks[0].m['e' + i] = 1; await LY.place(p, S0, {}); res = R.evaluate(p, S0); R.shadeOf(p, S0, res); q = R.pending(p, S0, res); assert.equal(q.n, 0); assert.equal(q.required.length + q.standard.length, 0);
});
test('7.0.0: the usual row house: the tank and the low neighbour need no measuring, the headroom beside the table may', async () => {
  const p = PL.newPlan(S0, { l: 8840, w: 11890, floors: 2, measured: true, faces: 95, target: { kw: 5 } }), H = p.blocks[0]; p.site.facesHow = 'typed'; H.par = { h: 930, t: 115 }; H.m.par = 1;
  const m = PL.makeBlock(p, 'mumty', [1225, 9740], { on: H.id, l: 2450, w: 4300, h: 2350 }); m.m = { e0: 1, e1: 1, h: 1, pos: 1 }; p.blocks.push(m); const t = PL.makeBlock(p, 'tank', [1200, 10640], { on: m.id }); t.m = { pos: 1 }; p.blocks.push(t);
  const n = PL.makeBlock(p, 'neighbour', [0, 0], { floors: 2 }); n.pts = [[8955, 0], [18000, 0], [18000, 11890], [8955, 11890]]; n.how = 'floors'; n.m = { pos: 1 }; p.blocks.push(n);
  await LY.place(p, S0, {}); const res = R.evaluate(p, S0); R.shadeOf(p, S0, res); const q = R.pending(p, S0, res);
  assert.ok(res.count >= 8); assert.equal(q.required.length, 0, q.required.map((x) => x.label).join()); assert.deepEqual(q.standard.map((x) => x.what === 'door').sort(), [false, false, false, true]);   // (and the door of the headroom, which nobody looked at)
});
test('7.0.0: in slices as at once', async () => {
  const { p, S } = site(204, { city: 'agra', hand: true }), res = R.evaluate(p, S); R.shadeOf(p, S, res);
  const a = R.pending(p, S, res); res.pending = undefined; const b = await R.pendingLater(p, S, res, { pause: () => new Promise((ok) => setTimeout(ok, 0)) }); assert.deepEqual(b, a); assert.equal(res.pending, b);
});
/* a building set at a side of the house adjoins it until a gap is typed: that is not in the list of what is not measured, because the model says it as the side is answered, and because a gap
   nobody entered can only take shade away: as wide as our wall and as high, it reaches less of our roof the farther it stands */
test('7.0.0: a building at a side of the house adjoins it: not asked again, and a gap that was missed only takes shade away', async () => {
  let shaded = 0, less = 0;
  for (let i = 0; i < 24; i++) {
    const r = rng(500 + i), p = PL.newPlan(S0, { l: 7000 + Math.round(r() * 40) * 100, w: 9000 + Math.round(r() * 40) * 100, floors: 2, measured: true, faces: Math.floor(r() * 360), target: { kw: 3 } }), H = p.blocks[0];
    C.put(p, C.get(['agra', 'chennai', 'mumbai', 'delhi'][i % 4], S0)); H.par = { h: 900, t: 115 }; H.m.par = 1; p.site.facesHow = 'typed';
    const k = Math.floor(r() * 4), b = PL.makeBlock(p, 'neighbour', [0, 0]); b.pts = PL.besideWall(PL.world(p, S0), k, 0); b.side = { i: k, gap: 0 }; b.above = 1 + Math.floor(r() * 3); b.how = 'floors'; b.par = { h: 900, t: 115 }; p.blocks.push(b); PL.syncAbove(p, S0);
    await LY.place(p, S0, {}); const S = C.settings(p, S0), year = (q) => { const e = R.evaluate(q, S0), y = SH.yearCheck(e.W, e.tables, S); return y ? [y.days, y.panels, y.steps] : [0, 0, 0]; }, res = R.evaluate(p, S0), was = year(p);
    assert.ok(!R.toMeasure(p, S0, res).some((x) => x.id === b.id && x.what === 'pos'), 'the gap is not asked again');
    if (was[1]) shaded++;
    for (const gap of [300, 1000, 3000, 6000]) { const q = PL.clone(p), x = q.blocks.find((y) => y.id === b.id); x.side = { i: k, gap }; PL.keepSides(q, S0); const now = year(q); assert.ok(now[0] <= was[0] && now[1] <= was[1] && now[2] <= was[2], 'site ' + i + ', gap ' + gap + ': ' + now + ' after ' + was); if (now[2] < was[2]) less++; }
  }
  assert.ok(shaded >= 6 && less >= 10, [shaded, less].join());
});

/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved. */
/* 7.0.0, the second improvement round (28 Dec 2026): what nobody has entered is said; an area of stone or brick slab carries no column; the steel has room beside a headroom and stands over a shared parapet
   last, and is told; the height of a neighbour is the top of its parapet over our roof; the shade by its two levels, its causes by what they take. node --test test/second700.test.js */
const test = require('node:test');
const assert = require('node:assert');
const { RP } = require('./sites700.js');
const PL = RP.plan, SO = RP.solar, R = RP.report, LY = RP.layout, G = RP.geo, SH = RP.shade, S = PL.mergeDeep(PL.SETTINGS, {});
const lay = async (p) => { const o = await LY.place(p, S, {}), r = R.evaluate(p, S); R.shadeOf(p, S, r); return { o, r, n: r.count }; };
const add = (p, kind, c, k, m) => { const x = PL.makeBlock(p, kind, c, k); Object.assign(x, { m: { pos: 1, e0: 1, e1: 1, h: 1 } }, m || {}); p.blocks.push(x); return x; };
const beside = (p, i, up, gap) => { const b = PL.makeBlock(p, 'neighbour', [0, 0]); b.above = up; b.how = 'typed'; delete b.floors; b.par = { h: 900, t: 115 }; b.side = { i, gap: gap || 0 }; b.pts = PL.besideWall(PL.world(p, S), i, gap || 0, 9000); b.m = { pos: 1 }; p.blocks.push(b); PL.syncAbove(p, S); return b; };
// a row house with its headroom along the left wall, houses of the same height on both sides; mw: how wide the headroom is
function house(o) {
  o = o || {};
  const p = PL.newPlan(S, { l: o.l || 6100, w: o.w || 15240, floors: 2, faces: o.faces == null ? 190 : o.faces, measured: true, target: { kw: o.kw || 3 } }), H = p.blocks[0];
  RP.cities.put(p, RP.cities.get(o.city || 'agra', S)); H.par = { h: 900, t: 115 }; H.m = Object.assign({}, H.m, { par: 1 }); p.made = { r: 1, o: 1, a: 1 };
  const b = G.bbox(PL.world(p, S).house.inner), mw = o.mw || 2400;
  if (!o.bare) add(p, 'mumty', [b[0] + mw / 2, b[1] + 9000], { on: H.id, l: mw, w: 3800, h: 2600 });
  if (o.sides !== false) for (const i of [1, 3]) beside(p, i, 0);
  if (o.stone) { const y = add(p, o.stone, [(b[0] + b[2]) / 2, b[1] + 3000], { on: H.id, l: b[2] - b[0], w: 6000 }); y.along = 0; }
  return p;
}

test('nothing on the roof and that step not opened: said, and never "measured"; a plan of an earlier version is not asked', async () => {
  const p = house({ bare: true, sides: false }); delete p.made.o; p.site.open = true;
  const { r } = await lay(p), what = (q, x) => R.toMeasure(q, S, x || r).map((y) => y.what);
  assert.ok(what(p).includes('bare')); assert.ok(R.pending(p, S, r).required.some((x) => x.what === 'bare')); assert.equal(R.surveyed(p, S, r), false);
  assert.match(R.draftText(R.toMeasure(p, S, r)), /objects on the roof not entered/);
  // gone through and left empty, or with something on it: not asked
  const q = PL.clone(p); q.made.o = 1; const rq = R.evaluate(q, S); assert.ok(!what(q, rq).includes('bare'));
  const t = PL.clone(p); add(t, 'tank', [1500, 1500], { on: t.blocks[0].id }); assert.ok(!what(t, R.evaluate(t, S)).includes('bare'));
  const old = PL.clone(p); delete old.made; assert.ok(!what(old, R.evaluate(old, S)).includes('bare'));
});
test('the dimensions are called surveyed only when they are: the walls, the facing and what decides the shade and the fit', async () => {
  const p = house(), { r } = await lay(p); assert.equal(R.surveyed(p, S, r), true);
  const q = PL.clone(p); q.blocks[0].m = {}; const rq = R.evaluate(q, S); assert.equal(R.surveyed(q, S, rq), false);
  R.pending(q, S, rq); assert.equal(R.surveyed(q, S, rq), false);
});
test('the voltage of a power line is asked where the steel stands within the clearance of the highest one', async () => {
  const p = house({ sides: false }); p.site.open = true; await lay(p); const g = R.evaluate(p, S).ours[0], b = G.bbox(g.steelFoot || g.foot);
  const at = (far, m) => { const q = PL.clone(p), x = PL.makeBlock(q, 'powerline', [0, 0]); x.pts = [[b[2] + far, b[1] - 2000], [b[2] + far + 1000, b[1] - 2000], [b[2] + far + 1000, b[3] + 2000], [b[2] + far, b[3] + 2000]]; x.m = Object.assign({ pos: 1 }, m); q.blocks.push(x); const r = R.evaluate(q, S); R.shadeOf(q, S, r); return R.pending(q, S, r).required.filter((y) => y.what === 'kv'); };
  assert.equal(at(1500).length, 1); assert.equal(at(1500)[0].how, 'not selected'); assert.equal(at(1500, { kv: 1 }).length, 0); assert.equal(at(4000).length, 0);
  assert.equal(PL.lineOf({}).known, false); assert.equal(PL.lineOf({ kv: 33 }).known, true); assert.equal(PL.lineOf({ m: { kv: 1 } }).key, 'lt');
});
test('no column stands on an area of stone or brick slab; the panels may lie over it, and where the size has no other room fewer stand', async () => {
  for (const kind of ['slabstone', 'slabbrick']) {
    const p = house({ stone: kind, bare: true }), { r, n } = await lay(p), area = r.W.list.find((w) => w.kind === kind);
    assert.ok(n >= 6, kind + ': ' + n); assert.ok(r.ours.every((g) => g.fit.ok));
    for (const g of r.ours) for (const l of g.fit.legs.list) assert.ok(!G.overlap(l.sq, area.poly), kind + ': ' + l.name);
    // by hand onto it: refused, with its name
    const q = PL.clone(p); q.tables[0].cy = Math.round(area.c[1]); const f = R.evaluate(q, S).ours[0].fit; assert.ok(!f.ok); assert.match(f.why, /slab/);
  }
  // the size of the area is a measurement like any other
  const p = house({ stone: 'slabstone', bare: true }), y = p.blocks.find((x) => x.kind === 'slabstone'); y.m = { pos: 1, e0: 1 };
  assert.ok(R.toMeasure(p, S, R.evaluate(p, S)).some((x) => x.id === y.id && x.what === 'size'));
});
test('the steel of a table: room beside a headroom, never over the parapet of the next house while another place holds the size', async () => {
  let shared = 0, near = 0, n = 0;
  for (let k = 0; k < 12; k++) {
    const p = house({ l: 5200 + 190 * k, w: 11000 + 330 * ((k * 5) % 12), faces: (k * 53) % 360, mw: 2200 + 70 * (k % 4), kw: k % 2 ? 3 : 5, city: ['agra', 'pune', 'jaipur', 'chennai'][k % 4] });
    const { r } = await lay(p); if (!r.count) continue; n++;
    for (const g of r.ours) {
      if ((g.fit.walls || []).some((o) => o.by)) { shared++; assert.ok(r.issues.some((i) => i.ref && i.ref.table === g.id && /adjoins\. Confirm with the customer\.$/.test(i.text)), 'told'); }
      const rm = SO.roomOf(g, r.W, SO.TAPE - 0.5); if (rm && rm.steel) { near++; assert.ok(r.issues.some((i) => i.ref && i.ref.table === g.id && /^The structure of Table \d+ has \d+ mm clearance to /.test(i.text)) || SO.shiftable(p, g, r.W, S, r.tables), 'said'); }
    }
  }
  assert.ok(n >= 10 && shared <= 1 && near <= 1, n + ' houses, over a shared parapet ' + shared + ', steel nearer than 20 mm ' + near);
});
test('over the parapet of the next house by hand: named on the card, at Share and in the document, with how far', async () => {
  const p = house({ l: 7000, mw: 2400 }); await lay(p); const g = R.evaluate(p, S).ours[0], b = G.bbox(g.steelFoot || g.foot), H = R.evaluate(p, S).W.house;
  const q = PL.clone(p); q.tables = [q.tables[0]]; q.tables[0].cx += Math.round(H.bb[2] - 20 - b[2]); const r = R.evaluate(q, S), f = r.ours[0].fit, w = (f.walls || []).find((x) => x.by);
  assert.ok(f.ok, f.why); assert.ok(w && w.over > 0, JSON.stringify(f.walls)); assert.match(SO.fitText ? SO.fitText(r.ours[0]) : '', /neighbour|parapet|wall/i); assert.ok(R.toReview(r).some((i) => /shared with the right neighbour/.test(i.short)), JSON.stringify(R.toReview(r).map((i) => i.short)));
  // past the outer face of our house, onto theirs: refused
  q.tables[0].cx += 60; const z = R.evaluate(q, S).ours[0].fit; assert.ok(!z.ok); assert.match(z.why, /right neighbour/);
});
test('a number confirmed as it stood makes no new design; a changed one does', () => {
  const LK = require('../www/js/engine/link.js') && RP.link, p = house(), q = PL.clone(p), m = LK.mark(p, S); assert.equal(p.q, 2);
  q.blocks[0].m = {}; q.blocks[1].m = { h: 1 }; q.blocks[2].how = 'floors'; assert.equal(LK.mark(q, S), m);
  q.blocks[1].h += 100; assert.notEqual(LK.mark(q, S), m);
  const old = PL.clone(p); old.q = 1; const a = LK.mark(old, S); old.blocks[0].m = {}; assert.notEqual(LK.mark(old, S), a, 'a plan of an earlier version keeps the mark it had');
});
test('the height of a neighbour is the top of its parapet over our roof', () => {
  const p = house({ sides: false }), b = beside(p, 2, 2), W = PL.world(p, S), w = W.by.get(b.id);
  assert.equal(PL.topOver(w, W.house), Math.round(w.z1 + 900 - W.house.top)); assert.ok(PL.topOver(w, W.house) > 2 * 2700 + 900);
});
test('the year of a design in two levels, and its causes by what they take', async () => {
  // a tall house behind (to the south) shades several panels in winter, a tank one of them for a few minutes in summer
  const p = house({ faces: 10, sides: false, w: 12000 }); beside(p, 2, 3, 2000); const { r } = await lay(p), Q = PL.mergeDeep(S, RP.cities.settings(p, S)), y = SH.yearCheck(r.W, r.tables, Q);
  assert.equal(y.parts.reduce((a, x) => a + x.days, 0), y.days); assert.equal(y.parts[0].n, y.panels); if (y.parts[1]) assert.ok(y.parts[1].n <= y.panels / 2);
  const z = await SH.yearShade(r.W, r.tables, Q, {}), take = z.objects.filter((o) => !o.thin).map((o) => o.panels * o.minutes * o.days);
  assert.deepEqual(take, take.slice().sort((a, b) => b - a));
});

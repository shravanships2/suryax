/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved. */
/* 7.0.0, the first improvement round (28 Dec 2026): a size is called too big only after the other walls and true south were tried; Maximum is never under a size that stands; a civil block has room beside it
   where that costs nothing; the customer's line on the shade says what throws it, when, and what it takes; no hour ends in :60. node --test test/ways700.test.js */
const test = require('node:test');
const assert = require('node:assert');
const { RP } = require('./sites700.js');
const PL = RP.plan, SO = RP.solar, R = RP.report, LY = RP.layout, G = RP.geo, S = PL.mergeDeep(PL.SETTINGS, {});
// a row house: l along the front, w deep, inside the parapet; the headroom in a rear corner with a tank on it
function row(l, w, faces, city, o) {
  o = o || {};
  const p = PL.newPlan(S, { l, w, floors: 2, faces, measured: true, target: o.target === undefined ? { kw: 5 } : o.target }), H = p.blocks[0];
  p.solar.target = o.target === undefined ? { kw: 5 } : o.target;      // (null: Maximum; a new plan without one is of 3 kW)
  RP.cities.put(p, RP.cities.get(city, S)); H.par = { h: 900, t: 115 };
  const q = PL.world(p, S).house.inner, b = G.bbox(q), ml = o.ml || 2700, mw = o.mw || 4300, left = !o.right;
  const add = (kind, c, k, m) => { const x = PL.makeBlock(p, kind, c, k); Object.assign(x, { m: { pos: 1 } }, m || {}); p.blocks.push(x); return x; };
  const x0 = left ? b[0] + (o.gap || 0) : b[2] - ml - (o.gap || 0), m = add('mumty', [x0 + ml / 2, b[3] - mw / 2], { on: H.id, l: ml, w: mw, h: 2500 }, { m: { e0: 1, e1: 1, h: 1, pos: 1 } });
  add('tank', [x0 + ml / 2, b[3] - mw / 2], { on: m.id });
  if (o.more) o.more(p, add, b, H);
  return p;
}
const lay = async (p) => { const o = await LY.place(p, S, {}), r = R.evaluate(p, S); R.shadeOf(p, S, r); return { o, r, n: r.count, looks: [...new Set(r.ours.map((g) => Math.round(g.facing)))] }; };
// the house of the reviewer in Pune: headroom, tank, metal sheet roof, solar water heater
const pune = (o) => row(6700, 11800, 250, 'pune', Object.assign({ gap: 0, more: (p, add, b, H) => { add('shed', [b[2] - 1800, b[3] - 1500], { on: H.id, l: 3600, w: 3000, h: 2600 }); add('heater', [b[2] - 1500, b[1] + 1700], { on: H.id }); } }, o));

test('a size that comes short along the wall nearest the south is laid out along the other walls: the house in Pune takes 5 kW', async () => {
  const a = await lay(pune());
  assert.equal(a.n, 9); assert.ok(a.r.ours.every((g) => g.fit.ok)); assert.equal(a.o.why, '');
  assert.deepEqual(a.looks, [250]); assert.deepEqual(a.o.turned.ways, [250]); assert.ok(a.o.turned.first < 9, 'along the wall nearest the south: ' + a.o.turned.first);
  // and a plan that looks true south by the person's choice stays so
  const p = pune(); p.solar.facing = 'south'; const b = await lay(p); assert.ok(b.looks.every((f) => f === 180) && !b.o.turned);
});
test('Maximum is never under a size that stands on the same roof', async () => {
  for (const [l, w, f, c] of [[6700, 11800, 250, 'pune'], [6400, 10650, 128, 'agra'], [7000, 9500, 20, 'jaipur'], [8000, 12000, 180, 'chennai']]) {
    const most = await lay(row(l, w, f, c, { target: null }));
    for (const kw of [3, 5]) { const x = await lay(row(l, w, f, c, { target: { kw } })); assert.ok(x.n <= most.n, l + 'x' + w + ' ' + kw + ' kW: ' + x.n + ' against ' + most.n); }
  }
});
test('a number put right brings the panels back: the same plan is laid out the same', async () => {
  const p = pune(), a = await lay(p), key = JSON.stringify(p.tables.map((t) => [t.size, t.cx, t.cy, t.az]));
  const wide = pune({ mw: 7000 }), b = await lay(wide); assert.ok(b.n <= a.n);
  wide.blocks = pune().blocks; const c = await lay(wide);
  assert.equal(c.n, a.n); assert.equal(JSON.stringify(wide.tables.map((t) => [t.size, t.cx, t.cy, t.az])), key);
});
test('where the size stands but in more shade than a turn costs, the tables stand along the other wall; else they stay', async () => {
  // a taller building close to the wall in the south-west; without it they look along the wall nearest the south
  const o = { more: (p, add) => { const b = PL.makeBlock(p, 'neighbour', [0, 0]); b.above = 2; b.how = 'floors'; delete b.floors; b.side = { i: 0, gap: 0 }; b.pts = PL.besideWall(PL.world(p, S), 0, 0, 9000); b.m = { pos: 1 }; p.blocks.push(b); PL.syncAbove(p, S); } };
  const free = await lay(row(9000, 9000, 215, 'agra', { target: { kw: 3 } })), shut = await lay(row(9000, 9000, 215, 'agra', Object.assign({ target: { kw: 3 } }, o)));
  assert.deepEqual(free.looks, [215]); assert.ok(!free.o.turned);
  assert.equal(shut.n, free.n); if (shut.o.turned) assert.ok(shut.o.turned.more > 0.03, 'only for 3% more: ' + shut.o.turned.more);
});
test('the least room beside a civil block, by hand; tanks and what is moved easily are not in it', async () => {
  const p = row(9000, 9000, 180, 'agra', { target: { kw: 2 } }), W0 = PL.world(p, S); await lay(p);
  const t = p.tables[0], put = (dx, dy) => { const q = PL.clone(p); q.tables[0].cx = t.cx + dx; q.tables[0].cy = t.cy + dy; const r = R.evaluate(q, S); return { g: r.ours[0], r }; };
  // moved to the left wall until its first block has 30 from it
  const g0 = put(0, 0).g, left = Math.min(...g0.fit.legs.list.map((l) => Math.min(...l.sq.map((v) => v[0])))) - W0.house.bb[0] - 115;
  const a = put(-(left - 30), 0), rm = SO.roomOf(a.g, a.r.W);
  assert.ok(a.g.fit.ok, a.g.fit.why); assert.ok(rm && Math.abs(rm.d - 30) < 1.5 && rm.to.wall === 3, JSON.stringify(rm));
  assert.equal(SO.roomOf(a.g, a.r.W, 20), null); assert.ok(!a.r.issues.some((i) => /clearance/i.test(i.short || '')));
  assert.ok(!SO.roomOf(g0, W0));
});
test('a finished layout goes a little aside for that room, never for a panel in shade; where it cannot be shifted it is said once', async () => {
  let tight = 0, said = 0, n = 0;
  for (let k = 0; k < 14; k++) {
    const l = 5600 + 170 * k, w = 9200 + 230 * ((k * 5) % 14), p = row(l, w, (k * 47) % 360, ['agra', 'pune', 'jaipur', 'chennai'][k % 4], { right: k % 2, mw: 3900 + 60 * (k % 5) });
    const x = await lay(p); if (!x.n) continue; n++;
    // the same search without that last step: as many panels, no fewer units, no more shade on 21 December
    const keep = SO.roomOf; SO.roomOf = () => null; let y; try { y = await lay(row(l, w, (k * 47) % 360, ['agra', 'pune', 'jaipur', 'chennai'][k % 4], { right: k % 2, mw: 3900 + 60 * (k % 5) })); } finally { SO.roomOf = keep; }
    assert.equal(x.n, y.n); assert.ok(x.r.shade.decPanels <= y.r.shade.decPanels, 'shade of house ' + k); assert.ok(x.r.units == null || x.r.units > y.r.units * 0.998, 'units of house ' + k);
    for (const g of x.r.ours) { const r = SO.roomOf(g, x.r.W, SO.TAPE - 0.5); if (r) { tight++; if (!SO.shiftable(p, g, x.r.W, S, x.r.tables)) { said++; assert.ok(x.r.issues.some((i) => i.level === 'warn' && i.ref.table === g.id && /^Clearance \d+ mm at /.test(i.short)), 'said'); } else assert.ok(!x.r.issues.some((i) => /^Clearance/.test(i.short || '') && i.ref.table === g.id)); } }
  }
  assert.ok(n > 10 && tight <= 3, tight + ' of ' + n + ' houses with a block nearer than 20 mm, ' + said + ' said');
});
test('the shade as the customer reads it: what throws it, at which hours, what it takes; nobody is told of a unit where none is known', async () => {
  const p = pune(); for (const [i, up, gap] of [[1, 1, 1500], [3, 0, 0]]) { const b = PL.makeBlock(p, 'neighbour', [0, 0]); b.above = up; b.how = 'floors'; delete b.floors; b.par = { h: 900, t: 115 }; b.side = { i, gap }; b.pts = PL.besideWall(PL.world(p, S), i, gap, 9000); b.m = { pos: 1 }; p.blocks.push(b); } PL.syncAbove(p, S);
  const { r } = await lay(p), y = await RP.shade.yearShade(r.W, r.tables, PL.mergeDeep(S, RP.cities.settings(p, S)), {}); for (const o of y.objects) o.name = R.shadeName(r.W, r.tables, o.id);
  const L = R.clientLine(p, S, r, y), pc = Math.round(R.lossOf(r) * 100);
  assert.ok(!L.ok); assert.match(L.text, /^Up to \d of 9 panels partly shaded(, mostly)? by the right neighbour, before \d+(:\d\d)? (am|pm), (early|mid|late) [A-Z][a-z]+ to (early|mid|late) [A-Z][a-z]+\. Over the whole day shade takes \d+% of the year's units(, most of it [^.]+)?, already counted$/);
  assert.ok(L.text.includes(' takes ' + pc + '% of')); assert.match(L.short, /^Up to \d of 9 panels partly shaded, 9 am to 3 pm$/);
  // in a message: what throws it and what it takes, without the hours
  assert.match(L.brief, /^Up to \d of 9 panels partly shaded(, mostly)? by the right neighbour\. Over the whole day shade takes \d+% of the year's units(, most of it [^.]+)?, already counted$/);
  assert.ok(R.shareText(p, S, r, y, { kind: 'video', contact: {}, company: {} }).includes('\n\u26C5 ' + L.brief + '\n'));
  // without the annual analysis its days
  assert.match(R.clientLine(p, S, r, null).text, /^Up to \d of 9 panels partly shaded, \d+ [A-Z][a-z]{2} to \d+ [A-Z][a-z]{2}.*\. Over the whole day shade takes \d+% of the year's units(, most of it [^.]+)?, already counted$/);
  // one number for the loss: of the units, as the Generation sheet works it out
  assert.ok(Math.abs(R.lossOf(r) - (1 - r.gen.units / r.gen.dir)) < 1e-9);
  RP.cities.put(p, RP.cities.get('hyderabad', S)); const h = R.evaluate(p, S); R.shadeOf(p, S, h); assert.ok(!/units|NaN/.test(R.clientLine(p, S, h, null).text));
});
test('an hour is never :60', () => {
  for (let t = 0; t < 24; t += 1 / 60) for (const d of [0, 0.0083, -0.0083]) { const s = R.hourText(Math.max(0, t + d)); assert.ok(!/:60|NaN/.test(s) && /^\d{1,2}(:[0-5]\d)? (am|pm)$/.test(s), s); }
  assert.equal(R.hourText(11 + 59.9 / 60), '12 pm'); assert.ok(!/\bhourText = \(/.test(require('fs').readFileSync(require('path').join(__dirname, '../www/js/doc.js'), 'utf8')), 'the document has none of its own');
});

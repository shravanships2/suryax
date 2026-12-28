/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved. */
/* 7.0.0, the third improvement round (28 Dec 2026): half of a twin house in Ahmedabad. No two tables in one place, whichever way they lie; nothing past the line to the other owner, the civil blocks
   included; the shade in true hours, its parts and causes over the whole day; existing panels with a size of their own; numbers that agree. node --test test/third700.test.js */
const test = require('node:test');
const assert = require('node:assert');
const { RP, site } = require('./sites700.js');
const PL = RP.plan, SO = RP.solar, R = RP.report, LY = RP.layout, G = RP.geo, SH = RP.shade, LK = RP.link, S = PL.mergeDeep(PL.SETTINGS, {});
const lay = async (p, o) => { const x = await LY.place(p, S, Object.assign({ weigh: true }, o || {})), r = R.evaluate(p, S); R.shadeOf(p, S, r); return { x, r, n: r.count }; };
// the annual analysis, with the names as the app gives them
const annual = async (p, r) => { const y = await SH.yearShade(r.W, r.tables, PL.mergeDeep(S, RP.cities.settings(p, S)), {}); for (const o of y.objects.concat(y.whole)) o.name = R.shadeName(r.W, r.tables, o.id); return y; };
const B = [
  { id: 'b4', kind: 'mumty', on: 'b1', lift: 0, m: { at: [3, 0], e0: 1, e2: 1, e1: 1, e3: 1, h: 1, pos: 1 }, pts: [[4300, 4000], [7300, 4000], [7300, 8200], [4300, 8200]], h: 2500, door: { wall: 3, at: null, w: 900, out: true, hinge: 'l' } },
  { id: 'b41', kind: 'tank', on: 'b4', lift: 0, m: { at: [1, 0], pos: 1 }, cx: 5800, cy: 6100, d: 1100, h: 1250, litres: 1000, litresPicked: 1 },
  { id: 'b62', kind: 'tank', on: 'b4', lift: 0, m: { pos: 1 }, cx: 5800, cy: 7500, d: 1100, h: 1250, litres: 1000, litresPicked: 1 },
  { id: 'b78', kind: 'ac', on: 'b1', lift: 0, m: { at: [3, 0], pos: 1, e0: 1, e2: 1, e1: 1, e3: 1, h: 1 }, pts: [[480, 2500], [480, 3350], [150, 3350], [150, 2500]], h: 650 },
  { id: 'b274', kind: 'neighbour', on: null, lift: 0, m: { pos: 1, h: 1 }, pts: [[5800, 25150], [-150, 25150], [-150, 16150], [5800, 16150]], own: false, side: { i: 2, gap: 3000 }, par: { h: 900, t: 150 }, above: 0, how: 'typed' },
  { id: 'b328', kind: 'neighbour', on: null, lift: 0, m: { pos: 1, h: 1 }, pts: [[-10350, 13150], [-10350, -150], [-1350, -150], [-1350, 13150]], own: false, side: { i: 3, gap: 1200 }, par: { h: 900, t: 150 }, how: 'typed', floors: 3, over: 3200 },
];
// half of a twin house: 5,800 x 13,000, the brother's half past wall 2, one headroom on the line with two tanks. o: { kw, max, old: his old panels, bare: no headroom }
function twin(o) {
  o = o || {};
  const p = PL.newPlan(S, { l: 5800, w: 13000, floors: 2, faces: o.faces == null ? 200 : o.faces, measured: true, target: o.max ? { max: true } : { kw: o.kw || 4 } }), H = p.blocks[0];
  H.id = 'b1'; RP.cities.put(p, RP.cities.get(o.city || 'ahmedabad', S)); p.used = 'shared'; p.scope = 'roof'; p.q = 2; p.made = { t: 1, r: 1, o: 1, a: 1 };
  Object.assign(H, { par: { h: 900, t: 150, ks: ['open', null, null, null], hs: [1000, 0, null, null] }, cont: [0, 1, 0, 0] }); H.m = Object.assign({}, H.m, { par: 1 });
  p.blocks.push(...PL.clone(o.bare ? B.slice(3) : B)); PL.setSide(p, 0, 'road'); PL.setSide(p, 2, 'building'); PL.setSide(p, 3, 'building');
  if (o.old) p.tables.push({ id: 't109', ours: false, on: H.id, cx: 2898, cy: 10901, az: 0, rows: 1, cols: 4, portrait: true, skip: [], front: 400, back: 900, kind: 'low' });
  return p;
}
// what stands of a table on or over the roof: its steel with the glass, its civil blocks
const parts = (g) => g.fit.legs.list.reduce((a, l) => a.concat(l.sq), (g.steelFoot || g.foot).slice());

test('two shapes flush on both long sides share their space, whichever is asked first; side by side they do not', () => {
  const a = [[0, 0], [6000, 0], [6000, 2300], [0, 2300]], move = (q, x, y) => q.map((v) => [v[0] + x, v[1] + y]);
  for (const [x, y, want] of [[2000, 0, true], [-2000, 0, true], [0, 900, true], [0, 0, true], [6001, 0, false], [0, 2301, false], [-6001, 0, false], [5990, 0, true], [0, 2290, true]]) {
    assert.equal(G.overlap(a, move(a, x, y)), want, x + ', ' + y); assert.equal(G.overlap(move(a, x, y), a), want, 'the other way round: ' + x + ', ' + y);
  }
  // the smaller one inside the larger, flush on two sides; turned by a quarter; and an outline that is not convex
  assert.ok(G.overlap(a, [[1000, 0], [3000, 0], [3000, 2300], [1000, 2300]])); assert.ok(G.overlap([[2000, -500], [2900, -500], [2900, 2800], [2000, 2800]], a));
  const L = [[0, 0], [6000, 0], [6000, 3000], [3000, 3000], [3000, 6000], [0, 6000]];
  assert.ok(!G.overlap(L, [[3001, 3001], [6000, 3001], [6000, 6000], [3001, 6000]])); assert.ok(G.overlap(L, [[0, 1000], [6000, 1000], [6000, 2000], [0, 2000]]));
});
test('the twin house at every size: each table stands, none where another stands, nothing of ours past the dividing line', async () => {
  for (const o of [{ kw: 3 }, { kw: 4 }, { kw: 5 }, { kw: 8 }, { kw: 10 }, { max: true }, { kw: 4, old: 1 }, { max: true, old: 1 }]) {
    const p = twin(o), { r, n } = await lay(p), w = JSON.stringify(o); assert.ok(n > 0, w);
    for (const g of r.ours) {
      assert.ok(g.fit.ok, w + ' ' + g.name + ': ' + g.fit.why);
      for (const h of r.ours) if (h !== g) assert.ok(!G.overlap(g.steelFoot, h.steelFoot), w + ': ' + g.name + ' and ' + h.name);
      for (const q of parts(g)) assert.ok(q[0] <= 5800.5, w + ': ' + Math.round(q[0]));
      const e = SO.endsOf(g); assert.equal(e.length, 1); assert.ok(Math.abs(e[0].d - (5800 - Math.max(...parts(g).map((q) => q[0])))) < 1);
      assert.equal(!!g.fit.end, e[0].d < 300, w); if (g.fit.end) assert.match(SO.fitText(g), /, \d+ mm to the dividing line$/);
    }
    // the size said is the size that stands
    assert.equal(r.ours.reduce((a, g) => a + g.panels.filter((x) => !x.skip).length, 0), n, w);
  }
});
test('by hand 40 mm over the dividing line with a civil block: refused, by its mm', async () => {
  const p = twin({}), { r } = await lay(p), g = r.ours[0], over = Math.max(...parts(g).map((q) => q[0])), q = PL.clone(p); q.tables.find((t) => t.id === g.id).cx += Math.round(5800 - over + 40);
  const f = R.evaluate(q, S).ours.find((x) => x.id === g.id).fit; assert.ok(!f.ok); assert.match(f.why, /^Past the dividing line by \d+ mm$/); assert.ok(Math.abs(f.mm - 40) <= 1, String(f.mm));
});
test('random houses, 8 kW and the most that fits: every table stands, and none on another', async () => {
  const C = ['agra', 'jaipur', 'pune', 'delhi', 'lucknow', 'ahmedabad'];
  for (let i = 1; i <= 8; i++) {
    const { p } = site(400 + i, { city: C[i % 6], measured: true }); p.solar.target = i % 2 ? { max: true } : { kw: 8 }; if (i % 4 === 0) p.used = 'shared';
    const { r } = await lay(p); for (const g of r.ours) { assert.ok(g.fit.ok, i + ' ' + g.name + ': ' + g.fit.why); for (const h of r.ours) if (h !== g) assert.ok(!G.overlap(g.steelFoot, h.steelFoot), i + ': ' + g.name + ', ' + h.name); }
  }
});
test('the refusals asked first change no layout, only its time', async () => {
  const real = SO.refused, k = (p) => JSON.stringify(p.tables.map((t) => [t.size, t.az, t.cx, t.cy, t.skip]));
  try {
    for (const o of [{ kw: 8 }, { kw: 5, old: 1, faces: 143 }]) { const a = twin(o), b = PL.clone(a); SO.refused = real; await LY.place(a, S, { weigh: true }); SO.refused = () => () => false; await LY.place(b, S, { weigh: true }); assert.equal(k(a), k(b)); }
  } finally { SO.refused = real; }
});
test('panels past the outer wall: never in a layout of the app; one such layout only when it is asked for, with its mm', async () => {
  const p = twin({ old: 1 }), a = await lay(p); assert.ok(a.r.ours.every((g) => !g.fit.out.length));
  const q = twin({ old: 1 }), b = await lay(q, { out: true, all: true }), out = [].concat(...b.r.ours.map((g) => g.fit.out));
  assert.ok(b.r.ours.every((g) => g.fit.ok)); assert.ok(out.length && out.every((x) => x.mm > 0 && /front wall/.test(x.wall)), JSON.stringify(out)); assert.ok(b.r.units > a.r.units * 1.03, a.r.units + ' and ' + b.r.units);
  for (const g of b.r.ours) for (const v of parts(g)) assert.ok(v[0] <= 5800.5);
});

test('a shadow between the fifteen points of a panel is seen by its half cells; in Agra the fifteen decide, as in build 180', () => {
  const p = { o: [0, 0, 0], e1: [1134, 0, 0], e2: [0, 2278, 0], n: [0, 0, 1] }, up = [0, 0, 1], box = (x0, y0, x1, y1) => ({ poly: [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], bb: [x0, y0, x1, y1], z0: 1000, z1: 1100, id: 'a' });
  const small = [box(230, 300, 330, 500)], corner = [box(-100, -100, 150, 100)], none = [box(1200, 0, 1400, 500)];
  assert.equal(SH.inShade(SH.edgePoints(p), up, small), false); assert.equal(SH.inShade(SH.edgePoints(p, true), up, small), true); assert.equal(SH.shader(SH.edgePoints(p, true), up, small), 'a'); assert.equal(SH.shader(SH.edgePoints(p), up, small), null);
  for (const all of [false, true]) { assert.equal(SH.inShade(SH.edgePoints(p, all), up, corner), true); assert.equal(SH.inShade(SH.edgePoints(p, all), up, none), false); }
  // a panel that lies along the table has its cells along it
  const q = { o: [0, 0, 0], e1: [2278, 0, 0], e2: [0, 1134, 0], n: [0, 0, 1] }; assert.equal(SH.inShade(SH.edgePoints(q, true), up, [box(300, 230, 500, 330)]), true); assert.equal(SH.inShade(SH.edgePoints(q), up, [box(300, 230, 500, 330)]), false);
  for (const c of RP.cities.LIST) { const P = PL.newPlan(S, {}); RP.cities.put(P, RP.cities.get(c.id, S)); assert.equal(SH.everyCell(PL.world(P, S), S), c.id !== 'agra', c.id); }
  assert.equal(SH.everyCell(PL.world(PL.newPlan(S, {}), S), S), false, 'a plan without a city is one of Agra');
});
test('the minutes of a shade are its last moment less its first, and never past 3 pm', async () => {
  const p = twin({}), { r } = await lay(p), y = await annual(p, r), at = (t) => { const m = /(\d+)(?::(\d+))? (am|pm)/.exec(t); return ((Number(m[1]) % 12) + (m[3] === 'pm' ? 12 : 0)) * 60 + Number(m[2] || 0); };
  assert.ok(y.objects.length >= 1); let seen = 0;
  for (const o of y.objects) {
    const t = R.spanText(o, y), one = /^(before|after) /.exec(t); assert.ok(o.minutes > 0 && o.minutes <= (S.checkTo - S.checkFrom) * 60, o.name + ': ' + o.minutes);
    if (one) { seen++; assert.ok(o.minutes <= (one[1] === 'before' ? at(t) - S.checkFrom * 60 : S.checkTo * 60 - at(t)) + 0.1, o.name + ': ' + t + ', ' + o.minutes + ' min'); }
  }
  assert.ok(seen, 'one of them at an end of the check hours');
});
test('the shading loss and its parts: from 9 to 3, earlier and later, the sky that is hidden; they add up', async () => {
  const p = twin({}), { r } = await lay(p), c = R.cutOf(r), l = R.lossOf(r); assert.ok(Math.abs(c.early + c.mid + c.late + c.sky - 1) < 1e-9); assert.ok(l > 0.02);
  const t = R.lossParts(r, S), n = (t.match(/[\d.]+(?=%)/g) || []).map(Number); assert.match(t, /^9 am to 3 pm [\d.]+%, earlier and later [\d.]+%, sky hidden by surroundings [\d.]+%$/); assert.ok(Math.abs(n.reduce((a, v) => a + v, 0) - l * 100) < 0.2, t + ' of ' + l * 100);
});
test('the causes over the whole day: by what they take of the sun; the neighbour of the afternoon is said to be one', async () => {
  const p = twin({ old: 1 }), { r } = await lay(p), w = (await annual(p, r)).whole; assert.ok(w.length); for (let i = 1; i < w.length; i++) assert.ok(w[i - 1].w >= w[i].w - 1e-9);
  assert.ok(w.reduce((a, x) => a + x.w, 0) <= 1.02, JSON.stringify(w.map((x) => [x.id, x.w]))); const n = w.find((x) => x.id === 'b328'); assert.ok(n && n.w > 0.4, JSON.stringify(w.map((x) => [x.id, x.w])));
  assert.match(R.bandsText(n), /^after \d/); assert.match(R.wholeText(n), /after \d/);
});
test('the customer reads both: what is in shade from 9 to 3, and what the whole day takes', async () => {
  const p = twin({ old: 1 }), { r } = await lay(p), y = await annual(p, r), t = R.clientLine(p, S, r, y); assert.equal(t.ok, false);
  assert.match(t.short, /^Up to \d+ of \d+ panels partly shaded, 9 am to 3 pm$/); assert.match(t.whole, /^Over the whole day shade takes \d+% of the year's units, most of it (before 9 am and )?after 3 pm$/); assert.ok(t.text.endsWith(', already counted'));
  for (const k of ['short', 'whole', 'text', 'brief']) { assert.ok(!/[\u2013\u2014]/.test(t[k])); assert.ok(!/1,000 L/.test(t[k]), t[k]); }
  // an open roof: nothing but the thin line of the arrester, and that is what is named
  const q = PL.newPlan(S, { l: 9000, w: 12000, floors: 2, faces: 180, measured: true, target: { kw: 4 } }); RP.cities.put(q, RP.cities.get('agra', S)); q.site.open = true; const z = await lay(q), c = R.clientLine(q, S, z.r, await annual(q, z.r)); assert.equal(c.ok, true); assert.match(c.whole, /^(|The thin shadow line of the lightning arrester takes \d% of the year's units)$/);
});
test('two tanks of one size are told apart by a number of their own, a single one has its size', () => {
  const W = PL.world(twin({}), S), l = W.list.filter((w) => w.kind === 'tank').map((w) => w.label); assert.deepEqual(l, ['Water tank 1', 'Water tank 2']);
  const p = twin({}); p.blocks = p.blocks.filter((b) => b.id !== 'b62'); assert.equal(PL.world(p, S).list.find((w) => w.kind === 'tank').label, 'Water tank 1,000 L');
});
test('the design link carries the parts of the loss and the causes of the whole day, and the page says the same sentence', async () => {
  const p = twin({}), { r } = await lay(p), y = await annual(p, r), d = JSON.parse(JSON.stringify(LK.pack(p, S, r, { year: y, company: {} }))), u = LK.unpack(d);
  assert.equal(d.shade.cut.length, 4); assert.ok(d.year.whole.length && d.year.whole[0].name); assert.ok(u && u.year.whole.length === d.year.whole.length);
  assert.equal(R.clientLine(u.plan, u.S, u.res, u.year).whole, R.clientLine(p, S, r, y).whole);
});

test('existing panels: a size of their own from the start; another model for the new ones changes nothing of them; inside the walls wherever they were tapped', () => {
  const p = twin({}), W = PL.world(p, S), H = p.blocks[0];   // (the ids go on from plan to plan: the house is b1 here, what stands on it says so)
  for (const at of [[400, 12800], [2900, 6500], [5700, 12900], [200, 200]]) {
    const t = SO.theirNew(p, H.id, at, 0, 4); assert.equal(t.L, p.solar.L); assert.equal(t.W, p.solar.W); assert.equal(t.std, 1);
    SO.holdIn(p, t, W, 300); const f = SO.shape(p, t, W).foot, q = W.house.inner, b = G.bbox(q), m = G.bbox(f);
    assert.ok(m[0] >= b[0] + 298 && m[1] >= b[1] + 298 && m[2] <= b[2] - 298 && m[3] <= b[3] - 298, at + ': ' + m.map(Math.round));
    p.tables = [t]; const g = () => R.evaluate(p, S).tables[0], a = g(); assert.equal(a.pl, p.solar.L);
    const L0 = p.solar.L; p.solar.L = 2384; p.solar.W = 1303; const c = g(); assert.equal(c.pl, a.pl); assert.equal(c.pw, a.pw); assert.deepEqual(c.foot.map((v) => v.map(Math.round)), a.foot.map((v) => v.map(Math.round))); p.solar.L = L0; p.solar.W = a.pw;
  }
  // of a plan of before (no size on the table): as it was
  const o = twin({ old: 1 }), g = R.evaluate(o, S).tables.find((x) => !x.ours); assert.equal(g.pl, o.solar.L); assert.equal(g.pw, o.solar.W);
});
test('the headroom\'s door, never looked at, is a standard value on a plan of 7.0; measured it is not, and a plan of before is not asked', async () => {
  const p = twin({}); delete p.blocks.find((b) => b.kind === 'mumty').door; const { r } = await lay(p), l = R.pending(p, S, r).standard.filter((x) => x.what === 'door' || /^door:/.test(x.key || '')); assert.equal(l.length, 1); assert.match(l[0].how, /assumed at the /);
  const q = PL.clone(p); q.blocks.find((b) => b.kind === 'mumty').door = { wall: 3 }; assert.equal(R.pending(q, S, R.evaluate(q, S)).standard.filter((x) => /^door:/.test(x.key || '')).length, 0);
  const o = PL.clone(p); delete o.q; assert.equal(R.pending(o, S, R.evaluate(o, S)).standard.filter((x) => /^door:/.test(x.key || '')).length, 0);
});
test('the two distances of a card keep their places, whichever is the shorter', () => {
  const H = PL.world(twin({}), S).house, ds = (d0, d3) => [{ i: 0, d: d0, e: G.edge(H.inner, 0) }, { i: 3, d: d3, e: G.edge(H.inner, 3) }].sort((a, b) => a.d - b.d);
  assert.deepEqual(PL.onCard(ds(500, 900), H).map((d) => d.i), [0, 3]); assert.deepEqual(PL.onCard(ds(1500, 900), H).map((d) => d.i), [0, 3]); assert.deepEqual(PL.onCard([], H), []);
});

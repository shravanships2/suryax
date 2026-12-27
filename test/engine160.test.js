/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved. */
/* 6.16.0 (Bharat, 22 Dec 2026): the sun and the shade checked against a second method, the half cells and their wiring,
   the units by SolarSquare's formula, tables of 4 to 20 panels in hot dip and ZAM, the best position.
   node --test test/engine160.test.js */
const test = require('node:test');
const assert = require('node:assert');
for (const f of ['units', 'geo', 'sun', 'kit', 'profiles', 'types', 'looks', 'cities', 'plan', 'solar', 'la', 'equip', 'shade', 'layout', 'report', 'elec', 'examples']) require('../www/js/engine/' + f + '.js');
const { plan: PL, report: R, layout: LY, solar: SO, shade: SH, examples: X, kit: K, types: T, sun: SUN, geo: G, elec: E } = globalThis.RP;
const S = PL.SETTINGS;
const rad = (d) => (d * Math.PI) / 180, deg = (r) => (r * 180) / Math.PI;
const near = (a, b, e, m) => assert.ok(Math.abs(a - b) <= e, (m || '') + ' ' + a + ' against ' + b);
const run = (p) => { const r = R.evaluate(p, S); R.shadeOf(p, S, r); return r; };
const open = async (id) => { const p = X.build(id, S); if (p.solar.mode === 'auto') await LY.place(p, S, {}); return { p, r: run(p) }; };
const P = { L: 2278, W: 1134, T: 35 };

/* ---------- the sun and the shade test, by a second method (docs/archive/prototypes/fixes-plan/accuracy2.js) ---------- */
test('6.21.0: the sun against the NREL Solar Position Algorithm: within 0.001 degrees, with the bending by the air', () => {
  // month, day, hour (IST), bearing, height: NREL's own (pvlib, nrel_numpy; 170 m, 993 hPa, 25 degrees); all the year: tools/look/sun-check.py
  const nrel = [[6, 21, 7.5, 75.4350, 25.3831], [6, 21, 9, 83.1755, 45.0165], [6, 21, 12, 128.9295, 84.1818], [6, 21, 15, 273.2058, 53.7516], [6, 21, 17, 283.7399, 27.4203], [12, 21, 7.5, 119.2472, 4.6306], [12, 21, 9, 132.2656, 20.7835], [12, 21, 12, 175.2864, 39.2557], [12, 21, 15, 221.9372, 25.7672], [12, 21, 17, 240.5258, 4.9759], [3, 21, 7.5, 97.3879, 14.5089], [3, 21, 9, 109.8881, 33.9288], [3, 21, 12, 166.3121, 62.4160], [3, 21, 15, 240.6573, 44.1644], [3, 21, 17, 260.2301, 19.0399]];
  for (const [m, d, h, az, el] of nrel) { const p = SUN.at({ lat: 27.18, lon: 78.01, tz: 5.5 }, 2026, m, d, h); near(p.az, az, 0.004, 'bearing ' + m + '-' + d + ' ' + h); near(p.el, el, 0.001, 'height ' + m + '-' + d + ' ' + h); assert.ok(p.el > p.el0 && p.el - p.el0 < 0.2); }
});
test('6.16.0: the sun\'s place against the Astronomical Almanac: within 0.02 degrees all year at Agra', () => {
  const almanac = (utcMs, lat, lon) => {
    const n = utcMs / 86400000 + 2440587.5 - 2451545.0, L = rad(280.460 + 0.9856474 * n), g = rad(357.528 + 0.9856003 * n);
    const lam = L + rad(1.915) * Math.sin(g) + rad(0.020) * Math.sin(2 * g), eps = rad(23.439 - 0.0000004 * n);
    const ra = Math.atan2(Math.cos(eps) * Math.sin(lam), Math.cos(lam)), dec = Math.asin(Math.sin(eps) * Math.sin(lam));
    const ha = rad((((18.697374558 + 24.06570982441908 * n) % 24) * 15 + lon) % 360) - ra, ph = rad(lat);
    const el = Math.asin(Math.sin(ph) * Math.sin(dec) + Math.cos(ph) * Math.cos(dec) * Math.cos(ha));
    return { el: deg(el), az: (deg(Math.atan2(-Math.sin(ha), Math.tan(dec) * Math.cos(ph) - Math.sin(ph) * Math.cos(ha))) + 360) % 360 };
  };
  // el0: without the bending by the air, which the Almanac's short way leaves out
  let mEl = 0, mAz = 0, n = 0;
  for (let t = Date.UTC(2026, 0, 1); t < Date.UTC(2027, 0, 1); t += 1800000) {
    const a = SUN.position(t, 27.18, 78.01), b = almanac(t, 27.18, 78.01);
    if (a.el < 5) continue;
    mEl = Math.max(mEl, Math.abs(a.el0 - b.el)); mAz = Math.max(mAz, Math.abs(((a.az - b.az + 540) % 360) - 180) * Math.cos(rad(a.el))); n++;
  }
  assert.ok(n > 7000 && mEl < 0.02 && mAz < 0.02, 'elevation ' + mEl.toFixed(4) + ', direction ' + mAz.toFixed(4) + ' at ' + n + ' times');
});
test('6.16.0: the edge of a wall\'s shadow against height over tangent: within 1 mm', () => {
  for (const H of [900, 3200, 6400]) for (const el of [15, 25, 39.4, 60]) {
    const poly = [[-10000, 0], [10000, 0], [10000, 150], [-10000, 150]], s = [0, -Math.cos(rad(el)), Math.sin(rad(el))], cs = [{ poly, z0: 0, z1: H, bb: G.bbox(poly), id: 'w' }], want = H / Math.tan(rad(el));
    let lo = 0, hi = want * 2 + 1000;
    for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (SH.blocked([0, 150 + m, 0], s, cs)) lo = m; else hi = m; }
    near(lo, want, 1, H + ' high, sun ' + el);
  }
});
test('6.16.0: the day\'s facts of 21 December at Agra', () => {
  const d = SH.daylight(S.location, '12-21');
  near(d.rise, 7 + 5 / 60, 0.06); near(d.set, 17 + 27 / 60, 0.1);   // 6.21.0: seen through the air it is up five minutes earlier
  let best = 0, at = 0;
  for (let h = 11; h <= 13.5; h += 1 / 60) { const e = SH.sunAt(S.location, 180, '12-21', h).el; if (e > best) { best = e; at = h; } }
  near(best, 39.4, 0.1); near(at, 12 + 16 / 60, 0.04);
});

/* ---------- a panel by its half cells and their wiring ---------- */
// one 8-panel table on a wide empty roof facing south, and a thin plate that shades what we say
function bare(target) {
  const p = PL.newPlan(S, { l: 30000, w: 30000, floors: 1, faces: 180 });
  p.solar.target = target || { panels: 8 };
  return p;
}
test('6.16.0: half cells: six groups a panel, 144 or 132 cells, the farthest from the middle first; in landscape too', () => {
  const panel = (w, l) => ({ o: [0, 0, 0], e1: [w, 0, 0], e2: [0, l, 0], n: [0, 0, 1] });
  const g = SH.cellGroups(panel(1134, 2278));
  assert.equal(g.length, 6); assert.deepEqual(g.map((x) => x.length), [24, 24, 24, 24, 24, 24]);
  assert.equal(SH.cellGroups(panel(1303, 2384)).reduce((a, x) => a + x.length, 0), 132);
  // the lower half's first string: its first two columns, its lower twelve rows
  assert.ok(g[0].every((q) => q[0] < 1134 / 3 && q[1] < 2278 / 2)); assert.ok(g[5].every((q) => q[0] > (1134 * 2) / 3 && q[1] > 2278 / 2));
  near(g[0][0][1], 2278 / 48, 1, 'the row at the edge first');
  const ls = SH.cellGroups(panel(2278, 1134));
  assert.ok(ls[0].every((q) => q[1] < 1134 / 3 && q[0] < 2278 / 2), 'landscape: a half is a half of the length');
});
test('6.16.0: the shade of a year: what a strip of shade along the low edge takes, by the wiring', async () => {
  const p = bare(); await LY.place(p, S, {});
  const open0 = run(p);
  near(open0.shade.score, 1, 0.015, 'nothing round it (the arrester\'s thin line only)');
  // the same roof with a long wall 3,000 south of the table's low edge, 4,500 high
  const g = open0.ours[0], y0 = Math.min(...g.foot.map((v) => v[1]));
  const q = PL.clone(p);
  q.blocks.push({ id: 'wx', kind: 'wall', on: q.blocks[0].id, cx: g.t.cx, cy: Math.round(y0 - 3000), l: 14000, w: 230, h: 4500, az: 0, m: {} });
  q.solar.mode = 'hand'; q.la = [];
  const r = run(q), res = R.evaluate(q, S);
  assert.ok(r.ours[0].fit.ok, r.ours[0].fit.why);
  const rows = r.shade.panels.get(g.id), low = rows.filter((x) => x.i < g.cols), high = rows.filter((x) => x.i >= g.cols);
  const mean = (a) => a.reduce((s, x) => s + x.loss, 0) / a.length;
  assert.ok(mean(low) > 0.03 && mean(high) < mean(low), 'the front row loses, the rear row less: ' + mean(low) + ', ' + mean(high));
  // the shaded area alone (six points, direct sun, as before 6.16.0) sees much less of it
  const all = SH.casters(res.W, res.tables, {}), suns = SH.times(S.location, 'year').map((t) => Object.assign({}, t, { s: SH.vec(t.p.az, t.p.el, res.W.faces) }));
  let area = 0;
  for (const x of res.ours[0].panels.filter((z) => z.r === 0)) {
    const tot = new Float64Array(12), lit = new Float64Array(12);
    for (const t of suns) { const c = x.n[0] * t.s[0] + x.n[1] * t.s[1] + x.n[2] * t.s[2]; if (c <= 0) continue; for (const Q of SH.samples(x, 3, 2)) { tot[t.m] += t.dni * c; lit[t.m] += t.dni * c * (1 - SH.shadeAt(Q, t.s, all)); } }
    let a = 0, b = 0; for (let m = 0; m < 12; m++) { a += SH.MONTH_KWH[m] * SH.BEAM_SHARE[m] * (1 - lit[m] / tot[m]); b += SH.MONTH_KWH[m]; }
    area += a / b / g.cols;
  }
  assert.ok(mean(low) > area, 'by its wiring ' + mean(low) + ', by its area ' + area);
});
test('6.16.0: the half-cell count beside the six points of before, on the nine examples', async () => {
  const before = { house: 0.983, sixkw: 0.993, free: 0.987, lshape: 0.991, things: 0.989, tight: 0.986, colony: 0.982, most: 0.997, big: 0.991 };
  for (const id of X.ids().filter((x) => before[x])) {
    const { r } = await open(id);
    assert.ok(r.ours.every((g) => g.fit.ok), id);
    assert.ok(r.shade.score <= before[id] + 0.004 && r.shade.score > before[id] - 0.06, id + ': ' + r.shade.score + ' against ' + before[id]);
  }
});
test('6.16.0: the Sun map of a roof gives a spot what the sun and the sky give it, one by one', async () => {
  const p = X.build('colony', S), W = PL.world(p, S), surf = LY.roofs(W)[0], az = LY.directions(p, surf, W)[0];
  const g = SO.shape(p, SO.makeTable(p, surf.id, surf.c, az, null, null, '2x4'), W), n = [Math.sin(g.tilt) * Math.sin(g.a), -Math.sin(g.tilt) * Math.cos(g.a), Math.cos(g.tilt)];
  const z = g.base + g.front0, m = await SH.roofMap(W, [], surf, { S, normal: n, zLo: z, zHi: g.base + g.back0, step: 250 });
  const all = SH.casters(W, [], {}), suns = SH.times(S.location, 'year').map((t) => Object.assign({}, t, { s: SH.vec(t.p.az, t.p.el, W.faces) }));
  const c = (d) => Math.max(0, n[0] * d[0] + n[1] * d[1] + n[2] * d[2]), mk = SH.MONTH_KWH.reduce((a, b) => a + b, 0), tot = new Float64Array(12);
  for (const t of suns) tot[t.m] += t.dni * c(t.s);
  let k = 0, lo = 1, hi = 0;
  for (let q = 0; q < m.nx * m.ny; q += 41) {
    if (!m.in[q]) continue;
    const i = q % m.nx, Q = [m.bb[0] + i * 250, m.bb[1] + ((q - i) / m.nx) * 250, z];
    let beam = 0; for (const t of suns) if (c(t.s) > 0) beam += ((SH.MONTH_KWH[t.m] * SH.BEAM_SHARE[t.m]) / mk) * ((t.dni * c(t.s)) / tot[t.m]) * SH.shadeAt(Q, t.s, all);
    const lost = 1 - m.sun[0][q];
    assert.ok(lost >= beam - 1e-3 && lost <= beam + 0.46, 'the sun\'s part and the sky\'s: ' + lost + ', ' + beam);
    lo = Math.min(lo, m.sun[0][q]); hi = Math.max(hi, m.sun[0][q]); k++;
  }
  assert.ok(k > 25 && hi > 0.95 && lo < 0.7, 'a crowded roof has good places and bad ones: ' + lo + ' to ' + hi);
});

/* ---------- the units: SolarSquare's formula, then this roof ---------- */
test('6.16.0: units a year = kW x 1,310 for Uttar Pradesh, by their months; then the tilt, the facing and the shade', async () => {
  assert.equal(S.unitsPerKwp, 1310);
  const { p, r } = await open('house');
  near(r.gen.base, 3.48 * 1310, 0.01); near(r.gen.dir / r.gen.base, SH.directionFactor(12.4, 180, S.location), 0.004);
  near(r.gen.units, r.units, 1e-6); near(r.units, r.gen.dir * r.shade.score, 45);
  near(r.unitsMonth.reduce((a, b) => a + b, 0), r.units, 1e-6);
  // their own figures for their systems of 2, 3, 4, 5 and 10 kW in Uttar Pradesh
  for (const [kw, units] of [[2, 2620], [3, 3930], [4, 5240], [5, 6550], [10, 13100]]) near(kw * S.unitsPerKwp, units, 0.01);
  // Arka's summary, the message and the units of each table come from the same count
  near(r.ours.reduce((a, g) => a + g.units, 0), r.units, 1e-6);
  assert.match(R.message(p, S, r), new RegExp('about ' + (Math.round(r.units / 10) * 10).toLocaleString('en-IN') + ' units a year'));
});
test('6.16.0: the range while heights are not measured, and What if a neighbour builds a floor', async () => {
  const { p, r } = await open('colony'), was = JSON.stringify(p);
  const g = R.rangeOf(p, S, r);
  assert.ok(g && g.n === 3 && g.units[0] < r.units && g.units[1] > r.units && g.access[0] < r.shade.score, JSON.stringify(g));
  // measured by tape: no range
  const q = PL.clone(p); for (const b of q.blocks) if (b.kind === 'neighbour') b.how = 'tape';
  assert.equal(R.rangeOf(q, S, run(q)), null);
  const w = R.whatIf(p, S, r);
  assert.equal(w.list.length, r.W.roots.filter((x) => x.kind === 'neighbour').length);
  for (const x of w.list) assert.ok(x.units <= r.units + 1e-6 && x.dec >= r.shade.decPanels && x.floorH === 3200);
  assert.ok(w.all.units < Math.min(...w.list.map((x) => x.units)));
  assert.equal(JSON.stringify(p), was, 'nothing in the plan changes');
});

/* ---------- tables of 4 to 20 panels, in both of his types ---------- */
test('6.16.0: every table of 4 to 20 panels, in hot dip and in ZAM alike', () => {
  for (const t of [T.ASK_HDG, T.ASK_ZAM]) {
    const kit = T.toKit(t), list = K.tablesOf(kit, t.coat, 1134);
    assert.deepEqual(list.map((x) => x.slots), [4, 6, 8, 10, 12, 14, 16, 18, 20], t.name);
    assert.deepEqual(list.map((x) => x.key), ['2x2', '2x3', '2x4', '2x5', '2x3+2x3', '2x4+2x3', '2x4+2x4', '2x5+2x4', '2x5+2x5'], t.name);
    for (const x of list) for (const key of x.ways) {
      const g = K.geom(kit, key, P, K.CIVIL), z = K.sizeOf(kit, key);
      assert.equal(g.count, x.slots, key);
      assert.ok(g.purlinPast > 85 && g.purlinPast < 95, key + ': the purlins end ' + g.purlinPast + ' past the glass on both sides');
      near(g.us[0] + g.line / 2, z.lead != null ? z.lead : K.leadOf(kit, z), 1e-9, key); assert.ok(g.us[g.us.length - 1] < g.line / 2 && g.us[0] > -g.line / 2, key);
      for (let i = 0; i + 1 < g.us.length; i++) assert.ok(g.us[i + 1] - g.us[i] >= K.SHARE, key + ': two frames never closer than ' + K.SHARE);
      // the panels bear on every purlin line, and every bay but a joint's is braced
      assert.equal(K.members(g).filter((m) => m.type === 'rear').length, K.baysOf(z).filter((b) => b.rear).length, key);
    }
  }
  assert.deepEqual(K.setName('2x5+2x4'), '18-panel table (10-panel and 8-panel sets joined)');
  assert.deepEqual(K.setName('2x4+2x4+2x2'), '20-panel table (two 8-panel sets and one 4-panel set joined)');
  // more than 20 panels, or six sets, are not one table
  assert.equal(K.sizeOf(K.KIT, '2x5+2x5+2x3'), null);
});
test('6.16.0: a frame two sets share is counted once in the parts list, as it stands', () => {
  const kit = T.toKit(T.ASK_HDG), a = K.bom(kit, '2x4+2x4', { panels: 16 }), g = K.geom(kit, '2x4+2x4', P, K.CIVIL);
  assert.equal(g.frames, 5); assert.equal(a.rafters, 5); assert.deepEqual(a.columns, { 1800: 5, 2400: 5 }); assert.equal(a.blocks, 10); assert.equal(a.anchors, 40); assert.equal(a.spare, 1);
  assert.deepEqual(a.purlins, { 2470: 16 }); assert.deepEqual(a.rear, { 2575: 4 });
  assert.equal(a.m8, 16 * 4 + 3 * 4 * 4, 'the panels, and three joints on each of the four lines');
  assert.equal(K.bom(kit, '2x5+2x5', { panels: 20 }).spare, 0);
});
test('6.16.0: a table whose frames stand off its middle: its blocks, its fit, its cable', async () => {
  const p = bare({ panels: 14 });
  await LY.place(p, S, {});
  const r = R.evaluate(p, S), g = r.ours[0];
  assert.equal(K.panelsOfKey(g.size), 14); assert.ok(g.fit.ok, g.fit.why); assert.equal(g.count, 14);
  const xs = g.legs.map((l) => g.local([l.x, l.y])[0]);
  const bx = g.blockFoot.map((q) => g.local(q)[0]);
  near(Math.min(...bx), Math.min(...xs) - g.kg.civil.l / 2, 1); near(Math.max(...bx), Math.max(...xs) + g.kg.civil.l / 2, 1);
  // Fit check gives the same table the same place to stand, either way round
  const W = r.W, f = LY.fitsHere(p, S, W, W.house, '2x4+2x3', 0, []), m = LY.fitsHere(p, S, W, W.house, '2x3+2x4', 0, []);
  assert.ok(f.ok && m.ok); assert.equal(f.playU, m.playU);
});
test('6.16.0: settings kept before: his two types offer the four sets, joined or not; the plans of before are not "changed"', () => {
  const old = T.clone(T.DEFAULTS);
  for (const t of old) { t.sets['2x2'].alone = true; t.sets['2x4'].offered = false; }
  delete old[1].sets['2x5']; old[0].frame.A = 2700;
  T.upgrade15(old);
  for (const t of old) { assert.deepEqual(T.offered(t), ['2x2', '2x3', '2x4', '2x5'], t.name); assert.ok(!t.sets['2x2'].alone); }
  assert.equal(old[0].frame.A, 2700, 'a number he typed stays');
  const kit = T.toKit(T.ASK_HDG), was = T.clone(kit); was.sizes['2x2'].alone = true;
  assert.ok(T.sameKit(kit, was));
  assert.equal(S.version, 18);   // 7.0.0: the company's settings come from Arka (17), the notes of the structure types name no person (18)
});

/* ---------- the best position ---------- */
test('6.16.0: Best position moves a table to where it makes the most; there it stays', async () => {
  const { p } = await open('house');
  const auto = run(p).units, q = PL.clone(p), t = q.tables.find((x) => x.ours !== false);
  // put in the shade of the taller neighbour, as a person might
  t.cx = 4500; t.cy = 6000; q.solar.mode = 'hand';
  const r0 = run(q), b = await LY.best(q, S, {});
  assert.equal(b.moved, 1); assert.ok(b.after > b.before);
  Object.assign(t, b.tables[0]);
  const r1 = run(q);
  assert.ok(r1.ours[0].fit.ok); assert.ok(r1.units > r0.units * 1.03, r0.units + ' to ' + r1.units); near(r1.units, auto, auto * 0.004, 'as good as Auto layout');
  assert.equal((await LY.best(q, S, {})).moved, 0, 'nothing better is found again');
  // no other place of the roof makes more: a grid over it, every 500 mm
  let most = 0;
  for (let x = 1500; x <= 7500; x += 500) for (let y = 1500; y <= 10500; y += 500) { const z = PL.clone(q), u = z.tables.find((k) => k.ours !== false); u.cx = x; u.cy = y; const rz = R.evaluate(z, S); if (!rz.ours[0].fit.ok || (rz.ours[0].fit.out || []).length) continue; R.shadeOf(z, S, rz); most = Math.max(most, rz.units); }
  assert.ok(r1.units >= most * 0.996, 'found ' + r1.units + ', the best of the grid ' + most);
});
test('6.16.0: a table by hand keeps its set, its column height and its empty places; one that does not fit is placed', async () => {
  const { p } = await open('house');
  const q = PL.clone(p), t = q.tables.find((x) => x.ours !== false);
  Object.assign(t, { cx: 4500, cy: 6000, extra: 300, skip: [0, 5] }); q.solar.mode = 'hand';
  const b = await LY.best(q, S, { ids: [t.id] });
  assert.equal(b.moved, 1); assert.equal(b.tables[0].size, t.size); assert.equal(b.tables[0].skip.length, 2);
  Object.assign(t, b.tables[0]); assert.ok(R.evaluate(q, S).ours[0].fit.ok); assert.equal(t.extra, 300);
  Object.assign(t, { cx: -3000, cy: -3000 });
  assert.ok(!R.evaluate(q, S).ours[0].fit.ok);
  const c = await LY.best(q, S, { ids: [t.id] });
  assert.equal(c.moved, 1); Object.assign(t, c.tables[0]); assert.ok(R.evaluate(q, S).ours[0].fit.ok);
});
test('6.16.0: the best position counts the panels the customer already has on the house', async () => {
  const p = X.build('s7', S); await LY.place(p, S, {});
  const q = PL.clone(p), u = q.tables.find((x) => x.ours !== false);
  // close to the west of the old panels: they lie in its shade on winter afternoons
  u.cx = 3200; u.cy = 6600; q.solar.mode = 'hand';
  assert.ok(R.evaluate(q, S).ours[0].fit.ok);
  const b = await LY.best(q, S, {});
  assert.equal(b.moved, 1); assert.ok(b.old && b.old[0] < 0.9 && b.old[1] > 0.94, 'the old panels get more of their sun: ' + b.old);
  assert.ok(b.after >= b.before, 'and ours no less');
});
test('6.16.0: a new table goes to the best free place, beside the ones there', async () => {
  const p = bare({ panels: 8 }); await LY.place(p, S, {});
  const r = R.evaluate(p, S), n = await LY.spot(p, S, r.W, ['2x3'], { surfs: [r.W.house.id] });
  assert.ok(n && n.t.size === '2x3' && n.access > 0.985, JSON.stringify(n && n.access));
  const q = PL.clone(p); q.tables.push(Object.assign({}, n.t, { id: 't99' })); q.solar.mode = 'hand';
  const r2 = run(q);
  assert.ok(r2.ours.every((g) => g.fit.ok)); assert.equal(r2.shade.decPanels, 0);
});
test('6.16.0: how many panels the tables of a type carry, by the width of the panel', () => {
  for (const t of S.types) {
    const kit = T.toKit(t);
    assert.deepEqual(K.carried(kit, kit.type.coat, 1134), [4, 6, 8, 10], t.id);
    assert.deepEqual(K.carried(kit, kit.type.coat, 1303), [2, 4, 6, 8], t.id);
  }
  assert.deepEqual(K.carried(K.KIT, 'hdg', 1134), [6, 8, 10], 'a plan of before keeps the sets of its own kit');
});

/* ---------- the words and the links that name something elsewhere ---------- */
const fs = require('node:fs'), path = require('node:path'), at = (f) => path.join(__dirname, '..', f);
test('7.0.0: every sentence on the screen that names a part of Company settings names one that is there, and none says App settings', () => {
  const pages = require('../www/js/company.js').PARTS.map((p) => p[1]).concat('Column spacing');
  assert.ok(pages.includes('Structure types') && pages.includes('Design PDF and video') && pages.length >= 12, pages.join());
  const bad = [];
  for (const f of fs.readdirSync(at('www/js')).filter((x) => x.endsWith('.js') && x !== 'elecui.js')) {      // (the Electrical layout is not touched without his word: three of its lines still say App settings)
    const code = fs.readFileSync(at('www/js/' + f), 'utf8').replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, ''));
    code.split('\n').forEach((l, i) => {
      l = l.replace(/(^|\s)\/\/ .*$/, '');
      for (const m of l.matchAll(/Company settings, ([A-Z][A-Za-z ]+)/g)) if (!pages.some((n) => m[1].startsWith(n))) bad.push(f + ' ' + (i + 1) + ': ' + m[1]);
      if (/App settings/.test(l)) bad.push(f + ' ' + (i + 1) + ': App settings');
    });
  }
  assert.deepEqual(bad, []);
});
test('every page of tools/screens.txt is one the phone app takes (MainActivity refuses other signs and opens the login)', () => {
  const rule = /path\.matches\("(.+?)"\)/.exec(fs.readFileSync(at('android/app/src/main/java/in/stgreenenergy/roofplanner/MainActivity.java'), 'utf8'))[1];
  const lines = fs.readFileSync(at('tools/screens.txt'), 'utf8').split('\n').filter((l) => l.trim() && l[0] !== '#').map((l) => l.trim().split(/\s+/));
  assert.ok(lines.length > 50);
  // 6.20.0: a fourth word is what the emulator waits for in the log
  assert.deepEqual(lines.filter((l) => l.length < 3 || l.length > 4 || !new RegExp('^' + rule + '$').test(l[1]) || !(Number(l[2]) > 0)).map((l) => l[0]), []);
});

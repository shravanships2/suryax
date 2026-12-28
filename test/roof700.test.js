/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved. */
/* 7.0.0, M2: the roof only plan gives the shade of the full plan to the last digit; heights above our roof; roof types that take no panels; what was placed by its compass direction
   keeps it. LONG=1: 200 houses instead of 40 for the first. */
const test = require('node:test'), assert = require('node:assert');
const { RP, site, rng } = require('./sites700.js');
const PL = RP.plan, G = RP.geo, SO = RP.solar, SH = RP.shade, R = RP.report, LY = RP.layout, CITIES = RP.cities.LIST.map((c) => c.id);

/* a large roof of our own for a small system: the house of site(), three times as large, more on it, its tables where a layout would put them */
function large(seed) {
  const r = rng(seed * 104729 + 5), V = (a, b) => Math.round((a + (b - a) * r()) / 10) * 10, S = PL.mergeDeep(PL.SETTINGS, {}), L = V(13000, 22000), B = V(15000, 27000), fl = 1 + Math.floor(r() * 5);
  const p = PL.newPlan(S, { l: L, w: B, floors: fl, measured: true, faces: Math.floor(r() * 360), target: { kw: 3 } }), H = p.blocks[0], city = CITIES[seed % CITIES.length];
  RP.cities.put(p, RP.cities.get(city, S));
  H.par = { h: V(600, 1300), t: 115 };
  const add = (kind, at, q, more) => { const b = PL.makeBlock(p, kind, at, q); Object.assign(b, more || {}); p.blocks.push(b); return b; };
  // where the tables stand: a corner of the roof, a side of it, or somewhere in the middle
  const cx = [V(2600, 3600), L - V(2600, 3600), L / 2 + V(-1500, 1500)][Math.floor(r() * 3)], cy = [V(3000, 4200), B - V(3000, 4200), B / 2 + V(-2000, 2000)][Math.floor(r() * 3)];
  const far = (l, w) => { for (let k = 0; k < 60; k++) { const at = [V(l / 2, L - l / 2), V(w / 2, B - w / 2)]; if (Math.abs(at[0] - cx) > 3000 + l / 2 || Math.abs(at[1] - cy) > 3200 + w / 2) return at; } return null; };
  for (const [kind, n, l, w, h] of [['mumty', 1 + (r() < 0.4), 2600, 4200, V(2200, 2900)], ['room', r() < 0.4, 3600, 3000, V(2500, 3200)], ['tank', 2, 1200, 1200, null], ['stand', r() < 0.6, 1200, 1200, null], ['ac', 2, 900, 900, null], ['heater', r() < 0.3, 2000, 1400, null], ['wall', r() < 0.3, 3000, 230, V(900, 3200)]]) {
    for (let k = 0; k < Number(n); k++) { const at = far(l, w); if (!at) continue; const b = add(kind, at, Object.assign({ on: H.id }, h ? { l, w, h } : {})); if (kind === 'mumty' && r() < 0.8) add('tank', G.centroid(b.pts), { on: b.id }); }
  }
  if (r() < 0.4) { const at = far(6000, 5000); if (at) p.tables.push({ id: 'old1', ours: false, on: H.id, cx: at[0], cy: at[1], az: 0, rows: 2, cols: 4, portrait: true, skip: [], front: V(600, 2400), back: V(2500, 3400), kind: 'raised' }); }
  const poly = PL.world(p, S).house.poly;
  for (let i = 0; i < 4; i++) {
    if (r() < 0.3) continue;
    const e = G.edge(poly, i), gap = r() < 0.5 ? 0 : V(1000, 9000), f = Math.max(1, fl + Math.floor(r() * 5) - 1), deep = V(8000, 14000), at = (s, d) => [e.a[0] + e.d[0] * s + e.n[0] * d, e.a[1] + e.d[1] * s + e.n[1] * d];
    const b = add('neighbour', [0, 0], { floors: f }); b.pts = G.ccw(G.round([at(0, gap), at(e.len, gap), at(e.len, gap + deep), at(0, gap + deep)])); b.how = 'floors'; if (r() < 0.8) b.par = { h: 1000, t: 115 };
    if (r() < 0.5) { const n = add('mumty', G.centroid(b.pts), { on: b.id }); add('tank', G.centroid(n.pts), { on: n.id }); }
  }
  if (r() < 0.5) { const a = r() * 6.283, d = Math.hypot(L, B) / 2 + V(2500, 7000); add('tree', [L / 2 + Math.cos(a) * d, B / 2 + Math.sin(a) * d], { d: V(3000, 6000), h: V(5000, 22000) }); }
  if (r() < 0.2) { const a = r() * 6.283, d = V(18000, 40000); add('tower', [L / 2 + Math.cos(a) * d, B / 2 + Math.sin(a) * d], {}, { h: V(18000, 40000) }); }
  p.solar.mode = 'hand';
  for (let k = 0; k < 40 && p.tables.filter((t) => t.ours).length < 1 + (seed % 2); k++) {
    const t = SO.makeTable(p, H.id, [cx + V(-900, 900) + (k > 20 ? V(-3000, 3000) : 0), cy + V(-900, 900) + (k > 20 ? V(-3000, 3000) : 0)], [0, 90, 180, 270][Math.floor(r() * 4)], null, null, ['2x2', '2x3'][Math.floor(r() * 2)]);
    t.locked = 'pos'; p.tables.push(t);
    const g = R.evaluate(p, S).ours.find((x) => x.id === t.id);
    if (!g || !g.fit.ok || (g.fit.out || []).length) p.tables.pop();
  }
  return { p: PL.normalise(p, S), S };
}
/* the same site mapped as a roof only plan, by the rule of the app: the part round the tables, everything in it, and outside it only what is taller than the low edge of the panels;
   the neighbours by their height above our roof; the edges of the roof that are out of the part not measured at all */
function mapped(p, S, o) {
  const res = R.evaluate(p, S), H = res.W.house, q = PL.clone(p), h = q.blocks[0], n = (res.ours.map((g) => (g.steelFoot || g.foot))).flat(), bb = G.bbox(n), inn = G.bbox(H.inner), M = 600;
  const near = 1500, box = [bb[0] - M, bb[1] - M, bb[2] + M, bb[3] + M], c = [box[1] - inn[1] > near, inn[2] - box[2] > near, inn[3] - box[3] > near, box[0] - inn[0] > near].map((x) => (x ? 1 : 0));
  const b = [c[3] ? Math.round(box[0]) : inn[0], c[0] ? Math.round(box[1]) : inn[1], c[1] ? Math.round(box[2]) : inn[2], c[2] ? Math.round(box[3]) : inn[3]];
  h.pts = [[b[0], b[1]], [b[2], b[1]], [b[2], b[3]], [b[0], b[3]]]; q.scope = 'roof'; if (c.some(Boolean)) h.cont = c;
  const low = Math.min(...res.ours.map((g) => Math.min(...g.panels.map((x) => Math.min(...x.corners.map((v) => v[2]))))));
  const tall = (w) => w.z1 + (w.par ? w.par.h : 0) > low || w.kids.some((id) => tall(res.W.by.get(id)));
  const inPart = (w) => G.overlap(w.poly, h.pts) || G.polyDist(w.poly, h.pts) < 500;
  const keep = new Set([h.id]);
  for (const w of res.W.list) { if (w.id === H.id) continue; let r0 = w; while (r0.parent && r0.parent !== H.id) r0 = res.W.by.get(r0.parent); if (tall(r0) || (w.own && inPart(r0))) keep.add(w.id); }
  q.blocks = q.blocks.filter((x) => keep.has(x.id));
  q.tables = q.tables.filter((t) => t.ours || (() => { const g = res.tables.find((x) => x.id === t.id); return Math.max(...g.panels.flatMap((x) => x.corners.map((v) => v[2]))) > low || G.polyDist(g.foot, h.pts) < 500; })());
  const top = PL.ourTopOf(p, PL.mergeDeep(S, { floorH: p.floorH }));
  for (const x of q.blocks) if (x.kind === 'neighbour' && !x.on) { const w = res.W.by.get(x.id), d = (w.z1 - top) / p.floorH; delete x.floors; delete x.h; if (Math.abs(d - Math.round(d)) < 1e-9) x.above = Math.round(d); else x.over = w.z1 - top; }
  if (o && o.floors) h.floors = o.floors;
  if (o && o.shift) for (const x of q.blocks) { if (x.pts) x.pts = x.pts.map((v) => [v[0] + o.shift[0], v[1] + o.shift[1]]); else { x.cx += o.shift[0]; x.cy += o.shift[1]; } }
  if (o && o.shift) for (const t of q.tables) { t.cx += o.shift[0]; t.cy += o.shift[1]; }
  return { q: PL.normalise(q, S), kept: q.blocks.length, all: p.blocks.length, cont: c };
}
function result(p, S) {
  const r = R.shadeOf(p, S, R.evaluate(p, S)), y = R.yearOf(p, S, r);
  return { count: r.count, fits: r.ours.map((g) => g.fit.ok), dec: r.shade.decPanels, score: r.shade.score, units: r.units, month: r.unitsMonth, days: y && y.days, panels: y && y.panels, periods: y && y.periods, minutes: y && y.minutes, line: R.mainLine(p, S, r).text,
    each: r.ours.map((g) => r.shade.panels.get(g.id).map((x) => [x.decAt.length, x.loss, x.sky])) };
}

test('7.0.0: a roof only plan gives the result of the full plan of the same site, to the last digit, in 18 cities', () => {
  const N = process.env.LONG ? 200 : 40;
  let done = 0, shaded = 0, kept = 0, all = 0, sides = 0;
  for (let k = 1; done < N && k < N * 3; k++) {
    const { p, S } = large(k);
    if (!p.tables.some((t) => t.ours)) continue;
    const m = mapped(p, S), a = result(p, S), b = result(m.q, S);
    assert.deepStrictEqual(b, a, 'site ' + k);
    if (k % 4 === 0) {      // entered from its own corner, and with another number of floors under it (a tree is measured from the ground): the same to a billionth, the same words
      const c = result(mapped(p, S, { shift: [-m.q.blocks[0].pts[0][0], -m.q.blocks[0].pts[0][1]], floors: m.q.blocks.some((x) => x.kind === 'tree' || x.kind === 'tower') ? 0 : 1 + (k % 5) }).q, S);
      assert.ok(Math.abs(c.score - a.score) < 1e-9 && c.dec === a.dec && c.days === a.days && c.panels === a.panels && c.line === a.line && c.fits.every(Boolean), 'site ' + k + ' from its own corner');
      if (a.units != null) assert.ok(Math.abs(c.units - a.units) < 1e-6, 'units of site ' + k);
    }
    done++; if (a.days) shaded++; kept += m.kept; all += m.all; sides += m.cont.reduce((x, y) => x + y, 0);
  }
  assert.ok(done >= N, 'sites ' + done);
  assert.ok(shaded > N / 4, 'sites with shade ' + shaded);
  console.log('# ' + done + ' sites, ' + shaded + ' with shade, blocks mapped ' + kept + ' of ' + all + ', sides where the roof goes on ' + sides);
});

test('7.0.0: our own floors do not change what a building above our roof throws; from the ground they did', () => {
  const S = PL.mergeDeep(PL.SETTINGS, {}), make = (own, above) => {
    const p = PL.newPlan(S, { l: 9000, w: 12000, floors: own, measured: true, faces: 180, target: { kw: 3 } }), H = p.blocks[0];
    H.par = { h: 900, t: 115 };
    const b = PL.makeBlock(p, 'neighbour', [0, 0], { floors: 4 }); b.pts = [[9115, 0], [18000, 0], [18000, 12000], [9115, 12000]]; if (above != null) { b.above = above; delete b.floors; } p.blocks.push(b);
    const t = SO.makeTable(p, H.id, [4500, 5000], 0, null, null, '2x3'); t.locked = 'pos'; p.tables.push(t); p.solar.mode = 'hand';
    return PL.normalise(p, S);
  };
  const above = [1, 2, 3, 5].map((n) => result(make(n, 2), S)), ground = [1, 2, 3].map((n) => result(make(n, null), S));
  for (const x of above) { assert.equal(x.days, above[0].days); assert.equal(x.dec, above[0].dec); assert.ok(Math.abs(x.units - above[0].units) < 1e-6); }
  assert.ok(above[0].days > 0);
  assert.ok(ground[0].days !== ground[2].days || Math.abs(ground[0].units - ground[2].units) > 1);
  // G+1 with a building two floors above: the same solids as that building counted from the ground, 4 floors
  assert.deepStrictEqual(result(make(2, 2), S), ground[1]);
  // a reader that knows floors only finds the number beside it
  const p = make(2, 2); PL.syncAbove(p, S); assert.equal(p.blocks[1].floors, 4); assert.equal(p.blocks[1].above, 2);
  p.blocks[0].floors = 3; PL.syncAbove(p, S); assert.equal(p.blocks[1].floors, 5);
  p.blocks[1].over = 1250; delete p.blocks[1].above; PL.syncAbove(p, S); assert.equal(p.blocks[1].h, 3 * 3200 + 1250); assert.equal(p.blocks[1].floors, undefined);
});

test('7.0.0: tables stay in the part that was mapped, by hand and by the layout; the part changes nothing of a plan without one', async () => {
  const S = PL.mergeDeep(PL.SETTINGS, {}), p = PL.newPlan(S, { l: 7000, w: 6500, floors: 4, measured: true, faces: 180, target: { kw: 3 } }), H = p.blocks[0];
  H.par = { h: 900, t: 115 }; H.cont = [0, 1, 1, 0]; p.scope = 'roof'; PL.normalise(p, S);
  const W = PL.world(p, S);
  assert.deepEqual(W.house.use, [[0, 0], [7000, 0], [7000, 6500], [0, 6500]]);
  assert.deepEqual(G.bbox(W.house.poly).map(Math.round), [-115, -115, 13000, 12500]);
  assert.deepEqual(W.house.par.edges.map((e) => e.h), [900, 0, 0, 900]);
  await LY.place(p, S, {});
  const r = R.evaluate(p, S);
  assert.equal(r.count, 6);
  for (const g of r.ours) { assert.ok(g.fit.ok); for (const q of g.steelFoot) assert.ok(q[0] <= 7001 && q[1] <= 6501); }
  const t = p.tables[0]; t.cx += 3000; assert.match(R.evaluate(p, S).ours[0].fit.why, /^Beyond the area in use at the right side by [\d,]+ mm$/);
  // a thing 9 m off, past the part: it stands on the roof, measured from the walls and not from the line
  const m = PL.makeBlock(p, 'mumty', [1500, 14000], { on: H.id, l: 3000, w: 2600 }); p.blocks.push(m);
  const W2 = PL.world(p, S), w = W2.by.get(m.id);
  assert.equal(PL.misfit(W2, w), null);
  assert.ok(W2.house.bb[3] > 15300);
  const d = PL.wallDists(W2, w); assert.deepEqual(d.map((x) => x.i).sort(), [0, 3]); assert.deepEqual(d.map((x) => x.d).sort((a, b) => a - b), [0, 12700]);
  // a building beyond the line: its gap from the line, and the roof does not run into it
  const nb = PL.makeBlock(p, 'neighbour', [0, 0], { floors: 6 }); nb.pts = [[10500, -115], [19000, -115], [19000, 9000], [10500, 9000]]; p.blocks.push(nb);
  const W3 = PL.world(p, S); assert.deepEqual(PL.wallDists(W3, W3.by.get(nb.id)).map((x) => [x.i, x.d]), [[1, 3500]]); assert.ok(W3.house.bb[2] <= 10500);
  // the part made longer: what is measured from the walls stays, also what stands near the line
  const tank = PL.makeBlock(p, 'tank', [6200, 900], { on: H.id }); p.blocks.push(tank);
  const old = H.pts.map((v) => v.slice()); H.pts = [[0, 0], [8000, 0], [8000, 6500], [0, 6500]]; PL.followWalls(p, H.id, old);
  assert.deepEqual([tank.cx, tank.cy], [6200, 900]);
});

test('7.0.0: full house to roof only and back: nothing is lost, the tables stay', () => {
  for (let k = 1; k <= 12; k++) {
    const { p, S } = large(k); if (!p.tables.some((t) => t.ours)) continue;
    const a = result(p, S), q = PL.clone(p), W = PL.world(p, S);
    PL.toRoofOnly(q, S); PL.normalise(q, S);
    assert.equal(q.scope, 'roof'); assert.equal(q.blocks.length, p.blocks.length); assert.equal(q.tables.length, p.tables.length);
    const b = result(q, S); assert.deepStrictEqual(b, a, 'roof only ' + k);
    assert.ok(q.use && G.inside(R.evaluate(q, S).ours[0].steelFoot, q.use.pts, 1));
    PL.toFullHouse(q, S); PL.normalise(q, S); assert.deepStrictEqual(result(q, S), a);
    assert.deepEqual(q.blocks, p.blocks); assert.equal(q.scope, undefined); assert.equal(q.use, undefined);
    // from a part with two sides open to the whole roof, by the distances to its edges
    const m = mapped(p, S).q; if (!m.blocks[0].cont) continue;
    const bb = G.bbox(W.house.inner), u = G.bbox(m.blocks[0].pts), past = [u[1] - bb[1], bb[2] - u[2], bb[3] - u[3], u[0] - bb[0]];
    PL.toFullHouse(m, S, past); PL.normalise(m, S);
    assert.deepEqual(G.bbox(PL.world(m, S).house.inner).map(Math.round), bb.map(Math.round)); assert.equal(m.blocks[0].cont, undefined);
    const c = result(m, S); assert.deepStrictEqual([c.dec, c.days, c.units, c.score], [a.dec, a.days, a.units, a.score]);
  }
});

test('7.0.0: the facing corrected later: a tree read at 140 degrees stays at 140, a building at its wall stays at the wall', () => {
  const S = PL.mergeDeep(PL.SETTINGS, {}), p = PL.newPlan(S, { l: 9000, w: 12000, floors: 2, faces: 180 });
  const nb = PL.makeBlock(p, 'neighbour', [0, 0], { floors: 3 }); nb.pts = PL.besideWall(PL.world(p, S), 1, 0); nb.side = { i: 1, gap: 0 }; p.blocks.push(nb);
  const tree = PL.makeBlock(p, 'tree', [0, 0]); p.blocks.push(tree);
  const put = PL.atFromHouse(PL.world(p, S), 5000, 140, PL.world(p, S).by.get(tree.id)); tree.cx = put[0]; tree.cy = put[1]; tree.dir = { d: 5000, b: 140 };
  const bird = PL.makeBlock(p, 'tree', [-9000, 3000]); p.blocks.push(bird);
  assert.equal(PL.setFaces(p, 200, S), 1);
  const at = PL.fromHouse(PL.world(p, S), PL.world(p, S).by.get(tree.id));
  assert.ok(Math.abs(at.bearing - 140) < 0.1 && Math.abs(at.d - 5000) < 5, JSON.stringify(at));
  assert.deepEqual([bird.cx, bird.cy], [-9000, 3000]); assert.ok(tree.dir);
  // the parapet typed later puts the outer face out by its thickness: the building at the wall goes with it
  p.blocks[0].par = { h: 900, t: 230 }; assert.equal(PL.keepSides(p, S), 1); assert.equal(G.bbox(nb.pts)[0], 9230); assert.equal(PL.keepSides(p, S), 0);
  PL.moveBy(p, [nb.id], 500, 0); assert.equal(nb.side, undefined);
});

test('7.0.0: stone slab, metal sheet and clay tile roofs: no panels, one line, the flat part beside keeps its own', async () => {
  const S = PL.mergeDeep(PL.SETTINGS, {});
  for (const [key, line] of [['stone', 'Stone slab roof: no structure available, no panels placed.'], ['sheet', 'Metal sheet roof: no structure available, no panels placed.'], ['tile', 'Clay tile roof: no structure available, no panels placed.']]) {
    const p = PL.newPlan(S, { l: 9000, w: 12000, floors: 1, measured: true, faces: 180, target: { kw: 3 } }); p.blocks[0].roof = key; PL.normalise(p, S);
    const got = await LY.place(p, S, {});
    assert.equal(got.placed, 0); assert.equal(got.why, line); assert.equal(R.roofText(p, S, R.evaluate(p, S)), line);
    p.tables.push(Object.assign(SO.makeTable(p, p.blocks[0].id, [4500, 6000], 0, null, null, '2x2'), { locked: 'pos' }));
    assert.equal(R.evaluate(p, S).ours[0].fit.why, line);
    p.tables = [];
    const up = PL.makeBlock(p, 'part', [4500, 9000], { on: null, l: 7000, w: 6000 }); up.pts = [[9500, 0], [17500, 0], [17500, 8000], [9500, 8000]]; up.floors = 1; p.blocks.push(up);
    const again = await LY.place(p, S, {});
    assert.equal(again.placed, 6); assert.ok(p.tables.every((t) => t.on === up.id)); assert.equal(R.roofText(p, S, R.evaluate(p, S)), '');
  }
  assert.equal(PL.roofLine('concrete'), '');
});

/* a ray against the triangles of what is drawn: the shade of a sloping roof is the shade of the solid a person sees */
function meshHit(P0, s, P) {
  const tri = [], fan = (pts) => { for (let k = 1; k + 1 < pts.length; k++) tri.push([pts[0], pts[k], pts[k + 1]]); };
  P.faces.tops.forEach((f) => fan(f.pts)); P.faces.ends.forEach(fan); P.pieces.forEach((p) => fan(p.map((q) => [q[0], q[1], P.z0])));
  for (const [a, b, c] of tri) {
    const e1 = b.map((v, i) => v - a[i]), e2 = c.map((v, i) => v - a[i]), h = [s[1] * e2[2] - s[2] * e2[1], s[2] * e2[0] - s[0] * e2[2], s[0] * e2[1] - s[1] * e2[0]], det = e1[0] * h[0] + e1[1] * h[1] + e1[2] * h[2];
    if (Math.abs(det) < 1e-9) continue;
    const t0 = P0.map((v, i) => v - a[i]), u = (t0[0] * h[0] + t0[1] * h[1] + t0[2] * h[2]) / det; if (u < 0 || u > 1) continue;
    const q = [t0[1] * e1[2] - t0[2] * e1[1], t0[2] * e1[0] - t0[0] * e1[2], t0[0] * e1[1] - t0[1] * e1[0]], v = (s[0] * q[0] + s[1] * q[1] + s[2] * q[2]) / det; if (v < 0 || u + v > 1) continue;
    if ((e2[0] * q[0] + e2[1] * q[1] + e2[2] * q[2]) / det > 1e-3) return true;
  }
  return false;
}
test('7.0.0: the shade of a sloping roof is that of the solid as drawn: one slope, two, a hip, slanted walls, an L', () => {
  const S = PL.mergeDeep(PL.SETTINGS, {}), r = rng(77);
  let rays = 0, hit = 0;
  for (let k = 0; k < 120; k++) {
    const p = PL.newPlan(S, { l: 8000, w: 9000, floors: 1, faces: 180 }), b = PL.makeBlock(p, 'slope', [15000, 5000], { l: 3000 + r() * 5000, w: 3000 + r() * 5000, a: r() * 3 });
    b.roof = r() < 0.5 ? 'tile' : 'sheet'; b.pitch = { form: ['one', 'two', 'four'][k % 3], dir: Math.floor(r() * 4) }; if (r() < 0.5) b.pitch.rise = 400 + r() * 2500; if (r() < 0.3) b.pitch.eave = r() * 600;
    if (k % 5 === 0) b.pts = b.pts.map((v) => [v[0] + r() * 900, v[1] + r() * 900]);
    if (k % 7 === 0) b.pts = [[12000, 0], [18000, 0], [18000, 4000], [15000, 4000], [15000, 7000], [12000, 7000]];
    p.blocks.push(b);
    const W = PL.world(p, S), x = W.extra.find((q) => q.kind === 'pitch'), cs = SH.casters(W, [], {}).filter((c) => c.id === x.id), P = x.pitch;
    assert.ok(x && cs.length); assert.ok(P.z1 > P.z0);
    const rise = P.rise; if (P.form !== 'four' && k % 5) assert.ok(Math.abs(P.z1 - W.by.get(b.id).z1 - rise) < (P.form === 'one' ? P.planes[0].k * P.eave + 1 : 1), P.form + ' ' + (P.z1 - W.by.get(b.id).z1) + ' ' + rise);
    // rays aimed at the solid and just past it
    for (let j = 0; j < 60; j++) {
      const az = r() * 6.283, el = 0.1 + r() * 1.3, s = [Math.cos(el) * Math.sin(az), Math.cos(el) * Math.cos(az), Math.sin(el)], q = [x.bb[0] - 400 + r() * (x.bb[2] - x.bb[0] + 800), x.bb[1] - 400 + r() * (x.bb[3] - x.bb[1] + 800), P.z0 + r() * (P.z1 - P.z0) * 1.1], t = 2000 + r() * 6000, P0 = q.map((v, i) => v - s[i] * t);
      if (P0[2] > P.z0) continue;
      const a = SH.shadeAt(P0, s, cs) > 0.5, m = meshHit(P0, s, P);
      rays++; if (a) hit++;
      if (a !== m) { const near = [[1, 0, 0], [0, 1, 0], [0, 0, 1], [-1, 0, 0], [0, -1, 0], [0, 0, -1]].some((d) => meshHit(P0.map((v, i) => v + d[i] * 1.5), s, P) !== m); assert.ok(near, 'roof ' + k + ' ' + P.form + ', ray ' + j); }
    }
  }
  assert.ok(rays > 2500 && hit > 800 && hit < rays - 800, rays + ' ' + hit);
});

test('7.0.0: a perforated parapet lets its open share through; a drying area under a raised table, no column in it', async () => {
  const S = PL.mergeDeep(PL.SETTINGS, {}), make = (ks, open) => { const p = PL.newPlan(S, { l: 9000, w: 9000, floors: 1, faces: 180, measured: true, target: { kw: 2 } }), H = p.blocks[0]; H.par = { h: 1800, t: 115 }; if (ks) H.par.ks = [ks, ks, ks, ks]; if (open) H.par.open = open;
    p.solar.structure = Object.assign({}, p.solar.structure, { kind: 'low', front: 300, back: 700, rows: 1 }); const t = SO.makeTable(p, H.id, [4500, 2300], 0, 1, 3, null); t.locked = 'pos'; p.tables.push(t); p.solar.mode = 'hand'; return PL.normalise(p, S); };
  const solid = result(make(), S), open = result(make('open'), S), wide = result(make('open', 60), S);
  assert.ok(solid.units < open.units && open.units < wide.units, [solid.units, open.units, wide.units].join(' '));
  const cs = SH.casters(PL.world(make('open'), S), [], {}).filter((c) => c.op < 1); assert.equal(cs.length, 4); assert.ok(cs.every((c) => Math.abs(c.op - 0.6) < 1e-9));
  assert.equal(solid.dec, open.dec); assert.ok(wide.dec < open.dec || wide.dec === 0);     // half the sun or more stopped is shade: 60% is, 40% is not
  const p = PL.newPlan(S, { l: 9000, w: 9000, floors: 1, faces: 180, measured: true, target: { kw: 3 } }), H = p.blocks[0], t = SO.makeTable(p, H.id, [4500, 4500], 0, null, null, '2x3'); t.locked = 'pos'; p.tables.push(t); PL.normalise(p, S);
  const g = R.evaluate(p, S).ours[0], mid = [(g.legs[0].x + g.legs[3].x) / 2, (g.legs[0].y + g.legs[3].y) / 2]; assert.ok(g.fit.ok);
  const area = PL.makeBlock(p, 'dry', mid, { l: 1200, w: 900 }); area.on = H.id; p.blocks.push(area);
  assert.ok(R.evaluate(p, S).ours[0].fit.ok);
  area.pts = G.rect(g.legs[0].x, g.legs[0].y, 900, 900, 0); assert.match(R.evaluate(p, S).ours[0].fit.why, /is on the drying area$/);
  area.kind = 'free'; area.pts = G.rect(mid[0], mid[1], 900, 900, 0); assert.match(R.evaluate(p, S).ours[0].fit.why, /^Over the keep-out area$/);
});

test('7.0.0: roof only or full house, from what is known at once', () => {
  const f = PL.scopeFor;
  assert.deepEqual(f({ use: 'part' }), { scope: 'roof', why: 'use' }); assert.deepEqual(f({ use: 'shared' }), { scope: 'roof', why: 'use' }); assert.deepEqual(f({ use: 'beside' }), { scope: 'roof', why: 'use' });
  assert.equal(f({ use: 'whole', area: 105, panels: 9 }).scope, 'full'); assert.equal(f({ floors: 4 }).scope, 'roof'); assert.equal(f({ floors: 3 }).scope, 'full');
  assert.deepEqual(f({ use: 'whole', area: 442, panels: 6 }), { scope: 'roof', why: 'size', times: 14 });
});

test('7.0.0: outlines by their numbers: an L by its missing corner, a slanted roof by four sides and a diagonal', () => {
  const SF = RP.shapefit, r = rng(5), len = (p) => p.map((_, i) => G.edge(p, i).len);
  for (let c = 0; c < 4; c++) {
    const { pts } = SF.cutCorner(9000, 12000, 3000, 4000, c), p = G.ccw(pts);
    assert.deepEqual(p, pts); assert.equal(G.area(p), 9000 * 12000 - 12e6); assert.ok(pts[0][1] === 0 && pts[1][1] === 0 && pts[1][0] > pts[0][0], 'wall 1 is the front');
    const cut = [[1500, 2000], [7500, 2000], [7500, 10000], [1500, 10000]]; cut.forEach((q, k) => assert.equal(G.inPoly(p, q[0], q[1]), k !== c));
  }
  assert.match(SF.cutCorner(9000, 12000, 9000, 4000, 0).why, /as long as the front/);
  let n = 0;
  for (let k = 0; k < 400; k++) {
    const q = [[0, 0], [6000 + r() * 6000, 0], [6000 + r() * 7000, 7000 + r() * 7000], [-2000 + r() * 4000, 7000 + r() * 7000]].map((v) => v.map(Math.round));
    if (!G.convex(q)) continue;
    const s = len(q).map(Math.round), g = SF.slanted(s[0], s[1], s[2], s[3], Math.round(Math.hypot(q[2][0], q[2][1])));
    assert.ok(g.pts, JSON.stringify([q, g])); g.pts.forEach((v, i) => assert.ok(Math.hypot(v[0] - q[i][0], v[1] - q[i][1]) < 12, JSON.stringify([q, g.pts]))); n++;
  }
  assert.ok(n > 300);
  assert.deepEqual(SF.slanted(9000, 12000, 9000, 12000, 15000).pts, [[0, 0], [9000, 0], [9000, 12000], [0, 12000]]); assert.equal(SF.squareDiag(9000, 12000, 9000, 12000), 15000);
  assert.match(SF.slanted(9000, 12000, 9000, 40000, 15000).why, /do not close/); assert.match(SF.slanted(9000, 12000, 9000, 12000, 4000).why, /diagonal does not meet/);
});

test('7.0.0: an upper floor by its wall and depth, a grid of column stubs, a tower on a building', async () => {
  const S = PL.mergeDeep(PL.SETTINGS, {}), p = PL.newPlan(S, { l: 9000, w: 14000, floors: 2, faces: 180, measured: true, target: { kw: 3 } }), H = p.blocks[0]; H.par = { h: 900, t: 115 }; PL.normalise(p, S);
  const W = PL.world(p, S), pts = PL.upperAt(W.house, 2, 6000, 115), up = PL.makeBlock(p, 'part', [0, 0], { on: H.id }); up.pts = pts; up.floors = 1; delete up.h; up.par = { h: 900, t: 115 }; p.blocks.push(up);
  const W2 = PL.world(p, S), u = W2.by.get(up.id);
  assert.equal(PL.misfit(W2, u), null); assert.deepEqual(G.bbox(u.poly), [-115, 7885, 9115, 14115]); assert.equal(G.edge(u.inner, 1).len, 6000);
  const ids = PL.stubGrid(p, H.id, [1500, 1500], { nx: 3, ny: 2, sx: 3000, sy: 3600, l: 230, w: 300, h: 900 });
  assert.equal(ids.length, 6); assert.deepEqual(PL.mates(p, ids[0]).sort(), ids.slice(1).sort());
  assert.deepEqual(ids.map((id) => { const c = G.centroid(p.blocks.find((b) => b.id === id).pts); return c.map(Math.round); }), [[1500, 1500], [4500, 1500], [7500, 1500], [1500, 5100], [4500, 5100], [7500, 5100]]);
  const got = await LY.place(p, S, {}); assert.equal(got.placed, 6);
  const r = R.evaluate(p, S); for (const g of r.ours) { assert.ok(g.fit.ok); for (const l of g.legs) for (const id of ids) assert.ok(!G.overlap(r.W.by.get(id).poly, l.sq)); }
  const nb = PL.makeBlock(p, 'neighbour', [0, 0]); nb.pts = PL.besideWall(W, 0, 6000); nb.above = 1; delete nb.floors; p.blocks.push(nb);
  const tw = PL.makeBlock(p, 'tower', [4500, -9000], { on: nb.id, h: 12000 }); p.blocks.push(tw);
  const W3 = PL.world(p, S); assert.equal(W3.by.get(tw.id).z0, 9600); assert.equal(W3.by.get(tw.id).z1, 21600); assert.equal(W3.by.get(tw.id).own, false);
  const list = R.toMeasure(p, S, R.evaluate(p, S)).map((x) => x.label); assert.ok(list.includes('Height of the mobile tower on the front neighbour'), list.join('; '));
});

test('7.0.0: a size typed after the place grows away from the walls the thing is measured from', () => {
  const S = PL.mergeDeep(PL.SETTINGS, {}), p = PL.newPlan(S, { l: 8840, w: 11890, floors: 2, faces: 95, measured: true }), H = p.blocks[0]; H.par = { h: 930, t: 115 }; PL.normalise(p, S);
  const m = PL.makeBlock(p, 'mumty', [8840 - 1500, 11890 - 1250], { on: H.id }); p.blocks.push(m); const tank = PL.makeBlock(p, 'tank', [7400, 10700], { on: m.id }); p.blocks.push(tank);
  const at = () => { const W = PL.world(p, S), w = W.by.get(m.id); return [1, 2].map((i) => Math.round(PL.gapTo(W, w, i).d)); }, side = (i) => Math.round(G.edge(G.ccw(m.pts), i).len);
  assert.deepEqual(at(), [0, 0]);
  for (const [i, L] of [[0, 2450], [1, 4300]]) { const W = PL.world(p, S), held = PL.heldBy(W, W.by.get(m.id)), old = m.pts; m.pts = PL.edgeLenPts(m.pts, i, L); PL.followWalls(p, m.id, old); PL.holdTo(p, S, m.id, held); }
  assert.deepEqual([side(0), side(1)], [2450, 4300]); assert.deepEqual(at(), [0, 0]);
  const W = PL.world(p, S); assert.equal(PL.misfit(W, W.by.get(m.id)), null); assert.ok(G.inPoly(W.by.get(m.id).poly, tank.cx, tank.cy));
  // one distance typed, the other held; a turned thing; a roof whose corners are not square
  PL.holdTo(p, S, m.id, [{ i: 1, d: 1200 }, { i: 2, d: 0 }]); assert.deepEqual(at(), [1200, 0]);
  H.pts = [[0, 0], [8840, 0], [9900, 12000], [-600, 11000]]; m.pts = G.round(G.rect(4000, 5000, 2000, 3000, 0.4));
  PL.holdTo(p, S, m.id, [{ i: 3, d: 700 }, { i: 0, d: 2500 }]);
  const W2 = PL.world(p, S), w2 = W2.by.get(m.id); assert.ok(Math.abs(PL.gapTo(W2, w2, 3).d - 700) < 2 && Math.abs(PL.gapTo(W2, w2, 0).d - 2500) < 2);
});

/* the coordinator, 27 Dec: the document of a part of a terrace printed the roof as it is drawn past that part, as measured. PL.measured is the one place that says what was */
test('7.0.0: what is printed of a roof is what was measured: a part of a terrace by its own sides, every old plan as before', () => {
  const read = (n) => JSON.parse(require('fs').readFileSync(require('path').join(__dirname, 'fixtures', n), 'utf8')), S = PL.mergeDeep(PL.SETTINGS, {});
  for (const { name, plan } of read('plans-180.json').plans) {
    const W = PL.world(PL.normalise(JSON.parse(JSON.stringify(plan)), S), S);
    for (const w of W.ours) { const M = PL.measured(w), was = w.ins ? w.inner : w.poly; assert.ok(!M.part && M.poly === was && M.sides.every((x) => !x.goes) && Math.abs(M.area - Math.abs(G.area(was))) < 1e-6, name); }
  }
  const p = read('part-terrace.json'), W = PL.world(p, S), H = W.house, M = PL.measured(H), g = SO.shape(p, p.tables[0], W);
  assert.deepStrictEqual([M.part, M.inside, M.sides.map((x) => Math.round(x.len)), M.sides.map((x) => x.goes), Math.round(M.area / 1e5) / 10], [true, true, [7200, 6400, 7200, 6400], [false, false, true, true], 46.1]);
  assert.ok(H.area > 2 * M.area, 'the building is drawn past the part');
  // the blocks of a table: from the two real walls, by the numbers a mason can measure
  const d = PL.fromWalls(g.blockFoot, g.surf);
  assert.deepStrictEqual(d.map((x) => [x.i, !!x.line]), [[0, false], [1, false]]);
  assert.deepStrictEqual(d.map((x) => PL.sideName(x, W.house)), ['the front wall', 'the right wall']);
  // with one real wall the second is the wall of the headroom that stands beside the part: a tape reaches it. Without one it is the line where the part ends, and it says so
  const q = JSON.parse(JSON.stringify(p)); q.blocks[0].cont = [0, 1, 1, 1];
  const d1 = PL.fromWalls(g.blockFoot, PL.world(q, S).house);
  assert.deepStrictEqual(d1.map((x) => [!!x.line, PL.sideName(x, PL.world(q, S).house)]), [[false, 'the front wall'], [false, 'the staircase headroom']]);
  q.blocks = q.blocks.filter((b) => b.kind !== 'mumty');
  const W2 = PL.world(q, S), d2 = PL.fromWalls(g.blockFoot, W2.house);
  assert.deepStrictEqual(d2.map((x) => !!x.line), [false, true]);
  assert.match(PL.sideName(d2[1], W2.house), /^the (right|rear|left) side$/);
  // a building beyond a side where the roof goes on stands at the distance that was typed, from the end of the part, not from the end of the drawn roof
  const n = PL.makeBlock(q, 'neighbour', [0, 0]); n.above = 2; n.pts = PL.besideWall(W2, 2, 15000, 9000); q.blocks.push(n);
  const W3 = PL.world(q, S), a = PL.wallDists(W3, W3.by.get(n.id))[0];
  assert.deepStrictEqual([a.i, a.d, a.line], [2, 15000, true]);
});

test('7.0.0: a building beyond a side where the roof goes on: at the end of the roof as it is drawn until its distance is typed, never in it', () => {
  const p = JSON.parse(require('fs').readFileSync(require('path').join(__dirname, 'fixtures', 'part-terrace.json'), 'utf8')), S = PL.mergeDeep(PL.SETTINGS, {});
  const at = (q) => { const W = PL.world(q, S), w = W.by.get('b77'), H = W.house; return { in: G.overlap(w.poly, H.poly), off: Math.round(PL.gapTo(W, w, 2).d), drawn: PL.reachOf(q, W, 2, 'b77') }; };
  // side 3 goes on; the headroom of the terrace stands beside the part, not past this side: the roof is drawn 6 m on
  const b = PL.makeBlock(p, 'neighbour', [0, 0]); b.id = 'b77'; b.above = -1; b.how = 'floors'; b.side = { i: 2, gap: 0 }; b.pts = PL.besideWall(PL.world(p, S), 2, 0); p.blocks.push(b); PL.syncAbove(p, S);
  assert.equal(PL.keepSides(p, S), 1); assert.deepEqual(at(p), { in: false, off: 6000, drawn: 6000 }); assert.equal(PL.keepSides(p, S), 0);
  // something of ours farther out: the building gives way
  const m = PL.makeBlock(p, 'room', [2000, 13000], { on: p.blocks[0].id, l: 3000, w: 3000 }); p.blocks.push(m); PL.keepSides(p, S);
  const far = at(p); assert.ok(!far.in && far.off === far.drawn && far.off > 8000, JSON.stringify(far)); p.blocks.pop();
  // typed: it stays there, and the roof is drawn up to it
  const x = p.blocks.find((y) => y.id === 'b77'); x.side = { i: 2, gap: 2500 }; x.m = { pos: 1 }; PL.keepSides(p, S);
  const typed = at(p); assert.ok(!typed.in && typed.off === 2500, JSON.stringify(typed));
  // the roof turned out to be 1,800 longer on that side: the building stays where it is, its gap is counted from the wall then
  const full = PL.clone(p), was = PL.world(p, S).by.get('b77').poly.map((v) => v.map(Math.round)); PL.toFullHouse(full, S, [null, null, 1800, null]); PL.keepSides(full, S);
  const y = full.blocks.find((z) => z.id === 'b77'), lines = (q) => [...new Set(q.map((v) => Math.round(v[1] / 10)))].sort().join(); assert.equal(y.side.gap, 2500 - 1800 - 115); assert.equal(lines(G.ccw(y.pts)), lines(was));
  // not typed: it adjoins the wall, as at any wall; also when the side is an edge after all
  const guess = PL.clone(p), z = guess.blocks.find((q) => q.id === 'b77'); delete z.m; PL.keepSides(guess, S); assert.deepEqual(z.side, { i: 2, gap: 6000, auto: 1 });
  const edge = PL.clone(guess); edge.blocks[0].cont = [0, 0, 0, 1]; PL.keepSides(edge, S); assert.deepEqual(edge.blocks.find((q) => q.id === 'b77').side, { i: 2, gap: 0 });
  PL.toFullHouse(guess, S, [null, null, 1800, 900]); PL.keepSides(guess, S); assert.deepEqual(guess.blocks.find((q) => q.id === 'b77').side, { i: 2, gap: 0 });
  // at a real wall nothing changes: it adjoins
  const w = PL.makeBlock(p, 'neighbour', [0, 0]); w.side = { i: 0, gap: 0 }; w.pts = PL.besideWall(PL.world(p, S), 0, 0); p.blocks.push(w); PL.keepSides(p, S); assert.equal(w.side.gap, 0);
});

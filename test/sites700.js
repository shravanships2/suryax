/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved. */
/* 7.0.0: random houses for the tests of the year, the cities, the roof only plan and the pending measurements: a roof with its parapet, a headroom with a tank, a duct, an AC unit,
   buildings on the four sides, a tree, a tower. The same number gives the same house on every machine. Not a test itself. */
const path = require('path'), fs = require('fs');
const FILES = ['units', 'geo', 'sun', 'kit', 'profiles', 'types', 'shapefit', 'looks', 'cities', 'plan', 'solar', 'la', 'equip', 'shade', 'layout', 'report', 'link', 'elec', 'examples', 'training-data', 'training'];
for (const f of FILES) { const p = path.join(__dirname, '../www/js/engine', f + '.js'); if (fs.existsSync(p)) require(p); }
const RP = globalThis.RP, PL = RP.plan, G = RP.geo, SO = RP.solar;

function rng(a) { return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
/* o: { city (an id), hand: tables set by hand at a random place (else the plan has none), measured: every number measured, low: a low structure cut on site } */
function site(seed, o) {
  o = o || {};
  const S = PL.mergeDeep(PL.SETTINGS, {}), r = rng(seed * 7919 + 17), R = (a, b) => Math.round((a + (b - a) * r()) / 10) * 10, L = R(7000, 13000), B = R(9000, 16000), fl = 1 + Math.floor(r() * 3);
  const p = PL.newPlan(S, { l: L, w: B, floors: fl, measured: true, faces: Math.floor(r() * 360), target: { kw: 3 + Math.floor(r() * 3) } }), H = p.blocks[0];
  p.site.facesHow = 'typed'; if (o.city) RP.cities.put(p, RP.cities.get(o.city, S));
  H.par = { h: R(700, 1200), t: 115 }; H.m.par = 1;
  const add = (kind, at, q, more) => { const b = PL.makeBlock(p, kind, at, q); Object.assign(b, more || {}); p.blocks.push(b); return b; };
  const cx = r() < 0.5, cy = r() < 0.6, l = R(2200, 3000), w = R(3000, 4500), m = add('mumty', [cx ? L - l / 2 : l / 2, cy ? B - w / 2 : w / 2], { on: H.id, l, w, h: R(2200, 2700) });
  add('tank', G.centroid(m.pts), { on: m.id });
  if (r() < 0.6) add('duct', [cx ? 600 : L - 600, R(3000, B - 3000)], { on: H.id, l: 1000, w: 1200 });
  if (r() < 0.5) add('ac', [L / 2 + R(-1500, 1500), 500], { on: H.id });
  if (r() < 0.4) add('stand', [cx ? R(900, 1500) : L - R(900, 1500), cy ? R(900, 2000) : B - R(900, 2000)], { on: H.id }, { lift: R(600, 1500) });
  const poly = PL.world(p, S).house.poly;
  for (let i = 0; i < 4; i++) {
    const u = r(); if (u < 0.35) { PL.setSide(p, i, u < 0.2 ? 'road' : 'open'); continue; }
    const e = G.edge(poly, i), gap = r() < 0.5 ? 0 : R(1000, 6000), f = Math.max(1, fl + Math.floor(r() * 4.5) - 1), deep = R(7000, 11000), s0 = r() < 0.7 ? 0 : R(-3000, 2000), s1 = r() < 0.7 ? e.len : e.len + R(-2000, 3000);
    const at = (s, d) => [e.a[0] + e.d[0] * s + e.n[0] * d, e.a[1] + e.d[1] * s + e.n[1] * d], b = add('neighbour', [0, 0], { floors: f });
    b.pts = G.ccw(G.round([at(s0, gap), at(s1, gap), at(s1, gap + deep), at(s0, gap + deep)])); b.how = 'floors'; if (r() < 0.7) b.par = { h: 1000, t: 115 }; if (!gap) b.m = { pos: 1 };
    if (r() < 0.4) { const n = add('mumty', G.centroid(b.pts), { on: b.id }); if (r() < 0.6) add('tank', G.centroid(n.pts), { on: n.id }); }
    PL.setSide(p, i, 'building');
  }
  if (r() < 0.35) { const a = r() * 6.283, d = Math.hypot(L, B) / 2 + R(2500, 7000); add('tree', [L / 2 + Math.cos(a) * d, B / 2 + Math.sin(a) * d], { d: R(3000, 6000), h: R(5000, 12000) }, { form: ['round', 'tall', 'wide', 'palm'][Math.floor(r() * 4)] }); }
  if (r() < 0.15) { const a = r() * 6.283, d = R(18000, 40000); add('tower', [L / 2 + Math.cos(a) * d, B / 2 + Math.sin(a) * d], {}, { h: R(18000, 34000) }); }
  if (o.measured) for (const b of p.blocks) { b.m = Object.assign({ e0: 1, e1: 1, e2: 1, e3: 1, d: 1, h: 1, pos: 1, par: 1 }, b.m || {}); if (b.own === false) b.how = 'tape'; if (b.litres) b.litresPicked = 1; }
  if (o.low) p.solar.structure = Object.assign(PL.clone(p.solar.structure), { kind: 'low', front: 300, back: 800, rows: 1 });
  if (o.hand) {
    p.solar.mode = 'hand';
    for (let k = 0; k < 30 && !p.tables.length; k++) {
      const t = SO.makeTable(p, H.id, [R(2200, L - 2200), R(2600, B - 2600)], 0, o.low ? 1 : null, o.low ? 3 : null, o.low ? null : ['2x2', '2x3', '2x4'][Math.floor(r() * 3)]); t.locked = 'pos'; p.tables = [t];
      const g = RP.report.evaluate(p, S).ours[0]; if (!g || !g.fit.ok) p.tables = [];
    }
  }
  PL.normalise(p, S);
  return { p, S, r, R };
}
module.exports = { RP, site, rng };

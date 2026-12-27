/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved. */
/* 7.0.0: sites for the independent check of the shade (tools/dev/check/shade.py): the world of a plan as the engine stacks it (each thing's outline, foot, top, parapet) and
   the panels' corners, with what the engine says of the shade: every 10 minutes of three days, the days of the year, the solar access. In cities from Chennai to Delhi.
   node tools/dev/check/export.js > sites.json */
const fs = require('fs'), path = require('path'), vm = require('vm');
const dir = path.join(__dirname, '..', '..', '..', 'www', 'js', 'engine');
for (const f of ['units', 'geo', 'sun', 'kit', 'profiles', 'types', 'shapefit', 'looks', 'cities', 'plan', 'solar', 'la', 'equip', 'shade', 'layout', 'report', 'link', 'elec', 'examples', 'training']) { const p = path.join(dir, f + '.js'); if (fs.existsSync(p)) vm.runInThisContext(fs.readFileSync(p, 'utf8'), p); }
const RP = globalThis.RP, PL = RP.plan, SH = RP.shade;
const CITIES = { Agra: [27.18, 78.01], Delhi: [28.61, 77.21], Mumbai: [19.08, 72.88], Bengaluru: [12.97, 77.59], Chennai: [13.08, 80.27], Kolkata: [22.57, 88.36], Bhopal: [23.26, 77.41] };
const S0 = PL.mergeDeep(PL.SETTINGS, {});
/* a house with a staircase headroom and a tank, a taller neighbour on a side of the house (front, right, rear, left) */
function site(city, faces, side, floors, gap, wide, at, more) {
  const S = PL.mergeDeep(S0, {}); S.location = Object.assign({}, S.location, { name: city, lat: CITIES[city][0], lon: CITIES[city][1] });
  const p = PL.newPlan(S, { faces, l: 9000, w: 11000, floors: 2, measured: true }), H = p.blocks[0];
  const room = PL.makeBlock(p, 'mumty', [1600, 9300], { on: H.id }); p.blocks.push(room);
  const tank = PL.makeBlock(p, 'tank', [1700, 9200], { on: room.id }); p.blocks.push(tank);
  const c = { front: [4500, -gap - 5000], rear: [4500, 11000 + gap + 5000], left: [-gap - 4000, 5500], right: [9000 + gap + 4000, 5500] }[side];
  const n = PL.makeBlock(p, 'neighbour', c, { l: wide || 8000, w: 10000, floors }); p.blocks.push(n);
  Object.assign(p.solar, { watt: 580, L: 2278, W: 1134, T: 35 });
  if (p.solar.target !== undefined || true) p.solar.target = { panels: 8 };
  // at: a table laid by hand, near the taller building
  if (at) { p.solar.mode = 'hand'; p.tables = [RP.solar.makeTable(p, H.id, at, 0, null, null, '2x4')]; p.tables[0].locked = 'pos'; }
  if (more) more(p, H);
  PL.normalise(p, S);
  const res0 = RP.report.evaluate(p, S);
  if (!res0.count) { p.tables = [RP.solar.makeTable(p, H.id, [4500, 4200], faces, null, null, '2x4')]; }
  return { p, S };
}
(async () => {
  const out = [];
  const list = [['Agra', 180, 'left', 4, 200], ['Agra', 200, 'rear', 5, 900], ['Delhi', 170, 'right', 4, 0], ['Mumbai', 180, 'rear', 6, 500], ['Bengaluru', 160, 'rear', 5, 0], ['Chennai', 180, 'rear', 6, 300], ['Chennai', 95, 'left', 5, 300], ['Kolkata', 210, 'front', 4, 1200], ['Bhopal', 180, 'rear', 5, 0],
    // the sun on the north side: a wide building behind the panels, in shade in summer and not on 21 December
    ['Chennai', 180, 'rear', 7, 0, 26000, [5600, 8300]], ['Bengaluru', 180, 'rear', 6, 0, 26000, [5600, 8300]], ['Agra', 180, 'rear', 6, 0, 26000, [5600, 8300]],
    // 7.0.0: roofs that slope beside the panels (two slopes in tile, a hip, one slope in metal sheet), and a part of a roof with a building a floor above it
    ['Kolkata', 180, 'left', 1, 0, null, [5600, 6000], (p, H) => { const b = PL.makeBlock(p, 'slope', [4700, 2000], { on: H.id, l: 5000, w: 3000 }); b.h = 2000; p.blocks.push(b); }],
    ['Agra', 200, 'left', 1, 0, null, [5600, 6000], (p, H) => { const b = PL.makeBlock(p, 'slope', [7400, 2400], { on: H.id, l: 3000, w: 4400 }); b.h = 1900; b.roof = 'sheet'; b.pitch = { form: 'one', rise: 1400, dir: 3 }; p.blocks.push(b); const c = PL.makeBlock(p, 'slope', [2000, 2600], { on: H.id, l: 3600, w: 4200 }); c.h = 2100; c.pitch = { form: 'four', rise: 1500 }; p.blocks.push(c); }],
    ['Bengaluru', 180, 'rear', 3, 0, 26000, [5600, 8300], (p, H) => { p.scope = 'roof'; H.cont = [1, 0, 0, 1]; H.floors = 5; const n = p.blocks.find((b) => b.kind === 'neighbour'); n.above = 3; n.par = { h: 900, t: 115 }; }]];
  for (const [city, faces, side, floors, gap, wide, at, more] of list) {
    const { p, S } = site(city, faces, side, floors, gap, wide, at, more), res = RP.report.evaluate(p, S); RP.report.shadeOf(p, S, res);
    const W = res.W, things = W.list.map((w) => ({ id: w.id, kind: w.kind, shape: w.shape, round: !!w.round, c: w.c, d: w.b && w.b.d, poly: w.poly, inner: w.inner || null, z0: w.z0, z1: w.z1, par: w.par ? (w.par.edges || w.poly.map(() => w.par)).map((e) => ({ h: e.h || 0, rail: !!e.rail, secs: !!e.secs })) : null }));
    // a sloping roof as it is drawn: triangles
    for (const x of W.extra) if (x.kind === 'pitch') { const f = x.pitch.faces, fan = (q) => q.slice(2).map((_, i) => [q[0], q[i + 1], q[i + 2]]); things.push({ id: x.id, kind: x.kind, shape: 'mesh', tris: [].concat(...f.tops.map((t) => fan(t.pts)), ...f.ends.map(fan), ...x.pitch.pieces.map((q) => fan(q.map((v) => [v[0], v[1], x.pitch.z0])))) }); }
    const panels = [].concat(...res.ours.map((g) => g.panels.filter((q) => !q.skip).map((q) => ({ id: g.id + ':' + q.i, table: g.id, o: q.o, e1: q.e1, e2: q.e2, n: q.n }))));
    const days = {};
    for (const k of ['12-21', '3-21', '6-21']) { const d = SH.dayShade(W, res.tables, S, k, S.checkFrom, S.checkTo); days[k] = d.steps.map((s) => [Math.round(s.h * 1e6) / 1e6, s.k]); }
    const y = await SH.yearShade(W, res.tables, S, {}), sum = await SH.yearShade(W, res.tables, S, {});
    out.push({ name: [city, 'front to ' + faces, side + ' neighbour G+' + (floors - 1), 'gap ' + gap + (wide ? ', wide' : ''), more ? 'more' : ''].filter(Boolean).join(', '), loc: S.location, faces: W.faces, things, panels, days, year: y ? { days: y.days, dayPanels: y.dayPanels } : null, dec: res.shade.decPanels, score: res.shade.score, rods: (W.rods || []).length });
  }
  console.log(JSON.stringify(out));
})();

/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved.
   Developed by Shravan Chaudhary for ST Green Energy, Agra. Proprietary software:
   not for copying or redistribution without his written permission. */
/* 7.0.0: plans made by build 180, and what build 180 made of them, kept as a fixture before the engine was changed (test/fixtures/plans-180.json,
   read by test/plans180.test.js). Never made again from a later engine: what it holds is the past.

     git archive v6.21.0-build-180 www | tar -x -C <folder>
     node tools/dev/process-old-plans.cjs <folder>/www > test/fixtures/plans-180.json

   The plans: the sample site, the nine worked examples of the checks, the nine of Training, and plans with everything the app can hold: an L-shaped house with a
   floor, a part floor and a railing, sunshades (one with the parapet on its edge), balconies, gates, sheds, a duct with a sheet over it, tanks with an air vent pipe, things on the
   parapet and on a wall's face, every kind of the Add sheet, trees, towers, a power line, existing panels, tables set by hand, a lightning arrester, roads, a satellite
   picture, the Electrical layout; one from before 6.14 (its roof typed outside the parapet), one with a site-cut structure, one with no facing.
   What build 180 made of each: the counts in the clear (panels, units, shade), and a hash of every solid, table, shaded panel and month, to the last digit. */
const path = require('path'), crypto = require('crypto');

const FILES = ['units', 'geo', 'sun', 'kit', 'profiles', 'types', 'shapefit', 'looks', 'cities', 'plan', 'solar', 'la', 'equip', 'shade', 'layout', 'report', 'link', 'elec', 'examples', 'training-data', 'training'];
const hash = (x) => crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex').slice(0, 24);

/* what an engine makes of a plan as it is kept on a phone: RP the engine, S its settings. The same function reads build 180 and the engine of today */
async function results(RP, plan0, S, o) {
  const PL = RP.plan, R = RP.report, p = JSON.parse(JSON.stringify(plan0));
  PL.normalise(p, S);
  const res = R.evaluate(p, S); R.shadeOf(p, S, res);
  const W = res.W, sh = res.shade, solid = (w) => [w.id, w.kind, w.parent, w.base, w.z0, w.z1, w.top, w.c, w.poly, w.inner, w.par ? w.par.edges.map((e) => [e.h, e.t, e.rail || false, e.base]) : null, w.own];
  const todo = R.toMeasure(p, S, res), out = {
    count: res.count, kwp: res.kwp, want: res.want === Infinity ? 'max' : res.want, units: res.units, score: sh ? sh.score : null, dec: sh ? sh.decPanels : null, thin: sh ? sh.decThin : null,
    house: W.house ? [W.house.id, W.house.top, W.house.area] : null, faces: W.faces, things: W.list.length + (W.extra || []).length,
    solids: hash(W.list.map(solid).concat((W.extra || []).map(solid))),
    tables: hash(res.tables.map((g) => [g.id, g.ours, g.count, g.t.cx, g.t.cy, g.t.az, g.base, g.foot, !!(g.fit && g.fit.ok), g.panels.map((q) => [q.i, !!q.skip, q.corners])])),
    months: hash([res.unitsMonth, res.unitsDay, res.gen || null]),
    shade: sh ? hash([...sh.panels.entries()].map(([id, l]) => [id, l.map((q) => [q.i, q.dec, q.decAt, q.score, q.loss, q.lossM])])) : null,
    // (the missing facing carries a mark of its own since 7.0.0, { faces: 1 }: build 180 had none)
    issues: res.issues.map((i) => [i.level, i.ref && !i.ref.faces ? i.ref : null]).map((x) => JSON.stringify(x)).sort(),
    todo: todo.map((x) => [x.what, x.id || null, x.n || 0, x.margin || 0].join(':')).sort(),
    mark: RP.link.mark(p, S),
  };
  if (o && o.year && res.count) { const y = await RP.shade.yearShade(W, res.tables, S, {}); out.year = [y.days, y.panels, y.minutes, hash([y.periods, y.dayPanels, y.objects.map((q) => [q.id, q.days, q.periods, q.panels, q.minutes]), y.chart])]; }
  if (o && o.layout) {
    const q = JSON.parse(JSON.stringify(plan0)); PL.normalise(q, S); q.tables = q.tables.filter((t) => t.ours === false); delete q.solar.sets; RP.solar.syncMode(q);
    await RP.layout.place(q, S, {});
    const r = R.evaluate(q, S); R.shadeOf(q, S, r);
    out.layout = [q.tables.filter((t) => t.ours !== false).map((t) => [t.size || '', Math.round(t.cx), Math.round(t.cy), t.az, (t.skip || []).join()].join(' ')), r.count, r.units, r.shade ? r.shade.decPanels : null];
  }
  return out;
}
module.exports = { FILES, results, hash };

/* ---------- the plans, by build 180's own functions ---------- */
function plans(RP) {
  const PL = RP.plan, X = RP.examples, TR = RP.training, S = PL.SETTINGS, SO = RP.solar, out = [];
  const add = (name, plan, o) => out.push(Object.assign({ name, plan }, o));
  const stamp = (p, id) => { p.id = 'plan-180-' + id; p.created = p.updated = '2026-12-27T06:00:00.000Z'; return p; };
  add('sample site', stamp(PL.samplePlan(S), 'sample'), { year: true, layout: true });
  const list = typeof X.ids === 'function' ? X.ids() : X.ids || Object.keys(X.SAMPLES || {});
  for (const id of list) add('example ' + id, stamp(X.build(id, S), 'x-' + id), { year: true, layout: !['free', 'big'].includes(id) });
  for (const id of typeof TR.ids === 'function' ? TR.ids() : TR.ids) add('training ' + id, stamp(TR.build(id, S), 't-' + id), { year: ['b1', 'i3', 'a2'].includes(id), layout: ['b1', 'i3'].includes(id) });

  // everything at once, on an L-shaped house of two storeys with a third over a part of it
  const p = stamp(PL.newPlan(S, { customer: 'Test Customer', mobile: '9811100011', address: 'Test Colony, Agra', faces: 162, l: 12000, w: 15000, floors: 2, target: { kw: 5 } }), 'all');
  p.site.facesHow = 'compass';
  const H = p.blocks[0], mk = (kind, at, o, more) => { const b = PL.makeBlock(p, kind, at, o); Object.assign(b, more || {}); p.blocks.push(b); return b; };
  H.pts = [[0, 0], [12000, 0], [12000, 15000], [7000, 15000], [7000, 11000], [0, 11000]]; H.m = { e0: 1, e1: 1, e2: 1, par: 1 };
  H.par = { h: 900, t: 115, hs: [null, 1200, null, 600, null, null], ks: [null, null, 'rail', null, null, null], rail: { h: 1050, base: 200, type: 'pipes' }, secs: [{ i: 0, at: 2000, len: 1500, h: 1500 }], ts: [null, 230, null, null, null, null] };
  H.ch = { out: 600, t: 100, down: 0, es: [true, true, false, false, false, true], pe: [true, false, false, false, false, false] };
  H.finish = 'terracotta'; H.wall = 'peach';
  const part = mk('part', [9500, 13000], { on: H.id, l: 4600, w: 3600 }); part.par = { h: 300, t: 115 }; part.h = 2900; delete part.floors; part.m = { e0: 1, h: 1 };
  const m = mk('mumty', [1700, 9300], { on: H.id, l: 3000, w: 2900 }); m.par = { h: 200, t: 115 }; m.m = { e0: 1, e1: 1, h: 1, pos: 1 }; m.door = { wall: 1, w: 800 };
  const tk = mk('tank', [1500, 9500], { on: m.id }); tk.pipe = { dx: 700, dy: 0, d: 75, h: 1600, top: 'bend' };
  mk('stand', [10800, 9000], { on: H.id }, { lift: 1500, usual: '1000' });
  const duct = mk('duct', [6000, 9000], { on: H.id, l: 1200, w: 1000 }); duct.kerb = 300; duct.shade = { sheet: 'poly', h: 1200, slope: 10, low: 1, over: 150 };
  mk('ac', [2500, 700], { on: H.id }); mk('heater', [9500, 12500], { on: part.id });
  mk('cooler', [11000, 6000], { on: H.id }); mk('vent', [600, 6400], { on: H.id }); mk('mast', [600, 5200], { on: H.id }); mk('outlet', [11600, 3500], { on: H.id }); mk('stub', [700, 4000], { on: H.id }); mk('piperun', [4200, 9800], { on: H.id });
  mk('pots', [10500, 700], { on: H.id }); mk('box', [11300, 10500], { on: H.id, l: 600, w: 600, h: 700 }); mk('free', [6200, 700], { on: H.id, l: 1500, w: 900 }); mk('walk', [10900, 2200], { on: H.id, l: 1500, w: 600 });
  mk('wall', [8500, 10800], { on: H.id, l: 2000, w: 115, h: 1200 });
  mk('dish', [300, 3000], { on: H.id }, { mount: 'par' });
  const shed = mk('shed', [3000, 6800], { on: H.id, l: 2400, w: 1500 }); shed.low = 1; shed.sheet = 'poly';
  const wallThing = (kind, i, s, L, P, lift, more) => { const b = PL.makeBlock(p, kind, [0, 0], { on: H.id }); b.att = 1; b.pts = PL.wallPts(PL.world(p, S).by.get(H.id).poly, i, s, L, P); b.lift = lift; Object.assign(b, more || {}); p.blocks.push(b); return b; };
  wallThing('balcony', 0, 7000, 3000, 1100, 3050, { par: { h: 1000, t: 115, hs: [0, null, null, null] } }); wallThing('chajja', 1, 6000, 1800, 500, 2100); wallThing('gate', 0, 2500, 3000, 50, 0, { leaves: 2, h: 2100 }); wallThing('ac', 1, 12500, 850, 330, 4000, { mount: 'wall' });
  const n1 = mk('neighbour', [0, 0], { floors: 4 }); n1.pts = [[12115, -500], [20500, -500], [20500, 12000], [12115, 12000]]; n1.how = 'floors'; n1.par = { h: 900, t: 115 };
  const nm = mk('mumty', [15000, 9500], { on: n1.id }); mk('tank', [15000, 9500], { on: nm.id });
  const n2 = mk('neighbour', [-9000, 5000], { l: 8000, w: 9000, a: 0.14, floors: 3 }); n2.how = 'floors'; n2.m = { pos: 1 };
  mk('tree', [-3500, -4500], { d: 5200, h: 9000 }, { form: 'wide', leaves: 'thin', trunk: 3000 }); mk('tree', [15500, -5200], { d: 3200, h: 11000 }, { form: 'palm', trunk: 9000 }); mk('tree', [4000, -7000], { d: 2000, h: 8000 }, { form: 'tall' });
  mk('tower', [30000, 22000], {}); mk('tower', [-20000, 26000], {}, { form: 'mono', d: 700, top: 300, h: 24000 }); mk('pole', [-1500, -2500], {}); mk('ohtank', [26000, -14000], {}); mk('hoarding', [-14000, -9000], {}); mk('powerline', [6000, -4200], {}, { kv: 11, lift: 7200 });
  p.site.sides = [{ wall: 0, kind: 'road' }, { wall: 1, kind: 'building' }];
  p.tables.push({ id: 't901', ours: false, on: n2.id, cx: -9000, cy: 5000, az: 8, rows: 2, cols: 4, portrait: true, skip: [3], front: 900, back: 1500, kind: 'raised' });
  p.tables.push({ id: 't902', ours: false, on: H.id, cx: 9000, cy: 8000, az: 0, rows: 1, cols: 2, portrait: true, skip: [], front: 600, back: 1000, kind: 'low' });
  const t1 = SO.makeTable(p, H.id, [4400, 3300], 12, null, null, '2x4'); t1.locked = 'pos'; p.tables.push(t1); p.solar.mode = 'hand';
  p.la = [{ id: 'la1', on: 'table', t: t1.id, k: 1, n: 0, h: 1500 }];
  p.picture = { src: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', cx: 6000, cy: 7000, w: 40000, h: 40000, rot: 0.1, op: 0.8, show: true };
  p.unknownKey = { kept: true }; H.unknownKey = 7;
  add('everything', p, { year: true });

  // a slanted plot with a floor over the whole house, laid out by the app
  const q = stamp(PL.newPlan(S, { customer: 'Test Slanted', faces: 205, l: 9000, w: 12000, floors: 1, target: { kw: 4 } }), 'slanted');
  q.blocks[0].pts = [[0, 0], [9000, 400], [8200, 12300], [300, 11500]]; q.blocks[0].par = { h: 1050, t: 115 };
  const fl = PL.makeBlock(q, 'floor', [0, 0], { on: q.blocks[0].id }); fl.pts = q.blocks[0].pts.map((v) => v.slice()); fl.par = { h: 900, t: 115 }; q.blocks.push(fl);
  const qm = PL.makeBlock(q, 'mumty', [1900, 10000], { on: fl.id }); q.blocks.push(qm);
  add('slanted plot, a floor on the house', q, { layout: true });

  // before 6.14: the roof typed to the outside of its parapet; before 6.17: the manual layout with no table locked
  const o = stamp(PL.newPlan(S, { customer: 'Test Old', faces: 180, l: 9000, w: 11000, floors: 2, measured: true, target: { kw: 3 } }), 'before-614');
  delete o.inside; delete o.q; o.blocks[0].par = { h: 900, t: 230 }; const om = PL.makeBlock(o, 'mumty', [1600, 9500], { on: o.blocks[0].id }); om.par = { h: 200, t: 115 }; o.blocks.push(om);
  o.tables.push(SO.makeTable(o, o.blocks[0].id, [5200, 4000], 0, null, null, '2x3')); o.solar.mode = 'hand';
  add('from before 6.14', o, { year: true });

  // a site-cut structure, the size asked as panels, its facing from a chip, the Electrical layout on
  const c = stamp(PL.newPlan(S, { customer: 'Test Site cut', faces: 90, l: 10000, w: 10000, floors: 1, target: { panels: 8 } }), 'site-cut');
  c.site.facesHow = 'chip'; c.solar.structure = Object.assign(PL.clone(c.solar.structure), { kind: 'raised', rows: 2 }); c.floorH = 3353;
  if (RP.elec && RP.elec.make) c.elec = RP.elec.make();
  add('site-cut structure, the Electrical layout on', c, { layout: true });

  // no facing, nothing on the roof
  add('no facing yet', stamp(PL.newPlan(S, { customer: 'Test New' }), 'new'), { layout: true });
  return out;
}

if (require.main === module) (async () => {
  const dir = path.resolve(process.argv[2], 'js/engine');
  for (const f of FILES) { try { require(path.join(dir, f + '.js')); } catch (e) { if (e.code !== 'MODULE_NOT_FOUND') throw e; } }
  const RP = globalThis.RP, S = RP.plan.SETTINGS, list = plans(RP);
  const made = [];
  for (const x of list) { made.push({ name: x.name, plan: x.plan, of: { year: !!x.year, layout: !!x.layout }, was: await results(RP, x.plan, S, x) }); process.stderr.write(x.name + ': ' + JSON.stringify(made[made.length - 1].was).slice(0, 150) + '\n'); }
  console.log(JSON.stringify({ made: '6.21.0, build 180', settings: hash(S), plans: made }).replace(/\{"name"/g, '\n{"name"'));
})().catch((e) => { console.error(e); process.exit(1); });

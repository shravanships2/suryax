// SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved.
/* 6.17.3, Training (docs/archive/solar-training-proposal.md, section 5): the nine sample plans. Each builds, fits and stands
   where it may; what the cards say is what the engine gives now (training-data.js is current); each plan shows what
   its card says it shows. node --test test/training173.test.js */
const test = require('node:test');
const assert = require('node:assert');
for (const f of ['units', 'geo', 'sun', 'kit', 'profiles', 'types', 'looks', 'cities', 'plan', 'solar', 'la', 'equip', 'shade', 'layout', 'report', 'elec', 'examples', 'training', 'training-data']) require('../www/js/engine/' + f + '.js');
const { plan: PL, report: R, layout: LY, training: TR, trainingData: DATA, shade: SH } = globalThis.RP;
const S = PL.SETTINGS;
const run = (p) => { const r = R.evaluate(p, S); R.shadeOf(p, S, r); return r; };
const TASKS = ['compare', 'pdf', 'fits', 'orientation', 'options', 'heater', 'tomeasure', 'structure', 'parts', 'map', 'scenario', 'sun', 'table'];

test('6.17.3: nine sample plans in three levels of three, each with its exercises', () => {
  assert.deepEqual(TR.LEVELS.map((x) => x[1]), ['Basic', 'Intermediate', 'Advanced']);
  assert.deepEqual(TR.ids(), ['b1', 'b2', 'b3', 'i1', 'i2', 'i3', 'a1', 'a2', 'a3']);
  for (const [key] of TR.LEVELS) assert.equal(TR.PLANS.filter((x) => x.level === key).length, 3, key);
  for (const x of TR.PLANS) {
    assert.ok(x.title && x.size && x.plot && x.site, x.id);
    assert.ok(x.shows.length >= 2 && x.shows.length <= 3, x.id + ' shows');
    assert.equal(x.tasks.length, 2, x.id + ' has two exercises');
    for (const [key, text] of x.tasks) assert.ok(TASKS.includes(key) && text.length > 8, x.id + ' ' + key);
    assert.equal(TR.info(x.id), x);
  }
  assert.equal(TR.build('none', S), null);
});

test('6.17.3: every sample plan opens whole: its tables in place, fitting, nothing where it may not stand', () => {
  for (const x of TR.PLANS) {
    const p = TR.build(x.id, S);
    assert.equal(p.id, 'training-' + x.id);
    assert.ok(p.site.customer.startsWith('Sample plan: ' + x.title), p.site.customer);
    assert.ok(/, Agra$/.test(p.site.address), p.site.address);
    // ids counted from one, so that the tables kept in the data file find their roof in every session
    assert.equal(p.blocks[0].id, 'sb1');
    assert.ok(p.blocks.every((b) => /^sb\d+$/.test(b.id) && (!b.on || /^sb\d+$/.test(b.on))), x.id + ' ids');
    const r = run(p), d = DATA.plans[x.id];
    assert.ok(r.count > 0 && r.ours.every((g) => g.fit.ok), x.id + ': every table fits');
    for (const w of r.W.list) assert.equal(PL.misfit(r.W, w), null, x.id + ': ' + w.label + ' stands where it may');
    // the card's numbers are this plan's result
    assert.deepEqual(TR.facts(p, r), { panels: d.panels, kwp: d.kwp, units: d.units, access: d.access, dec: d.dec, sizes: d.sizes, roofs: d.roofs, fit: true }, x.id);
    // a road at the front of every one, and the size its card names
    assert.ok(PL.sideOf(p, 0) && PL.sideOf(p, 0).kind === 'road', x.id + ' road');
    const kw = /^([\d.]+) kW$/.exec(x.size);
    if (kw) assert.ok(Math.abs(r.kwp - Number(kw[1])) < 0.75, x.id + ': ' + r.kwp + ' kWp for ' + x.size);
  }
});

test('6.17.3: training-data.js is what the engine gives now (else: node tools/training.mjs)', async () => {
  assert.equal(DATA.unitsPerKwp, S.unitsPerKwp, 'the units per kW a year the cards were counted with');
  for (const id of TR.ids()) {
    const p = TR.build(id, S, { bare: true });
    assert.ok(!p.tables.some((t) => t.ours !== false), id + ' bare');
    await LY.place(p, S, {});
    const r = run(p), d = DATA.plans[id];
    const strip = (t) => { const o = Object.assign({}, t); delete o.id; return o; };
    assert.deepEqual(p.tables.filter((t) => t.ours !== false).map(strip), d.tables.map(strip), id + ': the tables');
    assert.deepEqual(Object.assign({ tables: d.tables }, TR.facts(p, r)), d, id + ': the numbers');
  }
});

test('6.17.3: each plan shows what its card says', async () => {
  const open = (id) => { const p = TR.build(id, S); return { p, r: run(p) }; };
  // the row house: a roof 3.96 m wide takes the 4-panel table
  let x = open('b2');
  assert.equal(x.r.count, 4);
  assert.ok(x.r.W.house.inner && Math.min(...[0, 1].map((i) => globalThis.RP.geo.edge(x.r.W.house.inner, i).len)) < 4000);
  // the corner house: not facing south, roads on two sides, trees beyond the side road
  x = open('b3');
  assert.equal(x.p.site.faces, 205);
  assert.deepEqual(x.p.site.sides.filter((s) => s.kind === 'road').map((s) => s.wall), [0, 3]);
  // the obstructed roof: a water heater, two AC units, a dish, a shaft; heights of the neighbours still to measure
  x = open('i1');
  for (const k of ['heater', 'ac', 'dish', 'duct', 'stand', 'pots']) assert.ok(x.p.blocks.some((b) => b.kind === k), 'i1 has ' + k);
  // the roof in daily use: a keep-out area at the front, columns raised by 900
  x = open('i2');
  assert.ok(x.p.blocks.some((b) => b.kind === 'free'));
  assert.equal(x.p.solar.structure.extra, 900);
  // the taller neighbour: panels shaded on 21 December, solar access under 90%
  x = open('i3');
  assert.ok(x.r.shade.decPanels >= 2 && x.r.shade.score < 0.9, 'i3 ' + x.r.shade.decPanels + ' ' + x.r.shade.score);
  // seasonal shade: shadow-free on 21 December, shaded by the tower in spring and in autumn
  x = open('a1');
  assert.equal(x.r.shade.decPanels, 0);
  const y = await SH.yearShade(x.r.W, x.r.tables, S, {});
  const tower = x.r.W.list.find((w) => w.kind === 'tower'), t = y.objects.find((o) => o.id === tower.id);
  assert.ok(t && t.days > 60, 'the tower shades on ' + (t && t.days) + ' days');
  assert.ok(t.periods.some((q) => q.a >= 31 && q.a <= 120) && t.periods.some((q) => q.b >= 213 && q.b <= 304), 'in spring and in autumn');
  // the extension: six existing panels, four new ones
  x = open('a2');
  assert.equal(x.r.tables.filter((g) => !g.ours).reduce((n, g) => n + g.count, 0), 6);
  assert.equal(x.r.count, 4);
  // two roof levels: tables on both
  x = open('a3');
  assert.equal(TR.facts(x.p, x.r).roofs, 2);
  assert.ok(x.r.count >= 17);
});

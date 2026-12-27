/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved. */
/* 6.17.0: the layout without commands (the eighth paper, rules A1 to A6; the ninth paper, section 2): the option with
   the most units a year, locked tables that stay through every layout, a size that does not fit laid out as Maximum,
   the size that follows the tables. node --test test/layout170.test.js */
const test = require('node:test');
const assert = require('node:assert');
for (const f of ['units', 'geo', 'sun', 'kit', 'profiles', 'types', 'looks', 'cities', 'plan', 'solar', 'la', 'equip', 'shade', 'layout', 'report', 'elec', 'examples']) require('../www/js/engine/' + f + '.js');
const { plan: PL, report: R, layout: LY, solar: SO, examples: X, kit: K } = globalThis.RP;
const S = PL.SETTINGS;
const run = (p) => { const r = R.evaluate(p, S); R.shadeOf(p, S, r); return r; };
// an example with no table of ours, at a size
const fresh = (id, tg) => { const p = X.build(id, S); p.solar.target = tg; delete p.solar.sets; p.tables = p.tables.filter((t) => t.ours === false); SO.syncMode(p); return p; };
const laid = async (id, tg, o) => { const p = fresh(id, tg); const out = await LY.place(p, S, o || {}); return { p, out, r: run(p) }; };
const sizes = (p) => p.tables.filter((t) => t.ours !== false).map((t) => t.size + (t.skip && t.skip.length ? '(-' + t.skip.length + ')' : '')).join(' ');

test('6.17.0: the option with the most units a year: the standard house at 6, 8 and 10 kW, the narrow roof at 3 kW', async () => {
  // 6 kW: one 12-panel table had 2 panels shaded on 21 December (7,990 units); an 8 and a 4-panel table have none
  const a = await laid('house', { kw: 6 });
  assert.equal(sizes(a.p), '2x4 2x2(-1)'); assert.equal(a.r.count, 11); assert.equal(a.r.shade.decPanels, 0);
  assert.ok(a.r.units > 8020 && a.r.units < 8080, 'units ' + a.r.units);
  // 8 kW: a 10 and a 4-panel table, 1 panel shaded (an 8 and a 6-panel table: 3)
  const b = await laid('house', { kw: 8 });
  assert.equal(sizes(b.p), '2x5 2x2'); assert.equal(b.r.shade.decPanels, 1); assert.ok(b.r.units > 10150, 'units ' + b.r.units);
  // 10 kW: a 14-panel table of two sets joined and a 4-panel table (7.0.0: before, a 12 and a 6-panel table with 180 units more, the second over the solar water heater)
  const c = await laid('house', { kw: 10 });
  assert.equal(sizes(c.p), '2x3+2x4 2x2'); assert.ok(c.r.units > 12700, 'units ' + c.r.units); assert.ok(c.r.ours.every((g) => !g.fit.sunless.length));
  // the narrow roof, 3 kW: two 4-panel tables, shadow-free (one 6-panel table: 2 panels shaded)
  const d = await laid('tight', { kw: 3 });
  assert.equal(sizes(d.p), '2x2 2x2(-2)'); assert.equal(d.r.shade.decPanels, 0);
});

test('6.17.0: where one table is as good, it stays one table; an empty slot is not added for a few units', async () => {
  for (const [kw, want] of [[2, '2x2'], [3, '2x3'], [4, '2x4(-1)'], [5, '2x5(-1)']]) { const x = await laid('house', { kw }); assert.equal(sizes(x.p), want, kw + ' kW'); assert.equal(x.r.shade.decPanels, 0); }
  // the sample site, 3 kW: an 8-panel table with two slots empty would make 0.8% more; the 6-panel table stays
  const p = PL.samplePlan(S); p.solar.target = { kw: 3 }; delete p.solar.sets; p.tables = p.tables.filter((t) => t.ours === false);
  await LY.place(p, S, {});
  assert.equal(sizes(p), '2x3');
});

test('6.17.0: the options the layout weighed are given back, the one taken first; a selected option is laid out as selected', async () => {
  const a = await laid('house', { kw: 6 }, { weigh: true });
  assert.ok(a.out.options && a.out.options.length >= 4 && a.out.options.length <= 6, 'options ' + (a.out.options || []).length);
  assert.equal(a.out.options[0].chosen, true); assert.deepEqual(a.out.options[0].sizes, ['2x4', '2x2']);
  assert.equal(a.out.options.filter((o) => o.chosen).length, 1);
  for (const o of a.out.options) { assert.ok(o.tables.length === o.sizes.length); assert.ok(o.tables.every((t) => !t.locked)); }
  // the tables of the option taken are the ones on the roof
  assert.deepEqual(a.out.options[0].tables.map((t) => [t.cx, t.cy]), a.p.tables.filter((t) => t.ours !== false).map((t) => [t.cx, t.cy]));
  // one table of 12, selected: laid out as it, and nothing weighed
  const q = fresh('house', { kw: 6 }); q.solar.sets = ['2x3+2x3'];
  const out = await LY.place(q, S, {});
  assert.equal(sizes(q), '2x3+2x3(-1)'); assert.equal(out.options, null); assert.equal(out.placed, 11);
});

test('6.17.0: a locked table stays through a change of size, and the rest is laid out round it', async () => {
  const { p } = await laid('house', { kw: 6 });
  const t8 = p.tables.find((t) => t.size === '2x4');
  // moved by hand: locked where it was put
  t8.cx += 150; SO.lock(p, t8, 'pos');
  assert.equal(p.solar.mode, 'hand');
  const at = [t8.cx, t8.cy, t8.az, t8.id];
  p.solar.target = { kw: 8 };
  const out = await LY.place(p, S, {});
  const ours = p.tables.filter((t) => t.ours !== false), kept = ours.find((t) => t.id === at[3]);
  assert.ok(kept && kept.locked === 'pos'); assert.deepEqual([kept.cx, kept.cy, kept.az], at.slice(0, 3));
  assert.equal(out.placed, 14); assert.equal(out.want, 14);
  // the others carry the 6 panels still wanted, and none of them is locked
  const rest = ours.filter((t) => t !== kept);
  assert.ok(rest.length >= 1 && rest.every((t) => !t.locked));
  assert.equal(rest.reduce((a, t) => a + SO.carried(p, t), 0), 6);
  const r = run(p);
  for (const g of r.ours) assert.ok(g.fit.ok, g.name + ': ' + g.fit.why);
  // the same size again changes nothing of the locked table; o.all lays every table out again
  await LY.place(p, S, { all: true });
  assert.ok(p.tables.filter((t) => t.ours !== false).every((t) => !t.locked)); assert.equal(p.solar.mode, 'auto');
});

test('6.17.0: the one question: a locked table with more panels than the new size takes', async () => {
  const { p } = await laid('house', { kw: 6 });
  const t8 = p.tables.find((t) => t.size === '2x4'), t4 = p.tables.find((t) => t.size === '2x2');
  SO.lock(p, t8, 'pos');
  // 5 kW is 9 panels: the 8-panel table stays
  p.solar.target = { kw: 5 };
  assert.deepEqual(LY.lockedOver(p, S).over, []);
  // 2 kW is 4 panels: it cannot
  p.solar.target = { kw: 2 };
  assert.deepEqual(LY.lockedOver(p, S), { over: [{ id: t8.id, count: 8 }], want: 4 });
  // two locked tables: the last one is named first, and only as many as must go
  SO.lock(p, t4, 'set');
  p.solar.target = { kw: 5 };
  assert.deepEqual(LY.lockedOver(p, S).over.map((x) => x.id), [t4.id]);
  // released, the layout is automatic again
  SO.unlock(p, [t8.id, t4.id]);
  assert.equal(p.solar.mode, 'auto'); assert.ok(!t8.locked && !t4.locked);
  // Maximum never asks
  p.solar.target = null; SO.lock(p, t8, 'pos');
  assert.deepEqual(LY.lockedOver(p, S).over, []);
});

test('6.17.0: a size that does not fit whole is laid out as Maximum: more asked never places fewer', async () => {
  const max = await laid('tight', null);
  const six = await laid('tight', { kw: 6 });
  assert.equal(max.r.count, 10);
  assert.equal(six.out.placed, 10); assert.equal(six.out.want, 11); assert.ok(/10 of 11/.test(six.out.why), six.out.why);
  let last = 0;
  // open point 371: 12 kW placed 10 panels and 15 kW placed 6
  for (const kw of [2, 3, 4, 5, 6, 8, 10, 12, 15]) { const x = await laid('tight', { kw }); assert.ok(x.r.count >= last, kw + ' kW places ' + x.r.count + ', a smaller size placed ' + last); assert.ok(x.r.count <= SO.panelsWanted(x.p)); last = x.r.count; }
  assert.equal(last, max.r.count);
});

test('6.17.0: the size follows the tables: a table added, deleted, a panel removed', async () => {
  const { p } = await laid('house', { kw: 6 });
  assert.deepEqual(p.solar.target, { kw: 6 });
  // nothing changed: 6 kW stays 6 kW, and the sets are the tables on the roof
  SO.sizeFromTables(p);
  assert.deepEqual(p.solar.target, { kw: 6 }); assert.deepEqual(p.solar.sets, ['2x4', '2x2']); assert.equal(p.solar.mode, 'auto');
  // a panel removed from the 8-panel table: 10 panels, that table kept as built
  const t8 = p.tables.find((t) => t.size === '2x4');
  t8.skip = [0]; SO.lock(p, t8, 'set'); SO.sizeFromTables(p);
  assert.deepEqual(p.solar.target, { panels: 10 }); assert.equal(t8.locked, 'set'); assert.equal(p.solar.mode, 'hand');
  // a position lock is not weakened by a change to the build
  SO.lock(p, t8, 'pos'); SO.lock(p, t8, 'set'); assert.equal(t8.locked, 'pos');
  // the 4-panel table deleted: 7 panels on one table
  p.tables = p.tables.filter((t) => t.size !== '2x2'); SO.sizeFromTables(p);
  assert.deepEqual(p.solar.target, { panels: 7 }); assert.deepEqual(p.solar.sets, ['2x4']);
  // every table deleted: the size stays, the sets go
  p.tables = p.tables.filter((t) => t.ours === false); SO.sizeFromTables(p);
  assert.equal(p.solar.sets, undefined); assert.equal(p.solar.mode, 'auto');
  // a site-cut system has no sets: its tables are locked as they stand
  const q = PL.newPlan(S, { l: 9000, w: 14000, floors: 1, faces: 180 });
  q.solar.structure.kind = 'raised'; q.solar.target = { kw: 3 };
  await LY.place(q, S, {});
  assert.ok(q.tables.length >= 1 && q.tables.every((t) => !t.locked));
  SO.sizeFromTables(q);
  assert.ok(q.tables.every((t) => t.locked === 'pos')); assert.equal(q.solar.sets, undefined); assert.equal(q.solar.mode, 'hand');
});

test('6.17.0: a plan saved with the manual layout of 6.16 opens with its tables locked where they stand', async () => {
  const { p } = await laid('house', { kw: 6 });
  const saved = JSON.parse(JSON.stringify(p));
  saved.solar.mode = 'hand';
  for (const t of saved.tables) delete t.locked;
  const q = PL.normalise(saved, S);
  assert.ok(q.tables.filter((t) => t.ours !== false).every((t) => t.locked === 'pos')); assert.equal(q.solar.mode, 'hand');
  // a plan on automatic stays automatic; existing panels are never locked
  const auto = JSON.parse(JSON.stringify(p)); auto.solar.mode = 'auto'; for (const t of auto.tables) delete t.locked;
  auto.tables.push({ id: 'old1', ours: false, on: auto.blocks[0].id, cx: 2000, cy: 2000, az: 0, rows: 2, cols: 3, portrait: true, skip: [], front: 900, back: 1500, kind: 'raised' });
  const r = PL.normalise(auto, S);
  assert.ok(r.tables.every((t) => !t.locked)); assert.equal(r.solar.mode, 'auto');
  // the mode kept in the plan is a copy of the locks
  r.solar.mode = 'hand'; assert.equal(SO.syncMode(r), 'auto');
});

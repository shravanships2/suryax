// SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved.
/* 6.17.2, Models 1 (docs/archive/models-proposal.md): the models are drawing only. What the plan keeps for them: the wall
   colour of our house, and what adjoins each of its walls (a road is drawn along a wall that has one). Neither
   changes a size, a shadow or a unit. */
const test = require('node:test');
const assert = require('node:assert');
for (const f of ['units', 'geo', 'sun', 'kit', 'profiles', 'types', 'looks', 'cities', 'plan', 'solar', 'la', 'equip', 'shade', 'layout', 'report', 'elec', 'examples']) require('../www/js/engine/' + f + '.js');
const RP = globalThis.RP, PL = RP.plan;

test('6.17.2: what adjoins a wall is kept in the plan, one answer a wall', () => {
  const S = PL.SETTINGS, p = PL.newPlan(S, { l: 9000, w: 12000, floors: 2, faces: 180 });
  assert.equal(PL.sideOf(p, 0), null);
  PL.setSide(p, 0, 'road');
  PL.setSide(p, 2, 'building');
  PL.setSide(p, 1, 'open');
  assert.deepEqual(p.site.sides, [{ wall: 0, kind: 'road' }, { wall: 1, kind: 'open' }, { wall: 2, kind: 'building' }]);
  PL.setSide(p, 0, 'open');
  assert.deepEqual(PL.sideOf(p, 0), { wall: 0, kind: 'open' });
  assert.equal(p.site.sides.length, 3);
  PL.setSide(p, 1, null);
  assert.equal(PL.sideOf(p, 1), null);
  // kept when the plan is opened again
  const q = PL.normalise(JSON.parse(JSON.stringify(p)), S);
  assert.deepEqual(q.site.sides, [{ wall: 0, kind: 'open' }, { wall: 2, kind: 'building' }]);
  // a site cleared has no answers; a roof cleared keeps them
  PL.clearPlan(q, 'roof');
  assert.equal(q.site.sides.length, 2);
  PL.clearPlan(q, 'site');
  assert.equal(q.site.sides, undefined);
});

test('6.17.2: the wall colour is kept on the house and changes nothing the engine counts', async () => {
  const S = PL.SETTINGS;
  assert.deepEqual(PL.WALL_COLOURS.map((x) => x[0]), ['cream', 'white', 'yellow', 'peach', 'grey']);
  assert.ok(PL.WALL_COLOURS.every((x) => /^#[0-9A-F]{6}$/.test(x[2]) && x[1]));
  const make = (wall) => { const p = RP.examples.build('house', S); if (wall) p.blocks[0].wall = wall; PL.setSide(p, 0, wall ? 'road' : null); return PL.normalise(p, S); };
  const a = make(null), b = make('peach');
  assert.equal(b.blocks[0].wall, 'peach');
  const Wa = PL.world(a, S), Wb = PL.world(b, S);
  assert.deepEqual(Wb.house.poly, Wa.house.poly);
  assert.equal(Wb.house.h, Wa.house.h);
  assert.equal(Wb.list.length, Wa.list.length);
  // the result of the plan: the same units, the same shade, the same panels
  const run = (p) => { const r = RP.report.evaluate(p, S); RP.report.shadeOf(p, S, r); return r; };
  await RP.layout.place(a, S, {});
  await RP.layout.place(b, S, {});
  const ra = run(a), rb = run(b);
  assert.equal(rb.count, ra.count);
  assert.equal(Math.round(rb.units), Math.round(ra.units));
  assert.equal(rb.shade.decPanels, ra.shade.decPanels);
  assert.ok(ra.count > 0 && ra.units > 1000);
});

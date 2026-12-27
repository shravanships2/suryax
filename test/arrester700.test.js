/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved. */
/* 7.0.0: the lightning arrester nobody has moved stands at the northern end of a top purlin, where its thin shadow falls away from the panels; the last step of a layout keeps the panels clear on every
   day of the year, not on 21 December alone */
const test = require('node:test'), assert = require('node:assert');
const { RP, site } = require('./sites700.js'), PL = RP.plan, SO = RP.solar, R = RP.report, SH = RP.shade, LA = RP.la;
const S = PL.mergeDeep(PL.SETTINGS, {});
const plan = (faces, city, sizes) => {
  const p = PL.newPlan(S, { l: 14000, w: 14000, floors: 1, faces }); if (city) RP.cities.put(p, RP.cities.get(city, S));
  Object.assign(p.solar, { watt: 580, target: { kw: 5 } });
  (sizes || [['2x3', 5000, 4500]]).forEach(([k, x, y]) => p.tables.push(SO.makeTable(p, p.blocks[0].id, [x, y], 0, null, null, k)));
  return p;
};
const units = (p, la) => { const q = PL.clone(p); if (la) q.la = la; const res = R.evaluate(q, S); R.shadeOf(q, S, res); return res.shade.score; };

test('the arrester: the northern end of the top purlin, where the table faces east or west of south; the left end where it faces south', () => {
  for (const [faces, end] of [[135, 'north-east'], [150, 'north-east'], [225, 'north-west'], [210, 'north-west'], [180, 'west']]) {
    const p = plan(faces, 'agra'), L = R.evaluate(p, S).la[0];
    assert.equal(L.where, 'Table 1, top purlin, ' + end + ' end', String(faces));
    // never less light than from the other end
    const here = units(p), other = units(p, [{ id: 'la1', on: 'purlin', t: p.tables[0].id, k: -1, side: -L.side, h: 1000 }]);
    assert.ok(here > other - 0.0005, faces + ': ' + here + ' ' + other);
    if (faces !== 180) assert.ok(here > other + 0.001, 'and more of it: ' + faces + ' ' + here + ' ' + other);
  }
});
test('the arrester: an older plan (no city of its own) keeps it where it stood; one that was moved stays; the length changes nothing of its place', () => {
  assert.equal(R.evaluate(plan(135), S).la[0].side, -1, 'a plan from before 7.0.0');
  const p = plan(135, 'agra'); assert.equal(R.evaluate(p, S).la[0].side, 1);
  LA.stored(p)[0].h = 2000;
  let L = R.evaluate(p, S).la[0]; assert.equal(L.h, 2000); assert.equal(L.side, 1, 'longer, at the same end');
  const x = LA.placed(LA.stored(p)[0]); Object.assign(x, { t: p.tables[0].id, k: 0, side: -1 });
  L = R.evaluate(p, S).la[0]; assert.equal(L.k, 0); assert.equal(L.side, -1, 'moved by a person');
});
test('the arrester: of two tables the one further north', () => {
  const p = plan(180, 'jaipur', [['2x2', 4000, 3500], ['2x2', 9500, 9500]]), res = R.evaluate(p, S);
  assert.equal(res.ours.length, 2); assert.equal(res.la[0].t, p.tables[1].id, res.la[0].where);
});

test('the last step of a layout: clear on the check day, clear every day of the year', async () => {
  // each of these was clear on 21 December (and 21 June) and had one or two panels in shade on 15 to 54 other days, ten minutes a day
  for (const [seed, city] of [[946, 'ahmedabad'], [952, 'bengaluru'], [956, 'lucknow'], [998, 'delhi'], [1009, 'chennai']]) {
    const { p, S: s } = site(seed, { city, measured: true });
    await RP.layout.place(p, s, {});
    const res = R.evaluate(p, s), own = RP.cities.settings(p, s), y = SH.yearCheck(res.W, res.tables, own, {}), d = SH.panelsShade(res.W, res.tables, p, own, { check: true });
    assert.ok(res.count >= 6 && res.ours.every((g) => g.fit.ok), city + ' ' + res.count);
    assert.equal(d.decPanels, 0, city); assert.equal(y.days, 0, city + ': ' + JSON.stringify(y.periods));
  }
});

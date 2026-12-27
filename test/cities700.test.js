/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved. */
/* 7.0.0: the cities of the plans: their sun, their units and months, the lead's text, the company's own list, a city without units per kW; Agra to the last digit as before.
   node --test test/cities700.test.js */
const test = require('node:test');
const assert = require('node:assert');
const { RP, site } = require('./sites700.js');
const { cities: C, plan: PL, report: R, shade: SH, sun: SUN, layout: LY } = RP, S = PL.SETTINGS;

test('7.0.0: the eighteen cities, their units as SolarSquare gives them, none where it gives none', () => {
  const l = C.list(S);
  assert.deepEqual(l.map((c) => c.name), ['Agra', 'Noida', 'Dehradun', 'Delhi', 'Mumbai', 'Bengaluru', 'Hyderabad', 'Chennai', 'Kolkata', 'Ahmedabad', 'Pune', 'Surat', 'Jaipur', 'Lucknow', 'Kanpur', 'Nagpur', 'Indore', 'Bhopal']);
  const u = Object.fromEntries(l.map((c) => [c.id, c.units]));
  assert.deepEqual(u, { agra: 1310, noida: 1310, dehradun: null, delhi: 1330, mumbai: 1440, bengaluru: 1430, hyderabad: null, chennai: 1410, kolkata: null, ahmedabad: 1514, pune: 1440, surat: 1514, jaipur: 1560, lucknow: 1310, kanpur: 1310, nagpur: 1440, indore: 1430, bhopal: 1430 });
});
test('7.0.0: each city takes the month table of the nearest of the six', () => {
  const t = Object.fromEntries(C.list(S).map((c) => [c.id, c.table]));
  assert.deepEqual(t, { agra: 'delhi', noida: 'delhi', dehradun: 'delhi', delhi: 'delhi', mumbai: 'mumbai', bengaluru: 'bangalore', hyderabad: 'bangalore', chennai: 'chennai', kolkata: 'delhi', ahmedabad: 'gandhinagar', pune: 'mumbai', surat: 'gandhinagar', jaipur: 'delhi', lucknow: 'delhi', kanpur: 'delhi', nagpur: 'mumbai', indore: 'gandhinagar', bhopal: 'gandhinagar' });
  // the sums of the page's own tables: 5, 1, 2, 3, 4 and 10 kW, each its state's units a kW
  const sum = (k) => Math.round(C.TABLES[k].months.reduce((a, v) => a + v, 0) * 10) / 10;
  assert.deepEqual(['delhi', 'mumbai', 'jodhpur', 'gandhinagar', 'bangalore', 'chennai'].map(sum), [6650, 1440.1, 3120, 4540.2, 5722.8, 14101]);
});
test('7.0.0: the days with the noon sun in the north: eleven cities, none in the others', () => {
  const days = (c) => { const loc = { lat: c.lat, lon: c.lon, tz: 5.5 }; let n = 0; for (let d = 0; d < 365; d++) { const D = new Date(Date.UTC(2026, 0, 1 + d)), y = D.getUTCMonth() + 1, dd = D.getUTCDate(), q = SUN.day(loc, 2026, y, dd); if (SUN.at(loc, 2026, y, dd, q.noon).decl > c.lat) n++; } return n; };
  const got = Object.fromEntries(C.list(S).map((c) => [c.id, days(c)]).filter(([, n]) => n));
  assert.deepEqual(got, { mumbai: 73, bengaluru: 116, hyderabad: 86, chennai: 115, kolkata: 32, ahmedabad: 22, pune: 77, surat: 52, nagpur: 52, indore: 29, bhopal: 15 });
  for (const c of C.list(S)) assert.equal(C.south(c), !!got[c.id], c.id);
});
test('7.0.0: the city a lead names: its own field, the end of an address, old names, whole words only', () => {
  const m = (t) => (C.match(t, S) || {}).id;
  assert.equal(m('Kamla Nagar, Agra'), 'agra'); assert.equal(m('Delhi Gate, Agra 282002'), 'agra'); assert.equal(m('Agra Road, Jaipur'), 'jaipur'); assert.equal(m('Greater Noida West'), 'noida');
  assert.equal(m('12, 5th Cross, BANGALORE-560038'), 'bengaluru'); assert.equal(m('Bombay'), 'mumbai'); assert.equal(m('New Delhi'), 'delhi'); assert.equal(m('Secunderabad, Telangana'), 'hyderabad');
  assert.equal(m('Kamla Nagar'), undefined); assert.equal(m('Punextra'), undefined); assert.equal(m(''), undefined); assert.equal(m(null), undefined);
  assert.equal(m(['', 'Vijay Nagar', 'Scheme 54, Indore']), 'indore'); assert.equal(m(['Lucknow', 'Agra']), 'lucknow');
  assert.equal(C.nearest(27.49, 77.67, S).city.id, 'agra'); assert.equal(C.nearest(null, null, S), null);
});
test('7.0.0: the search of the City sheet: the first letters of a city, of an older name and of a state', () => {
  const f = (t) => C.find(t, S).map((c) => c.id);
  assert.deepEqual(f('Bomb'), ['mumbai']); assert.deepEqual(f('banga'), ['bengaluru']); assert.deepEqual(f('Mad'), ['chennai', 'indore', 'bhopal']); assert.deepEqual(f('calc'), ['kolkata']); assert.deepEqual(f('navi m'), ['mumbai']);
  assert.equal(f('uttar')[0], 'agra'); assert.deepEqual(f('Agra 282002'), ['agra']); assert.deepEqual(f('xyz'), []); assert.equal(f('').length, C.list(S).length); assert.equal(f(' ').length, C.list(S).length);
  // a city the company added is found by its own older names
  const Q = PL.mergeDeep(S, {}); Q.cities = [{ id: 'varanasi', name: 'Varanasi', state: 'Uttar Pradesh', lat: 25.32, lon: 82.97, units: null, also: ['banaras', 'kashi'] }];
  assert.deepEqual(C.find('Bana', Q).map((c) => c.id), ['varanasi']);
});
test('7.0.0: a plan without a city, and one of Agra, take the settings as they are: the same object', () => {
  const p = PL.newPlan(S, {}); assert.equal(C.settings(p, S), S);
  C.put(p, C.get('agra', S)); assert.equal(C.settings(p, S), S); assert.equal(p.site.city, 'Agra');
  C.put(p, C.get('chennai', S)); const Q = C.settings(p, S);
  assert.equal(Q.unitsPerKwp, 1410); assert.equal(Q.location.lat, 13.08); assert.equal(Q.location.name, 'Chennai'); assert.equal(C.settings(p, Q), Q); assert.equal(S.unitsPerKwp, 1310); assert.equal(S.location.lat, 27.18);
  C.put(p, null); assert.equal(C.settings(p, S), S);
});
test('7.0.0: the company\'s changes: units entered, a city added, one left out, one gone from a plan', () => {
  const Q = PL.mergeDeep(S, {}); Q.cities = [{ id: 'hyderabad', units: 1450 }, { id: 'mathura', name: 'Mathura', state: 'Uttar Pradesh', lat: 27.49, lon: 77.67, units: 1310 }, { id: 'surat', off: true }, { id: 'broken', name: 'No place' }, { id: 'agra', units: 1350 }];
  const l = C.list(Q);
  assert.equal(l.length, 18); assert.equal(C.get('hyderabad', Q).units, 1450); assert.equal(C.get('hyderabad', Q).lat, 17.39); assert.equal(C.get('mathura', Q).table, 'delhi'); assert.equal(C.get('surat', Q), null); assert.equal(C.get('broken', Q), null);
  const p = PL.newPlan(Q, {}); C.put(p, C.get('agra', Q)); assert.equal(C.settings(p, Q).unitsPerKwp, 1350); assert.equal(C.match('Vrindavan Road, Mathura', Q).id, 'mathura');
  // a plan of a city no longer on the list keeps its place, not its units
  const g = PL.newPlan(S, {}); C.put(g, C.get('surat', S)); const V = C.settings(g, Q); assert.equal(V.location.lat, 21.17); assert.equal(V.unitsPerKwp, null);
  // twelve months of its own
  const M = PL.mergeDeep(S, {}); M.cities = [{ id: 'pune', months: [10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10] }]; const q = PL.newPlan(M, {}); C.put(q, C.get('pune', M)); assert.ok(C.settings(q, M).location.gen.every((v) => Math.abs(v - 1 / 12) < 1e-12));
});
test('7.0.0: units and months by city; a city without units per kW gives null, never 0 or NaN', () => {
  const { p } = site(3, { hand: true, measured: true }), at = (id) => { const q = PL.clone(p); if (id) C.put(q, C.get(id, S)); const r = R.evaluate(q, S); R.shadeOf(q, S, r); return r; };
  const none = at(null), agra = at('agra');
  assert.ok(none.count > 0); assert.equal(agra.units, none.units); assert.deepEqual(agra.unitsMonth, none.unitsMonth); assert.equal(agra.shade.score, none.shade.score); assert.deepEqual(agra.gen, none.gen);
  const noida = at('noida'), jaipur = at('jaipur'); assert.ok(Math.abs(noida.units / agra.units - 1) < 0.03); assert.ok(Math.abs(jaipur.units / agra.units - 1560 / 1310) < 0.06);
  const mum = at('mumbai'); assert.ok(Math.abs(mum.unitsMonth.reduce((a, v) => a + v, 0) - mum.units) < 1e-6);
  // July of Mumbai is its lowest month, as in its table; Delhi's is January
  assert.equal(mum.gen.per, 1440); assert.ok(mum.unitsMonth[6] < mum.unitsMonth[0]); assert.ok(agra.unitsMonth[6] > agra.unitsMonth[0]);
  const hyd = at('hyderabad');
  assert.equal(hyd.units, null); assert.equal(hyd.unitsMonth, null); assert.equal(hyd.unitsDay, null); assert.equal(hyd.gen, null); assert.ok(hyd.ours.every((g) => g.units === null)); assert.ok(hyd.shade.score > 0 && hyd.shade.score <= 1);
  const q = PL.clone(p); C.put(q, C.get('hyderabad', S)); const text = R.message(q, S, hyd, null, {}) + R.shareText(q, S, hyd, null, { kind: 'pdf' });
  assert.ok(!/NaN|null|undefined|units/.test(text), text); const rg = R.rangeOf(q, S, hyd); assert.ok(rg === null || rg.units === null);
});
test('7.0.0: the layout looks at 21 June as well south of the tropic, and only there', async () => {
  // a wide building five floors higher touching the rear wall, the front to the south: in Chennai its shadow lies on the rear of the roof in June, never on 21 December
  const mk = (id) => { const p = PL.newPlan(S, { l: 9000, w: 13000, floors: 1, measured: true, faces: 180, target: { kw: 4 } }); p.site.facesHow = 'typed'; C.put(p, C.get(id, S)); const b = PL.makeBlock(p, 'neighbour', [4500, 18000], { l: 26000, w: 9900, floors: 6 }); p.blocks.push(b); p.site.open = true; return p; };
  for (const [id, south] of [['chennai', true], ['agra', false]]) {
    const p = mk(id); await LY.place(p, S, {}); const r = R.evaluate(p, S); R.shadeOf(p, S, r);
    assert.ok(r.count >= 6, id); assert.equal(r.shade.decPanels, 0, id);
    const june = SH.dayShade(r.W, r.tables, S, '6-21', 9, 15); if (south) assert.equal(june.panels, 0, 'in June, ' + id);
  }
});

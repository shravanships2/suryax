/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved. */
/* 6.20.0: the design as the customer's page gets it (engine/link.js): the same roof, the same tables and the same
   numbers built again from what is sent; nothing private in it; the link and its code.
   node --test test/link200.test.js */
const test = require('node:test');
const assert = require('node:assert');
for (const f of ['units', 'geo', 'sun', 'kit', 'profiles', 'types', 'looks', 'cities', 'plan', 'solar', 'la', 'equip', 'shade', 'layout', 'report', 'elec', 'examples', 'training', 'training-data', 'link']) require('../www/js/engine/' + f + '.js');
const { plan: PL, report: R, training: TR, shade: SH, link: LK, layout: LY, solar: SO } = globalThis.RP;

/* a phone whose rules are not the app's own: the page must follow them, not the defaults */
const S = PL.mergeDeep(PL.SETTINGS, { unitsPerKwp: 1290, wallGap: 250, floorH: 3300, executive: 'Raj', company: { name: 'ST Green Energy', phone: '97626 69501' } });
const PRIVATE = { mobile: '98765 43210', address: 'B-12, Kamla Nagar, Agra 282004' };
function site(id) {
  const plan = id ? TR.build(id, S) : PL.samplePlan(S);
  Object.assign(plan.site, PRIVATE, { customer: 'Mr. Ramesh Sharma', notes: 'gate key with the guard', title: 'Option 2' });
  plan.lead = { id: 'lead-1', code: 'AG1042', name: 'Ramesh' };
  plan.doc = { id: 'AG1042', payment: 'Loan', must: 'Ladder' };
  plan.verify = { done: true, by: 'Raj' };
  const res = R.evaluate(plan, S);
  R.shadeOf(plan, S, res);
  return { plan, res };
}
const corners = (res) => JSON.stringify(res.tables.map((g) => [g.id, g.count, Math.round(g.front), Math.round(g.back), g.panels.map((p) => p.corners.map((c) => c.map((v) => Math.round(v))))]));
const blocks = (res) => JSON.stringify(res.W.list.map((w) => [w.id, w.label, Math.round(w.z0), Math.round(w.z1), w.poly.map((q) => q.map((v) => Math.round(v)))]));

test('the page builds the same roof from what is sent, for every sample plan', () => {
  for (const id of TR.ids()) {
    const o = site(id), d = JSON.parse(JSON.stringify(LK.pack(o.plan, S, o.res, { app: '6.20.0', company: { name: 'ST Green Energy' } })));
    const u = LK.unpack(d);
    assert.strictEqual(corners(u.res), corners(o.res), id + ': the tables stand where they stood');
    assert.strictEqual(blocks(u.res), blocks(o.res), id + ': the buildings are the same');
    assert.strictEqual(u.res.count, o.res.count); assert.strictEqual(u.res.kwp, o.res.kwp);
    assert.strictEqual(Math.round(u.res.units), Math.round(o.res.units), id + ': the units are the phone\'s');
    assert.ok(Math.abs(u.res.shade.score - o.res.shade.score) < 0.001 && u.res.shade.decPanels === o.res.shade.decPanels);
    assert.strictEqual(R.structureText(u.plan), R.structureText(o.plan));
    assert.ok(JSON.stringify(d).length < 60000, id + ': small without its picture, ' + JSON.stringify(d).length);
  }
});

test('nothing private is sent: no number, no address, no lead, no details, no notes', () => {
  const o = site('i3'), t = JSON.stringify(LK.pack(o.plan, S, o.res, { company: { name: 'ST Green Energy', phone: '97626 69501' } }));
  for (const w of ['98765', '43210', 'B-12', 'Kamla', '282004', 'AG1042', 'lead-1', 'Loan', 'Ladder', 'gate key', 'Option 2']) assert.ok(!t.includes(w), w + ' is not in the design');
  const d = JSON.parse(t);
  assert.strictEqual(d.plan.site.customer, 'Mr. Ramesh Sharma');
  assert.strictEqual(d.plan.site.city, 'Agra');
  assert.ok(!('lead' in d.plan) && !('doc' in d.plan) && !('verify' in d.plan));
});

test('the year and the roof\'s solar access travel with it', async () => {
  const o = site('i3'), y = await SH.yearShade(o.res.W, o.res.tables, S, {});
  for (const q of y.objects) q.name = R.shadeName(o.res.W, o.res.tables, q.id);
  const surf = LY.roofs(o.res.W)[0], g = o.res.ours[0];
  const m = await SH.roofMap(o.res.W, o.res.tables.filter((x) => !x.ours), surf, { S, normal: [0, -Math.sin(g.tilt), Math.cos(g.tilt)], zLo: g.base + g.front0, zHi: g.base + g.back0, step: 250 });
  const mid = new Float32Array(m.nx * m.ny);
  for (let q = 0; q < mid.length; q++) mid[q] = (m.sun[0][q] + m.sun[1][q]) / 2;
  const on = [...mid].filter((v) => v > 0);
  const roof = { id: surf.id, poly: surf.inner, holes: [], z: surf.top, bb: m.bb, step: m.step, nx: m.nx, ny: m.ny, sun: mid, max: Math.max(...on), min: Math.min(...on) };
  const u = LK.unpack(JSON.parse(JSON.stringify(LK.pack(o.plan, S, o.res, { year: y, map: [roof] }))));
  assert.deepStrictEqual(R.yearLine(u.year, u.S, true), R.yearLine(y, S, true));
  assert.deepStrictEqual(R.yearText(u.year, u.S, true), R.yearText(y, S, true));
  // 7.0.0: the main line of the design is the same on the phone and on the page, and the page works no year out for it
  assert.strictEqual(u.res.year, u.year);
  assert.deepStrictEqual(R.clientLine(u.plan, u.S, u.res, u.year), R.clientLine(o.plan, S, o.res, y));
  assert.strictEqual(u.map.length, 1);
  assert.strictEqual(u.map[0].sun.length, mid.length);
  let far = 0;
  for (let i = 0; i < mid.length; i++) far = Math.max(far, Math.abs(u.map[0].sun[i] - mid[i]));
  assert.ok(far <= 0.004, 'the map within half a step of its 255: ' + far);
});

/* 7.0.0: the units per kW of a city the company has not entered are not guessed: the design carries null in the three places, and nothing on the way makes a 0 or NaN of it */
test('a design in a city without units per kW carries none; one in another city its own sun', () => {
  const CI = globalThis.RP.cities;
  const o = site('i3'); CI.put(o.plan, CI.get('hyderabad', S)); o.res = R.evaluate(o.plan, S); R.shadeOf(o.plan, S, o.res);
  const t = JSON.stringify(LK.pack(o.plan, S, o.res, {})), d = JSON.parse(t), u = LK.unpack(d);
  assert.deepStrictEqual([d.sum.units, d.sum.month, d.sum.day, d.sum.gen], [null, null, null, null]);
  assert.deepStrictEqual([u.res.units, u.res.unitsMonth, u.res.unitsDay, u.res.gen], [null, null, null, null]);
  assert.ok(!/NaN|undefined/.test(t) && u.S.unitsPerKwp == null && u.S.cityOf === 'hyderabad' && Math.abs(u.S.location.lat - 17.39) < 0.1);
  assert.ok(!/units|NaN|null/.test(R.message(o.plan, S, o.res, null, {})), R.message(o.plan, S, o.res, null, {}));
  const c = site('i3'); CI.put(c.plan, CI.get('chennai', S)); c.res = R.evaluate(c.plan, S); R.shadeOf(c.plan, S, c.res);
  const v = LK.unpack(JSON.parse(JSON.stringify(LK.pack(c.plan, S, c.res, {}))));
  assert.ok(v.res.units > 0 && v.S.unitsPerKwp === CI.get('chennai', S).units && v.S.cityOf === 'chennai');
  assert.notStrictEqual(LK.mark(c.plan, S), LK.mark(o.plan, S));
});

/* A link does not expire: a design made by 6.20.0 is drawn by every later page as it was. The file is never made again;
   a later version of the design gets a file of its own beside it. */
test('a design of the first version still gives the same roof and the same numbers', () => {
  const d = JSON.parse(require('fs').readFileSync(require('path').join(__dirname, 'fixtures/design-v1.json'), 'utf8')), u = LK.unpack(d);
  const FIRST = JSON.parse(require('fs').readFileSync(require('path').join(__dirname, 'fixtures/design-v1-drawn.json'), 'utf8'));
  assert.strictEqual(d.v, 1);
  assert.strictEqual(u.res.count, 9); assert.strictEqual(u.res.kwp, 5.22);
  assert.strictEqual(Math.round(u.res.units), 6735);
  // (7.0.0: the names the app gives are the common words now, in every city, and two tanks of one size have their numbers without the litres; the file keeps those of 6.20.0)
  const NOW = [[/^Neighbour 1$/, 'Right neighbour'], [/^Neighbour 2$/, 'Rear neighbour'], [/^Mumty/, 'Staircase headroom'], [/^Tank(?! on)/, 'Water tank'], [/^AC(?! unit)/, 'AC unit'], [/^Duct \(tattar\)/, 'Duct opening'], [/^Water heater/, 'Solar water heater'], [/^Dish/, 'Dish antenna'], [/^Tin shed/, 'Metal sheet roof'], [/^Part floor/, 'Upper floor'], [/^Chajja/, 'Sunshade']];
  const named = JSON.stringify(JSON.parse(FIRST.blocks).map((x) => [x[0], NOW.reduce((t, [a, b]) => (a.test(t) && !t.startsWith(b) ? t.replace(a, b) : t), x[1]).replace(/^(Water tank) [\d,]+ L( \d+)$/, '$1$2'), ...x.slice(2)]));
  assert.strictEqual(corners(u.res), FIRST.corners); assert.strictEqual(blocks(u.res), named);
  assert.strictEqual(u.res.shade.decPanels, 0); assert.ok(Math.abs(u.res.shade.score - FIRST.score) < 0.0005, String(u.res.shade.score));
  assert.strictEqual(R.structureText(u.plan), FIRST.structure);
});

test('a design of a later version than the page knows is not drawn wrong: it is not drawn', () => {
  const o = site('b1'), d = LK.pack(o.plan, S, o.res, {});
  assert.strictEqual(LK.unpack(Object.assign({}, d, { v: LK.V + 1 })), null);
  assert.strictEqual(LK.unpack(null), null);
  assert.strictEqual(LK.unpack({}), null);
});

test('the link and its code', () => {
  assert.strictEqual(LK.url('https://suryax-design.example.workers.dev/', 'K7M2P9QX4T'), 'https://suryax-design.example.workers.dev/d/K7M2P9QX4T');
  assert.strictEqual(LK.url('design.stgreenenergy.in', 'K7M2P9QX4T'), 'https://design.stgreenenergy.in/d/K7M2P9QX4T');
  assert.strictEqual(LK.codeText('k7m2p9qx4t'), 'K7M2-P9QX-4T');
  assert.strictEqual(LK.codeOf(' k7m2-p9qx 4t '), 'K7M2P9QX4T');
  assert.strictEqual(LK.codeOf('K7M2P9QX4'), '');
  assert.ok(LK.isCode('K7M2P9QX4T') && !LK.isCode('K7M2P9QX40') && !LK.isCode('') && !LK.isCode('../etc'));
});

test('the words of a direction', () => {
  assert.deepStrictEqual([0, 44, 90, 180, 200, 270, 359].map(LK.facesWord), ['north', 'north-east', 'east', 'south', 'south', 'west', 'north']);
});

test('the words of an approval are kept with the design, and an entry is never edited', () => {
  const o = site('b1'), d = LK.pack(o.plan, S, o.res, {});
  assert.strictEqual(d.terms, LK.TERMS.length - 1);
  // the first words, as customers approve in them from 6.20.0: this text of the test is not to be changed either
  assert.strictEqual(LK.terms({ terms: 1 }).yes, 'I have reviewed this design: the position of the panels, their height and the structure. The work will be carried out as shown here.');
  assert.strictEqual(LK.terms({ terms: 1 }).not, 'Price, payment and subsidy are in the quotation. They are not part of this approval.');
  assert.strictEqual(LK.terms({}), LK.terms({ terms: 1 }));
});

test('a changed design has another fingerprint; what the page does not show changes nothing', () => {
  const o = site('b1'), m = LK.mark(o.plan, S), copy = () => PL.clone(o.plan);
  assert.match(m, /^[0-9a-z]+\.[0-9a-z]+$/); assert.ok(m.length <= 40);
  // saved again, opened again, sent to another number, a lock, another size asked: the same design
  let p = copy(); p.updated = '2027-01-01T00:00:00Z'; p.site.mobile = '90000 00000'; p.site.notes = 'x'; p.view = { day: '6-21', time: 9 }; p.tables[0].locked = true; p.solar.target = { kw: 9 }; p.summary = { a: 1 };
  assert.strictEqual(LK.mark(p, S), m);
  assert.strictEqual(LK.mark(JSON.parse(JSON.stringify(o.plan)), S), m);
  assert.strictEqual(LK.pack(o.plan, S, o.res, {}).mark, m);
  // the table moved, a wall higher, another panel, the columns longer, the name corrected: a changed one
  for (const f of [(q) => { q.tables[0].cx += 100; }, (q) => { q.blocks[0].h += 150; }, (q) => { q.solar.watt = 590; }, (q) => { q.solar.structure.extra = 300; }, (q) => { q.site.customer = 'Mr. R. K. Sharma'; }, (q) => { q.site.faces = 170; }]) { p = copy(); f(p); assert.notStrictEqual(LK.mark(p, S), m); }
});

test('the road in front of the house and the steps after the approval are on the page', () => {
  const o = site('b1'), d = LK.pack(o.plan, S, o.res, { steps: LK.steps(S) });
  assert.deepStrictEqual(d.plan.site.sides, [{ wall: 0, kind: 'road' }]);
  assert.strictEqual(d.steps.length, 4); assert.strictEqual(d.tolerance, 300);
  // 7.0.0 (Bharat, 27 Dec): no fifth step, the fourth says only Switch-on; so do the settings of a phone that kept the steps of before, and a link already sent. His own words stay
  assert.deepStrictEqual(d.steps[3], { t: 'Switch-on', d: '' });
  const before = [{ t: 'Booking and documents', d: 'Day 1' }, { t: 'Net meter and switch-on', d: 'About day 45 to 60' }, { t: 'Subsidy in your account', d: 'About day 80 to 90' }, { t: 'Handover of the documents', d: 'Day 61' }];
  assert.deepStrictEqual(LK.steps({ linkSteps: before }), [{ t: 'Booking and documents', d: 'Day 1' }, { t: 'Switch-on', d: '' }, { t: 'Handover of the documents', d: 'Day 61' }]);
  assert.deepStrictEqual(LK.stepsOf({ steps: before }), LK.steps({ linkSteps: before })); assert.deepStrictEqual(LK.stepsOf({}), []);
  assert.deepStrictEqual(LK.steps({ linkSteps: [{ t: ' Booking ', d: ' Day 1 ' }, { t: '', d: 'x' }] }), [{ t: 'Booking', d: 'Day 1' }]);
  assert.deepStrictEqual(LK.steps({ linkSteps: [] }), []);
});

test('the message of the link: one message with the address, short when the design is revised', () => {
  const o = site('b1'), url = LK.url('design.stgreenenergy.in', 'K7M2P9QX4T'), more = { kind: 'link', url, contact: { name: 'Raj', role: 'Project Coordinator', phone: '98111 00001' }, company: { name: 'ST Green Energy', web: 'stgreenenergy.in' } };
  const a = R.shareText(o.plan, S, o.res, null, more), b = R.shareText(o.plan, S, o.res, null, Object.assign({}, more, { revised: true, note: 'The panels stand 1 m further back.' })), c = R.shareText(o.plan, S, o.res, null, Object.assign({}, more, { remind: true }));
  for (const t of [a, b, c]) { assert.ok(t.includes('https://design.stgreenenergy.in/d/K7M2P9QX4T\n')); assert.ok(/^Hi Ramesh Sharma ji,/.test(t), t); assert.ok(!/ASK|\u2013|\u2014|kWp|units/.test(t), t); }
  assert.ok(a.includes('ready!') && a.includes('You can approve it or ask for a change on the same page.') && a.includes('www.stgreenenergy.in'));
  assert.ok(b.includes('revised') && b.includes('What changed: The panels stand 1 m further back.') && !b.includes('www.'));
  assert.ok(c.includes('ready to view') && !c.includes('What changed'));
  const d = R.shareText(o.plan, S, o.res, null, Object.assign({}, more, { kind: 'pdf' }));
  assert.ok(d.includes('Design PDF attached') && d.includes(url));
});

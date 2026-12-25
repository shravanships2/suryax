/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved. */
/* 6.20.0: the design as the customer's page gets it (engine/link.js): the same roof, the same tables and the same
   numbers built again from what is sent; nothing private in it; the link and its code.
   node --test test/link200.test.js */
const test = require('node:test');
const assert = require('node:assert');
for (const f of ['units', 'geo', 'sun', 'kit', 'profiles', 'types', 'plan', 'solar', 'la', 'equip', 'shade', 'layout', 'report', 'elec', 'examples', 'training', 'training-data', 'link']) require('../www/js/engine/' + f + '.js');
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
  assert.strictEqual(u.map.length, 1);
  assert.strictEqual(u.map[0].sun.length, mid.length);
  let far = 0;
  for (let i = 0; i < mid.length; i++) far = Math.max(far, Math.abs(u.map[0].sun[i] - mid[i]));
  assert.ok(far <= 0.004, 'the map within half a step of its 255: ' + far);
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

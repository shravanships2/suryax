/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved. */
/* 6.15.1: the quiet guide in the engine: what is still not measured (To measure), its order by what it can change, the
   six steps of a plan and its Next line, and the plan's state. node --test test/guide151.test.js */
const test = require('node:test');
const assert = require('node:assert');
for (const f of ['units', 'geo', 'sun', 'kit', 'profiles', 'types', 'looks', 'cities', 'plan', 'solar', 'la', 'equip', 'shade', 'layout', 'report', 'elec', 'examples']) require('../www/js/engine/' + f + '.js');
const { plan: PL, report: R, layout: LY, examples: X } = globalThis.RP;
const S = PL.SETTINGS;
const run = (p) => { const r = R.evaluate(p, S); R.shadeOf(p, S, r); return r; };
const keys = (list) => list.map((x) => x.key.replace(/:.*$/, '') + ':' + x.what).join(' ');

test('6.15.1: a new plan by chips: the facing and the surroundings are still to measure', () => {
  const p = PL.newPlan(S, { customer: 'A', faces: 180, measured: true });
  p.site.facesHow = 'chip';
  const r = run(p);
  const t = R.toMeasure(p, S, r);
  assert.equal(keys(t), 'faces:facing open:open');
  assert.equal(t[0].how, 'approximate direction, within 22.5°');
  assert.equal(R.draftText(t), 'Draft: 1 measurement pending, surroundings not entered');
  // the facing typed, nothing taller around said: nothing left, the plan is Measured
  p.site.facesHow = 'typed'; p.site.open = true;
  const t2 = R.toMeasure(p, S, run(p));
  assert.equal(t2.length, 0);
  assert.equal(R.draftText(t2), null);
  assert.equal(R.stateOf(p, S, run(p)).key, 'measured');
});

test('6.15.1: a plan made before 6.15.1 keeps its facing and parapet as they were', () => {
  const p = PL.samplePlan(S);
  delete p.q;
  const t = R.toMeasure(p, S, run(p));
  assert.ok(!t.some((x) => x.what === 'facing' || x.what === 'parapet'), keys(t));
});

test('6.15.1: the sample plan: every number not measured, by what it is', () => {
  const p = PL.samplePlan(S);
  const r = run(p);
  const t = R.toMeasure(p, S, r);
  const W = r.W, name = (x) => x.label;
  assert.ok(t.some((x) => x.what === 'parapet' && x.label === 'Parapet of the house'), 'the parapet of the house, not typed');
  assert.ok(t.some((x) => x.what === 'size' && /Size of the water tank/.test(name(x)) && x.how === 'standard for its capacity'));
  assert.ok(t.some((x) => x.what === 'pos' && /Position of the AC/.test(name(x)) && x.n === 2));
  const n1 = t.find((x) => x.what === 'height' && /the left neighbour/.test(name(x)));
  assert.ok(n1 && n1.how === 'counted floors' && n1.margin === PL.HOW_ERR.floors, JSON.stringify(n1));
  // the mumty's size and height were typed: not in the list; its place was not
  const mum = W.list.find((w) => w.own && w.kind === 'mumty');
  assert.ok(!t.some((x) => x.id === mum.id && (x.what === 'size' || x.what === 'height')));
  assert.ok(t.some((x) => x.id === mum.id && x.what === 'pos'));
  const d = R.draftText(t);
  assert.match(d, /^Draft: \d+ measurements pending$/);
  // typing a number takes it off
  p.blocks.find((b) => b.id === mum.id).m.pos = 1;
  assert.ok(!R.toMeasure(p, S, run(p)).some((x) => x.id === mum.id));
});

test('6.15.1: a worked example is a finished survey; its counted floors stay to measure', async () => {
  const p = X.build('house', S);
  await LY.place(p, S, {});
  const r = run(p);
  const t = R.toMeasure(p, S, r);
  assert.ok(t.length > 0 && t.every((x) => x.what === 'height' && x.how === 'counted floors'), keys(t));
});

test('6.15.1: To measure in order: what can put panels in shade first', async () => {
  const p = X.build('house', S);
  await LY.place(p, S, {});
  const r = run(p);
  const t = R.toMeasure(p, S, r);
  const wt = R.weigh(p, S, r, t);
  const o = R.measureOrder(t, wt);
  assert.equal(o.length, t.length);
  // the weights are what the 21 December check gives with that one thing 500 mm taller
  for (const x of o) assert.ok(typeof (wt[x.key] || 0) === 'number');
  const w = o.map((x) => wt[x.key] || 0);
  assert.deepEqual(w, w.slice().sort((a, b) => b - a), 'heaviest first: ' + w);
  const top = o[0];
  if (wt[top.key]) assert.match(top.can, /^may shade \d+ panels? on 21 December$/);
  // a taller neighbour right in front of the panels: the weight says how many it shades
  // the table at the front left of the roof, clear on 21 December: the taller neighbour, 500 mm taller than counted,
  // would put 2 panels in shade, and To measure says so first
  const q = PL.clone(p), tb = q.tables.find((x) => x.ours !== false);
  tb.cx = 3500; tb.cy = 4600; q.solar.mode = 'hand';
  const r2 = run(q), t2 = R.toMeasure(q, S, r2), w2 = R.weigh(q, S, r2, t2), o2 = R.measureOrder(t2, w2);
  assert.equal(r2.shade.decPanels, 0);
  const nb = r2.W.list.find((w) => w.kind === 'neighbour' && w.b.floors === 3);
  assert.equal(w2['height:' + nb.id], 2);
  assert.equal(o2[0].id, nb.id);
  assert.equal(o2[0].can, 'may shade 2 panels on 21 December');
});

test('6.15.1: the six steps and the Next line', () => {
  const p = PL.newPlan(S, { customer: 'B', faces: null, measured: true });
  const r = run(p);
  const n = R.next(p, S, r);
  assert.equal(n.steps.map((s) => s.key).join(), 'roof,on,around,panels,check,share');
  assert.equal(n.steps[0].state, 'bad', 'no facing: a fault on Roof');
  assert.equal(n.line.state, 'bad');
  assert.match(n.line.text, /^Fix: House facing: not set$/);
  p.site.faces = 180; p.site.facesHow = 'typed';
  const r2 = run(p), n2 = R.next(p, S, r2);
  assert.equal(n2.steps[0].state, 'ok');
  assert.equal(n2.steps[2].state, 'todo', 'nothing around yet');
  assert.match(n2.line.text, /^Next: surroundings$/);
  p.site.open = true;
  const r3 = run(p), n3 = R.next(p, S, r3);
  assert.equal(n3.steps[2].state, 'ok');
  assert.equal(n3.steps[3].state, 'todo', 'no panels yet');
  assert.match(n3.line.text, /^Next: no panels placed/);
});

test('6.15.1: a plan measured whole with its panels placed is ready to share', async () => {
  const p = X.build('free', S);
  await LY.place(p, S, {});
  p.site.open = true;
  const r = run(p);
  const t = R.toMeasure(p, S, r);
  const n = R.next(p, S, r, t);
  if (!t.length && !r.shade.decPanels && !r.doubtPanels) {
    assert.equal(n.line.state, 'ok');
    assert.equal(n.line.text, 'Ready to share');
    assert.equal(n.steps[5].state, 'ok');
  } else assert.notEqual(n.line.state, 'ok', JSON.stringify({ t: keys(t), d: r.shade.decPanels, doubt: r.doubtPanels }));
});

test('6.15.1: the plan\'s state: Draft, Measured, Approved, Changed after approval', () => {
  const p = PL.newPlan(S, { customer: 'C', faces: 180, measured: true });
  p.site.open = true;
  assert.equal(R.stateOf(p, S, run(p)).text, 'Measured');
  p.site.facesHow = 'chip';
  const d = R.stateOf(p, S, run(p));
  assert.equal(d.key, 'draft');
  assert.equal(d.sub, 'Draft: 1 measurement pending');
  p.approved = { key: 'k1', at: '2026-12-18' };
  assert.equal(R.stateOf(p, S, run(p), null, 'k1').text, 'Approved');
  assert.equal(R.stateOf(p, S, run(p), null, 'k2').text, 'Changed after approval');
});

/* 7.0.0: the company's settings as one body, the rules a plan keeps, and what a plan and a link of before keep (docs/next/brief.md, C; www/js/company.js, engine/plan.js: RULES, pin) */
const test = require('node:test'), assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path');
const { RP, site } = require('./sites700.js'), C = require('../www/js/company.js');
const { plan: PL, cities: CT, report: R, link: LK } = RP;
const fresh = () => JSON.parse(JSON.stringify(PL.SETTINGS));
// the order of the keys as a jsonb column of Arka's gives them back
const other = (v) => (Array.isArray(v) ? v.map(other) : v && typeof v === 'object' ? Object.keys(v).sort().reverse().reduce((o, k) => { o[k] = other(v[k]); return o; }, {}) : v);

test('the body has every company setting and nothing of the phone\'s own', () => {
  const S = fresh(); Object.assign(S, { executive: 'A name', city: 'delhi', contrast: true, before: { wallGap: 1 }, designPage: 'design.example.in', designPageFrom: 'team', unit: 'ft' });
  const b = C.body(S), keys = Object.keys(b.set), all = [].concat(...C.PARTS.map((p) => p[2]));
  assert.equal(new Set(all).size, all.length, 'no setting in two parts');
  assert.ok(keys.every((k) => all.includes(k)));
  for (const k of ['executive', 'feet', 'eyeH', 'quality', 'guideMode', 'lockHouse', 'awake', 'contrast', 'city', 'before', 'designPage', 'designPageFrom', 'unit', 'location', 'version']) assert.ok(!all.includes(k), k + ' is the phone\'s own');
  // what is left of SETTINGS is known: the phone's own, or never on a screen (docs/next/settings.md)
  const known = new Set(all.map((k) => k.split('.')[0]).concat(['version', 'executive', 'walkway', 'roomClear', 'feet', 'eyeH', 'city', 'awake', 'contrast', 'facing', 'location', 'quality', 'guideMode', 'designPage', 'designPageFrom', 'lockHouse']));
  assert.deepEqual(Object.keys(PL.SETTINGS).filter((k) => !known.has(k)), [], 'a new setting belongs to one of the three places: company.js, PARTS, or the list above');
});

test('a body goes out and comes back as it was, whatever the order of its keys; the phone\'s own stay', () => {
  const A = fresh(); A.wallGap = 450; A.company = { name: 'ST Green Energy', logo: 'data:image/png;base64,AAAA' }; A.panel = { id: 'x', watt: 600, L: 2382, W: 1134, T: 30, gap: 20 }; A.cities = [{ id: 'hyderabad', units: 1450 }]; A.eyeH = 1600;
  const B = fresh(); B.eyeH = 1480; B.contrast = true; B.linkSteps = [{ t: 'Old step', d: '' }];
  C.put(B, other(C.body(A)));
  assert.deepEqual(C.differs(A, B), []); assert.ok(C.same(C.body(A), C.body(B)));
  assert.equal(B.wallGap, 450); assert.equal(B.panel.watt, 600); assert.equal(B.eyeH, 1480); assert.equal(B.contrast, true); assert.equal(B.linkSteps, undefined, 'the company has no steps of its own: the app\'s are taken');
  A.checkTo = 16; A.company.phone = '9811100001';
  assert.deepEqual(C.differs(A, B), ['company', 'sun']);
});

test('a plan keeps the rules it was made with; a new one has those of today', () => {
  const S = fresh(), p = PL.pin(PL.newPlan(S, { l: 9000, w: 12000, floors: 2, faces: 180 }), S, true);
  assert.deepEqual(Object.keys(p.rules).sort(), PL.RULES.concat(['city', 'unitsPerKwp']).sort());
  Object.assign(S, { wallGap: 600, clearance: 300, checkFrom: 10, checkTo: 14, unitsPerKwp: 1400, parapetT: 230 });
  const s = CT.settings(p, S);
  assert.deepEqual([s.wallGap, s.clearance, s.checkFrom, s.checkTo, s.unitsPerKwp, s.parapetT], [300, 150, 9, 15, 1310, 150]);
  assert.equal(CT.settings(p, s), s, 'asked twice, nothing changes');
  const q = PL.pin(PL.newPlan(S, { l: 9000, w: 12000, floors: 2, faces: 180 }), S, true), t = CT.settings(q, S);
  assert.deepEqual([t.wallGap, t.checkTo, t.unitsPerKwp], [600, 14, 1400]);
  // the plan's own clearance over the rules, as before
  p.solar.wallGap = 250; assert.equal(CT.settings(p, S).wallGap, 300);
});

test('a plan of before 7.0.0 is worked out with what its phone had on the day of the update, to the last digit', () => {
  const S = fresh(); Object.assign(S, { wallGap: 350, unitsPerKwp: 1290 });
  const p = site(3, { hand: true }).p;
  const was = R.evaluate(JSON.parse(JSON.stringify(p)), S);
  R.shadeOf(p, S, was);
  assert.ok(was.count > 0 && was.gen.per === 1290);
  // the update: the rules of that day are kept; then the company's values come from Arka
  S.before = PL.rulesOf(S); Object.assign(S, { wallGap: 900, unitsPerKwp: 1500, checkFrom: 8, itemGap: 1200 });
  const now = R.evaluate(p, S); R.shadeOf(p, S, now);
  assert.equal(p.rules, undefined);
  assert.equal(now.units, was.units); assert.equal(now.count, was.count); assert.deepEqual(now.ours.map((g) => g.fit.ok), was.ours.map((g) => g.fit.ok)); assert.equal(now.shade.score, was.shade.score);
  // pinned with its first change: the same, now in the plan
  PL.pin(p, S); assert.equal(p.rules.wallGap, 350); assert.equal(p.rules.unitsPerKwp, 1290);
  const T = Object.assign(fresh(), { unitsPerKwp: 1600, wallGap: 200 }), there = R.evaluate(p, T); R.shadeOf(p, T, there);
  assert.deepEqual([there.gen.per, there.units], [1290, was.units], 'and on another phone');
});

test('the units of a plan go with its city: another city takes its own', () => {
  const S = fresh(), agra = PL.pin(PL.newPlan(S, { l: 9000, w: 12000 }), S, true), delhi = CT.get('delhi', S);
  assert.equal(CT.settings(agra, S).unitsPerKwp, 1310);
  CT.put(agra, delhi);
  assert.equal(agra.rules.unitsPerKwp, undefined, 'the number of the city before is gone');
  assert.equal(CT.settings(agra, S).unitsPerKwp, delhi.units); assert.equal(CT.settings(agra, S).wallGap, 300);
  PL.pin(agra, S); assert.equal(agra.rules.unitsPerKwp, delhi.units); assert.equal(agra.rules.city, 'delhi');
  S.cities = [{ id: 'delhi', units: 1111 }];
  assert.equal(CT.settings(agra, S).unitsPerKwp, delhi.units, 'the company\'s new number is for the plans made after it');
});

test('a design that was sent keeps its mark: rules, and what the plan has of its own, are not in it; what they change is', () => {
  const S = fresh(), p = PL.samplePlan(S), mark = LK.mark(p, S);
  const q = PL.pin(JSON.parse(JSON.stringify(p)), S, true); q.own = { tolerance: 20 };
  assert.equal(LK.mark(q, S), mark);
  assert.equal(LK.mark(q, Object.assign(fresh(), { wallGap: 700 })), mark, 'the company\'s new clearance does not change a plan that is there');
  q.rules.wallGap = 700; assert.notEqual(LK.mark(q, S), mark);
  assert.equal(LK.planFor(q).rules, undefined); assert.equal(LK.planFor(q).own, undefined);
  assert.equal(LK.toleranceOf(q, S), 20); assert.equal(LK.toleranceOf(p, S), 300);
});

test('docs/next/settings.md names every part of Company settings', () => {
  const f = path.join(__dirname, '../docs/next/settings.md');
  if (!fs.existsSync(f)) return;
  const t = fs.readFileSync(f, 'utf8');
  for (const p of C.PARTS) assert.ok(t.includes(p[1]), p[1]);
});

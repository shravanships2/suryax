/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved. */
/* 6.14.2: cards, structures, settings. Where each number of a type comes from, a blank type, the column distances, the
   parts list of a table and of a plan, the 4-panel table offered, a wall with a building against it, the trade's terms.
   node --test test/types142.test.js */
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
for (const f of ['units', 'geo', 'sun', 'kit', 'profiles', 'types', 'looks', 'cities', 'plan', 'solar', 'la', 'equip', 'shade', 'layout', 'report', 'elec', 'examples']) require('../www/js/engine/' + f + '.js');
const { plan: PL, types: T, kit: K } = globalThis.RP;
const S = PL.SETTINGS;

test('6.14.2: the column distances of his tables, the diagonal worked out and a measured one beside it', () => {
  const want = { '2x2': [2320], '2x3': [2180], '2x4': [2320, 2320], '2x5': [2250, 2250] };
  const diag = { 2180: 3495, 2320: 3584, 2250: 3539 };
  for (const t of T.DEFAULTS) for (const [k, J] of Object.entries(want)) {
    const c = T.columns(t, k);
    assert.equal(c.fb, 2732, 'front to back is the type\'s');
    assert.deepEqual(c.bays.map((b) => b.ff), J, k + ' front to front');
    assert.deepEqual(c.bays.map((b) => b.bb), J, k + ' back to back follows');
    assert.deepEqual(c.bays.map((b) => Math.round(b.diag)), J.map((j) => diag[j]), k + ' diagonal');
    assert.equal(Math.round(c.tilt * 100) / 100, 12.39);
  }
  const t = T.clone(T.ASK_HDG);
  t.sets['2x3'].diag = [3499];
  assert.equal(T.columns(t, '2x3').bays[0].agrees, true, 'within 5 it agrees');
  t.sets['2x3'].diag = [3505];
  const b = T.columns(t, '2x3').bays[0];
  assert.equal(b.agrees, false); assert.equal(Math.round(b.off), 10);
});

test('6.14.2: a table\'s parts list in one line, and the 8-panel table\'s pieces', () => {
  const m = T.summary(T.ASK_HDG, '2x4');
  assert.equal(m.text, '22 steel parts, 144 kg, 6 base plates, 24 anchors, 94 bolts');
  const rows = T.partsList(T.ASK_HDG, '2x4').rows.filter((x) => x.len).map((x) => [x.label, x.n, x.len]);
  assert.deepEqual(rows, [['Columns, front', 3, 1800], ['Columns, rear', 3, 2400], ['Rafters', 3, 4000], ['Purlins', 8, 2470], ['Side bracing', 3, 858], ['Rear bracing', 2, 2575]]);
  assert.equal(T.summary(T.ASK_HDG, '2x2').steel, 13);
});

test('6.14.2: where each number comes from, and the line under a type\'s name', () => {
  const t = T.clone(T.ASK_HDG);
  assert.equal(T.srcOf(t, 'parts.purlin.d.B'), 'photo');
  assert.equal(T.srcOf(t, 'parts.purlin.d.H'), 'drawing');
  assert.equal(T.srcOf(t, 'parts.rear.d.t'), 'invoice');
  assert.equal(T.srcOf(t, 'anchors.n'), 'assumed');
  assert.equal(T.srcOf(t, 'sets.2x3.J.0'), 'assumed');
  assert.equal(T.srcOf(t, 'sets.2x3.purlin.0'), 'invoice');
  assert.equal(T.srcOf(T.ASK_ZAM, 'parts.column.d.D'), 'invoice');
  assert.equal(T.srcOf(T.ASK_ZAM, 'frame.A'), 'word');
  const line = T.sourceLine(t, S);
  assert.equal(line.state, 'warn');
  assert.equal(line.text, 'Complete. To measure: purlin B (read from a photo), anchors a plate (assumed), the 4-panel table (assumed), the 6-panel table, bay spacing (assumed).');
  // measured, a number leaves the line
  for (const p of ['parts.purlin.d.B', 'anchors.n', 'sets.2x2', 'sets.2x3.J.0']) T.setSrc(t, p, 'measured');
  assert.equal(T.sourceLine(t, S).state, 'ok');
});

test('6.14.2: a blank type is not offered until its frame, distances, steel and a table are filled', () => {
  const b = T.blank(S);
  assert.equal(T.ready(b, S), false);
  assert.deepEqual(T.missing(b), { frame: 11, distances: true, steel: 6, steelOf: 6, tables: true });
  assert.equal(T.sourceLine(b, S).text, 'To fill: frame 11 of 11, column spacing, steel 6 of 6, a table offered.');
  // filled with ASK's numbers it is ready
  const a = T.ASK_HDG;
  b.frame = T.clone(a.frame); b.parts = T.clone(a.parts); b.plate = T.clone(a.plate);
  assert.equal(T.ready(b, S), false, 'no table yet');
  assert.ok(T.missing(b).tables);
  b.sets['2x3'] = T.clone(a.sets['2x3']);
  assert.equal(T.ready(b, S), true);
  // a blank type's numbers have no source until one is given
  assert.equal(T.srcOf(b, 'frame.A'), null);
});

test('6.14.2: the 4-panel table offered in both of his types, and settings of before brought to it', () => {
  for (const t of T.DEFAULTS) { assert.ok(t.sets['2x2'].offered); assert.ok(!t.sets['2x2'].trial); }
  const old = T.clone(T.DEFAULTS);
  Object.assign(old[0].sets['2x2'], { offered: false, trial: true }); delete old[0].src;
  delete old[1].sets['2x2']; delete old[1].src;
  const up = T.upgrade14(old);
  assert.ok(up[0].sets['2x2'].offered && !up[0].sets['2x2'].trial && up[0].src);
  assert.ok(up[1].sets['2x2'].offered && up[1].src);
  // a copy of his keeps what it has
  const mine = Object.assign(T.clone(T.ASK_HDG), { id: 'mine' }); delete mine.sets['2x2'];
  T.upgrade14([mine]);
  assert.ok(!mine.sets['2x2']);
  // a plan of 3 panels takes the 4-panel table
  assert.deepEqual(K.setSizes(T.toKit(T.ASK_ZAM), 'zam'), ['2x2', '2x3', '2x4', '2x5']);
});

test('6.14.2: a wall with a building against it has no chajja to stand a parapet on', () => {
  const p = PL.samplePlan(S), H = p.blocks.find((b) => b.kind === 'house');
  H.ch = { out: 600, t: 100 };
  const W = PL.world(p, S), w = W.by.get(H.id);
  const blocked = w.poly.map((_, i) => PL.chajjaBlocked(w, W, i));
  assert.ok(blocked.some((x) => /^(Right|Rear|Left) neighbour$/.test(x || '')), 'a neighbour stands against a wall of the sample house: ' + blocked.join(', '));
  assert.ok(blocked.some((x) => x === null), 'and the other walls have room');
});

test('6.14.2: the tank\'s name with its litres as a number is written', () => {
  const p = PL.samplePlan(S), W = PL.world(p, S);
  const tank = W.list.find((w) => w.kind === 'tank');
  assert.equal(tank.label, 'Water tank 1,000 L');
  assert.equal(PL.low(tank.label), 'water tank 1,000 L');
});

test('6.14.2: the trade\'s terms: no Sun score on a screen, the PDF, the video or the message', () => {
  const dir = path.join(__dirname, '..', 'www', 'js');
  for (const f of ['sunui.js', 'solarui.js', 'doc.js', 'video.js', 'engine/report.js', 'share.js']) {
    const src = fs.readFileSync(path.join(dir, f), 'utf8');
    // strings only: comments may still say what was before
    const strings = src.match(/'(?:[^'\\\n]|\\.)*'/g) || [];
    for (const x of strings) {
      assert.ok(!/sun score/i.test(x), f + ': ' + x);
      // a label is Generation*: the units stay as the unit of a number ("about 4,160 units a year*")
      assert.ok(!/^'(Units a year\*|Units a day\*|Estimated generation)/.test(x), f + ': ' + x);
      assert.ok(!/° up/.test(x), f + ': ' + x);
    }
  }
});

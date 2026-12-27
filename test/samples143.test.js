/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved. */
/* 6.14.3: a building stands over the walls below on a chajja edge (open point 313), and the samples of How to use.
   node --test test/samples143.test.js */
const test = require('node:test');
const assert = require('node:assert');
for (const f of ['units', 'geo', 'sun', 'kit', 'profiles', 'types', 'looks', 'cities', 'plan', 'solar', 'la', 'equip', 'shade', 'layout', 'report', 'elec', 'examples']) require('../www/js/engine/' + f + '.js');
const { geo: G, plan: PL, report: R } = globalThis.RP;
const S = PL.SETTINGS, world = (p) => PL.world(p, S);

test('6.14.3: on a chajja edge a mumty stands over the walls below, a thing may stand on the chajja', () => {
  const p = PL.samplePlan(S), H = p.blocks.find((b) => b.kind === 'house'), m = p.blocks.find((b) => b.kind === 'mumty' && b.on === H.id);
  p.blocks = p.blocks.filter((b) => b.on !== m.id);
  // the mumty moved to the front: 200 from the outer face of wall 1, 50 inside the parapet's inside face
  m.pts = [[1000, 200], [4000, 200], [4000, 3100], [1000, 3100]];
  let W = world(p);
  assert.equal(PL.misfit(W, W.by.get(m.id)), null, 'with the parapet on the wall it stands inside it');
  // the parapet of wall 1 on the chajja edge: the walls below stand 600 in, the mumty is 400 on the chajja
  H.ch = { out: 600, t: 100, pe: [true, false, false, false] };
  W = world(p);
  const bad = PL.misfit(W, W.by.get(m.id));
  assert.ok(bad && bad.wall && bad.below, 'on the chajja');
  assert.equal(bad.i, 0); assert.equal(bad.by, 400);
  assert.equal(PL.misfitText(bad, { short: true }), 'the sunshade of the front wall');
  assert.equal(PL.misfitText(bad), '400 on the sunshade of the front wall, beyond the wall below');
  const line = R.issues(p, S, R.evaluate(p, S)).find((x) => x.ref && x.ref.past && x.ref.block === m.id);
  assert.equal(line.text, 'The staircase headroom extends 400 mm onto the sunshade of the front wall of the house, beyond the wall below it. Move it inside.');
  // Move inside: the free place nearest to it, over the walls below
  const d = PL.freeSpot(W, PL.wallsOf(W.by.get(m.id)).map((v) => v.slice()), H.id, [m.id], { room: true, step: 50 });
  assert.ok(d && d[1] >= 395 && d[1] <= 450 && Math.abs(d[0]) <= 50, 'moved back by about 400: ' + d);
  // the most a typed width toward wall 1 may reach: the outer face of the walls below
  const grow = (y) => { const q = PL.clone(p), b = q.blocks.find((x) => x.id === m.id); b.pts = [[1000, y], [4000, y], [4000, 3100], [1000, 3100]]; const W2 = world(q); return PL.misfit(W2, W2.by.get(m.id)); };
  assert.equal(grow(605), null);
  assert.ok(grow(560).below);
  // a thing (an AC) on the chajja inside the parapet: as before, it is what the customer has
  const ac = p.blocks.find((b) => b.kind === 'ac');
  ac.pts = [[5000, 200], [5850, 200], [5850, 530], [5000, 530]];
  W = world(p);
  assert.equal(PL.misfit(W, W.by.get(ac.id)), null);
  // the limit of each: a thing the inside face of the parapet, a room the walls below
  const Hw = W.by.get(H.id);
  assert.equal(Math.round(G.bbox(PL.limitOf(Hw, false))[1]), 150);
  assert.equal(Math.round(G.bbox(PL.limitOf(Hw, true))[1]), 600);
});

/* the samples: each opens, is laid out as the app does when it opens, and shows what its card says */
const { examples: X, layout: LY } = globalThis.RP;
async function opened(id) {
  const p = X.build(id, S);
  PL.normalise(p, S);
  if (p.solar.mode === 'auto' && !p.tables.some((t) => t.ours !== false) && p.solar.target !== undefined) await LY.place(p, S);
  return p;
}

test('6.14.3: eight samples, each with its question; built as plans of their own', async () => {
  assert.deepEqual(X.SAMPLES.map((s) => s.n), ['S1', 'S2', 'S3', 'S4', 'S5', 'S6', 'S7', 'S8']);
  for (const s of X.SAMPLES) {
    const p = await opened(s.id);
    assert.equal(p.id, 'sample-' + s.id);
    assert.ok(/^Sample S\d/.test(p.site.customer), p.site.customer);
    const res = R.evaluate(p, S);
    assert.ok(res.count > 0, s.id + ' has panels');
    assert.ok(res.ours.every((g) => g.fit.ok), s.id + ': every table fits');
    for (const w of res.W.list) assert.equal(PL.misfit(res.W, w), null, s.id + ': ' + w.label + ' stands where it may');
  }
});

test('6.14.3: S1, clear on 21 December, shaded by the tower in spring and autumn', async () => {
  const F = await X.facts('s1', await opened('s1'), S);
  assert.equal(F.dec, 0, 'no panel in shade on 21 December');
  assert.ok(F.tower && F.tower.days > 30, 'the tower shades on ' + (F.tower && F.tower.days) + ' days');
  const spring = F.tower.periods.some((r) => r.a >= 31 && r.a <= 120), autumn = F.tower.periods.some((r) => r.b >= 213 && r.b <= 304);
  assert.ok(spring && autumn, 'a period in spring and one in autumn');
  assert.ok(F.tower.from >= 9 && F.tower.to <= 12, 'in the morning');
  assert.ok(F.tower.worst && F.tower.worst.n >= 1);
});

test('6.14.3: S2, one metre away from the taller neighbour gives more sun', async () => {
  const F = await X.facts('s2', await opened('s2'), S);
  assert.ok(F.a.fits && F.b.fits);
  assert.ok(F.b.access > F.a.access + 0.02, 'solar access ' + F.a.access + ' to ' + F.b.access);
  assert.ok(F.gain > 100, F.gain + ' units more');
  assert.equal(F.nb.above, 3200, 'one floor taller');
});

test('6.14.3: S3, raise it or move it: each clears 21 December', async () => {
  const p = await opened('s3'), F = await X.facts('s3', p, S);
  assert.ok(F.dec >= 1, 'the mumty shades the front row on 21 December');
  assert.ok(F.raise && F.raise.by <= 1500 && F.raise.cols[0] === 1800 + F.raise.by && F.raise.cols[1] === 2400 + F.raise.by);
  assert.ok(F.move && F.move.by <= 3000);
  // what the card says is so: raised by that much, no panel in shade on 21 December
  const q = PL.clone(p); q.tables[0].extra = F.raise.by;
  const r = R.evaluate(q, S); R.shadeOf(q, S, r);
  assert.equal(r.shade.decPanels, 0); assert.ok(r.ours[0].fit.ok);
});

test('6.14.3: S4, will 8 fit: the 8-panel table does not, two tables do', async () => {
  const F = await X.facts('s4', await opened('s4'), S);
  assert.equal(F.south.six.ok, true);
  assert.equal(F.south.eight.ok, false); assert.match(F.south.eight.why, /civil blocks need 4,890 across, roof has 4,380/);
  assert.ok(F.east.eight.ok && F.east.eight.out > 0 && F.west.eight.ok && F.west.eight.out > 0, 'east and west only past the house');
  assert.equal(F.laid.placed, 8);
  // 6.16.0: with no place empty first: two 4-panel tables (before, a 6-panel one and two panels on a 4-panel one)
  assert.deepEqual(F.laid.tables.map((t) => [t.set, t.count]), [['4-panel table (2 × 2)', 4], ['4-panel table (2 × 2)', 4]]);
});

test('6.16.0: the ways to carry 8 panels: no place empty first, one table before two, the 4-panel table like any other', () => {
  const K = globalThis.RP.kit, p = X.build('tight', S), kit = p.solar.kit || K.KIT;
  const o8 = K.options(kit, p.solar.structure.set, 1134, 8, null);
  assert.deepEqual(o8.map((o) => [o.tables.join(','), o.spare]), [['2x4', 0], ['2x2,2x2', 0], ['2x5', 2], ['2x3+2x2', 2], ['2x3,2x2', 2]]);
  // five panels: a 6-panel table carries them alone, with one place empty
  assert.deepEqual(K.options(kit, p.solar.structure.set, 1134, 5, null)[0].tables, ['2x3']);
});

test('6.14.3: S5, over the mumty or turned to the east', async () => {
  const F = await X.facts('s5', await opened('s5'), S);
  assert.equal(F.need, F.extra, 'the least that clears is what the plan has');
  assert.deepEqual(F.cols, [1800 + F.extra, 2400 + F.extra]);
  assert.equal(F.south.ok, false); assert.ok(F.south.out > 0, 'facing south only past the house');
  assert.ok(F.turned && F.turned.fits && F.turned.facing === 90);
  assert.ok(F.units > F.turned.units, 'over the mumty facing south makes more');
});

test('6.14.3: S6, along the walls or exact south', async () => {
  const F = await X.facts('s6', await opened('s6'), S);
  assert.equal(F.faces, 210);
  assert.equal(F.walls.placed, 9); assert.equal(F.south.placed, 9);
  assert.equal(F.walls.tables.length, 1); assert.equal(F.south.tables.length, 2);
  assert.ok(Math.abs(F.south.units - F.walls.units) < F.walls.units * 0.02, 'the facing changes the units little');
  assert.ok(F.walls.kg < F.south.kg, 'one table, less steel');
});

test('6.14.3: S7, beside an old plant: clear of it, and its shade on the old panels said', async () => {
  const F = await X.facts('s7', await opened('s7'), S);
  assert.equal(F.old.n, 4); assert.equal(F.neu.count, 6);
  assert.ok(F.gap >= 300, 'kept clear: ' + F.gap);
  assert.ok(F.neu.access > 0.99, 'the old panels do not shade it');
  // 6.16.0: the best position counts the old panels too: none of them in shade on 21 December (4 of 4 without it)
  assert.equal(F.onOld.dec, 0, 'the old panels stay clear on 21 December');
  assert.ok(F.onOld.loss > F.onOld.alone && F.onOld.loss < 0.06, 'and what they lose over the year is said: ' + F.onOld.loss);
});

test('6.14.3: S8, 10 kW on two roofs with its parts list', async () => {
  const F = await X.facts('s8', await opened('s8'), S);
  assert.equal(F.count, 18); assert.equal(F.want, 18);
  assert.equal(new Set(F.tables.map((t) => t.on)).size, 2, 'two roofs');
  assert.equal(F.parts.steel, 48); assert.equal(Math.round(F.parts.kg), 336);
  assert.deepEqual([F.parts.plates, F.parts.anchors, F.parts.bolts, F.parts.blocks], [14, 56, 210, 14]);
});

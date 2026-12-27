/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved. */
/* 7.0.0: one word for each thing. The walls by the side they are on (PL.wallName and its forms), the names the app gave in older plans and links in today's words, a name a person typed
   as he typed it; the labels of the objects are those of the word list; the search knows the local words. */
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs'), path = require('path');
for (const f of ['units', 'geo', 'sun', 'kit', 'profiles', 'types', 'shapefit', 'looks', 'cities', 'plan', 'solar', 'la', 'equip', 'shade', 'layout', 'report', 'elec', 'examples', 'training', 'training-data', 'link', 'words']) require('../www/js/engine/' + f + '.js');
const { plan: PL, report: R, link: LK, words: WD, solar: SO } = globalThis.RP;
const S = PL.SETTINGS, read = (n) => JSON.parse(fs.readFileSync(path.join(__dirname, 'fixtures', n), 'utf8'));
const house = (pts, o) => { const p = PL.newPlan(S, Object.assign({ l: 9000, w: 12000, faces: 180 }, o)); p.blocks[0].pts = pts || p.blocks[0].pts; return p; };
const add = (p, kind, at, o) => { const b = PL.makeBlock(p, kind, at, o); p.blocks.push(b); return b; };

test('a wall by its side; with its number only where two walls are on one side', () => {
  const W = PL.world(house(), S), H = W.house;
  assert.deepStrictEqual([0, 1, 2, 3].map((i) => PL.wallName(H, i)), ['front wall', 'right wall', 'rear wall', 'left wall']);
  assert.deepStrictEqual([0, 1, 2, 3].map((i) => PL.wallTag(H, i)), ['1 Front', '2 Right', '3 Rear', '4 Left']);
  assert.strictEqual(PL.theWall(H, 2), 'the rear wall'); assert.strictEqual(PL.theWall(H, 2, true), 'the rear side'); assert.strictEqual(PL.wallBoth(H, 2), 'Wall 3, rear');
  // an L (the front right corner is missing): walls 1 and 3 look to the road, walls 2 and 4 to the right
  const L = PL.world(house([[0, 0], [6000, 0], [6000, 4000], [9000, 4000], [9000, 12000], [0, 12000]]), S).house;
  assert.deepStrictEqual(L.poly.map((_, i) => PL.wallName(L, i)), ['front wall 1', 'right wall 2', 'front wall 3', 'right wall 4', 'rear wall', 'left wall']);
  assert.strictEqual(PL.theWall(L, 3), 'right wall 4'); assert.strictEqual(PL.theWall(L, 4), 'the rear wall');
  // a U open to the rear: three walls look to the rear
  const U = PL.world(house([[0, 0], [9000, 0], [9000, 12000], [6000, 12000], [6000, 7000], [3000, 7000], [3000, 12000], [0, 12000]]), S).house;
  assert.deepStrictEqual(U.poly.map((_, i) => PL.wallName(U, i)), ['front wall', 'right wall 2', 'rear wall 3', 'left wall 4', 'rear wall 5', 'right wall 6', 'rear wall 7', 'left wall 8']);
  // a plot that is not square: the side a wall looks to the most
  const T = PL.world(house([[0, 0], [9000, 900], [8200, 12000], [300, 11000]]), S).house;
  assert.deepStrictEqual(T.poly.map((_, i) => PL.wallName(T, i)), ['front wall', 'right wall', 'rear wall', 'left wall']);
});

test('several walls in one text', () => {
  const H = PL.world(house(), S).house;
  assert.strictEqual(PL.wallsName(H, [0, 1, 2, 3]), 'all walls'); assert.strictEqual(PL.wallsName(H, [2]), 'rear wall'); assert.strictEqual(PL.wallsName(H, [0, 2]), 'front and rear walls');
  assert.strictEqual(PL.wallsName(H, [0, 1, 2]), 'front, right and rear walls');
  const L = PL.world(house([[0, 0], [6000, 0], [6000, 4000], [9000, 4000], [9000, 12000], [0, 12000]]), S).house;
  assert.strictEqual(PL.wallsName(L, [1, 4]), 'right wall 2 and rear wall'); assert.strictEqual(PL.wallsName(L, [4, 5]), 'rear and left walls');
});

test('a room turned on the roof has the sides of the house, not its own first wall for the front', () => {
  const p = house(), b = add(p, 'mumty', [4500, 6000], { on: p.blocks[0].id, a: Math.PI });
  const w = PL.world(p, S).by.get(b.id);
  assert.deepStrictEqual(w.poly.map((_, i) => PL.wallName(w, i)).sort(), ['front wall', 'left wall', 'rear wall', 'right wall']);
  assert.strictEqual(PL.wallName(w, 0), 'rear wall', 'its first wall looks to the rear of the house');
});

test('a distance says the wall it is taken from: on the roof, and the gap of a building from our house', () => {
  const p = house(), t = add(p, 'tank', [1500, 10500], { on: p.blocks[0].id }), n = add(p, 'neighbour', [14500, 6000], {});
  const W = PL.world(p, S), say = (id) => { const w = W.by.get(id); return PL.wallDists(W, w).map((d) => PL.sideName(d, PL.refOf(W, w))); };
  assert.deepStrictEqual(say(t.id).sort(), ['the left wall', 'the rear wall']); assert.deepStrictEqual(say(n.id), ['the right wall']);
});

test('names the app gave become the common words, a name a person typed stays', () => {
  const now = { 'Mumty 1': 'Staircase headroom 1', Mumty: 'Staircase headroom', 'Tank 1,000 L 2': 'Water tank 1,000 L 2', 'Tank on a stand': 'Tank on stand', 'AC 2': 'AC unit 2', Dish: 'Dish antenna', 'Tin shed': 'Metal sheet roof', 'Duct (tattar) 2': 'Duct opening 2',
    'Water heater': 'Solar water heater', 'Part floor': 'Upper floor', Pots: 'Plant pots', 'Planters 2': 'Plant pots 2', 'Keep free': 'Keep-out area', 'Other thing 3': 'Other object 3', 'Column stub 4': 'Future column 4', 'Pipe run': 'Pipeline', 'Masonry tank': 'Concrete tank',
    'Square tank': 'Concrete tank', 'Overhead tank': 'Water tower', 'Chajja of the mumty': 'Sunshade of the staircase headroom', 'Mumty 2 of Neighbour 3': 'Staircase headroom 2 of Neighbour 3', 'Shade over the duct': 'Roof over the duct' };
  for (const [a, b] of Object.entries(now)) assert.strictEqual(PL.nameNow(a), b);
  for (const t of ['Lift room', 'Mumty with the store', 'Tank by the gate', 'Dadi ka kamra', 'Neighbour 2', 'Lightning arrester', '', 'Rohit']) assert.strictEqual(PL.nameNow(t), t, t);
  const p = house(); for (const n of ['Masonry tank', 'Mumty 1', 'Tank by the gate', 'Lift room']) add(p, 'box', [3000, 3000], { on: p.blocks[0].id }).name = n;
  const q = PL.normalise(JSON.parse(JSON.stringify(p)), S);
  assert.deepStrictEqual(q.blocks.slice(1).map((b) => b.name), ['Concrete tank', 'Staircase headroom 1', 'Tank by the gate', 'Lift room']);
  assert.deepStrictEqual(PL.world(q, S).list.slice(1).map((w) => w.label), ['Concrete tank', 'Staircase headroom 1', 'Tank by the gate', 'Lift room']);
  // a new word makes no new design: the mark of a design that was sent stays
  assert.strictEqual(LK.mark(q, S), LK.mark(Object.assign(JSON.parse(JSON.stringify(q)), { blocks: q.blocks.map((b) => Object.assign({}, b, b.name === 'Concrete tank' ? { name: 'Masonry tank' } : {})) }), S));
});

test('plans and designs of before open and name their things in the common words', () => {
  const bad = [];
  for (const { name, plan } of read('plans-180.json').plans) {
    const p = PL.normalise(JSON.parse(JSON.stringify(plan)), S), res = R.evaluate(p, S);
    for (const t of res.W.all.map((w) => w.label).concat(res.issues.map((i) => i.text), R.toMeasure(p, S, res).map((x) => x.label + ': ' + x.how), res.ours.map((g) => SO.fitText(g)))) { const x = WD.wrong(t); if (x) bad.push(name + ': ' + t); }
  }
  for (const f of ['design-v1.json', 'design-headroom.json']) { const u = LK.unpack(read(f)); assert.ok(u, f); for (const o of (u.year || { objects: [] }).objects) if (WD.wrong(o.name) || /^Tank|^Mumty/.test(o.name)) bad.push(f + ': ' + o.name); }
  assert.deepStrictEqual(bad, []);
  assert.deepStrictEqual(LK.unpack(read('design-headroom.json')).year.objects.map((o) => o.name), ['Water tank 1,000 L 3', 'Water tank 1,000 L 2', 'Staircase headroom 3', 'Lightning arrester']);
});

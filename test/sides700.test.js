'use strict';
/* 7.0.0: the sides of a house that is not a plain rectangle: the walls of a cut (an L, a T, a U) are one side, one building fills that corner and stands in nothing of ours; every wall has a side
   word as one sees the house from the road, and a building beside the house is named by it. */
const test = require('node:test'), assert = require('node:assert');
require('./sites700.js');
const RP = globalThis.RP, PL = RP.plan, G = RP.geo, S = JSON.parse(JSON.stringify(PL.SETTINGS));
const SH = {
  rect: [[0, 0], [9000, 0], [9000, 12000], [0, 12000]], frontRight: [[0, 0], [6000, 0], [6000, 4000], [9000, 4000], [9000, 12000], [0, 12000]], frontLeft: [[3000, 0], [9000, 0], [9000, 12000], [0, 12000], [0, 4000], [3000, 4000]],
  rearRight: [[0, 0], [9000, 0], [9000, 8000], [6000, 8000], [6000, 12000], [0, 12000]], rearLeft: [[0, 0], [9000, 0], [9000, 12000], [3000, 12000], [3000, 8000], [0, 8000]],
  U: [[0, 0], [3000, 0], [3000, 5000], [6000, 5000], [6000, 0], [9000, 0], [9000, 12000], [0, 12000]], T: [[3000, 0], [6000, 0], [6000, 4000], [9000, 4000], [9000, 12000], [0, 12000], [0, 4000], [3000, 4000]],
  slant: [[0, 0], [9000, 900], [8000, 12000], [500, 11000]],
};
const plan = (pts) => { const p = PL.newPlan(S, { l: 9000, w: 12000, floors: 2, faces: 180, measured: true }); p.blocks[0].pts = pts; p.blocks[0].par = { h: 900, t: 150 }; return p; };
const put = (p, i, above) => { const W = PL.world(p, S), b = PL.makeBlock(p, 'neighbour', [0, 0]); b.pts = PL.besideWall(W, i, 0); b.side = { i, gap: 0 }; b.above = above; p.blocks.push(b); return b; };

test('the walls of a cut belong together, every other wall stands alone', () => {
  const groups = (k) => { const H = PL.world(plan(SH[k]), S).house.poly, seen = new Set(), out = []; H.forEach((_, i) => { const c = PL.cutOf(H, i); if (!seen.has(c[0])) { seen.add(c[0]); out.push(c.map((x) => x + 1).join('+')); } }); return out.join(' '); };
  assert.equal(groups('rect'), '1 2 3 4'); assert.equal(groups('slant'), '1 2 3 4');
  assert.equal(groups('frontRight'), '1 2+3 4 5 6'); assert.equal(groups('rearRight'), '1 2 3+4 5 6'); assert.equal(groups('rearLeft'), '1 2 3 4+5 6'); assert.equal(groups('frontLeft'), '1 2 3 4 5+6');
  assert.equal(groups('U'), '1 2+3+4 5 6 7 8'); assert.equal(groups('T'), '1 2+3 4 5 6 7+8');
  // past a wall where the roof goes on there is no corner to fill
  assert.deepEqual(PL.cutOf(SH.frontRight, 1, [0, 1, 0, 0, 0, 0]), [1]);
});
test('the side words: front, right, rear, left, as seen from the road', () => {
  const words = (k) => SH[k].map((_, i) => PL.sideWord(SH[k], i)[0]).join('') + ' ' + PL.sideWord(SH[k], 0);
  assert.equal(SH.rect.map((_, i) => PL.sideWord(SH.rect, i)).join(' '), 'front right rear left');
  assert.equal(SH.slant.map((_, i) => PL.sideWord(SH.slant, i)).join(' '), 'front right rear left');
  assert.equal(SH.frontRight.map((_, i) => PL.sideWord(SH.frontRight, i)).join(' '), 'front right front right rear left');
  assert.ok(words('U').startsWith('frflfrrl'));
});
test('a building at any side of any shape stands in nothing of ours; in a cut it fills the corner and no more', () => {
  for (const k of Object.keys(SH)) {
    const p = plan(SH[k]), W = PL.world(p, S), H = W.house.poly, bb = G.bbox(H);
    H.forEach((_, i) => {
      const q = PL.besideWall(W, i, 0), c = PL.cutOf(H, i);
      assert.ok(q && G.area(q) > 0, k + ' ' + i);
      let hit = 0; const b = G.bbox(q); for (let x = 0.5; x < 40; x++) for (let y = 0.5; y < 40; y++) { const P = [b[0] + ((b[2] - b[0]) * x) / 40, b[1] + ((b[3] - b[1]) * y) / 40]; if (G.inPoly(q, P[0], P[1]) && G.inPoly(H, P[0], P[1])) hit++; }
      assert.equal(hit, 0, k + ', side ' + (i + 1) + ' stands in our house');
      if (c.length > 1) { assert.ok(b[0] >= bb[0] - 2 && b[1] >= bb[1] - 2 && b[2] <= bb[2] + 2 && b[3] <= bb[3] + 2, k + ', side ' + (i + 1) + ' reaches past the corner'); assert.deepEqual(q, PL.besideWall(W, c[0], 0), 'the same building from each wall of the cut'); }
    });
  }
  // a passage of 1 m between: it stands 1 m off both walls
  const W = PL.world(plan(SH.frontRight), S), H = W.house.poly, q = PL.besideWall(W, 1, 1000);
  for (const i of [1, 2]) { const e = G.edge(H, i); assert.ok(Math.abs(Math.min(...q.map((v) => (v[0] - e.a[0]) * e.n[0] + (v[1] - e.a[1]) * e.n[1])) - 1000) < 2); }
});
test('a neighbour is named by its side, two on one side by a number, and reads as a name in a sentence', () => {
  const p = plan(SH.rect); put(p, 1, 1); put(p, 3, 2); put(p, 2, 0);
  const W = PL.world(p, S), names = W.roots.filter((w) => w.kind === 'neighbour').map((w) => w.label).sort();
  assert.deepEqual(names, ['Left neighbour', 'Rear neighbour', 'Right neighbour']);
  assert.equal(PL.theName('Left neighbour'), 'the left neighbour');
  const b = PL.makeBlock(p, 'neighbour', [30000, 6000]); p.blocks.push(b);
  assert.deepEqual(PL.world(p, S).roots.filter((w) => w.kind === 'neighbour').map((w) => w.label).sort(), ['Left neighbour', 'Rear neighbour', 'Right neighbour 1', 'Right neighbour 2']);
  p.blocks[1].name = 'School'; assert.ok(PL.world(p, S).roots.some((w) => w.label === 'School'));
});

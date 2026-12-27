/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved. */
/* 7.0.0: a house gets another outline (a corner cut out, drawn again) after things were said of its walls: each stays at its own wall. */
const test = require('node:test'), assert = require('node:assert');
require('./sites700.js');
const PL = RP.plan, G = RP.geo, S = JSON.parse(JSON.stringify(PL.SETTINGS));
const RECT = [[0, 0], [9000, 0], [9000, 12000], [0, 12000]];
// the corner that is missing: at the front left, the front right, the rear right, the rear left
const CUT = [[[3000, 0], [9000, 0], [9000, 12000], [0, 12000], [0, 4000], [3000, 4000]], [[0, 0], [6000, 0], [6000, 4000], [9000, 4000], [9000, 12000], [0, 12000]], [[0, 0], [9000, 0], [9000, 8000], [6000, 8000], [6000, 12000], [0, 12000]], [[0, 0], [9000, 0], [9000, 12000], [3000, 12000], [3000, 8000], [0, 8000]]];
const word = (q, i) => PL.sideWord(G.ccw(q), i);
function site() {
  const p = PL.newPlan(S, { l: 9000, w: 12000, floors: 2, faces: 180, measured: true }), H = p.blocks[0]; H.par = { h: 900, t: 150, hs: [null, 0, null, 1200], ks: [null, null, 'rail', null] };
  PL.setSide(p, 0, 'road'); PL.setSide(p, 1, 'building'); PL.setSide(p, 2, 'open'); PL.setSide(p, 3, 'building');
  const W = PL.world(p, S), nb = (i, gap) => { const b = PL.makeBlock(p, 'neighbour', [0, 0]); b.pts = PL.besideWall(W, i, gap); b.side = { i, gap }; b.above = 1; delete b.floors; p.blocks.push(b); return b; };
  const right = nb(1, 0), left = nb(3, 1500), t = PL.makeBlock(p, 'tank', [8000, 11000], { on: H.id }); t.m = { at: [1, 2], pos: 1 }; p.blocks.push(t);
  return { p, H, right, left, t };
}

test('a corner cut out of the house: road, open plot, buildings, roof edge and measured walls stay at their walls', () => {
  CUT.forEach((q, c) => {
    const { p, H, right, left, t } = site(); H.pts = q.map((v) => v.slice()); const from = PL.reWall(p, H.id, RECT);
    assert.equal(from.filter((i) => i < 0).length, 2, 'two walls of the cut are new: ' + from);
    from.forEach((i, j) => { if (i >= 0) assert.equal(word(q, j), ['front', 'right', 'rear', 'left'][i]); });
    assert.equal(p.site.sides.map((s) => word(q, s.wall) + ':' + s.kind).sort().join(), 'front:road,left:building,rear:open,right:building');
    assert.equal(word(q, right.side.i), 'right'); assert.equal(word(q, left.side.i), 'left'); assert.equal(left.side.gap, 1500);
    PL.keepSides(p, S); const W = PL.world(p, S);
    const R = W.by.get(right.id), L = W.by.get(left.id); assert.equal(Math.round(R.bb[0]), Math.round(W.house.bb[2]), 'the right one against the right wall, corner ' + c); assert.equal(Math.round(W.house.bb[0] - L.bb[2]), 1500, 'the left one 1,500 from the left wall');
    assert.equal(R.label, 'Right neighbour'); assert.equal(L.label, 'Left neighbour');
    assert.equal(H.par.hs.map((h, j) => (h == null ? '' : word(q, j) + h)).filter(Boolean).sort().join(), 'left1200,right0'); assert.equal(H.par.ks.indexOf('rail'), from.indexOf(2));
    assert.equal(t.m.at.map((j) => word(q, j)).join(), 'right,rear'); assert.ok(t.m.at.every((j) => from[j] >= 0));
    // and back: a rectangle again
    const l = H.pts.map((v) => v.slice()); H.pts = RECT.map((v) => v.slice()); PL.reWall(p, H.id, l);
    assert.equal(p.site.sides.map((s) => s.wall + s.kind).join(), '0road,1building,2open,3building'); assert.equal(right.side.i, 1); assert.equal(left.side.i, 3); assert.equal(t.m.at.join(), '1,2'); assert.equal(H.par.hs.join(), ',0,,1200');
  });
});

test('a U: the road runs along both parts of the front; one building stays one building', () => {
  const { p, H, right } = site(), U = [[0, 0], [3000, 0], [3000, 4000], [6000, 4000], [6000, 0], [9000, 0], [9000, 12000], [0, 12000]]; H.pts = U.map((v) => v.slice());
  const from = PL.reWall(p, H.id, RECT); assert.equal(from.join(), '0,-1,-1,-1,0,1,2,3'); assert.equal(p.site.sides.filter((s) => s.kind === 'road').map((s) => s.wall).join(), '0,4'); assert.equal(right.side.i, 5);
});

test('a building in a corner that is no longer there keeps its place and belongs to no wall', () => {
  const { p, H } = site(), q = CUT[1]; const old = H.pts; H.pts = q.map((v) => v.slice()); PL.reWall(p, H.id, old);
  const b = PL.makeBlock(p, 'neighbour', [0, 0]); b.pts = PL.besideWall(PL.world(p, S), 1, 0); b.side = { i: 1, gap: 0 }; p.blocks.push(b); const was = JSON.stringify(b.pts);
  const l = H.pts; H.pts = RECT.map((v) => v.slice()); PL.reWall(p, H.id, l); PL.keepSides(p, S); assert.equal(b.side, undefined); assert.equal(JSON.stringify(b.pts), was);
});

test('the part of a roof: a side where the roof goes on stays one', () => {
  const { p, H } = site(); H.cont = [0, 0, 1, 1]; H.pts = CUT[1].map((v) => v.slice()); const from = PL.reWall(p, H.id, RECT);
  assert.equal(H.cont.map((x, j) => (x ? word(CUT[1], j) : '')).filter(Boolean).join(), 'rear,left'); assert.equal(H.cont.length, 6); assert.ok(from);
});

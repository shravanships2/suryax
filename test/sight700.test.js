/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved. */
/* 7.0.0, the first improvement round (a corner house in Jaipur with an upper floor at the rear): a distance is taken from what stands in sight, the wall of a headroom, a room or an upper floor before the wall
   of the roof behind it. "From the rear wall to the staircase headroom: 4,150" went through the upper floor: nobody can tape that, and it was the one number the Share tab asked for */
const test = require('node:test'), assert = require('node:assert');
const { RP } = require('./sites700.js'), PL = RP.plan, G = RP.geo, S = PL.SETTINGS;
const house = () => {
  const pl = PL.newPlan(S, { l: 8800, w: 12900, floors: 2, faces: 80, measured: true }), H = pl.blocks[0]; H.par = { h: 1000, t: 150 };
  const up = PL.makeBlock(pl, 'part', [4400, 10900], { on: H.id }); up.pts = PL.upperAt(PL.world(pl, S).house, 2, 4000, 150); up.along = 2; up.floors = 1; up.par = { h: 450, t: 150 }; pl.blocks.push(up);
  const q = PL.world(pl, S).house.inner, x0 = q[0][0], y0 = q[0][1], front = G.bbox(PL.wallsOf(PL.world(pl, S).by.get(up.id)))[1];
  const put = (kind, c, o) => { const b = PL.makeBlock(pl, kind, c, Object.assign({ on: H.id }, o)); pl.blocks.push(b); return b; };
  const head = put('mumty', [0, 0]); head.pts = G.rect(x0 + 1350, front - 1800, 2700, 3600, 0);
  return { pl, H, up, head, x0, y0, front, put, W: () => PL.world(pl, S) };
};
const say = (W, id) => { const w = W.by.get(id); return PL.wallDists(W, w).map((d) => PL.distName(d, W.by.get(w.parent), w.label) + ' ' + d.d); };

test('a headroom before an upper floor: its distances are from the left wall and from the upper floor, not through it', () => {
  const s = house();
  assert.deepStrictEqual(say(s.W(), s.head.id).sort(), ['From the left wall to the staircase headroom 0', 'From the upper floor to the staircase headroom 0']);
});
test('its place is known once it stands against both; a heater before it is measured from it', () => {
  const s = house(), t = s.put('heater', [s.x0 + 1500, s.front - 3600 - 1500]);
  PL.measuredFrom(s.pl, S, s.head.id, null);
  assert.equal(s.head.m.pos, 1); assert.ok(s.head.m.at.includes(3) && s.head.m.at.some((i) => typeof i === 'string'));
  assert.match(say(s.W(), t.id).join(), /From the staircase headroom to the solar water heater \d+/);
});
test('a wall in sight stays the reference: beside the headroom the way to the rear is free, and a thing as wide as the roof still sees the wall past a small room', () => {
  const pl = PL.newPlan(S, { l: 8000, w: 12000, floors: 1, faces: 180, measured: true }), H = pl.blocks[0], q = () => PL.world(pl, S).house.inner, x0 = q()[0][0], y0 = q()[0][1];
  const h = PL.makeBlock(pl, 'mumty', [0, 0], { on: H.id }); h.pts = G.rect(x0 + 1350, y0 + 12000 - 1800, 2700, 3600, 0); pl.blocks.push(h);
  const t = PL.makeBlock(pl, 'tank', [x0 + 5000, y0 + 10500], { on: H.id }); pl.blocks.push(t);
  const names = say(PL.world(pl, S), t.id); assert.ok(names.some((x) => /^From the rear wall/.test(x)), names.join(' | '));
  const r = PL.makeBlock(pl, 'room', [0, 0], { on: H.id }); r.pts = G.rect(x0 + 3500, y0 + 12000 - 3600 - 1500, 7000, 2000, 0); pl.blocks.push(r);
  const n2 = say(PL.world(pl, S), r.id); assert.ok(n2.some((x) => /^From the (rear|front) wall/.test(x)), n2.join(' | '));
});
test('the number the person typed is the one that is shown, also where the opposite wall is nearer', () => {
  const pl = PL.newPlan(S, { l: 8000, w: 9000, floors: 1, faces: 180, measured: true }), H = pl.blocks[0], q = PL.world(pl, S).house.inner, x0 = q[0][0], y0 = q[0][1];
  const t = PL.makeBlock(pl, 'heater', [x0 + 2000, y0 + 5500], { on: H.id }); pl.blocks.push(t);
  assert.ok(say(PL.world(pl, S), t.id).some((x) => /rear wall/.test(x)));
  PL.holdTo(pl, S, t.id, [{ i: 0, d: 4600 }]); PL.measuredFrom(pl, S, t.id, 0);
  assert.ok(say(PL.world(pl, S), t.id).includes('From the front wall to the solar water heater 4600'), say(PL.world(pl, S), t.id).join(' | '));
});
test('the upper floor gets its true depth: what is measured from it goes along, what is measured from walls stays', () => {
  const s = house(), t = s.put('heater', [s.x0 + 1500, s.front - 3600 - 1500]), f = s.put('tank', [s.x0 + 6000, s.y0 + 1500]);
  PL.measuredFrom(s.pl, S, s.head.id, null);
  const face = PL.wallDists(s.W(), s.W().by.get(t.id)).find((d) => typeof d.i === 'string'); PL.measuredFrom(s.pl, S, t.id, face.i); PL.measuredFrom(s.pl, S, f.id, 0);
  const was = PL.leaning(s.pl, S), c0 = s.W().by.get(f.id).c.slice(), y = s.W().by.get(s.head.id).c[1];
  s.up.pts = PL.upperAt(s.W().house, 2, 4300, 150); assert.equal(PL.lean(s.pl, S, was), 2);
  assert.ok(say(s.W(), s.head.id).includes('From the upper floor to the staircase headroom 0')); assert.equal(Math.round(y - s.W().by.get(s.head.id).c[1]), 300);
  assert.ok(say(s.W(), t.id).includes('From the staircase headroom to the solar water heater ' + face.d)); assert.deepStrictEqual(s.W().by.get(f.id).c, c0);
  // the upper floor taken away: nothing is thrown about
  const w2 = PL.leaning(s.pl, S); s.pl.blocks = s.pl.blocks.filter((b) => b.id !== s.up.id); assert.equal(PL.lean(s.pl, S, w2), 0);
});
test('a distance on the headroom is taken from its edge, on an upper floor with a parapet from its wall', () => {
  const s = house(), t = PL.makeBlock(s.pl, 'tank', PL.world(s.pl, S).by.get(s.head.id).c, { on: s.head.id }), u = PL.makeBlock(s.pl, 'dish', [s.x0 + 7000, s.front + 1500], { on: s.up.id }); s.pl.blocks.push(t, u);
  assert.ok(say(s.W(), t.id).every((x) => /^From the (left|right|front|rear) edge to /.test(x)), say(s.W(), t.id).join()); assert.ok(say(s.W(), u.id).every((x) => /^From the (left|right|front|rear) wall to /.test(x)));
});
test('our tables are set out from the walls of the roof that are in sight', () => {
  const s = house(), W = s.W(), foot = G.rect(s.x0 + 6500, s.front - 1500, 3000, 2000, 0), d = PL.fromWalls(foot, W.house);
  assert.deepStrictEqual(d.map((x) => PL.sideName(x, W.house)).sort(), ['the front wall', 'the right wall']);
});

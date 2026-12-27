/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved. */
/* 7.0.0: how a building looks (engine/looks.js): the lists, the ready looks, the keys of plans made before, windows and doors one by one; and that none
   of it is read by a size, a shade or a number.
   node --test test/looks700.test.js */
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
for (const f of ['units', 'geo', 'sun', 'kit', 'profiles', 'types', 'looks', 'cities', 'plan', 'solar', 'la', 'equip', 'shade', 'layout', 'report', 'link', 'elec', 'examples']) require('../www/js/engine/' + f + '.js');
const { geo: G, plan: PL, solar: SO, report: R, looks: LS, link: LK } = globalThis.RP;
const S = PL.mergeDeep(PL.SETTINGS, {});

/* a house 9 x 12 m of two floors with a parapet, a stair room on it, a neighbour beside it */
function site(edit) {
  const plan = PL.newPlan(S, { l: 9000, w: 12000, floors: 2, faces: 180 }), house = plan.blocks[0];
  house.par = { h: 900, t: 230 };
  const stair = PL.makeBlock(plan, 'mumty', [7000, 10000], { on: house.id }); plan.blocks.push(stair);
  const next = PL.makeBlock(plan, 'neighbour', [16000, 6000], { l: 8000, w: 9000, floors: 1 }); plan.blocks.push(next);
  if (edit) edit({ plan, house, stair, next });
  const W = PL.world(plan, S);
  return { plan, house, stair, next, W, H: W.by.get(house.id), M: W.by.get(stair.id), N: W.by.get(next.id) };
}

test('7.0.0: the lists: every id once, a name and a colour each, every ready look made of them', () => {
  for (const [name, list] of [['WALLS', LS.WALLS], ['EDGES', LS.EDGES], ['FLOORS', LS.FLOORS], ['TOPS', LS.TOPS], ['READY', LS.READY]]) {
    assert.equal(new Set(list.map((x) => x.id)).size, list.length, name + ': an id twice');
    assert.equal(new Set(list.map((x) => x.name)).size, list.length, name + ': a name twice');
    if (name !== 'TOPS' && name !== 'READY') for (const x of list) { assert.match(x.swatch, /^#[0-9A-F]{6}$/, name + ' ' + x.id); assert.ok(x.paint.length === 3 && x.paint.every((v) => v > 0.01 && v < 0.9), name + ' ' + x.id); }
  }
  assert.ok(LS.WALLS.length >= 12 && LS.EDGES.length >= 8 && LS.FLOORS.length >= 6 && LS.TOPS.length >= 5);
  assert.ok(LS.READY.length >= 5 && LS.READY[0].id === 'standard' && !Object.keys(LS.READY[0].look).length);
  for (const r of LS.READY) {
    if (r.look.wall) assert.ok(LS.wall(r.look.wall), r.id); if (r.look.edge) assert.ok(LS.edge(r.look.edge), r.id);
    if (r.look.floor) assert.ok(LS.floor(r.look.floor), r.id); if (r.look.cop) assert.ok(LS.top(r.look.cop), r.id);
    assert.ok(r.short && r.short.length <= 14, r.id);
  }
  // two ready looks are never the same, nor alike in the two things seen from far: the wall and its border
  const face = LS.READY.map((r) => (r.look.wall || 'cream') + '|' + (r.look.edge || ''));
  assert.equal(new Set(face).size, face.length);
  // the paints of the plans before 7.0.0 are all there
  for (const [id] of PL.WALL_COLOURS) assert.ok(LS.wall(id), id);
});

test('7.0.0: nothing set is Standard; a ready look sets four things; a changed one is no longer that look', () => {
  const { plan, house, W, H, M, N } = site();
  assert.deepEqual(LS.of(H, W), { wall: null, edge: null, floor: null, cop: null, set: false });
  assert.equal(LS.readyOf(H, W).id, 'standard');
  assert.equal(LS.openOf(H, W), 'none'); assert.equal(LS.openOf(M, W), 'none'); assert.equal(LS.openOf(N, W), 'none');
  for (const r of LS.READY) {
    LS.setReady(house, r.id);
    const W2 = PL.world(plan, S), h = W2.by.get(house.id);
    assert.equal(LS.readyOf(h, W2).id, r.id);
    for (const k of ['wall', 'edge', 'floor', 'cop']) assert.equal(LS.of(h, W2)[k], r.look[k] && r.look[k] !== LS.STANDARD[k] ? r.look[k] : null, r.id + ' ' + k);
    // the stair room wears the walls and the border of its house, its own slab on top
    const m = LS.of(W2.by.get(M.id), W2); assert.equal(m.wall, LS.of(h, W2).wall); assert.equal(m.edge, LS.of(h, W2).edge); assert.equal(m.floor, null);
  }
  LS.setReady(house, 'standard'); assert.equal(house.look, undefined);
  LS.setReady(house, 'north'); LS.set(house, { wall: 'blue' });
  let W3 = PL.world(plan, S); assert.equal(LS.readyOf(W3.by.get(house.id), W3), null); assert.equal(house.look.ready, undefined);
  LS.set(house, { wall: 'yellow' }); W3 = PL.world(plan, S); assert.equal(LS.readyOf(W3.by.get(house.id), W3).id, 'north'); assert.equal(house.look.ready, 'north');
});

test('7.0.0: the wall colour and the roof finish of a plan made before are read, and go over into look at the first change', () => {
  const { house, stair, W, H, M } = site(({ house: b, stair: m }) => { b.wall = 'peach'; b.finish = 'mosaic'; m.finish = 'tiles'; });
  assert.equal(LS.of(H, W).wall, 'peach'); assert.equal(LS.of(H, W).floor, 'mosaic'); assert.equal(LS.of(M, W).floor, 'tiles'); assert.equal(LS.of(M, W).wall, 'peach');
  LS.set(house, { edge: 'oxide' });
  assert.deepEqual(house.look, { wall: 'peach', floor: 'mosaic', edge: 'oxide' }); assert.equal(house.wall, undefined); assert.equal(house.finish, undefined);
  LS.set(stair, { floor: 'oxide' }); assert.deepEqual(stair.look, { floor: 'oxide' });
  // an id of a later version is passed over, not lost
  house.look.wall = 'glitter'; const W2 = PL.world({ ...W.plan, blocks: [house], site: {}, solar: {}, tables: [] }, S); assert.equal(LS.of(W2.by.get(house.id), W2).wall, null); assert.equal(house.look.wall, 'glitter');
});

test('7.0.0: a second building of our own wears the look of the house until it has one of its own; a neighbour never does', () => {
  const q = site(({ plan, house }) => { LS.setReady(house, 'south'); const b = PL.makeBlock(plan, 'house', [30000, 6000], { l: 4000, w: 4000, floors: 1 }); b.own = true; plan.blocks.push(b); });
  const other = q.W.list.find((w) => w.own && !w.parent && w.id !== q.house.id);
  if (other) assert.equal(LS.of(other, q.W).wall, 'white');
  assert.equal(LS.of(q.N, q.W).wall, null);
});

test('7.0.0: an opening is kept inside its wall and its storey, clear of corners, slabs and the other ones', () => {
  const { house, W, H } = site(), st = LS.storeys(H), len = G.edge(PL.wallsOf(H), 0).len, K = LS.LIMIT;
  assert.equal(st.n, 2);
  for (const k of Object.keys(LS.OPEN)) for (const s of [-5000, 0, 300, len / 2, len, len + 5000]) for (const f of [0, 1, 7]) {
    const q = LS.spot(H, { k, i: 0, s, f }); assert.ok(q, k + ' ' + s);
    assert.ok(q.s - q.w / 2 >= K.corner - 0.5 && q.s + q.w / 2 <= len - K.corner + 0.5, k + ' ' + s); assert.ok(q.sill >= 0 && q.sill + q.h <= st.h - K.top + 0.5, k); assert.ok(q.f >= 0 && q.f < st.n);
  }
  // forty taps on one wall: what finds a place crosses nothing, what does not is refused
  let n = 0; const rnd = ((v) => () => (v = (v * 16807) % 2147483647) / 2147483647)(77);
  for (let j = 0; j < 40; j++) {
    const kinds = Object.keys(LS.OPEN), k = kinds[Math.floor(rnd() * 3)], size = LS.OPEN[k].sizes[Math.floor(rnd() * LS.OPEN[k].sizes.length)];
    const w = PL.world({ ...W.plan, blocks: [house], site: {}, solar: {}, tables: [] }, S).by.get(house.id), o = LS.spot(w, { k, i: 0, s: rnd() * len, w: size[0], h: size[1], f: Math.floor(rnd() * 2), sill: rnd() < 0.4 ? rnd() * 2000 : undefined });
    if (!o) continue; o.id = LS.newId(house); LS.put(house, o); n++;
  }
  const w = PL.world({ ...W.plan, blocks: [house], site: {}, solar: {}, tables: [] }, S).by.get(house.id), all = LS.rects(w);
  assert.equal(all.length, n); assert.ok(n >= 8, 'placed: ' + n);
  for (let a = 0; a < all.length; a++) for (let b = a + 1; b < all.length; b++) { const p = all[a], q = all[b]; assert.ok(p.s1 <= q.s0 || q.s1 <= p.s0 || p.z1 <= q.z0 || q.z1 <= p.z0, 'one crosses another'); }
  assert.equal(new Set(house.openings.map((o) => o.id)).size, n);
  // a wall made shorter: what finds no place is left out of the picture and kept in the plan
  const short = LS.rects(Object.assign({}, w, { h: 1700 })); assert.equal(short.length, 0); assert.equal(house.openings.length, n);
});

test('7.0.0: a gate or the door of a stair room keeps its place: nothing is placed over it', () => {
  const { H } = site(), z = H.z0, gate = [{ kind: 'gate', s0: 3000, s1: 6000, z0: z, z1: z + 2100 }];
  const q = LS.spot(H, { k: 'window', i: 0, s: 4500, f: 0 }, [gate]); assert.ok(q.s + q.w / 2 <= 3000 || q.s - q.w / 2 >= 6000);
  // over the gate, on the floor above, there is room
  assert.equal(LS.spot(H, { k: 'window', i: 0, s: 4500, f: 1 }, [gate]).s, 4500);
  // a wall that is all gate has none
  assert.equal(LS.spot(H, { k: 'door', i: 0, s: 4500, f: 0 }, [[{ kind: 'gate', s0: 100, s1: 8900, z0: z, z1: z + 2100 }]]), null);
});

test('7.0.0: moved, resized, removed, copied to the other floors; none, automatic and one by one', () => {
  const { plan, house, stair, W, H } = site();
  const again = () => PL.world(plan, S).by.get(house.id);
  LS.put(house, Object.assign(LS.spot(H, { k: 'window', i: 1, s: 3000, f: 0 }), { id: LS.newId(house) }));
  assert.deepEqual(house.openings, [{ id: 'o1', k: 'window', i: 1, s: 3000, w: 1200, h: 1200, sill: 900, f: 0 }]);
  let w = again(); assert.equal(LS.openOf(w, W), 'list');
  // the one that is moved does not stand in its own way
  assert.equal(LS.spot(w, Object.assign({}, house.openings[0], { s: 3100 }), null, 'o1').s, 3100);
  const more = LS.storeysOf(w, LS.tidy(Object.assign({}, house.openings[0]))); assert.deepEqual(more.map((o) => [o.f, o.s, o.id]), [[1, 3000, 'o2']]);
  for (const o of more) LS.put(house, o);
  w = again(); assert.equal(LS.storeysOf(w, house.openings[0]).length, 0, 'a floor that has it already gets no second one');
  LS.drop(house, 'o1'); assert.equal(house.openings.length, 1); LS.drop(house, 'o2'); assert.equal(house.openings, undefined);
  house.open = 'auto'; const W2 = PL.world(plan, S); assert.equal(LS.openOf(W2.by.get(house.id), W2), 'auto'); assert.equal(LS.openOf(W2.by.get(stair.id), W2), 'auto');
  LS.clear(plan, plan.blocks.map((b) => b.id)); assert.ok(!('open' in house));
});

/* the sizes, the fit, the shade and the units of a plan, as text */
const numbers = (plan) => { const r = R.evaluate(plan, S); R.shadeOf(plan, S, r); return JSON.stringify([r.kwp, r.units, r.count, r.tables.map((g) => [g.fit.ok, g.base, g.foot, g.panels.map((p) => p.corners)]), r.shade && [r.shade.score, r.shade.decPanels, [...r.shade.panels.entries()]], (r.issues || []).map((i) => i.text), r.W.list.map((w) => [w.id, w.z0, w.z1, w.poly])]); };
test('7.0.0: for the eye only: the same sizes, shade, units and checks with every look, with windows and doors and without', () => {
  const { plan, house, next } = site(({ plan: p, house: b }) => { p.tables.push(SO.makeTable(p, b.id, [4000, 5000], 0, null, null, '2x3')); }), was = numbers(plan);
  for (const r of LS.READY) { LS.setReady(house, r.id); LS.setReady(next, r.id); assert.equal(numbers(plan), was, r.id); }
  house.open = 'auto'; next.open = 'auto'; assert.equal(numbers(plan), was, 'automatic');
  delete house.open; delete next.open;
  const H = PL.world(plan, S).by.get(house.id);
  LS.put(house, Object.assign(LS.spot(H, { k: 'window', i: 0, s: 3000, f: 1 }), { id: 'o1' })); LS.put(house, Object.assign(LS.spot(H, { k: 'door', i: 2, s: 3000, f: 0 }), { id: 'o2' })); assert.equal(numbers(plan), was, 'one by one');
});

test('7.0.0: the look goes with the design link, and a design sent before 7.0.0 opens as it is', () => {
  const { plan, house } = site(({ plan: p, house: b }) => { p.tables.push(SO.makeTable(p, b.id, [4000, 5000], 0, null, null, '2x3')); });
  LS.setReady(house, 'rajasthan'); house.open = 'auto';
  const res = R.evaluate(plan, S); R.shadeOf(plan, S, res);
  const q = LK.unpack(JSON.parse(JSON.stringify(LK.pack(plan, S, res, {})))), H = q.res.W.house;
  assert.equal(LS.readyOf(H, q.res.W).id, 'rajasthan'); assert.equal(LS.openOf(H, q.res.W), 'auto');
  const o = LK.unpack(JSON.parse(fs.readFileSync(path.join(__dirname, 'fixtures', 'design-v1.json'), 'utf8'))); assert.ok(o, 'a design of 6.20.0 opens');
  assert.equal(LS.of(o.res.W.house, o.res.W).wall, 'white', 'its wall colour, set the old way');
  for (const w of o.res.W.list) assert.equal(LS.openOf(w, o.res.W), 'none', w.kind);
});

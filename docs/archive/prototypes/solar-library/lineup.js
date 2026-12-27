/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved. */
/* The ninth and tenth papers: every kind of object the app draws, lined up on one long roof (roof) and beside one house
   (around), so that one picture of the app's own 3D view shows each model as build 143 draws it. Nothing of this is in
   the app. */
(function (root) {
  const RP = root.RP, PL = RP.plan;
  const start = (S, o) => {
    const p = PL.newPlan(S, Object.assign({ floors: 1, faces: 180, measured: true }, o));
    p.site.customer = 'Models'; p.site.address = 'Agra'; p.site.open = true;
    const H = p.blocks[0];
    const add = (kind, at, q) => { const b = PL.makeBlock(p, kind, at, q); p.blocks.push(b); return b; };
    const box = (kind, x0, x1, y0, y1, hh, on) => add(kind, [(x0 + x1) / 2, (y0 + y1) / 2], { on: on || H.id, l: x1 - x0, w: y1 - y0, h: hh });
    p.solar.mode = 'hand'; p.tables = []; p.solar.target = { kw: 0 }; p.la = [];
    return { p, H, add, box };
  };
  const api = {
    // what stands on a roof, left to right: mumty with its tank, tank, tank on a stand, water heater, AC, dish, tin shed,
    // bamboo shade, pots, duct, keep-out area, other object
    roof(S) {
      const { p, H, add, box } = start(S, { l: 33000, w: 6000 });
      H.par = { h: 300, t: 150 };
      const m = box('mumty', 600, 3000, 1800, 4200, 2400); add('tank', [1800, 3000], { on: m.id });
      add('tank', [5000, 3000], { on: H.id });
      add('stand', [7600, 3000], { on: H.id });
      box('heater', 9400, 11400, 2400, 3650, 1500);
      box('ac', 12900, 13750, 2850, 3180, 650);
      add('dish', [15400, 3000], { on: H.id });
      const sh = box('shed', 17000, 20000, 1800, 4300, 2400); Object.assign(sh, { form: 'posts', sheet: 'tin', slope: 10, low: 0 });
      box('tattar', 21200, 23700, 2000, 4000, 2200);
      box('pots', 24700, 26300, 2800, 3200, 700);
      const d = box('duct', 27300, 28500, 2400, 3600, 0); d.kerb = 300; d.cover = 'tattar';
      box('free', 29300, 30800, 2250, 3750, 0);
      box('box', 31400, 32400, 2500, 3500, 1000);
      return p;
    },
    // what stands round a house: the four tree forms, a pole, a hoarding, a neighbour with its mumty, tank and panels
    around(S) {
      const { p, H, add, box } = start(S, { l: 6000, w: 8000, floors: 2 });
      H.par = { h: 900, t: 150 };
      const m = box('mumty', 0, 2400, 5300, 8000, 2400); add('tank', [1200, 6650], { on: m.id });
      const f = [['round', 4500, 8000, 2400], ['tall', 1900, 9000, 800], ['wide', 7000, 9500, 2800], ['palm', 4000, 9000, 0]];
      f.forEach(([form, d, h, trunk], i) => { const t = add('tree', [-22000 + i * 6500, -3000], { d, h }); t.form = form; if (trunk) t.trunk = trunk; });
      add('pole', [9500, -3000], { h: 9000 });
      const ho = add('hoarding', [14500, -3000], { l: 6000, w: 250, h: 3000 }); ho.lift = 3000;
      const n = add('neighbour', [12000, 9000], { l: 7000, w: 9000, floors: 3 });
      n.pts = [[8500, 4500], [15500, 4500], [15500, 13500], [8500, 13500]]; n.par = { h: 900, t: 150 }; n.how = 'floors';
      const nm = box('mumty', 8800, 11200, 10800, 13200, 2400, n.id); add('tank', [10000, 12000], { on: nm.id });
      p.tables.push({ id: PL.newId(p, 't'), ours: false, on: n.id, cx: 13200, cy: 7500, az: 0, rows: 2, cols: 3, portrait: true, skip: [], front: 900, back: 1500, kind: 'raised' });
      return p;
    },
    // our house from the front: a railing, a room and a wall on the roof, a gate (a balcony and a chajja need a wall to sit on
    // and are not in this picture)
    house(S) {
      const { p, H, add, box } = start(S, { l: 11000, w: 8000, floors: 2 });
      H.par = { h: 900, t: 150, ks: ['rail', null, null, null], rail: { h: 1000, base: 150, type: 'bars' } };
      const m = box('mumty', 0, 2400, 5300, 8000, 2400); add('tank', [1200, 6650], { on: m.id });
      box('room', 7600, 11000, 4600, 8000, 2700);
      box('wall', 3300, 6300, 7700, 7930, 1800);
      add('gate', [9200, -700], {});
      return p;
    },
    // the tall things, far off
    tall(S) {
      const { p, H, add } = start(S, { l: 6000, w: 8000, floors: 2 });
      H.par = { h: 900, t: 150 };
      add('tower', [14000, -2000], { h: 30000 });
      add('ohtank', [-14000, -2000], { d: 6000, h: 3500 });
      return p;
    },
  };
  root.LINEUP = api;
})(typeof window !== 'undefined' ? window : globalThis);

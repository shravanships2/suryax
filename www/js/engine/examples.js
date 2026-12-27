/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved.
   Developed by Shravan Chaudhary for ST Green Energy, Agra. Proprietary software:
   not for copying or redistribution without his written permission. */
/* 6.17.3: the plans of the checks. Until 6.17.2 these were the worked examples, the samples and the sample site of
   How to use. Training (engine/training.js, trainui.js) has nine sample plans of its own in their place, and no
   screen lists a plan of this file any more: the engine tests and the finger tests are written on their numbers, and
   the emulator's pictures open them by link (index.html?demo=1&example=<id>). A text of this file reaches no screen
   but the name of such a plan.
   As it was: the worked examples of How to use, as plans built by code (the engine tests open every one).
   6.9 (Bharat, 10 Dec: "create good examples and situations typical hard and simple medium ... in order of
   difficulties ... 3 examples in easy medium and tough situation or big ... so we can show right away to
   someone"): nine examples in three levels. The five of 5.2 keep their ids and their plans; four are new.
   The words of each (the steps in the app) were in guide.js, which 6.17.3 removed. */
(function (root) {
  const RP = root.RP || (root.RP = {});
  const PL = RP.plan, K = RP.kit;

  function base(S, o) {
    const p = PL.newPlan(S, Object.assign({ floors: 2, faces: 180, measured: true }, o));
    p.site.customer = (o.sample ? 'Sample ' + o.sample + ': ' : 'Example: ') + o.name;
    p.site.address = 'Agra';
    const H = p.blocks[0];
    const add = (kind, at, q) => { const b = PL.makeBlock(p, kind, at, q); p.blocks.push(b); return b; };
    const box = (kind, x0, x1, y0, y1, hh, on) => add(kind, [(x0 + x1) / 2, (y0 + y1) / 2], { on: on || H.id, l: x1 - x0, w: y1 - y0, h: hh });
    return { p, H, add, box };
  }
  const usePanel = (p, S, id, watt) => { const x = K.panelById(S.panels, id); if (x) Object.assign(p.solar, { panel: x.id, watt, L: x.L, W: x.W, T: x.T }); };
  /* a table of ours placed by hand (the layout becomes manual), its empty places given */
  const table = (p, on, at, size, skip, extra) => { const t = RP.solar.makeTable(p, on, at, 0, null, null, size); t.skip = skip || []; if (extra) t.extra = extra; t.locked = 'pos'; p.tables.push(t); p.solar.mode = 'hand'; return t; };

  const B = {
    /* ---------- 6.15.0: the worked examples of How to use ----------
       Bharat, 17 Dec, 21:07: "you haven't changes the how to use list easy medium hard i said to change those too so that
       they shows the capabilities of app" (and 16 Dec, 01:42: "good examples ... that pushes the apps limits showing that
       what we can do with this"). Each a real kind of roof, with what stands on it and round it, and what the app works
       out there. The plans of 6.9 below them stay: the samples and the tests are written on them. */

    // the usual G+1 house of Agra as the executive finds it: the mumty and its tank, a solar water heater, the AC units, a
    // dish; the neighbour to the west as tall, the one to the east a floor taller; a neem across the road
    house(S) {
      const { p, H, box, add } = base(S, { name: 'standard house', l: 9000, w: 12000 });
      H.par = { h: 900, t: 150 };
      const m = box('mumty', 0, 3000, 9300, 12000, 2400);
      add('tank', [1500, 10650], { on: m.id });
      box('heater', 6400, 8400, 10500, 11900, 1500);
      box('ac', 7700, 8550, 0, 330, 650);
      box('ac', 0, 330, 4200, 5050, 650);
      add('dish', [8500, 9700], { on: H.id });
      const wn = add('neighbour', [-4650, 6000], { l: 9000, w: 12300, floors: 2 });
      wn.pts = [[-9150, -150], [-150, -150], [-150, 12150], [-9150, 12150]]; wn.par = { h: 900, t: 150 }; wn.how = 'floors';
      const wm = box('mumty', -9000, -6200, 9300, 12000, 2400, wn.id);
      add('tank', [-7600, 10650], { on: wm.id });
      const en = add('neighbour', [13650, 6000], { l: 9000, w: 12300, floors: 3 });
      en.pts = [[9150, -150], [18150, -150], [18150, 12150], [9150, 12150]]; en.par = { h: 900, t: 150 }; en.how = 'floors';
      const tr = add('tree', [4500, -9800], { d: 7000, h: 9000 }); tr.form = 'wide'; tr.trunk = 2600;
      usePanel(p, S, 'waaree-144', 580);
      p.solar.target = { kw: 3 };
      return p;
    },
    // 6 kW: 11 panels of 580 W on two 6-panel sets joined; 10 of 620 W on one 10-panel table (the steps change the panel)
    sixkw(S) {
      const { p, H, box, add } = base(S, { name: '6 kW', l: 9000, w: 14000 });
      H.par = { h: 900, t: 150 };
      const m = box('mumty', 0, 3000, 11300, 14000, 2400);
      add('tank', [1500, 12650], { on: m.id });
      box('heater', 6600, 8700, 12600, 13850, 1300);
      usePanel(p, S, 'waaree-144', 580);
      p.solar.target = { kw: 6 };
      return p;
    },
    // the family's roof kept for them: the clothes lines at the front kept free, pots along the west wall, the table
    // behind them raised 600 so that they walk under it
    free(S) {
      const { p, H, box, add } = base(S, { name: 'elevated table over a usable area', l: 8000, w: 13000 });
      H.par = { h: 900, t: 150 };
      const m = box('mumty', 5000, 8000, 10300, 13000, 2400);
      add('tank', [6500, 11650], { on: m.id });
      box('free', 0, 8000, 0, 3600, 0);
      box('pots', 0, 400, 4200, 9800, 700);
      usePanel(p, S, 'waaree-144', 580);
      p.solar.target = { kw: 3 };
      table(p, H.id, [3900, 6100], '2x3', [], 600);
      return p;
    },

    // an L shaped roof with one corner cut on a slant: drawn wall by wall, one diagonal fixes the slant
    lshape(S) {
      const { p, H, box, add } = base(S, { name: 'L-shaped roof with an angled wall', l: 10000, w: 11000 });
      H.pts = [[0, 0], [10000, 0], [10000, 6000], [5500, 6000], [5500, 11000], [1500, 11000], [0, 9500]];
      H.m = { e0: 1, e1: 1, e2: 1, e3: 1, e4: 1, e5: 1, e6: 1, h: 1 };
      H.par = { h: 900, t: 150 };
      const m = box('mumty', 2700, 5500, 8300, 11000, 2400);
      add('tank', [4100, 9650], { on: m.id });
      usePanel(p, S, 'waaree-144', 580);
      p.solar.target = { kw: 5 };
      return p;
    },
    // a roof full of things: a railing on the front wall and a screen wall on the east, a tin shed over the sit out, a
    // tank on a stand, the duct with its tattar and a tin shade over it, the AC units, a dish, pots
    things(S) {
      const { p, H, box, add } = base(S, { name: 'roof with many obstructions', l: 10000, w: 13000 });
      H.par = { h: 900, t: 150, ks: ['rail', null, null, null], rail: { h: 1000, base: 150, type: 'bars' }, secs: [{ i: 1, at: 7000, len: 3500, h: 1800 }] };
      const m = box('mumty', 0, 3000, 10300, 13000, 2400);
      add('tank', [1500, 11650], { on: m.id });
      const sh = box('shed', 0, 4000, 0, 3000, 2400); Object.assign(sh, { form: 'posts', sheet: 'tin', slope: 10, low: 0 });
      add('stand', [8900, 12000], { on: H.id });
      const d = box('duct', 3600, 4800, 8200, 9400, 0); d.kerb = 300; d.cover = 'tattar'; d.shade = { sheet: 'tin', h: 1000, slope: 10, low: 2, over: 150 };
      box('ac', 9670, 10000, 4000, 4850, 650); box('ac', 9670, 10000, 5200, 6050, 650);
      add('dish', [6200, 12500], { on: H.id });
      box('pots', 4400, 9600, 0, 400, 700);
      usePanel(p, S, 'waaree-144', 580);
      p.solar.target = { kw: 4 };
      return p;
    },

    // a G+2 house in a crowded colony: a taller neighbour to the west, one to the east with its own panels and a hoarding,
    // a tall one behind; across the road a neem, an ashoka and a palm; the colony's overhead tank, a mobile tower, a pole
    colony(S) {
      const { p, H, box, add } = base(S, { name: 'dense colony', l: 9000, w: 12000, floors: 3 });
      H.par = { h: 900, t: 150 };
      const m = box('mumty', 0, 3000, 9300, 12000, 2400);
      add('tank', [1500, 10650], { on: m.id });
      const wn = add('neighbour', [-4650, 6000], { l: 9000, w: 12300, floors: 4 });
      wn.pts = [[-9150, -150], [-150, -150], [-150, 12150], [-9150, 12150]]; wn.par = { h: 900, t: 150 }; wn.how = 'floors';
      const wm = box('mumty', -9000, -6200, 9300, 12000, 2400, wn.id);
      add('tank', [-7600, 10650], { on: wm.id });
      const en = add('neighbour', [13650, 6000], { l: 9000, w: 12300, floors: 3 });
      en.pts = [[9150, -150], [18150, -150], [18150, 12150], [9150, 12150]]; en.par = { h: 900, t: 150 }; en.how = 'floors';
      p.tables.push({ id: PL.newId(p, 't'), ours: false, on: en.id, cx: 13600, cy: 5500, az: 0, rows: 2, cols: 4, portrait: true, skip: [], front: 900, back: 1500, kind: 'raised' });
      const ho = PL.makeBlock(p, 'hoarding', [16000, 10500], { on: en.id, l: 4000, w: 200, h: 2400 }); ho.lift = 2000; p.blocks.push(ho);
      const nn = add('neighbour', [4500, 18300], { l: 9300, w: 12000, floors: 5 });
      nn.pts = [[-150, 12300], [9150, 12300], [9150, 24300], [-150, 24300]]; nn.par = { h: 900, t: 150 }; nn.how = 'floors';
      const t1 = add('tree', [2500, -10500], { d: 8000, h: 11000 }); t1.form = 'wide'; t1.trunk = 3000;
      const t2 = add('tree', [-3500, -7500], { d: 2200, h: 12000 }); t2.form = 'tall'; t2.trunk = 700;
      const t3 = add('tree', [8500, -8500], { d: 4000, h: 10000 }); t3.form = 'palm';
      add('ohtank', [26000, -22000], { d: 6000, h: 3500 });
      add('tower', [30000, -6000], { h: 36000 });
      add('pole', [6800, -4200], { h: 9000 });
      usePanel(p, S, 'waaree-144', 580);
      p.solar.target = { kw: 5 };
      return p;
    },
    // 25 kW on a school's roof: two stair rooms at the back with their tanks, two ducts, the AC units of the office; the
    // app lays out five tables of three sizes, and lists the steel, the plates, the anchors and the concrete to order
    most(S) {
      const { p, H, box, add } = base(S, { name: '25 kW on a school roof', l: 16000, w: 22000 });
      H.par = { h: 1000, t: 230 };
      const m1 = box('mumty', 0, 3200, 18800, 22000, 2600);
      add('tank', [1000, 20400], { on: m1.id }); add('tank', [2300, 20400], { on: m1.id });
      const m2 = box('mumty', 12800, 16000, 18800, 22000, 2600);
      add('tank', [14400, 20400], { on: m2.id });
      box('duct', 7400, 8600, 20400, 21600, 0).kerb = 450;
      box('duct', 14800, 16000, 16000, 17200, 0).kerb = 450;
      for (const y of [12000, 13300, 14600]) box('ac', 15670, 16000, y, y + 850, 650);
      usePanel(p, S, 'waaree-144', 580);
      p.solar.target = { kw: 25 };
      return p;
    },

    /* ---------- 6.15.0: the sample site of Home's menu ----------
       Bharat, 17 Dec, 21:07: "and the sample house too": the finished plan to look round shows what the app does. A G+2
       house in Kamla Nagar with what stands on its roof: the mumty and its tank, a water heater, the AC units, a dish, the
       duct with its tattar and a tin shade, a tin shed over the sit out at the back, pots along the front railing; round
       it a taller neighbour with its tank, one with its own panels, a lower one behind, a neem and a palm across the road,
       the colony's overhead tank, a mobile tower and a pole. 6 kW laid out by the app when it opens. A name and a number
       that belong to nobody. */
    showcase(S) {
      const p = PL.newPlan(S, { customer: 'Sanjay Mittal', mobile: '98765 43210', address: 'Kamla Nagar, Agra', faces: 180, l: 10000, w: 15000, floors: 3, measured: true });
      const H = p.blocks[0];
      const add = (kind, at, q) => { const b = PL.makeBlock(p, kind, at, q); p.blocks.push(b); return b; };
      const box = (kind, x0, x1, y0, y1, hh, on) => add(kind, [(x0 + x1) / 2, (y0 + y1) / 2], { on: on || H.id, l: x1 - x0, w: y1 - y0, h: hh });
      H.par = { h: 900, t: 150, ks: ['rail', null, null, null], rail: { h: 1000, base: 150, type: 'bars' } };
      const m = box('mumty', 0, 3000, 12300, 15000, 2400);
      m.m = { e0: 1, e1: 1, h: 1 };
      add('tank', [1500, 13650], { on: m.id });
      box('heater', 3600, 5600, 13700, 14950, 1500);
      const sh = box('shed', 6500, 10000, 11500, 15000, 2400); Object.assign(sh, { form: 'posts', sheet: 'tin', slope: 10, low: 3 });
      const d = box('duct', 3600, 4800, 10200, 11400, 0); d.kerb = 300; d.cover = 'tattar'; d.shade = { sheet: 'tin', h: 1000, slope: 10, low: 2, over: 150 };
      box('ac', 9670, 10000, 5200, 6050, 650); box('ac', 9670, 10000, 6500, 7350, 650);
      add('dish', [9500, 10600], { on: H.id });
      box('pots', 2500, 7500, 0, 400, 700);
      const wn = add('neighbour', [-4650, 7500], { l: 9000, w: 15300, floors: 4 });
      wn.pts = [[-9150, -150], [-150, -150], [-150, 15150], [-9150, 15150]]; wn.par = { h: 900, t: 150 }; wn.how = 'floors';
      const wm = box('mumty', -9000, -6200, 12300, 15000, 2400, wn.id);
      add('tank', [-7600, 13650], { on: wm.id });
      const en = add('neighbour', [14650, 7500], { l: 9000, w: 15300, floors: 3 });
      en.pts = [[10150, -150], [19150, -150], [19150, 15150], [10150, 15150]]; en.par = { h: 900, t: 150 }; en.how = 'floors';
      p.tables.push({ id: PL.newId(p, 't'), ours: false, on: en.id, cx: 14600, cy: 7000, az: 0, rows: 2, cols: 4, portrait: true, skip: [], front: 900, back: 1500, kind: 'raised' });
      const nn = add('neighbour', [5000, 21300], { l: 10300, w: 12000, floors: 2 });
      nn.pts = [[-150, 15300], [10150, 15300], [10150, 27300], [-150, 27300]]; nn.par = { h: 900, t: 150 }; nn.how = 'floors';
      const t1 = add('tree', [3000, -11000], { d: 8000, h: 10500 }); t1.form = 'wide'; t1.trunk = 3000;
      const t2 = add('tree', [9500, -9000], { d: 4000, h: 10000 }); t2.form = 'palm';
      add('ohtank', [30000, -26000], { d: 6000, h: 3500 });
      add('tower', [34000, -9000], { h: 36000 });
      add('pole', [7600, -4300], { h: 9000 });
      usePanel(p, S, 'waaree-144', 580);
      p.solar.target = { kw: 6 };
      return p;
    },

    /* ---------- the plans of 6.9 (easy) ---------- */
    simple(S) {
      const { p, H, box, add } = base(S, { name: 'simple roof', l: 7600, w: 12200 });
      H.par = { h: 900, t: 150 };
      const m = box('mumty', 0, 3000, 9500, 12200, 2400);
      add('tank', [1500, 10850], { on: m.id });
      p.solar.target = { kw: 3 };
      return p;
    },
    // 6.9: Bharat's rule of 6 Dec: with 600 W and up, 6 kW is 10 panels on one 5 kW set
    sixone(S) {
      const { p, H, box, add } = base(S, { name: '6 kW on one 10-panel table', l: 9000, w: 12500 });
      H.par = { h: 900, t: 150 };
      const m = box('mumty', 0, 3000, 9800, 12500, 2400);
      add('tank', [1500, 11150], { on: m.id });
      box('heater', 6600, 8700, 11500, 12350, 1300);
      usePanel(p, S, 'waaree-g12r', 620);
      p.solar.target = { kw: 6 };
      return p;
    },
    joined(S) {
      const { p, H, box } = base(S, { name: '6 kW joined sets', l: 9000, w: 14000 });
      H.par = { h: 900, t: 150 };
      box('mumty', 0, 3000, 11300, 14000, 2400);
      usePanel(p, S, 'waaree-144', 580);
      p.solar.target = { kw: 6 };
      return p;
    },

    /* ---------- medium ---------- */
    shape(S) {
      const { p, H, box } = base(S, { name: 'L-shaped roof', l: 9000, w: 11000 });
      H.pts = [[0, 0], [9000, 0], [9000, 6000], [5000, 6000], [5000, 11000], [0, 11000]];
      H.m = {};
      H.par = { h: 900, t: 150 };
      box('mumty', 0, 2600, 8400, 11000, 2400);
      p.solar.target = { kw: 4 };
      return p;
    },
    tight(S) {
      const { p, H, box } = base(S, { name: 'narrow roof', l: 4380, w: 12810, faces: 0, floors: 1 });
      H.par = { h: 700, t: 130 };
      box('mumty', 2670, 4380, 6320, 12810, 2300); box('mumty', 3130, 4380, 4950, 6320, 2280);
      const d = box('duct', 0, 1200, 2320, 4040, 0); d.kerb = 550;
      box('ac', 0, 900, 1920, 2320, 550); box('ac', 0, 1100, 12310, 12810, 600);
      p.solar.target = { kw: 3 };
      return p;
    },
    // 6.9: the roof has room for the table only over the stair room: its columns stand in front of and behind the
    // mumty, and are made longer so the steel clears it (Solar, the table's card, Increase column height)
    over(S) {
      const { p, H, box, add } = base(S, { name: 'elevated over the staircase headroom', l: 6000, w: 9000 });
      H.par = { h: 900, t: 150 };
      box('mumty', 1400, 4600, 3500, 5600, 2400);
      add('tank', [5100, 8300], { on: H.id });
      box('ac', 0, 900, 0, 450, 600);
      p.solar.target = { kw: 3 };
      table(p, H.id, [3000, 4550], '2x3', [], 750);
      return p;
    },

    /* ---------- tough and big ---------- */
    around(S) {
      const { p, H, add } = base(S, { name: 'shading around the roof', l: 9000, w: 12000 });
      H.par = { h: 900, t: 150 };
      const n = add('neighbour', [13500, 6000], { l: 8000, w: 12000, floors: 3 });
      n.pts = [[9500, 0], [17500, 0], [17500, 12000], [9500, 12000]]; n.par = { h: 900, t: 150 }; n.how = 'floors';
      const t1 = add('tree', [2500, -3500], { d: 2400, h: 10000 }); t1.form = 'tall'; t1.trunk = 600;
      const t2 = add('tree', [-4500, 3000], { d: 8000, h: 9000 }); t2.form = 'wide'; t2.trunk = 3500;
      add('tower', [6500, -9000], { h: 30000 });
      p.solar.target = { kw: 5 };
      return p;
    },
    // 6.9: 10 kW on a G+2 house with a floor on its back half: one table on each roof, one system; a neighbour with
    // panels of its own; the lightning arrester on a pillar of its own
    big(S) {
      const { p, H, add, box } = base(S, { name: '10 kW on two roof levels', l: 10000, w: 16000, floors: 3 });
      H.par = { h: 900, t: 150 };
      const up = box('part', 0, 10000, 10500, 16000, null);
      up.floors = 1; delete up.h; up.par = { h: 900, t: 150 };
      const m = box('mumty', 0, 2800, 13400, 16000, 2400, up.id);
      add('tank', [1400, 14700], { on: m.id });
      const n = add('neighbour', [15000, 8000], { l: 8000, w: 16000, floors: 4 });
      n.pts = [[11000, 0], [19000, 0], [19000, 16000], [11000, 16000]]; n.par = { h: 900, t: 150 }; n.how = 'floors';
      p.tables.push({ id: PL.newId(p, 't'), ours: false, on: n.id, cx: 15000, cy: 9000, az: 0, rows: 2, cols: 4, portrait: true, skip: [], front: 900, back: 1500, kind: 'raised' });
      const tr = add('tree', [-4000, -3000], { d: 5000, h: 8000 }); tr.form = 'round'; tr.trunk = 2200;
      usePanel(p, S, 'waaree-144', 580);
      p.solar.target = { kw: 10 };
      table(p, H.id, [4900, 5000], '2x3+2x3', [1]);
      table(p, up.id, [6300, 13150], '2x4', [1]);
      p.la = [{ id: 'la1', on: 'pillar', at: [1000, 9600], s: H.id, h: 2000 }];
      p.site.notes = 'Table 1 on the G+2 roof, Table 2 on the G+3 roof at the rear.';
      return p;
    },
    // 6.9: the whole Electrical layout, laid by hand: the inverter inside on G+1, the DC cable down the duct, the AC
    // cable through the wall and down the outside to the meter board by the gate, three earthing pits
    wiring(S) {
      const { p, H, add, box } = base(S, { name: 'electrical layout', l: 9000, w: 12000 });
      H.par = { h: 900, t: 150 };
      const m = box('mumty', 0, 3000, 9300, 12000, 2400);
      add('tank', [1500, 10650], { on: m.id });
      const d = box('duct', 3400, 4300, 10800, 11700, 0);
      d.m = { e0: 1, e1: 1 };
      const g = PL.makeBlock(p, 'gate', [6000, -25], { on: H.id });
      Object.assign(g, { att: 1, pts: PL.wallPts(H.pts, 0, 6000, 3000, 50), leaves: 2, lift: 0, h: 2100 });
      p.blocks.push(g);
      usePanel(p, S, 'waaree-144', 580);
      p.solar.target = { kw: 3 };
      const t1 = table(p, H.id, [5300, 5000], '2x3', []);
      const E = RP.elec.make(), at = (id, q) => { E.parts.find((x) => x.id === id).at = q; };
      at('inv', { on: H.id, wall: 2, side: 'in', s: 6000, z: 4700 });
      at('meter', { on: H.id, wall: 0, side: 'out', s: 1400, z: 1500 });
      at('pit1', { on: 'ground', at: [600, -1500] });
      at('pit2', { on: 'ground', at: [3000, 13300] });
      at('pit3', { on: 'ground', at: [-1300, 6000] });
      E.cables = [
        { id: 'dc:' + t1.id, pts: [{ on: d.id, at: [3850, 11250] }], laid: true },
        { id: 'ac', pts: [{ on: H.id, wall: 3, side: 'in', s: 11400, z: 4200 }, { on: H.id, wall: 3, side: 'out', s: 11400, z: 4200, thru: true }], laid: true },
        { id: 'e:structure', pts: [{ on: H.id, wall: 0, side: 'out', s: 600, z: 600 }], laid: true },
        { id: 'e:inverter', pts: [{ on: H.id, wall: 2, side: 'in', s: 6000, z: 3600 }, { on: H.id, wall: 2, side: 'out', s: 6000, z: 3600, thru: true }], laid: true },
        { id: 'la:la1', pts: [{ on: H.id, wall: 3, side: 'out', s: 6000, z: 800 }], laid: true },
      ];
      p.elec = E;
      return p;
    },
  };

  /* ---------- 6.14.3: the samples (the seventh paper, section 8) ---------- */
  /* Bharat, 16 Dec 01:42: "good examples and the good guides and samples plans like really that pushes the apps limits
     showing that what we can do with this". Each sample answers a question a tape and a guess cannot. Its plan is
     built here; what it shows is worked out by the engine when it opens (facts), never written down: How to use put
     it in words (guide.js, to 6.17.2). Shade samples have no lightning arrester, so the line of its shadow does not cover what
     they show. */
  const SAMPLES = [
    { id: 's1', n: 'S1', title: 'Clear in December, shaded in March', q: 'Shade over the year, not on one day' },
    { id: 's2', n: 'S2', title: 'Table position, 1 m', q: 'Position of the table on the roof' },
    { id: 's3', n: 'S3', title: 'Raise or move the table', q: 'Staircase headroom shades the front row' },
    { id: 's4', n: 'S4', title: 'Six or eight panels', q: 'Table sizes that fit' },
    { id: 's5', n: 'S5', title: 'Elevated over the staircase headroom', q: 'No free roof area' },
    { id: 's6', n: 'S6', title: 'Parallel to the walls or true south', q: 'House not facing south' },
    { id: 's7', n: 'S7', title: 'Beside an existing system', q: 'Existing 2 kW, 3 kW added' },
    { id: 's8', n: 'S8', title: '10 kW on two roof levels', q: 'Largest system on this house' },
  ];
  // a G+1 house of 9,000 × 12,000 inside its parapet, the mumty and its tank at the back
  const home = (S, n, name, o) => {
    const r = base(S, Object.assign({ sample: n, name, l: 9000, w: 12000 }, o || {}));
    r.H.par = { h: 900, t: 150 };
    const w = (o && o.w) || 12000, m = r.box('mumty', 0, 3000, w - 2700, w, 2400);
    r.add('tank', [1500, w - 1350], { on: m.id });
    usePanel(r.p, S, 'waaree-144', 580);
    return r;
  };
  const SAMPLE = {
    // a mobile tower to the east-south-east: in December the morning sun stands further south and misses it
    s1(S) {
      const { p, H, add } = home(S, 'S1', 'clear in December');
      p.solar.target = { kw: 3 };
      table(p, H.id, [5200, 5200], '2x3', []);
      const W = PL.world(p, S), u = PL.vecOf(W, 120), c = W.house.c;
      const T = add('tower', [Math.round(c[0] + u[0] * 18000), Math.round(c[1] + u[1] * 18000)], { h: 30000 });
      T.how = 'typed';
      p.la = [];
      return p;
    },
    // a neighbour one floor taller against wall 2, the east; the table close to it
    s2(S) {
      const { p, H, add } = home(S, 'S2', 'one metre');
      const n = add('neighbour', [13650, 6000], { l: 9000, w: 12300, floors: 3 });
      n.pts = [[9150, -150], [18150, -150], [18150, 12150], [9150, 12150]]; n.par = { h: 900, t: 150 }; n.how = 'floors';
      p.solar.target = { kw: 3 };
      table(p, H.id, [6900, 5500], '2x3', []);
      p.la = [];
      return p;
    },
    // the mumty in front, against wall 1, with its tank: between the winter sun and the table
    s3(S) {
      const { p, H, box, add } = base(S, { sample: 'S3', name: 'raise or move the table', l: 9000, w: 10000 });
      H.par = { h: 900, t: 150 };
      const m = box('mumty', 3000, 6000, 0, 2700, 2400);
      add('tank', [4500, 1350], { on: m.id });
      usePanel(p, S, 'waaree-144', 580);
      p.solar.target = { kw: 3 };
      table(p, H.id, [4500, 5200], '2x3', []);
      p.la = [];
      return p;
    },
    // the tight roof of the worked examples, asked for 8 panels: the app lays it out when it opens
    s4(S) {
      const p = B.tight(S);
      p.site.customer = 'Sample S4: six or eight panels';
      p.solar.target = { panels: 8 };
      return p;
    },
    // over the mumty: the worked example's plan
    s5(S) {
      const p = B.over(S);
      p.site.customer = 'Sample S5: no free roof area';
      return p;
    },
    // a narrow house turned 30 degrees: its front faces 210 (south-south-west); 5 kW laid out along the walls
    s6(S) {
      const { p } = home(S, 'S6', 'a house that does not face south', { l: 7000, faces: 210 });
      p.solar.target = { kw: 5 };
      p.solar.facing = 'walls';
      p.la = [];
      return p;
    },
    // an existing system of 4 panels on the east half, on a low structure; 3 kW more laid out by the app
    s7(S) {
      const { p, H } = home(S, 'S7', 'beside an existing system');
      p.tables.push({ id: PL.newId(p, 't'), ours: false, on: H.id, cx: 6500, cy: 7000, az: 0, rows: 2, cols: 2, portrait: true, skip: [], front: 600, back: 1400, kind: 'raised' });
      p.solar.target = { kw: 3 };
      p.la = [];
      return p;
    },
    // the worked example of 10 kW on two roofs
    s8(S) {
      const p = B.big(S);
      p.site.customer = 'Sample S8: two roof levels';
      return p;
    },
  };

  /* ---------- what each sample shows, worked out by the engine ---------- */
  const R = () => RP.report, SH = () => RP.shade, SO = () => RP.solar, LY = () => RP.layout, G = () => RP.geo;
  // the plan worked out with its shade: res with units, the panels' shade on 21 December and their Solar access
  const run = (p, S) => { const res = R().evaluate(p, S); R().shadeOf(p, S, res); return res; };
  const access = (res) => (res.shade ? 1 - res.shade.loss : 1);
  // the hours of 21 December, 9 to 3, when panels of our tables are in shade: [first, last] or null
  const decSpan = (res) => { const hs = []; for (const list of res.shade.panels.values()) for (const x of list) hs.push(...x.decAt); return hs.length ? [Math.min(...hs), Math.max(...hs)] : null; };
  const decCount = (res) => res.shade.decPanels;
  const moved = (p, id, dx, dy) => { const q = PL.clone(p), t = q.tables.find((x) => x.id === id); t.cx = Math.round(t.cx + dx); t.cy = Math.round(t.cy + dy); return q; };
  const ourFirst = (p) => p.tables.find((t) => t.ours !== false);
  // laid out again by the app, from no tables of ours
  async function laid(p, S, o) {
    // the plan as the app laid it out when it opened (the same settings): nothing to do again
    const same = !o || Object.keys(o).every((k) => JSON.stringify(p.solar[k]) === JSON.stringify(o[k]));
    if (same && p.solar.mode === 'auto' && p.tables.some((t) => t.ours !== false)) { const r = R().evaluate(p, S); return { p, r: { placed: r.count, want: r.want } }; }
    const q = PL.clone(p);
    q.tables = q.tables.filter((t) => t.ours === false);
    q.solar.mode = 'auto';
    Object.assign(q.solar, o || {});
    const r = await LY().place(q, S);
    return { p: q, r };
  }
  const tablesOf = (res) => res.ours.map((g) => ({ name: g.name, set: RP.kit.setName(g.size || ''), count: g.count, on: g.surf ? g.surf.label : '' }));
  // the shade our tables cast on existing panels: those panels as the ones that receive, ours as things that cast
  function onTheirs(p, S, res) {
    const flip = res.tables.map((g) => Object.assign(Object.create(Object.getPrototypeOf(g)), g, { ours: !g.ours }));
    const alone = res.tables.filter((g) => !g.ours).map((g) => Object.assign(Object.create(Object.getPrototypeOf(g)), g, { ours: true }));
    const w = SH().panelsShade(res.W, flip, p, S), a = SH().panelsShade(res.W, alone, p, S);
    const hs = []; for (const list of w.panels.values()) for (const x of list) hs.push(...x.decAt);
    return { n: w.n, dec: w.decPanels, span: hs.length ? [Math.min(...hs), Math.max(...hs)] : null, loss: w.loss, alone: a.loss };
  }
  // the shortest gap between two footprints, in mm
  function gapOf(a, b) {
    let d = Infinity;
    const seg = (p, q, x) => { const vx = q[0] - p[0], vy = q[1] - p[1], l = vx * vx + vy * vy, t = l ? Math.max(0, Math.min(1, ((x[0] - p[0]) * vx + (x[1] - p[1]) * vy) / l)) : 0; return Math.hypot(p[0] + vx * t - x[0], p[1] + vy * t - x[1]); };
    for (const [P, Q] of [[a, b], [b, a]]) for (let i = 0; i < P.length; i++) for (const x of Q) d = Math.min(d, seg(P[i], P[(i + 1) % P.length], x));
    return Math.round(d);
  }

  /* facts(id, plan, S, o): what the sample shows, as numbers (o.year: the annual analysis of the plan as it is,
     if the app already has it). Each is checked by the engine tests. */
  async function facts(id, plan, S, o) {
    o = o || {};
    const res = run(plan, S);
    if (id === 's1') {
      const y = o.year || (await SH().yearShade(res.W, res.tables, S, {}));
      const tower = res.W.list.find((w) => w.kind === 'tower');
      const t = y && tower ? y.objects.find((x) => x.id === tower.id) : null;
      return { dec: decCount(res), decThin: res.shade.decThin, days: y ? y.days : 0, periods: y ? y.periods : [], tower: t ? { days: t.days, periods: t.periods, from: t.from, to: t.to, panels: t.panels, minutes: t.minutes, worst: t.worst } : null, at: tower ? PL.fromHouse(res.W, tower) : null, n: res.count };
    }
    if (id === 's2') {
      const t = ourFirst(plan), b = run(moved(plan, t.id, -1000, 0), S);
      const one = (r) => ({ access: access(r), units: r.units, dec: decCount(r), fits: r.ours.every((g) => g.fit.ok) });
      const n = res.W.list.find((w) => w.kind === 'neighbour');
      return { a: one(res), b: one(b), gain: b.units - res.units, nb: n ? { label: n.label, floors: n.b.floors, above: Math.round(n.z1 - res.W.house.z1) } : null };
    }
    if (id === 's3') {
      const t = ourFirst(plan), g = res.ours[0];
      const base0 = SO().extraOf(plan, t);
      let raise = null, move = null;
      for (let add = 150; add <= 1500; add += 150) {
        const q = PL.clone(plan); q.tables.find((x) => x.id === t.id).extra = base0 + add;
        const r = run(q, S);
        if (r.ours.every((x) => x.fit.ok) && !decCount(r)) { raise = { by: add, cols: [r.ours[0].kg.colF, r.ours[0].kg.colB], access: access(r), units: r.units }; break; }
      }
      for (let d = 250; d <= 3000; d += 250) {
        const r = run(moved(plan, t.id, 0, d), S);
        if (!r.ours.every((x) => x.fit.ok)) break;
        if (!decCount(r)) { move = { by: d, access: access(r), units: r.units }; break; }
      }
      return { dec: decCount(res), span: decSpan(res), access: access(res), units: res.units, cols: g && g.kg ? [g.kg.colF, g.kg.colB] : null, raise, move };
    }
    if (id === 's4') {
      const W = res.W, surf = W.house, others = res.tables.filter((x) => !x.ours);
      const south = G().norm360(W.faces - 180), dirs = LY().directions(plan, surf, W);
      const fit = (k, az) => { const r = LY().fitsHere(plan, S, W, surf, k, az, others); return { ok: r.ok, why: r.ok ? '' : r.why, playU: r.playU, playV: r.playV, out: r.out || 0 }; };
      const east = G().norm360(dirs[0] + 90), west = G().norm360(dirs[0] - 90);
      const facing = (az) => Math.round(G().norm360(W.faces - az));
      const eight = await laid(plan, S, { target: { panels: 8 } }), r8 = run(eight.p, S);
      return { south: { six: fit('2x3', south), eight: fit('2x4', south) }, east: { at: facing(east), eight: fit('2x4', east) }, west: { at: facing(west), eight: fit('2x4', west) }, laid: { placed: eight.r.placed, want: eight.r.want, tables: tablesOf(r8) } };
    }
    if (id === 's5') {
      const g = res.ours[0], t = g.t, ex = SO().extraOf(plan, t);
      const q = PL.clone(plan); q.tables.find((x) => x.id === t.id).extra = 0;
      const r0 = R().evaluate(q, S), g0 = r0.ours[0];
      const need = SO().raiseToFit(q, g0, r0.W, S, SO().othersOf(r0.tables, g0));
      // a 6-panel table anywhere else on the roof at the kit's own height: facing as this one (south), and turned a
      // quarter (it then faces east)
      const e = PL.clone(plan); e.tables = e.tables.filter((x) => x.id !== t.id);
      const rE = R().evaluate(e, S), W = rE.W, az = g.t.az || 0, east = G().norm360(az + 90);
      const south = LY().fitsHere(e, S, W, W.house, '2x3', az, [], 0), side = LY().fitsHere(e, S, W, W.house, '2x3', east, [], 0);
      let turned = null;
      if (side.ok && !side.out) {
        e.tables.push(SO().makeTable(e, W.house.id, side.at, east, null, null, '2x3')); e.solar.mode = 'hand';
        const r = run(e, S), gt = r.ours[0];
        turned = { facing: Math.round(gt.facing), units: r.units, access: access(r), cols: [gt.kg.colF, gt.kg.colB], fits: gt.fit.ok };
      }
      return { extra: ex, need, cols: [g.kg.colF, g.kg.colB], std: [g0.kg.colF, g0.kg.colB], why0: g0.fit.ok ? '' : g0.fit.why, fits: g.fit.ok, units: res.units, access: access(res), facing: Math.round(g.facing),
        south: { ok: south.ok && !south.out, out: south.out || 0, why: south.ok ? '' : south.why }, turned };
    }
    if (id === 's6') {
      const out = {};
      for (const f of ['walls', 'south']) {
        const l = await laid(plan, S, { facing: f }), r = run(l.p, S);
        const m = SO().partsOf(l.p, r);
        out[f] = { placed: l.r.placed, want: l.r.want, kwp: r.kwp, units: r.units, access: access(r), tables: tablesOf(r), facing: r.ours.length ? Math.round(r.ours[0].facing) : null, kg: m ? m.kg : 0, steel: m ? m.steel : 0 };
      }
      out.faces = Math.round(res.W.faces);
      return out;
    }
    if (id === 's7') {
      const l = await laid(plan, S), r = run(l.p, S), old = r.tables.find((x) => !x.ours), neu = r.ours[0];
      const sh = onTheirs(l.p, S, r);
      return { old: old ? { n: old.count, front: old.t.front, back: old.t.back } : null, neu: neu ? { name: neu.name, set: RP.kit.setName(neu.size || ''), count: neu.count, access: access(r), glass: [Math.round(neu.kg.lowEdge), Math.round(neu.kg.topEdge)] } : null, gap: old && neu ? gapOf(old.foot, neu.foot) : null, onOld: sh, units: r.units };
    }
    if (id === 's8') {
      const m = SO().partsOf(plan, res);
      return { count: res.count, want: res.want, kwp: res.kwp, units: res.units, tables: tablesOf(res), parts: m ? { steel: m.steel, kg: m.kg, plates: m.plates, anchors: m.anchors, bolts: m.bolts, blocks: m.blocks, concrete: m.concrete } : null };
    }
    return null;
  }

  /* the levels, in the order of How to use */
  // 6.15.0: the nine of How to use; simple, sixone, joined, shape, over, around and wiring (6.9) stay as plans for the
  // samples, the links (index.html?example=...) and the tests
  const LEVELS = [['easy', 'Easy', ['house', 'sixkw', 'free']], ['medium', 'Medium', ['lshape', 'things', 'tight']], ['tough', 'Tough and big', ['colony', 'most', 'big']]];
  const levelOf = (id) => { const L = LEVELS.find((x) => x[2].includes(id)); return L ? L[0] : null; };
  function build(id, S) {
    const f = B[id] || SAMPLE[id];
    if (!f) return null;
    const p = f(S);
    p.id = (SAMPLE[id] ? 'sample-' : 'example-') + id;
    measured(p);
    return p;
  }
  /* 6.15.1: a worked example and a sample are plans of a finished survey: every size, height and place counted as
     measured, but for the heights it says were counted by floors or taken by phone (so Possible shade still shows) */
  function measured(p) {
    for (const b of p.blocks) {
      const k = PL.KINDS[b.kind] || {}, own = k.group !== 'around';
      b.m = Object.assign(own ? { e0: 1, e1: 1, h: 1, d: 1, pos: 1, par: 1 } : { e0: 1, e1: 1, d: 1, pos: 1 }, b.m || {});
      if (!own && !b.how && !b.floors) b.m.h = 1;
    }
    return p;
  }

  RP.examples = { LEVELS, ids: () => LEVELS.flatMap((L) => L[2]), levelOf, build, SAMPLES, facts };
  if (typeof module !== 'undefined' && module.exports) module.exports = RP.examples;
})(typeof globalThis !== 'undefined' ? globalThis : this);

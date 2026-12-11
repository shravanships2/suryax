/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved.
   Developed by Shravan Chaudhary for ST Green Energy, Agra. Proprietary software:
   not for copying or redistribution without his written permission. */
/* The worked examples of How to use, as plans built by code (no screen code: the engine tests open every one).
   6.9 (Bharat, 10 Dec: "create good examples and situations typical hard and simple medium ... in order of
   difficulties ... 3 examples in easy medium and tough situation or big ... so we can show right away to
   someone"): nine examples in three levels. The five of 5.2 keep their ids and their plans; four are new.
   The words of each (the steps in the app) are in guide.js. */
(function (root) {
  const RP = root.RP || (root.RP = {});
  const PL = RP.plan, K = RP.kit;

  function base(S, o) {
    const p = PL.newPlan(S, Object.assign({ floors: 2, faces: 180, measured: true }, o));
    p.site.customer = 'Example: ' + o.name;
    p.site.address = 'Agra';
    const H = p.blocks[0];
    const add = (kind, at, q) => { const b = PL.makeBlock(p, kind, at, q); p.blocks.push(b); return b; };
    const box = (kind, x0, x1, y0, y1, hh, on) => add(kind, [(x0 + x1) / 2, (y0 + y1) / 2], { on: on || H.id, l: x1 - x0, w: y1 - y0, h: hh });
    return { p, H, add, box };
  }
  const usePanel = (p, S, id, watt) => { const x = K.panelById(S.panels, id); if (x) Object.assign(p.solar, { panel: x.id, watt, L: x.L, W: x.W, T: x.T }); };
  /* a table of ours placed by hand (the layout becomes manual), its empty places given */
  const table = (p, on, at, size, skip, extra) => { const t = RP.solar.makeTable(p, on, at, 0, null, null, size); t.skip = skip || []; if (extra) t.extra = extra; p.tables.push(t); p.solar.mode = 'hand'; return t; };

  const B = {
    /* ---------- easy ---------- */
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
      const { p, H, box } = base(S, { name: 'L shaped roof', l: 9000, w: 11000 });
      H.pts = [[0, 0], [9000, 0], [9000, 6000], [5000, 6000], [5000, 11000], [0, 11000]];
      H.m = {};
      H.par = { h: 900, t: 150 };
      box('mumty', 0, 2600, 8400, 11000, 2400);
      p.solar.target = { kw: 4 };
      return p;
    },
    tight(S) {
      const { p, H, box } = base(S, { name: 'tight roof', l: 4380, w: 12810, faces: 0, floors: 1 });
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
      const { p, H, box, add } = base(S, { name: 'over the mumty', l: 6000, w: 9000 });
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
      const { p, H, add } = base(S, { name: 'shade around the roof', l: 9000, w: 12000 });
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
      const { p, H, add, box } = base(S, { name: '10 kW on two roofs', l: 10000, w: 16000, floors: 3 });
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
      p.site.notes = 'Table 1 on the G+2 roof, Table 2 on the G+3 roof at the back.';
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

  /* the levels, in the order of How to use */
  const LEVELS = [['easy', 'Easy', ['simple', 'sixone', 'joined']], ['medium', 'Medium', ['shape', 'tight', 'over']], ['tough', 'Tough and big', ['around', 'big', 'wiring']]];
  const levelOf = (id) => { const L = LEVELS.find((x) => x[2].includes(id)); return L ? L[0] : null; };
  function build(id, S) {
    const f = B[id];
    if (!f) return null;
    const p = f(S);
    p.id = 'example-' + id;
    return p;
  }

  RP.examples = { LEVELS, ids: () => LEVELS.flatMap((L) => L[2]), levelOf, build };
  if (typeof module !== 'undefined' && module.exports) module.exports = RP.examples;
})(typeof globalThis !== 'undefined' ? globalThis : this);

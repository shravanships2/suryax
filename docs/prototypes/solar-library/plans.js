/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved.
   Developed by Shravan Chaudhary for ST Green Energy, Agra. Proprietary software:
   not for copying or redistribution without his written permission. */
/* The ninth paper (docs/solar-training-proposal.md), 22 Dec 2026: the nine sample plans proposed for Training, as plans
   built by code, so that the engine as it is lays each out and counts it (plans-run.js) and the app's own 3D view draws
   it (run.cjs). Nothing of this is in the app. Each plan is one household of Agra as a site executive meets it: the
   plot in square yards, the floors, what stands on the roof and round it, and what the family asks for.
   Sizes in mm. The front of every house is its south side unless "faces" says otherwise; x runs east, y runs to the rear. */
(function (root) {
  const RP = root.RP;
  const PL = RP.plan, K = RP.kit;

  function base(S, o) {
    const p = PL.newPlan(S, Object.assign({ floors: 2, faces: 180, measured: true }, o));
    p.site.customer = 'Sample plan: ' + o.name;
    p.site.address = o.area || 'Agra';
    const H = p.blocks[0];
    const add = (kind, at, q) => { const b = PL.makeBlock(p, kind, at, q); p.blocks.push(b); return b; };
    const box = (kind, x0, x1, y0, y1, hh, on) => add(kind, [(x0 + x1) / 2, (y0 + y1) / 2], { on: on || H.id, l: x1 - x0, w: y1 - y0, h: hh });
    // a neighbouring building by its corners and its floors, with a parapet; "roof" adds a mumty and a tank at its rear
    const nb = (x0, x1, y0, y1, floors, roof) => {
      const n = add('neighbour', [(x0 + x1) / 2, (y0 + y1) / 2], { l: x1 - x0, w: y1 - y0, floors });
      n.pts = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]]; n.par = { h: 900, t: 150 }; n.how = 'floors';
      if (roof) { const m = box('mumty', x0 + 300, x0 + 2900, y1 - 3000, y1 - 300, 2400, n.id); add('tank', [x0 + 1600, y1 - 1650], { on: m.id }); }
      return n;
    };
    const x = K.panelById(S.panels, 'waaree-144');
    if (x) Object.assign(p.solar, { panel: x.id, watt: 580, L: x.L, W: x.W, T: x.T });
    return { p, H, add, box, nb };
  }
  const theirs = (p, on, cx, cy, rows, cols) => p.tables.push({ id: PL.newId(p, 't'), ours: false, on, cx, cy, az: 0, rows, cols, portrait: true, skip: [], front: 600, back: 1400, kind: 'raised' });

  const BUILD = {
    /* ---------- Basic: an open roof, the whole workflow ---------- */
    // 100 sq yd (20 x 40 ft). G+1 between two houses of its own height. The mumty and its tank at the rear.
    b1(S) {
      const { p, H, box, add, nb } = base(S, { name: 'Independent house, 3 kW', area: 'Shastripuram, Agra', l: 6100, w: 12200 });
      H.par = { h: 900, t: 150 };
      const m = box('mumty', 0, 2400, 9200, 12200, 2400);
      add('tank', [1200, 10700], { on: m.id });
      nb(-6250, -150, -150, 12350, 2, true); nb(6250, 12350, -150, 12350, 2, true); nb(-150, 6250, 12500, 24500, 2);
      p.solar.target = { kw: 3 };
      return p;
    },
    // 55 sq yd (13 x 40 ft): a row house in an old mohalla, wall to wall on both sides. The roof is 3.96 m wide.
    b2(S) {
      const { p, H, box, add, nb } = base(S, { name: 'Row house, 2 kW', area: 'Tajganj, Agra', l: 3960, w: 12200 });
      H.par = { h: 900, t: 115 };
      const m = box('mumty', 0, 2100, 9500, 12200, 2400);
      add('tank', [1050, 10850], { on: m.id });
      nb(-4110, -150, -150, 12350, 2, true); nb(4110, 8070, -150, 12350, 2, true); nb(-4110, 8070, 12500, 22500, 2);
      p.solar.target = { kw: 2 };
      return p;
    },
    // 200 sq yd (30 x 60 ft) on a corner: roads at the front and on the west. The house is turned 25 degrees west of south.
    b3(S) {
      const { p, H, box, add, nb } = base(S, { name: 'Corner house, 5 kW', area: 'Kamla Nagar, Agra', l: 9100, w: 14000, faces: 205 });
      H.par = { h: 1000, t: 150 };
      const m = box('mumty', 6100, 9100, 10400, 14000, 2500);
      add('tank', [6900, 12200], { on: m.id }); add('tank', [8300, 12200], { on: m.id });
      nb(9250, 18350, -150, 14150, 2, true); nb(-150, 9250, 14300, 26300, 2);
      for (const y of [1500, 6500, 11500]) { const t = add('tree', [-4200, y], { d: 1900, h: 9000 }); t.form = 'tall'; t.trunk = 800; }
      p.solar.target = { kw: 5 };
      return p;
    },

    /* ---------- Intermediate: constraints on the roof and beside it ---------- */
    // 150 sq yd (27 x 50 ft). What an executive finds on most roofs: a second tank on a stand, a solar water heater,
    // two AC outdoor units, a dish, a shaft with its kerb, pots along the front.
    i1(S) {
      const { p, H, box, add, nb } = base(S, { name: 'Obstructed roof, 4 kW', area: 'Dayal Bagh, Agra', l: 8200, w: 13700 });
      H.par = { h: 900, t: 150 };
      const m = box('mumty', 0, 2700, 10700, 13700, 2400);
      add('tank', [1350, 12200], { on: m.id });
      add('stand', [7300, 12700], { on: H.id });
      box('heater', 3300, 5300, 12300, 13550, 1500);
      box('ac', 7870, 8200, 5000, 5850, 650); box('ac', 7870, 8200, 6300, 7150, 650);
      add('dish', [7500, 10300], { on: H.id });
      const d = box('duct', 3500, 4700, 9300, 10500, 0); d.kerb = 300; d.cover = 'tattar';
      box('pots', 1500, 6500, 0, 400, 700);
      nb(-8350, -150, -150, 13850, 2, true); nb(8350, 16550, -150, 13850, 3, true);
      p.solar.target = { kw: 4 };
      return p;
    },
    // 150 sq yd, G+2, a joint family that uses its roof: the front third is kept for sitting out and drying, the tables
    // stand on columns raised by 900 so that the family walks under them.
    i2(S) {
      const { p, H, box, add, nb } = base(S, { name: 'Roof in daily use, 5 kW', area: 'Sikandra, Agra', l: 8200, w: 13700, floors: 3 });
      H.par = { h: 900, t: 150, ks: ['rail', null, null, null], rail: { h: 1000, base: 150, type: 'bars' } };
      const m = box('mumty', 5200, 8200, 10700, 13700, 2400);
      add('tank', [6700, 12200], { on: m.id });
      box('free', 0, 8200, 0, 3600, 0);
      box('pots', 0, 400, 4200, 9000, 700);
      nb(-8350, -150, -150, 13850, 3, true); nb(8350, 16550, -150, 13850, 2, true);
      p.solar.structure = Object.assign({}, p.solar.structure, { extra: 900 });
      p.solar.target = { kw: 5 };
      return p;
    },
    // 100 sq yd, G+1, beside a G+3 building on its east wall: the morning sun is lost in winter.
    i3(S) {
      const { p, H, box, add, nb } = base(S, { name: 'Taller neighbour, 3 kW', area: 'Balkeshwar, Agra', l: 6100, w: 12200 });
      H.par = { h: 900, t: 150 };
      const m = box('mumty', 0, 2400, 9200, 12200, 2400);
      add('tank', [1200, 10700], { on: m.id });
      nb(6250, 15250, -150, 12350, 4, true); nb(-6250, -150, -150, 12350, 2, true); nb(-150, 6250, 12500, 24500, 2);
      p.solar.target = { kw: 3 };
      return p;
    },

    /* ---------- Advanced: the year's shade, an existing plant, two roofs ---------- */
    // 250 sq yd, G+2. A mobile tower 18 m to the east-south-east and the colony's neem across the road: clear on the
    // shortest day, shaded on spring and autumn mornings.
    a1(S) {
      const { p, H, box, add, nb } = base(S, { name: 'Seasonal shade, 6 kW', area: 'Khandari, Agra', l: 9000, w: 14000, floors: 3 });
      H.par = { h: 900, t: 150 };
      const m = box('mumty', 0, 3000, 11300, 14000, 2400);
      add('tank', [1500, 12650], { on: m.id });
      const W = PL.world(p, S), u = PL.vecOf(W, 120), c = W.house.c;
      const T = add('tower', [Math.round(c[0] + u[0] * 18000), Math.round(c[1] + u[1] * 18000)], { h: 30000 }); T.how = 'typed';
      const tr = add('tree', [3500, -11500], { d: 8000, h: 10500 }); tr.form = 'wide'; tr.trunk = 3000;
      nb(-9150, -150, -150, 14150, 3, true);
      p.solar.target = { kw: 6 };
      return p;
    },
    // 150 sq yd, G+1, with a 3 kW plant of another installer on the front of the roof. The family adds 2 kW.
    a2(S) {
      const { p, H, box, add, nb } = base(S, { name: 'Extension of an existing plant, 3 + 2 kW', area: 'Avas Vikas, Agra', l: 8200, w: 13700 });
      H.par = { h: 900, t: 150 };
      const m = box('mumty', 0, 2700, 10700, 13700, 2400);
      add('tank', [1350, 12200], { on: m.id });
      theirs(p, H.id, 5600, 3300, 2, 3);
      nb(-8350, -150, -150, 13850, 2, true); nb(8350, 16550, -150, 13850, 2, true);
      p.solar.target = { panels: 4 };
      return p;
    },
    // 300 sq yd kothi, G+1 with a second floor on its rear half: two roof levels, one system, the most the roofs take.
    a3(S) {
      const { p, H, box, add, nb } = base(S, { name: 'Two roof levels, 10 kW', area: 'Jaipur House, Agra', l: 12000, w: 16000 });
      H.par = { h: 900, t: 150 };
      const up = box('part', 0, 12000, 10000, 16000, null);
      up.floors = 1; delete up.h; up.par = { h: 900, t: 150 };
      const m = box('mumty', 0, 2800, 13200, 16000, 2400, up.id);
      add('tank', [900, 14600], { on: m.id }); add('tank', [2000, 14600], { on: m.id });
      const n = nb(12150, 21150, -150, 16150, 3, true);
      theirs(p, n.id, 16500, 6000, 2, 4);
      const tr = add('tree', [-5000, -4000], { d: 5000, h: 8000 }); tr.form = 'round'; tr.trunk = 2200;
      p.solar.target = { kw: 10 };
      return p;
    },
  };

  /* The list as Training would show it: three levels of three. "plot" and "site" are what the executive notes down,
     "shows" is what the app does on this plan, "tasks" are the exercises its brief offers. */
  const LIST = [
    { level: 'Basic', id: 'b1', title: 'Independent house', size: '3 kW', plot: '100 sq yd · G+1', site: 'Open roof, mumty with tank',
      shows: ['Complete workflow', 'Auto layout', 'Design PDF'], tasks: ['Size comparison: 2, 3 and 4 kW', 'Share the design PDF'] },
    { level: 'Basic', id: 'b2', title: 'Row house', size: '2 kW', plot: '55 sq yd · G+1', site: 'Roof 3.96 m wide, wall to wall',
      shows: ['Fit check', 'Maximum capacity'], tasks: ['Fit check: 6-panel table', 'Maximum capacity of this roof'] },
    { level: 'Basic', id: 'b3', title: 'Corner house', size: '5 kW', plot: '200 sq yd · G+1', site: 'Faces 205°, two tanks, trees on the side road',
      shows: ['Orientation', 'Layout options', 'Two tables'], tasks: ['Orientation: true south', 'Layout options'] },
    { level: 'Intermediate', id: 'i1', title: 'Obstructed roof', size: '4 kW', plot: '150 sq yd · G+1', site: 'Two tanks, water heater, AC units, dish, shaft',
      shows: ['Obstructions and clearances', 'Shading by obstruction'], tasks: ['Remove the water heater: panels gained', 'Pending measurements'] },
    { level: 'Intermediate', id: 'i2', title: 'Roof in daily use', size: '5 kW', plot: '150 sq yd · G+2', site: 'Front third kept clear, columns raised 900 mm',
      shows: ['Keep-out area', 'Elevated structure', 'Parts list'], tasks: ['Column height: standard against raised', 'Parts list'] },
    { level: 'Intermediate', id: 'i3', title: 'Taller neighbour', size: '3 kW', plot: '100 sq yd · G+1', site: 'G+3 building on the east wall',
      shows: ['Shadow analysis', 'Irradiance map', 'Scenario'], tasks: ['Irradiance map', 'Scenario: west neighbour one floor higher'] },
    { level: 'Advanced', id: 'a1', title: 'Seasonal shade', size: '6 kW', plot: '250 sq yd · G+2', site: 'Mobile tower at 18 m, neem across the road',
      shows: ['Annual shadow analysis', 'Shading by obstruction'], tasks: ['21 Dec against 21 Mar, 9 to 11 am', 'Raise the columns by 900 mm'] },
    { level: 'Advanced', id: 'a2', title: 'Extension of an existing plant', size: '3 + 2 kW', plot: '150 sq yd · G+1', site: '6 existing panels on the front of the roof',
      shows: ['Existing panels', 'Clearance', 'Shade on the existing plant'], tasks: ['Shade of the new table on the existing panels', 'Move the new table 1 m to the rear'] },
    { level: 'Advanced', id: 'a3', title: 'Two roof levels', size: '10 kW', plot: '300 sq yd · G+1 and a part floor', site: 'Second floor on the rear half, neighbour with panels',
      shows: ['Tables on two roofs', 'Joined tables', 'Civil block positions'], tasks: ['Maximum capacity', 'Parts list for both roofs'] },
  ];
  const api = { LIST, ids: () => LIST.map((x) => x.id), build: (id, S) => BUILD[id](S) };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.SAMPLE_PLANS = api;
})(typeof window !== 'undefined' ? window : globalThis);

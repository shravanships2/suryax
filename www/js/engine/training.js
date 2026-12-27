/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved.
   Developed by Shravan Chaudhary for ST Green Energy, Agra. Proprietary software:
   not for copying or redistribution without his written permission. */
/* 6.17.3, Training (the ninth paper, docs/archive/solar-training-proposal.md, section 5): the nine sample plans, as plans built
   by code. Each is one household of Agra as a site executive meets it: the plot, the floors, what is on the roof and
   beside it, and the size the family asks for. Three levels of three. No screen code here: the engine tests open every
   one, and tools/training.mjs lays each out with the engine and writes the result to training-data.js, from which the
   cards of Training read their numbers and a plan opens with its tables in place (a number on a card is never typed).
   Plot and roof sizes are the common ones of the city's colonies, taken as an assumption (open point 388); the
   localities are names only, with no customer.
   Sizes in mm. The front of every house is its south side unless "faces" says otherwise; x runs east, y to the rear;
   wall 1 is the front, wall 2 the east, wall 3 the rear, wall 4 the west. */
(function (root) {
  const RP = root.RP || (root.RP = {});
  const PL = RP.plan, K = RP.kit;

  function base(S, o) {
    const p = PL.newPlan(S, Object.assign({ floors: 2, faces: 180, measured: true }, o));
    p.site.customer = 'Sample plan: ' + o.name;
    p.site.address = o.area || 'Agra';
    const H = p.blocks[0];
    if (o.wall) H.wall = o.wall;
    for (const w of o.roads || []) PL.setSide(p, w, 'road');
    const add = (kind, at, q) => { const b = PL.makeBlock(p, kind, at, q); p.blocks.push(b); return b; };
    const box = (kind, x0, x1, y0, y1, hh, on) => add(kind, [(x0 + x1) / 2, (y0 + y1) / 2], { on: on || H.id, l: x1 - x0, w: y1 - y0, h: hh });
    // a neighbouring building by its corners and its floors, with a parapet; "roof" adds a mumty and a tank at its rear.
    // Its height is measured by laser meter, as on a finished survey; o.counted: counted by floors, so that Pending
    // measurements and the range of the shading have something to show (the plan Obstructed roof)
    const nb = (x0, x1, y0, y1, floors, roof) => {
      const n = add('neighbour', [(x0 + x1) / 2, (y0 + y1) / 2], { l: x1 - x0, w: y1 - y0, floors });
      n.pts = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]]; n.par = { h: 900, t: 150 }; n.how = o.counted ? 'floors' : 'laser';
      if (roof) { const m = box('mumty', x0 + 300, x0 + 2900, y1 - 3000, y1 - 300, 2400, n.id); add('tank', [x0 + 1600, y1 - 1650], { on: m.id }); }
      return n;
    };
    const x = K.panelById(S.panels, 'waaree-144');
    if (x) Object.assign(p.solar, { panel: x.id, watt: 580, L: x.L, W: x.W, T: x.T });
    return { p, H, add, box, nb };
  }
  // existing panels of another installer
  const theirs = (p, on, cx, cy, rows, cols) => p.tables.push({ id: PL.newId(p, 't'), ours: false, on, cx, cy, az: 0, rows, cols, portrait: true, skip: [], front: 600, back: 1400, kind: 'raised' });

  const BUILD = {
    /* ---------- Basic: an open roof, the whole workflow ---------- */
    // 100 sq yd (20 x 40 ft). G+1 between two houses of its own height. The mumty and its tank at the rear.
    b1(S) {
      const { p, H, box, add, nb } = base(S, { name: 'Independent house, 3 kW', area: 'Shastripuram, Agra', l: 6100, w: 12200, roads: [0] });
      H.par = { h: 900, t: 150 };
      const m = box('mumty', 0, 2400, 9200, 12200, 2400);
      add('tank', [1200, 10700], { on: m.id });
      nb(-6250, -150, -150, 12350, 2, true); nb(6250, 12350, -150, 12350, 2, true); nb(-150, 6250, 12500, 24500, 2);
      p.solar.target = { kw: 3 };
      return p;
    },
    // 55 sq yd (13 x 40 ft): a row house in an old mohalla, wall to wall on both sides. The roof is 3.96 m wide.
    b2(S) {
      const { p, H, box, add, nb } = base(S, { name: 'Row house, 2 kW', area: 'Tajganj, Agra', l: 3960, w: 12200, roads: [0], wall: 'yellow' });
      H.par = { h: 900, t: 115 };
      const m = box('mumty', 0, 2100, 9500, 12200, 2400);
      add('tank', [1050, 10850], { on: m.id });
      nb(-4110, -150, -150, 12350, 2, true); nb(4110, 8070, -150, 12350, 2, true); nb(-4110, 8070, 12500, 22500, 2);
      p.solar.target = { kw: 2 };
      return p;
    },
    // 200 sq yd (30 x 60 ft) on a corner: roads at the front and on the west. The house is turned 25 degrees west of
    // south. Ashoka trees along the far side of the side road.
    b3(S) {
      const { p, H, box, add, nb } = base(S, { name: 'Corner house, 5 kW', area: 'Kamla Nagar, Agra', l: 9100, w: 14000, faces: 205, roads: [0, 3], wall: 'white' });
      H.par = { h: 1000, t: 150 };
      const m = box('mumty', 6100, 9100, 10400, 14000, 2500);
      add('tank', [6900, 12200], { on: m.id }); add('tank', [8300, 12200], { on: m.id });
      nb(9250, 18350, -150, 14150, 2, true); nb(-150, 9250, 14300, 26300, 2);
      for (const y of [1500, 6500, 11500]) { const t = add('tree', [-8600, y], { d: 1900, h: 9000 }); t.form = 'tall'; t.trunk = 800; }
      p.solar.target = { kw: 5 };
      return p;
    },

    /* ---------- Intermediate: constraints on the roof and beside it ---------- */
    // 150 sq yd (27 x 50 ft). What an executive finds on most roofs: a second tank on a stand, a solar water heater,
    // two AC outdoor units, a dish, a shaft with its kerb, pots along the front.
    i1(S) {
      const { p, H, box, add, nb } = base(S, { name: 'Obstructed roof, 4 kW', area: 'Dayal Bagh, Agra', l: 8200, w: 13700, roads: [0], wall: 'peach', counted: true });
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
    // stand on columns extended by 900 so that the family walks under them.
    i2(S) {
      const { p, H, box, add, nb } = base(S, { name: 'Roof in daily use, 5 kW', area: 'Sikandra, Agra', l: 8200, w: 13700, floors: 3, roads: [0] });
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
      const { p, H, box, add, nb } = base(S, { name: 'Taller neighbour, 3 kW', area: 'Balkeshwar, Agra', l: 6100, w: 12200, roads: [0], wall: 'grey' });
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
      const { p, H, box, add, nb } = base(S, { name: 'Seasonal shade, 6 kW', area: 'Khandari, Agra', l: 9000, w: 14000, floors: 3, roads: [0], wall: 'white' });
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
      const { p, H, box, add, nb } = base(S, { name: 'Extension of an existing system, 3 + 2 kW', area: 'Avas Vikas, Agra', l: 8200, w: 13700, roads: [0], wall: 'yellow' });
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
      const { p, H, box, add, nb } = base(S, { name: 'Two roof levels, 10 kW', area: 'Jaipur House, Agra', l: 12000, w: 16000, roads: [0] });
      H.par = { h: 900, t: 150 };
      const up = box('part', 0, 12000, 10000, 16000, null);
      up.floors = 1; delete up.h; up.par = { h: 900, t: 150 };
      const m = box('mumty', 0, 2800, 13200, 16000, 2400, up.id);
      add('tank', [900, 14600], { on: m.id }); add('tank', [2000, 14600], { on: m.id });
      const n = nb(12150, 21150, -150, 16150, 3, true);
      theirs(p, n.id, 16500, 6000, 2, 4);
      const tr = add('tree', [-5200, 5500], { d: 5000, h: 8000 }); tr.form = 'round'; tr.trunk = 2200;
      p.solar.target = { kw: 10 };
      return p;
    },
  };

  /* The list as Training shows it. "plot" and "site" are what the executive notes down; "shows" is what the app does
     on this plan; "tasks" are the exercises of its brief: [key, text], the key naming the screen the exercise opens
     (training.js of the screens knows them). No number of a result stands here. */
  const LEVELS = [['basic', 'Basic'], ['intermediate', 'Intermediate'], ['advanced', 'Advanced']];
  const PLANS = [
    { level: 'basic', id: 'b1', title: 'Independent house', size: '3 kW', plot: '100 sq yd · G+1', site: 'Open roof, staircase headroom with tank at the rear',
      shows: ['Complete workflow', 'Auto layout', 'Design PDF'], tasks: [['compare', 'Size comparison: 2, 3 and 4 kW'], ['pdf', 'Design PDF: review every page']] },
    { level: 'basic', id: 'b2', title: 'Row house', size: '2 kW', plot: '55 sq yd · G+1', site: 'Narrow roof, neighbours adjoining on both sides',
      shows: ['Table sizes that fit', 'Maximum capacity'], tasks: [['fits', 'Table sizes that fit: the 6-panel table'], ['compare', 'Maximum capacity of this roof']] },
    { level: 'basic', id: 'b3', title: 'Corner house', size: '5 kW', plot: '200 sq yd · G+1', site: 'House facing 205°, two tanks, trees along the side road',
      shows: ['Orientation', 'Layout options'], tasks: [['orientation', 'Orientation: true south'], ['options', 'Layout options: compare the alternatives']] },
    { level: 'intermediate', id: 'i1', title: 'Obstructed roof', size: '4 kW', plot: '150 sq yd · G+1', site: 'Two tanks, solar water heater, AC units, dish antenna, duct opening',
      shows: ['Obstructions and clearances', 'Shading by obstruction', 'Measurements required'], tasks: [['heater', 'Delete the solar water heater: panels gained'], ['tomeasure', 'Measurements required and standard values used']] },
    { level: 'intermediate', id: 'i2', title: 'Roof in daily use', size: '5 kW', plot: '150 sq yd · G+2', site: 'Keep-out area on the front third, structure 9 × 11 ft: column extension +900 mm',
      shows: ['Keep-out area', 'Column extension', 'Parts list'], tasks: [['structure', 'Column extension: none (6 × 8 ft) and +900 mm (9 × 11 ft)'], ['parts', 'Parts list of the table']] },
    { level: 'intermediate', id: 'i3', title: 'Taller neighbour', size: '3 kW', plot: '100 sq yd · G+1', site: 'G+3 neighbour adjoining on the right, east',
      shows: ['Shadow analysis', 'Irradiance map', 'Neighbours one floor higher'], tasks: [['map', 'Irradiance map'], ['scenario', 'Neighbours one floor higher']] },
    { level: 'advanced', id: 'a1', title: 'Seasonal shade', size: '6 kW', plot: '250 sq yd · G+2', site: 'Mobile tower at 18 m, tree across the road',
      shows: ['Annual shade analysis', 'Shading by obstruction'], tasks: [['sun', '21 December and 21 March, 9 to 11 am'], ['structure', 'Column extension: +900 mm (9 × 11 ft)']] },
    { level: 'advanced', id: 'a2', title: 'Extension of an existing system', size: '3 + 2 kW', plot: '150 sq yd · G+1', site: '6 existing panels on the front of the roof',
      shows: ['Existing panels', 'Clearance', 'Existing panels shaded'], tasks: [['sun', 'Existing panels shaded by the new table'], ['table', 'Move the new table 1 m to the rear']] },
    { level: 'advanced', id: 'a3', title: 'Two roof levels', size: '10 kW', plot: '300 sq yd · G+1, part G+2', site: 'Upper floor on the rear half, neighbour with panels',
      shows: ['Tables on two roofs', 'Civil block positions', 'Parts list'], tasks: [['compare', 'Maximum capacity of both roofs'], ['parts', 'Parts list for both roofs']] },
  ];
  const ids = () => PLANS.map((x) => x.id);
  const info = (id) => PLANS.find((x) => x.id === id) || null;

  /* A sample plan is a finished survey: every size, height and place counts as measured (so its design PDF is no
     draft). On the plan Obstructed roof the heights of the neighbours were counted by floors: its exercise is Pending
     measurements. */
  function measured(p) {
    for (const b of p.blocks) {
      const k = PL.KINDS[b.kind] || {}, own = k.group !== 'around';
      b.m = Object.assign(own ? { e0: 1, e1: 1, h: 1, d: 1, pos: 1, par: 1 } : { e0: 1, e1: 1, d: 1, pos: 1 }, b.m || {});
      if (!own && !b.how && !b.floors) b.m.h = 1;
    }
  }
  /* The ids of a plan built here are counted from one, block by block: the engine's own counter runs on through the
     session, and the tables kept in training-data.js name the roof they stand on by its id. */
  function renumber(p) {
    const map = new Map();
    p.blocks.forEach((b, i) => map.set(b.id, 'sb' + (i + 1)));
    for (const b of p.blocks) { b.id = map.get(b.id); if (b.on && map.has(b.on)) b.on = map.get(b.on); }
    p.tables.forEach((t, i) => { t.id = 'sx' + (i + 1); if (map.has(t.on)) t.on = map.get(t.on); });
    return p;
  }
  /* build(id, S): the plan with its tables as the engine laid them out (training-data.js), ready to open. With
     o.bare, without them: tools/training.mjs and the tests lay it out themselves. */
  function build(id, S, o) {
    const f = BUILD[id];
    if (!f) return null;
    const p = renumber(f(S));
    p.id = 'training-' + id;
    measured(p);
    const d = !(o && o.bare) && RP.trainingData && RP.trainingData.plans && RP.trainingData.plans[id];
    if (d && Array.isArray(d.tables)) p.tables = p.tables.concat(JSON.parse(JSON.stringify(d.tables)));
    return p;
  }
  /* what a card and a brief say of a plan's design: from the result of the engine (r, with its shade counted) */
  function facts(p, r) {
    const ours = r.ours || [];
    return {
      panels: r.count, kwp: Math.round(r.kwp * 100) / 100, units: Math.round(r.units / 10) * 10,
      access: r.shade ? Math.round(r.shade.score * 100) : null, dec: r.shade ? r.shade.decPanels : null,
      sizes: ours.map((g) => g.count), roofs: [...new Set(ours.map((g) => (g.surf ? g.surf.id : g.on)))].length,
      fit: ours.every((g) => g.fit && g.fit.ok),
    };
  }

  RP.training = { LEVELS, PLANS, ids, info, build, facts };
  if (typeof module !== 'undefined' && module.exports) module.exports = RP.training;
})(typeof globalThis !== 'undefined' ? globalThis : this);

/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved.
   Developed by Shravan Chaudhary for ST Green Energy, Agra. Proprietary software:
   not for copying or redistribution without his written permission. */
/* The plan: a site made of blocks. A block is an outline and a height, standing on the ground or
   on another block (a mumty on the roof, a tank on the mumty, a room on the neighbour's roof).
   Everything is in whole millimetres. Plan frame: x along the front wall of our house, y to the
   back, z up. site.faces is the compass bearing the front of our house faces. */
(function (root) {
  const RP = root.RP || (root.RP = {});
  const G = RP.geo, K = RP.kit;

  const SETTINGS = {
    version: 18,           // 18 (7.0.0): the notes of the structure types without names; 17 (7.0.0): the company's settings come from Arka (company.js); 6: the prefabricated kit is the structure of a new plan; 7: the empty place in the front row; 8: the points of 5.5; 9: 1,310 units per kW (6.3.2); 10: the 4 kW set in the ZAM kit (6.6.2); 11: structure types (6.13.0); 12: the civil block 240 × 200 × 130 (6.13.0); 13: the civil block 250 × 250 × 140 (6.14.1); 14: the 4-panel table offered in both of his types, where each number comes from (6.14.2); 15: the four sets offered in both, joined into tables of up to 20 panels (6.16.0); 16: the availability of the site-cut sizes and of the column extension (6.18.0)
    executive: '',
    floorH: 3200,          // one floor, mm (10' 6")
    parapetH: 900, parapetT: 150,
    wallGap: 300,          // panels from the inside face of the wall (parapet)
    itemGap: 300,          // low panels from things on the roof
    clearance: 150,        // raised panels above a thing under them, and above a wall they pass over
    steelClear: 50,        // steel of a table from a thing beside it
    walkway: 600,          // read by nothing since the blocks (5.0); it stays because the mark of every design that was sent counts it (engine/link.js, RULES)
    emptyAt: 'front',      // places left empty on a set: 'front' or 'back' (middle of that row) or 'end'
    roomClear: 300,        // a raised structure above a room it passes over
    feet: 'cards',         // feet beside mm: 'cards' (on the cards too) or 'pad' (on the pad only)
    eyeH: 1520,
    city: '', awake: true, contrast: false,   // 7.0.0, Phone settings: the city of a new plan without a lead ('': the company's place), the screen kept on, high contrast
    // 6.3.2: units per kW a year, Uttar Pradesh's average as SolarSquare publishes it (Bharat, 8 Dec: "keep
    // solar square one for up"), spread over the months by their month table (report.js, GEN_SHARE)
    unitsPerKwp: 1310,
    panel: { id: 'waaree-144', watt: 580, L: 2278, W: 1134, T: 35, gap: 20 },
    panels: JSON.parse(JSON.stringify(K.PANELS)),   // the panels we fit; more can be added in Settings
    // prefab: the kit below, its tables fixed. raised and low: a structure cut on site, by its edge heights
    // 6.4: extra, both columns that much longer than the kit's (0: the kit's own), copied into a new plan;
    // 6.4.1: shorter below zero, down to 600 (the column height adjustment, RP.kit.ADJUST)
    // 6.13.0 (Bharat, 10 Dec, 22:40: "by default keep the height of civil 130mm ... and the width to 200 and 240"):
    // the civil block of new plans 240 along the table, 200 front to back, 130 high (was 300 × 300 × 300)
    structure: { kind: 'prefab', set: 'hdg', civil: { l: 250, w: 250, h: 140 }, extra: 0, front: 1829, back: 2438, rows: 2, portrait: true, steel: 'gi' },
    // 6.13.0: the structure types (App settings, Structures) and the one new plans take; a plan keeps a copy of
    // its type as its kit (RP.types.toKit)
    types: JSON.parse(JSON.stringify(RP.types.DEFAULTS)),
    typeId: 'ask-150-hdg',
    // 6.18.0 (the eleventh paper, section 2): what is offered in a plan. Each structure type carries its own (stock);
    // the five site-cut sizes here, all Not offered ("we only have 6x8 height for now in our inventory"); a column
    // extension (longer columns than the kit's) is To order. 'stock' In stock, 'order' To order, 'none' Not offered
    siteCut: { '4x6': 'none', '6x8': 'none', '6x10': 'none', '8x10': 'none', '1x3': 'none' },
    colExt: 'order',
    facing: 'walls',
    checkFrom: 9, checkTo: 15,
    location: { name: 'Agra', lat: 27.18, lon: 78.01, tz: 5.5 },
    quality: 'auto',
    guideMode: false,      // 6.15.1: the Next line and the six steps in the top bar, for a new executive (App settings, Device)
    designPage: '',        // 6.15.1: the host of the customer's design page (App settings, Documents, Design link); its links from 6.20.0
    designPageFrom: '',    // 6.20.0: 'team': it came from Arka, or is kept there; 'wait': typed here for the team, not in Arka yet; '': this phone only
    approval: 'last',      // the Notes and approval page: 'last' page of the PDF, 'separate' PDF, or 'none'
    pdfGen: true,          // 6.3.2: page 10 shows the units month by month (App settings, Design PDF)
    tolerance: 300,        // 6.3.2: the tolerance of the site measurements printed on page 5, mm; 0: not printed
    videoPath: true,       // 6.16.0: the sun's path over the roof while the day plays in the video
    videoTrack: null,      // 6.19.2: the music under the video: 'light', 'soft', 'bnb' or 'none'; null: First Light (before 6.19.2: videoMusic)
    lockHouse: true,       // 6.5: a finger on our house moves the view, not the house (App settings, Buildings)
    pdfYear: true,         // 6.6: the annual shade analysis on the shade page, then a Generation page (App settings, Design PDF)
    elecNew: false,        // 6.9: new plans start with the Electrical layout on (App settings, Electrical layout)
    cableRule: { slack: 10, ends: 1 },   // 6.9: the cable to order: the route + slack % + ends m at each end, each run
    tankGap: 20,           // 6.11: a civil block keeps this far from a tank or its pipe (Bharat, 10 Dec: "15-20mm"); nearer, a warning
  };
  const panelSize = (watt) => (watt < 595 ? [2278, 1134] : watt < 640 ? [2382, 1134] : [2384, 1303]);

  /* The ready blocks. shape: prism (straight sides), round, sheet (a roof on posts), tree, zone
     (flat, no height), hole (an opening in the roof). room: legs may stand on it and a raised
     structure passes over it. item: a thing panels clear or step round. */
  const KINDS = {
    house: { label: 'House', group: 'house', shape: 'prism', l: 9000, w: 12000, floors: 1, solar: true, room: true, own: true, icon: 'house' },
    floor: { label: 'Floor', group: 'house', shape: 'prism', l: 9000, w: 12000, floors: 1, solar: true, room: true, icon: 'floors' },
    part: { label: 'Upper floor', group: 'house', shape: 'prism', l: 4500, w: 4000, floors: 1, solar: true, room: true, icon: 'floors' },
    room: { label: 'Room', group: 'house', shape: 'prism', l: 3000, w: 3000, h: 2700, room: true, icon: 'cube' },
    mumty: { label: 'Staircase headroom', group: 'house', shape: 'prism', l: 3000, w: 2500, h: 2400, room: true, icon: 'stairs' },
    wall: { label: 'Wall', group: 'house', shape: 'prism', l: 3000, w: 230, h: 900, item: true, icon: 'wall' },
    // 7.0.0: a part of the house under a roof of its own that slopes, beside a flat one or on it (clay tile in Kolkata and Nagpur, metal sheet elsewhere): walls to the eaves, then
    // the roof (b.roof, b.pitch). h: the walls
    slope: { label: 'Sloping roof', group: 'house', shape: 'prism', l: 4000, w: 3500, h: 2700, room: true, roof: 'tile', icon: 'house' },
    // 6.3: a chajja and a balcony hang on the outside of a wall (wall: true): added on a wall, moved along
    // the walls, their height counted from the foot of the building (b.att on the block)
    chajja: { label: 'Sunshade', group: 'house', shape: 'prism', l: 2500, w: 600, h: 100, lift: 2100, item: true, icon: 'width', wall: true },
    balcony: { label: 'Balcony', group: 'house', shape: 'prism', l: 3000, w: 1200, h: 150, item: true, icon: 'width', wall: true, rail: 1000 },
    // 6.7: a gate on the outside of a wall, standing on the ground (Bharat, 9 Dec: "double gate setup or likr single
    // door gate setup only for now"): a double gate 3,000 wide (10 ft), a single door gate 1,000 wide, both 2,100
    // high (7 ft), mild steel. Drawing only: it takes no space and throws no shade on the roof.
    gate: { label: 'Gate', group: 'house', shape: 'prism', l: 3000, w: 50, h: 2100, icon: 'gate', wall: true, leaves: 2 },
    tank: { label: 'Water tank', group: 'roof', shape: 'round', d: 1100, h: 1250, litres: 1000, item: true, icon: 'tank' },
    stand: { label: 'Tank on stand', group: 'roof', shape: 'round', d: 1100, h: 1250, lift: 1200, litres: 1000, item: true, icon: 'tank' },
    ac: { label: 'AC unit', group: 'roof', shape: 'prism', l: 850, w: 330, h: 650, item: true, icon: 'ac' },
    heater: { label: 'Solar water heater', group: 'roof', shape: 'prism', l: 2000, w: 1400, h: 1500, item: true, icon: 'heater' },
    dish: { label: 'Dish antenna', group: 'roof', shape: 'round', d: 700, h: 1300, item: true, icon: 'target' },
    shed: { label: 'Metal sheet roof', group: 'roof', shape: 'sheet', l: 4000, w: 3000, h: 2400, item: true, icon: 'shed' },
    tattar: { label: 'Bamboo shade', group: 'roof', shape: 'sheet', l: 3000, w: 2500, h: 2100, item: true, icon: 'shed' },
    pots: { label: 'Plant pots', short: 'Pots', group: 'roof', shape: 'prism', l: 1600, w: 400, h: 700, item: true, icon: 'pot' },
    // the duct (tattar): an opening in the roof, covered and flush with it; legs may stand on the cover
    duct: { label: 'Duct opening', group: 'roof', shape: 'hole', l: 900, w: 900, kerb: 0, cover: 'tattar', item: true, icon: 'plan' },
    free: { label: 'Keep-out area', group: 'roof', shape: 'zone', l: 2000, w: 2000, icon: 'keepout' },
    box: { label: 'Other object', group: 'roof', shape: 'prism', l: 1000, w: 1000, h: 1000, item: true, icon: 'cube' },
    // 6.18.2 (the eleventh paper, section 6; Bharat, 23 Dec: "go through the list of objects ... what could be there
    // commonly on indian roofs that could be important and can come in use"): what the survey lists for Indian roofs
    // name and the app lacked. A vent pipe or a chimney and an antenna mast: thin, but a thin shadow line on a panel
    // costs a third of it. A pipe run on its blocks and a rainwater outlet: no shade, but no civil block stands there
    // (keep: the room a civil block leaves round it). A column stub left for a future floor. A desert cooler.
    cooler: { label: 'Desert cooler', short: 'Cooler', group: 'roof', shape: 'prism', l: 900, w: 900, h: 1000, item: true, icon: 'ac' },
    vent: { label: 'Vent pipe', short: 'Vent', group: 'roof', shape: 'round', d: 110, h: 1500, item: true, icon: 'height' },
    mast: { label: 'Antenna mast', short: 'Mast', group: 'roof', shape: 'round', d: 50, h: 3000, item: true, icon: 'tower' },
    piperun: { label: 'Pipeline', short: 'Pipe', group: 'roof', shape: 'prism', l: 3000, w: 150, h: 150, item: true, icon: 'width' },
    outlet: { label: 'Rainwater outlet', short: 'Outlet', group: 'roof', shape: 'round', d: 150, h: 20, item: true, keep: 300, icon: 'target' },
    stub: { label: 'Future column', short: 'Column', group: 'roof', shape: 'prism', l: 300, w: 300, h: 900, item: true, icon: 'cube' },
    // a walkway: a keep-out area as a strip (to the tank, round the plant)
    walk: { label: 'Walkway', group: 'roof', shape: 'zone', l: 4000, w: 600, icon: 'keepout' },
    // 7.0.0: the parts of a roof the family uses, by their name (the brief, C). A person walks and sits there: no civil block stands in it; a table may pass above
    // whose glass is `pass` over the roof at its low edge: 1,600, so that every table of the 6 x 8 ft structure may (1,687 there) and none of a low one (an assumption)
    dry: { label: 'Drying area', group: 'roof', shape: 'zone', l: 3000, w: 2000, pass: 1600, icon: 'keepout' },
    sit: { label: 'Sitting area', group: 'roof', shape: 'zone', l: 2500, w: 2500, pass: 1600, icon: 'keepout' },
    pray: { label: 'Prayer area', group: 'roof', shape: 'zone', l: 1200, w: 1200, pass: 1600, icon: 'keepout' },
    // 7.0.0 (the second improvement round: a roof in Agra whose front 6 m are old stone slab could not be entered, and the columns were put on the stone): a part of a concrete roof that is of stone or
    // brick slab, along one of its walls. No civil block stands on it; the panels may reach over it. slab: its roof type (ROOFS)
    slabstone: { label: 'Stone slab area', group: 'roof', shape: 'zone', l: 4000, w: 3000, slab: 'stone', icon: 'keepout' },
    slabbrick: { label: 'Brick slab area', group: 'roof', shape: 'zone', l: 4000, w: 3000, slab: 'brick', icon: 'keepout' },
    neighbour: { label: 'Neighbour', group: 'around', shape: 'prism', l: 9000, w: 12000, floors: 2, room: true, own: false, icon: 'house' },
    tree: { label: 'Tree', group: 'around', shape: 'tree', d: 4000, h: 7000, trunk: 2500, own: false, item: true, icon: 'tree' },
    // a mobile tower: a lattice on four legs, or a single pole, with antennas at its top
    tower: { label: 'Mobile tower', group: 'around', shape: 'tower', d: 3000, top: 900, h: 30000, own: false, item: true, icon: 'tower' },
    ohtank: { label: 'Water tower', group: 'around', shape: 'round', d: 5000, h: 3500, lift: 12000, own: false, item: true, icon: 'tank' },
    pole: { label: 'Pole', group: 'around', shape: 'round', d: 250, h: 9000, own: false, item: true, icon: 'height' },
    // a hoarding: the board (l long, h high) up on steel legs; lift is the height of the legs, to the board
    hoarding: { label: 'Hoarding', group: 'around', shape: 'prism', l: 6000, w: 200, h: 3000, lift: 3000, own: false, item: true, icon: 'image', legs: true },
    // 6.18.2: an overhead power line beside or over the site: its conductors as one run, by its length, its height
    // above the ground (lift) and its voltage (b.kv). A matter of safety before shade: nothing is built under it or
    // into its clearance (LINES, lineOf). It throws no shade that counts and takes no room on a roof.
    powerline: { label: 'Overhead power line', group: 'around', shape: 'prism', l: 12000, w: 1000, h: 100, lift: 6000, own: false, item: true, icon: 'bolt' },
  };
  /* 6.18.2: an overhead line and a building: the Central Electricity Authority (Measures relating to Safety and
     Electric Supply) Regulations, 2023 (read on 23 Dec 2026: open point 501). Regulation 62 (lines and service lines
     not exceeding 650 V) and regulation 63 (exceeding 650 V), each in its sub-regulation (1): no building is built
     under an existing overhead line; "building" includes any structure, permanent or temporary. Where a line passes
     beside a building, the horizontal clearance from the nearest point, at the conductors' greatest swing in the
     wind (h): 1.2 m up to 11 kV, 2.0 m up to 33 kV, and 0.3 m more for every further 33 kV or part of it. Where a
     line passes above an existing building, the vertical clearance from its highest point, at the greatest sag (v):
     2.5 m up to 650 V, 3.7 m up to 33 kV, and 0.3 m more for every further 33 kV or part of it. A new structure is
     never under a line, so the check of a table (solar.js, lineCheck) uses h alone; v is kept as the regulation
     gives it. v, h: mm. */
  /* 6.18.2: an entry of the Add sheet that is a kind with a name and a usual size of its own (Claude's sizes: open
     point 505) */
  const PRESETS = {
    liftroom: { kind: 'room', label: 'Lift room', l: 2400, w: 2400, h: 2700 },
    mtank: { kind: 'box', label: 'Concrete tank', l: 1800, w: 1200, h: 1200 },
  };
  /* 7.0.0 (Bharat, 27 Dec 2026: "Sloping tile, sheet and stone roofs: draw them correctly and count their shade, but don't place our panels on them for now. Say so
     early in one clear line. The app never gives a wrong design silently"): what the roof of a block is made of (b.roof; none: a concrete slab, as every plan before).
     Panels stand on concrete only. A metal sheet and a clay tile roof slope (pitchOf). slope: the usual fall in degrees, eave: how far the sheet or the tiles run past the
     wall, mm: assumptions, both can be typed. A brick slab (burnt brick on steel joists, or bricks with steel between them) takes none until Bharat says whether his structure goes on it: panels: true here is all it needs then */
  const ROOFS = {
    concrete: { label: 'Concrete slab', name: 'Concrete slab roof', panels: true },
    brick: { label: 'Brick slab', name: 'Brick slab roof', panels: false },
    stone: { label: 'Stone slab', name: 'Stone slab roof', panels: false },
    sheet: { label: 'Metal sheet', name: 'Metal sheet roof', panels: false, pitched: true, slope: 10, eave: 300 },
    tile: { label: 'Clay tile', name: 'Clay tile roof', panels: false, pitched: true, slope: 26, eave: 450 },
  };
  const ROOF_KEYS = ['concrete', 'brick', 'stone', 'sheet', 'tile'];
  const roofOf = (b) => (b && ROOFS[b.roof] ? b.roof : 'concrete');
  /* the one line of a roof that takes no panels of ours, '' for concrete */
  const roofLine = (key) => (ROOFS[key] && !ROOFS[key].panels ? ROOFS[key].name + ': no structure available, no panels placed.' : '');
  /* the roofs of a building of ours that take panels: concrete, and not switched off on its card */
  const takesPanels = (w) => !!w && w.shape === 'prism' && !!(w.b.solar != null ? w.b.solar : w.k.solar) && ROOFS[roofOf(w.b)].panels && !planned(w);
  /* 7.0.0 (the fourth improvement round: "nothing on that roof, a floor will be built there next year", and nowhere to say it; the page said 93% solar access, and 83% are left once it stands): an upper floor of ours
     with one more floor planned on it (b.next). Its roof takes no panels, the automatic layout is worked out as if that floor stood (withPlanned), and what it will cost is told beside today's numbers (RP.report.plannedOf) */
  const planned = (w) => !!(w && w.own && w.kind === 'part' && w.b.next);
  function withPlanned(plan, S) {
    if (!plan.blocks.some((b) => b.kind === 'part' && b.next && b.own !== false)) return null;
    const q = clone(plan), fh = (b) => b.floorH || plan.floorH || S.floorH;
    for (const b of q.blocks) if (b.kind === 'part' && b.next && b.own !== false) { if (b.floors) b.floors++; else b.h = (b.h || 0) + fh(b); }
    return q;
  }
  const more33 = (kv) => (kv > 33 ? Math.ceil((kv - 33) / 33) * 300 : 0);
  const LINES = {
    lt: { label: 'Up to 650 V', short: 'low voltage', kv: 0.65, v: 2500, h: 1200, reg: 62 },
    11: { label: '11 kV', short: '11 kV', kv: 11, v: 3700, h: 1200, reg: 63 },
    33: { label: '33 kV', short: '33 kV', kv: 33, v: 3700, h: 2000, reg: 63 },
    66: { label: '66 kV', short: '66 kV', kv: 66, v: 3700 + more33(66), h: 2000 + more33(66), reg: 63 },
    132: { label: '132 kV', short: '132 kV', kv: 132, v: 3700 + more33(132), h: 2000 + more33(132), reg: 63 },
  };
  const LINE_KEYS = ['lt', '11', '33', '66', '132'];   // in the order they are offered
  /* a power line block: { key, label, v, h, reg, known } of its voltage (the low voltage line where none is set; known, 7.0.0: somebody has selected it) */
  const lineOf = (b) => { const key = b && LINES[b.kv] ? String(b.kv) : 'lt'; return Object.assign({ key, known: key !== 'lt' || !!(b && b.m && b.m.kv) }, LINES[key]); };
  const LITRES = { 500: [820, 1050], 1000: [1100, 1250], 1500: [1250, 1450], 2000: [1400, 1550] };

  /* Trees. The crown runs from the top of the trunk to the top of the tree. r(t): its half width at t
     (0 the bottom of the crown, 1 its top) as a share of half the crown's width. trunk and d: the
     trunk and the crown of a fresh tree of that form, as shares of its height.
     Leaves: how much of the straight sunlight the crown stops. Measured under trees in full leaf:
     65 to 95%; under bare or thin crowns: 30 to 50%. */
  const TREES = {
    round: { short: 'Round', label: 'Round crown', r: (t) => Math.sqrt(Math.max(0, 1 - (2 * t - 1) ** 2)), trunk: 0.35, d: 0.55 },
    tall: { short: 'Tall', label: 'Tall and narrow (Ashoka)', r: (t) => Math.min(1, 0.55 + 6 * t) * Math.min(1, 1.9 * (1 - t)) ** 0.7, trunk: 0.06, d: 0.22 },
    wide: { short: 'Wide', label: 'Wide and spreading (Neem, Banyan)', r: (t) => Math.min(1, 0.5 + 5 * t) * Math.sqrt(Math.max(0, 1 - t * t)), trunk: 0.4, d: 1 },
    palm: { short: 'Palm', label: 'Palm', h: 12000, r: (t) => Math.sqrt(Math.max(0, 1 - (2 * t - 1) ** 2)), trunk: 0.82, d: 0.35 },
  };
  const LEAVES = { dense: { label: 'Dense leaves', op: 0.85 }, thin: { label: 'Thin or few leaves', op: 0.45 } };
  /* a tree block of height h: { form, trunk, crownH, R (half the crown), op, slices: [{ z0, z1, r }] } above its foot */
  function treeOf(b, h) {
    const F = TREES[b.form] || TREES.round, L = LEAVES[b.leaves] || LEAVES.dense;
    const trunk = Math.max(0, Math.min(b.trunk == null ? 2500 : b.trunk, h * 0.92)), crownH = h - trunk, R = (b.d || 4000) / 2, n = 6, slices = [];
    for (let i = 0; i < n; i++) slices.push({ z0: trunk + (crownH * i) / n, z1: trunk + (crownH * (i + 1)) / n, r: Math.max(40, R * F.r((i + 0.5) / n)) });
    return { form: TREES[b.form] ? b.form : 'round', F, trunk, crownH, R, op: L.op, trunkR: Math.max(60, Math.min(450, R * 0.08)), slices };
  }
  /* Towers. A lattice lets most of the sun through: its shadow is a thin net, taken as a quarter of the
     light (an assumption, not a measurement). The antennas at the top are taken as 60%. A single pole
     is solid. { form, base, top (widths), head (height of the antenna part), parts: [{ z0, z1, w, op }] } */
  const TOWERS = { lattice: { label: 'Lattice on four legs', op: 0.25 }, mono: { label: 'Single pole', op: 1 } };
  function towerOf(b, h) {
    const form = TOWERS[b.form] ? b.form : 'lattice', base = b.d || 3000, top = Math.min(base, b.top || (form === 'mono' ? Math.max(250, base * 0.4) : 900));
    const head = Math.min(h * 0.2, 4500), n = 4, parts = [{ z0: h - head, z1: h, w: top + 1400, op: 0.6 }];
    for (let i = 0; i < n; i++) { const a = i / n, c = (i + 1) / n, w = base + (top - base) * a; parts.push({ z0: h * a, z1: Math.min(h * c, h - head * 0.5), w, op: TOWERS[form].op }); }
    return { form, base, top, head, parts };
  }
  const kindOf = (b) => KINDS[b.kind] || KINDS.room;

  let seq = 0;
  const newId = (plan, p) => {
    const used = new Set([...(plan.blocks || []).map((b) => b.id), ...(plan.tables || []).map((t) => t.id)]);
    let id;
    do { seq++; id = p + seq; } while (used.has(id));
    return id;
  };
  const clone = (x) => JSON.parse(JSON.stringify(x));
  const mergeDeep = (a, b) => {
    const out = clone(a);
    for (const k of Object.keys(b || {})) out[k] = b[k] && typeof b[k] === 'object' && !Array.isArray(b[k]) && a[k] && typeof a[k] === 'object' ? mergeDeep(a[k], b[k]) : b[k];
    return out;
  };

  /* ---------- making blocks ---------- */
  /* kind at [x, y] (its middle), turned by a (radians), on the block `on` (or the ground) */
  function makeBlock(plan, kind, at, opts) {
    const k = KINDS[kind] || KINDS.room, o = opts || {};
    const b = { id: newId(plan, 'b'), kind, on: o.on || null, lift: o.lift != null ? o.lift : k.lift || 0, m: {} };
    if (k.shape === 'round' || k.shape === 'tree' || k.shape === 'tower') { b.cx = Math.round(at[0]); b.cy = Math.round(at[1]); b.d = o.d || k.d; }
    else b.pts = G.round(G.rect(at[0], at[1], o.l || k.l, o.w || k.w, o.a || 0));
    if (k.floors) b.floors = o.floors || k.floors;
    if (k.shape !== 'zone' && k.shape !== 'hole') b.h = o.h || k.h || 3000;
    if (k.trunk) b.trunk = k.trunk;
    if (k.top) b.top = k.top;
    if (k.litres) b.litres = k.litres;
    if (k.shape === 'hole') { b.kerb = k.kerb; b.cover = k.cover; }
    if (k.own != null) b.own = k.own;
    if (k.roof) b.roof = k.roof;
    // 6.11: a new tin shed stands on its own posts, sloped 10° down to its front (a shed made before stays flat)
    if (kind === 'shed') { b.form = 'posts'; b.sheet = 'tin'; b.slope = 10; b.low = 0; }
    return b;
  }

  /* 6.11: an outline changed (oldPts to the block's pts now, the same number of walls). What stands on it keeps its
     distances from the two walls it is measured from (as on its card), with all that stands on it; what hangs on a
     wall stays at its place on that wall; a pillar of the lightning arrester and the tables keep theirs too. */
  function followWalls(p, id, oldPts) {
    const B = p.blocks.find((x) => x.id === id);
    if (!B || !B.pts || !oldPts) return 0;
    const A0 = G.ccw(oldPts), A1 = G.ccw(B.pts), n = A0.length;
    if (A1.length !== n) return 0;
    const E0 = A0.map((_, i) => G.edge(A0, i)), E1 = A1.map((_, i) => G.edge(A1, i));
    const inw = (e, c) => -((c[0] - e.a[0]) * e.n[0] + (c[1] - e.a[1]) * e.n[1]);
    // 7.0.0: a side where the roof goes on is a line, not a wall: a thing is measured from it only when there is no wall to measure from
    const co = contOf(B, n);
    const shiftFor = (c) => {
      const cand = [];
      for (let i = 0; i < n; i++) {
        const e = E0[i], s = (c[0] - e.a[0]) * e.d[0] + (c[1] - e.a[1]) * e.d[1], d = inw(e, c), past = co ? 1e6 : 300, line = co && co[i] ? 1 : 0;
        if ((d < -400 && !line) || s < -past || s > e.len + past) continue;
        cand.push({ i, d, line });
      }
      cand.sort((x, y) => x.line - y.line || x.d - y.d);
      const a = cand[0];
      if (!a) return [0, 0];
      const b = cand.find((x) => Math.abs(E0[x.i].n[0] * E0[a.i].d[0] + E0[x.i].n[1] * E0[a.i].d[1]) > 0.5);
      const na = E1[a.i].n, ra = inw(E1[a.i], c) - a.d;
      if (!b) return [na[0] * ra, na[1] * ra];
      const nb = E1[b.i].n, rb = inw(E1[b.i], c) - b.d, det = na[0] * nb[1] - na[1] * nb[0];
      if (Math.abs(det) < 0.2) return [na[0] * ra, na[1] * ra];
      return [(ra * nb[1] - rb * na[1]) / det, (na[0] * rb - nb[0] * ra) / det];
    };
    let moved = 0;
    const tables = p.tables || [];
    for (const c of p.blocks.filter((x) => x.on === id)) {
      if (c.att && c.pts) {
        // a balcony, a chajja, a gate, a shed fixed to the wall: the same place along the same wall
        const wo = wallOf(A0, c.pts);
        if (wo && wo.i < n) {
          // 6.14.1: it keeps its distance from the typed line too (a roof typed inside its parapet has its walls outside it)
          const e0 = G.edge(G.ccw(c.pts), 0), m = [(e0.a[0] + e0.b[0]) / 2, (e0.a[1] + e0.b[1]) / 2];
          const off = (m[0] - E0[wo.i].a[0]) * E0[wo.i].n[0] + (m[1] - E0[wo.i].a[1]) * E0[wo.i].n[1], nn = E1[wo.i].n;
          const q = wallPts(A1, wo.i, Math.min(wo.s, E1[wo.i].len), wo.L, wo.P);
          c.pts = Math.abs(off) > 1 ? G.round(q.map((v) => [v[0] + nn[0] * off, v[1] + nn[1] * off])) : q;
        }
        continue;
      }
      const ctr = c.pts ? G.centroid(G.ccw(c.pts)) : [c.cx, c.cy], t = shiftFor(ctr);
      if (Math.hypot(t[0], t[1]) < 0.5) continue;
      const ids = [c.id].concat(descendants(p, c.id));
      moveBy(p, ids, Math.round(t[0]), Math.round(t[1]));
      moved++;
    }
    for (const tb of tables.filter((x) => x.on === id)) {
      const t = shiftFor([tb.cx, tb.cy]);
      tb.cx = Math.round(tb.cx + t[0]); tb.cy = Math.round(tb.cy + t[1]);
    }
    for (const L of Array.isArray(p.la) ? p.la : []) if (L.on === 'pillar' && L.s === id && L.at) { const t = shiftFor(L.at); L.at = [Math.round(L.at[0] + t[0]), Math.round(L.at[1] + t[1])]; }
    return moved;
  }
  /* 6.11: start over. 'roof': the house stays (its outline, floors, part floors, roof edge, what hangs on its walls);
     everything on its roofs goes, our tables, existing panels on them, the lightning arrester and the parts of the
     Electrical layout. 'site': every block and table goes. The customer, the lead and Project details stay. */
  function clearPlan(p, what) {
    const keep = new Set();
    if (what === 'roof') {
      const H = p.blocks.find((b) => b.kind === 'house' && !b.on) || p.blocks.find((b) => !b.on && b.own !== false && (KINDS[b.kind] || {}).group === 'house');
      if (H) {
        keep.add(H.id);
        const todo = [H.id];
        while (todo.length) { const x = todo.pop(); for (const b of p.blocks) if (b.on === x && !keep.has(b.id) && (b.kind === 'floor' || b.kind === 'part' || b.att)) { keep.add(b.id); todo.push(b.id); } }
        const ours = new Set();
        const all = [H.id];
        while (all.length) { const x = all.pop(); ours.add(x); for (const b of p.blocks) if (b.on === x && !ours.has(b.id)) all.push(b.id); }
        p.blocks = p.blocks.filter((b) => !ours.has(b.id) || keep.has(b.id));
        p.tables = (p.tables || []).filter((t) => !ours.has(t.on));
      }
    } else { p.blocks = []; p.tables = []; if (p.site) delete p.site.sides; }   // 6.17.2: a new site has no roads yet
    delete p.la;
    if (p.elec) { const e = RP.elec && RP.elec.make ? RP.elec.make() : null; if (e) { e.on = p.elec.on; if (p.elec.show != null) e.show = p.elec.show; p.elec = e; } }
    p.solar.mode = 'auto';
    delete p.solar.sets;
    return p;
  }

  /* 6.14: the kinds whose roof is typed inside its parapet. 6.14.1 (Bharat, 16 Dec: "roof mumty my guy measure the roof
     without the parapet then he add the parapet thickness"): a mumty and a room too; a neighbour stays measured outside.
     plan.inside: true once the house, the floors and the part floors were taken in (6.14), 2 once the mumties and the
     rooms were too (6.14.1) */
  const INSIDE1 = { house: true, floor: true, part: true };
  const INSIDE = { house: true, floor: true, part: true, mumty: true, room: true };
  const insideOf = (plan, kind) => !!plan.inside && (!!INSIDE1[kind] || (plan.inside === 2 && !!INSIDE[kind]));
  /* a plan made before 6.14 typed its roofs to the outside of the parapet: their outlines are taken in to the inside
     face once, so nothing moves on the roof or around it (the cards then show the inside sizes) */
  function toInside(p, s) {
    if (p.inside === 2) return;
    const first = !p.inside;
    for (const b of p.blocks || []) {
      if (!INSIDE[b.kind] || (!first && INSIDE1[b.kind]) || !b.pts || !b.par) continue;
      const pts = G.ccw(b.pts), par = parOf(b, pts.length, s);
      if (!par) continue;
      const inn = G.insetEdges(pts, par.edges.map((e) => (e.h > 0 ? e.t : 0)));
      if (!inn) continue;
      // a part of another height was measured from the outside corner: now from the inside one
      if (Array.isArray(b.par.secs)) {
        const off = edgeOffsets(pts, inn);
        b.par.secs = b.par.secs.map((x) => Object.assign({}, x, { at: Math.max(0, Math.round((x.at || 0) - (off[x.i] || 0))) }));
      }
      b.pts = G.round(inn);
    }
    p.inside = 2;
  }
  /* 7.0.0: the company's rules a plan keeps from the day it was made (plan.rules, read by RP.cities.settings): what decides where a table may stand and what is counted. Not among them:
     who the company is, what is offered, how its documents look: those are read as they are today. pin: writes down what the plan has not kept yet; fresh: from the settings as they
     are now (a new plan, or one that takes over the company's values of today) */
  const RULES = ['wallGap', 'itemGap', 'clearance', 'steelClear', 'tankGap', 'emptyAt', 'checkFrom', 'checkTo', 'parapetT'];
  function pin(plan, S, fresh) {
    const now = RP.cities.settings(fresh ? Object.assign({}, plan, { rules: null }) : plan, fresh ? Object.assign({}, S, { before: null }) : S), r = fresh || !plan.rules ? {} : plan.rules;
    for (const k of RULES) if (r[k] === undefined && now[k] !== undefined) r[k] = now[k];
    if (r.unitsPerKwp === undefined && now.unitsPerKwp != null) { r.unitsPerKwp = now.unitsPerKwp; r.city = (plan.site && plan.site.cityId) || ''; }
    plan.rules = r;
    return plan;
  }
  const rulesOf = (S) => { const r = {}; for (const k of RULES) if (S[k] !== undefined) r[k] = S[k]; if (S.unitsPerKwp != null) r.unitsPerKwp = S.unitsPerKwp; return r; };
  function newPlan(S, opts) {
    const s = mergeDeep(SETTINGS, S || {});
    const now = new Date().toISOString(), o = opts || {};
    const plan = {
      v: 5, id: 'plan-' + now.slice(0, 10).replace(/-/g, '') + '-' + Math.random().toString(36).slice(2, 7), created: now, updated: now,
      site: { customer: o.customer || '', mobile: o.mobile || '', address: o.address || '', city: s.location.name, lat: s.location.lat, lon: s.location.lon, faces: o.faces == null ? null : o.faces, executive: s.executive || '', notes: '' },
      blocks: [], tables: [],
      solar: { target: o.target || { kw: 3 }, panel: s.panel.id || null, watt: s.panel.watt, L: s.panel.L, W: s.panel.W, T: s.panel.T, gap: s.panel.gap, structure: clone(s.structure), kit: RP.types.kitFor(s), facing: s.facing, mode: 'auto', wallGap: null },
      picture: null, view: { day: '12-21', time: 10 }, verify: { done: false },
      // 6.14: its roofs are typed inside the parapet
      inside: 2,
      // 6.15.1: made with the quiet guide (a parapet typed is marked, so one not typed is counted as not measured)
      // 7.0.0, 2: what stands on a neighbour is counted among the measurements too
      q: 2,
      // 6.3.2: the floor height of this plan's buildings (ours and the neighbours); a building may have its own
      floorH: s.floorH,
    };
    // 7.0.0: the plan's city (RP.cities), when it is known
    if (o.city && RP.cities) RP.cities.put(plan, o.city);
    // 6.13.0: the kit of a structure type has the one set of its type
    plan.solar.structure.set = plan.solar.kit.type.coat;
    const l = o.l || 9000, w = o.w || 12000;
    const house = makeBlock(plan, 'house', [l / 2, w / 2], { l, w, floors: o.floors || 2 });
    house.pts = [[0, 0], [l, 0], [l, w], [0, w]];
    if (o.measured) house.m = { e0: 1, e1: 1, e2: 1, e3: 1 };
    plan.blocks.push(house);
    return plan;
  }

  /* A site like the one in Bharat's video: our G+1 house with a mumty, a tank and a duct, tall
     neighbours with parapets, a mumty and tank on one, panels already on another, a tree. */
  function samplePlan(S) {
    const plan = newPlan(S, { customer: 'Divesh Gupta', mobile: '98765 43210', address: 'Kamla Nagar, Agra', faces: 180, l: 8000, w: 12000, floors: 2, measured: true });
    const house = plan.blocks[0];
    house.par = { h: 900, t: 150 };
    const add = (kind, at, o) => { const b = makeBlock(plan, kind, at, o); plan.blocks.push(b); return b; };
    const mumty = add('mumty', [1650, 10400], { on: house.id, l: 3000, w: 2900 });
    mumty.m = { e0: 1, e1: 1, h: 1 };
    add('tank', [2300, 10600], { on: mumty.id });
    const duct = add('duct', [6800, 9600], { on: house.id, l: 1200, w: 1200 });
    duct.m = { e0: 1, e1: 1 };
    add('ac', [7300, 1100], { on: house.id });
    const n1 = add('neighbour', [-4500, 6000], { l: 9000, w: 12000, floors: 4 });
    n1.pts = [[-9000, 0], [0, 0], [0, 12000], [-9000, 12000]]; n1.par = { h: 900, t: 150 }; n1.how = 'floors';
    const m1 = add('mumty', [-6500, 9800], { on: n1.id, l: 3000, w: 2600 });
    add('tank', [-6000, 9700], { on: m1.id });
    const n2 = add('neighbour', [12000, 6000], { l: 8000, w: 12000, floors: 3 });
    n2.pts = [[8000, 1000], [16000, 1000], [16000, 13000], [8000, 13000]]; n2.par = { h: 900, t: 150 }; n2.how = 'floors';
    const n3 = add('neighbour', [4000, 17500], { l: 12000, w: 11000, floors: 2 });
    n3.pts = [[-2000, 12000], [8000, 12000], [8000, 23000], [-2000, 23000]]; n3.par = { h: 900, t: 115 }; n3.how = 'floors';
    add('tree', [12500, -4500], { d: 5000, h: 8000 });
    plan.tables.push({ id: newId(plan, 't'), ours: false, on: n2.id, cx: 12000, cy: 6000, az: 0, rows: 2, cols: 4, portrait: true, skip: [], front: 900, back: 1500, kind: 'raised' });
    // 6.14: the sample is laid out to the outside of the walls (the neighbours share them): its roof is taken in to
    // the inside face of the parapet, so nothing moves
    delete plan.inside;
    toInside(plan, mergeDeep(SETTINGS, S || {}));
    return plan;
  }

  /* 7.0.0 (Bharat, 27 Dec 2026: "Names the app gave in old plans change to the new word. Names typed by a person stay"): what the app called a thing in its older versions, and what it calls it
     now. nameNow('Mumty 3') is 'Staircase headroom 3'; a name that is not made as the app made them is a person's and stays as it is. Most names are not kept in a plan, they are made anew
     with it (world); kept are those of a kind with a name of its own (PRESETS) and, in a design that was sent, those of what shades (link.js) */
  const GAVE = {
    Mumty: 'Staircase headroom', 'Part floor': 'Upper floor', Chajja: 'Sunshade', Tank: 'Water tank', 'Tank on a stand': 'Tank on stand', AC: 'AC unit', 'Water heater': 'Solar water heater', Dish: 'Dish antenna',
    'Tin shed': 'Metal sheet roof', 'Duct (tattar)': 'Duct opening', Pots: 'Plant pots', Planters: 'Plant pots', 'Keep free': 'Keep-out area', 'Other thing': 'Other object', 'Pipe run': 'Pipeline',
    'Column stub': 'Future column', 'Masonry tank': 'Concrete tank', 'Square tank': 'Concrete tank', 'Overhead tank': 'Water tower', 'Shade over the duct': 'Roof over the duct',
  };
  const GIVEN = new RegExp('^(' + Object.keys(GAVE).sort((a, b) => b.length - a.length).map((x) => x.replace(/[()]/g, '\\$&')).join('|') + ')( [\\d,]+ L)?( \\d+)?$', 'i');
  const headOf = (t) => Object.keys(GAVE).find((k) => k.toLowerCase() === t.toLowerCase());
  function nameNow(name) {
    const t = String(name == null ? '' : name), of = /^(.+?) of (the )?(.+)$/.exec(t), one = (x) => { const m = GIVEN.exec(x); return m ? GAVE[headOf(m[1])] + (m[2] || '') + (m[3] || '') : null; };
    const whole = one(t); if (whole) return whole;
    // "Chajja of the mumty 2", "Mumty of Neighbour 2": both sides are names
    if (!of) return t;
    const a = one(of[1]), b = one(of[3]);
    return a || b ? (a || of[1]) + ' of ' + (of[2] || '') + (b ? (of[2] ? low(b) : b) : of[3]) : t;
  }

  /* fill in what an older or partial plan lacks */
  function normalise(p, S) {
    const s = mergeDeep(SETTINGS, S || {});
    p.v = 5;
    p.site = Object.assign({ customer: '', mobile: '', address: '', city: s.location.name, lat: s.location.lat, lon: s.location.lon, faces: null, executive: '', notes: '' }, p.site || {});
    p.blocks = (p.blocks || []).filter((b) => b && b.id && (b.pts || b.cx != null));
    p.tables = (p.tables || []).filter((t) => t && t.id);
    const so = p.solar || {};
    p.solar = Object.assign({ target: { kw: 3 }, watt: s.panel.watt, L: s.panel.L, W: s.panel.W, T: s.panel.T, gap: s.panel.gap, facing: s.facing, mode: 'auto', wallGap: null }, so);
    // a plan made before the kit keeps the structure it was drawn with (its own kind, raised or low)
    p.solar.structure = Object.assign(clone(s.structure), so.structure || {});
    p.solar.structure.civil = Object.assign({}, K.CIVIL, p.solar.structure.civil || {});
    if (!p.solar.kit) { p.solar.kit = RP.types.kitFor(s); p.solar.structure.set = p.solar.kit.type.coat; }
    if (p.solar.T == null) p.solar.T = 35;
    p.view = Object.assign({ day: '12-21', time: 10 }, p.view || {});
    p.verify = p.verify || { done: false };
    for (const b of p.blocks) { if (b.name) b.name = nameNow(b.name); if (!b.m) b.m = {}; if (b.lift == null) b.lift = 0; if (b.pts) b.pts = G.ccw(b.pts); if (b.kind === 'duct' && b.cover === 'grill') b.cover = 'tattar'; }
    toInside(p, s);
    for (const t of p.tables) { if (!t.skip) t.skip = []; if (t.ours == null) t.ours = true; }
    // 6.17.0: a plan saved with the manual layout of 6.16 and before: its tables stand where the person put them
    const ours = p.tables.filter((t) => t.ours !== false);
    if (p.solar.mode === 'hand' && !ours.some((t) => t.locked)) for (const t of ours) t.locked = 'pos';
    p.solar.mode = ours.some((t) => t.locked) ? 'hand' : 'auto';
    return p;
  }

  /* ---------- the built site: heights stacked, outlines, labels ---------- */
  const outline = (b) => (b.pts ? G.ccw(b.pts) : G.circle(b.cx, b.cy, b.d / 2, 24));
  const floorHOf = (b, S) => b.floorH || S.floorH;
  const heightOf = (b, S) => (b.floors ? b.floors * floorHOf(b, S) : b.h || 0);
  /* 7.0.0 (the brief, B: "Enter a neighbour's height compared to our roof, such as 'one floor above ours'"): the top of a building around the house as it is seen from our roof:
     b.above floors above it (0 the same height, -1 one lower), or b.over mm above it as measured. The number of our own floors then no longer changes the shade it throws.
     b.floors stays beside it as the number from the ground, for a reader that does not know b.above (syncAbove) */
  const LOWEST = 2400;
  const fromOurs = (b) => !!b && !b.on && (b.over != null || b.above != null);
  const topFromOurs = (b, S, ourTop) => (b.over != null ? Math.max(300, ourTop + b.over) : Math.max(LOWEST, ourTop + b.above * floorHOf(b, S)));
  /* the block of our house: the first building of ours that stands on the ground */
  const houseBlock = (plan) => plan.blocks.find((b) => !b.on && kindOf(b).group === 'house' && (b.own != null ? b.own : kindOf(b).own !== false)) || null;
  const ourTopOf = (plan, S) => { const h = houseBlock(plan); return h ? (h.lift || 0) + heightOf(h, S) : 0; };
  function syncAbove(plan, S) {
    const s = plan.floorH ? Object.assign({}, S, { floorH: plan.floorH }) : S, H = houseBlock(plan);
    if (!H) return plan;
    const top = ourTopOf(plan, s);
    for (const b of plan.blocks) if (b !== H && fromOurs(b)) {
      const h = topFromOurs(b, s, top), fh = floorHOf(b, s), n = Math.round(h / fh);
      // (7.0.0: a tree, a tower or a pole has no floors)
      if (n >= 1 && Math.abs(n * fh - h) < 1 && KINDS[b.kind] && KINDS[b.kind].floors) { b.floors = n; delete b.h; } else { delete b.floors; b.h = Math.round(h); }
    }
    return plan;
  }

  /* the parapet of a block, wall by wall: b.par = { h, t, hs: [height of wall i, or null for h; 0: no
     parapet on that wall], ts: [thickness, or null for t] }. Returns { h (the highest), t, edges } */
  function parOf(b, n, s) {
    const p = b.par;
    if (!p) return null;
    const hs = Array.isArray(p.hs) && p.hs.length === n ? p.hs : null, ts = Array.isArray(p.ts) && p.ts.length === n ? p.ts : null;
    // 6.11: a wall of the roof edge may be a railing (ks[i] 'rail') on a low base wall; a wall may have sections of
    // another height (secs: { i, at (from its first corner), len, h }), taller or lower than the rest of it
    const ks = Array.isArray(p.ks) && p.ks.length === n ? p.ks : null, R = railOf(p), cont = contOf(b, n);
    const secs = Array.isArray(p.secs) ? p.secs.filter((x) => x && x.i >= 0 && x.i < n && x.len > 0) : [];
    const edges = [];
    for (let i = 0; i < n; i++) {
      const t = (ts && ts[i]) || p.t || s.parapetT, h0 = Math.max(0, hs && hs[i] != null ? hs[i] : p.h || 0);
      // 7.0.0: no edge where the roof goes on past the part we use (b.cont)
      if (cont && cont[i]) { edges.push({ h: 0, t, base: 0, wall: 0, cont: true }); continue; }
      const e = ks && ks[i] === 'rail' ? { h: R.h, t, rail: true, base: R.base, type: R.type } : { h: h0, t, base: h0 };
      // 7.0.0: a perforated parapet: the share of the wall that is open (ks[i] 'open'); the sun comes through that share of it
      if (ks && ks[i] === 'open' && h0 > 0) e.open = openOf(p);
      e.wall = e.h;
      const sc = secs.filter((x) => x.i === i);
      if (sc.length) { e.secs = sc.map((x) => ({ at: Math.max(0, x.at || 0), len: x.len, h: Math.max(0, x.h || 0) })); e.h = Math.max(e.h, ...e.secs.map((x) => x.h)); }
      edges.push(e);
    }
    const h = Math.max(...edges.map((e) => e.h));
    if (!(h > 0)) return null;
    return { h, t: Math.max(...edges.filter((e) => e.h > 0).map((e) => e.t)), edges, same: edges.every((e) => e.h === edges[0].h && e.t === edges[0].t && !e.rail && !e.secs && !e.open) };
  }
  /* 7.0.0: the open share of a perforated parapet, b.par.open in %: 40 until it is typed (an assumption: no source was found) */
  const OPEN = 40;
  const openOf = (p) => Math.max(5, Math.min(90, (p && p.open) || OPEN)) / 100;
  /* 7.0.0, a roof-only plan (Bharat, 27 Dec 2026: "Map only the area we will use, plus everything that can shade it"): b.cont[i] is true where wall i of the outline is no edge of the
     roof but the line where the part we use ends: the roof goes on past it, without a parapet */
  const contOf = (b, n) => (b && Array.isArray(b.cont) && b.cont.length === n && b.cont.some(Boolean) ? b.cont.map(Boolean) : null);
  /* 6.11: the railing of a roof edge: { h (its top above the roof), base (the low wall it stands on), type ('bars' or
     'pipes') }. Assumptions until his numbers: 1,000 on a base of 150, steel bars. */
  const RAIL = { h: 1000, base: 150, type: 'bars' };
  const railOf = (p) => { const r = Object.assign({}, RAIL, (p && p.rail) || {}); r.base = Math.max(0, Math.min(r.base, r.h)); return r; };
  /* the pieces of the edge on wall i of a block, along the wall from its first corner: [{ s0, s1, h (the top), solid
     (the top of the solid part), rail }]: a railing is solid to its base wall, its bars over that */
  /* along each edge of an outline, how far from its first corner the matching corner of another outline is (6.14: the
     inside corner of a roof typed inside its parapet) */
  function edgeOffsets(out, inn) {
    return out.map((_, i) => { const e = G.edge(out, i), q = inn[i] || e.a; return Math.max(0, (q[0] - e.a[0]) * e.d[0] + (q[1] - e.a[1]) * e.d[1]); });
  }
  function parPieces(w, i) {
    const e = w.par && w.par.edges[i];
    if (!e) return [];
    const L = G.edge(w.poly, i).len, off = (w.off && w.off[i]) || 0;
    const secs = (e.secs || []).map((x) => ({ at: x.at + off, len: x.len, h: x.h }));
    let cuts = [0, L];
    for (const x of secs) cuts.push(Math.min(L, x.at), Math.min(L, x.at + x.len));
    cuts = [...new Set(cuts.map((v) => Math.round(v)))].sort((a, b) => a - b);
    const out = [];
    for (let k = 0; k + 1 < cuts.length; k++) {
      const s0 = cuts[k], s1 = cuts[k + 1];
      if (s1 - s0 < 1) continue;
      const m = (s0 + s1) / 2, sec = secs.filter((x) => m > x.at && m < x.at + x.len).pop();
      if (sec) out.push({ s0, s1, h: sec.h, solid: sec.h, rail: false, open: e.open || 0 });
      else out.push({ s0, s1, h: e.wall, solid: e.rail ? e.base : e.wall, rail: !!e.rail, open: e.open || 0 });
    }
    return out;
  }
  /* the highest top of the edge of wall i between s0 and s1 along it */
  function parAt(w, i, s0, s1) {
    let h = 0;
    for (const p of parPieces(w, i)) if (p.s1 > s0 && p.s0 < s1) h = Math.max(h, p.h);
    return h;
  }

  /* 6.11: the air vent pipe beside a tank (Bharat, 10 Dec: "we also have a air pipe beside the tank ... by default
     no pipe", "we can move this pipe line on which side or anywhere or distance from tank"). b.pipe = { dx, dy (its
     middle from the tank's middle), d (75), h (its top, the cowl, above the roof the tank stands on: 1,500), top
     ('cowl', 'bend', 'open') }. Assumptions until his numbers. */
  const PIPE = { d: 75, h: 1500, gap: 100, top: 'cowl' };
  function pipeOf(w) {
    const p = w && w.b && w.b.pipe;
    if (!p || !(w.kind === 'tank' || w.kind === 'stand') || !w.c) return null;
    const d = p.d || PIPE.d, dx = p.dx || 0, dy = p.dy || 0, r = (w.b.d || 1000) / 2, dist = Math.hypot(dx, dy);
    return { c: [w.c[0] + dx, w.c[1] + dy], d, z0: w.base, z1: w.base + (p.h || PIPE.h), gap: Math.round((dist - r - d / 2) * 10) / 10, ang: Math.atan2(dy, dx), top: p.top || PIPE.top };
  }
  /* where a new pipe goes: beside the tank, PIPE.gap from it, on the side nearest the edge of the roof it stands
     on, else the next side with room; { dx, dy } */
  function pipeSpot(W, w, gap, d) {
    const P = w.parent ? W.by.get(w.parent) : null, r = (w.b.d || 1000) / 2;
    gap = gap == null ? PIPE.gap : gap; d = d || PIPE.d;
    let best = null;
    for (let k = 0; k < 8; k++) {
      const a = (k * Math.PI) / 4, R = r + gap + d / 2, q = [w.c[0] + Math.cos(a) * R, w.c[1] + Math.sin(a) * R];
      const room = P ? (G.inPoly(P.inner, q[0], q[1]) ? G.distToPoly(P.inner, q) : -1) : 1e6;
      if (room < d / 2 + 20) continue;
      const others = W.list.filter((x) => x.parent === w.parent && x.id !== w.id && !soft(x) && x.shape !== 'tree');
      if (others.some((x) => G.inPoly(x.poly, q[0], q[1]) || G.distToPoly(x.poly, q) < d / 2 + 10)) continue;
      if (!best || room < best.room) best = { room, dx: Math.round((q[0] - w.c[0]) * 10) / 10, dy: Math.round((q[1] - w.c[1]) * 10) / 10 };
    }
    return best || { dx: r + gap + d / 2, dy: 0 };
  }

  /* 6.11: a sheet roof (a tin shed, a bamboo shade, the shade over a duct) sloped down to its low side, the edge
     `low` of its outline, at `slope` degrees; its high side is at z1. { hi, lo, tan, e (the low edge), D (its depth
     across the slope), z(q), strips (for the shade), posts: [[x, y, z]], op (the share of the sun it stops) } */
  const SHEETS = { tin: { op: 1, label: 'Metal sheet' }, poly: { op: 0.3, label: 'Polycarbonate' }, bamboo: { op: 1, label: 'Bamboo' } };
  function sheetOf(w, b) {
    b = b || w.b;
    const poly = w.poly, n = poly.length;
    const sl = Math.max(0, Math.min(45, b.slope || 0)), tan = Math.tan((sl * Math.PI) / 180);
    const li = (((b.low || 0) % n) + n) % n, e = w.plane ? w.plane.e : G.edge(poly, li);
    const inw = (q) => -((q[0] - e.a[0]) * e.n[0] + (q[1] - e.a[1]) * e.n[1]);
    let D = 0;
    if (w.plane) D = w.plane.D; else for (const q of poly) D = Math.max(D, inw(q));
    const hi = w.z1, lo = hi - D * tan, z = (q) => lo + inw(q) * tan;
    const strips = [], N = sl > 0.5 ? 4 : 1;
    for (let k = 0; k < N; k++) {
      let p = G.clipHalf(poly, e.a, e.n, (-D * k) / N);
      p = G.clipHalf(p, e.a, [-e.n[0], -e.n[1]], (D * (k + 1)) / N);
      if (p.length >= 3 && Math.abs(G.area(p)) > 100) strips.push({ poly: G.ccw(p), z0: lo + ((D * k) / N) * tan, z1: lo + ((D * (k + 1)) / N) * tan });
    }
    // posts: at every corner when it stands on its own; fixed to a wall, only along the open side (away from the wall)
    const onWall = b.form === 'wall';
    const posts = [];
    for (const q of poly) if (!onWall || inw(q) < D * 0.5) posts.push([q[0], q[1], z(q)]);
    const sh = SHEETS[b.sheet] || (w.kind === 'tattar' ? SHEETS.bamboo : SHEETS.tin);
    return { hi, lo, tan, e, D, z, strips, posts, op: sh.op, slope: sl, low: li, form: onWall ? 'wall' : 'posts', sheet: b.sheet || (w.kind === 'tattar' ? 'bamboo' : 'tin') };
  }
  /* 6.11: the shade over a duct: b.shade = { sheet, h (its high side above the roof), slope, low (the side of the
     duct it slopes down to), over (past the opening) } */
  const DSHADE = { sheet: 'tin', h: 1000, slope: 10, low: 2, over: 150 };
  /* 6.14 (Bharat, 11 Dec: "duct is getting higher than it's tin"): the shade never cuts the duct's own wall. Its low
     side keeps DCLEAR above the top of the wall (the kerb); a height typed lower, or a wall made taller, raises the
     shade to that. { S (the shade, h as it stands), poly (the sheet), minH (the least height of its high side),
     raised (true when the height typed was too low) } */
  const DCLEAR = 100;
  /* 6.14.1 (Bharat, 15 Dec: "the duct is going out side the wall again with teen also to the neighbour"): with the world
     given, the sheet stops at a wall of the roof: at its inside face where the sheet's low side is lower than the wall's
     top plus DWALL, else at its outer face; never past it. `poly` is then the sheet as cut, `full` its whole outline,
     and e and D the low edge and the depth of the whole outline, which keep its slope. */
  const DWALL = 50;
  function dshadeOf(w, W) {
    const b = w.b || {};
    if (!b.shade || !b.shade.sheet) return null;
    const S2 = Object.assign({}, DSHADE, b.shade), poly = G.inset(w.poly, -(S2.over || 0)) || w.poly, n = poly.length;
    const li = (((S2.low || 0) % n) + n) % n, e = G.edge(poly, li);
    let D = 0;
    for (const q of poly) D = Math.max(D, -((q[0] - e.a[0]) * e.n[0] + (q[1] - e.a[1]) * e.n[1]));
    const tan = Math.tan((Math.max(0, Math.min(45, S2.slope || 0)) * Math.PI) / 180);
    const minH = Math.ceil(((b.kerb || 0) + DCLEAR + D * tan) / 10) * 10;
    const raised = S2.h < minH;
    if (raised) S2.h = minH;
    let cut = null;
    const P = W && w.parent ? W.by.get(w.parent) : null;
    if (P && P.shape === 'prism' && !P.round && P.inner) {
      const wallTop = P.par ? P.par.h : 0, lowSide = S2.h - D * tan;
      const c = G.clipConvex(G.ccw((lowSide < wallTop + DWALL ? P.inner : P.poly).map((v) => v.slice())), G.ccw(poly.map((v) => v.slice())));
      if (c && c.length >= 3 && Math.abs(G.area(c)) > 1e4 && Math.abs(G.area(c)) < Math.abs(G.area(poly)) - 100) cut = G.ccw(G.round(c));
    }
    return { S: S2, poly: cut || poly, full: poly, cut: !!cut, e, D, minH, raised, drop: Math.round(D * tan) };
  }
  /* the chajjas of a block: b.ch = { out (how far it comes out), t (its thickness), down (its top below
     the top of the block), es: [true for a wall that has one], or none for every wall } */
  /* 6.14 (Bharat, 11 Dec: "parapet can be on the wall of mumti or house while the chajja is coming out. But it can be on
     the chajja edge too parapet of bricks or the railing too"): b.ch.pe[i] true puts the parapet (or railing) of wall i
     on the edge of its chajja. The chajja is then at roof level and part of the roof; the wall below stands the chajja's
     projection in from the parapet's outer face. [true or false a wall], or null when no wall has it. */
  function peOf(b, n) {
    const c = b.ch;
    if (!c || !(c.out > 0) || (c.down || 0) > 0 || !Array.isArray(c.pe) || c.pe.length !== n || !c.pe.some(Boolean)) return null;
    const has = (i) => !Array.isArray(c.es) || c.es.length !== n || !!c.es[i];
    const par = b.par ? b.par : null;
    const out = c.pe.map((x, i) => !!x && has(i));
    return par && out.some(Boolean) ? out : null;
  }
  /* 6.18.2: where a thing mounted on the parapet of P stands when its own place is c: on the centre line of the
     parapet of the wall nearest to c. { i (the wall), s (along it from its first corner), at, h (the parapet's
     height there), t } */
  function parSpot(P, c) {
    const at = onWall(P.poly, c), e = P.par && P.par.edges[at.i], t = e && e.h > 0 ? e.t : 0, ed = at.e;
    const s = Math.max(0, Math.min(ed.len, at.s));
    // the wall itself there: a section of another height by its own, a railing by the wall it stands on
    let hh = 0;
    if (e && e.h > 0) for (const pc of parPieces(P, at.i)) if (pc.s1 >= s - 1 && pc.s0 <= s + 1) hh = Math.max(hh, pc.solid != null ? pc.solid : pc.h);
    return { i: at.i, s, len: ed.len, at: [ed.a[0] + ed.d[0] * s - ed.n[0] * (t / 2), ed.a[1] + ed.d[1] * s - ed.n[1] * (t / 2)], h: hh, t };
  }

  /* 6.14.1 (Bharat, 15 Dec: "if the neighbour house is touching our house we shoudn't have chajja on those sides"): a
     chajja stops at what stands in its way: where another building stands within its projection and is as high as its
     underside there is none; where the gap to it is CH_GAP or more, the chajja is as deep as the gap; a free length
     under CH_MIN gets none. w.chCut lists the walls where a chajja was cut or left out, and by which building. */
  const CH_GAP = 50, CH_MIN = 600;
  function chajjas(w, W) {
    const c = w.b.ch;
    if (!c || !(c.out > 0) || w.shape !== 'prism' || w.round) return [];
    const p = w.poly, n = p.length, has = (i) => !Array.isArray(c.es) || c.es.length !== n || !!c.es[(i + n) % n];
    const out = [], z1 = w.z1 - (c.down || 0), z0 = z1 - (c.t || 100);
    const inWay = W ? W.list.filter((B) => B.root !== w.root && B.shape === 'prism' && !B.round && !(B.b && B.b.att) && B.z1 > z0 + 10 && B.z0 < z1 - 10) : [];
    w.chCut = [];
    // 6.14: under a parapet on the chajja edge the chajja is the strip of the roof slab past the wall below
    const pe = w.body ? w.pe : null;
    // the pieces of a wall's chajja, [from, to, depth] along the strip that starts at a and is L long
    const piecesOf = (i, a, e, L) => {
      const at = (s, d) => [a[0] + e.d[0] * s + e.n[0] * d, a[1] + e.d[1] * s + e.n[1] * d];
      let pieces = [[0, L, c.out]], by = null;
      if (inWay.length) {
        const strip = G.ccw([at(0, 0), at(L, 0), at(L, c.out), at(0, c.out)]), sbb = G.bbox(strip), cuts = [];
        for (const B of inWay) {
          if (!G.bbOverlap(B.bb, sbb)) continue;
          const q = G.clipConvex(G.ccw(wallsOf(B).map((v) => v.slice())), strip);
          if (!q || q.length < 3 || Math.abs(G.area(q)) < 100) continue;
          let s0 = Infinity, s1 = -Infinity, gap = Infinity;
          for (const v of q) { const sv = (v[0] - a[0]) * e.d[0] + (v[1] - a[1]) * e.d[1], dv = (v[0] - a[0]) * e.n[0] + (v[1] - a[1]) * e.n[1]; s0 = Math.min(s0, sv); s1 = Math.max(s1, sv); gap = Math.min(gap, dv); }
          cuts.push([Math.max(0, s0), Math.min(L, s1), Math.max(0, gap), B]);
        }
        if (cuts.length) {
          const marks = [...new Set([0, L].concat(...cuts.map((x) => [Math.round(x[0]), Math.round(x[1])])))].sort((x, y) => x - y);
          pieces = [];
          for (let k = 0; k + 1 < marks.length; k++) {
            const u = marks[k], v = marks[k + 1], mid = (u + v) / 2;
            let d = c.out;
            for (const x of cuts) if (mid > x[0] && mid < x[1]) d = Math.min(d, x[2] >= CH_GAP ? Math.floor(x[2]) : 0);
            const last = pieces[pieces.length - 1];
            if (last && last[2] === d && Math.abs(last[1] - u) < 1) last[1] = v; else pieces.push([u, v, d]);
          }
          pieces = pieces.filter((x) => x[2] >= CH_GAP && x[1] - x[0] >= CH_MIN);
          by = cuts[0][3];
        }
      }
      return { pieces, by, at };
    };
    // a wall's chajja that runs whole to its far corner fills that corner for the next wall
    const whole = [];
    for (let i = 0; i < n; i++) { const e = G.edge(p, i); const r = has(i) && !(pe && pe[i]) ? piecesOf(i, e.a, e, e.len) : null, l = r && r.pieces[r.pieces.length - 1]; whole.push(!!l && Math.abs(l[1] - e.len) < 1 && l[2] === c.out); }
    for (let i = 0; i < n; i++) {
      if (!has(i)) continue;
      if (pe && pe[i]) {
        const e = G.edge(p, i), q = w.body, poly = G.ccw([q[i], q[(i + 1) % n], p[(i + 1) % n], p[i]]);
        if (Math.abs(G.area(poly)) < 1e3) continue;
        out.push({ id: w.id + '~c' + i, of: w.id, wall: i, virtual: true, edge: true, b: { kind: 'chajja', m: { h: 1 } }, k: { label: 'Sunshade', shape: 'prism', item: true, group: w.k.group }, kind: 'chajja', shape: 'prism',
          parent: w.parent, kids: [], poly, bb: G.bbox(poly), c: G.centroid(poly), area: Math.abs(G.area(poly)), round: false, depth: w.depth, base: w.base, z0: w.z1 - (c.t || 100), z1: w.z1, h: c.t || 100, top: w.z1, par: null, inner: poly,
          root: w.root, own: w.own, label: 'Sunshade of the ' + w.label.toLowerCase(), holes: [], where: w.where, dir: e.n });
        continue;
      }
      const e = G.edge(p, i), prev = G.edge(p, (i + n - 1) % n), next = G.edge(p, (i + 1) % n);
      // at an outside corner shared with the next chajja the slab runs on to fill the corner
      const x0 = has(i - 1) && whole[(i + n - 1) % n] && prev.d[0] * e.d[1] - prev.d[1] * e.d[0] > 0.01 ? c.out : 0;
      const a = [e.a[0] - e.d[0] * x0, e.a[1] - e.d[1] * x0], b = e.b;
      const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const { pieces, by, at } = piecesOf(i, a, e, L);
      if (by) w.chCut.push({ i, by: by.label, none: !pieces.length });
      pieces.forEach(([u, v, d], k) => {
        const poly = G.ccw([at(u, 0), at(v, 0), at(v, d), at(u, d)]);
        out.push({ id: w.id + '~c' + i + (k ? '.' + k : ''), of: w.id, wall: i, virtual: true, b: { kind: 'chajja', m: { h: 1 } }, k: { label: 'Sunshade', shape: 'prism', item: true, group: w.k.group }, kind: 'chajja', shape: 'prism',
          parent: w.parent, kids: [], poly, bb: G.bbox(poly), c: G.centroid(poly), area: Math.abs(G.area(poly)), round: false, depth: w.depth, base: w.base, z0, z1, h: z1 - z0, top: z1, par: null, inner: poly,
          root: w.root, own: w.own, label: 'Sunshade of the ' + w.label.toLowerCase(), holes: [], where: w.where });
      });
    }
    return out;
  }

  /* 7.0.0, a roof-only plan: how far the roof is drawn past each side of the part we use that is no edge (cont), and how far a thing may stand past it (far), mm: 6,000 (an
     assumption; nothing rests on it, the roof lies under every panel), as far as what stands out there needs, and never into the building that stands beyond */
  const CONT = 6000, FAR = 60000;
  function goesOn(plan, W, w, cont) {
    const p = w.poly, n = p.length, by = new Array(n).fill(0), far = new Array(n).fill(0);
    const on = plan.blocks.filter((b) => b.on === w.id && !b.att).map((b) => W.by.get(b.id)).filter(Boolean).map((x) => x.poly);
    for (const t of plan.tables || []) if (t.on === w.id && t.ours === false) { const d = 1000 * Math.hypot((t.cols || 1) * 1.3, (t.rows || 1) * 2.4); on.push(G.rect(t.cx, t.cy, d, d, 0)); }
    const ground = plan.blocks.filter((b) => !b.on && b.id !== w.id).map((b) => W.by.get(b.id)).filter((x) => x && x.shape !== 'zone' && x.kind !== 'powerline').map((x) => bodyOf(x));
    for (let i = 0; i < n; i++) {
      if (!cont[i]) continue;
      const e = G.edge(p, i), out = (q) => (q[0] - e.a[0]) * e.n[0] + (q[1] - e.a[1]) * e.n[1], along = (q) => (q[0] - e.a[0]) * e.d[0] + (q[1] - e.a[1]) * e.d[1];
      let need = 0, gap = FAR;
      for (const x of on) for (const q of x) if (out(q) > 0) need = Math.max(need, out(q) + 600);
      for (const x of ground) {
        const s = x.map(along), d = Math.min(...x.map(out));
        if (Math.max(...s) > 50 && Math.min(...s) < e.len - 50 && d > -50) gap = Math.min(gap, Math.max(0, d));
      }
      by[i] = Math.round(Math.max(need, Math.min(CONT, gap))); far[i] = Math.round(Math.max(by[i], gap));
    }
    return { by, far };
  }
  /* 7.0.0: a roof that slopes (ROOFS: metal sheet, clay tile) over the walls of a block. b.pitch = { form: 'two' (two slopes, a ridge between them), 'one' (one slope) or 'four' (a
     hip), rise (the top of the roof over the top of the walls, mm), dir (two slopes: 0 they fall to walls 1 and 3, 1 to walls 2 and 4; one slope: the wall at its low side), eave
     (past the walls, mm) }; what is missing is usual: tile in two slopes, sheet in one, the slope and the eave of ROOFS.
     The solid is what lies under all its planes, over its outline: { form, rise, deg, eave, out (the outline with the eaves), z0 (the lowest edge of the eaves), z1 (the top), planes:
     [{ i (the wall it falls to), a, n (inward), k (rise per mm), z (at the wall) }], pieces (convex outlines that make up `out`), zAt(q), name }. An outline that is not of four
     square-turning corners gets one slope */
  function pitchOf(w, W) {
    const key = w && w.b ? roofOf(w.b) : 'concrete', R = ROOFS[key];
    if (!R.pitched || w.shape !== 'prism' || w.round || !w.b.pts) return null;
    const b = w.b.pitch || {}, poly = w.poly, n = poly.length, cx = G.convex(poly);
    let form = ['one', 'two', 'four'].includes(b.form) ? b.form : key === 'tile' ? 'two' : 'one';
    if ((form === 'two' && (n !== 4 || !cx)) || (form === 'four' && !cx)) form = 'one';
    const inw = (e, q) => -((q[0] - e.a[0]) * e.n[0] + (q[1] - e.a[1]) * e.n[1]), M = G.centroid(poly), dir = (((b.dir || 0) % n) + n) % n;
    const at = (form === 'two' ? [dir % 2, (dir % 2) + 2] : form === 'four' ? poly.map((_, i) => i) : [dir]).map((i) => { const e = G.edge(poly, i); return { i, e, D: form === 'one' ? Math.max(...poly.map((q) => inw(e, q))) : inw(e, M) }; });
    const near = Math.min(...at.map((x) => x.D)), rise = b.rise > 0 ? b.rise : Math.round((near * Math.tan((R.slope * Math.PI) / 180)) / 10) * 10;
    const planes = at.map((x) => ({ i: x.i, a: x.e.a, n: [-x.e.n[0], -x.e.n[1]], k: rise / Math.max(1, form === 'four' ? near : x.D), z: w.z1 }));
    // no eave where a building stands against the wall
    const eave = b.eave != null ? Math.max(0, b.eave) : R.eave, below = new Set(kidsOf(W, w));
    const ov = poly.map((_, i) => {
      if (!(eave > 0)) return 0;
      const e = G.edge(poly, i), strip = G.ccw([e.a, [e.a[0] + e.n[0] * eave, e.a[1] + e.n[1] * eave], [e.b[0] + e.n[0] * eave, e.b[1] + e.n[1] * eave], e.b].map((v) => v.slice())), small = G.inset(strip, 10) || strip;
      return W.list.some((x) => x.id !== w.id && !below.has(x.id) && x.shape === 'prism' && !x.round && !x.b.att && x.z1 > w.z1 - 400 && x.z0 < w.z1 + rise && G.overlap(x.poly, small)) ? 0 : eave;
    });
    const out = G.insetEdges(poly, ov.map((v) => -v)) || poly;
    const zAt = (q) => Math.min(...planes.map((P) => P.z + P.k * ((q[0] - P.a[0]) * P.n[0] + (q[1] - P.a[1]) * P.n[1])));
    const z0 = Math.min(...out.map(zAt)), pieces = G.convex(out) ? [out] : G.triangles(out);
    const P = { key, name: R.name, form, dir, rise, eave, ov, out, planes, pieces, zAt, z0, deg: Math.round((Math.atan(planes[0].k) * 1800) / Math.PI) / 10 };
    P.faces = pitchFaces(P, poly, w.z1);
    P.z1 = Math.max(...P.faces.tops.map((f) => Math.max(...f.pts.map((q) => q[2]))));
    return P;
  }
  /* its faces: tops [{ i (the wall it falls to), pts [[x, y, z]] }], one a slope; ends [[x, y, z] ...], the upright sides of the solid under them over its outline with the eaves,
     counter-clockwise seen from outside (this is what the shade is counted with); gables, the same over the walls themselves (what is drawn: the eaves run past them) */
  function pitchFaces(P, poly, top) {
    const zOf = (F, q) => F.z + F.k * ((q[0] - F.a[0]) * F.n[0] + (q[1] - F.a[1]) * F.n[1]), tops = [];
    const clip = (p, f) => { const out = []; for (let j = 0; j < p.length; j++) { const q = p[j], r = p[(j + 1) % p.length], a = f(q), b = f(r); if (a <= 0) out.push(q); if ((a < 0 && b > 0) || (a > 0 && b < 0)) { const t = a / (a - b); out.push([q[0] + (r[0] - q[0]) * t, q[1] + (r[1] - q[1]) * t]); } } return out; };
    for (const piece of P.pieces) for (const F of P.planes) {
      let p = piece;
      for (const H of P.planes) if (H !== F && p.length >= 3) p = clip(p, (q) => zOf(F, q) - zOf(H, q));
      if (p.length >= 3 && Math.abs(G.area(p)) > 100) tops.push({ i: F.i, pts: p.map((q) => [q[0], q[1], zOf(F, q)]) });
    }
    const upright = (line, z0) => { const list = [], n = line.length;
    for (let i = 0; i < n; i++) {
      const a = line[i], b = line[(i + 1) % n], cuts = [0, 1];
      for (const F of P.planes) for (const H of P.planes) if (H !== F) { const da = zOf(F, a) - zOf(H, a), db = zOf(F, b) - zOf(H, b); if ((da < 0 && db > 0) || (da > 0 && db < 0)) cuts.push(da / (da - db)); }
      const top = [...new Set(cuts.map((t) => Math.round(t * 1e6) / 1e6))].sort((x, y) => y - x).map((t) => { const q = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; return [q[0], q[1], P.zAt(q)]; });
      if (Math.max(...top.map((q) => q[2])) - z0 > 5) list.push([[a[0], a[1], z0], [b[0], b[1], z0]].concat(top));
    }
    return list; };
    return { tops, ends: upright(P.out, P.z0), gables: upright(poly, top) };
  }

  function world(plan, S) {
    // 7.0.0: with the sun and the units of the plan's city (W.S), whoever asks
    const s0 = RP.cities && RP.cities.settings ? RP.cities.settings(plan, S || SETTINGS) : S || SETTINGS;
    // 6.3.2: a plan keeps its own floor height; App settings give it to new plans only
    const s = plan.floorH && plan.floorH !== s0.floorH ? Object.assign({}, s0, { floorH: plan.floorH }) : s0;
    const by = new Map();
    for (const b of plan.blocks) by.set(b.id, b);
    const W = { by: new Map(), list: [], roots: [], S: s, faces: plan.site.faces == null ? 180 : plan.site.faces, facesSet: plan.site.faces != null };
    // the parent of each block; a loop (a on b on a) is cut at the block met twice
    const parentOf = (b) => {
      const seen = new Set([b.id]);
      let p = b.on && by.get(b.on);
      while (p) { if (seen.has(p.id)) return null; seen.add(p.id); p = p.on && by.get(p.on); }
      return b.on && by.has(b.on) ? b.on : null;
    };
    for (const b of plan.blocks) {
      const k = kindOf(b), poly = outline(b);
      W.by.set(b.id, { id: b.id, b, k, kind: b.kind, shape: k.shape, parent: parentOf(b), kids: [], poly, bb: G.bbox(poly), c: b.pts ? G.centroid(poly) : [b.cx, b.cy], area: Math.abs(G.area(poly)), round: !b.pts });
    }
    const hb = houseBlock(plan), ourTop = hb ? (hb.lift || 0) + heightOf(hb, s) : 0;
    const done = new Set();
    const place = (w, depth) => {
      if (done.has(w.id)) return;
      done.add(w.id);
      const P = w.parent ? W.by.get(w.parent) : null;
      if (P && !done.has(P.id)) place(P, depth);
      const b = w.b;
      w.depth = P ? P.depth + 1 : 0;
      // a balcony or a chajja on a wall (b.att): its height from the foot of the building it hangs on
      w.base = P ? (b.att ? P.base : P.top) : 0;
      w.z0 = w.base + (b.lift || 0);
      w.h = fromOurs(b) && hb && b !== hb ? topFromOurs(b, s, ourTop) - (b.lift || 0) : heightOf(b, s);
      if (w.shape === 'zone') w.z1 = w.z0;
      else if (w.shape === 'hole') { w.z0 = w.base; w.h = b.kerb || 0; w.z1 = w.z0 + w.h; }
      else w.z1 = w.z0 + w.h;
      w.top = w.shape === 'hole' || w.shape === 'zone' ? w.base : w.z1;
      // 7.0.0: a roof that slopes has no parapet of its own (pitchOf)
      w.par = w.shape === 'prism' && !w.round && !ROOFS[roofOf(b)].pitched ? parOf(b, w.poly.length, s) : null;
      // 7.0.0, a roof-only plan: where the roof goes on past the part we use, its outline runs on (goesOn), without an edge there. w.part: the part as it was measured
      const cont = w.shape === 'prism' && !w.round ? contOf(b, w.poly.length) : null;
      if (cont) {
        const g = goesOn(plan, W, w, cont), grow = (d) => G.insetEdges(w.part, d.map((v) => -v)) || w.part;
        w.cont = cont; w.part = w.poly;
        const real = w.par ? w.par.edges.map((e) => (e.h > 0 ? e.t : 0)) : cont.map(() => 0);
        w.farIn = grow(g.far); w.far = grow(g.far.map((v, i) => v || real[i]));
        w.poly = grow(g.by); w.bb = G.bbox(w.poly); w.c = G.centroid(w.poly); w.area = Math.abs(G.area(w.poly));
        // the outline as someone on the part sees it: the outer faces of its real walls, and the lines
        w.seen = grow(real);
      }
      w.inner = w.par ? G.insetEdges(w.poly, w.par.edges.map((e) => (e.h > 0 ? e.t : 0))) || w.poly : w.poly;
      // 6.14 (Bharat, 11 Dec: "we measure roof size without parapet it's excluding that"): a roof of ours (the house, a
      // floor, a part floor) is typed inside its parapet. Its outline is the parapet's inside face; the parapet and the
      // building under it stand outside that by the parapet's thickness. w.ins marks it.
      if (w.par && insideOf(plan, b.kind)) {
        const outer = G.insetEdges(w.poly, w.par.edges.map((e) => (e.h > 0 ? -e.t : 0)));
        if (outer) { w.inner = w.poly; w.poly = outer; w.bb = G.bbox(outer); w.c = G.centroid(outer); w.area = Math.abs(G.area(outer)); w.ins = true; }
      }
      // along each outside edge, where the inside face's corner is: a part of the parapet of another height is measured
      // from the inside corner on such a roof (6.14)
      if (w.ins || w.part) w.off = edgeOffsets(w.poly, w.part || w.inner);
      // 7.0.0: the part of the roof our panels stay in: the part that was measured, or the area drawn on a roof whose outline is known (plan.use)
      if (w.part) w.use = w.part;
      else if (b === hb && plan.scope === 'roof' && plan.use && plan.use.pts && w.shape === 'prism') w.use = G.ccw(plan.use.pts);
      // 6.14: a parapet on the chajja edge: the walls below (w.body) stand the projection in from its outer face
      const pe = w.par ? peOf(b, w.poly.length) : null;
      if (pe) { const body = G.insetEdges(w.poly, pe.map((x) => (x ? b.ch.out : 0))); if (body && G.inPoly(w.poly, ...G.centroid(body))) { w.body = body; w.pe = pe; } }
      w.root = P ? P.root : w.id;
      // 6.14.1 (Bharat, 15 Dec: "the gate of house and mumty door is also glitching while doing the chajja parapet"): what
      // hangs on a wall (a gate, a balcony, a chajja block) hangs on the wall itself. Its outline is kept on the line of
      // the roof's edge (P.poly); under a parapet on the chajja edge the wall stands in from that, and it goes with it.
      if (b.att && b.pts && P && P.body) {
        const wo = wallOf(P.poly, b.pts), eb = G.edge(P.body, wo.i), e0 = G.edge(G.ccw(b.pts), 0), mid = [(e0.a[0] + e0.b[0]) / 2, (e0.a[1] + e0.b[1]) / 2];
        const L = Math.min(wo.L, eb.len), s = Math.max(L / 2, Math.min(eb.len - L / 2, (mid[0] - eb.a[0]) * eb.d[0] + (mid[1] - eb.a[1]) * eb.d[1]));
        const q = G.ccw(wallPts(P.body, wo.i, s, L, wo.P));
        w.poly = q; w.bb = G.bbox(q); w.c = G.centroid(q); w.area = Math.abs(G.area(q)); w.hung = wo.i;
      }
      // 6.18.2, Mounting, On the parapet (b.mount 'par'): the thing stands on the top of the parapet of the wall nearest
      // to it (w.onPar: that wall), its height above base counted from there
      if (b.mount === 'par' && P && P.par && P.shape === 'prism') {
        // (a wall without a parapet there: the thing stays on the roof where it is)
        const sp = parSpot(P, w.c), dx = sp.at[0] - w.c[0], dy = sp.at[1] - w.c[1];
        if (sp.h > 0) {
          w.onPar = sp.i; w.parS = sp.s;
          w.poly = w.poly.map((v) => [v[0] + dx, v[1] + dy]); w.bb = G.bbox(w.poly); w.c = sp.at;
          w.base = P.top + sp.h;
          w.z0 = w.base + (b.lift || 0); w.z1 = w.z0 + w.h; w.top = w.z1;
        }
      }
      w.own = P ? W.by.get(w.root).own : b.own != null ? b.own : w.k.own != null ? w.k.own : w.k.group !== 'around';
      if (P) P.kids.push(w.id);
      // 7.0.0: what has walls of its own on this roof (roomFace)
      if (P && w.k.room && w.shape === 'prism' && !w.round && !b.att && w.h >= 1000) (P.rooms = P.rooms || []).push(w);
    };
    for (const w of W.by.values()) place(w, 0);
    for (const w of W.by.values()) { W.list.push(w); if (!w.parent) W.roots.push(w); }
    W.list.sort((a, b) => a.depth - b.depth);
    // names people read: House, Staircase headroom, Water tank 1,000 L, Left neighbour
    /* 7.0.0: a building beside the house by the side it stands on ("Left neighbour"), as one sees the house from the road: a number said nothing to a person on the roof. Two on one side: 1, 2 */
    const nbs = W.list.filter((w) => w.kind === 'neighbour' && !w.parent && !w.b.name), H0 = W.list.find((w) => !w.parent && w.own && w.k.group === 'house' && w.poly), nSide = {}, nSeen = {};
    const sideOfN = (w) => { const q = H0 && (H0.seen || H0.poly); if (!q) return 'other'; const s = w.b.side && q[w.b.side.i] ? w.b.side.i : onWall(q, w.c).i; return sideWord(q, s); };
    for (const w of nbs) { w.at = sideOfN(w); nSide[w.at] = (nSide[w.at] || 0) + 1; }
    const counts = {};
    // (7.0.0: a coconut palm is a tree by its form, and a thing of its own by its name)
    const isPalm = (w) => w.kind === 'tree' && w.b.form === 'palm', keyOf = (w) => (w.own ? 'o' : 'n') + w.kind + (isPalm(w) ? '-palm' : w.kind === 'tank' || w.kind === 'stand' ? '-' + (w.b.litres || 1000) : '');
    for (const w of W.list) { const key = keyOf(w); counts[key] = (counts[key] || 0) + 1; }
    // (7.0.0: two tanks of different litres have no number: their litres tell them apart, also where one alone is "the water tank". So they keep them in a sentence too: theName leaves out litres with a plain space)
    const tanks = {}; for (const k of Object.keys(counts)) { const m = /^([on](?:tank|stand))-/.exec(k); if (m) tanks[m[1]] = (tanks[m[1]] || 0) + 1; }
    const seen = {};
    for (const w of W.list) {
      const b = w.b;
      if (b.name) { w.label = b.name; continue; }
      if (w.kind === 'neighbour' && !w.parent) { nSeen[w.at] = (nSeen[w.at] || 0) + 1; w.label = w.at.charAt(0).toUpperCase() + w.at.slice(1) + ' neighbour' + (nSide[w.at] > 1 ? ' ' + nSeen[w.at] : ''); continue; }
      const key = keyOf(w);
      seen[key] = (seen[key] || 0) + 1;
      // 6.14.2 (fifth paper, 3.7: "the tank 1,000 L"): the litres as a number is written
      // (7.0.0: several of the same litres are told apart by their number alone, "Water tank 2": the customer read "Water tank 1,000 L 1, 9 am")
      let l = (isPalm(w) ? 'Coconut palm' : w.k.label) + ((w.kind === 'tank' || w.kind === 'stand') && counts[key] < 2 ? ' ' + (b.litres || 1000).toLocaleString('en-IN') + (tanks[key.split('-')[0]] > 1 ? '\u00a0L' : ' L') : '');
      if (counts[key] > 1) l += ' ' + seen[key];
      w.label = l;
    }
    for (const w of W.list) {
      w.holes = w.kids.map((id) => W.by.get(id)).filter((x) => x.shape === 'hole');
      w.where = w.parent ? W.by.get(w.parent).label : 'the ground';
    }
    // a chajja on a side of a block: a thin slab out from its wall, a thing of its own for the shade and the fit
    W.extra = [];
    for (const w of W.list) for (const c of chajjas(w, W)) W.extra.push(c);
    // 6.11: the air vent pipe of a tank, and the shade over a duct: things of their own for the fit and the shade
    for (const w of W.list) {
      const P = pipeOf(w);
      if (P) {
        const poly = G.circle(P.c[0], P.c[1], P.d / 2, 12);
        W.extra.push({ id: w.id + '~p', of: w.id, kind: 'pipe', shape: 'round', round: true, virtual: true, pipe: P, b: { kind: 'pipe', d: P.d, m: { d: 1, h: 1 } }, k: { label: 'Air vent pipe', shape: 'round', item: true, group: 'roof' },
          parent: w.parent, kids: [], poly, bb: G.bbox(poly), c: P.c, area: Math.abs(G.area(poly)), depth: w.depth, base: w.base, z0: P.z0, z1: P.z1, h: P.z1 - P.z0, top: P.z1, par: null, inner: poly,
          root: w.root, own: w.own, label: 'Air vent pipe', holes: [], where: w.where });
      }
      if (w.shape === 'hole' && w.b.shade && w.b.shade.sheet) {
        const ds = dshadeOf(w, W), S2 = ds.S, poly = ds.poly;
        W.extra.push({ id: w.id + '~s', of: w.id, kind: 'dshade', shape: 'sheet', virtual: true, plane: { e: ds.e, D: ds.D }, cut: ds.cut, b: { kind: 'dshade', sheet: S2.sheet, slope: S2.slope, low: S2.low, m: { h: 1 } }, k: { label: 'Roof over the duct', shape: 'sheet', item: true, group: 'roof' },
          parent: w.parent, kids: [], poly, bb: G.bbox(poly), c: G.centroid(poly), area: Math.abs(G.area(poly)), depth: w.depth, base: w.base, z0: w.base, z1: w.base + S2.h, h: S2.h, top: w.base + S2.h, par: null, inner: poly,
          root: w.root, own: w.own, label: 'Roof over the duct', holes: [], where: w.where, posts: w.poly });
      }
    }
    // 7.0.0: a roof that slopes, on its walls: a solid of its own for the shade, the fit and the picture
    for (const w of W.list) {
      const P = pitchOf(w, W);
      if (P) W.extra.push({ id: w.id + '~r', of: w.id, kind: 'pitch', shape: 'pitched', virtual: true, pitch: P, b: { kind: 'pitch', m: { h: 1 } }, k: { label: P.name, shape: 'pitched', item: true, group: w.k.group },
        parent: w.parent, kids: [], poly: P.out, bb: G.bbox(P.out), c: w.c, area: Math.abs(G.area(P.out)), round: false, depth: w.depth, base: w.base, z0: P.z0, z1: P.z1, h: P.z1 - P.z0, top: P.z1, par: null, inner: P.out,
        root: w.root, own: w.own, label: P.name + (w.kind === 'house' || w.kind === 'slope' ? '' : ' of the ' + w.label.toLowerCase()), holes: [], where: w.where });
    }
    W.all = W.extra.length ? W.list.concat(W.extra) : W.list;
    W.ours = W.list.filter((w) => w.own);
    W.house = W.roots.find((w) => w.own && w.k.group === 'house') || W.roots.find((w) => w.own) || null;
    // 7.0.0: the house as things around it are measured from: on a roof-only plan the part we use
    W.home = W.house && W.house.seen ? { id: W.house.id, poly: W.house.seen, c: G.centroid(W.house.seen), cont: W.house.cont } : W.house;
    // 7.0.0: the way the front of our house looks, for the names of the walls (wallName)
    const way = W.house && W.house.poly ? G.edge(W.house.poly, 0).n : null;
    if (way) { for (const w of W.all) w.way = way; W.home.way = way; }
    // site.faces is the way the front of our house (its wall 1) looks out; the sun works with the
    // bearing of the plan's -y, which is that plus the angle wall 1 makes with the plan's x
    W.frontAngle = W.house && W.house.b.pts ? G.angDeg(G.edge(G.ccw(W.house.b.pts), 0).d) : 0;
    W.faces = G.norm360((plan.site.faces == null ? 180 : plan.site.faces) + W.frontAngle);
    let bb = null;
    for (const w of W.list) bb = bb ? [Math.min(bb[0], w.bb[0]), Math.min(bb[1], w.bb[1]), Math.max(bb[2], w.bb[2]), Math.max(bb[3], w.bb[3])] : w.bb.slice();
    W.bb = bb || [0, 0, 10000, 10000];
    for (const w of W.extra) bb = [Math.min(bb[0], w.bb[0]), Math.min(bb[1], w.bb[1]), Math.max(bb[2], w.bb[2]), Math.max(bb[3], w.bb[3])];
    W.bb = bb || W.bb;
    W.zmax = Math.max(1000, ...W.list.map((w) => w.z1 + (w.par ? w.par.h : 0)));
    return W;
  }

  /* 6.3: a balcony or a chajja on the outside of a wall. wallPts: its outline, the side on the wall first
     (wall i of `poly`, its middle s along the wall, L long, P out from it). onWall: the point of the walls
     of `poly` nearest to q: { i, s, d, e }. wallOf: where such a block hangs: { i, s, L, P, e }. */
  /* 'the house', 'the left neighbour', but 'Water tank 2': a thing by its name in a sentence */
  /* 6.14.1: a label inside a sentence or a title: small letters, but "AC" and the L of litres stay ("Length of the
     AC", "the tank 1,000 L") */
  const low = (label) => String(label).toLowerCase().replace(/\bac\b/g, 'AC').replace(/(\d)(\s)l\b/g, '$1$2L');
  // 7.0.0: a tank without its litres here: they are no part of its name, and a title of a number pad has one line
  const theName = (label) => (/\d$/.test(label) ? label : 'the ' + low(String(label).replace(/ [\d,]+ L\b/, '')));
  function wallPts(poly, i, s, L, P) {
    const e = G.edge(poly, i), h = L / 2;
    const a0 = [e.a[0] + e.d[0] * (s - h), e.a[1] + e.d[1] * (s - h)], a1 = [e.a[0] + e.d[0] * (s + h), e.a[1] + e.d[1] * (s + h)];
    return G.round([a1, a0, [a0[0] + e.n[0] * P, a0[1] + e.n[1] * P], [a1[0] + e.n[0] * P, a1[1] + e.n[1] * P]]);
  }
  function onWall(poly, q) {
    let best = null;
    for (let i = 0; i < poly.length; i++) {
      const e = G.edge(poly, i);
      const s = Math.max(0, Math.min(e.len, (q[0] - e.a[0]) * e.d[0] + (q[1] - e.a[1]) * e.d[1]));
      const d = Math.hypot(e.a[0] + e.d[0] * s - q[0], e.a[1] + e.d[1] * s - q[1]);
      if (!best || d < best.d - 1e-6) best = { i, s, d, e };
    }
    return best;
  }
  function wallOf(poly, pts) {
    const p = G.ccw(pts), e0 = G.edge(p, 0);
    const at = onWall(poly, [(e0.a[0] + e0.b[0]) / 2, (e0.a[1] + e0.b[1]) / 2]);
    return { i: at.i, s: at.s, L: e0.len, P: G.edge(p, 1).len, e: at.e };
  }
  /* 6.10: the door of a mumty (Bharat, 10 Dec 2026: "the gate of mumty either we can rotate mumty or move it's gate
     ... show warning that if mumty door is clashing with our column or panel or pillar"). b.door = { wall, at (from
     the left corner of that wall, as one faces the door from the roof, to the door's frame), w (the opening),
     out (opens out onto the roof; false: into the mumty), hinge ('l' or 'r', as one faces it from the roof) }.
     None: as before 6.10, on the longest wall that looks onto the roof it stands on, in its middle, opening out.
     7.0.0 (the fifth improvement round: a lift room put beside the headroom stood in the swing of a door nobody had placed, and every screen warned of it): as long as nobody says where in the wall it is, it is where
     nothing stands before it: in the middle of the wall, else beside it, else in another wall.
     Returns { wall, e, at, w, h, out, hinge, H (the hinge), J (the other side of the opening), swing (the floor
     the door sweeps when it opens out: a quarter circle round the hinge), z (the floor it opens onto) } or null */
  const DOOR = { w: 900, h: 2100, min: 600 };
  function doorOf(w, W) {
    if (!w || w.kind !== 'mumty' || w.shape !== 'prism' || w.round || !w.b || !w.b.pts || w.poly.length < 3) return null;
    const p = wallsOf(w), n = p.length, d = w.b.door || {}, P = w.parent && W ? W.by.get(w.parent) : null, wide = (e) => Math.max(DOOR.min, Math.min(d.w > 0 ? d.w : Math.min(DOOR.w, e.len - 400), e.len - 100));
    let i = Number.isInteger(d.wall) && d.wall >= 0 && d.wall < n && G.edge(p, d.wall).len >= 700 ? d.wall : -1, place = null;
    const top = w.z0 + Math.min(DOOR.h, w.h - 300), lim = P && (P.inner || P.poly);
    const before = W ? W.list.filter((x) => x !== w && x.id !== w.id && x.parent === w.parent && x.poly && !(x.b && x.b.att) && x.shape !== 'zone' && x.shape !== 'hole' && x.z0 < top - 1) : [];
    // the place in wall k nearest to its middle before which nothing stands, or null
    const free = (k) => {
      const e = G.edge(p, k), dw = wide(e), last = e.len - dw - 50, mid = (e.len - dw) / 2;
      const near = before.filter((x) => G.polyDist(x.poly, [e.a, e.b, [e.b[0] + e.n[0], e.b[1] + e.n[1]]]) < dw);
      const ok = (s) => { const at = (u, v) => [e.a[0] + e.d[0] * u + e.n[0] * v, e.a[1] + e.d[1] * u + e.n[1] * v], q = [at(s + 5, 5), at(s + 5, dw - 5), at(s + dw - 5, dw - 5), at(s + dw - 5, 5)]; return !(lim && q.some((v) => !G.inPoly(lim, v[0], v[1]) && G.distToPoly(lim, v) > 20)) && !near.some((x) => G.overlap(x.poly, G.ccw(q))); };
      if (ok(mid)) return mid;
      for (let k2 = 100; mid - k2 >= 50 || mid + k2 <= last; k2 += 100) for (const s of [mid + k2, mid - k2]) if (s >= 50 && s <= last && ok(s)) return s;
      return null;
    };
    if (i < 0) {
      // the longest wall that looks onto the roof it stands on
      const aim = P ? P.c : w.c, l = [];
      for (let k = 0; k < n; k++) {
        const e = G.edge(p, k);
        if (e.len < 1100) continue;
        const mid = [(e.a[0] + e.b[0]) / 2, (e.a[1] + e.b[1]) / 2];
        l.push({ k, score: (aim[0] - mid[0]) * e.n[0] + (aim[1] - mid[1]) * e.n[1] + e.len * 0.25 });
      }
      if (!l.length) return null;
      l.sort((a, b) => b.score - a.score || a.k - b.k);
      i = l[0].k;
      if (W && d.at == null) for (const x of l) { const s = free(x.k); if (s != null) { i = x.k; place = s; break; } }
    } else if (W && d.at == null) place = free(i);
    const e = G.edge(p, i);
    const dw = wide(e);
    const at = d.at != null && d.at >= 0 ? Math.max(50, Math.min(e.len - dw - 50, d.at)) : place != null ? place : (e.len - dw) / 2;
    const dh = Math.min(DOOR.h, w.h - 300), out = d.out !== false, hinge = d.hinge === 'r' ? 'r' : 'l';
    // facing the door from the roof (looking against e.n), the wall runs from left (e.a) to right (e.b)
    const pt = (s) => [e.a[0] + e.d[0] * s, e.a[1] + e.d[1] * s];
    const H = pt(hinge === 'l' ? at : at + dw), J = pt(hinge === 'l' ? at + dw : at), u = hinge === 'l' ? e.d : [-e.d[0], -e.d[1]];
    let swing = null;
    if (out) {
      swing = [H.slice()];
      for (let k = 0; k <= 12; k++) { const t = (k / 12) * (Math.PI / 2), c = Math.cos(t), sn = Math.sin(t); swing.push([H[0] + dw * (c * u[0] + sn * e.n[0]), H[1] + dw * (c * u[1] + sn * e.n[1])]); }
      swing = G.ccw(swing);
    }
    return { wall: i, e, at, w: dw, h: dh, out, hinge, H, J, swing, z: w.z0, set: !!w.b.door };
  }
  /* 6.3: the legs of a hoarding: square steel columns from what it stands on up to the board, under the
     middle of its depth. Two up to 7 m long, three up to 12 m, then four; or b.legs. */
  const LEG = 200;
  function legsOf(w) {
    if (w.kind !== 'hoarding' || !w.b.pts || !((w.b.lift || 0) > 0)) return [];
    const p = G.ccw(w.b.pts), e = G.edge(p, 0), dep = G.edge(p, 1).len;
    const n = w.b.legs > 0 ? Math.round(w.b.legs) : e.len <= 7000 ? 2 : e.len <= 12000 ? 3 : 4, a = Math.atan2(e.d[1], e.d[0]);
    const out = [];
    for (let k = 0; k < n; k++) {
      const t = e.len * (k + 0.5) / n, c = [e.a[0] + e.d[0] * t - e.n[0] * dep / 2, e.a[1] + e.d[1] * t - e.n[1] * dep / 2];
      out.push({ c, poly: G.rect(c[0], c[1], LEG, LEG, a), z0: w.base, z1: w.z0 });
    }
    return out;
  }

  /* every block standing on id, all the way up */
  function descendants(plan, id) {
    const out = [], todo = [id];
    while (todo.length) { const x = todo.pop(); for (const b of plan.blocks) if (b.on === x && !out.includes(b.id) && b.id !== id) { out.push(b.id); todo.push(b.id); } }
    return out;
  }
  const tablesOn = (plan, ids) => plan.tables.filter((t) => ids.includes(t.on));

  /* ---------- changing blocks (the app clones the plan first, for undo) ---------- */
  function moveBy(plan, ids, dx, dy) {
    for (const b of plan.blocks) if (ids.includes(b.id)) {
      if (b.pts) b.pts = b.pts.map((v) => [Math.round(v[0] + dx), Math.round(v[1] + dy)]);
      else { b.cx = Math.round(b.cx + dx); b.cy = Math.round(b.cy + dy); }
      // 7.0.0: moved, it stands no longer where its compass direction or its wall put it (setFaces, keepSides)
      if (b.dir) delete b.dir;
      if (b.side) delete b.side;
    }
    for (const t of tablesOn(plan, ids)) { t.cx = Math.round(t.cx + dx); t.cy = Math.round(t.cy + dy); }
  }
  function turnBy(plan, ids, c, a) {
    for (const b of plan.blocks) if (ids.includes(b.id)) {
      if (b.pts) b.pts = b.pts.map((v) => G.rot(v, c, a)).map((v) => [Math.round(v[0]), Math.round(v[1])]);
      else { const q = G.rot([b.cx, b.cy], c, a); b.cx = Math.round(q[0]); b.cy = Math.round(q[1]); }
    }
    for (const t of tablesOn(plan, ids)) { const q = G.rot([t.cx, t.cy], c, a); t.cx = Math.round(q[0]); t.cy = Math.round(q[1]); t.az = G.norm360((t.az || 0) + (a * 180) / Math.PI); }
  }
  /* edge i pushed out (or in) by d along its outward normal; its neighbours keep their direction */
  function stretchPts(pts, i, d) {
    const p = G.ccw(pts), n = p.length;
    const e = G.edge(p, i), prev = G.edge(p, (i + n - 1) % n), next = G.edge(p, (i + 1) % n);
    const o = [e.a[0] + e.n[0] * d, e.a[1] + e.n[1] * d];
    const a = G.lineX(o, e.d, prev.a, prev.d) || [e.a[0] + e.n[0] * d, e.a[1] + e.n[1] * d];
    const b = G.lineX(o, e.d, next.a, next.d) || [e.b[0] + e.n[0] * d, e.b[1] + e.n[1] * d];
    const out = p.map((v) => v.slice());
    out[i] = a; out[(i + 1) % n] = b;
    return G.round(out);
  }
  /* 7.0.0 (the fourth improvement round: the rear of a slanted roof was corrected by 82 mm, and the front and the left that had been taped were others, still shown as measured): wall i of the block b at the
     length L. Four walls that are not square keep their three others and their diagonal, an L the numbers it is made of (RP.shapefit), any other outline is moved along that wall (edgeLenPts); a measured wall
     whose length changes with it is not measured any more. wallTo writes the outline; wallWhy: why it cannot be, or '' */
  const numsOf = (b) => { const p = b.pts && b.pts.length > 3 && RP.shapefit ? G.ccw(b.pts) : null, N = p && RP.shapefit.numbersOf(p, b.nums); return N ? { p, N } : null; };
  /* the same with their names and which of them were measured: { k, c, v, t, typed: they were asked as these numbers, not wall by wall } or null (a rectangle, an outline of another kind) */
  const PARTS = { l: [['l', 'Front', 'Whole front'], ['w', 'Side', 'Whole side'], ['cl', 'Cut front', 'Missing corner along the front'], ['cw', 'Cut side', 'Missing corner along the side']],
    quad: [['f', 'Front', 'Front side'], ['r', 'Right', 'Right side'], ['b', 'Rear', 'Rear side'], ['e', 'Left', 'Left side'], ['d', 'Diagonal', 'Diagonal, front left to rear right']] };
  function partsOf(b) {
    const q = numsOf(b), N = q && q.N, m = b.m || {}, kept = N && N.same && b.nums.t, all = b.pts && b.pts.every((_, i) => m['e' + i]);
    if (!N) return null;
    N.typed = !!kept; N.t = N.v.map((_, i) => (N.k === 'quad' && i < 4 ? !!m['e' + i] : kept ? !!kept[i] : all) ? 1 : 0);
    return N;
  }
  // the walls that are measured by these numbers: of four sides each for itself, of an L all of them once its four numbers are
  const partMarks = (N, n) => (N.k === 'quad' ? Object.assign({}, ...N.t.slice(0, 4).map((x, i) => (x ? { ['e' + i]: 1 } : {}))) : N.t.every(Boolean) ? Object.assign({}, ...Array.from({ length: n }, (_, i) => ({ ['e' + i]: 1 }))) : {});
  /* what of the house's outline is not measured: { n, label, parts: the numbers, or walls: the walls } or null */
  function wallsOpen(H) {
    const b = H && H.b, m = (b && b.m) || {}, N = b && b.pts ? partsOf(b) : null;
    if (!b || !b.pts) return null;
    if (N && N.typed) { const miss = N.t.map((x, i) => (x ? -1 : i)).filter((i) => i >= 0), names = miss.map((i, j) => (j ? PARTS[N.k][i][1].toLowerCase() : PARTS[N.k][i][1])); return miss.length ? { n: miss.length, parts: miss, label: (miss.length === N.v.length ? 'Dimensions' : names.length > 1 ? names.slice(0, -1).join(', ') + ' and ' + names[names.length - 1] : names[0]) + ' of the roof' } : null; }
    const miss = b.pts.map((_, i) => i).filter((i) => !m['e' + i]), rect = isRect(b.pts), two = rect ? [0, 1].filter((i) => miss.some((k) => k % 2 === i)) : null;   // (7.0.0: of a rectangle two numbers are asked, not four)
    if (!miss.length) return null;
    const cap1 = (s) => s.charAt(0).toUpperCase() + s.slice(1);
    return { n: rect ? two.length : miss.length, walls: miss, label: rect ? two.map((i) => sizeName(H, i)).join(' and ').replace('and Side', 'and side') + ' of the roof' : cap1(wallsName(H, miss)) + ' of the house' };
  }
  // number k of these at the value v that makes wall i as long as L
  const wallNum = (q, i, L) => (q.N.k === 'quad' ? { k: i, v: L } : RP.shapefit.numberOfWall(q.p, q.N, i, L));
  function wallWhy(b, i, L) { const q = numsOf(b), x = q && wallNum(q, i, L), r = x && RP.shapefit.withNumber(q.p, q.N, x.k, x.v); return (r && r.why) || ''; }
  function wallTo(b, i, L) {
    const q = numsOf(b), x = q && wallNum(q, i, L), r = x && RP.shapefit.withNumber(q.p, q.N, x.k, x.v), rect = !q && isRect(b.pts), was = G.ccw(b.pts), n = was.length, len = (P, k) => G.edge(P, k).len;
    if (r && !r.pts) return false;
    b.pts = r ? r.pts : edgeLenPts(b.pts, i, L);
    if (r && q.N.same) { b.nums = Object.assign({}, b.nums, { v: r.v }); if (b.nums.t) { b.nums.t = b.nums.t.slice(); b.nums.t[x.k] = 1; b.m = Object.assign({}, b.m, partMarks(b.nums, n)); } } else delete b.nums;
    if (b.m && !rect && !(r && q.N.same)) { const p = G.ccw(b.pts); b.m = Object.assign({}, b.m); for (let k = 0; k < n; k++) if (k !== i && b.m['e' + k] && p.length === n && Math.abs(len(p, k) - len(was, k)) > 2.5) delete b.m['e' + k]; }
    return true;
  }
  /* edge i given the length L: the wall at its end (edge i+1) moves, as when the tape is read */
  function edgeLenPts(pts, i, L) {
    const p = G.ccw(pts), n = p.length, e = G.edge(p, i), nx = G.edge(p, (i + 1) % n);
    const k = e.d[0] * nx.n[0] + e.d[1] * nx.n[1];
    if (Math.abs(k) > 0.15) return stretchPts(p, (i + 1) % n, (L - e.len) * k);
    const out = p.map((v) => v.slice());
    out[(i + 1) % n] = [e.a[0] + e.d[0] * L, e.a[1] + e.d[1] * L];
    return G.round(out);
  }
  const isRect = (pts) => {
    if (!pts || pts.length !== 4) return false;
    const p = G.ccw(pts);
    for (let i = 0; i < 4; i++) { const a = G.edge(p, i), b = G.edge(p, (i + 1) % 4); if (Math.abs(a.d[0] * b.d[0] + a.d[1] * b.d[1]) > 0.01) return false; }
    return true;
  };

  /* how far a block's outline is from the walls of what it stands on (the inside face of the
     parapet when there is one): the nearest wall, and the nearest one across from it */
  function wallDists(W, w) {
    const P = w.parent ? W.by.get(w.parent) : null;
    const ref = P ? P.inner : W.home && W.home.id !== w.id ? W.home.poly : null;
    if (!ref) return [];
    const out = distsFrom(w.poly, ref, !!P, P && P.cont ? P : null, P ? { P, not: w.id, known: (w.b && w.b.m && w.b.m.at) || [] } : null), goes = !P && W.home.cont;
    // (a building beyond a side where the roof goes on: from the line where the part in use ends)
    return goes ? out.map((d) => (goes[d.i] ? Object.assign(d, { line: true }) : d)) : out;
  }
  /* 7.0.0: a table, its blocks or a pillar from the walls of the roof they stand on: the walls first, then the lines where the part in use ends (d.line) */
  const fromWalls = (pts, surf) => (surf ? distsFrom(pts, surf.inner, true, surf.cont ? surf : null, { P: surf, last: true }) : []);
  /* 7.0.0 (the first improvement round, a corner house in Jaipur): a distance is taken from what stands in sight. Where a headroom, a room or an upper floor stands between a thing and the wall of the roof, the
     distance is to that room ("From the upper floor"): "From the rear wall: 4,150", through the upper floor, was asked for and nobody can tape it. The wall of a room has the index "<its block>:<its edge>", a
     wall of the roof its number; its normal looks into the room, as that of a wall looks out of the roof. Our tables are set out from the walls of the roof, from a room only where no wall is in sight (last) */
  const roomOf = (P, i) => (typeof i === 'string' && P && P.rooms ? P.rooms.find((y) => y.id === i.split(':')[0]) : null) || null;
  function roomFace(P, i) {
    const y = roomOf(P, i), q = y && wallsOf(y), k = y ? Number(i.split(':')[1]) : 0;
    if (!q || !q[k]) return null;
    const e = G.edge(q, k);
    return { a: e.b, b: e.a, d: [-e.d[0], -e.d[1]], n: [-e.n[0], -e.n[1]], len: e.len };
  }
  // the line a distance on the roof P is taken from: wall i of it, the line where the part in use ends, or the wall of a room
  const refEdge = (P, i) => { if (typeof i === 'string') return roomFace(P, i); const q = P.cont && P.cont[i] ? P.part : P.inner; return q && q[i] ? G.edge(q, i) : null; };
  function inSight(walls, pts, P, not) {
    const mid = G.centroid(pts), rooms = (P.rooms || []).filter((y) => y.id !== not && !G.inPoly(wallsOf(y), mid[0], mid[1]));
    if (!rooms.length) return walls;
    // how far an outline reaches along a line (a to b) and how far it is in from it (near to far)
    const span = (q, e) => { const s = { a: Infinity, b: -Infinity, near: Infinity, far: -Infinity }; for (const v of q) { const t = (v[0] - e.a[0]) * e.d[0] + (v[1] - e.a[1]) * e.d[1], d = -((v[0] - e.a[0]) * e.n[0] + (v[1] - e.a[1]) * e.n[1]); s.a = Math.min(s.a, t); s.b = Math.max(s.b, t); s.near = Math.min(s.near, d); s.far = Math.max(s.far, d); } return s; };
    // hidden: less than 300 of the way from the thing to that line is free for a tape
    const hidden = (e, own) => {
      const me = span(pts, e), wide = me.b - me.a, cuts = rooms.filter((y) => y !== own).map((y) => span(wallsOf(y), e)).filter((r) => r.far <= me.near + 60 && r.near > -400 && r.far > 0).map((r) => [Math.max(r.a, me.a), Math.min(r.b, me.b)]).filter((r) => r[1] > r[0]).sort((x, y) => x[0] - y[0]);
      let free = wide, to = me.a;
      for (const [a, b] of cuts) { free -= Math.max(0, b - Math.max(a, to)); to = Math.max(to, b); }
      return cuts.length > 0 && free < Math.min(300, wide / 2);
    };
    const out = walls.filter((x) => x.line || !hidden(x.e));
    for (const y of rooms) wallsOf(y).forEach((_, k) => {
      const i = y.id + ':' + k, e = roomFace(P, i), me = span(pts, e), on = Math.min(me.b, e.len) - Math.max(me.a, 0);
      if (me.near < -60 || on < Math.min(200, (me.b - me.a) / 2) || hidden(e, y)) return;
      out.push({ i, d: Math.round(me.near), e, inside: true, full: me.a > -300 && me.b < e.len + 300, room: true });
    });
    return out;
  }
  /* 7.0.0 ("a person on a roof knows front, right, rear and left"): a wall of w by the side it is on, as the house is seen from the road: "rear wall". With the number it has on the model only
     where two walls of this outline are on one side (an L, a T, a U): "right wall 2". line: there is no wall, the roof goes on: "rear side". Every title, label and sentence that names a wall
     asks here. theWall: inside a sentence ("the rear wall", but "right wall 2"); wallTag: on a screen whose model shows the numbers ("3 Rear"); wallBoth: in the document, which the
     installer reads beside the plan ("Wall 3, rear"); wallsName: several ("front and rear walls", "all walls") */
  const wayOf = (w, n) => wayWord(w.way || G.edge(w.poly, 0).n, n);          // the side a normal of w looks to
  const sidesOf = (w) => w.sided || (w.sided = w.poly.map((_, i) => wayOf(w, G.edge(w.poly, i).n)));
  const twice = (w, i) => sidesOf(w).filter((x) => x === sidesOf(w)[i]).length > 1;
  function wallName(w, i, line) {
    if (typeof i === 'string') { const y = roomOf(w, i); return y ? bareName(y.label) : 'room'; }
    const word = w && w.poly && w.poly[i] ? sidesOf(w)[i] : '', k = line ? 'side' : 'wall';
    return !word ? k + ' ' + (i + 1) : word + ' ' + k + (twice(w, i) ? ' ' + (i + 1) : '');
  }
  const theWall = (w, i, line) => { const t = wallName(w, i, line); if (typeof i === 'string') return theName(t); return /\d$/.test(t) ? t : 'the ' + t; };
  const upper = (t) => t.charAt(0).toUpperCase() + t.slice(1);
  const wallTag = (w, i) => (typeof i === 'string' ? upper(wallName(w, i)) : (i + 1) + ' ' + upper(sidesOf(w)[i]));
  const wallBoth = (w, i, line) => (typeof i === 'string' ? upper(wallName(w, i)) : (line ? 'Side ' : 'Wall ') + (i + 1) + ', ' + sidesOf(w)[i]);
  function wallsName(w, list) {
    if (list.length === w.poly.length) return 'all walls';
    if (list.length < 2 || list.some((i) => twice(w, i))) return list.map((i) => wallName(w, i)).join(', ').replace(/, ([^,]*)$/, ' and $1');
    return list.map((i) => sidesOf(w)[i]).join(', ').replace(/, ([^,]*)$/, ' and $1') + ' walls';
  }
  // what a distance d (wallDists, fromWalls) is taken from, by its name; P: the roof it is on (refOf), or our house for a building beside it
  // (the roof of a headroom has no parapet: a distance on it is taken from its edge, "From the right wall" was read as the wall of the house)
  const onEdge = (t, i, P) => (typeof i === 'number' && P && P.parent && !P.par && P.kind !== 'part' && P.kind !== 'floor' ? t.replace('wall', 'edge') : t);
  const sideName = (d, P) => onEdge(theWall(P, d.i, d.line), d.i, P);
  const refOf = (W, w) => (w && w.parent ? W.by.get(w.parent) : W.home);
  /* where there is little room, 87 px in a cell at 360 px: under Position a distance has the name of its wall alone, "Rear wall", "Right wall 2", of a building beside the house "Gap, rear", "Gap, right 2" (sideCell);
     several walls: "all walls", "right wall 2", "front, right", "3 walls" (wallsCell) */
  const sideOnly = (w, i) => wallName(w, i).replace(' wall', '');
  const sideCell = (d, P) => (d.inside === false ? 'Gap, ' + sideOnly(P, d.i) : upper(onEdge(wallName(P, d.i, d.line), d.i, P)));
  const wallsCell = (w, list) => (list.length === w.poly.length ? 'all walls' : list.length > 2 ? list.length + ' walls' : list.length < 2 ? wallName(w, list[0]) : list.map((i) => sideOnly(w, i)).join(', '));
  /* the full name of a distance, one and the same on Next, in the title of the pad and in the run: "From the rear wall to the water tank"; of a building beside the house "Gap, left neighbour to left wall"; of what
     stands further off "Distance, house to tree". One line of the pad at 360 px, with the longest names there are */
  /* 7.0.0 (the third improvement round): the line where the part in use ends before the roof does. On a roof that two owners share it is the line between them, and is called so */
  const endWord = (plan) => (plan && plan.used === 'shared' ? 'dividing line' : 'end of the area in use');
  const bareName = (label) => (/\d$/.test(label) ? label : low(label));
  const distName = (d, P, label) => (d.inside === false ? 'Gap, ' + bareName(label) + ' to ' + wallName(P, d.i, d.line) : 'From ' + sideName(d, P) + ' to ' + theName(label));
  const farName = (label) => 'Distance, house to ' + bareName(label), dirName = (label) => 'Direction, ' + bareName(label);
  /* 7.0.0: a roof as it was measured, for everything that prints a length, an area or a wall of it (the coordinator, 27 Dec: the document of a part of a terrace printed the roof as it is
     DRAWN past that part): { poly, inside (measured inside its parapet), area, part, sides: [{ i, e, len, goes }] }. Of a part of a roof (w.cont) it is the part, by its own sides. Where
     the roof goes on past a side (goes) there is no edge: that side is named and its length is never printed */
  function measured(w) {
    const part = !!(w.part && w.cont), poly = part ? w.part : w.ins ? w.inner : w.poly;
    // (the fourth improvement round: the lengths as they were typed, and the diagonal of a slanted roof: without it its four sides are no shape, and it stood nowhere in the document)
    const N = !part && w.b && w.b.pts && poly.length === w.b.pts.length ? partsOf(w.b) : null, v = N && N.k === 'quad' && N.v.slice(0, 4).every((x, i) => Math.abs(G.edge(poly, i).len - x) <= 2.5) ? N.v : null;
    return { poly, part, inside: !!w.ins, area: Math.abs(G.area(poly)), diag: v ? { a: poly[0], b: poly[2], len: v[4], known: !!N.t[4] } : null, sides: poly.map((_, i) => { const e = G.edge(poly, i); return { i, e, len: v ? v[i] : e.len, goes: !!(part && w.cont[i]) }; }) };
  }
  /* the same for any outline against any reference outline (inside it, or outside it) */
  function distsFrom(pts, ref, inside, part, o) {
    const n = ref.length;
    let out = [];
    for (let i = 0; i < n; i++) {
      // 7.0.0: where the roof goes on, from the line where the part we use ends (line: a person measures from the walls first)
      const line = !!(part && part.cont[i]), e = G.edge(line ? part.part : ref, i);
      // inside the parent: the distance inward from the wall; outside (a neighbour): the gap out from our wall
      let d = Infinity;
      for (const v of pts) {
        const s = (v[0] - e.a[0]) * e.n[0] + (v[1] - e.a[1]) * e.n[1];
        d = Math.min(d, inside ? -s : s);
      }
      // only walls the block actually faces count. Inside (6.3.1): it stands in front of the wall's own
      // length and on its inner side; on an L-shaped roof the inner corner walls were taken for columns
      // beyond their ends, and the PDF printed "wall 4: -1,340"
      const tol = inside ? 300 : 2000;
      let near = false, full = true;
      for (const v of pts) { const t = (v[0] - e.a[0]) * e.d[0] + (v[1] - e.a[1]) * e.d[1]; if (t > -tol && t < e.len + tol) near = true; else full = false; }
      // full: the whole block stands in front of the wall, so every point is measured square from it.
      // A mumty flush with the house's outer wall stands over the parapet (d down to minus its
      // thickness, shown as 0); further past the wall's inner face it is beyond that wall
      if (near && (!inside || d > -400)) out.push(line ? { i, d: Math.round(d), e, inside, full, line } : { i, d: Math.round(d), e, inside, full });
    }
    if (!inside) {
      // a building outside ours: the gap to the one wall of ours it faces
      const best = out.filter((x) => x.d > -50).sort((a, b) => a.d - b.d)[0];
      return best ? [best] : [];
    }
    if (o && o.P) out = inSight(out, pts, o.P, o.not);
    // the nearest wall that the whole block faces comes before a nearer one it faces only in part (the
    // inner corner of an L): a mason measures square from a wall that runs past every column.
    // 7.0.0: first of all the walls the person measured from: he typed 1,300 from the front, and 1,050 from the rear stood on the model
    const rank = (x) => (x.line ? 2 : x.room && o && o.last ? 1 : 0), typed = (x) => (o && o.known && o.known.includes(x.i) ? 0 : 1);
    out.sort((a, b) => rank(a) - rank(b) || typed(a) - typed(b) || (a.full === b.full ? a.d - b.d : a.full ? -1 : 1));
    const first = out[0];
    if (!first) return [];
    const second = out.find((x) => Math.abs(x.e.d[0] * first.e.d[0] + x.e.d[1] * first.e.d[1]) < 0.5);
    return second ? [first, second] : [first];
  }

  /* 7.0.0 (the third improvement round: one distance corrected, and Front wall and Left wall had changed places: the second correction went into the wrong box): the two distances of a card in one order, whichever
     is the shorter: along the depth of the house (front, rear), then along its width. H: the outline whose first wall is the front */
  const onCard = (ds, H) => { const q = H && (H.poly || H), e = q && q.length > 1 ? G.edge(q, 0).d : null, k = (d) => (e && d.e && Math.abs(d.e.d[0] * e[0] + d.e.d[1] * e[1]) < 0.5 ? 1 : 0); return e ? ds.slice().sort((a, b) => k(a) - k(b)) : ds; };

  /* ---------- 6.5: two solid things never share the same space ---------- */
  /* what stands on a surface without taking its space from others: a keep free area, a duct, a shed or a
     bamboo shade over things, a balcony or a chajja on a wall */
  // (6.18.2: a thing mounted on the parapet stands on the wall, not on the roof: it takes no room there)
  const soft = (w) => w.shape === 'zone' || w.shape === 'hole' || w.shape === 'sheet' || w.kind === 'powerline' || !!(w.b && (w.b.att || w.b.mount === 'par'));
  /* 6.14 (Bharat, 11 Dec: "duct tank an other object s are passig through walls"): a duct takes no space from other
     things (legs may stand on its cover) but is an opening in the slab, so it stays inside the walls round the roof */
  const walled = (w) => w.shape === 'hole';
  /* the space a block takes on what it stands on: a tree only its trunk (its crown is up high) */
  /* 6.14.1: under a parapet on the chajja edge a building takes the room of its walls (w.body), not of its roof */
  const wallsOf = (w) => w.body || w.poly;
  /* how far a thing may reach on the roof of P: a thing inside the inside face of the parapet, a room (a mumty, a room, a
     floor, a part floor) up to the outer face of the walls. 6.14.3 (open point 313; Bharat, 17 Dec: "idk just fix it"):
     where the parapet stands on the chajja edge, a room stands over the walls below (P.body), never on the chajja: its
     walls are brick, and a chajja is a cantilever */
  // 7.0.0: past the part we use a thing may stand as far off as it does: the roof goes on under it (goesOn)
  const limitOf = (P, room) => (P.cont ? (room ? P.far : P.farIn) : room ? P.body || P.poly : P.inner);
  const bodyOf = (w) => (w.shape === 'tree' ? G.circle(w.c[0], w.c[1], Math.max(150, Math.min(400, ((w.b && w.b.d) || 4000) * 0.06)), 12) : wallsOf(w));
  /* what a block with the outline `poly` would clash with if it stood on `on` (a block id, or null for
     the ground): { wall: P } past the walls round the roof (a room may stand up to the outer face, a thing
     inside the inside face of the parapet), { block } another solid block on the same surface, or null.
     Touching is allowed. skip: ids that move with it. */
  function clash(W, poly, on, skip, o) {
    o = o || {};
    const P = on ? W.by.get(on) : null;
    const q = G.ccw(poly.map((v) => v.slice()));
    if (P && P.shape === 'prism' && !G.inside(q, limitOf(P, o.room), 5)) return { wall: P };
    const small = G.inset(q, 10) || q, bb = G.bbox(small);
    // 6.14.1: footprints it must keep clear of whatever they are (a copy of a duct and its original: a duct takes no
    // room from other things, but two ducts in one place are one duct)
    if (o.clear) for (const c of o.clear) if (G.bbOverlap(G.bbox(c.poly), bb) && G.overlap(c.poly, small)) return { block: c.w };
    if (o.wallsOnly) return null;
    for (const B of W.list) {
      if ((skip && skip.includes(B.id)) || (B.parent || null) !== (on || null) || soft(B)) continue;
      if (!G.bbOverlap(B.bb, bb)) continue;
      if (G.overlap(bodyOf(B), small)) return { block: B };
    }
    return null;
  }
  /* 6.14.1 (Bharat, 15 Dec: "the duct is going out side the wall ... these things here on the roof when colliding with
     parapet should stay inside"): one check for every change of an outline.
     pastWall: how far a footprint reaches past a limit and over which of its walls: { i, by } or null.
     misfit: what is wrong with where a block stands in this world: null, or { wall: P, i, by } (past the walls round
     the roof it stands on; a room up to the outer face, a thing inside the inside face of the parapet), { block: B }
     (in the place of another solid thing), { kid: K } (a thing that stands on it is no longer inside it). */
  function pastWall(limit, poly) {
    let best = null;
    for (const q of poly) {
      if (G.inPoly(limit, q[0], q[1])) continue;
      const at = onWall(limit, q);
      if (!best || at.d > best.by) best = { i: at.i, by: at.d };
    }
    return best && best.by > 5 ? { i: best.i, by: Math.round(best.by) } : null;
  }
  const kidsOf = (W, w) => { const out = []; const go = (x) => { for (const id of x.kids || []) { const k = W.by.get(id); if (k) { out.push(id); go(k); } } }; go(w); return out; };
  function misfit(W, w) {
    if (!w || w.virtual || !w.b || w.b.att || w.b.mount === 'par') return null;
    const P = w.parent ? W.by.get(w.parent) : null, foot = wallsOf(w);
    if (!soft(w) || walled(w)) {
      const c = clash(W, foot, w.parent, [w.id].concat(kidsOf(W, w)), { room: !!w.k.room, wallsOnly: soft(w) });
      if (c && c.wall) { const pw = pastWall(limitOf(P, w.k.room), foot); return { wall: P, i: pw ? pw.i : null, by: pw ? pw.by : null, below: !!(pw && w.k.room && P.body && P.pe && P.pe[pw.i]) }; }
      if (c) return c;
    }
    if (w.shape === 'prism' && !w.round) for (const id of w.kids) {
      const K = W.by.get(id);
      if (!K || K.virtual || K.b.att || K.b.mount === 'par' || (soft(K) && !walled(K))) continue;
      if (!G.inside(G.ccw(wallsOf(K).map((v) => v.slice())), limitOf(w, K.k.room), 5)) return { kid: K };
    }
    return null;
  }
  /* misfit in words, for a label, a pad and a card: "436 beyond the right wall", "overlapping the staircase headroom",
     "the water tank would no longer be on it" */
  function misfitText(bad, o) {
    if (!bad) return '';
    // 6.14.3: a room past the walls below, on the chajja of a wall whose parapet stands on the chajja edge
    if (bad.wall && bad.below) return o && o.short ? 'the sunshade of ' + theWall(bad.wall, bad.i) : U2(bad.by) + ' on the sunshade of ' + theWall(bad.wall, bad.i) + ', beyond the wall below';
    if (bad.wall) return bad.i != null ? (o && o.short ? theWall(bad.wall, bad.i) : U2(bad.by) + ' beyond ' + theWall(bad.wall, bad.i)) : 'beyond the edge of ' + theName(bad.wall.label);
    if (bad.block) return o && o.short ? theName(bad.block.label) : 'overlapping ' + theName(bad.block.label);
    if (bad.kid) return o && o.short ? theName(bad.kid.label) + ' on it' : theName(bad.kid.label) + ' would no longer be on it';
    return '';
  }
  const U2 = (mm) => String(Math.round(mm)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  /* the value nearest to `want` that still fits, between `good` (it fits) and `want`: bad(x) says what is wrong at x.
     { x, why }: why is null when `want` itself fits. The check lets a thing touch (5 mm into a wall, 10 into another
     thing): the value given is where it touches, a whole number, never past `good`. per: how much of the value moves
     an edge by one mm (1; 2 for a diameter). */
  function settle(good, want, bad, steps, per) {
    let why = bad(want);
    if (!why) return { x: want, why: null };
    let lo = good, hi = want;
    for (let k = 0; k < (steps || 14); k++) { const mid = (lo + hi) / 2, r = bad(mid); if (r) { hi = mid; why = r; } else lo = mid; }
    const tol = (why.wall ? 5 : why.block ? 10 : 0) * (per || 1), dir = Math.sign(want - good);
    let x = Math.round(lo - dir * tol);
    if ((x - good) * dir < 0) x = good;
    return { x, why };
  }
  /* every pair of solid blocks that share space on the same surface (a plan from before, a typed distance) */
  function overlaps(W) {
    const out = [];
    for (let i = 0; i < W.list.length; i++) {
      const a = W.list[i];
      if (soft(a)) continue;
      for (let j = i + 1; j < W.list.length; j++) {
        const b = W.list[j];
        if (soft(b) || (a.parent || null) !== (b.parent || null) || !G.bbOverlap(a.bb, b.bb)) continue;
        const pa = G.ccw(bodyOf(a).map((v) => v.slice())), pb = bodyOf(b);
        if (G.overlap(G.inset(pa, 10) || pa, pb)) out.push(a.area <= b.area ? [a, b] : [b, a]);
      }
    }
    return out;
  }
  /* a free place for a new block near where it was put, on the same surface: rings round the spot,
     nearest first. Returns [dx, dy], or null when there is none. */
  function freeSpot(W, poly, on, skip, o) {
    o = o || {};
    const P = on ? W.by.get(on) : null;
    const at = (dx, dy) => poly.map((v) => [v[0] + dx, v[1] + dy]);
    if (!clash(W, poly, on, skip, o)) return [0, 0];
    const span = P ? Math.hypot(P.bb[2] - P.bb[0], P.bb[3] - P.bb[1]) : o.reach || 30000;
    const step = o.step || 200;
    for (let r = step; r <= span; r += step) {
      const n = Math.max(12, Math.round((2 * Math.PI * r) / step));
      for (let k = 0; k < n; k++) {
        const a = (k / n) * Math.PI * 2, dx = Math.round(Math.cos(a) * r), dy = Math.round(Math.sin(a) * r);
        if (!clash(W, at(dx, dy), on, skip, o)) return [dx, dy];
      }
    }
    return null;
  }
  /* ---------- 6.5: where a thing around the house is, as it is measured on site ---------- */
  /* the compass bearing of a direction in the plan, and back (the plan's -y is W.faces + 180) */
  const bearingOf = (W, v) => G.norm360((Math.atan2(v[0], v[1]) * 180) / Math.PI + W.faces + 180);
  const vecOf = (W, b) => { const t = ((b - W.faces - 180) * Math.PI) / 180; return [Math.sin(t), Math.cos(t)]; };
  /* where the line from the middle of our house in the direction u leaves its outline */
  function exitOf(H, u) {
    const c = H.c, poly = H.poly, n = poly.length;
    let best = 0;
    for (let i = 0; i < n; i++) {
      const a = poly[i], b = poly[(i + 1) % n], e = [b[0] - a[0], b[1] - a[1]];
      const den = u[0] * e[1] - u[1] * e[0];
      if (Math.abs(den) < 1e-9) continue;
      const w = [a[0] - c[0], a[1] - c[1]];
      const t = (w[0] * e[1] - w[1] * e[0]) / den, s2 = (w[0] * u[1] - w[1] * u[0]) / den;
      if (t > 0 && s2 >= -1e-9 && s2 <= 1 + 1e-9 && t > best) best = t;
    }
    return [c[0] + u[0] * best, c[1] + u[1] * best];
  }
  /* 6.6: a thing around the house as it is measured on site (Bharat, 9 Dec: "where to stand on the roof
     ... and to count distance in any direction"): its distance is the gap from our house to its nearest
     side, in a straight line, the shortest there is (square to the wall it faces, or from the corner when
     it stands off a corner), as a tape or a map measures it; its direction is the compass bearing from the
     middle of our house to its middle, as read standing in the middle of the roof. { d, bearing }.
     (6.5 counted to its middle, along the line from the middle of the house.) */
  const gapOf = (H, poly) => (poly.length < 3 ? (G.inPoly(H.poly, poly[0][0], poly[0][1]) ? 0 : G.distToPoly(H.poly, poly[0])) : G.polyDist(H.poly, poly));
  function fromHouse(W, w) {
    const H = W.home;
    if (!H || !w) return null;
    const v = [w.c[0] - H.c[0], w.c[1] - H.c[1]], l = Math.hypot(v[0], v[1]);
    return { d: Math.round(gapOf(H, bodyOf(w))), bearing: l < 1 ? 0 : bearingOf(W, [v[0] / l, v[1] / l]) };
  }
  /* where the middle of w goes for a gap d from our house in the compass direction b from its middle: on
     that line, the first place where the gap is d */
  function atFromHouse(W, d, b, w) {
    const H = W.home;
    if (!H) return null;
    const u = vecOf(W, b), rel = w ? bodyOf(w).map((q) => [q[0] - w.c[0], q[1] - w.c[1]]) : [[0, 0]];
    const at = (t) => [H.c[0] + u[0] * t, H.c[1] + u[1] * t];
    const gap = (t) => { const c = at(t); return gapOf(H, rel.map((q) => [q[0] + c[0], q[1] + c[1]])); };
    const want = Math.max(1, d), e = exitOf(H, u);
    let lo = Math.hypot(e[0] - H.c[0], e[1] - H.c[1]), hi = lo + Math.max(want, 1000);
    if (gap(lo) >= want) lo = 0;
    for (let k = 0; k < 60 && gap(hi) < want; k++) hi += Math.max(want, 1000);
    for (let k = 0; k < 40; k++) { const mid = (lo + hi) / 2; if (gap(mid) >= want) hi = mid; else lo = mid; }
    const c = at(hi);
    return [Math.round(c[0]), Math.round(c[1])];
  }

  const HOW_ERR = { tape: 20, laser: 10, typed: 50, floors: 500, phone: 400, traced: 300, finger: 600 };

  /* 6.14.2 (open point 276): the building that stands against wall i of w all along where its chajja would be (no
     chajja is left on that wall), its label; null when the wall has room for a chajja. Worked out on the walls below,
     so that it holds for a parapet on the chajja edge too */
  function chajjaBlocked(w, W, i) {
    if (!w || !w.b || !w.b.ch || !(w.b.ch.out > 0)) return null;
    const w2 = Object.assign({}, w, { pe: null, body: null, poly: w.body || w.poly });
    chajjas(w2, W);
    const x = (w2.chCut || []).find((q) => q.i === i);
    return x && x.none ? x.by : null;
  }
  /* 7.0.0: the outline of a building beside wall i of our house (of the part we use on a roof-only plan): as long as the wall, `deep` from front to back, `gap` from it. b.side = { i, gap }
     keeps where it was put, so it goes with its wall when the wall is measured (keepSides); a hand on it gives it numbers of its own (sideFrom) */
  /* 7.0.0: the walls round a cut of the house: they meet at corners that point inwards, look at one and the same open corner, and are one side to a person on the roof. The walls of the cut that
     wall i belongs to, in their order; [i] for a wall of its own, and where the roof goes on past one of them */
  function cutOf(poly, i, cont) {
    const n = poly.length, inward = (k) => { const a = poly[k % n], b = poly[(k + 1) % n], c = poly[(k + 2) % n]; return (b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]) < -1e-6 * n && !(cont && (cont[k % n] || cont[(k + 1) % n])); };
    let s = i;
    for (let k = 1; k < n && inward((s + n - 1) % n); k++) s = (s + n - 1) % n;
    const out = [s];
    for (let k = s; out.length < n - 1 && inward(k); k = (k + 1) % n) out.push((k + 1) % n);
    return out;
  }
  /* the side of the house a wall is on, as one sees the house from the road: by the way it looks, against the way the front (wall 1) looks */
  function sideWord(poly, i) { return wayWord(G.edge(poly, 0).n, G.edge(poly, i % poly.length).n); }
  // the same for anything that looks a way n on the site: a door, a wall of a room on the roof
  function sideOfWay(W, n) { return W.house && W.house.poly ? wayWord(G.edge(W.house.poly, 0).n, n) : 'front'; }
  function wayWord(a, b) {
    const t = (Math.atan2(a[0] * b[1] - a[1] * b[0], a[0] * b[0] + a[1] * b[1]) * 180) / Math.PI;
    return Math.abs(t) <= 45 ? 'front' : Math.abs(t) >= 135 ? 'rear' : t > 0 ? 'right' : 'left';
  }
  /* 7.0.0 (the fourth improvement round: a neighbour that adjoins along the rear 8 m of our side only: its length was typed ten times, taken, and stood as long as our wall again; 85% solar access in place of 93%):
     its own numbers. own = { len: along our wall (none: as long as the wall), off: from our front corner, at the front and the rear from our left one (under 0: it begins before that corner) } */
  const toCorner = (poly, i) => /^(left|rear)$/.test(sideWord(poly, i));   // (the outline runs toward that corner at the left and at the rear, away from it at the front and at the right)
  const cornerWord = (poly, i) => (/^(left|right)$/.test(sideWord(poly, i)) ? 'front' : 'left');
  function besideWall(W, i, gap, deep, own) {
    const H = W.home;
    if (!H || !(H.poly || [])[i]) return null;
    const e = G.edge(H.poly, i), at = (s, d) => [e.a[0] + e.d[0] * s + e.n[0] * d, e.a[1] + e.d[1] * s + e.n[1] * d];
    // 7.0.0: in the cut of an L, a T or a U a building fills that corner and no more (it stood 9 m deep before: on the road, in our own house, two of them in one place)
    const cut = cutOf(H.poly, i, H.cont), alone = !!own && (own.len > 0 || !!own.off);
    if (cut.length > 1 && !alone) {
      const n = H.poly.length, pts = cut.map((k) => H.poly[k]).concat([H.poly[(cut[cut.length - 1] + 1) % n]]).map((v) => v.slice()), back = pts.slice().reverse();
      // (reversed it runs as every outline does: the walls of the cut are all its edges but the last, which is the open one)
      const q = gap > 0 ? G.insetEdges(back, back.map((_, k) => (k < back.length - 1 ? gap : 0))) : back;
      if (q && G.area(q) > 1e6) return G.round(q);
    }
    const L = alone && own.len > 0 ? own.len : e.len, o = (alone && own.off) || 0, s0 = toCorner(H.poly, i) ? e.len - o - L : o, s1 = s0 + L;
    return G.round(G.ccw([at(s0, gap || 0), at(s1, gap || 0), at(s1, (gap || 0) + (deep || 9000)), at(s0, (gap || 0) + (deep || 9000))]));
  }
  /* those numbers of a building that a hand has put or stretched, read from where it stands: { i, gap, deep, len, off }, len and off only where it is not as long as the wall. null: it does not stand along wall i,
     or its outline is no rectangle square to it; it is then on its own */
  function sideFrom(W, pts, i) {
    const H = W.home, e = H && (H.poly || [])[i] ? G.edge(H.poly, i) : null, q = e && pts && pts.length === 4 && isRect(pts) ? G.ccw(pts) : null;
    if (!q) return null;
    const d = G.edge(q, 0).d, c = Math.abs(d[0] * e.d[0] + d[1] * e.d[1]);
    if (c > 0.002 && c < 0.99999) return null;
    const s = q.map((v) => (v[0] - e.a[0]) * e.d[0] + (v[1] - e.a[1]) * e.d[1]), g = q.map((v) => (v[0] - e.a[0]) * e.n[0] + (v[1] - e.a[1]) * e.n[1]), s0 = Math.min(...s), s1 = Math.max(...s), gap = Math.min(...g);
    if (gap < -30 || s1 < 300 || s0 > e.len - 300) return null;
    const out = { i, gap: Math.max(0, Math.round(gap)), deep: Math.round(Math.max(...g) - gap) };
    return Math.abs(s0) < 3 && Math.abs(s1 - e.len) < 3 ? out : Object.assign(out, { len: Math.round(s1 - s0), off: Math.round(toCorner(H.poly, i) ? e.len - s1 : s0) });
  }
  /* 7.0.0: the outline of a house changed to one with other walls (a corner cut out of it, or drawn again): for each new wall the old one it comes from (it looks the same way and has moved the
     least), -1 for a new wall. Two walls on the line of one old wall (the front of a U) both come from it */
  function wallsFrom(old, now) {
    const A = G.ccw(old).map((_, i, q) => G.edge(q, i)), B = G.ccw(now).map((_, i, q) => G.edge(q, i)), pairs = [];
    A.forEach((x, i) => B.forEach((y, j) => {
      if (x.n[0] * y.n[0] + x.n[1] * y.n[1] < 0.9) return;
      const s = [y.a, y.b].map((v) => (v[0] - x.a[0]) * x.d[0] + (v[1] - x.a[1]) * x.d[1]), over = Math.min(Math.max(...s), x.len) - Math.max(Math.min(...s), 0), off = Math.abs(((y.a[0] + y.b[0]) / 2 - x.a[0]) * x.n[0] + ((y.a[1] + y.b[1]) / 2 - x.a[1]) * x.n[1]);
      if (over > 0) pairs.push({ i, j, off: Math.round(off / 50), over });
    }));
    pairs.sort((p, q) => p.off - q.off || q.over - p.over);
    const from = B.map(() => -1), used = new Set();
    for (const p of pairs) if (from[p.j] < 0 && (!used.has(p.i) || p.off < 2)) { from[p.j] = p.i; used.add(p.i); }
    return from;
  }
  /* and what was said of a wall goes with it: its parapet or railing, its sunshade, that the roof goes on there, what stands beside it, what a thing on the roof is measured from. Before, the
     building at the right side stood in the corner that was cut out at the front right, for it was "at wall 2" */
  function reWall(plan, id, oldPts) {
    const b = plan.blocks.find((x) => x.id === id), H = houseBlock(plan);
    if (!b || !b.pts || !oldPts) return null;
    const from = wallsFrom(oldPts, b.pts), n0 = oldPts.length, list = (o, k, none) => { if (!o || !Array.isArray(o[k])) return; const l = o[k].length === n0 ? from.map((i) => (i < 0 ? none : o[k][i])) : []; if (l.some((v) => v != null && v !== 0)) o[k] = l; else delete o[k]; };
    list(b.par, 'hs', null); list(b.par, 'ts', null); list(b.par, 'ks', null); list(b, 'cont', 0);
    if (b.ch && Array.isArray(b.ch.es)) { if (b.ch.es.length === n0) b.ch.es = from.map((i) => (i < 0 ? 1 : b.ch.es[i])); else delete b.ch.es; }
    for (const x of plan.blocks) if (x.on === id && x.m && x.m.at) { const at = x.m.at.map((i) => (typeof i === 'string' ? i : from.indexOf(i))).filter((i) => typeof i === 'string' || i >= 0); x.m = Object.assign({}, x.m); if (at.length) x.m.at = at; else delete x.m.at; }
    if (H && H.id === id) {
      const was = (plan.site && plan.site.sides) || [];
      if (was.length) plan.site.sides = from.map((i, wall) => { const s = was.find((y) => y && y.wall === i); return i >= 0 && s ? Object.assign({}, s, { wall }) : null; }).filter(Boolean);
      for (const x of plan.blocks) if (x.side && !x.on) { const j = from.indexOf(x.side.i); if (j >= 0) x.side = Object.assign({}, x.side, { i: j }); else delete x.side; }
    }
    return from;
  }
  /* 7.0.0: how far past the part in use the roof is drawn at a side where it goes on (goesOn), but for the block `but`; 0 at a real wall */
  function reachOf(plan, W, i, but) {
    const H = W.house;
    if (!H || !H.cont || !H.cont[i]) return 0;
    return goesOn(but ? Object.assign({}, plan, { blocks: plan.blocks.filter((b) => b.id !== but) }) : plan, W, Object.assign({}, H, { poly: H.part }), H.cont).by[i];
  }
  /* was: the plan before the change (its JSON, as the app keeps it for Undo). A building whose outline a hand has changed (stretched, a corner or a wall edited, moved) has the numbers it stands at then; every other
     one goes with our wall */
  function keepSides(plan, S, was) {
    const had = was && /"side":/.test(was) ? JSON.parse(was).blocks : null, before = (b) => { const x = had && had.find((y) => y.id === b.id); return x && x.side && x.pts && JSON.stringify(x.pts) !== JSON.stringify(b.pts) && (!b.side || JSON.stringify(b.side) === JSON.stringify(x.side)) ? x : null; };
    if (!plan.blocks.some((b) => b.pts && !b.on && (b.side || (had && before(b))))) return 0;
    const W = world(plan, S);
    let n = 0;
    for (const b of plan.blocks) {
      if (!b.pts || b.on) continue;
      const x = before(b), by = x && (sideFrom(W, b.pts, x.side.i) || sideFrom(W, b.pts, ((W.home && onWall(W.home.poly, G.centroid(b.pts))) || { i: -1 }).i));
      // (what the hand has changed is not measured any more)
      if (x) { if (b.m && (!by || (by.off || 0) !== (x.side.off || 0))) { b.m = Object.assign({}, b.m); delete b.m.off; } if (by) b.side = by; else delete b.side; }
      if (!b.side) continue;
      // 7.0.0: a building beyond a side where the roof goes on stands at the end of the roof as it is drawn until somebody types how far it is (it stood in that roof before); side.auto: that
      // distance is the app's own. The side turned into an edge again: it adjoins, as at any wall
      const goes = !!(W.house && W.house.cont && W.house.cont[b.side.i]), typed = !!(b.m && b.m.pos);
      if (goes && !typed) { const r = reachOf(plan, W, b.side.i, b.id); if (r !== b.side.gap || !b.side.auto) b.side = Object.assign({}, b.side, { gap: r, auto: 1 }); }
      else if (b.side.auto) { b.side = Object.assign({}, b.side, typed ? {} : { gap: 0 }); delete b.side.auto; }
      const deep = G.edge(G.ccw(b.pts), 1).len, old = G.ccw(b.pts), pts = besideWall(W, b.side.i, b.side.gap, b.side.deep || deep, b.side);
      if (!pts || pts.every((v, k) => old.some((q) => Math.hypot(q[0] - v[0], q[1] - v[1]) < 2))) continue;
      const c0 = G.centroid(old), c1 = G.centroid(pts), ids = descendants(plan, b.id);
      if (ids.length) moveBy(plan, ids, Math.round(c1[0] - c0[0]), Math.round(c1[1] - c0[1]));
      b.pts = pts; n++;
    }
    return n;
  }
  /* 7.0.0: the facing of the house set or corrected. A thing around it that was placed by its compass direction keeps that direction (b.dir = { d (from the house), b (the bearing) }):
     before, a tree read at 140 degrees stood at 160 after the facing went from 180 to 200, and nothing said so. What was placed against a wall stays at its wall */
  function setFaces(plan, v, S) {
    plan.site.faces = v == null ? null : G.norm360(v);
    let W = null, n = 0;
    for (const b of plan.blocks) {
      if (!b.dir || b.on) continue;
      W = W || world(plan, S);
      const w = W.by.get(b.id), at = w && atFromHouse(W, b.dir.d, b.dir.b, w);
      if (!at) continue;
      const dir = b.dir;
      moveBy(plan, [b.id].concat(descendants(plan, b.id)), at[0] - w.c[0], at[1] - w.c[1]);
      b.dir = dir; n++;
    }
    return n;
  }
  /* 7.0.0: how far a thing stands from wall i of what it stands on (its inside face; the line where the roof goes on), or a building from our house: mm, below zero past it */
  function gapTo(W, w, i) {
    const P = w.parent ? W.by.get(w.parent) : null, ref = P ? null : W.home && W.home.id !== w.id ? W.home.poly : null, e = P ? refEdge(P, i) : ref && ref[i] ? G.edge(ref, i) : null;
    if (!e) return null;
    let d = Infinity;
    for (const v of w.poly) { const s = (v[0] - e.a[0]) * e.n[0] + (v[1] - e.a[1]) * e.n[1]; d = Math.min(d, P ? -s : s); }
    return { i, d, e, inside: !!P };
  }
  /* 7.0.0: does wall i of the roof still face the thing w on it: a tape runs square from the one to the other */
  function faces(W, w, i) {
    const g = gapTo(W, w, i);
    if (!g || !g.inside || g.d <= -400) return false;
    const t = w.poly.map((v) => (v[0] - g.e.a[0]) * g.e.d[0] + (v[1] - g.e.a[1]) * g.e.d[1]);
    return Math.max(...t) > 0 && Math.min(...t) < g.e.len;
  }
  /* 7.0.0: a thing put at its distances from one wall or from two that cross: at [{ i, d }]. Its size may have changed just before: it then grows away from the walls it is measured
     from, and a true size is never refused because it was typed before the place. What stands on it goes along. The distances it had: heldBy */
  function holdTo(plan, S, id, at) {
    const W = world(plan, S), w = W.by.get(id);
    if (!w || !at || !at.length) return false;
    const g = at.map((x) => Object.assign({ to: x.d }, gapTo(W, w, x.i))).filter((x) => x.e), a = g[0], b = a && g.find((x) => Math.abs(x.e.n[0] * a.e.n[1] - x.e.n[1] * a.e.n[0]) > 0.2);
    if (!a) return false;
    // the way in from a wall on a roof, out from it beside the house
    const u = (x) => (x.inside ? [-x.e.n[0], -x.e.n[1]] : x.e.n), ra = a.to - a.d, ua = u(a);
    let t = [ua[0] * ra, ua[1] * ra];
    if (b) { const ub = u(b), rb = b.to - b.d, det = ua[0] * ub[1] - ua[1] * ub[0]; t = [(ra * ub[1] - rb * ua[1]) / det, (ua[0] * rb - ub[0] * ra) / det]; }
    if (Math.hypot(t[0], t[1]) < 0.5) return true;
    const x = plan.blocks.find((y) => y.id === id), keep = { dir: x.dir, side: x.side };
    moveBy(plan, [id].concat(descendants(plan, id)), Math.round(t[0]), Math.round(t[1]));
    if (keep.side) x.side = keep.side;
    return true;
  }
  /* 7.0.0: what is measured from the wall of a room goes along when that room gets its true size or its true place. leaning: every such thing with its distances, before the change; lean: put at them again after it.
     Not when the room was turned, drawn anew or taken away, and not what was moved by the change itself */
  function leaning(plan, S) {
    const has = plan.blocks.filter((b) => b.on && b.m && b.m.at && b.m.at.some((i) => typeof i === 'string'));
    if (!has.length) return null;
    const W = world(plan, S);
    return has.map((b) => { const w = W.by.get(b.id); return w && { id: b.id, c: w.c, at: b.m.at.map((i) => { const g = gapTo(W, w, i); return g && { i, d: g.d, n: g.e.n }; }).filter(Boolean) }; }).filter(Boolean);
  }
  function lean(plan, S, was) {
    let n = 0;
    // (a tank beside a room beside the upper floor: in turn, until nothing moves)
    for (let k = 0, had = -1; k < 4 && n !== had; k++) { had = n; for (const x of was || []) {
      const W = world(plan, S), w = W.by.get(x.id);
      if (!w || Math.hypot(w.c[0] - x.c[0], w.c[1] - x.c[1]) > 1) continue;
      const now = x.at.map((a) => ({ a, g: gapTo(W, w, a.i) })).filter((y) => y.g && y.g.e.n[0] * y.a.n[0] + y.g.e.n[1] * y.a.n[1] > 0.99);
      if (now.some((y) => typeof y.a.i === 'string' && Math.abs(y.g.d - y.a.d) > 1)) { holdTo(plan, S, x.id, now.map((y) => ({ i: y.a.i, d: y.a.d }))); n++; }
    } }
    return n;
  }
  /* the two distances the card of a thing names, to be held while something else of it changes */
  const heldBy = (W, w) => (w && w.parent && !(w.b && w.b.att) ? wallDists(W, w).slice(0, 2).map((d) => ({ i: d.i, d: d.d })) : []);
  /* 7.0.0: the walls a thing on a roof is measured from (b.m.at): each distance that was typed (wall i now) and each wall it stands against. Its place is known (b.m.pos) when two of them
     cross. One distance typed and the other skipped is half a place: the other one stays on the list of what is not measured. Beside the house one distance is all there is */
  const crosses = (a, b) => Math.abs(a.n[0] * b.n[1] - a.n[1] * b.n[0]) > 0.2;
  function measuredFrom(plan, S, id, i) {
    const W = world(plan, S), w = W.by.get(id), b = plan.blocks.find((x) => x.id === id), P = w && w.parent ? W.by.get(w.parent) : null;
    if (!b) return;
    if (!P || !P.inner) { b.m = Object.assign({}, b.m, { pos: 1 }); return; }
    const e = (k) => refEdge(P, k), at = ((b.m && b.m.at) || []).filter((k) => k !== i && e(k)).concat(i == null ? [] : i);
    for (const z of wallDists(W, w)) if (Math.abs(z.d) <= 30 && !at.includes(z.i)) at.push(z.i);
    b.m = Object.assign({}, b.m, { at });
    if (at.some((k) => at.some((j) => j !== k && crosses(e(k), e(j))))) b.m.pos = 1;
  }
  /* the wall that crosses wall i and whose distance is known for the thing w: that number stays as it is when the one from wall i is typed. null: none is known */
  function crossing(W, w, i) {
    const m = (w.b && w.b.m) || {}, all = wallDists(W, w), g0 = gapTo(W, w, i);
    if (!g0) return null;
    const list = (m.at || []).map((k) => gapTo(W, w, k)).concat(all.filter((z) => Math.abs(z.d) <= 30), m.pos ? all : []);
    const g = list.find((x) => x && x.i !== i && crosses(x.e, g0.e));
    return g ? { i: g.i, d: g.d } : null;
  }
  /* 7.0.0: a floor on a part of the roof of P, at its wall i: as long as that wall, `depth` deep on its own roof, flush with the walls below. Its outline is typed inside its own
     parapet (t thick; 0 none), as every roof of ours. null when the depth leaves nothing */
  function upperAt(P, i, depth, t) {
    const e = G.edge(P.poly, i), back = G.clipHalf(G.ccw(P.poly.map((v) => v.slice())), e.a, [-e.n[0], -e.n[1]], depth + 2 * (t || 0));
    if (back.length < 3) return null;
    const pts = G.inset(G.tidy(G.ccw(back)), t || 0);
    if (!pts || Math.abs(G.area(pts)) < 1e6) return null;
    // its wall 1 looks the way wall 1 below does
    const d = G.edge(P.poly, 0).d, to = pts.map((_, k) => { const x = G.edge(pts, k); return x.d[0] * d[0] + x.d[1] * d[1]; }), k0 = to.indexOf(Math.max(...to));
    return G.round(pts.slice(k0).concat(pts.slice(0, k0)));
  }
  /* 7.0.0: columns left for a floor to come: a grid of them, nx along the roof by ny deep, sx and sy from middle to middle, the first with its middle at `at`. Each is a block of its own
     (our columns stand between them); b.set is the id of the first: they are moved and taken away together */
  function stubGrid(plan, on, at, o) {
    const ids = [], a = o.a || 0;
    for (let j = 0; j < (o.ny || 1); j++) for (let i = 0; i < (o.nx || 1); i++) {
      const q = G.rot([at[0] + i * (o.sx || 3000), at[1] + j * (o.sy || 3000)], at, a), b = makeBlock(plan, 'stub', q, { on, l: o.l, w: o.w, h: o.h, a });
      plan.blocks.push(b); ids.push(b.id);
    }
    if (ids.length > 1) for (const b of plan.blocks) if (ids.includes(b.id)) b.set = ids[0];
    return ids;
  }
  /* 7.0.0 (the fifth improvement round: six AC units in a row by the parapet, one tap each, and seven of the ten numbers the plan asked for were theirs). b.like: the thing a copy was made from, the first of them. */
  const firstOf = (b) => (b.pts ? b.pts[0] : [b.cx, b.cy]);
  const sameForm = (a, b) => (a.pts && b.pts ? a.pts.length === b.pts.length && a.pts.every((v, i) => Math.hypot(v[0] - a.pts[0][0] - b.pts[i][0] + b.pts[0][0], v[1] - a.pts[0][1] - b.pts[i][1] + b.pts[0][1]) < 3) : !a.pts && !b.pts && Math.abs((a.d || 0) - (b.d || 0)) < 1);
  // the copies of one thing on one roof that still have one outline and one height, itself among them
  const likesOf = (plan, b) => plan.blocks.filter((x) => x.kind === b.kind && x.on === b.on && (x.like || x.id) === (b.like || b.id) && sameForm(x, b) && Math.abs((x.h || 0) - (b.h || 0)) < 1);
  /* a row of copies: in one line at one step, measured at one end only: { ids: from the last one that is measured to the far end, step } or null. One number, that of the far end, places them all */
  function rowOf(plan, b) {
    const l = likesOf(plan, b);
    if (l.length < 3) return null;
    let a = null, z = null, far = 0;
    for (const x of l) for (const y of l) { const p = firstOf(x), q = firstOf(y), d = Math.hypot(q[0] - p[0], q[1] - p[1]); if (d > far) { far = d; a = p; z = q; } }
    if (!(far > 0)) return null;
    const u = [(z[0] - a[0]) / far, (z[1] - a[1]) / far], at = l.map((x) => { const p = firstOf(x), v = [p[0] - a[0], p[1] - a[1]]; return { x, s: v[0] * u[0] + v[1] * u[1], off: Math.abs(v[0] * u[1] - v[1] * u[0]), m: !!(x.m && x.m.pos) }; }).sort((p, q) => p.s - q.s), step = far / (l.length - 1);
    if (at.some((q, i) => q.off > 5 || Math.abs(q.s - step * i) > 5)) return null;
    if (!at[0].m && at[at.length - 1].m) at.reverse();
    const k = at.findIndex((q) => !q.m);   // (the first that is not measured)
    return k > 0 && at.slice(k).every((q) => !q.m) && at.length - k >= 2 ? { ids: at.slice(k - 1).map((q) => q.x.id), step } : null;
  }
  /* those of a row between its two ends stand evenly: the far end has just been measured. Not where they would stand in each other */
  function spread(plan, ids) {
    const l = ids.map((id) => plan.blocks.find((x) => x.id === id)), a = l[0] && firstOf(l[0]), z = l[l.length - 1] && firstOf(l[l.length - 1]), n = l.length - 1;
    if (!a || !z || l.some((x) => !x)) return false;
    const d = [(z[0] - a[0]) / n, (z[1] - a[1]) / n], L = Math.hypot(d[0], d[1]);
    if (!L) return false;
    const pr = l[0].pts ? l[0].pts.map((v) => (v[0] * d[0] + v[1] * d[1]) / L) : [0, l[0].d || 0];
    if (L < Math.max(...pr) - Math.min(...pr)) return false;
    l.slice(1, -1).forEach((x, i) => { const p = firstOf(x), to = [a[0] + d[0] * (i + 1), a[1] + d[1] * (i + 1)]; moveBy(plan, [x.id].concat(descendants(plan, x.id)), to[0] - p[0], to[1] - p[1]); x.m = Object.assign({}, x.m, { pos: 1 }, l[n].m && l[n].m.at ? { at: l[n].m.at.slice() } : {}); });
    return true;
  }
  /* the size (what: 'size') or the height of one of them, just typed, is that of the others: off: where each of them stood from it before (its first corner) */
  function sameAs(plan, id, off, what) {
    const b = plan.blocks.find((x) => x.id === id); if (!b) return;
    for (const [k, d] of Object.entries(off)) {
      const x = plan.blocks.find((y) => y.id === k); if (!x || x === b) continue;
      x.m = Object.assign({}, x.m);
      const mark = (q) => { if (b.m && b.m[q]) x.m[q] = b.m[q]; };
      if (what === 'height') { x.h = b.h; mark('h'); }
      else if (b.pts) { x.pts = b.pts.map((v) => [v[0] + d[0], v[1] + d[1]]); for (const q of ['e0', 'e1', 'e2', 'e3']) mark(q); }
      else { x.d = b.d; mark('d'); }
      delete x.usual;
    }
  }
  const offsets = (plan, id, ids) => { const b = plan.blocks.find((x) => x.id === id), p = b && firstOf(b), o = {}; for (const k of ids) { const x = plan.blocks.find((y) => y.id === k); if (x && p && x !== b) { const q = firstOf(x); o[k] = [q[0] - p[0], q[1] - p[1]]; } } return o; };
  const mates = (plan, id) => { const b = plan.blocks.find((x) => x.id === id); return b && b.set ? plan.blocks.filter((x) => x.set === b.set && x.id !== id).map((x) => x.id) : []; };
  /* 7.0.0: a full house taken on as a roof only plan, and back (the brief, B: "It can be switched later without losing any work"). Every block and table stays where it is.
     To roof only: the outline is known, so nothing of it goes; the part we use is drawn round our tables on the house roof (plan.use), 500 clear of them and as far as a wall that is
     less than 1,500 away. To the full house: that part goes; a side where the roof went on (cont) becomes an edge, past[i] mm from the line (asked of the person), or, not known yet,
     where it was drawn, its walls then counted as not measured */
  function toRoofOnly(plan, S) {
    plan.scope = 'roof';
    const W = world(plan, S), H = W.house;
    if (!H || H.cont || H.shape !== 'prism') return plan;
    const foot = RP.solar.build(plan, W, S).filter((g) => g.ours && g.on === H.id).map((g) => g.steelFoot || g.foot).flat();
    if (!foot.length) { delete plan.use; return plan; }
    const c = H.c, a = -Math.atan2(G.edge(H.inner, 0).d[1], G.edge(H.inner, 0).d[0]), inn = H.inner.map((v) => G.rot(v, c, a)), b = G.bbox(foot.map((v) => G.rot(v, c, a))), r = G.bbox(inn);
    const box = [b[0] - 500, b[1] - 500, b[2] + 500, b[3] + 500].map((v, i) => (i < 2 ? (v - r[i] < 1500 ? r[i] : v) : r[i] - v < 1500 ? r[i] : v));
    const p = G.clipConvex(G.ccw(inn), [[box[0], box[1]], [box[2], box[1]], [box[2], box[3]], [box[0], box[3]]]);
    if (p.length >= 3) plan.use = { pts: G.round(G.tidy(G.ccw(p.map((v) => G.rot(v, c, -a))))) }; else delete plan.use;
    return plan;
  }
  function toFullHouse(plan, S, past) {
    const H = houseBlock(plan), cont = H && H.pts ? contOf(H, H.pts.length) : null;
    delete plan.scope; delete plan.use;
    if (!cont) { if (H) delete H.cont; return plan; }
    const pts = G.ccw(H.pts), n = pts.length, W = world(plan, S), w = W.by.get(H.id), by = goesOn(plan, W, Object.assign({}, w, { poly: w.part }), cont).by;
    const d = cont.map((c, i) => (c ? Math.max(0, past && past[i] != null ? past[i] : by[i]) : 0)), out = G.insetEdges(pts, d.map((v) => -v));
    if (out) {
      H.pts = G.round(out);
      // a wall is as long as measured only when the sides at both its ends are known
      if (H.m) for (let i = 0; i < n; i++) for (const k of [(i + n - 1) % n, (i + 1) % n]) if (cont[k] && !(past && past[k] != null)) delete H.m['e' + i];
      if (H.m && H.m.e0 !== undefined) for (let i = 0; i < n; i++) if (cont[i] && past && past.every((v, k) => !cont[k] || v != null)) H.m['e' + i] = 1;
    }
    delete H.cont;
    // a building beyond such a side stays where it is: its gap is counted from the outer face of the wall now, no longer from the end of the part. One nobody measured adjoins the wall
    if (plan.blocks.some((b) => b.side && !b.on && cont[b.side.i])) {
      const W2 = world(plan, S);
      for (const b of plan.blocks) if (b.side && !b.on && cont[b.side.i]) { const g = b.side.auto ? null : gapTo(W2, W2.by.get(b.id), b.side.i); b.side = Object.assign({}, b.side, { gap: g ? Math.max(0, Math.round(g.d)) : 0 }); delete b.side.auto; }
    }
    return plan;
  }
  /* 7.0.0: is mapping the roof alone enough? From what is known at once: how much of the roof is used (Whole roof, A part, Beside existing panels, Shared terrace), the floors of the
     building, and the size of the system against the roof. need: twice the glass (room to walk and to stand clear of things); over MUCH times that is far more roof than the
     system needs. { scope: 'roof' or 'full', why: 'use', 'floors', 'size' or '' } */
  const MUCH = 4;
  function scopeFor(o) {
    if (o.use && o.use !== 'whole') return { scope: 'roof', why: 'use' };
    const need = o.panels > 0 ? (2 * o.panels * (o.L || 2278) * (o.W || 1134)) / 1e6 : 0;
    if (o.area > 0 && need > 0 && o.area > MUCH * need) return { scope: 'roof', why: 'size', times: Math.round(o.area / need) };
    if (!o.use && o.floors >= 4) return { scope: 'roof', why: 'floors' };
    return { scope: 'full', why: '' };
  }
  /* 6.17.2 (the tenth paper, M15 and M7). The wall colours of our house, for the 3D view only: key, name, colour;
     cream is the colour of every plan made before. And what adjoins each wall of the house, as Quick start asks it:
     site.sides = [{ wall, kind: 'road' | 'open' | 'building' }]; only a road is drawn. */
  const WALL_COLOURS = [['cream', 'Cream', '#D9D0C4'], ['white', 'White', '#EDEAE5'], ['yellow', 'Light yellow', '#DDCFAE'], ['peach', 'Peach', '#DCC8B3'], ['grey', 'Grey', '#C6C3BE']];
  const sideOf = (p, wall) => ((p.site && p.site.sides) || []).find((x) => x && x.wall === wall) || null;
  function setSide(p, wall, kind) {
    const rest = ((p.site && p.site.sides) || []).filter((x) => x && x.wall !== wall);
    if (kind) rest.push({ wall, kind });
    p.site.sides = rest.sort((a, b) => a.wall - b.wall);
    return p;
  }
  /* 7.0.0: the two sizes of a rectangle by name. The roof of the house is Front and Side everywhere, as it is asked (its card and the measurement run said Inside length and Inside width) */
  const sizeName = (w, i) => (w.kind === 'house' ? (i % 2 ? 'Side' : 'Front') : w.ins ? (i % 2 ? 'Inside width' : 'Inside length') : i % 2 ? 'Width' : 'Length');
  const sizeOf = (w, i) => sizeName(w, i) + ' of ' + (w.kind === 'house' ? 'the roof' : theName(w.label));
  /* 7.0.0 (the second improvement round): how high a building beside the house stands over our roof, as one sees and tapes it from there: to the top of its parapet. b.over in the plan is the height of its
     roof slab; the pad, the camera, its card and the document all speak of the top (typed as the top and taken as the slab, a house of 3 kW lost 230 units a year in the count) */
  const topOver = (w, H) => Math.round(w.z1 + (w.par ? w.par.h : 0) - (H ? H.top : 0));
  /* 7.0.0 (the fifth improvement round: "about 30 feet by 50, looks north-east, the left one a floor higher", said on the phone, counted as measured: two Confirms in the office, and the family read "Drawn to scale
     from the measurements of this site by ..."): A PLAN FROM A PHONE CALL (plan.told) holds what the customer said. None of its numbers counts as measured, however it was entered. untold: the same plan once it is
     measured on site: every number stays as it stands, every mark goes, and what counts is asked again (changes p, and gives it) */
  function untold(p) {
    delete p.told;
    if (p.site.faces != null) p.site.facesHow = 'chip';
    for (const b of p.blocks) {
      b.m = {}; delete b.litresPicked;
      if (b.how && b.how !== 'floors') delete b.how;
      if (b.nums && b.nums.t) b.nums = Object.assign({}, b.nums, { t: b.nums.t.map(() => 0) });
      if (b.pitch && b.pitch.rise) b.pitch = Object.assign({}, b.pitch, { said: 1 });
    }
    return p;
  }
  // 7.0.0 (the fifth improvement round: a concrete tank on four legs could not be entered, it ended as a solid tower of 3,100): a tank of concrete can stand on columns of its own (b.lift, as the plastic one)
  const concreteTank = (b) => !!b && b.kind === 'box' && (b.tank === 1 || /^Concrete tank\b/.test(b.name || ''));
  RP.plan = { concreteTank, untold, likesOf, rowOf, spread, sameAs, offsets, planned, withPlanned, wallTo, wallWhy, wallsOpen, partsOf, partMarks, PARTS, onCard, endWord, topOver, sizeName, sizeOf, RULES, pin, rulesOf, wallsFrom, reWall, cutOf, sideWord, sideOfWay, wallName, theWall, wallTag, wallBoth, wallsName, wallsCell, sideCell, distName, farName, dirName, bareName, wayOf, refOf, nameNow, measuredFrom, crossing, faces, reachOf, leaning, lean, refEdge, roomOf, inSight, measured, fromWalls, sideName, gapTo, holdTo, heldBy, upperAt, stubGrid, mates, toRoofOnly, toFullHouse, ROOFS, ROOF_KEYS, roofOf, roofLine, takesPanels, contOf, openOf, fromOurs, houseBlock, ourTopOf, syncAbove, goesOn, pitchOf, besideWall, keepSides, sideFrom, toCorner, cornerWord, setFaces, scopeFor, edgeOffsets, LINES, LINE_KEYS, lineOf, parSpot, PRESETS, WALL_COLOURS, sideOf, setSide, chajjaBlocked, low, INSIDE, INSIDE1, insideOf, toInside, peOf, soft, walled, bodyOf, wallsOf, clash, limitOf, misfit, misfitText, pastWall, settle, kidsOf, overlaps, freeSpot, bearingOf, vecOf, exitOf, fromHouse, atFromHouse, theName, wallPts, onWall, wallOf, legsOf, LEG, doorOf, DOOR, SETTINGS, KINDS, LITRES, TREES, LEAVES, TOWERS, treeOf, towerOf, panelSize, parOf, parPieces, parAt, RAIL, railOf, PIPE, pipeOf, pipeSpot, SHEETS, sheetOf, DSHADE, DCLEAR, dshadeOf, followWalls, clearPlan, kindOf, makeBlock, newPlan, samplePlan, normalise, world, outline, heightOf, floorHOf, descendants, moveBy, turnBy, stretchPts, edgeLenPts, isRect, wallDists, distsFrom, newId, clone, mergeDeep, HOW_ERR };
  if (typeof module !== 'undefined' && module.exports) module.exports = RP.plan;
})(typeof globalThis !== 'undefined' ? globalThis : this);

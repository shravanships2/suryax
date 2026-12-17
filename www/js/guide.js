/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved.
   Developed by Shravan Chaudhary for ST Green Energy, Agra. Proprietary software:
   not for copying or redistribution without his written permission. */
/* How to use, inside the app: the work in five steps, and worked examples. Each example starts from
   the sketch made on paper at the site (walls, what stands on the roof, what stands around it), lists
   the taps that turn it into the model, and opens the finished plan to try. An example is a plan built
   by code, so the sketch, the steps and the plan always agree. */
(function (root) {
  const RP = root.RP, A = RP.app, PL = RP.plan;
  const { h, ic, sheet, toast } = RP.ui;
  const GD = (RP.guide = {});
  const bold = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');

  /* The worked examples (6.9: nine, in three levels; the plans are built by engine/examples.js, so the engine
     tests open every one). Each: the words of How to use, and the tab it opens on. */
  const SAMPLES = RP.examples.SAMPLES;
  GD.SAMPLES = SAMPLES;
  const EXAMPLES = [
    {
      id: 'simple', title: 'A simple roof, 3 kW', about: 'A rectangle with a mumty and a tank: the usual house, a plan in five minutes.',
      steps: [
        'On the roof, measure the four walls inside the parapet (wall to wall, the parapet not counted), the parapet height, and the mumty: its length, width, height and how far it is from two walls.',
        '**New plan**: enter the roof inside the parapet, 7,600 × 12,200, the floors, and the side the front faces. Tap **Start**.',
        '**Build**, tap the house, **Parapet**: 900.',
        '**Add**, **Mumty**: enter 3,000 × 2,700 × 2,400. Hold it and drag it to its corner, then enter **From wall 3** and **From wall 4**.',
        'Look at the mumty, **Add**, **Tank**: it is placed on the mumty.',
        '**Solar**, **3 kW**. The app places the table where the sun is best. **Fit check** lists every table that fits.',
        'Tap the table. **Blocks to wall** sets exact distances. **Columns and civil blocks** gives every civil block from two walls. **Column height** changes the columns of this table only (standard: 1,800 and 2,400).',
        '**Share**, **Design PDF**: check the pages, then **Share PDF**.',
      ],
    },
    {
      id: 'sixone', title: '6 kW on one 10-panel table', about: 'With panels of 600 W and up, 6 kW is 10 panels: one 10-panel table (2 × 5) carries them all, with no place empty.',
      steps: [
        '**Solar**, **Panel**: Waaree G12R, **620 W**. Then **6 kW**: 6,000 ÷ 620 is 10 panels.',
        'The 10-panel table has exactly 10 places for panels 1,134 wide, so the app puts all 10 on it: 3 frames, no place empty, less steel than two 6-panel tables.',
        'Below 600 W the same 6 kW is 11 panels: then the app joins two 6-panel sets into a 12-panel table (the next example).',
        'Tap the table: **Structure set** shows the sets this panel can use. **Panels** shows the 10 places, all full.',
        '**Sun**: the water heater and the mumty stand behind the table, so they shade nothing.',
        '**Share**, **Design PDF**: page 1 reads 6.2 kWp, 10 panels of 620 W.',
      ],
    },
    {
      id: 'joined', title: '6 kW: a 12-panel table', about: 'Bigger systems are made from sets. Two 6-panel sets are joined by their purlins into one 12-panel table.',
      steps: [
        '**Solar**, **6 kW** with the **580 W** panel: 11 panels. The app joins two 6-panel sets into one 12-panel table: the purlins are joined as the structure type says (lapped 150 mm over a frame and bolted, for ASK).',
        'The table has 12 places for the 11 panels. The empty place is in the middle of the front row. App settings (on Home), Placing the panels, **Empty places on a set**, changes this.',
        'With a 600 W or bigger panel, 6 kW is 10 panels: the app puts them on one 10-panel table, with no place empty.',
        '**Sets** lists the other ways, such as two separate 6-panel tables where the roof has room in two places.',
        'Tap the table, **Panels**: tap a panel to take it off, tap **+** on an empty place to put a panel there. Off one place and on another moves the empty place, also from one table to another.',
        '**Columns and civil blocks** shows all eight columns. The two sets stand 1,300 apart at the joint.',
        'Hold the table to move it. If the joined table does not fit, the app uses separate tables and says so.',
      ],
    },
    {
      id: 'shape', title: 'A roof that is not a rectangle', about: 'An L shape, drawn wall by wall. No angle is ever asked.',
      steps: [
        'Walk round the roof from the front left corner and note each wall in order: its direction and its length.',
        '**New plan**, **Start with a custom outline**.',
        'Pick the direction of wall 1, enter its length, then the next wall, and so on: right 9,000, up 6,000, left 4,000, up 5,000, left 5,000.',
        '**Close**: the app calculates the last wall (11,000). Check that number with the tape.',
        'For a slanted wall tap **Slanted**, tap roughly where it ends and enter its length. The app then asks for one diagonal to fix the corners.',
        '**Use this shape**. Any room, mumty or neighbour can be drawn the same way from its card, **Draw**.',
      ],
    },
    {
      id: 'tight', title: 'A tight roof: what fits', about: 'A narrow roof with two mumties, a duct and AC units. Fit check gives the answer before a size is promised.',
      steps: [
        'Sketch the roof as the team does today: every wall, each mumty with its height, the duct, the AC units, and the parapet.',
        '**New plan**: 4,380 × 12,810. Here the front faces north, so the panels will face the far end.',
        '**Build**: **Parapet** 700, thickness 130. Add both mumties, the duct and the AC units with their sizes. Drag each to its place and enter its distance from two walls.',
        '**Solar**, **Fit check**. Facing south, the 6-panel table fits with a small margin. The 8-panel and 10-panel tables do not: the reason and the missing mm are shown.',
        'Tap the 6-panel row to place it. A small margin means the marking on the roof must be exact.',
        'If nothing fits facing south, try the other **Facing** chips. An overhang past the house is always shown in mm, never hidden.',
      ],
    },
    {
      id: 'over', title: 'Over the mumty: longer columns', about: 'The only room for the table is over the stair room. The table says how much longer its columns must be.',
      steps: [
        'The roof is 6,000 × 9,000 and the mumty (3,200 × 2,100, 2,400 high) stands in its middle. In front of it and behind it there is not enough depth for a set; beside it not enough width.',
        'Put the 6-panel table over the mumty: its front columns stand in front of the mumty, its back columns behind it. The columns never stand on the mumty.',
        'At the standard height the table is red: **The mumty is in the way**, with the height of the steel there.',
        'Tap the table: **Increase column height by 750 mm**. The app works out the least that clears the mumty by 150. Here the columns become 2,550 and 3,150.',
        'The card says **This table: +750 mm**. Other tables keep the standard columns; page 8 of the PDF draws this table to scale with its columns.',
        'Taller columns take more wind: tell the customer, and check the steel with the supplier before ordering.',
      ],
    },
    {
      id: 'around', title: 'Neighbours, a tree and a mobile tower', about: 'What stands around the roof decides the shade. Heights matter more than anything else.',
      steps: [
        'For every taller thing around the roof note three numbers: its height (or its floors), its distance from our house and its direction. How to use, **Measuring around the house**, shows where to stand and how.',
        '**Add**, **Around**, **Neighbour**: drag it to its side, enter its size and floors. A typed height is better than counted floors.',
        '**Tree**: enter its height and crown width. **Shape**: round, tall and narrow, wide, or palm. **Trunk**: where the leaves begin. **Leaves**: dense or thin. **Distance from our house** and **Direction from our house** put it in its place.',
        '**Mobile tower**: height, base width, and the type. A lattice casts a thin net of shadow. A single pole casts a full narrow one.',
        '**Sun**: move the time on 21 December and watch the shadows cross the roof. **Annual shade analysis** shows every day of the year: here the tower shades the panels around noon in spring and autumn, not in December.',
        '**Solar**: the app keeps the panels out of the winter shade where the roof allows.',
        'The design PDF lists every object with its height above our roof and its gap.',
      ],
    },
    {
      id: 'big', title: '10 kW on two roofs', about: 'A G+2 house with a floor on its back half: a table on each roof, one system, a neighbour with its own panels.',
      steps: [
        'Build the house (10,000 × 16,000, G+2), then **Add**, **Part floor** on the back half (5,500 deep): its roof is one floor higher. Put the mumty and its tank on that roof.',
        '**Solar**, **10 kW** with the 580 W panel: 18 panels. On a roof in two levels the app needs two tables.',
        '**Add table** puts a table in free space on the roof in view. Table 1: a 12-panel table, two 6-panel sets joined (11 panels), on the G+2 roof. Table 2: an 8-panel table (7 panels) on the G+3 roof.',
        'Under the numbers: **This system: 2 tables · manual layout**. The count reads 18 of 18 panels; each table has its own card, set and column height.',
        '**Add or remove panels** works on both tables at once: a panel taken off one can go on an empty place of the other.',
        'The neighbour to the east is G+3 with panels of its own (**Existing panels**, shade only). **Sun**, **Annual shade analysis**: it shades two panels of Table 1 on winter mornings, and says on which days.',
        'The lightning arrester stands on a **pillar** of its own between the tables: its card, **Mounting**, **On a pillar**, height 2 m.',
      ],
    },
    {
      id: 'wiring', title: 'The full electrical layout', tab: 'elec', about: 'The inverter inside on G+1, the DC cable down the duct, the AC cable to the meter board by the gate, three earthing pits.',
      steps: [
        'The plan\'s menu, **This plan**, **Electrical layout**: On. The **Electrical** tab opens.',
        '**Inverter**: Inside face, then tap the back wall at G+1. It hangs 1,500 above the floor, its DCDB and ACDB beside it. **Meter board**: the front wall outside, beside the gate. **Earthing pits**: tap the ground.',
        '**DC cable**: tap the duct on the roof, then **Finish at the DCDB**. The app takes it across the roof, down the duct, along the ceiling of G+1 and down the inside of the back wall.',
        '**AC cable**: tap the inside of the side wall near the front, **Through the wall**, then **Finish at the meter board**: along the inside, through the wall, round the corner and down to the board. It keeps clear of the gate.',
        'Earthing and the LA\'s down conductor: one tap on the outside of a wall, then the pit. The app goes over the parapet and down.',
        '**Inside view** opens G+1 from above: the inverter on its wall, the cables in the room. **Wall view** draws the back wall to scale with every height and distance.',
        'Tap a cable: it turns bold and the others go faint. **Show the route** frames it. Its words say every turn and every length; the cable to order follows App settings, Electrical layout.',
        '**Share**, **Design PDF**: the page **Electrical layout**, and page 2 takes the inverter location and the cable lengths.',
      ],
    },
  ];
  GD.EXAMPLES = EXAMPLES;
  GD.LEVELS = RP.examples.LEVELS;
  GD.plan = (id) => (EXAMPLES.some((x) => x.id === id) ? RP.examples.build(id, A.S) : null);

  const FLOW = [
    '**Measure and sketch** on paper as now: walls, parapet, everything on the roof, everything taller around it.',
    '**New plan**: the house size or its outline, the floors, the side the front faces.',
    '**Build**: add what stands on the roof and around it. Every size is entered in mm. Hold a thing to move it.',
    '**Solar**: pick the system size and the panel. The app places the sets. **Fit check** shows what fits.',
    '**Share**: the design PDF with every view, the picture, the message and the plan file.',
  ];

  // 6.3: moving round the 3D view
  const VIEW = [
    '**One finger** slides the view. A quick flick glides on; a finger on the view stops it.',
    '**Two fingers**: pinch to zoom, twist to turn. **Both up together** tilt the view to a side view: it swings down round the spot under your fingers to eye height over the roof, then turns to look level and up. **Both down** tilt it back.',
    '**The round button** at the foot of the view: a tap turns the view a quarter; slide on it to turn and tilt.',
    '**Double tap** comes closer. The **cube** button brings back the best view of the roof, **Top** a flat plan.',
    '**Hold** a block or a table to move it. A small one also has a move handle beside it.',
  ];

  GD.open = function (at) {
    // 6.14.3: opened at a part of it (Back from a sample comes back to the samples)
    if (at) setTimeout(() => { const el = document.querySelector('.sheet [data-sec="' + at + '"]'); if (el) el.scrollIntoView({ block: 'start' }); }, 60);
    sheet({ title: 'How to use', sub: 'The work in five steps, guides, samples and worked examples you can open.', tall: true, content: (api) => [
      h('ol', { class: 'gd-steps' }, FLOW.map((s) => h('li', { html: bold(s) }))),
      h('div', { class: 'lbl', text: 'Moving round the 3D view' }),
      h('ul', { class: 'gd-steps' }, VIEW.map((s) => h('li', { html: bold(s) }))),
      // 6.14.3: the guides, each one screen with a picture; 6.6: how a tower, a tree or a pole round the house is measured
      h('div', { class: 'lbl', data: { sec: 'guides' }, text: 'Guides' }),
      h('div', { class: 'g' },
        GUIDES.map((g) => h('button', { class: 'kv', data: { guide: g.id }, onclick: () => { api.close(); GD.guide(g.id); } }, h('span', { class: 'k' }, g.title, h('small', { text: g.about })), h('span', { class: 'vv', html: RP.ui.icon('chev', 18) }))),
        h('button', { class: 'kv', data: { guide: 'measure' }, onclick: () => { api.close(); GD.measure(); } }, h('span', { class: 'k' }, 'Measuring around the house', h('small', { text: 'The distance and direction of a tower, a tree, a pole, a hoarding' })), h('span', { class: 'vv', html: RP.ui.icon('chev', 18) }))),
      // 6.14.3: the samples, each a question a tape and a guess cannot answer
      h('div', { class: 'lbl', data: { sec: 'samples' }, text: 'Samples: questions the app answers' }),
      h('div', { class: 'g' }, SAMPLES.map((x) => h('button', { class: 'kv', data: { sample: x.id }, onclick: () => { api.close(); GD.sample(x.id); } }, h('span', { class: 'k' }, x.n + ' · ' + x.title, h('small', { text: '“' + x.q + '”' })), h('span', { class: 'vv', html: RP.ui.icon('chev', 18) })))),
      // 6.9: nine worked examples, from easy to tough and big
      h('div', { class: 'lbl', text: 'Worked examples' }),
      ...GD.LEVELS.map(([key, word, ids]) => h('div', { class: 'gd-level', data: { level: key } },
        h('div', { class: 'gd-lv' }, h('span', { class: 'gd-dot ' + key }), word),
        h('div', { class: 'g' }, ids.map((id) => EXAMPLES.find((e) => e.id === id)).filter(Boolean).map((e) => h('button', { class: 'kv', data: { example: e.id }, onclick: () => { api.close(); GD.example(e.id); } }, h('span', { class: 'k' }, e.title, h('small', { text: e.about })), h('span', { class: 'vv', html: RP.ui.icon('chev', 18) })))))),
      h('p', { class: 'hint', text: 'An example opens without being saved: change anything in it, show it to anyone. To keep it, its menu (the three dots) has Save as a new plan.' }),
    ] });
  };
  /* ---------- 6.6: measuring around the house ---------- */
  /* Bharat, 9 Dec: "put this in the guide properly and also where to stand on the roof ... and to count
     distance in any direction". Two numbers fix where a thing round the house stands: its distance (the
     shortest gap from our wall, or from our corner, to its nearest side) and its direction (from the
     middle of our roof). The app counts them the same way (RP.plan.fromHouse). */
  const MEASURE = {
    distance: [
      'It is the **shortest gap** from our outer wall to the **nearest side** of the thing: square to the wall it faces, or **from the corner** when it stands off a corner.',
      '**Near**: a tape on the ground, from the foot of our wall to the trunk, the pole, or the nearest leg of a tower, hoarding or tank. Or a laser meter held level at the edge of our roof.',
      '**Far, or where you cannot walk**: Google Maps, satellite view. Long-press the corner of our house nearest to the thing so a red pin drops, open the pin\'s card at the bottom, tap **Measure distance**, then slide the map until the circle is on the near side of the thing.',
      'If a lightning bolt shows at the foot of Google Maps, it is in Lite mode and has no measuring tool.',
      'Type it on the card, **Distance from our house**, in metres: 12.5.',
    ],
    direction: [
      'Stand **in the middle of our roof**, not at the front edge: the direction is counted from the middle. Every metre you stand off the middle can move the thing about a metre on the plan.',
      'If a mumty or a tank stands in the middle, stand beside it, as close to the middle as you can.',
      'Hold the phone flat at chest height, an arm\'s length from steel: a tank stand, a railing, the mumty door, an AC unit. Steel turns a phone compass.',
      'On the card, **Direction from our house**, **Use the phone\'s compass**. Point the **top edge** of the phone at the middle of the thing, wait for the number to settle, then tap **Use**.',
      'If the number jumps, move the phone in a figure of eight a few times and point again. A phone with no compass: pick the nearest of the eight directions, or type the degrees.',
    ],
    check: [
      'Tap **Top**: the flat plan should match Google Maps from above. A thing on the wrong side means a wrong direction.',
      'Measure its **height** too, on its card: **Height**, **Measure with the phone**. The height decides the shade more than the place.',
    ],
  };
  /* the drawing: our house from above, the middle of the roof where one stands, a tower off a corner
     (measured from the corner) and a tree in front of a wall (measured square to the wall) */
  function measureFig(W, H) {
    const cv = document.createElement('canvas');
    cv.width = W; cv.height = H;
    const c = cv.getContext('2d');
    const F = (w, px) => w + ' ' + px + 'px Inter, system-ui, sans-serif';
    const t = (s, x, y, o) => { o = o || {}; c.font = F(o.w || 500, o.px || 19); c.fillStyle = o.c || '#1C1C1E'; c.textAlign = o.al || 'left'; c.textBaseline = 'middle'; c.fillText(s, x, y); };
    const line = (a, b, o) => { c.strokeStyle = o.c; c.lineWidth = o.lw || 3; c.setLineDash(o.dash || []); c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); c.setLineDash([]); };
    // the compass bearing of a point from another, north up the page
    const brg = (a, b) => { const d = Math.round(((Math.atan2(b[0] - a[0], a[1] - b[1]) * 180) / Math.PI + 360) % 360); return d + '° ' + RP.sun.compass(d); };
    const RED = '#C4261D', BLUE = '#1F5FBF';
    c.fillStyle = '#FBFBF8'; c.fillRect(0, 0, W, H);
    // north, top left
    c.save(); c.translate(52, 78); c.beginPath(); c.moveTo(0, -30); c.lineTo(11, 8); c.lineTo(0, 1); c.lineTo(-11, 8); c.closePath(); c.fillStyle = RED; c.fill(); c.restore();
    t('N', 52, 30, { w: 700, px: 20, al: 'center' });
    // our house, its roof and the middle of the roof, where one stands
    const hx = 60, hy = 200, hw = 340, hh = 320, mid = [hx + hw / 2, hy + hh / 2];
    c.fillStyle = '#ECEBE4'; c.fillRect(hx, hy, hw, hh); c.strokeStyle = '#3A3A40'; c.lineWidth = 4; c.strokeRect(hx, hy, hw, hh);
    t('Our house', hx + 20, hy + 34, { w: 700, px: 21 });
    // a mobile tower off the far right corner: from the corner to its nearest leg
    const tw = [640, 74], ts = 46, corner = [hx + hw, hy], nearLeg = [tw[0] - ts / 2, tw[1] + ts / 2];
    c.strokeStyle = '#5A5A60'; c.lineWidth = 3; c.strokeRect(tw[0] - ts / 2, tw[1] - ts / 2, ts, ts);
    line([tw[0] - ts / 2, tw[1] - ts / 2], [tw[0] + ts / 2, tw[1] + ts / 2], { c: '#5A5A60', lw: 2 }); line([tw[0] + ts / 2, tw[1] - ts / 2], [tw[0] - ts / 2, tw[1] + ts / 2], { c: '#5A5A60', lw: 2 });
    t('Mobile tower', tw[0], tw[1] - ts / 2 - 18, { w: 700, px: 18, al: 'center' });
    line(mid, tw, { c: BLUE, lw: 2.5, dash: [9, 7] });
    line(corner, nearLeg, { c: RED, lw: 4 });
    t('Distance 18 m,', corner[0] - 8, 150, { w: 700, px: 18, c: RED, al: 'right' });
    t('from the corner', corner[0] - 8, 172, { px: 17, c: RED, al: 'right' });
    t('Direction ' + brg(mid, tw), 470, 262, { w: 700, px: 18, c: BLUE });
    // a tree in front of the front wall: square to the wall, to its trunk
    const tr = [mid[0] + 60, hy + hh + 160];
    c.beginPath(); c.arc(tr[0], tr[1], 44, 0, 7); c.fillStyle = 'rgba(76,145,65,.28)'; c.fill();
    c.beginPath(); c.arc(tr[0], tr[1], 8, 0, 7); c.fillStyle = '#6D4C2F'; c.fill();
    t('Tree', tr[0] + 58, tr[1] + 2, { w: 700, px: 18 });
    line(mid, tr, { c: BLUE, lw: 2.5, dash: [9, 7] });
    line([tr[0], hy + hh], [tr[0], tr[1] - 8], { c: RED, lw: 4 });
    t('Distance 6.5 m,', tr[0] + 16, hy + hh + 52, { w: 700, px: 18, c: RED });
    t('square to the wall', tr[0] + 16, hy + hh + 74, { px: 17, c: RED });
    t('Direction ' + brg(mid, tr), 60, hy + hh + 108, { w: 700, px: 18, c: BLUE });
    // the middle of the roof, drawn over the lines that start there, its words in the corner of the roof
    // with a leader to it
    line([hx + 92, hy + hh - 66], [mid[0] - 10, mid[1] + 10], { c: '#2E7D32', lw: 2 });
    c.beginPath(); c.arc(mid[0], mid[1], 11, 0, 7); c.fillStyle = '#2E7D32'; c.fill();
    t('Stand here:', hx + 18, hy + hh - 46, { w: 700, px: 17, c: '#1B5E20' });
    t('the middle of the roof', hx + 18, hy + hh - 24, { px: 16, c: '#1B5E20' });
    // the key
    line([34, H - 62], [74, H - 62], { c: RED, lw: 4 }); t('Distance: the shortest gap, from our wall or corner to the nearest side', 86, H - 62, { px: 16, c: '#5A5A60' });
    line([34, H - 28], [74, H - 28], { c: BLUE, lw: 2.5, dash: [9, 7] }); t('Direction: from the middle of our roof, by the phone\'s compass', 86, H - 28, { px: 16, c: '#5A5A60' });
    return cv;
  }
  GD.measure = function () {
    let fig = null;
    try { fig = measureFig(760, 850).toDataURL('image/png'); } catch (err) { console.log('ROOFAPP error guide measure ' + (err && err.stack)); }
    sheet({ title: 'Measuring around the house', sub: 'A tower, a tree, a pole, a hoarding or an overhead tank: two numbers fix where it stands.', tall: true, content: (api) => [
      fig ? h('img', { class: 'gd-fig', src: fig, alt: 'Our house from above: where to stand, a tower measured from the corner, a tree measured square to the wall' }) : null,
      h('div', { class: 'lbl', text: '1. Distance from our house' }),
      h('ol', { class: 'gd-steps' }, MEASURE.distance.map((s) => h('li', { html: bold(s) }))),
      h('div', { class: 'lbl', text: '2. Direction from our house' }),
      h('ol', { class: 'gd-steps' }, MEASURE.direction.map((s) => h('li', { html: bold(s) }))),
      h('div', { class: 'lbl', text: '3. Then check' }),
      h('ol', { class: 'gd-steps' }, MEASURE.check.map((s) => h('li', { html: bold(s) }))),
      h('div', { class: 'acts pad' }, h('button', { class: 'bt tn bl', onclick: () => { api.close(); GD.open(); } }, 'How to use')),
    ] });
  };

  GD.example = function (id) {
    const e = EXAMPLES.find((x) => x.id === id);
    if (!e) return;
    const p = GD.plan(id);
    let fig = null;
    // the paper is as tall as the roof asks: a long narrow roof gets a tall sheet
    const H = p.blocks[0], bb = RP.geo.bbox(H.pts), tall = Math.max(0.62, Math.min(1.35, (bb[3] - bb[1] + 4000) / (bb[2] - bb[0] + 4000)));
    try { fig = RP.doc.sketch(p, 760, Math.round(760 * tall)).toDataURL('image/png'); } catch (err) { console.log('ROOFAPP error guide sketch ' + (err && err.stack)); }
    sheet({ title: e.title, sub: e.about, tall: true, content: (api) => [
      h('div', { class: 'lbl', text: 'The sketch from the site' }),
      fig ? h('img', { class: 'gd-fig', src: fig, alt: 'Sketch of the roof with its measurements' }) : null,
      h('div', { class: 'lbl', text: 'In the app' }),
      h('ol', { class: 'gd-steps' }, e.steps.map((s) => h('li', { html: bold(s) }))),
      h('div', { class: 'acts pad' },
        h('button', { class: 'bt f bl', onclick: async () => {
          api.close();
          // 6.3.2: not saved; Back comes back here, over the plan that was open (if any)
          const st = A.state, from = st.temp ? st.temp.from : st.plan ? st.plan.id : null;
          await A.openTemp(p, { kind: 'example', id: e.id, title: e.title, from, back: () => GD.example(e.id) });
          // 6.9: an example of the Electrical layout opens on its tab
          if (e.tab && A.state.plan) A.setTab(e.tab);
          toast('Example opened. It is not saved. Try the steps on it.');
        } }, ic('house', 18), 'Open this example'),
        h('button', { class: 'bt tn bl', onclick: () => { api.close(); GD.open(); } }, 'All examples')),
    ] });
  };
  /* ---------- 6.14.3: the guides (the seventh paper, section 8: H1 to H6) ---------- */
  /* Each one screen with a picture: the order of the work, how to measure, how far a number can be off, what to say.
     A picture is drawn here or by the app itself (the paper sketch, the annual chart), never a photo. */
  const PAPER = '#FBFBF8', INK = '#1C1C1E', INK2 = '#5A5A60', RED = '#C4261D', BLUE = '#1F5FBF', GREEN = '#2E7D32', GOLD = '#B7791F', WALL = '#ECEBE4';
  function pen(W, H) {
    const cv = document.createElement('canvas');
    cv.width = W; cv.height = H;
    const c = cv.getContext('2d');
    c.fillStyle = PAPER; c.fillRect(0, 0, W, H);
    const F = (w, px) => w + ' ' + px + 'px Inter, system-ui, sans-serif';
    const t = (str, x, y, o) => { o = o || {}; c.font = F(o.w || 500, o.px || 18); c.fillStyle = o.c || INK; c.textAlign = o.al || 'left'; c.textBaseline = o.bl || 'middle'; c.fillText(str, x, y); return c.measureText(str).width; };
    const stroke = (o) => { c.strokeStyle = o.c || INK; c.lineWidth = o.lw || 2; c.setLineDash(o.dash || []); c.stroke(); c.setLineDash([]); };
    const line = (a, b, o) => { o = o || {}; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); stroke(o); };
    const poly = (pts, o) => { o = o || {}; c.beginPath(); pts.forEach((q, i) => (i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]))); c.closePath(); if (o.fill) { c.fillStyle = o.fill; c.fill(); } if (o.c) stroke(o); };
    const rect = (x, y, w, h, o) => poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], o);
    const circ = (x, y, r, o) => { o = o || {}; c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); if (o.fill) { c.fillStyle = o.fill; c.fill(); } if (o.c) stroke(o); };
    const head = (a, b, o) => { o = o || {}; const g = Math.atan2(b[1] - a[1], b[0] - a[0]), k = o.s || 11; poly([b, [b[0] - k * Math.cos(g - 0.42), b[1] - k * Math.sin(g - 0.42)], [b[0] - k * Math.cos(g + 0.42), b[1] - k * Math.sin(g + 0.42)]], { fill: o.c || INK }); };
    const arrow = (a, b, o) => { line(a, b, o); head(a, b, o || {}); };
    // words on a band of paper, so a line under them does not cross them
    const tag = (str, x, y, o) => { o = o || {}; c.font = F(o.w || 600, o.px || 15); const tw = c.measureText(str).width, al = o.al || 'center', x0 = al === 'center' ? x - tw / 2 : al === 'right' ? x - tw : x; c.fillStyle = PAPER; c.fillRect(x0 - 4, y - (o.px || 15) * 0.72, tw + 8, (o.px || 15) * 1.44); t(str, x, y + 1, Object.assign({ w: 600, px: 15 }, o, { al })); };
    // a dimension: heads at both ends, its words in the middle
    const dim = (a, b, str, o) => { o = o || {}; const cc = o.c || INK; line(a, b, { c: cc, lw: 1.6 }); head(b, a, { c: cc, s: 9 }); head(a, b, { c: cc, s: 9 }); if (str) tag(str, (a[0] + b[0]) / 2 + (o.dx || 0), (a[1] + b[1]) / 2 + (o.dy || 0), { c: cc, px: o.px || 15 }); };
    // a numbered mark, as the steps of the guide
    const num = (n, x, y) => { circ(x, y, 15, { fill: GREEN }); t(String(n), x, y + 1, { w: 700, px: 17, c: '#FFFFFF', al: 'center' }); };
    const north = (x, y) => { c.save(); c.translate(x, y); c.beginPath(); c.moveTo(0, -26); c.lineTo(10, 7); c.lineTo(0, 1); c.lineTo(-10, 7); c.closePath(); c.fillStyle = RED; c.fill(); c.restore(); t('N', x, y - 42, { w: 700, px: 18, al: 'center' }); };
    return { cv, c, t, line, poly, rect, circ, head, arrow, tag, dim, num, north };
  }
  const png = (cv) => { try { return cv.toDataURL('image/png'); } catch (e) { return null; } };

  /* Measure once: a roof from above with the order of the tape, 1 to 5 */
  function figOrder() {
    const P = pen(760, 800), { t, line, rect, circ, arrow, dim, num, north, tag } = P;
    north(64, 76);
    const X0 = 170, Y0 = 70, RW = 360, RH = 470, th = 12, x0 = X0 + th, y0 = Y0 + th, x1 = X0 + RW - th, y1 = Y0 + RH - th;
    rect(X0, Y0, RW, RH, { fill: WALL, c: '#3A3A40', lw: 3 });
    rect(x0, y0, RW - 2 * th, RH - 2 * th, { fill: '#FFFFFF', c: '#3A3A40', lw: 1.5 });
    t('FRONT', X0 + RW / 2, Y0 + RH + 26, { w: 700, px: 15, al: 'center', c: INK2 });
    t('Wall 1', X0 + RW / 2, y1 - 38, { px: 14, c: INK2, al: 'center' });
    t('Wall 2', x1 - 32, Y0 + RH * 0.3, { px: 14, c: INK2, al: 'right' });
    t('Wall 3', X0 + RW * 0.3, y0 + 38, { px: 14, c: INK2, al: 'center' });
    t('Wall 4', x0 + 32, Y0 + RH / 2 + 60, { px: 14, c: INK2 });
    // 1: round the roof from the front left corner, inside the parapet
    const a = 18, o = { c: GREEN, lw: 2.5, dash: [9, 6] };
    arrow([x0 + a, y1 - a], [x1 - a, y1 - a], o); arrow([x1 - a, y1 - a], [x1 - a, y0 + a], o); arrow([x1 - a, y0 + a], [x0 + a, y0 + a], o); arrow([x0 + a, y0 + a], [x0 + a, y1 - a - 30], o);
    num(1, x0 + a, y1 - a);
    // 2: the parapet, wall by wall
    num(2, X0 + RW + 30, Y0 + 130); line([X0 + RW + 15, Y0 + 130], [X0 + RW, Y0 + 130], { c: GREEN, lw: 2 });
    t('height, thickness', X0 + RW + 52, Y0 + 130, { px: 15, c: INK2 });
    // 3: a thing on the roof, its size and then its distance from two walls
    const mx = x0 + 70, my = y0 + 60, mw = 140, mh = 110;
    rect(mx, my, mw, mh, { fill: 'rgba(31,95,191,0.08)', c: BLUE, lw: 2 });
    t('Mumty', mx + mw / 2, my + mh - 18, { w: 700, px: 15, al: 'center', c: BLUE });
    dim([x0, my + mh + 26], [mx, my + mh + 26], 'From wall 4', { px: 13, dy: 16 });
    dim([mx + mw + 22, y0], [mx + mw + 22, my], '', {});
    tag('From wall 3', mx + mw + 30, y0 + 46, { px: 13, al: 'left' });
    num(3, mx + mw + 16, my + mh / 2 + 18);
    // 4: heights: the mumty, the tank on it
    circ(mx + 46, my + 40, 22, { fill: '#FFFFFF', c: BLUE, lw: 2 });
    arrow([mx + 92, my + 52], [mx + 92, my + 16], { c: INK, lw: 2 }); arrow([mx + 92, my + 30], [mx + 92, my + 66], { c: INK, lw: 2 });
    num(4, mx + 118, my + 34);
    // 5: around: a tree, its distance from our wall and its direction from the middle of the roof
    const tr = [X0 + RW + 118, Y0 + RH - 70], mid = [X0 + RW / 2, Y0 + RH / 2];
    circ(tr[0], tr[1], 46, { fill: 'rgba(76,145,65,0.25)' }); circ(tr[0], tr[1], 7, { fill: '#6D4C2F' });
    t('Tree', tr[0], tr[1] + 66, { w: 700, px: 15, al: 'center' });
    line(mid, tr, { c: BLUE, lw: 2, dash: [8, 6] }); circ(mid[0], mid[1], 7, { fill: GREEN });
    dim([X0 + RW, tr[1] + 22], [tr[0] - 8, tr[1] + 22], 'distance', { px: 13, dy: 16 });
    num(5, tr[0] + 58, tr[1] - 40);
    tag('direction from', X0 + RW + 16, Y0 + RH - 196, { px: 13, c: BLUE, al: 'left' });
    tag('the middle', X0 + RW + 16, Y0 + RH - 178, { px: 13, c: BLUE, al: 'left' });
    // the key
    const key = ['Walls, inside the parapet: from the front left corner, wall by wall', 'Roof edge: the parapet\'s height and thickness on each wall', 'On the roof: each thing\'s size, then From wall twice', 'Heights: a tape where you can reach, else the phone', 'Around: distance from our wall, direction from the middle'];
    key.forEach((k, i) => { num(i + 1, 40, 616 + i * 38); t(k, 66, 616 + i * 38, { px: 16, c: INK }); });
    return P.cv;
  }

  /* Heights without a ladder: our roof, the phone at the eyes, a neighbour's top by its distance and one angle */
  function figHeights() {
    const P = pen(760, 660), { c, t, line, rect, circ, tag, dim } = P;
    const G0 = 560, FO = 88, FN = 96;
    line([16, G0], [744, G0], { c: '#8A8A90', lw: 2 });
    // our house, G+1, its parapet at the edge nearest the neighbour
    const R0 = G0 - 2 * FO;
    rect(30, R0, 270, 2 * FO, { fill: WALL, c: '#3A3A40', lw: 2.5 });
    rect(286, R0 - 24, 14, 24, { fill: WALL, c: '#3A3A40', lw: 2 });
    t('Our house', 48, G0 - 26, { w: 700, px: 16 });
    // the person on our roof, the phone at the eyes
    const px = 258, E = [272, R0 - 52];
    line([px - 6, R0], [px, R0 - 26], { c: INK, lw: 3 }); line([px + 6, R0], [px, R0 - 26], { c: INK, lw: 3 });
    line([px, R0 - 26], [px, R0 - 54], { c: BLUE, lw: 6 }); circ(px, R0 - 64, 8, { fill: '#F2C14E' });
    rect(E[0] - 3, E[1] - 8, 8, 15, { fill: INK });
    // the neighbour, G+2, its floors drawn, its parapet
    const NX = 420, NW = 180, NR = G0 - 3 * FN;
    rect(NX, NR, NW, 3 * FN, { fill: '#E4E7EE', c: '#3A3A40', lw: 2.5 });
    rect(NX, NR - 24, NW, 24, { fill: '#E4E7EE', c: '#3A3A40', lw: 2 });
    for (let k = 1; k < 3; k++) line([NX, G0 - k * FN], [NX + NW, G0 - k * FN], { c: '#8A8A90', lw: 1.2, dash: [6, 5] });
    ['G', 'G+1', 'G+2'].forEach((f, k) => t(f, NX + NW - 12, G0 - k * FN - FN / 2, { px: 14, c: INK2, al: 'right' }));
    t('Neighbour', NX + 14, G0 - 26, { w: 700, px: 16 });
    // the sight line to its top, the angle at the eyes, the distance on the level
    const T = [NX, NR - 24];
    line(E, [E[0] + (T[0] - E[0]) * 1.14, E[1] + (T[1] - E[1]) * 1.14], { c: RED, lw: 2.5 });
    line(E, [NX - 4, E[1]], { c: INK2, lw: 1.4, dash: [6, 5] });
    c.beginPath(); c.arc(E[0], E[1], 44, Math.atan2(T[1] - E[1], T[0] - E[0]), 0); c.strokeStyle = RED; c.lineWidth = 2; c.stroke();
    t('a', E[0] + 52, E[1] - 13, { w: 700, px: 18, c: RED });
    tag('distance d, typed', (300 + NX) / 2 + 6, E[1] + 18, { px: 13 });
    // its top above our roof
    line([300, R0], [NX - 2, R0], { c: GREEN, lw: 1.4, dash: [4, 5] }); line([NX + NW + 2, R0], [628, R0], { c: GREEN, lw: 1.4, dash: [4, 5] });
    line([NX + NW + 2, T[1]], [628, T[1]], { c: GREEN, lw: 1.4, dash: [4, 5] });
    dim([622, R0], [622, T[1]], '', { c: GREEN });
    t('its top above', 636, (R0 + T[1]) / 2 - 10, { px: 14, w: 600, c: GREEN });
    t('our roof', 636, (R0 + T[1]) / 2 + 10, { px: 14, w: 600, c: GREEN });
    t('our roof', 310, R0 + 14, { px: 13, c: GREEN });
    // how far floors counted can be off
    t('Floors counted: ±500 mm. The phone: about 1 part in 20. A tape: ±20 mm.', 380, 596, { w: 600, px: 15, al: 'center', c: GOLD });
    t('Its top above our roof = your eyes + d × tan a', 380, 632, { w: 700, px: 17, al: 'center' });
    return P.cv;
  }

  /* The facing: our house from above, turned; where to stand with the phone; the sun of 21 December and 5 degrees */
  function figFacing() {
    const P = pen(760, 640), { c, t, line, poly, rect, circ, arrow, tag, north } = P;
    north(60, 78);
    const b = 200, rad = (d) => (d * Math.PI) / 180, nrm = [Math.sin(rad(b)), -Math.cos(rad(b))], u = [-nrm[1], nrm[0]];
    const C = [250, 300], hw = 120, hd = 160;
    const at = (s, d) => [C[0] + u[0] * s + nrm[0] * d, C[1] + u[1] * s + nrm[1] * d];
    poly([at(-hw, hd), at(hw, hd), at(hw, -hd), at(-hw, -hd)], { fill: WALL, c: '#3A3A40', lw: 3 });
    poly([at(-hw + 10, hd - 10), at(hw - 10, hd - 10), at(hw - 10, -hd + 10), at(-hw + 10, -hd + 10)], { fill: '#FFFFFF', c: '#3A3A40', lw: 1.2 });
    const f0 = at(0, hd), f1 = at(0, hd + 86);
    arrow(f0, f1, { c: RED, lw: 3, s: 14 });
    tag('Facing 200° SSW', f1[0] + 10, f1[1] + 22, { px: 15, c: RED });
    const fw = at(-hw * 0.55, hd + 22);
    tag('FRONT · wall 1', fw[0], fw[1], { px: 13, c: INK2 });
    // the phone, flat, in the middle; the steel of a tank stand an arm's length away
    rect(C[0] - 12, C[1] - 20, 24, 40, { fill: INK }); rect(C[0] - 9, C[1] - 16, 18, 30, { fill: '#5B8DEF' });
    tag('stand in the middle', C[0], C[1] + 40, { px: 13 });
    const tk = at(hw - 52, -hd + 54);
    circ(tk[0], tk[1], 18, { fill: '#FFFFFF', c: INK2, lw: 2 }); line([tk[0] - 12, tk[1] - 12], [tk[0] + 12, tk[1] + 12], { c: INK2, lw: 2 }); line([tk[0] + 12, tk[1] - 12], [tk[0] - 12, tk[1] + 12], { c: INK2, lw: 2 });
    circ(tk[0], tk[1], 58, { c: GOLD, lw: 1.6, dash: [5, 5] });
    tag('steel: keep away', tk[0], tk[1] - 70, { px: 13, c: GOLD });
    // the sky from above, north up: the sun of 21 December at Agra, its hours; 5 degrees at 10 am
    const S = [585, 300], R = 135, loc = (A.S && A.S.location) || { lat: 27.18, lon: 78.01, tz: 5.5 };
    circ(S[0], S[1], R, { fill: '#F4F7FB', c: '#9AA6B6', lw: 1.5 });
    t('N', S[0], S[1] - R - 14, { w: 700, px: 15, al: 'center', c: INK2 }); t('S', S[0], S[1] + R + 16, { w: 700, px: 15, al: 'center', c: INK2 });
    t('E', S[0] + R + 14, S[1], { w: 700, px: 15, al: 'center', c: INK2 }); t('W', S[0] - R - 14, S[1], { w: 700, px: 15, al: 'center', c: INK2 });
    const sky = (az, el) => { const r = R * (1 - Math.max(0, el) / 90); return [S[0] + r * Math.sin(rad(az)), S[1] - r * Math.cos(rad(az))]; };
    const pts = [];
    for (let hh = 7.5; hh <= 17.25; hh += 0.25) { const q = RP.sun.at(loc, 2026, 12, 21, hh); if (q.el > 0) pts.push(sky(q.az, q.el)); }
    c.beginPath(); pts.forEach((q, i) => (i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]))); c.strokeStyle = '#E0A020'; c.lineWidth = 3; c.stroke();
    for (const hh of [9, 12, 15]) { const q = RP.sun.at(loc, 2026, 12, 21, hh), s = sky(q.az, q.el); circ(s[0], s[1], 6, { fill: '#E0A020' }); t(hh === 12 ? '12' : hh === 9 ? '9 am' : '3 pm', s[0] + (hh === 15 ? -10 : hh === 9 ? 10 : 0), s[1] + 20, { px: 13, w: 600, al: hh === 15 ? 'right' : hh === 9 ? 'left' : 'center' }); }
    const q10 = RP.sun.at(loc, 2026, 12, 21, 10), e10 = Math.max(5, q10.el);
    for (const d of [-5, 5]) line(S, sky(q10.az + d, e10), { c: BLUE, lw: 1.6, dash: [5, 4] });
    const m5 = sky(q10.az, 55);
    tag('5°', m5[0] + 14, m5[1] + 2, { px: 14, c: BLUE, al: 'left' });
    t('21 December, the sky from above', S[0], S[1] + R + 44, { px: 14, al: 'center', c: INK2 });
    t('The sun moves about 15° of its path an hour:', 380, 588, { w: 700, px: 16, al: 'center' });
    t('5° of facing off moves every shadow by about 20 minutes.', 380, 614, { w: 700, px: 16, al: 'center' });
    return P.cv;
  }

  /* When it does not fit: the tight roof of the samples, one 8-panel table against two tables, to scale */
  function figFit() {
    const P = pen(760, 600), { t, rect, line, tag, dim } = P;
    const p = RP.examples.build('tight', A.S), W = PL.world(p, A.S), H = W.house, bb = RP.geo.bbox(H.inner);
    const az = RP.geo.norm360(W.faces - 180);
    const probe = (k) => RP.solar.shape(p, Object.assign(RP.solar.makeTable(p, H.id, H.c, az, null, null, k), { id: '_probe' }), W).kg;
    const k8 = probe('2x4'), k6 = probe('2x3'), k4 = probe('2x2');
    const RWmm = bb[2] - bb[0], RLmm = bb[3] - bb[1], sc = 440 / RLmm, rw = RWmm * sc, rl = RLmm * sc;
    const roof = (x, label) => { rect(x - 8, 70 - 8, rw + 16, rl + 16, { fill: WALL, c: '#3A3A40', lw: 2.5 }); rect(x, 70, rw, rl, { fill: '#FFFFFF', c: '#3A3A40', lw: 1.2 }); t(label, x + rw / 2, 40, { w: 700, px: 16, al: 'center' }); };
    const table = (x, y, k, n, col, dash) => { const w = k.blocksU * sc, h = k.blocksV * sc; rect(x - w / 2, y, w, h, { fill: dash ? 'rgba(196,38,29,0.10)' : 'rgba(46,125,50,0.16)', c: col, lw: 2.5, dash: dash ? [8, 6] : [] }); t(n, x, y + h / 2, { w: 700, px: 15, c: col, al: 'center' }); return h; };
    const L = 110, Rx = 470;
    roof(L, 'One 8-panel table');
    roof(Rx, 'A 6-panel and a 4-panel table');
    const cx1 = L + rw / 2, h8 = table(cx1, 70 + rl * 0.45, k8, '8-panel', RED, true);
    dim([cx1 - (k8.blocksU * sc) / 2, 70 + rl * 0.45 + h8 + 26], [cx1 + (k8.blocksU * sc) / 2, 70 + rl * 0.45 + h8 + 26], U.mm(Math.round(k8.blocksU)) + ' needed', { c: RED, px: 13, dy: 16 });
    dim([L, 70 + rl * 0.45 - 30], [L + rw, 70 + rl * 0.45 - 30], U.mm(Math.round(RWmm)) + ' roof', { px: 13, dy: -16 });
    const cx2 = Rx + rw / 2, h6 = table(cx2, 70 + rl * 0.18, k6, '6-panel', GREEN, false);
    table(cx2, 70 + rl * 0.18 + h6 + 60, k4, '4-panel', GREEN, false);
    t('The tight roof of the samples, 4,380 wide inside its parapet; each table by its civil blocks, to scale', 380, 580, { px: 14, al: 'center', c: INK2 });
    return P.cv;
  }

  const GUIDES = [
    { id: 'first', title: 'Your first plan in ten minutes', about: 'For a new executive: the order that makes a plan right the first time.', fig: () => RP.doc.sketch(PL.samplePlan(A.S), 760, 900), alt: 'The sketch of the sample site as made on paper',
      parts: [
        ['First, on the roof', ['**Sketch and measure** on paper, in the order of the guide Measure once: the walls inside the parapet, the roof edge, each thing on the roof with two distances, the heights, what stands around.', '**The facing**: stand in the middle of the roof, the phone flat, away from steel: the way wall 1, the front, looks out.']],
        ['Then, in the app', ['**New plan**: Select lead (today\'s visits come first). The roof inside the parapet, the floors, the facing. **Start**.', '**Build**: tap the house, **Roof edge**: the parapet on each wall. **Add**, **Mumty**: its size, then **From wall** twice. On it, the tank. Then the duct, the AC units, anything that stands up.', '**Add**, **Around**: each neighbour by its side and its floors (a measured height is better), trees, a tower, with their distance and direction.', '**Solar**: the system size. The app places the tables where the sun is best, and says why when they do not fit (the guide When it does not fit).', '**Sun**: 21 December and the annual shade analysis (the guide Reading the shade result).', '**Share**, **Design PDF**: check every page, then **Share PDF** on WhatsApp.']],
      ], acts: [['Open the sample site', () => RP.share.sample()]] },
    { id: 'order', title: 'Measure once: the order of the tape', about: 'One walk round the roof, in this order, and nothing is measured twice.', fig: figOrder, alt: 'A roof from above with the order of measuring, 1 to 5',
      parts: [
        ['In this order', ['**Walls, inside the parapet**: from the front left corner, each wall in turn, from the face of the parapet to the face of the next (the parapet is not counted). A roof that is not a rectangle: each wall, and one diagonal when Draw asks for it.', '**Roof edge**: on each wall, the parapet\'s height and thickness, a railing, a stretch of another height (a section), and whether it stands on the wall or on the chajja\'s edge.', '**What stands on the roof**: each thing\'s size first, then its distance from two walls (**From wall** twice, to the walls its card names): the mumty and its door, the tank, the duct, the AC units, a shed, a water heater.', '**Heights**: the mumty, the tank, a shed, a section of the parapet: a tape where you can reach, else the phone (the guide Heights without a ladder).', '**Around**: neighbours (their floors; a measured height is better), trees, poles, a tower: the distance from our wall and the direction from the middle of the roof (Measuring around the house).']],
        ['Then check', ['**Share**, **Design PDF**, the page **Roof dimensions**: every number typed, on one drawing. Hold it against the paper.']],
      ] },
    { id: 'heights', title: 'Heights without a ladder', about: 'Floors counted, the phone, a tape: and how far each can be off.', fig: figHeights, alt: 'Our roof, the phone at the eyes, and the sight line to the top of a neighbour',
      parts: [
        ['How far each can be off, as the app counts it', ['**Laser meter**: ±10 mm. **Tape**: ±20 mm. **Typed from a drawing**: ±50 mm.', '**Measure with the phone**: about 1 part in 20; the app counts ±400 mm.', '**Floors counted**: ±500 mm. Floors and parapets are not all of one height.']],
        ['With the phone', ['**A thing on our roof** (the mumty, a tank): its card, **Height**, **Measure with the phone**. Aim the ring at its foot, then at its top. No tape needed.', '**A neighbour or a tree**: stand at the edge of our roof nearest to it. Type the distance first (from the plan or a tape), then aim at its top: the app gives its top above the floor you stand on.', '**Your eyes**: App settings, This phone, Eye height: your own, once (1,520 at first).']],
        ['Why it matters', ['A height 300 mm more or less moves a period of shade by a few days. The annual shade analysis lists **Possible shade**: what would shade if it were as much taller as its height can be off. Measure those first.']],
      ] },
    { id: 'facing', title: 'The facing: why five degrees matter', about: 'The facing turns every shadow. The compass away from steel, and the picture from above to check.', fig: figFacing, alt: 'A house turned off south, where to stand with the phone, and the sun of 21 December',
      parts: [
        ['Why', ['The app works out where the sun stands from the facing. The sun moves about 15° of its path an hour, so 5° of facing off moves every shadow by about 20 minutes: a neighbour\'s shade that starts at 9:20 would show at 9:00 or 9:40.', 'The units change little with the facing at the kit\'s tilt: the sample **Along the walls or exact south** works it out for 30°.']],
        ['With the phone\'s compass', ['Stand **in the middle of the roof**, not at its edge.', 'Hold the phone **flat** at chest height, an arm\'s length from steel: a tank stand, a railing, the mumty\'s door, an AC unit. Steel turns a phone\'s compass.', 'The house\'s card, **House facing**, **Use the phone\'s compass**: point the top edge of the phone the way wall 1, the front, looks out. Wait for the number to settle.', 'If the number jumps, move the phone in a figure of eight a few times, then point again.']],
        ['Check it from above', ['Tap **Top**: the flat plan should look like Google Maps in satellite view. A front that looks the wrong way means a wrong facing. A new plan can also start from a map picture.']],
      ] },
    { id: 'shade', title: 'Reading the shade result', about: 'Solar access, the shortest day, the annual chart: what each says, and what to tell the customer.', fig: null, chart: true, alt: 'The annual shade chart of the sample Clear in December, shaded in March',
      parts: [
        ['Three results', ['**Solar access**: the share of the year\'s direct sun that reaches the panels, 100% with no shade at all. The Sun tab colours each panel: green 95% and up.', '**21 December**, the day of the longest shadows: the panels in shade between 9 am and 3 pm. Clear on this day is not clear all year: the sample **Clear in December, shaded in March**.', '**The annual shade analysis**: every day of the year, every 10 minutes. In its chart the months run down, the hours across, the hours checked (9 to 3) are framed. Under it, each thing that shades: its periods, its hours, the most panels.']],
        ['What to tell the customer', ['The Solar access and the units a year* as the app gives them, with the asterisk: an estimate.', 'The shade in plain words, with its time: "A tower shades the panels on spring and autumn mornings, about an hour, from early March to mid April and late August to early October."', 'A height not measured: say it will be checked, and measure it (Possible shade).', 'Never "no shade at all" from 21 December alone.']],
      ] },
    { id: 'nofit', title: 'When it does not fit', about: 'Before a size is promised: the ways out, in the order to try them.', fig: figFit, alt: 'The tight roof: one 8-panel table does not fit, a 6-panel and a 4-panel table do',
      parts: [
        ['The ways out', ['**Fit check** (Solar): every table, each way it can face, fits or not, with the mm. One that does not fit says why: "civil blocks need 4,890 across, roof has 4,380".', '**Another place**: the table\'s card, **Move to free space**; **Add table** puts one in free space on the roof in view.', '**Two tables** in place of one: **Sets** lists the ways to make the size; a 6-panel and a 4-panel table where an 8-panel table does not fit (the sample **Six or eight panels**).', '**Longer columns** over the mumty or a thing: the card offers the least that clears it (the sample **Over the mumty**). Taller columns take more wind: tell the customer.', '**Another roof**: a part floor or the mumty\'s roof: its card, **Panels on it**.', '**A smaller size**: Solar, **Maximum** finds the most that fits; offer that, or one size down.']],
        ['Never hidden', ['Glass past the house is shown in mm, never hidden, and the app never puts it there by itself.']],
      ] },
  ];
  GD.GUIDES = GUIDES;
  GD.guide = function (id) {
    const g = GUIDES.find((x) => x.id === id);
    if (!g) return;
    let src = null;
    try { src = g.fig ? png(g.fig()) : null; } catch (err) { console.log('ROOFAPP error guide ' + id + ' ' + (err && err.stack)); }
    let chart = null;
    const api = sheet({ title: g.title, sub: g.about, tall: true, content: (api) => [
      src ? h('img', { class: 'gd-fig', src, alt: g.alt, data: { fig: id } }) : null,
      g.chart ? (chart ? h('div', { class: 'gd-chart', data: { fig: id } }, chart) : h('div', { class: 'nt', data: { working: 1 } }, h('span', { class: 'spin' }), h('span', { text: 'Drawing the chart of a sample…' }))) : null,
      ...g.parts.map(([head, list]) => [h('div', { class: 'lbl', text: head }), h('ol', { class: 'gd-steps' }, list.map((x) => h('li', { html: bold(x) })))]).flat(),
      h('div', { class: 'acts pad' }, ...(g.acts || []).map(([label, fn]) => h('button', { class: 'bt f bl', onclick: () => { api.close(); fn(); } }, label)), h('button', { class: 'bt tn bl', onclick: () => { api.close(); GD.open('guides'); } }, 'How to use')),
    ] });
    // the annual chart of the sample S1, worked out now by the engine
    if (g.chart) (async () => {
      try {
        const p = RP.examples.build('s1', A.S);
        PL.normalise(p, A.S);
        const res = RP.report.evaluate(p, A.S);
        const y = await RP.shade.yearShade(res.W, res.tables, A.S, { pause: () => new Promise((ok) => setTimeout(ok, 0)) });
        const w = 740, px = 18, rowH = 26, hh = Math.ceil(px * 1.7 + 12 * rowH + px * 6.2 + 4) + 28, cv = h('canvas', { width: w, height: hh, class: 'gd-fig' });
        const ctx = cv.getContext('2d');
        ctx.fillStyle = '#FFFFFF'; ctx.fillRect(0, 0, w, hh);
        RP.doc.yearChart(ctx, y, A.S, 16, 14, w - 32, { px, rowH, labelW: 48, frame: 3 });
        chart = cv;
      } catch (err) { console.log('ROOFAPP error guide chart ' + (err && err.stack)); }
      if (api && api.isOpen()) api.refresh();
    })();
  };

  /* ---------- 6.14.3: the samples ---------- */
  /* Each opens as a plan (not saved), with a card: the question, the answer and where to look. The answer is worked
     out by the engine when the card opens (RP.examples.facts), never written down; here it is only put in words. */
  const U = RP.units, R = RP.report;
  const pc = (v) => Math.round(v * 100) + '%';
  const un = (v) => U.num(Math.round(v));
  const hr = (v) => R.hourText(Math.round(v * 6) / 6);
  const sun = (day, time) => () => { if (A.state.tab !== 'sun') A.setTab('sun'); A.setDay(day); A.setTime(time); RP.views.go({ play: true }); };
  const tab = (key) => () => { if (A.state.tab !== key) A.setTab(key); };
  const firstOurs = () => { const p = A.state.plan; const t = p && p.tables.find((x) => x.ours !== false); return t ? t.id : null; };
  const pickTable = () => { const id = firstOurs(); tab('solar')(); if (id) A.select({ kind: 'table', id }); };
  const theirsId = () => { const p = A.state.plan; const t = p && p.tables.find((x) => x.ours === false); return t ? t.id : null; };
  const note = () => '*Units: an estimate, ' + U.num(A.S.unitsPerKwp) + ' units per kW a year, corrected for the tilt, the facing and the shade on this roof.';
  // a compass bearing as the app writes it ("120° ESE"); a facing by its word when it is a main point
  const dirText = (b) => Math.round(G360(b)) + '° ' + RP.sun.compass(b);
  const G360 = (b) => ((b % 360) + 360) % 360;
  // "6-panel table (2 × 3)" said short, with its article: "a 6-panel table", "an 8-panel table"
  const short = (set) => String(set).replace(/ \(.*\)$/, '');
  const an = (w) => (/^(8|11|18|[aeiou])/i.test(w) ? 'an ' : 'a ') + w;
  const low = (s) => (s ? s.charAt(0).toLowerCase() + s.slice(1) : s);
  const faceWord = (f) => ({ N: 'north', E: 'east', S: 'south', W: 'west' })[RP.sun.compass(f)] || dirText(f);
  /* the answer in words, and where to look: { lines: [text with **bold**], looks: [{ label, sub, act }], units } */
  function words(id, F) {
    const L = [], looks = [];
    if (id === 's1') {
      const t = F.tower;
      L.push(F.dec ? '**21 December**, 9 am to 3 pm: ' + F.dec + ' panels in shade.' : '**21 December**, 9 am to 3 pm: no shade on the panels.');
      if (t) {
        L.push('**The year**: the mobile tower, ' + (F.at ? (Math.round(F.at.d / 100) / 10).toFixed(1) + ' m from our house at ' + dirText(F.at.bearing) + ', ' : '') + 'shades up to ' + t.panels + ' panels between ' + hr(t.from) + ' and ' + hr(t.to) + ', ' + low(R.periodsText(t.periods, true)) + ': ' + t.days + ' days, at most ' + R.minText(t.minutes) + ' a day.');
        L.push('In December the morning sun stands further south and misses the tower; in spring and autumn it passes behind it. A check of the shortest day alone would have passed this roof.');
        if (t.worst) looks.push({ label: 'The worst morning: ' + R.dayText(t.worst.doy) + ', ' + hr(t.worst.h), sub: 'The tower\'s shadow on the panels', act: () => RP.sunui.showYear(Object.assign({ name: 'Mobile tower' }, t)) });
      } else L.push('**The year**: no shade on the panels between 9 am and 3 pm.');
      looks.push({ label: 'Annual shade analysis', sub: 'Every day of the year, every 10 minutes', act: () => { tab('sun')(); RP.sunui.year(); } });
      looks.push({ label: '21 December, 10 am', sub: 'The same morning in winter: the shadow passes beside the panels', act: sun('dec', 10) });
    }
    if (id === 's2') {
      const a = F.a, b = F.b, n = F.nb;
      L.push('**Here**: Table 1 stands beside ' + (n ? n.label + ', ' + U.mm(n.above) + ' mm taller than our roof' : 'a taller neighbour') + '. Solar access ' + pc(a.access) + ', ' + un(a.units) + ' units a year*.');
      L.push('**One metre west**: Solar access ' + pc(b.access) + ', ' + un(b.units) + ' units a year*: **' + un(F.gain) + ' units* more every year** from the same panels.');
      L.push('The neighbour\'s shadow lies on the east end of the table in the mornings. A metre decides how long.');
      looks.push({ label: 'Move the table 1 m west', sub: 'The Solar numbers change with it; Undo puts it back', act: () => { const id = firstOurs(); if (!id) return; A.change((p) => { const t = p.tables.find((x) => x.id === id); t.cx -= 1000; }, { keepPanels: true }); tab('solar')(); A.select({ kind: 'table', id }); } });
      looks.push({ label: '21 June: play the day', sub: 'The neighbour\'s shadow in the morning', act: () => { sun('jun', 7.5)(); } });
    }
    if (id === 's3') {
      L.push('**21 December**: the mumty and its tank shade ' + F.dec + (F.dec === 1 ? ' panel' : ' panels') + ' of the front row' + (F.span ? ', at times between ' + hr(F.span[0]) + ' and ' + hr(F.span[1]) : '') + '.');
      L.push('Over the year: Solar access ' + pc(F.access) + ', ' + un(F.units) + ' units a year*.');
      if (F.raise) L.push('**Raise it**: columns ' + U.mm(F.raise.by) + ' longer (' + U.mm(F.raise.cols[0]) + ' and ' + U.mm(F.raise.cols[1]) + '): no shade on 21 December, ' + un(F.raise.units) + ' units a year*.');
      if (F.move) L.push('**Or move it**: ' + U.mm(F.move.by) + ' further back, the columns as they are: no shade on 21 December, ' + un(F.move.units) + ' units a year*.');
      L.push('Longer columns take more wind and more steel: move it where the roof has room.');
      looks.push({ label: '21 December, 12 noon', sub: 'The shadow on the front row', act: sun('dec', 12) });
      if (F.raise) looks.push({ label: 'Raise the columns by ' + U.mm(F.raise.by), sub: 'This table only; Undo puts it back', act: () => { const id = firstOurs(); if (!id) return; A.change((p) => { const t = p.tables.find((x) => x.id === id); t.extra = (t.extra || 0) + F.raise.by; }, { keepPanels: true }); pickTable(); } });
      if (F.move) looks.push({ label: 'Move it back by ' + U.mm(F.move.by), sub: 'Undo puts it back', act: () => { const id = firstOurs(); if (!id) return; A.change((p) => { const t = p.tables.find((x) => x.id === id); t.cy += F.move.by; }, { keepPanels: true }); pickTable(); } });
    }
    if (id === 's4') {
      const s6 = F.south.six, s8 = F.south.eight;
      L.push('**Facing south**: the 6-panel table ' + (s6.ok ? 'fits, ' + U.mm(s6.playU) + ' × ' + U.mm(s6.playV) + ' mm to spare' : 'does not fit') + '. The 8-panel table ' + (s8.ok ? 'fits.' : 'does not: ' + s8.why + '.'));
      const e = F.east.eight, w = F.west.eight;
      if (e.ok && w.ok && e.out && w.out) L.push('**Facing east or west** the 8-panel table fits only with the glass ' + U.mm(Math.min(e.out, w.out)) + ' to ' + U.mm(Math.max(e.out, w.out)) + ' mm past the house. The app never puts glass past the house by itself.');
      const tl = F.laid.tables;
      L.push('**8 panels, the app\'s answer**: ' + (F.laid.placed >= 8 ? tl.length + ' tables: ' + tl.map((x) => x.name + ', ' + an(short(x.set)) + ' with ' + x.count + ' panels').join('; ') + '.' : 'only ' + F.laid.placed + ' of 8 fit.'));
      looks.push({ label: 'Solar, Fit check', sub: 'Every table, each way it can face, with the mm', act: () => { tab('solar')(); RP.solarui.fitsHere(); } });
      looks.push({ label: 'Solar: the two tables', sub: 'Their cards say where each stands', act: pickTable });
    }
    if (id === 's5') {
      L.push('**Facing south** no free place takes a 6-panel table' + (F.south.out ? ': in front of the mumty its glass would stand ' + U.mm(F.south.out) + ' mm past the house' : '') + '.');
      L.push('**Over the mumty**: at the kit\'s height ' + F.why0.charAt(0).toLowerCase() + F.why0.slice(1) + '. Columns ' + U.mm(F.need) + ' longer (' + U.mm(F.cols[0]) + ' and ' + U.mm(F.cols[1]) + ') carry it over: Solar access ' + pc(F.access) + ', ' + un(F.units) + ' units a year*.');
      if (F.turned) L.push('**Or turned to face ' + faceWord(F.turned.facing) + '**, in front of the mumty, at the kit\'s height: ' + un(F.turned.units) + ' units a year*, ' + un(F.units - F.turned.units) + ' fewer every year.');
      L.push('Longer columns take more wind: check the steel with the supplier before ordering.');
      looks.push({ label: 'Solar, the table: Column height', sub: 'This table: +' + U.mm(F.extra) + ' mm', act: pickTable });
      looks.push({ label: 'Share, Design PDF: the side view', sub: 'The table to scale over the mumty', act: () => RP.doc.open() });
    }
    if (id === 's6') {
      const a = F.walls, b = F.south;
      // "one 10-panel table with 9 panels", "two 6-panel tables, with 6 and 3 panels"
      const tt = (x) => { const T = x.tables, sets = [...new Set(T.map((t) => short(t.set)))]; return T.length === 1 ? 'one ' + sets[0] + ' with ' + T[0].count + ' panels' : sets.length === 1 ? (T.length === 2 ? 'two ' : T.length + ' ') + sets[0] + 's, with ' + T.map((t) => t.count).join(' and ') + ' panels' : T.map((t) => an(short(t.set)) + ' with ' + t.count).join(' and ') + ' panels'; };
      L.push('The front faces ' + F.faces + '° ' + RP.sun.compass(F.faces) + ': the walls are turned ' + Math.abs(F.faces - 180) + '° from south.');
      L.push('**Along the walls**: ' + tt(a) + ', facing ' + dirText(a.facing) + ': ' + un(a.units) + ' units a year*, about ' + un(a.kg) + ' kg of steel.');
      L.push('**Exact south**: ' + tt(b) + ': ' + un(b.units) + ' units a year*, about ' + un(b.kg) + ' kg of steel' + (b.units > a.units ? ': ' + un(b.units - a.units) + ' units* more a year.' : '.'));
      L.push('At this tilt the facing changes the units little. One table along the walls is simpler to mark and needs less steel.');
      looks.push({ label: 'Solar, Facing: Exact south', sub: 'The app lays it out again; Undo puts it back', act: () => { A.change((p) => { p.solar.facing = 'south'; }, { placeAgain: true }); tab('solar')(); } });
      looks.push({ label: 'Solar, Facing: Along walls', sub: 'As it opened', act: () => { A.change((p) => { p.solar.facing = 'walls'; }, { placeAgain: true }); tab('solar')(); } });
    }
    if (id === 's7') {
      const o = F.old, n = F.neu, s = F.onOld;
      if (o) L.push('**The old plant**: ' + o.n + ' panels on a low structure, ' + U.mm(o.front) + ' to ' + U.mm(o.back) + ' mm above the roof (Existing panels, shade only).');
      if (n) L.push('**3 kW more**: the app placed ' + n.name + ', ' + an(short(n.set)) + ', ' + U.mm(F.gap) + ' mm clear of the old panels, its glass ' + U.mm(n.glass[0]) + ' to ' + U.mm(n.glass[1]) + ' mm above the roof. Solar access ' + pc(n.access) + ': the old panels do not shade it.');
      if (s) L.push(s.dec ? '**Its shade on the old panels**: ' + s.dec + ' of ' + s.n + ' in shade on 21 December' + (s.span ? ', between ' + hr(s.span[0]) + ' and ' + hr(s.span[1]) : '') + '; about ' + (Math.round(s.loss * 1000) / 10) + '% of their sun over the year (' + (Math.round(s.alone * 1000) / 10) + '% without the new table). Say it to the customer before the booking.' : '**Its shade on the old panels**: none on 21 December.');
      if (s && s.span) looks.push({ label: '21 December, ' + hr((s.span[0] + s.span[1]) / 2), sub: 'The new table\'s shadow on the old panels', act: sun('dec', (s.span[0] + s.span[1]) / 2) });
      looks.push({ label: 'Solar: Existing 1', sub: 'The old panels, shade only', act: () => { const id = theirsId(); tab('solar')(); if (id) RP.solarui.showTheirs(id); } });
    }
    if (id === 's8') {
      const m = F.parts;
      L.push('**' + F.count + ' panels, ' + R.kwText(F.kwp).replace(' kW', ' kWp') + '** on two roofs, one system: ' + F.tables.map((t) => t.name + ', ' + an(short(t.set)) + (t.set.includes('joined') ? ' (' + t.set.replace(/^.*\((.*)\)$/, '$1') + ')' : '') + ', ' + t.count + ' panels on the ' + t.on.toLowerCase()).join('; ') + '. ' + un(F.units) + ' units a year*.');
      if (m) L.push('**Parts list**: ' + m.steel + ' steel parts, about ' + un(m.kg) + ' kg, ' + m.plates + ' base plates, ' + m.anchors + ' anchors, ' + m.bolts + ' bolts, ' + m.blocks + ' civil blocks (' + U.m3(m.concrete) + ' m³ of concrete).');
      L.push('Larger: Solar, **Maximum** finds the most these roofs take (it works for a few seconds).');
      looks.push({ label: 'Solar, Parts list', sub: 'Share it as a message or a page', act: () => { tab('solar')(); RP.solarui.partsList(); } });
      looks.push({ label: 'Solar: the system and its tables', sub: 'Each table its own card, set and column height', act: tab('solar') });
    }
    return { lines: L, looks, units: L.some((x) => /\*/.test(x.replace(/\*\*/g, ''))) };
  }
  GD.words = words;

  GD.sample = async function (id) {
    const x = SAMPLES.find((s) => s.id === id);
    if (!x) return;
    const p = RP.examples.build(id, A.S);
    const st = A.state, from = st.temp ? st.temp.from : st.plan ? st.plan.id : null;
    await A.openTemp(p, { kind: 'case', id, title: x.n + ' · ' + x.title, from, back: () => GD.open('samples') });
    GD.card(id);
  };
  /* the sample's card: worked out when it opens, after the app has laid out the panels */
  GD.card = function (id) {
    const x = SAMPLES.find((s) => s.id === id);
    if (!x || !A.state.plan) return;
    let F = null, err = null;
    const api = sheet({ title: x.n + ' · ' + x.title, sub: '“' + x.q + '”', content: (api) => {
      if (err) return [h('p', { class: 'hint red', text: 'This answer could not be worked out: ' + err }), h('div', { class: 'acts pad' }, h('button', { class: 'bt tn bl', onclick: () => { api.close(); GD.open('samples'); } }, 'All samples'))];
      if (!F) return [h('div', { class: 'nt', data: { working: 1 } }, h('span', { class: 'spin' }), h('span', { text: 'Working it out on this plan…' }))];
      const W = words(id, F);
      return [
        h('div', { class: 'lbl', text: 'The answer' }),
        h('div', { class: 'gd-ans', data: { answer: id } }, W.lines.map((s) => h('p', { html: bold(s) }))),
        W.looks.length ? h('div', { class: 'lbl', text: 'Where to look' }) : null,
        h('div', { class: 'g' }, W.looks.map((k, i) => h('button', { class: 'kv', data: { look: i }, onclick: () => { api.close(); k.act(); } }, h('span', { class: 'k' }, k.label, k.sub ? h('small', { text: k.sub }) : null), h('span', { class: 'vv', html: RP.ui.icon('chev', 18) })))),
        W.units ? h('p', { class: 'hint', text: note() }) : null,
        h('p', { class: 'hint', text: 'A sample is not saved: change anything in it. Its menu (the three dots) brings this card back.' }),
      ];
    } });
    (async () => {
      // the panels the app lays out when the sample opens come first
      for (let k = 0; k < 400 && A.state.busy; k++) await new Promise((r) => setTimeout(r, 50));
      try {
        const year = id === 's1' ? await A.year() : null;
        F = await RP.examples.facts(id, A.state.plan, A.S, { year });
        if (!F) err = 'no answer for this plan';
      } catch (e) { err = (e && e.message) || 'an error'; console.log('ROOFAPP error sample ' + id + ' ' + (e && e.stack)); }
      console.log('ROOFAPP sample ' + JSON.stringify({ id, ok: !!F, err }));
      if (api && api.isOpen()) api.refresh();
    })();
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);

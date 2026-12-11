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

  GD.open = function () {
    sheet({ title: 'How to use', sub: 'The work in five steps, then worked examples you can open.', tall: true, content: (api) => [
      h('ol', { class: 'gd-steps' }, FLOW.map((s) => h('li', { html: bold(s) }))),
      h('div', { class: 'lbl', text: 'Moving round the 3D view' }),
      h('ul', { class: 'gd-steps' }, VIEW.map((s) => h('li', { html: bold(s) }))),
      // 6.6: how a tower, a tree or a pole round the house is measured on site
      h('div', { class: 'lbl', text: 'On site' }),
      h('div', { class: 'g' }, h('button', { class: 'kv', data: { guide: 'measure' }, onclick: () => { api.close(); GD.measure(); } }, h('span', { class: 'k' }, 'Measuring around the house', h('small', { text: 'The distance and direction of a tower, a tree, a pole, a hoarding' })), h('span', { class: 'vv', html: RP.ui.icon('chev', 18) }))),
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
})(typeof globalThis !== 'undefined' ? globalThis : this);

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
    /* 6.15.0 (Bharat, 17 Dec, 21:07: the worked examples "so that they shows the capabilities of app"): each a real
       kind of roof; its sheet says what the app does there (does), then the taps (steps). The numbers in the words
       are checked by the engine tests and the finger tests. */
    /* ---------- easy ---------- */
    {
      id: 'house', title: 'Standard house, 3 kW', about: 'The site in 3D from the paper sketch: the sunniest position found, and the design PDF prepared.',
      does: [
        'Builds the site in 3D from the sketch: the house, the mumty, the tank, the water heater, the AC units, the neighbours and the neem across the road.',
        'Finds the place where the panels get the most sun. Here that is the front left of the roof: in the middle, the taller neighbour to the east would shade 3 panels on winter mornings.',
        'Works out the shade of the whole year and the units a year*, and makes the design PDF on the phone.',
      ],
      steps: [
        'On the roof, measure the four walls inside the parapet (wall to wall, the parapet not counted), the parapet height, and the mumty: its length, width, height and how far it is from two walls.',
        '**New plan**: enter the roof inside the parapet, 9,000 × 12,000, **G+1**, and the side the front faces. Tap **Start**.',
        '**Build**, tap the house, **Parapet**: 900.',
        '**Add**, **Mumty**: 3,000 × 2,700 × 2,400. Hold it and drag it to its corner, then enter **From wall 3** and **From wall 4**. Look at it, **Add**, **Tank**: it goes on the mumty.',
        '**Add**, **Water heater**, **AC** and **Dish**, each where it stands.',
        '**Add**, **Around**, **Neighbour**: one on each side, by their floors: the east one is G+2, a floor taller than the house. **Tree**: the neem across the road, its height and crown, its distance and direction.',
        'Tap **Irradiance map** on the view: the roof coloured by the sun it gets over the year, at the height of the panels.',
        '**Solar**, **3 kW**: 6 panels of 580 W on a 6-panel table, at the front left of the roof, its optimised position. **Sun**, 21 December: no panels shaded.',
        '**Share**, **Design PDF**: check the pages, then **Share PDF**.',
      ],
    },
    {
      id: 'sixkw', title: '6 kW: table chosen by panel wattage', about: 'With 580 W panels two 6-panel sets are joined into one table; with 620 W one 10-panel table carries all ten.',
      does: [
        'Counts the panels for the size and the panel: 11 of 580 W, or 10 of 620 W.',
        'Picks the structure set: two 6-panel sets joined by their purlins into a 12-panel table, or one 10-panel table with no place empty.',
        'Puts the empty place where App settings say, and lets you move it.',
        'Lists the other ways the sets can stand (Sets), and the parts of each table.',
      ],
      steps: [
        '**Solar**, **6 kW** with the **580 W** panel: 11 panels. The app joins two 6-panel sets into one 12-panel table: the purlins are joined as the structure type says (lapped 150 mm over a frame and bolted, for ASK).',
        'The table has 12 places for the 11 panels. The empty place is in the middle of the front row. App settings (on Home), Clearances, **Empty places on a set**, changes this.',
        'Tap the table, **Panels**: tap a panel to take it off, tap **+** on an empty place to put a panel there.',
        '**Panel**: Waaree G12R, **620 W**. Now 6,000 ÷ 620 is 10 panels: the app puts them on one 10-panel table (2 × 5), 3 frames, no place empty, less steel than two sets.',
        '**Sets** lists the other ways, such as two separate tables where the roof has room in two places. Sets of 4, 6, 8 and 10 panels join into tables of up to 20.',
        '**Columns and civil blocks** gives every civil block from two walls. **Parts list** gives the steel, the plates and the bolts.',
      ],
    },
    {
      id: 'free', title: 'Elevated table over a usable area', about: 'Clothes lines and pots kept in use: a keep-free area, and the table raised for headroom under it.',
      does: [
        'Keeps an area free that the family uses: no table and no column is put on it, by the app or by hand.',
        'Raises one table: its columns 2,400 and 3,000 in place of 1,800 and 2,400, so a person walks under it.',
        'Shows the worker under the table in 3D, at his true height, 1,727 mm.',
        'Counts the longer columns in the steel and the parts list.',
      ],
      steps: [
        'Ask the family what they use the roof for and where: here the clothes lines at the front and the pots along the west wall.',
        '**Add**, **Keep free**: 8,000 × 3,600 along the front wall. **Add**, **Pots**: 400 × 5,600 along wall 4.',
        '**Solar**, **3 kW**: the app places the 6-panel table behind the free area. Drag it onto the free area: it turns red and says it is on the keep free area.',
        'Tap the table, **Column height**: **+600**. The columns become 2,400 and 3,000: the card says **This table: +600 mm**.',
        'Turn the view to eye height under the table: the worker stands under it with room over his head.',
        '**Share**, **Design PDF**: the structure page draws this table with its own columns.',
      ],
    },
    /* ---------- medium ---------- */
    {
      id: 'lshape', title: 'L-shaped roof with an angled wall', about: 'Drawn wall by wall; one diagonal fixes the slant. No angle is ever asked.',
      does: [
        'Takes any outline wall by wall, with no angle to measure: one diagonal fixes a slanted wall.',
        'Closes the outline itself and calculates the last wall, to check with the tape.',
        'Finds the arm of the L where the panels get the most sun, and measures every column from two walls it faces.',
      ],
      steps: [
        'Walk round the roof from the front left corner and note each wall in order: its direction and its length. Note one diagonal across the slanted corner.',
        '**New plan**, **Start with a custom outline**.',
        'Pick the direction of wall 1, enter its length, then the next wall: right 10,000, up 6,000, left 4,500, up 5,000, left 4,000.',
        'The slanted wall: tap **Slanted**, tap roughly where it ends and enter its length, 2,121. The app asks for one diagonal to fix the corners.',
        '**Close**: the app calculates the last wall (9,500). Check that number with the tape. **Use this shape**.',
        '**Solar**, **5 kW**: 9 panels on a 10-panel table on the wide front arm. **Columns and civil blocks** measures each from two walls, never a minus.',
      ],
    },
    {
      id: 'things', title: 'Roof with many obstructions', about: 'A railing, a screen wall, a tin shed, a tank on a stand, a duct with its shade, AC units, a dish, pots.',
      does: [
        'Models each object as it is made: a sloped tin shed on posts, a tank on a stand, the duct with its tattar and a tin shade over it, a railing on the front wall.',
        'Works out the shade of each: the bars of a railing stop only a part of the sun, a polycarbonate sheet lets light through, a bamboo shade does not.',
        'Keeps every column and civil block off them, with the clearance App settings keep round a tank.',
      ],
      steps: [
        '**Build**, tap the house, **Roof edge**, **Edit walls**: wall 1 **Railing** (1,000 on a base of 150). Under **Sections of another height**, **Add a section**: wall 2, 3,500 long, 1,800 high, where the screen wall stands.',
        '**Add**, **Tin shed**: 4,000 × 3,000, 2,400 high. Its card: **On posts**, **Tin**, **Slope** 10°, the low side to the front.',
        '**Add**, **Tank on a stand**: its **Lift** is the stand, 1,200. **Add**, **Duct (tattar)**: 1,200 × 1,200, its wall 300 high; its card, **Sheet**: a tin shade 1,000 over it.',
        '**Add** the AC units, the dish and the pots where they stand.',
        '**Solar**, **4 kW**: the app finds room for an 8-panel table (7 panels) clear of all of them. Drag it over the shed: it turns red and says why.',
        '**Sun**: move the time on 21 December and watch the shadow of each one; **Annual shade analysis** lists what shades the panels and when.',
      ],
    },
    {
      id: 'tight', title: 'Narrow roof: table sizes that fit', about: 'A narrow roof with two mumties, a duct and AC units. Sizes that fit gives the answer before a size is promised.',
      does: [
        'Answers before a size is promised: Sizes that fit lists every table size, the one reason one does not fit and the mm it misses by.',
        'Tries the other facings for you, and never hides glass past the house: an overhang is shown in mm.',
        'Gives every civil block from two walls, so the marking on a tight roof is exact.',
      ],
      steps: [
        'Sketch the roof as the team does today: every wall, each mumty with its height, the duct, the AC units, and the parapet.',
        '**New plan**: 4,380 × 12,810. Here the front faces north, so the panels will face the far end.',
        '**Build**: **Parapet** 700, thickness 130. Add both mumties, the duct and the AC units with their sizes. Drag each to its place and enter its distance from two walls.',
        '**Solar**, **Sizes that fit**, **Empty roof**. At azimuth 180°, the 4-panel and the 6-panel table fit, the 6-panel with a small margin. The 8-panel table and larger do not: the reason and the missing mm are shown.',
        'Tap the 6-panel row to place it. A small margin means the marking on the roof must be exact.',
        'If nothing fits facing south, try the other **Facing** chips. An overhang past the house is always shown in mm, never hidden.',
      ],
    },
    /* ---------- tough and big ---------- */
    {
      id: 'colony', title: 'Dense colony: shading from all sides', about: 'Neighbours of three heights, a hoarding, three kinds of trees, an overhead tank, a mobile tower, a pole.',
      does: [
        'Takes everything round the house: neighbours by their floors or a typed height, one with its own panels and a hoarding, a neem, an ashoka and a palm, the colony\'s overhead tank, a mobile tower, a pole.',
        'Finds the one place on the roof that all of them leave in the sun on 21 December.',
        'Annual shade analysis then names what still reaches the panels in the year: here only the mobile tower, on spring and autumn mornings, and the thin line of the lightning arrester.',
      ],
      steps: [
        'For every taller object round the roof note three numbers: its height (or its floors), its distance from the house and its direction. How to use, **Measuring the surroundings**, shows where to stand and how.',
        '**New plan**: 9,000 × 12,000, **G+2**. **Add**, **Around**, **Neighbour**: west G+3 with its mumty, east G+2, behind G+4.',
        'On the east neighbour: **Add**, **Solar**, **Existing panels** (shade only), and **Around**, **Hoarding** on its roof.',
        '**Tree**: the neem (wide), the ashoka (tall and narrow), the palm, each with its height, crown, distance and direction. **Overhead tank**, **Mobile tower**, **Pole** the same way.',
        '**Solar**, **5 kW**: 9 panels on a 10-panel table, at the front right of the roof.',
        '**Sun**, **Annual shade analysis**: every day of the year, every 10 minutes. Each object that shades is listed with its days, its hours and the panels it reaches.',
      ],
    },
    {
      id: 'most', title: '25 kW on a school roof', about: 'Three long tables on a big roof, 20, 16 and 8 panels, none in the shade of another, and the parts to order.',
      does: [
        'Lays out 44 panels on three tables round the stair rooms, the ducts and the AC units: a 20-panel table (two 10-panel sets joined), a 16-panel table (two 8-panel sets joined) and an 8-panel table.',
        'Keeps each table out of the shade of the others on 21 December, and out of the shade of all else.',
        'Lists the order for all three: 106 steel parts, about 700 kg, 28 base plates, 112 anchors, 504 bolts, 28 civil blocks.',
        '**Maximum** fills the same roof with as many tables as fit, none shading another.',
      ],
      steps: [
        '**New plan**: 16,000 × 22,000, **Parapet** 1,000, thickness 230.',
        '**Add** the two stair rooms at the back with their tanks, the two ducts and the AC units of the office on the east wall.',
        '**Solar**, **25 kW**: 44 panels of 580 W. The app tries the tables that add up to it, 4 to 20 panels each, and places each where it generates the most without shading the ones already placed.',
        'Tap a table for its card: its set, its columns, its civil blocks from two walls.',
        'Tap **Parts list**: every part of every table, with its weight, the bolts and the concrete; **Share** sends it to the supplier, as a message or a page.',
        'Tap **Maximum**: the app fills the roof with as many tables as fit, and the count says how many panels that is.',
      ],
    },
    {
      id: 'big', title: '10 kW on two roof levels', about: 'A G+2 house with a floor on its back half: a table on each roof, one system, a neighbour with its own panels.',
      does: [
        'One system on two roofs: a table on each, each with its own set, columns and card.',
        'Moves a panel from one table to an empty place of the other.',
        'Finds when the taller neighbour with its own panels shades the new panels, day by day through the year, and with one tap the optimised position for both tables.',
        'Lists the steel, the plates, the anchors and the concrete of both tables for the order.',
      ],
      steps: [
        'Build the house (10,000 × 16,000, G+2), then **Add**, **Part floor** on the back half (5,500 deep): its roof is one floor higher. Put the mumty and its tank on that roof.',
        '**Solar**, **10 kW** with the 580 W panel: 18 panels. On a roof in two levels the app needs two tables.',
        '**Add table**, then its size, 4 to 20 panels: the app adds it at its optimised position. Table 1: a 12-panel table, two 6-panel sets joined (11 panels), on the G+2 roof. Table 2: an 8-panel table (7 panels) on the G+3 roof.',
        '**Layout** reads **Manual**: both tables are locked where they were placed. The table lists each with its panels, its panels shaded on 21 December and its generation; each has its own card, table size and column height.',
        '**Add or remove panels** works on both tables at once: a panel taken off one can go on an empty place of the other.',
        'The neighbour to the east is G+3 with panels of its own (**Existing panels**, shade only). **Sun**, **Annual shade analysis**: it shades up to 4 panels of Table 1 between 9 am and 10 am, late August to mid April.',
        '**Optimise**, in the Layout cell: the app moves both tables, the 12-panel table to the higher roof and the 8-panel table to the front left of the lower one. No panel is shaded on 21 December, and the plant makes about 275 units* more a year. **Undo** puts them back.',
        'The lightning arrester stands on a **pillar** of its own between the tables: its card, **Mounting**, **On a pillar**, height 2 m.',
      ],
    },
  ];
  GD.EXAMPLES = EXAMPLES;
  GD.LEVELS = RP.examples.LEVELS;
  // any plan of engine/examples.js: the worked examples, and those of 6.9 that the links and the tests still open
  GD.plan = (id) => RP.examples.build(id, A.S);

  const FLOW = [
    '**Measure and sketch** on paper as now: walls, parapet, everything on the roof, everything taller around it.',
    '**New plan**: the house size or its outline, the floors, the side the front faces.',
    '**Build**: add what stands on the roof and around it. Every size is entered in mm. Hold an object to move it.',
    '**Solar**: pick the system size and the panel. The app places the tables where they generate the most, and again after every change. A table moved manually is locked; **Optimise** shows when it would generate more elsewhere. **Sizes that fit** lists the table sizes for a roof.',
    '**Share**: the design PDF with every view, the picture, the message and the plan file.',
  ];

  // 6.3: moving round the 3D view
  const VIEW = [
    '**One finger** slides the view. A quick flick glides on; a finger on the view stops it.',
    '**Two fingers**: pinch to zoom, twist to turn. **Both up together** tilt the view to a side view: it swings down round the spot under your fingers to eye height over the roof, then turns to look level and up. **Both down** tilt it back.',
    '**The round button** at the foot of the view: a tap turns the view a quarter; slide on it to turn and tilt.',
    '**Double tap** comes closer. The **cube** button brings back the best view of the roof, **Top** a flat plan.',
    '**Hold** a block or a table to move it. A small one also has a move handle beside it.',
    '**Irradiance map**, the last button at the top right: the roof coloured by the sun it gets over the year, and the optimised position marked. Tap the mark to move the table there. Tap the button again to hide it.',
  ];

  GD.open = function (at) {
    // 6.14.3: opened at a part of it (Back from a sample comes back to the samples)
    if (at) setTimeout(() => { const el = document.querySelector('.sheet [data-sec="' + at + '"]'); if (el) el.scrollIntoView({ block: 'start' }); }, 60);
    sheet({ title: 'How to use', sub: 'The workflow in five steps, guides, sample designs and worked examples.', tall: true, content: (api) => [
      h('ol', { class: 'gd-steps' }, FLOW.map((s) => h('li', { html: bold(s) }))),
      h('div', { class: 'lbl', text: 'Moving round the 3D view' }),
      h('ul', { class: 'gd-steps' }, VIEW.map((s) => h('li', { html: bold(s) }))),
      // 6.14.3: the guides, each one screen with a picture; 6.6: how a tower, a tree or a pole round the house is measured
      h('div', { class: 'lbl', data: { sec: 'guides' }, text: 'Guides' }),
      h('div', { class: 'g' },
        GUIDES.map((g) => h('button', { class: 'kv', data: { guide: g.id }, onclick: () => { api.close(); GD.guide(g.id); } }, h('span', { class: 'k' }, g.title, h('small', { text: g.about })), h('span', { class: 'vv', html: RP.ui.icon('chev', 18) }))),
        h('button', { class: 'kv', data: { guide: 'measure' }, onclick: () => { api.close(); GD.measure(); } }, h('span', { class: 'k' }, 'Measuring the surroundings', h('small', { text: 'The distance and direction of a tower, a tree, a pole, a hoarding' })), h('span', { class: 'vv', html: RP.ui.icon('chev', 18) }))),
      // 6.14.3: the samples, each a question a tape and a guess cannot answer
      h('div', { class: 'lbl', data: { sec: 'samples' }, text: 'Sample designs' }),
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
     distance in any direction". Two numbers fix where an object round the house stands: its distance (the
     shortest gap from the wall of the house, or from the corner of the house, to its nearest side) and its direction (from the
     middle of the roof). The app counts them the same way (RP.plan.fromHouse). */
  const MEASURE = {
    distance: [
      'It is the **shortest gap** from the outer wall of the house to the **nearest side** of the object: square to the wall it faces, or **from the corner** when it stands off a corner.',
      '**Near**: a tape on the ground, from the foot of the wall of the house to the trunk, the pole, or the nearest leg of a tower, hoarding or tank. Or a laser meter held level at the edge of the roof.',
      '**Far, or where you cannot walk**: Google Maps, satellite view. Long-press the corner of the house nearest to the object so a red pin drops, open the pin\'s card at the bottom, tap **Measure distance**, then slide the map until the circle is on the near side of the object.',
      'If a lightning bolt shows at the foot of Google Maps, it is in Lite mode and has no measuring tool.',
      'Type it on the card, **Distance from the house**, in metres: 12.5.',
    ],
    direction: [
      'Stand **in the middle of the roof**, not at the front edge: the direction is counted from the middle. Every metre you stand off the middle can move the object about a metre on the plan.',
      'If a mumty or a tank stands in the middle, stand beside it, as close to the middle as you can.',
      'Hold the phone flat at chest height, an arm\'s length from steel: a tank stand, a railing, the mumty door, an AC unit. Steel turns a phone compass.',
      'On the card, **Direction from the house**, **Use the phone\'s compass**. Point the **top edge** of the phone at the middle of the object, wait for the number to settle, then tap **Use**.',
      'If the number jumps, move the phone in a figure of eight a few times and point again. A phone with no compass: pick the nearest of the eight directions, or type the degrees.',
    ],
    check: [
      'Tap **Top**: the flat plan should match Google Maps from above. An object on the wrong side means a wrong direction.',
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
    t('The house', hx + 20, hy + 34, { w: 700, px: 21 });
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
    line([34, H - 62], [74, H - 62], { c: RED, lw: 4 }); t('Distance: the shortest gap, from the wall of the house or corner to the nearest side', 86, H - 62, { px: 16, c: '#5A5A60' });
    line([34, H - 28], [74, H - 28], { c: BLUE, lw: 2.5, dash: [9, 7] }); t('Direction: from the middle of the roof, by the phone\'s compass', 86, H - 28, { px: 16, c: '#5A5A60' });
    return cv;
  }
  GD.measure = function () {
    let fig = null;
    try { fig = measureFig(760, 850).toDataURL('image/png'); } catch (err) { console.log('ROOFAPP error guide measure ' + (err && err.stack)); }
    sheet({ title: 'Measuring the surroundings', sub: 'A tower, a tree, a pole, a hoarding or an overhead tank: two numbers fix where it stands.', tall: true, content: (api) => [
      fig ? h('img', { class: 'gd-fig', src: fig, alt: 'The house from above: where to stand, a tower measured from the corner, a tree measured square to the wall' }) : null,
      h('div', { class: 'lbl', text: '1. Distance from the house' }),
      h('ol', { class: 'gd-steps' }, MEASURE.distance.map((s) => h('li', { html: bold(s) }))),
      h('div', { class: 'lbl', text: '2. Direction from the house' }),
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
      // 6.15.0: what the app does on this roof, before the taps
      e.does ? h('div', { class: 'lbl', text: 'Features shown' }) : null,
      e.does ? h('ul', { class: 'gd-steps gd-does' }, e.does.map((s) => h('li', { html: bold(s) }))) : null,
      h('div', { class: 'lbl', text: 'Site sketch' }),
      fig ? h('img', { class: 'gd-fig', src: fig, alt: 'Sketch of the roof with its measurements' }) : null,
      h('div', { class: 'lbl', text: 'Steps' }),
      h('ol', { class: 'gd-steps' }, e.steps.map((s) => h('li', { html: bold(s) }))),
      // units a year are an estimate wherever they are written
      (e.does || []).concat(e.steps).some((s) => /units[^*]{0,12}\*(?!\*)/.test(s)) ? h('p', { class: 'hint', text: note() }) : null,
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
    const key = ['Walls, inside the parapet: from the front left corner, wall by wall', 'Roof edge: the parapet\'s height and thickness on each wall', 'On the roof: each object\'s size, then From wall twice', 'Heights: a tape where you can reach, else the phone', 'Around: distance from the wall of the house, direction from the middle'];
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
    t('The house', 48, G0 - 26, { w: 700, px: 16 });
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
    t('the roof', 636, (R0 + T[1]) / 2 + 10, { px: 14, w: 600, c: GREEN });
    t('the roof', 310, R0 + 14, { px: 13, c: GREEN });
    // how far floors counted can be off
    t('Floors counted: ±500 mm. The phone: about 1 part in 20. A tape: ±20 mm.', 380, 596, { w: 600, px: 15, al: 'center', c: GOLD });
    t('Its top above the roof = eye height + d × tan a', 380, 632, { w: 700, px: 17, al: 'center' });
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
    const k8 = probe('2x4'), k4 = probe('2x2');
    const RWmm = bb[2] - bb[0], RLmm = bb[3] - bb[1], sc = 440 / RLmm, rw = RWmm * sc, rl = RLmm * sc;
    const roof = (x, label) => { rect(x - 8, 70 - 8, rw + 16, rl + 16, { fill: WALL, c: '#3A3A40', lw: 2.5 }); rect(x, 70, rw, rl, { fill: '#FFFFFF', c: '#3A3A40', lw: 1.2 }); t(label, x + rw / 2, 40, { w: 700, px: 16, al: 'center' }); };
    const table = (x, y, k, n, col, dash) => { const w = k.blocksU * sc, h = k.blocksV * sc; rect(x - w / 2, y, w, h, { fill: dash ? 'rgba(196,38,29,0.10)' : 'rgba(46,125,50,0.16)', c: col, lw: 2.5, dash: dash ? [8, 6] : [] }); t(n, x, y + h / 2, { w: 700, px: 15, c: col, al: 'center' }); return h; };
    const L = 110, Rx = 470;
    roof(L, 'One 8-panel table');
    roof(Rx, 'Two 4-panel tables');
    const cx1 = L + rw / 2, h8 = table(cx1, 70 + rl * 0.45, k8, '8-panel', RED, true);
    dim([cx1 - (k8.blocksU * sc) / 2, 70 + rl * 0.45 + h8 + 26], [cx1 + (k8.blocksU * sc) / 2, 70 + rl * 0.45 + h8 + 26], U.mm(Math.round(k8.blocksU)) + ' needed', { c: RED, px: 13, dy: 16 });
    dim([L, 70 + rl * 0.45 - 30], [L + rw, 70 + rl * 0.45 - 30], U.mm(Math.round(RWmm)) + ' roof', { px: 13, dy: -16 });
    const cx2 = Rx + rw / 2, h4 = table(cx2, 70 + rl * 0.18, k4, '4-panel', GREEN, false);
    table(cx2, 70 + rl * 0.18 + h4 + 60, k4, '4-panel', GREEN, false);
    t('The tight roof of the samples, 4,380 wide inside its parapet; each table by its civil blocks, to scale', 380, 580, { px: 14, al: 'center', c: INK2 });
    return P.cv;
  }

  const pause = () => new Promise((ok) => setTimeout(ok, 0));
  /* 6.16.0: the best position: the roof of the example Standard house from above, coloured by the app's own Sun map, with
     the table where the app puts it */
  async function figBest() {
    const p = RP.examples.build('house', A.S);
    PL.normalise(p, A.S);
    await RP.layout.place(p, A.S, { pause });
    const res = RP.report.evaluate(p, A.S), W = res.W, H = W.house, m = await RP.sunmap.roofOf(p, res, H, { pause });
    const P = pen(760, 720), { c, t, poly, rect, circ, tag, north, arrow } = P, bb = RP.geo.bbox(H.poly);
    const sc = Math.min(430 / (bb[2] - bb[0]), 560 / (bb[3] - bb[1])), x0 = 96, y0 = 44, X = (q) => [x0 + (q[0] - bb[0]) * sc, y0 + (bb[3] - q[1]) * sc], pts = (l) => l.map(X);
    north(44, 78);
    // the taller neighbour, on the side it stands
    const nb = W.list.filter((w) => w.kind === 'neighbour').sort((a, b) => b.top - a.top)[0], right = x0 + (bb[2] - bb[0]) * sc;
    if (nb) { c.save(); c.beginPath(); c.rect(right + 4, y0 - 20, 760 - right - 24, 600); c.clip(); poly(pts(nb.poly), { fill: '#DCE1EA', c: '#8A93A3', lw: 2 }); c.restore(); }
    poly(pts(H.poly), { fill: WALL, c: '#3A3A40', lw: 3 });
    // the map, cell by cell, inside the parapet
    c.save(); c.beginPath(); pts(m.poly).forEach((q, i) => (i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]))); c.closePath(); c.clip();
    const w = Math.ceil(m.step * sc) + 1;
    for (let j = 0; j < m.ny; j++) for (let i = 0; i < m.nx; i++) { const q = X([m.bb[0] + i * m.step, m.bb[1] + j * m.step]); c.fillStyle = 'rgb(' + RP.sunmap.color(m.sun[j * m.nx + i]).join(',') + ')'; c.fillRect(q[0] - w / 2, q[1] - w / 2, w, w); }
    c.restore();
    // what stands on the roof, and the table in the best position
    for (const o of W.list) if (o.parent === H.id && o.shape !== 'hole' && o.kind !== 'chajja') poly(pts(o.poly), { fill: 'rgba(255,255,255,.82)', c: '#3A3A40', lw: 1.6 });
    const mu = W.list.find((o) => o.kind === 'mumty' && o.parent === H.id), g = res.ours[0];
    if (mu) { const q = X(mu.c); t('Mumty', q[0], q[1], { w: 700, px: 15, al: 'center' }); }
    if (g) {
      poly(pts(g.foot), { fill: 'rgba(16,38,70,.62)', c: '#FFFFFF', lw: 4 });
      const q = X([g.t.cx, g.t.cy]);
      t('Best', q[0], q[1] - 10, { w: 700, px: 17, c: '#FFFFFF', al: 'center' }); t('position', q[0], q[1] + 11, { w: 700, px: 17, c: '#FFFFFF', al: 'center' });
    }
    if (nb) { const cx = Math.min(right + (760 - right) / 2, 740); t('Neighbour,', cx, y0 + 250, { w: 700, px: 16, al: 'center', c: INK2 }); t('a floor taller', cx, y0 + 272, { px: 15, al: 'center', c: INK2 }); }
    t('FRONT', x0 + ((bb[2] - bb[0]) * sc) / 2, y0 + (bb[3] - bb[1]) * sc + 24, { w: 700, px: 15, al: 'center', c: INK2 });
    // the key
    const kx = 96, kw = 430, ky = 668;
    for (let i = 0; i < kw; i += 2) { c.fillStyle = 'rgb(' + RP.sunmap.color(0.5 + (0.5 * i) / kw).join(',') + ')'; c.fillRect(kx + i, ky, 3, 16); }
    t('50% and less', kx, ky + 34, { w: 600, px: 15 }); t('100%', kx + kw, ky + 34, { w: 600, px: 15, al: 'right' });
    t('Solar access at panel height', kx + kw + 24, ky + 8, { px: 15, c: INK2 });
    return P.cv;
  }
  /* the annual chart of the sample S1, worked out by the engine */
  async function figYear() {
    const p = RP.examples.build('s1', A.S);
    PL.normalise(p, A.S);
    const res = RP.report.evaluate(p, A.S);
    const y = await RP.shade.yearShade(res.W, res.tables, A.S, { pause });
    const w = 740, px = 18, rowH = 26, hh = Math.ceil(px * 1.7 + 12 * rowH + px * 6.2 + 4) + 28, cv = h('canvas', { width: w, height: hh, class: 'gd-fig' });
    const ctx = cv.getContext('2d');
    ctx.fillStyle = '#FFFFFF'; ctx.fillRect(0, 0, w, hh);
    RP.doc.yearChart(ctx, y, A.S, 16, 14, w - 32, { px, rowH, labelW: 48, frame: 3 });
    return cv;
  }

  const GUIDES = [
    { id: 'first', title: 'First design, step by step', about: 'For a new site executive: the sequence that gives an accurate first design.', fig: () => RP.doc.sketch(PL.samplePlan(A.S), 760, 900), alt: 'The sketch of the sample site as made on paper',
      parts: [
        ['On site', ['**Sketch and measure** on paper, in the order of the guide Site measurement sequence: the walls inside the parapet, the roof edge, each object on the roof with two distances, the heights, what stands around.', '**The facing**: stand in the middle of the roof, the phone flat, away from steel: the way wall 1, the front, looks out. In sunshine, the shadow of a pole reads it better.']],
        ['In the app', ['**New plan**: Select lead (today\'s visits come first). The roof inside the parapet, the floors, the facing. **Start**.', '**Build**: tap the house, **Roof edge**: the parapet on each wall. **Add**, **Mumty**: its size, then **From wall** twice. On it, the tank. Then the duct, the AC units, anything that stands up.', '**Add**, **Surroundings**: each neighbour by its side and its floors (a measured height is better), trees, a tower, with their distance and direction.', '**Solar**: the system size. The app places the tables where the sun is best, and says why when they do not fit (the guide When the system does not fit).', '**Sun**: 21 December and the annual shade analysis (the guide Reading the shadow analysis).', '**Share**, **Design PDF**: check every page, then **Share PDF** on WhatsApp.']],
      ], acts: [['Open the sample plan', () => RP.share.firstPlan()]] },
    { id: 'order', title: 'Site measurement sequence', about: 'One round of the roof in this order, with no number measured twice.', fig: figOrder, alt: 'A roof from above with the order of measuring, 1 to 5',
      parts: [
        ['In this order', ['**Walls, inside the parapet**: from the front left corner, each wall in turn, from the face of the parapet to the face of the next (the parapet is not counted). A roof that is not a rectangle: each wall, and one diagonal when Draw asks for it.', '**Roof edge**: on each wall, the parapet\'s height and thickness, a railing, a stretch of another height (a section), and whether it stands on the wall or on the chajja\'s edge.', '**What stands on the roof**: each object\'s size first, then its distance from two walls (**From wall** twice, to the walls its card names): the mumty and its door, the tank, the duct, the AC units, a shed, a water heater.', '**Heights**: the mumty, the tank, a shed, a section of the parapet: a tape where you can reach, else the phone (the guide Measuring heights).', '**Around**: neighbours (their floors; a measured height is better), trees, poles, a tower: the distance from the wall of the house and the direction from the middle of the roof (Measuring the surroundings).']],
        ['Then check', ['**Share**, **Design PDF**, the page **Roof dimensions**: every number typed, on one drawing. Hold it against the paper.']],
      ] },
    { id: 'heights', title: 'Measuring heights', about: 'Counted floors, the phone or a tape, and the tolerance of each.', fig: figHeights, alt: 'The roof, the phone at the eyes, and the sight line to the top of a neighbour',
      parts: [
        ['Tolerance used in the calculations', ['**Laser meter**: ±10 mm. **Tape**: ±20 mm. **Typed from a drawing**: ±50 mm.', '**Measure with the phone**: about 1 part in 20; the app counts ±400 mm.', '**Floors counted**: ±500 mm. Floors and parapets are not all of one height.']],
        ['With the phone', ['**An object on the roof** (the mumty, a tank): its card, **Height**, **Measure with the phone**. Aim the ring at its foot, then at its top. No tape needed.', '**A neighbour or a tree**: stand at the edge of the roof nearest to it. Type the distance first (from the plan or a tape), then aim at its top: the app gives its top above the floor you stand on.', '**Your eyes**: App settings, Device, Eye height: your own, once (1,520 at first).']],
        ['Effect on the shadow analysis', ['A height 300 mm more or less moves a period of shade by a few days. The annual shade analysis lists **Possible shade**: what would shade if it were as much taller as its height can be off. Measure those first.']],
      ] },
    { id: 'facing', title: 'Building orientation', about: 'The orientation sets every shadow: a compass reading away from steel, checked against the satellite image.', fig: figFacing, alt: 'A house turned off south, where to stand with the phone, and the sun of 21 December',
      parts: [
        ['Effect on the shadow analysis', ['The sun\'s position is calculated from the facing. The sun moves about 15° of its path an hour, so 5° of facing off moves every shadow by about 20 minutes: a neighbour\'s shade that starts at 9:20 would show at 9:00 or 9:40.', 'The units change little with the facing at the kit\'s tilt: the sample **Parallel to the walls or true south** works it out for 30°.']],
        ['With the phone\'s compass', ['Stand **in the middle of the roof**, not at its edge.', 'Hold the phone **flat** at chest height, an arm\'s length from steel: a tank stand, a railing, the mumty\'s door, an AC unit. Steel turns a phone\'s compass.', 'The house\'s card, **House facing**, **Use the phone\'s compass**: point the top edge of the phone the way wall 1, the front, looks out. Wait for the number to settle.', 'If the number jumps, move the phone in a figure of eight a few times, then point again.']],
        ['By the sun, from a shadow', ['With the sun out this reads better than a compass, and no steel turns it: the house\'s card, **House facing**, **By the sun, from a shadow**.', 'Hold the phone with wall 1 towards you, as on the drawing. Turn the shadow on the screen until it lies as the shadow of a pole, a tank\'s leg or the mumty\'s edge lies on the roof, then tap **Use**.', 'Best when the sun is neither low nor overhead: before 11 am or after 2 pm.']],
        ['Check in the top view', ['Tap **Top**: the flat plan should look like Google Maps in satellite view. A front that looks the wrong way means a wrong facing. A new plan can also start from a satellite image.']],
      ] },
    { id: 'best', title: 'Optimised position', about: 'The Irradiance map and Optimise: what they show, and what they do not weigh.', fig: null, work: figBest, working: 'Calculating the irradiance map of a sample…', alt: 'The roof of the standard house from above, coloured by the sun it gets over the year, the table at its optimised position',
      parts: [
        ['The Irradiance map', ['**Irradiance map**, the last button at the top right of the view, colours each roof by the share of the year\'s sun that reaches it at the height of the panels: green the most, red the least. The buildings, the trees and what stands on the roof count; the plan\'s own tables do not, as they can move.', 'The outline marked **Optimised position** is where the table generates the most. Tap the mark to move the table there.', 'Change the site and the colours follow a moment later: add a neighbour and see what it takes from the roof. Tap the button again to hide the map.']],
        ['Layout and Optimise', ['**Solar**, **Layout**: the app tries every position where the tables fit, on each roof, and places them where they generate the most units over the year, with the shade of this site. It does so again after every change.', 'A table moved manually is locked where it was placed. **Optimise** shows when it would generate more elsewhere, with the units a year*; it moves the table and releases the lock. From the card of one table it moves that table alone.', '**Add table** adds a table by the same search.', 'Of two positions that generate about the same, the one with no shade on 21 December is taken.']],
        ['What it does not weigh', ['What the family uses the roof for: clothes lines, a sitting place, the way to the tank. Mark it first: **Add**, **Keep free**.', 'Heights not measured: a neighbour taller than typed moves the optimised position. Measure the tall ones first.']],
      ] },
    { id: 'shade', title: 'Reading the shadow analysis', about: 'Solar access, 21 December and the annual chart: what each means, and how to explain it to the customer.', fig: null, work: figYear, working: 'Drawing the chart of a sample…', alt: 'The annual shade chart of the sample Clear in December, shaded in March',
      parts: [
        ['The three results', ['**Solar access**: the share of the year\'s units the panels keep with the shade on this roof, 100% with no shade at all. A shadow on one cell holds back a third of its panel, so the edge of a shadow counts for more than its area. The Sun tab colours each panel: green 95% and up.', '**21 December**, the day of the longest shadows: the panels in shade between 9 am and 3 pm. Clear on this day is not clear all year: the sample **Clear in December, shaded in March**.', '**The annual shade analysis**: every day of the year, every 10 minutes. In its chart the months run down, the hours across, the hours checked (9 to 3) are framed. Under it, each object that shades: its periods, its hours, the most panels.']],
        ['More on the Sun tab', ['**The range** beside a number: the least and the most it can be while some heights are not measured. Measure them and the range closes.', '**Scenario: neighbouring building one floor higher**: the generation and the shading with one more floor on each neighbour. Nothing in the plan changes.', '**Sun path**: the arc of the day over the roof with the hour marks, and the sun on it. **Irradiance map**: the guide Optimised position.']],
        ['Explaining it to the customer', ['The Solar access and the units a year* as the app gives them, with the asterisk: an estimate.', 'The shade in plain words, with its time: "A tower shades the panels on spring and autumn mornings, about an hour, from early March to late April and mid August to early October."', 'A height not measured: say it will be checked, and measure it (Possible shade).', 'Never "no shade at all" from 21 December alone.']],
      ] },
    { id: 'nofit', title: 'When the system does not fit', about: 'Before a size is promised: the options, in the order to try them.', fig: figFit, alt: 'The tight roof: one 8-panel table does not fit, two 4-panel tables do',
      parts: [
        ['Options, in order', ['**Sizes that fit** (Solar): every table size, each azimuth, fits or not, with the mm. One that does not fit says why: "civil blocks need 4,890 across, roof has 4,380".', '**Another position**: the app optimises the positions itself; **Add table** adds one more at its optimised position.', '**Two tables** in place of one: **Layout options** lists the options of the size; two 4-panel tables where an 8-panel table does not fit (the sample **Six or eight panels**).', '**Longer columns** over the mumty or an object: the card offers the least that clears it (the sample **Elevated over the mumty**). Taller columns take more wind: tell the customer.', '**Another roof**: a part floor or the mumty\'s roof: its card, **Panels on it**.', '**A smaller size**: Solar, **Max** finds the most that fits; offer that, or one size down.']],
        ['Overhang is always shown', ['Glass past the house is shown in mm, never hidden, and the app never puts it there by itself.']],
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
      g.work ? (chart ? h('div', { class: 'gd-chart', data: { fig: id } }, chart) : h('div', { class: 'nt', data: { working: 1 } }, h('span', { class: 'spin' }), h('span', { text: g.working }))) : null,
      ...g.parts.map(([head, list]) => [h('div', { class: 'lbl', text: head }), h('ol', { class: 'gd-steps' }, list.map((x) => h('li', { html: bold(x) })))]).flat(),
      h('div', { class: 'acts pad' }, ...(g.acts || []).map(([label, fn]) => h('button', { class: 'bt f bl', onclick: () => { api.close(); fn(); } }, label)), h('button', { class: 'bt tn bl', onclick: () => { api.close(); GD.open('guides'); } }, 'How to use')),
    ] });
    // a picture the engine works out now: the annual chart (S1), the sun map of a roof (6.16.0)
    if (g.work) (async () => {
      try { chart = await g.work(); chart.className = 'gd-fig'; } catch (err) { console.log('ROOFAPP error guide ' + id + ' ' + (err && err.stack)); }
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
        L.push('**The year**: the mobile tower, ' + (F.at ? (Math.round(F.at.d / 100) / 10).toFixed(1) + ' m from the house at ' + dirText(F.at.bearing) + ', ' : '') + 'shades up to ' + t.panels + ' panels between ' + hr(t.from) + ' and ' + hr(t.to) + ', ' + low(R.periodsText(t.periods, true)) + ': ' + t.days + ' days, at most ' + R.minText(t.minutes) + ' a day.');
        L.push('In December the morning sun stands further south and misses the tower; in spring and autumn it passes behind it. A check of the shortest day alone would have passed this roof.');
        if (t.worst) looks.push({ label: 'The worst morning: ' + R.dayText(t.worst.doy) + ', ' + hr(t.worst.h), sub: 'The tower\'s shadow on the panels', act: () => RP.sunui.showYear(Object.assign({ name: 'Mobile tower' }, t)) });
      } else L.push('**The year**: no shade on the panels between 9 am and 3 pm.');
      looks.push({ label: 'Annual shade analysis', sub: 'Every day of the year, every 10 minutes', act: () => { tab('sun')(); RP.sunui.year(); } });
      looks.push({ label: '21 December, 10 am', sub: 'The same morning in winter: the shadow passes beside the panels', act: sun('dec', 10) });
    }
    if (id === 's2') {
      const a = F.a, b = F.b, n = F.nb;
      L.push('**Here**: Table 1 stands beside ' + (n ? n.label + ', ' + U.mm(n.above) + ' mm taller than the roof' : 'a taller neighbour') + '. Solar access ' + pc(a.access) + ', ' + un(a.units) + ' units a year*.');
      L.push('**One metre west**: Solar access ' + pc(b.access) + ', ' + un(b.units) + ' units a year*: **' + un(F.gain) + ' units* more every year** from the same panels.');
      L.push('The neighbour\'s shadow lies on the east end of the table in the mornings. A metre decides how long.');
      looks.push({ label: 'Move the table 1 m west', sub: 'The Solar numbers change with it; Undo puts it back', act: () => { const id = firstOurs(); if (!id) return; A.change((p) => { const t = p.tables.find((x) => x.id === id); t.cx -= 1000; }, { keepPanels: true }); tab('solar')(); A.select({ kind: 'table', id }); } });
      looks.push({ label: '21 June: play the shadows', sub: 'Morning shading from the neighbour', act: () => { sun('jun', 7.5)(); } });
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
      looks.push({ label: 'Solar, Sizes that fit', sub: 'Every table size, each azimuth, with the mm', act: () => { tab('solar')(); RP.solarui.fitsHere(); } });
      looks.push({ label: 'Solar: the two tables', sub: 'Their cards say where each stands', act: pickTable });
    }
    if (id === 's5') {
      L.push('**Facing south** no free place takes a 6-panel table' + (F.south.out ? ': in front of the mumty its glass would stand ' + U.mm(F.south.out) + ' mm past the house' : '') + '.');
      L.push('**Elevated over the mumty**: at the kit\'s height ' + F.why0.charAt(0).toLowerCase() + F.why0.slice(1) + '. Columns ' + U.mm(F.need) + ' longer (' + U.mm(F.cols[0]) + ' and ' + U.mm(F.cols[1]) + ') carry it over: Solar access ' + pc(F.access) + ', ' + un(F.units) + ' units a year*.');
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
      L.push('**Parallel to the walls**: ' + tt(a) + ', facing ' + dirText(a.facing) + ': ' + un(a.units) + ' units a year*, about ' + un(a.kg) + ' kg of steel.');
      L.push('**True south**: ' + tt(b) + ': ' + un(b.units) + ' units a year*, about ' + un(b.kg) + ' kg of steel' + (b.units > a.units ? ': ' + un(b.units - a.units) + ' units* more a year.' : '.'));
      L.push('At this tilt the facing changes the units little. One table along the walls is simpler to mark and needs less steel.');
      looks.push({ label: 'Solar, Orientation: True south', sub: 'The layout is calculated again; Undo restores it', act: () => { A.change((p) => { p.solar.facing = 'south'; }, { placeAgain: true }); tab('solar')(); } });
      looks.push({ label: 'Solar, Facing: Parallel to walls', sub: 'As it opened', act: () => { A.change((p) => { p.solar.facing = 'walls'; }, { placeAgain: true }); tab('solar')(); } });
    }
    if (id === 's7') {
      const o = F.old, n = F.neu, s = F.onOld;
      if (o) L.push('**The old plant**: ' + o.n + ' panels on a low structure, ' + U.mm(o.front) + ' to ' + U.mm(o.back) + ' mm above the roof (Existing panels, shade only).');
      if (n) L.push('**3 kW more**: the app placed ' + n.name + ', ' + an(short(n.set)) + ', ' + U.mm(F.gap) + ' mm clear of the old panels, its glass ' + U.mm(n.glass[0]) + ' to ' + U.mm(n.glass[1]) + ' mm above the roof. Solar access ' + pc(n.access) + ': the old panels do not shade it.');
      if (s) L.push(s.dec ? '**Its shade on the old panels**: ' + s.dec + ' of ' + s.n + ' in shade on 21 December' + (s.span ? ', between ' + hr(s.span[0]) + ' and ' + hr(s.span[1]) : '') + '; about ' + (Math.round(s.loss * 1000) / 10) + '% of their sun over the year (' + (Math.round(s.alone * 1000) / 10) + '% without the new table). Say it to the customer before the booking.' : '**Its shade on the old panels**: none on 21 December, 9 am to 3 pm' + (s.loss - s.alone > 0.005 ? '; about ' + (Math.round(s.loss * 1000) / 10) + '% of their sun over the year (' + (Math.round(s.alone * 1000) / 10) + '% without the new table)' : '') + '. The app counts the old panels when it optimises the position.');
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
      if (!F) return [h('div', { class: 'nt', data: { working: 1 } }, h('span', { class: 'spin' }), h('span', { text: 'Calculating on this plan…' }))];
      const W = words(id, F);
      return [
        h('div', { class: 'lbl', text: 'Result' }),
        h('div', { class: 'gd-ans', data: { answer: id } }, W.lines.map((s) => h('p', { html: bold(s) }))),
        W.looks.length ? h('div', { class: 'lbl', text: 'Where to check' }) : null,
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

/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved.
   Developed by Shravan Chaudhary for ST Green Energy, Agra. Proprietary software:
   not for copying or redistribution without his written permission. */
/* 6.19.1: the rooftops of Agra, for the opening and the greeting (Bharat, 25 Dec 2026, 02:19: "different morphing
   something new and the greeting part both part take it as far you can take it should go well with the app aesthetics").
   Drawn here, by hand, as three layers one behind the other, 1,000 wide, their feet on y 0:
     far   the Taj Mahal over the trees (front view, its own proportions: plinth, four minarets, the tomb with its gate,
           the drum and the dome), small roofs
     mid   houses with their stair rooms, water tanks and trees
     near  the front row: in its middle a house of two floors with a stair room, a tank and two tables of four panels on
           the raised steel, as the app draws them
   The colours come from the hour (engine/greet.js, land) as CSS variables: --far, --mid, --near, --edge (what the light
   touches), --pv and --pvl (panels and their lines), --win (windows, by night).
   Small on purpose: open.js needs it for the first picture. RP.skyline.svg(layer) gives a layer as an SVG 1,000 by TOP + DEEP. */
(function (root) {
  const RP = (root.RP = root.RP || {});
  const W = 1000, TOP = 190, DEEP = 200;   // how far a layer reaches over its feet and under them (the ground)
  const n = (v) => Math.round(v * 10) / 10;
  /* everything is said with y up; on the page y goes down */
  const R = (x, y, w, h, c, r) => '<rect x="' + n(x) + '" y="' + n(-y - h) + '" width="' + n(w) + '" height="' + n(h) + '"' + (r ? ' rx="' + r + '"' : '') + ' class="' + c + '"/>';
  const P = (pts, c) => '<path class="' + c + '" d="M' + pts.map((p) => n(p[0]) + ' ' + n(-p[1])).join('L') + 'Z"/>';
  const C = (x, y, r, c) => '<circle class="' + c + '" cx="' + n(x) + '" cy="' + n(-y) + '" r="' + n(r) + '"/>';
  /* a flat roof: the body, its parapet standing out a little, and the line of light along its top */
  const house = (x, w, h, c, e) => R(x, 0, w, h, c) + R(x - 2.5, h, w + 5, 6.5, c) + R(x - 2.5, h + 5.3, w + 5, 1.4, e || 'ag-e');
  const room = (x, y, w, h, c) => R(x, y, w, h, c) + R(x - 2, y + h, w + 4, 3.4, c) + R(x - 2, y + h + 2.4, w + 4, 1.1, 'ag-e');
  /* a water tank on its stand, with its ribs and its lid */
  const tank = (x, y, w, h, c) => R(x + 2, y, 2, 4, c) + R(x + w - 4, y, 2, 4, c) + R(x, y + 3.5, w, h, c, 3.4) + R(x + w * 0.3, y + 3 + h, w * 0.4, 3, c, 1.2) + R(x + 1.6, y + 5.5, 1.8, h - 4.5, 'ag-e', 0.9);
  const windows = (list, c) => list.map(([x, y, w, h]) => R(x, y, w, h, c || 'ag-w', 1)).join('');
  /* a crown of leaves: overlapping rounds over a trunk */
  const tree = (x, r, c, y0) => { const y = y0 || r * 1.1; return R(x - 1.8, 0, 3.6, y, c) + C(x, y + r * 0.35, r * 0.74, c) + C(x - r * 0.62, y, r * 0.56, c) + C(x + r * 0.64, y + r * 0.04, r * 0.54, c) + C(x + r * 0.2, y + r * 0.86, r * 0.5, c) + C(x - r * 0.3, y + r * 0.78, r * 0.5, c); };
  /* a palm: a trunk that leans and seven fronds */
  const palm = (x, h, c) => {
    let s = '<path class="' + c + '" d="M' + n(x - 2.6) + ' 0C' + n(x - 1) + ' ' + n(-h * 0.5) + ' ' + n(x + 3) + ' ' + n(-h * 0.8) + ' ' + n(x + 5) + ' ' + n(-h) + 'L' + n(x + 7.6) + ' ' + n(-h) + 'C' + n(x + 6) + ' ' + n(-h * 0.76) + ' ' + n(x + 3) + ' ' + n(-h * 0.4) + ' ' + n(x + 2.8) + ' 0Z"/>';
    for (const [dx, dy, b] of [[-30, -10, 14], [-27, 6, 15], [-14, 17, 12], [3, 21, 8], [18, 16, 12], [31, 5, 15], [32, -11, 14]]) { const X = x + 6.3, Y = h; s += '<path class="' + c + '" d="M' + n(X) + ' ' + n(-Y) + 'Q' + n(X + dx * 0.5) + ' ' + n(-(Y + dy * 0.5 + b)) + ' ' + n(X + dx) + ' ' + n(-(Y + dy)) + 'Q' + n(X + dx * 0.52) + ' ' + n(-(Y + dy * 0.5 + b * 0.36)) + ' ' + n(X) + ' ' + n(-Y) + 'Z"/>'; }
    return s;
  };
  /* a table of 2 by 2 panels on the raised steel, seen from the front and a little from above: columns, the two rafters,
     the panels with their lines */
  const table = (x, y) => {
    const w = 62, lift = 25, rise = 27, sk = 10, a = [x, y + lift], b = [x + w, y + lift], d = [x + w + sk, y + lift + rise], e = [x + sk, y + lift + rise];
    let s = '';
    for (const [px, top] of [[x + 5, lift + 2], [x + w - 6, lift + 2], [x + sk + 4, lift + rise - 3], [x + w + sk - 7, lift + rise - 3]]) s += R(px, y, 2.2, top, 'ag-n');
    s += P([[a[0] - 1.5, a[1] - 2.6], [b[0] + 1.5, b[1] - 2.6], b, a], 'ag-e') + P([a, b, d, e], 'ag-p');
    const at = (u, v) => [a[0] + w * u + sk * v, a[1] + rise * v];
    let g = '';
    for (const u of [1 / 6, 1 / 3, 2 / 3, 5 / 6]) { const p = at(u, 0), q = at(u, 1); g += 'M' + n(p[0]) + ' ' + n(-p[1]) + 'L' + n(q[0]) + ' ' + n(-q[1]); }
    for (const v of [0.125, 0.25, 0.375, 0.625, 0.75, 0.875]) { const p = at(0, v), q = at(1, v); g += 'M' + n(p[0]) + ' ' + n(-p[1]) + 'L' + n(q[0]) + ' ' + n(-q[1]); }
    let f = '';
    for (const [p, q] of [[at(0.5, 0), at(0.5, 1)], [at(0, 0.5), at(1, 0.5)]]) f += 'M' + n(p[0]) + ' ' + n(-p[1]) + 'L' + n(q[0]) + ' ' + n(-q[1]);
    return s + '<path class="ag-g" d="' + g + '"/><path class="ag-f" d="' + f + '"/>' + P([[e[0], e[1]], [d[0], d[1]], [d[0] + 0.4, d[1] + 1.5], [e[0] + 0.4, e[1] + 1.5]], 'ag-l');
  };

  /* the Taj from the front, x its middle, u units a metre: its plinth 95.5 m by 6.7, the tomb 57 m wide and 30 high with
     its gate 34 high, drum and dome to 65 and the finial to 73, minarets of 43 m at the corners of the plinth */
  const taj = (x, y0, u) => {
    const X = (m) => n(x + m * u), Y = (m) => n(-(y0 + m * u)), c = 'ag-t';
    const rect = (a, b, w, h) => R(x + a * u, y0 + b * u, w * u, h * u, c);
    const dome = (cx, base, r, h, neck) => 'M' + X(cx - neck) + ' ' + Y(base) + 'C' + X(cx - r * 1.12) + ' ' + Y(base + h * 0.2) + ' ' + X(cx - r * 1.06) + ' ' + Y(base + h * 0.62) + ' ' + X(cx - r * 0.34) + ' ' + Y(base + h * 0.86) + 'Q' + X(cx - r * 0.06) + ' ' + Y(base + h * 0.95) + ' ' + X(cx) + ' ' + Y(base + h * 1.08) + 'Q' + X(cx + r * 0.06) + ' ' + Y(base + h * 0.95) + ' ' + X(cx + r * 0.34) + ' ' + Y(base + h * 0.86) + 'C' + X(cx + r * 1.06) + ' ' + Y(base + h * 0.62) + ' ' + X(cx + r * 1.12) + ' ' + Y(base + h * 0.2) + ' ' + X(cx + neck) + ' ' + Y(base) + 'Z';
    let s = rect(-47.8, 0, 95.6, 6.7);
    for (const m of [-45.5, -38.5, 38.5, 45.5]) {
      const far = Math.abs(m) < 40, h = far ? 40 : 43, w = far ? 1.7 : 2.1;
      s += '<path class="' + c + '" d="M' + X(m - w) + ' ' + Y(6) + 'L' + X(m - w * 0.72) + ' ' + Y(h) + 'H' + X(m + w * 0.72) + 'L' + X(m + w) + ' ' + Y(6) + 'Z"/>' + '<path class="' + c + '" d="' + dome(m, h + 2.4, 2, 4, 1.6) + '"/>';
      for (const k of [0.36, 0.68, 0.97]) s += rect(m - w * 1.35, 6 + (h - 6) * k, w * 2.7, 1.1);
    }
    s += '<path class="' + c + '" d="M' + X(-28.5) + ' ' + Y(6.7) + 'V' + Y(35) + 'L' + X(-26.5) + ' ' + Y(36) + 'H' + X(26.5) + 'L' + X(28.5) + ' ' + Y(35) + 'V' + Y(6.7) + 'Z"/>';
    s += rect(-10.6, 34, 21.2, 6);                                            // the gate stands over the roof line
    for (const m of [-10.6, 10.6]) s += rect(m - 0.7, 39, 1.4, 4.2);
    for (const m of [-19.5, 19.5]) s += rect(m - 4.2, 35, 8.4, 6.4) + '<path class="' + c + '" d="' + dome(m, 41, 4.6, 7.6, 3.7) + '"/>' + rect(m - 0.3, 49, 0.6, 2.6);
    s += rect(-12, 38, 24, 9) + '<path class="' + c + '" d="' + dome(0, 46.6, 14.6, 23.5, 11.6) + '"/>' + rect(-0.45, 71, 0.9, 6) + C(x, y0 + 75.2 * u, 0.9 * u, c);
    // the shade in the great niche and in the smaller ones beside it
    const arch = (cx, w, b, h) => 'M' + X(cx - w) + ' ' + Y(b) + 'V' + Y(b + h * 0.66) + 'Q' + X(cx - w * 0.9) + ' ' + Y(b + h * 0.9) + ' ' + X(cx) + ' ' + Y(b + h) + 'Q' + X(cx + w * 0.9) + ' ' + Y(b + h * 0.9) + ' ' + X(cx + w) + ' ' + Y(b + h * 0.66) + 'V' + Y(b) + 'Z';
    s += '<path class="ag-a" d="' + arch(0, 6.6, 6.7, 24) + [-19.5, 19.5].map((m) => arch(m, 3.4, 7.4, 10.6) + arch(m, 3.4, 20.6, 10.6)).join('') + '"/>';
    return s;
  };

  const far = () => {
    let s = '';
    for (const [x, r] of [[20, 26], [72, 20], [118, 24], [420, 22], [466, 26], [512, 20], [566, 25], [604, 21], [842, 24], [890, 21], [938, 27], [984, 22]]) s += tree(x, r, 'ag-t', r * 0.7);
    for (const [x, w, h] of [[150, 70, 44], [228, 46, 58], [282, 60, 40], [350, 52, 52]]) s += R(x, 0, w, h, 'ag-t') + R(x - 1.5, h, w + 3, 3, 'ag-t');
    s += R(238, 58, 16, 15, 'ag-t') + R(362, 52, 14, 14, 'ag-t') + R(380, 52, 10, 13, 'ag-t', 2);
    s += taj(718, 16, 1.52) + R(612, 0, 212, 17, 'ag-t');
    for (const [x, r] of [[626, 14], [650, 11], [790, 12], [814, 15]]) s += tree(x, r, 'ag-t', 12);
    return s;
  };
  const mid = () => {
    let s = '';
    const H = (x, w, h) => house(x, w, h, 'ag-m', 'ag-d');
    s += H(52, 74, 72) + R(66, 78, 22, 20, 'ag-m') + R(64, 98, 26, 3, 'ag-m') + R(98, 78, 12, 15, 'ag-m', 2.5);
    s += tree(146, 27, 'ag-m', 40) + H(176, 66, 90) + R(182, 96, 24, 20, 'ag-m') + R(180, 116, 28, 3, 'ag-m') + R(216, 100, 14, 15, 'ag-m', 3) + R(218, 96, 1.6, 5, 'ag-m') + R(227, 96, 1.6, 5, 'ag-m');
    s += H(326, 66, 66) + R(338, 72, 13, 15, 'ag-m', 2.5) + R(376, 72, 1.4, 30, 'ag-m') + R(370, 92, 13, 1.2, 'ag-m') + R(372, 97, 9, 1.2, 'ag-m');
    s += H(642, 58, 34) + tree(712, 17, 'ag-m', 20) + H(738, 56, 30) + R(752, 36, 11, 11, 'ag-m', 2);
    s += tree(842, 30, 'ag-m', 46) + H(884, 78, 84) + R(894, 90, 26, 21, 'ag-m') + R(892, 111, 30, 3, 'ag-m') + R(936, 94, 14, 15, 'ag-m', 3) + R(938, 90, 1.6, 5, 'ag-m') + R(947, 90, 1.6, 5, 'ag-m');
    s += windows([[62, 44, 9, 12], [82, 44, 9, 12], [104, 44, 9, 12], [186, 62, 9, 12], [204, 62, 9, 12], [222, 62, 9, 12], [336, 40, 9, 12], [370, 40, 9, 12], [896, 58, 9, 12], [916, 58, 9, 12], [940, 58, 9, 12], [656, 14, 8, 10], [752, 12, 8, 10]], 'ag-w');
    return s + R(-60, -DEEP, W + 120, DEEP + 12, 'ag-m');
  };
  const near = () => {
    let s = R(-60, -DEEP, W + 120, DEEP + 3, 'ag-n');
    // the left end: a low house with its stair room and tank, a tree
    s += house(-40, 128, 46, 'ag-n') + room(-6, 52, 34, 26, 'ag-n') + tank(0, 81, 21, 17, 'ag-n') + tree(118, 31, 'ag-n', 40);
    // a house with a clothes line and a dish
    s += house(196, 118, 58, 'ag-n') + R(212, 64, 1.7, 22, 'ag-n') + R(290, 64, 1.7, 22, 'ag-n') + '<path class="ag-r" d="M213 -84Q251 -78 291 -84"/>' + P([[222, 82], [235, 81], [235, 67], [222, 68]], 'ag-c') + P([[239, 80.6], [249, 80], [250, 62], [238, 62.5]], 'ag-c') + P([[254, 80], [270, 81], [270, 69], [254, 68]], 'ag-c');
    s += '<path class="ag-n" d="M298 -66a11 11 0 0 1 15 -14l-6 6l5 3l-4 1l-2 6z"/>' + R(302.5, 58, 2, 14, 'ag-n');
    // the house in the middle: two floors, a stair room with a tank, two tables of four panels on the raised steel
    s += house(392, 252, 78, 'ag-n') + room(402, 84, 46, 32, 'ag-n') + tank(410, 119, 27, 21, 'ag-n') + table(472, 84) + table(556, 84);
    s += R(392, 38, 252, 2, 'ag-d2') + R(586, 40, 50, 3, 'ag-d2') + R(588, 40, 1.4, 13, 'ag-d2') + R(598, 40, 1.4, 13, 'ag-d2') + R(608, 40, 1.4, 13, 'ag-d2') + R(618, 40, 1.4, 13, 'ag-d2') + R(628, 40, 1.4, 13, 'ag-d2') + R(586, 52, 48, 1.6, 'ag-d2');
    // to the right: a palm, a house with a water heater and a tank, a tree, the end of the row
    s += tree(676, 19, 'ag-n', 20) + house(752, 104, 50, 'ag-n') + tank(764, 56, 22, 18, 'ag-n') + P([[806, 58], [838, 58], [844, 72], [812, 72]], 'ag-p') + R(810, 72, 36, 6, 'ag-n', 3) + R(808, 56, 1.6, 4, 'ag-n') + R(840, 56, 1.6, 17, 'ag-n');
    s += palm(872, 104, 'ag-n') + tree(914, 24, 'ag-n', 26) + house(948, 120, 62, 'ag-n') + room(966, 68, 34, 24, 'ag-n');
    s += windows([[410, 50, 15, 17], [440, 50, 15, 17], [490, 50, 15, 17], [520, 50, 15, 17], [554, 50, 15, 17], [410, 12, 15, 17], [440, 12, 15, 17], [554, 12, 15, 17], [600, 10, 17, 24], [494, 6, 22, 27], [214, 26, 13, 15], [244, 26, 13, 15], [284, 26, 13, 15], [14, 16, 13, 15], [50, 16, 13, 15], [768, 18, 13, 15], [800, 18, 13, 15], [832, 18, 13, 15], [968, 30, 13, 15], [418, 92, 11, 16]]);
    return s;
  };
  const LAYER = { far, mid, near };
  RP.skyline = {
    W, TOP, DEEP,
    /* a layer as an SVG; its feet stand TOP units under its upper edge */
    svg: (k) => '<svg xmlns="http://www.w3.org/2000/svg" class="ag-' + k + '" viewBox="0 ' + -TOP + ' ' + W + ' ' + (TOP + DEEP) + '" width="' + W + '" height="' + (TOP + DEEP) + '" aria-hidden="true">' + LAYER[k]() + '</svg>',
    /* where the front house stands: the opening looks at it from near */
    focus: 520,
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);

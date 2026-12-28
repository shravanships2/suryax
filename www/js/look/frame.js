/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved.
   Developed by Shravan Chaudhary for ST Green Energy, Agra. Proprietary software:
   not for copying or redistribution without his written permission. */
/* 6.21.0, the look (docs/look/style-guide.md, 9): the lens and the framing. Numbers and small functions; the camera, the
   gestures and the search for a clear side stay where they are (camera.js, views.js). Nothing here draws. */
(function (root) {
  const RP = root.RP || (root.RP = {}); RP.look = RP.look || {};
  const FR = (RP.look.frame = {});
  const slope = (deg) => Math.tan((deg * Math.PI) / 360);   // half of an angle, as a slope

  /* ---------- the lens ----------
     The references: 55 mm on a picture 36 wide, 27.6 degrees across its shorter side. The app keeps that angle across the
     shorter side of every window and picture, so our house has the same calm shape in all of them; the longer side
     never takes more than LONG (a tablet on its side: its far corners would be drawn out). OLD: the lens to 6.20 */
  FR.SHORT = 28; FR.LONG = 50; FR.OLD = 45;
  /* the upright angle (degrees) of a picture of this shape (width by height), as the camera wants it */
  FR.lens = function (aspect) {
    const a = aspect > 0 ? aspect : 1, s = slope(FR.SHORT), l = slope(FR.LONG);
    return (Math.atan(a >= 1 ? Math.min(s, l / a) : Math.min(s / a, l)) * 360) / Math.PI;
  };
  /* how much farther off the camera stands for the same picture than with the old lens (upright angle fov): every limit
     in metres from the camera goes by it, so a pinch, a slide and their ends feel as before */
  FR.far = (fov) => slope(FR.OLD) / slope(fov);
  /* the length of the lens in pixels of a window w by h, as the customer's page counts; NEAR: the old, wider lens in the
     page's own measure (tele): what is looked at from close by, from the roof itself, keeps it */
  FR.focal = (w, h) => Math.max(Math.min(w, h) / 2 / slope(FR.SHORT), Math.max(w, h) / 2 / slope(FR.LONG));
  FR.NEAR = Math.log(slope(FR.SHORT) / slope(FR.OLD));

  /* ---------- what a view shows ---------- */
  const parOf = (w) => (w.par ? Math.max(w.par.h || 0, ...(w.par.edges || []).map((e) => e.h || 0)) : 0);
  /* our house as it stands, mm [x, y, z]: the corners of what is on it and of its walls down to o.walls under the roof (all
     of them: Infinity), and of the panels; o.pad: so much ground more on each side. A frame round these is a frame round the
     house, not round the empty corners of a box over it */
  FR.outline = (w) => (w.cont && w.part && w.part.length > 2 ? w.part : w.poly);
  FR.points = function (res, o) {
    const W = res.W, H = W.house, out = [], pad = (o && o.pad) || 0;
    if (!H) return null;
    // (never cut within 1.5 m of the ground: a house of one floor stands on it)
    const z0 = H.z0 || 0, cut = H.top - (o && o.walls != null ? o.walls : FR.WALLS), foot = cut < z0 + 1500 ? z0 : cut, cap = H.top + 7000;
    for (const w of W.list) {
      if (!w.own || w.shape === 'zone' || w.shape === 'hole') continue;
      const top = Math.min(cap, w.z1 + parOf(w));
      if (top <= foot) continue;
      // (7.0.0: of a roof that was mapped in part the part: what is drawn past it is nobody's measurement, and the panels stood small in the far corner of an empty roof)
      for (const q of FR.outline(w)) { out.push([q[0], q[1], top]); if (!w.parent) out.push([q[0], q[1], foot]); }
    }
    for (const g of res.ours) for (const p of g.panels) if (!p.skip) for (const c of p.corners) out.push([c[0], c[1], c[2]]);
    return pad ? out.map((q) => [q[0] + Math.sign(q[0] - H.c[0]) * pad, q[1] + Math.sign(q[1] - H.c[1]) * pad, q[2]]) : out;
  };
  /* where the camera stands to show points (P: [right, up, ahead] of their middle, metres) in a window whose sides are at
     the slopes l, t, r, b from the middle of the view: D how far back, a and b how far across and up */
  FR.stand = function (P, l, t, r, b) {
    const top = (g) => { let m = -Infinity; for (const q of P) { const v = g(q); if (v > m) m = v; } return m; };
    const D = Math.max(0.5, (top((q) => q[0] - r * q[2]) + top((q) => -q[0] - l * q[2])) / (l + r), (top((q) => q[1] - t * q[2]) + top((q) => -q[1] - b * q[2])) / (t + b));
    return { D, a: (top((q) => q[0] - r * (q[2] + D)) - top((q) => -q[0] - l * (q[2] + D))) / 2, b: (top((q) => q[1] - t * (q[2] + D)) - top((q) => -q[1] - b * (q[2] + D))) / 2 };
  };
  /* the walls under the roof that a view shows at least, mm; and down to the ground, the house on its plinth as on the
     website, when that takes the camera no more than so many times as far off the roof */
  FR.WALLS = 2200; FR.WHOLE = 1.08;
  /* the room kept free at the left, the top, the right and the foot of the working view, w by h px, for its buttons, as
     shares of the half width and the half height. The view's bar stands open at the right where the window is about square
     (the tray raised), folded in a tall one */
  FR.ROOM = { square: [14, 48, 74, 30], tall: [16, 60, 32, 72] };
  FR.room = (w, h) => FR.ROOM[h < w * 1.25 ? 'square' : 'tall'].map((px, i) => Math.min(0.6, (2 * px) / (i % 2 ? h : w)));

  /* ---------- the first view ---------- */
  /* the tilts (radians): FIRST a plan opened and the 3D button; DAY while the day plays; PRINT the design PDF's cover and
     the video's last card; FILM the turn round the house in the video; COVER the customer's page and its picture. The
     references look down at 31 degrees; a working view a little steeper, over the parapet onto the floor */
  FR.TILT = { first: 0.66, day: 0.85, print: 0.6, film: 0.62, cover: 0.6 };
  FR.COVER = { aspect: 1.05, pitch: FR.TILT.cover, margin: 0.06 };
  /* the ways to look, radians off the front of the panels, each with what it costs against the share of the panels and of
     our house in sight: 43 degrees off the front as in the references, on the side of the street first; nearer the front
     between two neighbours; flat on only where nothing else is clear; last from behind */
  FR.SIDES = [[0.75, 0], [-0.75, 0.015], [0.55, 0.01], [-0.55, 0.025], [0.38, 0.04], [-0.38, 0.055], [1, 0.03], [-1, 0.045], [0, 0.16], [1.3, 0.12], [-1.3, 0.135], [2.45, 0.4], [-2.45, 0.42], [Math.PI, 0.5]];
  /* the ways to look at the sun's path, best first: from about the south, where it is an arch over the roof (from the east
     or the west it is a line), and at the house from a corner, not flat on */
  FR.south = function (faces) {
    const n = RP.shade.vec(0, 0, faces), y = Math.atan2(-n[0], n[1]), q = Math.PI / 2;
    const cost = (d) => { const a = Math.abs((y + d) / q - Math.round((y + d) / q)) * 2; return 0.12 * Math.abs(d) + 0.12 * (1 - a) + (d < 0 ? 0.004 : 0); };
    return [0, 0.2, -0.2, 0.45, -0.45, 0.65, -0.65].sort((a, b) => cost(a) - cost(b)).map((d) => y + d);
  };
  /* and steeper, where something hides the roof: [radians more, its cost] */
  FR.STEEPER = [[0, 0], [0.16, 0.05], [0.36, 0.12], [0.62, 0.22]];
  FR.HIDDEN = 0.4;   // what it costs when all of our house is hidden
  /* what others hide of our house: a function of the camera's place (mm) and its tilt, 0 to 1: the share of the floor and
     of the walls that face the camera, each as large as it looks from there. list: what may stand in the way ({ id, poly,
     z0, z1, op }), hits(from, to, o): does the line pass through it (views.js has both) */
  FR.hidden = function (res, list, hits) {
    const G = RP.geo, H = res.W.house, theirs = list.filter((o) => { const w = res.W.by.get(o.id); return w && !w.own; });
    if (!H || !theirs.length) return () => 0;
    const top = H.top + parOf(H), foot = Math.max(H.z0 || 0, H.top - 2200), inner = H.inner && H.inner.length > 2 ? H.inner : H.poly, b = G.bbox(inner), floor = [], walls = [];
    for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) { const x = b[0] + ((b[2] - b[0]) * (i + 0.5)) / 5, y = b[1] + ((b[3] - b[1]) * (j + 0.5)) / 5; if (G.inPoly(inner, x, y)) floor.push([x, y, H.top + 60]); }
    const m2 = (((b[2] - b[0]) * (b[3] - b[1])) / 1e6 / 25);   // the floor each point stands for
    for (let i = 0; i < H.poly.length; i++) {
      const e = G.edge(H.poly, i);
      if (e.len < 800) continue;
      for (const t of [0.17, 0.5, 0.83]) for (const k of [0.2, 0.75]) walls.push({ p: [e.a[0] + (e.b[0] - e.a[0]) * t + e.n[0] * 60, e.a[1] + (e.b[1] - e.a[1]) * t + e.n[1] * 60, top - (top - foot) * k], n: e.n, w: (e.len * (top - foot)) / 6e6 });
    }
    return function (from, tilt) {
      let all = 0, hid = 0;
      const s = Math.sin(tilt), c = Math.cos(tilt);
      const look = (p, w) => { let k = 1; for (const o of theirs) if (hits(from, p, o)) { k *= 1 - o.op; if (k < 0.05) break; } all += w; hid += w * (1 - k); };
      for (const p of floor) look(p, m2 * s);
      for (const a of walls) { const dx = from[0] - a.p[0], dy = from[1] - a.p[1], k = (dx * a.n[0] + dy * a.n[1]) / (Math.hypot(dx, dy) || 1); if (k > 0.02) look(a.p, a.w * k * c); }
      return all ? hid / all : 0;
    };
  };
  /* what stands behind a table looked at from close by: a function of the camera's place (mm), 0 to 1: the share of the lines
     through the corners of its panels that end on a stair room, a tank or a building within 40 m. Its steel is read before
     the open background. OPEN: what it costs when all of them do */
  FR.OPEN = 0.12;
  FR.behind = function (res, table, list, hits) {
    const H = res.W.house, other = list.filter((o) => !H || o.id !== H.id), pts = [].concat(...table.panels.filter((p) => !p.skip).map((p) => p.corners));
    return (from) => (pts.length ? pts.filter((c) => { const L = Math.hypot(c[0] - from[0], c[1] - from[1], c[2] - from[2]) || 1, at = (k) => [0, 1, 2].map((i) => c[i] + ((c[i] - from[i]) / L) * k); return other.some((o) => hits(at(100), at(40000), o)); }).length / pts.length : 0);
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);

/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved.
   Developed by Shravan Chaudhary for ST Green Energy, Agra. Proprietary software:
   not for copying or redistribution without his written permission. */
/* 6.19.1: the miniature: a small house in 3D for the moments the app works (Bharat, 25 Dec 2026, 02:19: "dont put the
   same loader everywhere ... different morphing something new"). One model, and a scene of its own for each kind of
   work; from one scene to the next it goes over, it does not start anew:
     open    the plan, flat on the ground, rises to the house; then the stair room, the tank, the table of panels; it
             turns a little and lies down to the plan again
     sun     the sun goes over the house from east to west and the shadows of the house, the stair room and the panels go
             round with it (they are the model's own shadows, cast by the same sun)
     layout  the panels leave their table, close up in other groups, and settle
     lead    a pin comes down on the plot, and the house stands up where it stood
     page    the house goes into the picture on a sheet, lines are written under it, a second sheet with the plan drawn on
             it comes over it, and the house comes out of them again
   It is made of plain page elements in 3D (transform-style: preserve-3d), about seventy small ones: no canvas, no script
   while it runs. Every movement is a transform or an opacity, so it runs on while the page itself is busy, which is when
   it is needed. RP.mini.make(scene, size) returns { el, scene(name), done() }. */
(function (root) {
  const RP = (root.RP = root.RP || {});
  const S = (RP.mini = {});
  const f = (v) => String(Math.round(v * 100) / 100);
  /* the model, in units; the ground is 100 by 100 round 0 0, y to the front, z up. [x, y, z, width, depth, height] */
  const HOUSE = [-30, -22, 0, 58, 46, 27], ROOM = [-30, -22, 27, 17, 17, 13], TANK = [-26, -18.5, 40, 9, 9, 8];
  const TABLE = { x: -8, y: 17, z: 34, w: 32, d: 28, tilt: 17 };   // its front edge at y, z over the ground
  const at = (x, y, z) => 'translate3d(' + f(x) + 'px,' + f(y) + 'px,' + f(z) + 'px)';
  const face = (cls, w, h, tf, inner) => '<i class="' + cls + '" style="width:' + f(w) + 'px;height:' + f(h) + 'px;' + tf + '">' + (inner || '') + '</i>';
  /* the faces of a box standing at its own corner: its lid, the front wall, the wall to the right; all: the two behind too */
  const box = (w, d, h, k, all) => face(k + ' mi-tp', w, d, 'transform:translateZ(' + f(h) + 'px)')
    + face(k + ' mi-fr', w, h, 'top:' + f(d - h) + 'px;transform-origin:0 100%;transform:rotateX(-90deg)')
    + face(k + ' mi-rt', d, h, 'top:' + f(-h) + 'px;transform-origin:0 100%;transform:translate3d(' + f(w) + 'px,' + f(d) + 'px,0) rotateZ(-90deg) rotateX(-90deg)')
    + (all ? face(k, w, h, 'top:' + f(-h) + 'px;transform-origin:0 100%;transform:rotateX(-90deg)') + face(k, d, h, 'top:' + f(-h) + 'px;transform-origin:0 100%;transform:translate3d(0,' + f(d) + 'px,0) rotateZ(-90deg) rotateX(-90deg)') : '');
  const group = (cls, x, y, z, inner) => '<b class="' + cls + '" style="transform:' + at(x, y, z) + '">' + inner + '</b>';
  const cells = () => { let s = ''; for (let i = 0; i < 8; i++) s += '<i class="mi-pv mi-p' + i + '"></i>'; return s; };
  const plate = (cls, inner) => '<b class="' + cls + '" style="width:' + TABLE.w + 'px;height:' + TABLE.d + 'px;top:' + -TABLE.d + 'px;transform-origin:0 100%;transform:rotateX(-' + TABLE.tilt + 'deg)">' + (inner || '') + '</b>';
  const legs = () => [[2, -1.5, 7], [TABLE.w - 3.4, -1.5, 7], [2, -TABLE.d + 3, 14], [TABLE.w - 3.4, -TABLE.d + 3, 14]].map(([x, y, h]) => face('mi-lg', 1.5, h, 'top:' + f(-h) + 'px;transform-origin:0 100%;transform:' + at(x, y, -7) + ' rotateX(-90deg)')).join('');
  const tree = [[13, 3], [15, 7], [12.5, 11], [8, 15]].map(([r, z]) => face('mi-lf', r, r, 'left:' + f(-r / 2) + 'px;top:' + f(-r / 2) + 'px;transform:translateZ(' + z + 'px)')).join('');
  /* the model once more, all black: what the sun lays on the ground (mi-sr leans it over, a flat group takes it) */
  const shade = () => group('', HOUSE[0], HOUSE[1], 0, '<b class="mi-hz">' + box(HOUSE[3], HOUSE[4], HOUSE[5], 'mi-bk', true) + '</b>') + group('', ROOM[0], ROOM[1], ROOM[2], '<b class="mi-rz">' + box(ROOM[3], ROOM[4], ROOM[5], 'mi-bk', true) + '</b>') + group('', TABLE.x, TABLE.y, TABLE.z, plate('mi-tb mi-bk'));
  const HTML = '<b class="mi-sheet"><i class="mi-pic"></i><i class="mi-l1"></i><i class="mi-l2"></i><i class="mi-l3"></i><i class="mi-l4"></i></b>'
    + '<b class="mi-cw"><b class="mi-cam"><i class="mi-g"></i><i class="mi-pl"><u></u><u></u></i>'
    + '<b class="mi-sh"><b class="mi-sr">' + shade() + '</b></b>'
    + '<b style="transform:' + at(38, 32, 0) + '">' + tree + '</b>'
    + group('mi-h', HOUSE[0], HOUSE[1], 0, '<b class="mi-hz">' + box(HOUSE[3], HOUSE[4], HOUSE[5], 'mi-wl') + '</b>')
    + '<b class="mi-rf" style="width:' + HOUSE[3] + 'px;height:' + HOUSE[4] + 'px;transform:' + at(HOUSE[0], HOUSE[1], HOUSE[5] + 0.3) + '"><b class="mi-sr"><b class="mi-rz">' + box(ROOM[3], ROOM[4], ROOM[5], 'mi-bk', true) + '</b>' + group('', TABLE.x - HOUSE[0], TABLE.y - HOUSE[1], TABLE.z - HOUSE[5], plate('mi-tb mi-bk')) + '</b></b>'
    + group('mi-r', ROOM[0], ROOM[1], ROOM[2], '<b class="mi-rz">' + box(ROOM[3], ROOM[4], ROOM[5], 'mi-wl') + '</b>')
    + group('mi-k', TANK[0], TANK[1], TANK[2], '<b class="mi-kz">' + box(TANK[3], TANK[4], TANK[5], 'mi-tk') + '</b>')
    + group('mi-t', TABLE.x, TABLE.y, TABLE.z, '<b class="mi-tz">' + legs() + plate('mi-tb', cells() + '<i class="mi-gw"><i class="mi-gl"></i></i>') + '</b>')
    + '<b><i class="mi-rg"></i><i class="mi-rg"></i><b class="mi-pn"><i></i></b></b>'
    + '</b></b><b class="mi-sheet2"><i class="mi-pic2"><u class="mi-q1"></u><u class="mi-q2"></u></i><i class="mi-l5"></i><i class="mi-l6"></i><i class="mi-l7"></i></b><b class="mi-sky"><i class="sunb"></i></b><i class="mi-ok"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.8l4.6 4.6L19.4 7"/></svg></i>';
  S.html = HTML;

  /* ---------- the scenes ----------
     part: the movement, a list of [when 0 to 1, { transform, opacity }]; T: how long one round takes, ms. A part that a
     scene does not name rests in its place (REST). */
  const cam = (tilt, turn, k, dy, dx) => 'translate3d(' + (dx || 0) + 'px,' + (dy || 0) + 'px,0) scale3d(' + [k || 1, k || 1, k || 1].join() + ') rotateX(' + tilt + 'deg) rotateZ(' + turn + 'deg)';
  const z = (v) => 'scale3d(1,1,' + v + ')', GONE = 'scale3d(.001,.001,.001)', sun = (a, b) => 'matrix3d(1,0,0,0,0,1,0,0,' + f(a) + ',' + f(b) + ',1,0,0,0,0,1)';
  const TILT = 'rotateX(-' + TABLE.tilt + 'deg)', E = 'cubic-bezier(.45,.02,.12,1)', OFF = 'translateX(-14px) skewX(-24deg)', OVER = 'translateX(44px) skewX(-24deg)';
  /* the eight panels, 2 rows of 4, and where they go in the scene layout: [column, row] in steps of a panel */
  const CW = TABLE.w / 4, CD = TABLE.d / 2, spot = (i, c, r) => 'translate(' + f((c - (i % 4)) * CW) + 'px,' + f((r - (i < 4 ? 0 : 1)) * CD) + 'px)';
  /* opacity is only for flat pieces: a group that fades is pressed flat by the browser, and the house with it */
  const REST = {
    '.mi-cw': { opacity: 1 }, '.mi-cam': { transform: cam(57, 38) }, '.mi-hz': { transform: z(1) }, '.mi-rz': { transform: z(1) }, '.mi-kz': { transform: z(1) }, '.mi-tz': { transform: 'translate3d(0,0,0)' }, '.mi-t .mi-tb': { transform: TILT, opacity: 1 }, '.mi-lg': { opacity: 1 }, '.mi-lf': { opacity: 1 },
    '.mi-bk.mi-tb': { opacity: 1 }, '.mi-sh': { opacity: 0.17 }, '.mi-rf': { opacity: 0.2 }, '.mi-sr': { transform: sun(0.62, -0.5) }, '.mi-pl': { opacity: 0 }, '.mi-rg': { transform: 'scale(.2)', opacity: 0 }, '.mi-pn': { transform: 'translate3d(0,0,0)' }, '.mi-pn i': { opacity: 0 },
    '.mi-sky': { opacity: 0, transform: 'rotate(-60deg)' }, '.mi-sheet': { opacity: 0, transform: 'translate3d(0,58px,0) scale(.92)' }, '.mi-sheet2': { opacity: 0, transform: 'translate3d(0,58px,0) scale(.92)' }, '.mi-gl': { transform: OFF }, '.mi-g': { opacity: 1 },
  };
  for (const k of ['.mi-l1', '.mi-l2', '.mi-l3', '.mi-l4', '.mi-l5', '.mi-l6', '.mi-l7', '.mi-q1', '.mi-q2']) REST[k] = { transform: 'scaleX(1)' };
  for (let i = 0; i < 8; i++) REST['.mi-t .mi-p' + i] = { transform: 'translate(0,0)' };
  const o = (...a) => a.map(([t, v, e]) => [t, { opacity: v }, e]), m = (...a) => a.map(([t, v, e]) => [t, { transform: v }, e]);
  const SCENE = {
    still: { T: 1000, part: {} },
    open: { T: 5200, part: {
      '.mi-cam': m([0, cam(0, 0, 0.96)], [0.03, cam(0, 0, 0.96), E], [0.3, cam(57, 32)], [0.84, cam(57, 50), E], [0.97, cam(0, 0, 0.96)], [1, cam(0, 0, 0.96)]),
      '.mi-pl': o([0, 1], [0.1, 1], [0.24, 0], [0.88, 0], [0.96, 1], [1, 1]),
      '.mi-hz': m([0, z(0.02)], [0.06, z(0.02), E], [0.28, z(1)], [0.85, z(1), E], [0.96, z(0.02)], [1, z(0.02)]),
      '.mi-rz': m([0, GONE], [0.22, GONE], [0.221, z(0.02), E], [0.38, z(1)], [0.8, z(1), E], [0.87, z(0.02)], [0.871, GONE], [1, GONE]),
      '.mi-kz': m([0, GONE], [0.33, GONE, E], [0.43, z(1)], [0.78, z(1), E], [0.83, GONE], [1, GONE]),
      '.mi-tz': m([0, 'translate3d(0,0,30px)'], [0.36, 'translate3d(0,0,30px)', E], [0.54, 'translate3d(0,0,0)'], [0.78, 'translate3d(0,0,0)', E], [0.86, 'translate3d(0,0,22px)'], [1, 'translate3d(0,0,30px)']),
      '.mi-t .mi-tb': [[0, { transform: 'rotateX(0deg)', opacity: 0 }], [0.37, { transform: 'rotateX(0deg)', opacity: 0 }], [0.46, { transform: 'rotateX(0deg)', opacity: 1 }, E], [0.6, { transform: TILT, opacity: 1 }], [0.79, { transform: TILT, opacity: 1 }], [0.85, { transform: TILT, opacity: 0 }], [1, { transform: 'rotateX(0deg)', opacity: 0 }]],
      '.mi-lg': o([0, 0], [0.47, 0], [0.53, 1], [0.78, 1], [0.81, 0], [1, 0]),
      '.mi-bk.mi-tb': o([0, 0], [0.42, 0], [0.54, 1], [0.78, 1], [0.84, 0], [1, 0]),
      '.mi-gl': m([0, OFF], [0.6, OFF], [0.76, OVER], [1, OVER]),
      '.mi-sh': o([0, 0], [0.08, 0], [0.3, 0.17], [0.84, 0.17], [0.93, 0], [1, 0]),
      '.mi-rf': o([0, 0], [0.34, 0], [0.48, 0.2], [0.78, 0.2], [0.83, 0], [1, 0]),
      '.mi-lf': o([0, 0], [0.24, 0], [0.34, 1], [0.8, 1], [0.87, 0], [1, 0]),
    } },
    sun: { T: 4200, part: {
      '.mi-cam': m([0, cam(57, 36, 0.94, 8)], [0.5, cam(57, 40, 0.94, 8)], [1, cam(57, 36, 0.94, 8)]),
      '.mi-sky': [[0, { transform: 'rotate(-76deg)', opacity: 0 }], [0.08, { transform: 'rotate(-61deg)', opacity: 1 }], [0.9, { transform: 'rotate(61deg)', opacity: 1 }], [0.98, { transform: 'rotate(76deg)', opacity: 0 }], [1, { transform: 'rotate(76deg)', opacity: 0 }]],
      '.mi-sr': [[0, { transform: sun(1.7, -0.76) }]].concat(Array.from({ length: 13 }, (x, i) => { const t = i / 12, a = 1 - 2 * t; return [0.06 + t * 0.86, { transform: sun(Math.sign(a) * Math.pow(Math.abs(a), 1.35) * 1.7, -0.42 - 0.34 * Math.abs(a)) }]; }), [[1, { transform: sun(-1.7, -0.76) }]]),
      '.mi-sh': o([0, 0], [0.1, 0.2], [0.88, 0.2], [0.97, 0], [1, 0]), '.mi-rf': o([0, 0], [0.1, 0.28], [0.88, 0.28], [0.97, 0], [1, 0]),
      '.mi-gl': m([0, OFF], [0.36, OFF], [0.6, OVER], [1, OVER]),
    } },
    layout: { T: 4400, part: (() => {
      const q = { '.mi-cam': m([0, cam(48, 30, 1.14, 6)], [0.5, cam(48, 38, 1.14, 6)], [1, cam(48, 30, 1.14, 6)]), '.mi-t .mi-tb': [[0, { transform: TILT, opacity: 1 }], [1, { transform: TILT, opacity: 1 }]] };
      // four groups, one after the other: a table of 4 by 2, two of 2 by 2 apart, two rows apart and shifted, and back
      const G = [[[0, 0], [1, 0], [2, 0], [3, 0], [0, 1], [1, 1], [2, 1], [3, 1]], [[-0.75, 0], [0.25, 0], [2.75, 0], [3.75, 0], [-0.75, 1], [0.25, 1], [2.75, 1], [3.75, 1]], [[-0.7, -0.35], [0.3, -0.35], [1.3, -0.35], [2.3, -0.35], [0.7, 0.95], [1.7, 0.95], [2.7, 0.95], [3.7, 0.95]]];
      for (let i = 0; i < 8; i++) { const d = i * 0.013, k = [], put = (t, g, ez) => k.push([Math.min(1, t), { transform: spot(i, G[g][i][0], G[g][i][1]) }, ez]); put(0, 0); put(0.05 + d, 0, E); put(0.2 + d, 1); put(0.36 + d, 1, E); put(0.52 + d, 2); put(0.68 + d, 2, E); put(0.84 + d, 0); put(1, 0); q['.mi-t .mi-p' + i] = k; }
      return q;
    })() },
    lead: { T: 3600, part: {
      '.mi-pn': m([0, 'translate3d(0,0,72px)', 'cubic-bezier(.5,0,.9,.6)'], [0.15, 'translate3d(0,0,0)', 'cubic-bezier(.1,.5,.4,1)'], [0.22, 'translate3d(0,0,13px)', 'cubic-bezier(.6,0,.9,.6)'], [0.29, 'translate3d(0,0,0)'], [0.43, 'translate3d(0,0,0)', E], [0.56, 'translate3d(0,0,34px)'], [1, 'translate3d(0,0,72px)']),
      '.mi-pn i': o([0, 0], [0.04, 1], [0.48, 1], [0.55, 0], [1, 0]),
      '.mi-rg': [[0, { transform: 'scale(.2)', opacity: 0 }], [0.15, { transform: 'scale(.2)', opacity: 0 }], [0.17, { transform: 'scale(.3)', opacity: 0.9 }], [0.42, { transform: 'scale(1.5)', opacity: 0 }], [1, { transform: 'scale(1.5)', opacity: 0 }]],
      '.mi-hz': m([0, GONE], [0.4, GONE], [0.401, z(0.02), E], [0.6, z(1)], [0.88, z(1), E], [0.97, z(0.02)], [0.971, GONE], [1, GONE]),
      '.mi-rz': m([0, GONE], [0.54, GONE], [0.541, z(0.02), E], [0.68, z(1)], [0.84, z(1), E], [0.9, z(0.02)], [0.901, GONE], [1, GONE]),
      '.mi-kz': m([0, GONE], [0.62, GONE, E], [0.71, z(1)], [0.83, z(1), E], [0.87, GONE], [1, GONE]),
      '.mi-t .mi-tb': [[0, { transform: TILT, opacity: 0 }], [1, { transform: TILT, opacity: 0 }]], '.mi-lg': o([0, 0], [1, 0]), '.mi-bk.mi-tb': o([0, 0], [1, 0]), '.mi-lf': o([0, 0], [1, 0]),
      '.mi-sh': o([0, 0], [0.42, 0], [0.62, 0.17], [0.86, 0.17], [0.95, 0], [1, 0]), '.mi-rf': o([0, 0], [0.6, 0], [0.72, 0.2], [0.84, 0.2], [0.89, 0], [1, 0]),
    } },
    page: { T: 6400, part: (() => {
      // the house goes into the picture of a first sheet; a second one with the plan drawn on it comes over it; then the
      // sheets go and the house comes out again. AWAY, BACK: where a sheet waits, where the first one goes behind the second
      const AWAY = 'translate3d(0,58px,0) scale(.92)', HERE = 'translate3d(0,0,0) scale(1)', BACK = 'translate3d(-7px,-7px,0) scale(.94)', on = (t0, t1, t2) => m([0, 'scaleX(0)'], [t0, 'scaleX(0)', E], [t1, 'scaleX(1)'], [t2, 'scaleX(1)'], [t2 + 0.001, 'scaleX(0)'], [1, 'scaleX(0)']);
      const away = (t0, t1, t2, v, w) => o([0, v], [t0, v], [t0 + 0.09, 0], [t1, 0], [t2, w == null ? v : w], [1, v]);
      return {
        '.mi-cam': m([0, cam(57, 38)], [0.04, cam(57, 38), E], [0.2, cam(57, 45, 0.5, -30)], [0.45, cam(57, 48, 0.5, -30), E], [0.56, cam(57, 49, 0.47, -36, -7)], [0.8, cam(57, 51, 0.47, -36, -7), E], [0.96, cam(57, 38)], [1, cam(57, 38)]),
        '.mi-g': away(0.04, 0.86, 0.96, 1), '.mi-lf': away(0.02, 0.88, 0.97, 1), '.mi-sh': away(0.03, 0.88, 0.97, 0.17),
        '.mi-sheet': [[0, { transform: AWAY, opacity: 0 }], [0.05, { transform: AWAY, opacity: 0 }, E], [0.19, { transform: HERE, opacity: 1 }], [0.45, { transform: HERE, opacity: 1 }, E], [0.56, { transform: BACK, opacity: 1 }], [0.8, { transform: BACK, opacity: 1 }, E], [0.92, { transform: 'translate3d(-7px,34px,0) scale(.88)', opacity: 0 }], [1, { transform: AWAY, opacity: 0 }]],
        '.mi-l1': on(0.19, 0.27, 0.94), '.mi-l2': on(0.23, 0.32, 0.94), '.mi-l3': on(0.27, 0.36, 0.94), '.mi-l4': on(0.31, 0.39, 0.94),
        '.mi-sheet2': [[0, { transform: AWAY, opacity: 0 }], [0.45, { transform: AWAY, opacity: 0 }, E], [0.57, { transform: 'translate3d(5px,4px,0) scale(1)', opacity: 1 }], [0.79, { transform: 'translate3d(5px,4px,0) scale(1)', opacity: 1 }, E], [0.9, { transform: 'translate3d(5px,58px,0) scale(.92)', opacity: 0 }], [1, { transform: AWAY, opacity: 0 }]],
        '.mi-q1': on(0.56, 0.64, 0.94), '.mi-q2': on(0.6, 0.68, 0.94), '.mi-l5': on(0.64, 0.71, 0.94), '.mi-l6': on(0.67, 0.74, 0.94), '.mi-l7': on(0.7, 0.76, 0.94),
      };
    })() },
  };
  S.SCENE = SCENE;

  /* the shadows of the model for a sun at a share t of its day, 0 rise to 1 set: the scene sun as one picture (the video's
     share done) */
  S.cast = (t) => { const a = 1 - 2 * Math.max(0, Math.min(1, t)); return sun(Math.sign(a) * Math.pow(Math.abs(a), 1.35) * 1.7, -0.42 - 0.34 * Math.abs(a)); };
  /* a miniature taken off the screen with what it stood on (a tray drawn anew) would run on unseen: every few seconds those
     that are no longer in the page are stopped */
  let live = [], timer = 0;
  const watch = (m) => { if (!live.includes(m)) live.push(m); if (!timer) timer = root.setTimeout(sweep, 4000); };
  function sweep() { timer = 0; live = live.filter((m) => { if (m.el.isConnected) return true; m.stop(); return false; }); if (live.length) timer = root.setTimeout(sweep, 4000); }
  S.live = () => live.length;
  /* scene: its name; size: px across the ground. The first picture stands without a script; the movement begins with
     scene(). Going over to another scene: each part from where it is now to where the next one begins, half a second */
  S.make = function (scene, size) {
    const el = root.document.createElement('span');
    el.className = 'mn';
    el.setAttribute('aria-hidden', 'true');
    el.style.setProperty('--k', String((size || 150) / 150));
    el.innerHTML = '<b class="mn-in">' + HTML + '</b>';
    let now = '', runs = [];
    const calm = !!(RP.motion && RP.motion.calm && RP.motion.calm());
    const api = {
      el,
      scene(name) {
        if (!SCENE[name] || name === now) return api;
        const had = now, was = runs;
        now = name; runs = []; el.dataset.scene = name;
        const C = SCENE[name], GO = had ? 520 : 0, go = [];
        for (const [q, rest] of Object.entries(REST)) {
          const kf = C.part[q], keys = new Set(Object.keys(rest).concat(kf ? kf.flatMap((x) => Object.keys(x[1])) : []));
          const first = Object.assign({}, rest, kf && kf[0][1]);
          for (const n of el.querySelectorAll(q)) {
            if (calm || !n.animate) { Object.assign(n.style, rest); continue; }
            // (where every part is now is read before the first of them is moved: the browser works the page out once)
            let from = first;
            if (had) { const c = root.getComputedStyle(n); from = {}; for (const k of keys) from[k] = c[k]; }
            go.push([n, from, first, kf]);
          }
        }
        for (const [n, from, first, kf] of go) {
          runs.push(n.animate([from, first], { duration: GO || 1, easing: E, fill: 'both' }));
          if (kf) runs.push(n.animate(kf.map(([t, v, ez]) => Object.assign({ offset: t, easing: ez || 'linear' }, first, v)), { duration: C.T, delay: GO, iterations: Infinity }));
        }
        for (const a of was) a.cancel();
        if (go.length) watch(api);
        return api;
      },
      /* the work is done: the house stands, a tick comes up over it */
      done() { api.scene('still'); el.classList.add('done'); return api; },
      /* the shadows for a sun at a share t of its day, going over in ms (the video's share done) */
      cast(t, ms) { for (const n of el.querySelectorAll('.mi-sr')) { const was = root.getComputedStyle(n).transform; runs.push(n.animate([{ transform: was }, { transform: S.cast(t) }], { duration: ms || 1, fill: 'both' })); } if (runs.length > 400) runs = runs.slice(-120); return api; },
      stop() { for (const a of runs) a.cancel(); runs = []; },
    };
    // a scene begins where it says something at once: the house already on its way up
    api.scene(scene || 'open');
    return api;
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);

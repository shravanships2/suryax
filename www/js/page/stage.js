/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved.
   Developed by Shravan Chaudhary for ST Green Energy, Agra. Proprietary software:
   not for copying or redistribution without his written permission. */
/* 6.20.0, the customer's design page: the roof in 3D and its camera.
   The roof is built by the app's own engine and scene, so the page shows what the phone and the design PDF show.

   The camera has a place for every part of the page (`CH`). As the family scrolls, the camera goes from one to the next
   with the page, not in jumps: the state of the picture (where the camera stands and what it looks at, the hour of the
   sun, the layers) is a mix of the two parts the page stands between, and the picture follows it softly (`damp`). A
   finger turns the roof at any time; scrolling on takes the view back.
   In the full view (`free`) the fingers have the camera: one turns and tilts it, two move and zoom, a double tap comes
   closer. A building of others that comes between the camera and the roof goes clear (its shadow stays), so the roof is
   in sight from every side: in a lane in Agra there is hardly a side without one.

   Nothing is drawn while nothing moves. */
(function (root) {
  const RP = root.RP, T = root.THREE, SC = RP.scene, CAM = RP.cam, VW = RP.views, SH = RP.shade, G = RP.geo, K = RP.kit, U = RP.units, FR = RP.look.frame;
  const ST = (RP.stage = { ok: false });
  if (!T) return;
  const PMIN = 0.02, PMAX = 1.5;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const smooth = (x) => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
  const mix = (a, b, k) => a + (b - a) * k;
  const near = (y, to) => y + Math.round((to - y) / (2 * Math.PI)) * 2 * Math.PI;   // the same direction, the turn nearest to `to`
  const still = () => !!(root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches);

  let u = null, el = null, lab = null, way = null, H = null, main = null;
  let win = { l: 0, t: 0, r: 0, b: 0 }, winRun = null;
  let mode = 'story', at = 0, part = 0;
  let raf = 0, last = 0, settled = true, dirty = true, hidden = false, gone = false;
  const cur = {}, vel = {}, goal = {};
  const user = { yaw: 0, pitch: 0, zoom: 0, vy: 0, vp: 0 };
  let free = null, sunBy = null, playing = null, driftFrom = 0, drift = 0;
  const NUM = ['yaw', 'pitch', 'zoom', 'x', 'y', 'z', 'tele', 'hour', 'map', 'path', 'clear'];
  ST.on = { part: null, sun: null, frame: null, pick: null };

  /* ---------- the window ---------- */
  /* the part of the drawing that is not under anything: the roof is centred and fitted in it, whatever covers the rest.
     The lens belongs to this window, so opening the full view does not change the picture in it */
  /* tele: how long the lens is (0 the usual one): from far with a long lens the roof from above is nearly a plan */
  const box = (tele) => { const s = SC.size(), w = Math.max(40, s[0] - win.l - win.r), h = Math.max(40, s[1] - win.t - win.b); return { W: s[0], H: s[1], w, h, f: FR.focal(w, h) * Math.exp(tele || 0) }; };
  function lens() {
    const b = box(cur.tele), cam = SC.camera;
    if (!(b.W > 1 && b.H > 1)) return;
    cam.fov = (Math.atan(b.H / 2 / b.f) * 360) / Math.PI;
    cam.setViewOffset(b.W, b.H, -(win.l + b.w / 2 - b.W / 2), -(win.t + b.h / 2 - b.H / 2), b.W, b.H);
  }
  /* the camera that shows the points (mm) as large as the window allows, from the direction given */
  function fit(pts, yaw, pitch, margin, tele) {
    const b = box(tele), k = 1 - (margin == null ? 0.08 : margin), tx = (b.w / 2 / b.f) * k, ty = (b.h / 2 / b.f) * k;
    const f = new T.Vector3(-Math.sin(yaw) * Math.cos(pitch), -Math.sin(pitch), -Math.cos(yaw) * Math.cos(pitch));
    const r = new T.Vector3(Math.cos(yaw), 0, -Math.sin(yaw)), up = new T.Vector3().crossVectors(r, f);
    const lo = [0, 1, 2].map((i) => Math.min(...pts.map((q) => q[i]))), hi = [0, 1, 2].map((i) => Math.max(...pts.map((q) => q[i])));
    const c = SC.V((lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2);
    const P = pts.map((p) => { const q = SC.V(p[0], p[1], p[2]).sub(c); return [q.dot(r), q.dot(up), q.dot(f)]; });
    const s = FR.stand(P, tx, ty, tx, ty), t = c.addScaledVector(r, s.a).addScaledVector(up, s.b);
    return { yaw, pitch, zoom: Math.log(s.D), x: t.x, y: t.y, z: t.z, tele: tele || 0 };
  }
  const corners = (b) => { const out = []; for (const x of [b[0], b[3]]) for (const y of [b[1], b[4]]) for (const z of [b[2], b[5]]) out.push([x, y, z]); return out; };

  /* ---------- the parts of the page ---------- */
  /* Each: its name, the way the camera looks (yaw, pitch), the points it shows, the margin round them, the hour, the layers
     (map: the solar access of the roof; path: the sun's path; clear: the panels see-through) and whether someone stands on
     the roof. The directions are chosen once for the design (VW.best: from the side the panels face, clear of others), the
     distance is worked out for every window */
  let CH = [], seatSide = 1, partSide = 1;
  function parts() {
    const res = u.res, W = res.W;
    const best = (o) => VW.best(res, Object.assign({ aspect: 1.05 }, o));
    const house = FR.points(res) || corners(VW.box(res)), whole = FR.points(res, { walls: Infinity }), table = corners(VW.box(res, { table: main, pad: 350 }));
    const b0 = best(FR.COVER) || { yaw: 0.75, pitch: FR.TILT.cover };
    const y0 = VW.yawTo(main.v);
    // the side the cover looks from, tried first by the parts after it: the camera turns no more than it must
    const s0 = Math.sin(b0.yaw - y0) < 0 ? -1 : 1;
    const low = best({ box: VW.box(res, { table: main, pad: 600 }), table: main, yaws: [y0 + 0.6 * s0, y0 - 0.6 * s0, y0 + 0.9 * s0, y0 - 0.9 * s0], pitch: 0.2, margin: 0.1, open: true }) || { yaw: y0 + 0.6, pitch: 0.2 };
    const side = (seatSide = Math.sign(Math.atan2(Math.sin(low.yaw - y0), Math.cos(low.yaw - y0))) || 1);
    // straight over the front of the house: its walls stand upright on the screen, nearly a plan
    const front = near(0, b0.yaw), roof = (H ? (H.cont ? [].concat(H.part, ...W.list.filter((w) => w.parent === H.id && w.shape !== 'zone').map((w) => w.poly)) : H.poly) : main.foot).map((q) => [q[0], q[1], H ? H.top : main.base]).concat(table);
    const arc = pathOf('12-21'), sunPts = arc ? [].concat(...arc.days.slice(0, 2).map((d) => d.pts.filter((_, i) => i % 6 === 0))).concat(roof) : house;
    const sun = VW.best(res, { aspect: 1.05, pitch: 0.5, points: sunPts, margin: 0.1, yaws: FR.south(W.faces) }) || b0;
    // the open side of the table, close: from a little under its slope the steel that carries the panels is seen. From the
    // side where the camera stands on the roof itself, with no parapet before it, when there is one
    const k = main.kg, inner = main.surf && main.surf.inner;
    const close = (s, turn) => {
      const su = -s * (k ? k.line / 2 : main.Wu / 2), pts = [];
      for (const [a, v, z] of [[su, -main.Dv * 0.5, 0], [su, main.Dv * 0.42, 0], [su, -main.Dv * 0.5, main.front0], [su, main.Dv * 0.42, main.front0 + main.rise], [su + s * 1800, -main.Dv * 0.3, main.front0]]) { const q = main.at(a, v); pts.push([q[0], q[1], main.base + z]); }
      const yaw = y0 + turn * s, p = fit(pts, yaw, -0.05, 0.1, FR.NEAR), d = Math.exp(p.zoom), x = (p.x + Math.sin(yaw) * d) * 1000, y = -(p.z + Math.cos(yaw) * d) * 1000, on = !!inner && G.inPoly(inner, x, y);
      // (the steel between those points as well: the middle of each pair)
      const see = pts.concat(...pts.map((a, i) => pts.slice(i + 1).map((b) => a.map((v, j) => (v + b[j]) / 2)))), free = VW.sight(W, [x, y, p.y * 1000 + Math.sin(-0.05) * d * 1000], see, H && H.id);
      return { s, yaw, pts, on, score: (on ? 0.5 : 0) + free - (s === side ? 0 : 0.06) - Math.abs(turn - 0.86) * 0.2 };
    };
    /* 7.0.0: the structure from as high as it takes to see the feet of its columns over the parapet of its roof: from the height of the eyes the lower half of the picture was the outside of a plain wall */
    const seen = main.kg ? VW.feetSeen(W, main) : null, over = (yaw) => {
      let best = 0.075, most = -1;
      if (seen) for (const t of [0.075, 0.12, 0.17, 0.22, 0.28, 0.34]) { const p = fit(table, yaw, t, 0.12, FR.NEAR), d = Math.exp(p.zoom), c = Math.cos(t) * d, k = seen([(p.x + Math.sin(yaw) * c) * 1000, -(p.z + Math.cos(yaw) * c) * 1000, (p.y + Math.sin(t) * d) * 1000]); if (k > most + 0.05) { most = k; best = t; } if (k >= 0.75) break; }
      return best;
    };
    const eq = [side, -side].flatMap((s) => [0.86, 0.62, 1.1].map((k) => close(s, k))).reduce((a, b) => (b.score > a.score + 1e-6 ? b : a));
    partSide = eq.s;
    // 7.0.0 (the fifth improvement round: a solar water heater lay before the raised structure): of the places round its open side the one from which most of its columns are seen, the usual one where that is hardly less
    const steel = main.kg ? VW.steelSeen(W, main) : null, crowd = main.kg ? VW.crowd(W, main) : null, from = (yaw, pitch) => { const p = fit(table, yaw, pitch, 0.12, FR.NEAR), d = Math.exp(p.zoom), c = Math.cos(pitch) * d; return [(p.x + Math.sin(yaw) * c) * 1000, -(p.z + Math.cos(yaw) * c) * 1000, (p.y + Math.sin(pitch) * d) * 1000]; };
    const st = [1.2, 0.95, 1.45, 0.7, -1.2, -0.95, -1.45, -0.7].map((k, i) => { const yaw = y0 + k * side, pitch = over(yaw); return { k, yaw, pitch, score: (steel ? steel(from(yaw, pitch)) - 0.5 * crowd(from(yaw, pitch)) : 1) + (seen ? 0.4 * seen(from(yaw, pitch)) : 0) - i * 0.03 }; }).reduce((a, b) => (b.score > a.score + 0.1 ? b : a));
    if (st.k < 0) seatSide = -side;   // (its heights stand at the end it is seen from)
    CH = [
      { key: 'cover', yaw: b0.yaw, pitch: b0.pitch, pts: house, whole, margin: 0.03, hour: 10.6, sway: 0.1 },
      { key: 'position', yaw: front, pitch: 1.44, pts: roof, margin: 0.1, hour: 12.2, tele: 0.75, sway: 0 },
      // from the open side of the table, a little to its front: the slope, both heights and the room under it are seen
      { key: 'structure', yaw: st.yaw, pitch: st.pitch, pts: table, margin: 0.12, hour: 11, person: true, tele: FR.NEAR, sway: 0.05 },
      { key: 'sun', yaw: sun.yaw, pitch: sun.pitch || 0.5, pts: sunPts, margin: 0.1, hour: 12, path: 1, sway: 0 },
      { key: 'access', yaw: near(b0.yaw, sun.yaw), pitch: 1.02, pts: roof, margin: 0.06, hour: 12, map: 1, clear: 1, sway: 0.05 },
      { key: 'generation', yaw: near(b0.yaw, sun.yaw) + 0.16 * side, pitch: 0.62, pts: house, whole, margin: 0.03, hour: 13.4, sway: 0.08 },
      { key: 'equipment', yaw: eq.yaw, pitch: -0.05, pts: eq.pts, margin: 0.1, hour: 14.6, tele: FR.NEAR, sway: 0.03 },
    ];
    if (!u.map.length) CH = CH.filter((c) => c.key !== 'access');
    // 7.0.0: a city whose units per kW are not known: nothing about units
    if (res.units == null) CH = CH.filter((c) => c.key !== 'generation');
    // one after the other by the short way round
    for (let i = 1; i < CH.length; i++) CH[i].yaw = near(CH[i].yaw, CH[i - 1].yaw);
    ST.parts = CH.map((c) => c.key);
  }
  // the middle of our house; of a roof that was mapped in part of that part
  const mid = () => (H.cont ? G.centroid(FR.outline(H)) : H.c);
  /* the camera for a part; a house that stands whole in the window hardly smaller is shown down to its ground */
  function placed(c, yaw, margin) {
    const a = fit(c.pts, yaw, c.pitch, margin, c.tele), b = c.whole && fit(c.whole, yaw, c.pitch, margin, c.tele);
    // how far off the middle of the roof is, in each
    const off = (p) => { const d = Math.exp(p.zoom), k = Math.cos(p.pitch) * d; return SC.V(mid()[0], mid()[1], H.top).distanceTo(new T.Vector3(p.x + Math.sin(yaw) * k, p.y + Math.sin(p.pitch) * d, p.z + Math.cos(yaw) * k)); };
    return b && off(b) <= off(a) * FR.WHOLE ? b : a;
  }
  function stand(c) {
    const p = placed(c, c.yaw, c.margin);
    return Object.assign(p, { hour: c.hour, map: c.map || 0, path: c.path || 0, clear: c.clear || 0 });
  }
  let seats = null;   // the parts' places for the window as it is
  const seat = (i) => { seats = seats || []; return seats[i] || (seats[i] = stand(CH[i])); };
  /* the picture of the page's place s (0 the cover, 1 the next part, 1.5 between it and the third) */
  function story(s) {
    const n = CH.length - 1, i = clamp(Math.floor(s), 0, n), f = s - i, a = seat(i);
    if (f <= 0 || i >= n) return Object.assign({}, a);
    const b = seat(i + 1), k = smooth(f), out = {};
    for (const q of NUM) out[q] = mix(a[q], b[q], k);
    // a layer goes at once as its part is left and comes when the next one is nearly there: never half of it on the way
    for (const q of ['map', 'path', 'clear']) out[q] = a[q] > b[q] ? mix(b[q], a[q], 1 - smooth(k / 0.4)) : a[q] < b[q] ? mix(a[q], b[q], smooth((k - 0.55) / 0.4)) : a[q];
    // over the roof, not through it: a long turn rises on its way
    out.pitch += Math.sin(Math.PI * k) * Math.min(0.22, Math.abs(b.yaw - a.yaw) * 0.12);
    out.zoom += Math.sin(Math.PI * k) * 0.05;
    return out;
  }

  /* ---------- the sun ---------- */
  let day = '12-21', shown = null, arcs = {};
  /* the path of the sun over the roof on a day, with the two other seasons faint (as the app's Sun tab draws it) */
  const SEASON = { '12-21': 0xd9562b, '3-21': 0xe8963a, '6-21': 0xe3b437 };
  function pathOf(key) {
    if (arcs[key]) return arcs[key];
    if (!H) return null;
    const W = u.res.W, loc = u.S.location, bb = G.bbox(FR.outline(H)), r = clamp(0.95 * Math.max(bb[2] - bb[0], bb[3] - bb[1]), 8000, 26000), c = [mid()[0], mid()[1], H.top];
    const to = (s) => [c[0] + s[0] * r, c[1] + s[1] * r, c[2] + s[2] * r];
    const arc = (k, first) => {
      const d = SH.daylight(loc, k), pts = [], hours = [];
      for (let t = d.rise; t <= d.set + 1e-6; t += (d.set - d.rise) / 48) { const s = SH.sunAt(loc, W.faces, k, t); if (s.el >= -0.6) pts.push(to(s.s)); }
      for (let t = Math.ceil(d.rise); t <= Math.floor(d.set); t++) hours.push({ h: t, p: to(SH.sunAt(loc, W.faces, k, t).s) });
      return { key: k, main: first, pts, hours, color: SEASON[k] || 0xd9562b, top: to(SH.sunAt(loc, W.faces, k, (d.rise + d.set) / 2).s) };
    };
    return (arcs[key] = { c, r, to, days: [arc(key, true)].concat(['12-21', '3-21', '6-21'].filter((k) => k !== key).map((k) => arc(k, false))) });
  }
  function drawPath() { const p = pathOf(day); SC.setSunPath(p ? { c: p.c, r: p.r, days: p.days.map((d) => ({ pts: d.pts, hours: d.hours.map((q) => q.p), color: d.color, main: d.main })) } : null); }
  function sunTo(h) {
    const key = day + ':' + Math.round(h * 60);
    if (shown === key) return;
    shown = key;
    const s = SH.sunAt(u.S.location, u.res.W.faces, day, h);
    SC.setSun(s);
    const p = pathOf(day);
    if (p) SC.setPathSun(s.el > -0.6 ? p.to(s.s) : null);
  }
  ST.day = () => day;
  ST.light = (k) => SH.daylight(u.S.location, k || day);
  /* the day shown. The hour stays; the sun's path is that of the day */
  ST.setDay = function (k) { if (k === day) return; day = k; shown = null; drawPath(); layers(true); go(); };
  /* the hour held by the person (null: the page's own again) */
  ST.setHour = function (h) { sunBy = h; go(); };
  ST.hour = () => (cur.hour == null ? 12 : cur.hour);
  /* from sunrise to sunset in `secs`; done() at its end or when it is stopped */
  ST.play = function (secs, done) {
    if (playing) { const p = playing; playing = null; if (p.done) p.done(false); }
    if (!secs) return;
    const d = ST.light();
    playing = { from: d.rise + 0.2, to: d.set - 0.2, t: 0, secs, done };
    sunBy = playing.from;
    go();
  };
  ST.playing = () => !!playing;

  /* ---------- clear glass ---------- */
  /* a set of groups of the scene seen through: their materials exchanged for copies of their own, so nothing else changes;
     at 1 the materials are the scene's again. A clear thing keeps its shadow */
  function veil(keys) {
    const of = new Map(), list = [];
    for (const k of keys) { const g = SC.group(k); if (g) g.traverse((x) => { if (x.material && (x.isMesh || x.isLine)) list.push(x); }); }
    const copy = (m) => { let c = of.get(m); if (!c) { c = m.clone(); c.userData = Object.assign({}, m.userData, { op: m.opacity }); of.set(m, c); } return c; };
    let on = false, now = 1;
    return {
      get now() { return now; },
      set(v) {
        if (Math.abs(v - now) < 0.004 && !(v === 1 && now !== 1)) return;
        now = v;
        if (v >= 0.996) { if (on) { for (const x of list) if (x.userData.solid) { x.material = x.userData.solid; delete x.userData.solid; } on = false; } return; }
        if (!on) { for (const x of list) { x.userData.solid = x.material; x.material = Array.isArray(x.material) ? x.material.map(copy) : copy(x.material); } on = true; }
        for (const c of of.values()) { c.transparent = true; c.opacity = c.userData.op * v; c.depthWrite = v > 0.6; }
      },
    };
  }
  let glass = null, others = new Map(), wayAt = 0;
  /* 7.0.0: of our own, each thing that stands on the table's roof with all that is on it (the staircase headroom and its tanks): clear while it hides the
     table in the parts that show the structure, solid in every other part and in the free view */
  let mine = new Map(), before = null;
  const OPEN = { structure: 1, equipment: 1 };
  /* the buildings of others, each with all that stands on it */
  function veils() {
    const W = u.res.W;
    glass = veil(u.res.ours.map((g) => 't:' + g.id));
    others = new Map();
    for (const r of W.roots) {
      if (r.own || r.shape === 'zone') continue;
      const keys = W.list.filter((w) => w.id === r.id || w.root === r.id).map((w) => 'b:' + w.id).concat(u.res.tables.filter((g) => !g.ours && g.surf && (g.surf.id === r.id || g.surf.root === r.id)).map((g) => 't:' + g.id));
      others.set(r.id, { v: veil(keys), to: 1 });
    }
    way = VW.inWay(u.res);
    mine = new Map(); before = VW.before(u.res, main);
    const on = main.surf && main.surf.id, of = new Map();
    for (const w of W.list) { const k = w.own && w.shape !== 'zone' && w.shape !== 'hole' && VW.standsOn(W, w, on); if (k) { if (!of.has(k)) of.set(k, []); of.get(k).push('b:' + w.id); } }
    for (const g of u.res.tables) { const w = g !== main && g.surf && W.by.get(g.surf.id), k = w && VW.standsOn(W, w, on); if (k && of.has(k)) of.get(k).push('t:' + g.id); }
    for (const [k, keys] of of) mine.set(k, { v: veil(keys), to: 1 });
  }
  function inTheWay(pos) {
    const hid = way([pos.x * 1000, -pos.z * 1000, pos.y * 1000]), sum = new Map();
    for (const [id, share] of hid) { const w = u.res.W.by.get(id), r = w ? w.root || w.id : id; sum.set(r, Math.max(sum.get(r) || 0, share)); }
    // (7.0.0: from a twentieth of it on, to 6.21 a tenth: the wall of the rear neighbour stood before two of six panels in the first picture the customer sees)
    for (const [id, o] of others) { const s = sum.get(id) || 0; o.to = s > 0.05 ? 0.12 : s < 0.02 ? 1 : o.to; }
    const own = mode === 'story' && before && OPEN[(CH[Math.round(at)] || {}).key] ? before([pos.x * 1000, -pos.z * 1000, pos.y * 1000]) : null;
    for (const [id, o] of mine) { const s = (own && own.get(id)) || 0; o.to = s > 0.06 ? 0.12 : s < 0.02 ? 1 : o.to; }
  }

  /* ---------- the picture ---------- */
  function layers(now) {
    SC.layer({ map: cur.map || 0, path: mode === 'free' ? (ST.free.path ? 1 : 0) : cur.path || 0 });
    if (glass) glass.set(mix(1, 0.2, now && cur.clear == null ? 0 : cur.clear || 0));
  }
  function place() {
    const f = new T.Vector3(-Math.sin(cur.yaw) * Math.cos(cur.pitch), -Math.sin(cur.pitch), -Math.cos(cur.yaw) * Math.cos(cur.pitch));
    const d = Math.exp(cur.zoom), pos = new T.Vector3(cur.x, cur.y, cur.z).addScaledVector(f, -d);
    // above the ground, always: from low the camera looks up instead of going under it
    if (pos.y < 0.5) pos.y = 0.5;
    lens();
    CAM.go({ yaw: cur.yaw, pitch: cur.pitch, pos }, { now: true, keepOut: false });
    const t = performance.now();
    if (way && t - wayAt > 90) { wayAt = t; inTheWay(pos); }
    return pos;
  }
  /* what the picture should be now */
  function want() {
    let g;
    if (mode === 'free' && free) g = Object.assign({}, free, { hour: cur.hour, map: ST.free.map ? 1 : 0, path: 0, clear: ST.free.map ? 1 : 0 });
    else {
      g = story(at);
      g.yaw += user.yaw + drift; g.pitch = clamp(g.pitch + user.pitch, PMIN, PMAX); g.zoom += user.zoom;
    }
    if (sunBy != null) g.hour = sunBy;
    return g;
  }
  /* a soft follow: the picture reaches what it should be in about t seconds, without a start or a stop that is felt */
  function damp(k, to, t, dt) {
    const w = 2 / Math.max(0.0001, t), x = w * dt, e = 1 / (1 + x + 0.48 * x * x + 0.235 * x * x * x), d = cur[k] - to, tmp = (vel[k] + w * d) * dt;
    vel[k] = (vel[k] - w * tmp) * e;
    cur[k] = to + (d + tmp) * e;
  }
  const EPS = { yaw: 2e-4, pitch: 2e-4, zoom: 3e-4, x: 8e-4, y: 8e-4, z: 8e-4, tele: 5e-4, hour: 4e-3, map: 4e-3, path: 4e-3, clear: 4e-3 };
  function step(now) {
    raf = 0;
    if (!ST.ok || SC.lost || hidden || gone) { last = 0; return; }
    let dt = last ? Math.min(0.05, (now - last) / 1000) : 0.016;
    const real = last ? now - last : 16;
    last = now;
    if (winRun) winStep(now);
    // the turn a finger gave goes on for a moment
    if (!ptr.size) {
      if (mode === 'free') spinFree(dt);
      else if (Math.abs(user.vy) > 0.02) { user.yaw += user.vy * dt; user.vy *= Math.exp(-dt * 3.4); } else user.vy = 0;
    }
    if (playing) {
      playing.t += dt / playing.secs;
      sunBy = mix(playing.from, playing.to, smooth(clamp(playing.t, 0, 1)) * 0.35 + clamp(playing.t, 0, 1) * 0.65);
      if (playing.t >= 1) { const p = playing; playing = null; if (p.done) p.done(true); }
    }
    swayStep(now);
    const g = want(), soft = still() ? 0.001 : mode === 'free' ? 0.12 : 0.34;
    let off = 0;
    for (const k of NUM) {
      if (g[k] == null || !isFinite(g[k])) continue;
      if (cur[k] == null || !isFinite(cur[k])) { cur[k] = g[k]; vel[k] = 0; off++; continue; }
      if (k === 'yaw') { const y = near(g.yaw, cur.yaw); damp('yaw', y, soft, dt); if (Math.abs(cur.yaw - y) > EPS.yaw || Math.abs(vel.yaw) > EPS.yaw * 8) off++; continue; }
      damp(k, g[k], k === 'hour' ? (sunBy != null ? 0.09 : 0.42) : k === 'map' || k === 'clear' || k === 'path' ? 0.24 : soft, dt);
      if (Math.abs(cur[k] - g[k]) > EPS[k] || Math.abs(vel[k]) > EPS[k] * 8) off++;
    }
    for (const o of [...others.values(), ...mine.values()]) { const v = o.v.now, to = o.to; if (Math.abs(v - to) > 0.004) { o.v.set(Math.abs(v - to) < 0.02 ? to : v + (to - v) * (1 - Math.exp(-dt * 9))); off++; } }
    place();
    sunTo(cur.hour);
    layers();
    if (ST.on.sun) ST.on.sun(cur.hour, day);
    SC.request();
    settled = !off && !winRun && !playing && !ptr.size && Math.abs(user.vy) < 0.02 && !(free && (Math.abs(free.vy) > 0.02 || Math.abs(free.vp) > 0.02));
    pace(real);
    if (!settled || swaying() || dirty) { dirty = false; go(); } else last = 0;
  }
  function go() { if (!raf && ST.ok && !hidden && !gone) raf = requestAnimationFrame(step); }
  ST.go = go;
  /* a slow turn to and fro while nothing is touched, for twenty seconds: the roof is there, not a photo of it */
  const SWAY = 20000;
  const swaying = () => mode === 'story' && !still() && slow < 2 && driftFrom && performance.now() - driftFrom < SWAY && (CH[Math.round(at)] || {}).sway > 0 && !ptr.size && ST.sway !== false;
  function swayStep(now) {
    if (!swaying()) { if (Math.abs(drift) > 1e-4) drift *= 0.94; else drift = 0; return; }
    const t = (now - driftFrom) / 1000, end = SWAY / 1000;
    drift = (CH[Math.round(at)].sway || 0) * Math.sin((t * 2 * Math.PI) / 13) * smooth(t / 3) * smooth((end - t) / 4);
  }
  const wake = () => { driftFrom = performance.now(); };

  /* a phone that draws slowly gets fewer points, then no slow turn: the page stays quick under the finger */
  let slow = 0, times = [];
  function pace(ms) {
    // 6.21.0: a frame beside a count of the sky's light (look/pace.js) says nothing about the phone
    if (ms <= 0 || ms > 400 || (RP.look && RP.look.pace && RP.look.pace.counted())) return;
    times.push(ms);
    if (times.length < 40) return;
    times.sort((a, b) => a - b);
    const mid = times[20];
    times = [];
    if (mid > 42 && slow < 2) { slow++; SC.three.renderer.setPixelRatio(slow === 1 ? Math.min(1.4, root.devicePixelRatio || 1) : 1); if (slow === 2) SC.quality('fast'); SC.resize(); drawNow(); }   // (drawn at once: other points empty the drawing, and the roof was gone for a frame)
  }
  ST.slow = () => slow;
  ST.pace = pace;

  /* ---------- where the page stands ---------- */
  /* s: 0 the cover, 1 the next part, and between them */
  ST.to = function (s, o) {
    s = clamp(s, 0, Math.max(0, CH.length - 1));
    const moved = Math.abs(s - at);
    if (moved < 1e-4 && !(o && o.now)) return;
    // scrolling on takes back what the finger turned, and the hour the person held
    if (moved && !ptr.size) { const k = Math.exp(-moved * 5); user.yaw *= k; user.pitch *= k; user.zoom *= k; user.vy *= k; if (Math.abs(user.yaw) < 1e-3) user.yaw = 0; }
    at = s;
    const p = Math.round(s);
    if (p !== part) { part = p; if (!playing) sunBy = null; personFor(CH[part]); if (ST.on.part) ST.on.part(CH[part].key, part); }
    if (moved > 0.002) wake();
    if (o && o.now) jump();
    go();
  };
  ST.at = () => at;
  ST.part = () => (CH[part] ? CH[part].key : '');
  function jump() { const g = want(); for (const k of NUM) { if (g[k] != null) cur[k] = g[k]; vel[k] = 0; } dirty = true; }
  /* someone on the roof, for the size of it: under the panels where the structure is the subject, else beside them, on the
     side the close view does not look from; nobody while a spot is shown on the roof */
  let whoAt = '';
  function personFor(c, fresh) {
    const beside = () => VW.personSpot(u.res, null, partSide), at2 = ST.free.pin ? null : c && c.person ? VW.personSpot(u.res, 'under') || beside() : beside(), key = JSON.stringify(at2);
    if (key === whoAt && !fresh) return;
    whoAt = key; SC.setPerson(at2);
  }
  ST.nobody = (on) => { ST.free.pin = on; personFor(CH[part]); go(); };

  /* ---------- the window opened and closed ---------- */
  function winStep(now) {
    const r = winRun, k = clamp((now - r.t0) / r.ms, 0, 1), e = 1 - Math.pow(1 - k, 3);
    for (const q of ['l', 't', 'r', 'b']) win[q] = mix(r.from[q], r.to[q], e);
    seats = null;
    if (k >= 1) { winRun = null; if (r.done) r.done(); }
  }
  /* what covers the drawing at each side (px), now or in `ms` */
  ST.cover = function (to, ms, done) {
    if (!ms || still()) { win = Object.assign({}, win, to); winRun = null; seats = null; if (done) done(); dirty = true; go(); return; }
    winRun = { from: Object.assign({}, win), to: Object.assign({}, win, to), t0: performance.now(), ms, done };
    go();
  };
  /* the drawing has another size: `to`, what covers it now. The picture in the window does not move */
  ST.resized = function (to) {
    SC.resize();
    if (to) win = Object.assign({}, win, to);
    seats = null;
    if (!free) { const g = want(); for (const k of ['yaw', 'pitch', 'zoom', 'x', 'y', 'z']) if (!settled) { /* it goes on to its new place */ } else cur[k] = g[k]; }
    dirty = true;
    if (ST.ok) { place(); drawNow(); }
    go();
  };
  const drawNow = () => { if (RP.look && RP.look.still) RP.look.still.stop(); for (const f of [labels]) f(); SC.three.renderer.render(SC.three.scene, SC.camera); };

  /* ---------- the full view ---------- */
  ST.free = { map: false, path: false, pin: false };
  ST.setFree = function (on) {
    if (on === (mode === 'free')) return;
    if (on) {
      // (opened from a part seen from close by, it keeps that part's wider lens until another view is chosen)
      free = { yaw: cur.yaw, pitch: cur.pitch, zoom: cur.zoom - Math.max(0, cur.tele || 0), tele: Math.min(0, cur.tele || 0), x: cur.x, y: cur.y, z: cur.z, vy: 0, vp: 0 };
      mode = 'free';
    } else { mode = 'story'; free = null; user.yaw = user.pitch = user.zoom = user.vy = 0; ST.free.map = false; ST.free.path = false; ST.play(0); sunBy = null; cur.yaw = near(cur.yaw, seat(clamp(Math.round(at), 0, CH.length - 1)).yaw); }
    el.style.touchAction = on ? 'none' : 'pan-y';
    wake(); go();
  };
  ST.mode = () => mode;
  /* the views of the full view: from the side the panels face, from above, from the front of the house, under the panels */
  ST.VIEWS = ['overview', 'above', 'front', 'under'];
  ST.view = function (name) {
    if (!free) return;
    const res = u.res, b0 = CH[0];
    let p = null;
    if (name === 'above') p = fit(CH[1].pts, near(0, cur.yaw), 1.46, 0.08);
    else if (name === 'front' && H) {
      // the front of the house a little over the height of its roof: how far the structure stands over the parapet
      p = fit(corners(VW.box(res, { walls: 1900, pad: 300 })), near(0, cur.yaw), 0.13, 0.05);
    } else if (name === 'under') {
      const k = main.kg, v0 = k ? k.vB - 300 : main.Dv / 2 - 400, a = main.at(k ? (k.us[0] + k.us[k.us.length - 1]) / 2 : 0, v0), q = main.at(0, k ? k.vF : -main.Dv / 2);
      const yaw = VW.yawTo([q[0] - a[0], q[1] - a[1]]), t = SC.V((a[0] + q[0]) / 2, (a[1] + q[1]) / 2, main.base + 1750);
      p = { yaw: near(yaw + 0.5, cur.yaw), pitch: -0.12, zoom: Math.log(Math.max(1.6, Math.hypot(a[0] - q[0], a[1] - q[1]) / 1000 * 0.62)), x: t.x, y: t.y, z: t.z, tele: FR.NEAR };
    } else p = placed(b0, near(b0.yaw, cur.yaw), 0.05);
    Object.assign(free, p, { vy: 0, vp: 0 });
    free.yaw = near(free.yaw, cur.yaw);
    go();
  };
  // how much farther off the camera stands now than with the lens of before
  const farther = (f) => Math.exp((f.tele || 0) - FR.NEAR);
  function limits(f) {
    f.pitch = clamp(f.pitch, -0.55, PMAX);
    f.zoom = clamp(f.zoom, Math.log(1.2 * farther(f)), Math.log(Math.max(100, seat(0) ? Math.exp(seat(0).zoom) * 3.2 : 100)));
    // what it looks at stays by the house
    if (H) { const b = H.bb, m = 9000; f.x = clamp(f.x, (b[0] - m) / 1000, (b[2] + m) / 1000); f.z = clamp(f.z, (-b[3] - m) / 1000, (-b[1] + m) / 1000); f.y = clamp(f.y, 0, (H.top + 7000) / 1000); }
  }
  function spinFree(dt) {
    if (!free) return;
    if (Math.abs(free.vy) > 0.02 || Math.abs(free.vp) > 0.02) { free.yaw += free.vy * dt; free.pitch += free.vp * dt; const e = Math.exp(-dt * 3.8); free.vy *= e; free.vp *= e; limits(free); } else free.vy = free.vp = 0;
  }

  /* ---------- fingers ---------- */
  const ptr = new Map();
  let g0 = null, tap = null;
  const TURN = 0.0062, TILT = 0.0052;
  const two = () => { const [a, b] = [...ptr.values()]; return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, d: Math.max(12, Math.hypot(a.x - b.x, a.y - b.y)), a: Math.atan2(b.y - a.y, b.x - a.x) }; };
  function down(e) {
    if (e.pointerType === 'mouse' && e.button !== 0 && e.button !== 2) return;
    ptr.set(e.pointerId, { x: e.offsetX, y: e.offsetY, t: e.timeStamp });
    try { el.setPointerCapture(e.pointerId); } catch (x) { /* the pointer is gone already */ }
    if (ptr.size === 1) tap = { x: e.offsetX, y: e.offsetY, t: e.timeStamp, moved: 0 }; else tap = null;
    if (ptr.size === 2) g0 = two();
    user.vy = 0; if (free) free.vy = free.vp = 0;
    ST.play(0);
    if (ST.on.touch) ST.on.touch();
    go();
  }
  function move(e) {
    const p = ptr.get(e.pointerId);
    if (!p) return;
    const dx = e.offsetX - p.x, dy = e.offsetY - p.y, dt = Math.max(1, e.timeStamp - p.t) / 1000;
    if (tap) { tap.moved = Math.max(tap.moved, Math.hypot(e.offsetX - tap.x, e.offsetY - tap.y)); if (tap.moved > 9) tap.gone = true; }
    p.x = e.offsetX; p.y = e.offsetY; p.t = e.timeStamp;
    if (ptr.size === 1) {
      if (mode === 'free') {
        if (e.buttons === 2 || e.shiftKey) slide(dx, dy);
        else { free.yaw -= dx * TURN; free.pitch += dy * TILT; free.vy = mix(free.vy, (-dx * TURN) / dt, 0.45); free.vp = mix(free.vp, (dy * TILT) / dt, 0.3); limits(free); }
      } else {
        user.yaw -= dx * TURN; user.vy = mix(user.vy, (-dx * TURN) / dt, 0.45);
        // a mouse tilts too; on a phone up and down is the page's
        if (e.pointerType === 'mouse') user.pitch = clamp(user.pitch + dy * TILT, -0.6, 0.7);
      }
    } else if (ptr.size === 2 && g0) {
      const g1 = two(), z = Math.log(g0.d / g1.d);
      if (mode === 'free') {
        let tw = g1.a - g0.a;
        while (tw > Math.PI) tw -= 2 * Math.PI;
        while (tw < -Math.PI) tw += 2 * Math.PI;
        free.zoom += z; free.yaw += tw; slide(g1.x - g0.x, g1.y - g0.y); limits(free);
      } else user.zoom = clamp(user.zoom + z, -1.1, 0.6);
      g0 = g1;
    }
    wake(); go();
  }
  /* what is under the fingers moves with them: along the level ground, less so the lower the view, then up and down */
  function slide(dx, dy) {
    const b = box(cur.tele), m = Math.exp(cur.zoom) / b.f, s = Math.sin(clamp(cur.pitch, 0, PMAX)), k = smooth((s - 0.25) / 0.35);
    const r = [Math.cos(cur.yaw), -Math.sin(cur.yaw)], f = [-Math.sin(cur.yaw), -Math.cos(cur.yaw)];
    free.x -= r[0] * dx * m; free.z -= r[1] * dx * m;
    const along = (dy * m) / Math.max(0.45, s);
    free.x += f[0] * along * k; free.z += f[1] * along * k;
    free.y += dy * m * (1 - k);
  }
  function up(e) {
    const p = ptr.get(e.pointerId);
    ptr.delete(e.pointerId);
    if (ptr.size === 1) g0 = null;
    // a finger that rested before it left throws nothing
    if (p && e.timeStamp - p.t > 70) { user.vy = 0; if (free) free.vy = free.vp = 0; }
    user.vy = clamp(user.vy, -4, 4); if (free) { free.vy = clamp(free.vy, -4, 4); free.vp = clamp(free.vp, -2.5, 2.5); }
    if (tap && !tap.gone && e.type === 'pointerup' && e.timeStamp - tap.t < 420) tapped(tap.x, tap.y, e.timeStamp);
    tap = null;
    wake(); go();
  }
  let lastTap = null;
  function tapped(x, y, t) {
    if (ST.on.pick && ST.on.pick(x, y)) return;
    // 6.21.0: a tap on a door or a gate opens it, another shuts it
    if (!lastTap || t - lastTap.t >= 340) { const key = SC.doorAt && SC.doorAt(SC.pick(x, y)); if (key) SC.door(key); }
    if (lastTap && t - lastTap.t < 340 && Math.hypot(x - lastTap.x, y - lastTap.y) < 34) {
      lastTap = null;
      if (mode === 'free') {
        const h = SC.pick(x, y);
        if (h && h.p) { const q = SC.V(h.p[0], h.p[1], h.p[2]), d = Math.exp(free.zoom), n = Math.max(2.2 * farther(free), d * 0.5); free.x = mix(free.x, q.x, 0.8); free.y = mix(free.y, q.y, 0.8); free.z = mix(free.z, q.z, 0.8); free.zoom = Math.log(n); limits(free); }
      } else user.zoom = user.zoom < -0.3 ? 0 : -0.55;
      go();
      return;
    }
    lastTap = { x, y, t };
  }
  function wheel(e) {
    if (mode !== 'free') { if (!e.ctrlKey) return; user.zoom = clamp(user.zoom + e.deltaY * 0.004, -1.1, 0.6); } else { free.zoom += clamp(e.deltaY, -120, 120) * 0.0016; limits(free); }
    e.preventDefault(); wake(); go();
  }
  ST.touching = () => ptr.size > 0;
  ST.turnBy = function (yaw, pitch) { if (mode === 'free') { free.yaw += yaw; free.pitch += pitch || 0; limits(free); } else user.yaw += yaw; wake(); go(); };
  ST.zoomBy = function (z) { if (mode === 'free') { free.zoom += z; limits(free); } else user.zoom = clamp(user.zoom + z, -1.1, 0.6); wake(); go(); };

  /* ---------- the words on the roof ---------- */
  /* dimension lines and names over the drawing, each on its part of the page; they come once the camera is nearly there
     and go as it leaves */
  let marks = [];
  const NS = 'http://www.w3.org/2000/svg';
  function mark(o) {
    const g = document.createElementNS(NS, 'g');
    g.setAttribute('class', 'mk ' + o.kind);
    const line = document.createElementNS(NS, 'path'), chip = document.createElement('div');
    g.appendChild(line);
    chip.className = 'chip3 ' + o.kind + (o.cls ? ' ' + o.cls : '');
    const b = document.createElement('b');
    b.textContent = o.text; chip.appendChild(b);
    if (o.sub) { const s = document.createElement('span'); s.textContent = o.sub; chip.appendChild(s); }
    lab.svg.appendChild(g); lab.box.appendChild(chip);
    const m = Object.assign({ g, line, chip, w: 0, h: 0, op: -1 }, o);
    marks.push(m);
    return m;
  }
  function clearMarks(cls) { marks = marks.filter((m) => { if (cls && m.set !== cls) return true; m.g.remove(); m.chip.remove(); return false; }); }
  ST.mark = (o) => { const m = mark(Object.assign({ kind: 'pin', set: 'pin' }, o)); dirty = true; go(); return m; };
  ST.clearMarks = (set) => { clearMarks(set); dirty = true; go(); };
  // (7.0.0: of a design from a phone call no nearer than the words of the page: story.js)
  const mmft = (v) => (u && u.d && u.d.told ? [U.mm(Math.max(100, Math.round(v / 100) * 100)) + ' mm', U.ft(Math.max(1, Math.round(v / 152.4)) * 152.4)] : [U.mm(v) + ' mm', U.ft(v)]);
  function makeMarks() {
    clearMarks('plan');
    const res = u.res, g = main, dim = (ch, a, b, v, o) => mark(Object.assign({ set: 'plan', kind: 'dim', ch, a, b, text: mmft(v)[0], sub: mmft(v)[1] }, o || {}));
    // the position: how far our tables stand from the parapet, on each side of them
    for (const q of ST.gaps()) if (!q.at) dim('position', [q.a[0], q.a[1], q.z], [q.b[0], q.b[1], q.z], q.mm, { sub: '' });
    // the structure: the height of the panels over the roof, at the low edge and at the high one
    const side = seatSide, e = -side * (Math.max(g.Wu, g.kg ? g.kg.line : 0) / 2 + 150), lo = g.at(e, -g.Dv / 2), hi = g.at(e, g.Dv / 2);
    dim('structure', [lo[0], lo[1], g.base], [lo[0], lo[1], g.base + g.front], g.front, { out: true });
    dim('structure', [hi[0], hi[1], g.base], [hi[0], hi[1], g.base + g.back], g.back, { out: true });
    // the equipment: the parts by their names, on the corner nearest to the camera
    if (g.kg) {
      const side = partSide, k = g.kg, list = K.members(k), P = (m, t) => { const q = g.at(mix(m.a[0], m.b[0], t), mix(m.a[1], m.b[1], t)); return [q[0], q[1], g.base + mix(m.a[2], m.b[2], t)]; };
      const fr = side > 0 ? 0 : k.us.length - 1, one = (type, f) => list.find((m) => m.type === type && (!f || f(m)));
      const col = one('column', (m) => m.frame === fr && m.front), raf2 = one('rafter', (m) => m.frame === fr), pur = one('purlin', (m) => m.line === 0);
      const tag = (at3, text) => at3 && mark({ set: 'plan', kind: 'part', ch: 'equipment', a: at3, text });
      const pn = g.panels.filter((p) => !p.skip).sort((a, b) => { const l = (p) => { const q = g.local(p.mid); return q[0] * side + q[1]; }; return l(a) - l(b); })[0];
      if (pn) tag([pn.mid[0], pn.mid[1], pn.mid[2] - 40], 'Solar panel');
      // (the front one, before the frame: the end of the second one lay behind the rafter, and its name stood on that)
      if (pur) tag(P(pur, side > 0 ? 0.1 : 0.9), 'Purlin');
      if (raf2) tag(P(raf2, 0.5), 'Rafter');
      if (col) tag(P(col, 0.5), 'Column');
    }
    // the sun's path: the hours and the directions
    const p = pathOf('12-21');
    if (p) for (const [b, t] of [[0, 'N'], [90, 'E'], [180, 'S'], [270, 'W']]) { const v = SH.vec(b, 0, res.W.faces); mark({ set: 'plan', kind: 'dir', ch: 'sun', a: [p.c[0] + v[0] * p.r * 1.06, p.c[1] + v[1] * p.r * 1.06, p.c[2]], text: t }); }
  }
  /* The room round our tables on their roof: from the middle of each side of the whole group, straight out to the inner
     face of the parapet: [{ side, a, b, mm, z }]. A side that passes the parapet has no line. 7.0.0: nor one toward a side
     where the roof goes on past the part in use (surf.cont): there is no parapet, and how far the roof goes was not measured */
  // the side of the outline that a point beyond it lies within 60 mm of, or -1
  const touching = (q, o) => { let best = -1, m = 60; for (let i = 0; i < q.length; i++) { const a = q[i], b = q[(i + 1) % q.length], x = b[0] - a[0], y = b[1] - a[1], k = clamp(((o[0] - a[0]) * x + (o[1] - a[1]) * y) / (x * x + y * y || 1), 0, 1), d = Math.hypot(o[0] - a[0] - k * x, o[1] - a[1] - k * y); if (d < m) { m = d; best = i; } } return best; };
  ST.gaps = function () {
    const g = main, sf = g.surf;
    if (!sf || !sf.inner) return [];
    const mates = u.res.ours.filter((t) => t.on === g.on), pts = [].concat(...mates.map((t) => t.steelFoot || t.foot)).map((q) => g.local(q));
    const a0 = Math.min(...pts.map((q) => q[0])), a1 = Math.max(...pts.map((q) => q[0])), b0 = Math.min(...pts.map((q) => q[1])), b1 = Math.max(...pts.map((q) => q[1]));
    const inner = sf.inner.map((q) => g.local(q)), rooms = (sf.rooms || []).map((y) => ({ name: RP.plan.low(y.label), q: RP.plan.wallsOf(y).map((q) => g.local(q)) })), out = [];
    // the least way out over a side: from its middle and from points along it
    const ray = (o, d, inner) => { let best = Infinity, on = -1; for (let i = 0; i < inner.length; i++) { const p = inner[i], q = inner[(i + 1) % inner.length], ex = q[0] - p[0], ey = q[1] - p[1], den = d[0] * ey - d[1] * ex; if (Math.abs(den) < 1e-9) continue; const t = ((p[0] - o[0]) * ey - (p[1] - o[1]) * ex) / den, s = ((p[0] - o[0]) * d[1] - (p[1] - o[1]) * d[0]) / den; if (t > 0 && s >= -1e-6 && s <= 1 + 1e-6 && t < best) { best = t; on = i; } } return [best, on]; };
    for (const [side, d, line] of [['front', [0, -1], (k) => [mix(a0, a1, k), b0]], ['rear', [0, 1], (k) => [mix(a0, a1, k), b1]], ['left', [-1, 0], (k) => [a0, mix(b0, b1, k)]], ['right', [1, 0], (k) => [a1, mix(b0, b1, k)]]]) {
      let pick = null;
      // 7.0.0: a parapet that stands behind a headroom or an upper floor all the way is not what one sees from the panels ("Rear 8,050 mm", through the upper floor): the distance ends at that room
      let shut = null, n = 0, touch = null;
      for (const k of [0.5, 0.3, 0.7, 0.12, 0.88]) {
        const o = line(k);
        // (its outer line on the face of the parapet itself, to the millimetre)
        if (!G.inPoly(inner, o[0], o[1])) { const i = touching(inner, o); if (i >= 0) { touch = { o, t: 0, i }; continue; } pick = shut = touch = null; break; }
        const [t, i] = ray(o, d, inner), r = rooms.map((y) => ({ t: ray(o, d, y.q)[0], y })).filter((x) => isFinite(x.t) && x.t < t).sort((x, y) => x.t - y.t)[0];
        if (r) { n++; if (!shut || r.t < shut.t - 40) shut = { o, t: r.t, i: -1, room: r.y.name }; } else if (isFinite(t) && (!pick || t < pick.t - 40)) pick = { o, t, i };
      }
      if (n === 5) pick = shut;
      if (touch) pick = touch;
      if (!pick || (sf.cont && sf.cont[pick.i])) continue;
      // (at: it ends at the parapet itself: said on the page, no line on the picture)
      const at = pick.t < 60, t = at ? 100 : pick.t, a = g.at(pick.o[0], pick.o[1]), b = g.at(pick.o[0] + d[0] * t, pick.o[1] + d[1] * t);
      const E = pick.room || !sf.par || !(pick.i >= 0) ? null : sf.par.edges[pick.i];
      out.push({ side, a, b, at, mm: at ? 0 : Math.round(pick.t / 10) * 10, z: sf.top + 60, edge: !E ? 'edge of the roof' : E.rail ? 'railing' : E.h > 0 ? 'parapet' : 'edge of the roof', room: pick.room || null });
    }
    return out;
  };
  /* 7.0.0 (the third improvement round: "Solar panel" lay under the Pause key of the tour, "110 mm" on the clock): what of the page lies over the picture, as boxes a mark keeps clear of; looked at again every 400 ms */
  let lies = [], liesAt = -1e9;
  function overIt() {
    const t = performance.now();
    if (t - liesAt < 400) return lies;
    liesAt = t; const o = lab && lab.box.parentNode && lab.box.parentNode.getBoundingClientRect();
    lies = !o ? [] : ['head', 'tourbar', 'clock', 'north'].map((id) => document.getElementById(id)).filter((e) => e && !e.hidden && e.offsetWidth).map((e) => { const r = e.getBoundingClientRect(); return [r.left - o.left - 6, r.top - o.top - 4, r.right - o.left + 6, r.bottom - o.top + 4, e.id === 'head' || e.id === 'tourbar']; });
    return lies;
  }
  /* the marks of one part, or none; drawn with every frame of the picture */
  const partOf = (key) => CH.findIndex((c) => c.key === key);
  function labels() {
    if (!lab) return;
    const s = SC.size(), b = box();
    if (lab.w !== s[0] || lab.h !== s[1]) { lab.w = s[0]; lab.h = s[1]; lab.svg.setAttribute('viewBox', '0 0 ' + s[0] + ' ' + s[1]); }
    const parts = [], taken = overIt().slice();
    for (const m of marks) {
      const i = m.ch ? partOf(m.ch) : -1;
      let op = m.ch == null ? 1 : mode === 'free' || i < 0 ? 0 : 1 - smooth((Math.abs(at - i) - 0.12) / 0.22);
      // not before the camera is nearly there
      if (op > 0 && m.ch && !still()) op *= 1 - smooth((Math.abs(vel.yaw || 0) + Math.abs(vel.pitch || 0) + Math.abs(vel.zoom || 0) - 0.12) / 0.7);
      if (m.kind === 'dir') op *= cur.path || 0;
      // a spot being shown is a thing of the full view; the page's own marks belong to its parts
      if (m.set === 'pin' && mode !== 'free') op = 0;
      const a = op > 0.01 ? SC.toScreen(m.a[0], m.a[1], m.a[2]) : null, z = a && m.b ? SC.toScreen(m.b[0], m.b[1], m.b[2]) : null;
      if (!a || (m.b && !z)) op = 0;
      if (op <= 0.01) { if (m.op !== 0) { m.op = 0; m.g.style.opacity = 0; m.chip.style.opacity = 0; m.chip.style.visibility = 'hidden'; } continue; }
      if (Math.abs(m.op - op) > 0.01) { m.op = op; m.g.style.opacity = op; m.chip.style.opacity = op; m.chip.style.visibility = 'visible'; }
      if (!m.w) { m.w = m.chip.offsetWidth; m.h = m.chip.offsetHeight; }
      if (m.kind === 'dim') {
        const dx = z[0] - a[0], dy = z[1] - a[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, k = 5;
        m.line.setAttribute('d', 'M' + a[0] + ' ' + a[1] + 'L' + z[0] + ' ' + z[1] + 'M' + (a[0] - nx * k) + ' ' + (a[1] - ny * k) + 'L' + (a[0] + nx * k) + ' ' + (a[1] + ny * k) + 'M' + (z[0] - nx * k) + ' ' + (z[1] - ny * k) + 'L' + (z[0] + nx * k) + ' ' + (z[1] + ny * k));
        // beside a standing line, over the middle of a lying one; inside the window
        // 7.0.0: and never over another number (two short distances side by side lay on each other): the other side of its line, then a step along it. It keeps the place it has while that is free
        const up2 = Math.abs(dy) > Math.abs(dx) * 1.6, mx = (a[0] + z[0]) / 2, my = (a[1] + z[1]) / 2, x0 = mx - m.w / 2, y0 = my - m.h / 2, away = m.out ? (mx < win.l + b.w / 2 ? -1 : 1) : 1, side = away * (m.w / 2 + 10), st = m.h + 5;
        const at0 = up2 ? [[x0 + side, y0], [x0 - side, y0], [x0 + side, y0 - st], [x0 + side, y0 + st], [x0 - side, y0 - st], [x0 - side, y0 + st]] : [L < m.w + 16 ? [x0, my + 9] : [x0, y0], [x0, my + 9], [x0, my - 9 - m.h], [x0, my + 9 + st], [x0, my - 9 - m.h - st]];
        const spot = (q) => [clamp(q[0], win.l + 8, win.l + b.w - m.w - 8), clamp(q[1], win.t + 6, win.t + b.h - m.h - 6)], free = (q) => !taken.some((r) => q[0] < r[2] + 3 && q[0] + m.w > r[0] - 3 && q[1] < r[3] + 3 && q[1] + m.h > r[1] - 3);
        let k0 = m.alt || 0; if (!free(spot(at0[k0]))) { k0 = at0.findIndex((q) => free(spot(q))); if (k0 < 0) k0 = 0; }
        m.alt = k0; put(m, at0[k0][0], at0[k0][1], b); taken.push([m.x, m.y, m.x + m.w, m.y + m.h]);
      } else if (m.kind === 'part') parts.push([m, a]);
      else {
        // a direction stays clear of the clock and the compass at the foot of the window
        const y = a[1] - m.h - (m.kind === 'pin' ? 14 : -m.h / 2), foot = win.t + b.h - 40 - m.h;
        put(m, a[0] - m.w / 2, m.kind === 'dir' && mode !== 'free' && (a[0] < win.l + 170 || a[0] > win.l + b.w - 60) ? Math.min(y, foot) : y, b);
      }
    }
    if (parts.length) columns(parts, b);
  }
  function put(m, x, y, b) {
    m.x = clamp(x, win.l + 8, win.l + b.w - m.w - 8); m.y = clamp(y, win.t + 6, win.t + b.h - m.h - 6);
    m.chip.style.transform = 'translate(' + m.x.toFixed(1) + 'px,' + m.y.toFixed(1) + 'px)';
  }
  /* the names of the parts down the two sides of the window, each with a line to its part, none over another */
  function columns(list, b) {
    const mid = win.l + b.w / 2, left = [], right = [];
    list.sort((p, q) => p[1][0] - q[1][0]);
    list.forEach((p, i) => (i < list.length / 2 ? left : right).push(p));
    for (const [col, isLeft] of [[left, true], [right, false]]) {
      col.sort((p, q) => p[1][1] - q[1][1]);
      const top = Math.max(win.t + 14, ...overIt().filter((r) => r[4]).map((r) => r[3] + 8)), foot = win.t + b.h - 46;     // over the clock and the compass, under the keys
      let y = top;
      const ys = col.map(([m, a]) => (y = Math.max(y, a[1] - m.h / 2 - 10), y += m.h + 8, y - m.h - 8));
      const over = Math.max(0, y - 8 - foot);
      col.forEach(([m, a], i) => {
        put(m, isLeft ? win.l + 12 : win.l + b.w - m.w - 12, ys[i] - over, b);
        const x0 = isLeft ? m.x + m.w : m.x, y0 = m.y + m.h / 2, bend = isLeft ? Math.min(x0 + 14, mid) : Math.max(x0 - 14, mid);
        m.line.setAttribute('d', 'M' + x0 + ' ' + y0 + 'L' + bend + ' ' + y0 + 'L' + a[0] + ' ' + a[1] + 'M' + (a[0] - 3) + ' ' + a[1] + 'a3 3 0 1 0 6 0a3 3 0 1 0 -6 0');
      });
    }
  }

  /* ---------- the start ---------- */
  /* view: the element the drawing fills; over: the element of the labels. False where the phone cannot draw 3D */
  ST.init = function (view, over) {
    el = view;
    const svg = document.createElementNS(NS, 'svg'), bx = document.createElement('div');
    svg.setAttribute('class', 'ov'); bx.className = 'ov';
    over.append(svg, bx);
    lab = { svg, box: bx };
    SC.ownLens = true;   // the lens of the page goes by the free part of the window: lens()
    if (!SC.init(el)) return false;
    CAM.init();
    el.style.touchAction = 'pan-y';
    for (const [n, f] of [['pointerdown', down], ['pointermove', move], ['pointerup', up], ['pointercancel', up]]) el.addEventListener(n, f);
    el.addEventListener('wheel', wheel, { passive: false });
    el.addEventListener('contextmenu', (e) => e.preventDefault());
    SC.onDraw(labels);
    SC.onRestore = () => { if (u) { build(); go(); } };
    document.addEventListener('visibilitychange', () => { hidden = document.hidden; last = 0; if (!hidden) { wake(); go(); } });
    return true;
  };
  function build() {
    const res = u.res;
    SC.bare(true);   // (the clearance of a power line is a mark for the team)
    SC.build(res, u.plan, { map: true, path: true });
    drawPath();
    SC.setSunMap(u.map.length ? u.map : null, ST.color);
    veils();
    shown = null;
    personFor(CH[part], true);
  }
  /* the design unpacked (RP.link.unpack), on the screen at the place s of the page */
  ST.load = function (x, s) {
    u = x; arcs = {}; seats = null;
    const res = u.res, W = res.W;
    H = W.house;
    main = res.ours.slice().sort((a, b) => b.count - a.count)[0];
    if (!main) return false;
    RP.app = { S: u.S, state: { plan: u.plan, res } };
    // a phone that cannot draw 3D: the page has its words and its numbers, and the picture sent with it
    if (!SC.ok) { ST.parts = ['cover', 'position', 'structure', 'sun', 'generation', 'equipment'].filter((k) => k !== 'generation' || res.units != null); return true; }
    CAM.setWorld(W);
    parts();
    part = clamp(Math.round(s || 0), 0, CH.length - 1); at = clamp(s || 0, 0, CH.length - 1);
    build();
    makeMarks();
    ST.ok = true;
    jump();
    place(); sunTo(cur.hour); layers(true);
    wake(); go();
    return true;
  };
  ST.main = () => main;
  /* the view is off the screen: nothing is drawn */
  ST.away = function (on) { gone = on; if (!on) { last = 0; wake(); go(); } };
  /* the letters are there: the labels are measured again */
  ST.fonts = () => { for (const m of marks) m.w = 0; dirty = true; go(); };
  ST.house = () => H;
  ST.pose = () => Object.assign({}, cur);
  /* for the checks: the picture brought to rest at once, whatever the speed of the machine */
  ST.rest = function () { if (winRun) { const r = winRun; winRun = null; win = Object.assign({}, win, r.to); seats = null; if (r.done) r.done(); } drift = 0; jump(); place(); for (let i = 0; i < 2; i++) { inTheWay(SC.camera.position); for (const o of [...others.values(), ...mine.values()]) o.v.set(o.to); } sunTo(cur.hour); layers(); settled = true; drawNow(); };
  /* a picture of the roof as the page opens with it, w by h pixels, for what the customer keeps: a canvas or null */
  ST.picture = function (w, h) {
    if (!ST.ok) return null;
    const keep = win, c = CH[0], was = whoAt;
    let out = null;
    try {
      SC.setPerson(null);
      out = SC.shot(w, h, () => {
        win = { l: 0, t: 0, r: 0, b: 0 };
        const p = placed(c, c.yaw, 0.03), b = box(0), cam = SC.camera, d = Math.exp(p.zoom);
        cam.fov = (Math.atan(b.H / 2 / b.f) * 360) / Math.PI; cam.clearViewOffset(); cam.updateProjectionMatrix();
        CAM.go({ yaw: p.yaw, pitch: p.pitch, pos: new T.Vector3(p.x + Math.sin(p.yaw) * Math.cos(p.pitch) * d, p.y + Math.sin(p.pitch) * d, p.z + Math.cos(p.yaw) * Math.cos(p.pitch) * d) }, { now: true, keepOut: false });
        for (const o of [...others.values(), ...mine.values()]) o.v.set(1);
        if (glass) glass.set(1);
        SC.layer({ map: 0, path: 0 });
        SC.setSun(SH.sunAt(u.S.location, u.res.W.faces, '12-21', c.hour));
      });
    } catch (e) { out = null; }
    win = keep; shown = null; whoAt = was + '?';
    personFor(CH[part]); place(); sunTo(cur.hour); layers(); dirty = true; go();
    return out;
  };
  /* the colours of the solar access, as the app's Irradiance view */
  const STOPS = [[0.5, [205, 58, 50]], [0.7, [232, 113, 47]], [0.82, [245, 186, 54]], [0.92, [150, 194, 78]], [0.98, [52, 146, 68]], [1, [30, 122, 54]]];
  ST.STOPS = STOPS;
  ST.color = (v) => {
    if (!(v > STOPS[0][0])) return STOPS[0][1];
    for (let i = 1; i < STOPS.length; i++) if (v <= STOPS[i][0]) { const [a, p] = STOPS[i - 1], [b, q] = STOPS[i], k = (v - a) / (b - a); return p.map((x, j) => Math.round(x + (q[j] - x) * k)); }
    return STOPS[STOPS.length - 1][1];
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);

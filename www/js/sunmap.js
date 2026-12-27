/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved.
   Developed by Shravan Chaudhary for ST Green Energy, Agra. Proprietary software:
   not for copying or redistribution without his written permission. */
/* 6.16.0: what the sun does, laid on the 3D view.
   The Sun map (Bharat, 22 Dec 2026: "when building we can see the best place to put the panel by some shade or like some
   help like the best area is shaded or something, only when the button is toggles"): a button of the view (under Steel)
   colours every roof of ours that takes panels by its Solar access at the height of the panels, and outlines the best
   position of the table that is picked, of the only table there is, or of the next table to add. A tap on its label puts
   the table there. The map counts the buildings, the trees and the things on the roof, not our own tables: they move.
   The sun's path (Bharat, 12 and 15 Dec: "show the sun path too"): the arc of the day shown with a dot at each hour and
   the sun on it, the two other seasons faint, N, E, S and W round the roof. A chip of the Sun tab. */
(function (root) {
  const RP = root.RP, A = RP.app, SC = RP.scene, SO = RP.solar, SH = RP.shade, LY = RP.layout, K = RP.kit, PL = RP.plan, R = RP.report, U = RP.units;
  const { h, toast } = RP.ui;
  const M = (RP.sunmap = {});
  const $ = (id) => document.getElementById(id);

  /* ---------- the colours: the same bands as the Solar access on the panels, run into each other ---------- */
  const STOPS = [[0.5, [205, 58, 50]], [0.7, [232, 113, 47]], [0.82, [245, 186, 54]], [0.92, [150, 194, 78]], [0.98, [52, 146, 68]], [1, [30, 122, 54]]];
  const color = (v) => {
    if (!(v > STOPS[0][0])) return STOPS[0][1];
    for (let i = 1; i < STOPS.length; i++) if (v <= STOPS[i][0]) { const [a, p] = STOPS[i - 1], [b, q] = STOPS[i], k = (v - a) / (b - a); return p.map((x, j) => Math.round(x + (q[j] - x) * k)); }
    return STOPS[STOPS.length - 1][1];
  };
  M.color = color;

  /* ---------- the map ---------- */
  let job = 0, timer = null, data = null, spot = null, finding = false;
  /* a table of the plan's structure on a roof, for the height and the tilt of its panels */
  function probe(p, res, surf) {
    const W = res.W, own = res.ours.find((g) => g.on === surf.id) || res.ours[0], sizes = SO.sizesOf(p);
    const az = own && own.on === surf.id ? own.t.az || 0 : LY.directions(p, surf, W)[0] || 0;
    const t = SO.makeTable(p, surf.id, surf.c, az, 2, 2, sizes[0]);
    if (own && own.t.extra != null) t.extra = own.t.extra;
    return SO.shape(p, t, W);
  }
  /* one roof of ours worked out: the share of the year's sun that reaches it, on a grid, at the height of the panels
     (their middle: half of the low edge's and half of the high edge's). The openings in the roof are no place for a table
     and are left out. Also for the picture of the guide Best position for the panels. */
  async function roofOf(p, res, s, o) {
    const W = res.W, g = probe(p, res, s), t = g.tilt, a = g.a;
    const m = await SH.roofMap(W, res.tables.filter((x) => !x.ours), s, { S: A.S, normal: [Math.sin(t) * Math.sin(a), -Math.sin(t) * Math.cos(a), Math.cos(t)], zLo: g.base + g.front0, zHi: g.base + g.back0, step: Math.max(120, Math.min(400, Math.round(Math.sqrt(s.area / 3600)))), pause: o && o.pause, cancelled: o && o.cancelled });
    if (!m) return null;
    const mid = new Float32Array(m.nx * m.ny), on = [];
    for (let q = 0; q < mid.length; q++) { mid[q] = (m.sun[0][q] + m.sun[1][q]) / 2; if (m.in[q]) on.push(mid[q]); }
    const holes = W.list.filter((w) => w.parent === s.id && w.shape === 'hole').map((w) => w.poly);
    return { id: s.id, label: s.label, poly: s.inner, holes, z: s.top, bb: m.bb, step: m.step, nx: m.nx, ny: m.ny, sun: mid, max: Math.max(...on), min: Math.min(...on) };
  }
  M.roofOf = roofOf;
  /* 6.20.0: the solar access of every roof of the plan, for the customer's design page: what the view shows already, else
     worked out (and kept until the site changes) */
  let sent = null;
  M.roofs = async function (p, res, o) {
    const key = mapKey(p);
    if (data && data.key === key) return data.roofs;
    if (sent && sent.key === key) return sent.roofs;
    const out = [];
    for (const s of LY.roofs(res.W)) { const m = await roofOf(p, res, s, o || {}); if (m) out.push(m); }
    sent = { key, roofs: out };
    return out;
  };
  const mapKey = (p) => JSON.stringify([p.blocks, p.site.faces, p.solar.structure, p.solar.kit && p.solar.kit.frame, p.solar.L, p.solar.W, p.solar.facing, p.tables.filter((t) => t.ours === false), A.PS().location]);
  const pickedTable = () => { const s = A.state.sel; const g = s && s.kind === 'table' ? A.table(s.id) : null; return g && g.ours ? g : null; };

  M.toggle = function (on) {
    A.state.map = on == null ? !A.state.map : !!on;
    if (!A.state.map) { job++; clearTimeout(timer); data = null; spot = null; finding = false; SC.setSunMap(null); }
    A.rebuild();
    M.update(true);
    A.redraw();
  };
  /* another plan opened: nothing of the last one stays */
  M.reset = function () { job++; clearTimeout(timer); data = null; spot = null; path = null; finding = false; SC.setSunMap(null); SC.setSunPath(null); };
  /* worked out again a moment after the plan changes; the map on show stays until the new one is ready */
  M.update = function (now) {
    clearTimeout(timer);
    legend();
    if (!A.state.map || !A.state.res || !A.state.plan) return;
    timer = setTimeout(run, now ? 20 : 350);
  };
  async function run() {
    const st = A.state, p = st.plan, res = st.res;
    if (!st.map || !p || !res) return;
    if (RP.edit.dragging() || st.busy) { M.update(); return; }
    const mine = ++job, W = res.W, pause = () => new Promise((ok) => setTimeout(ok, 0)), cancelled = () => mine !== job || A.state.res !== res || !A.state.map;
    const key = mapKey(p);
    try {
      if (!data || data.key !== key) {
        const roofs = [];
        for (const s of LY.roofs(W)) {
          const m = await roofOf(p, res, s, { pause, cancelled });
          if (!m) return;
          roofs.push(m);
        }
        if (cancelled()) return;
        data = { key, roofs };
        SC.setSunMap(roofs, color);
        SC.hasSunMap();
        A.rebuild();
        legend();
      }
      await find(mine, W, pause, cancelled);
    } catch (e) { console.log('ROOFAPP error sun map ' + (e && e.stack)); }
  }
  /* the best position: of the table picked, of the only table, else of the next table the system still needs */
  async function find(mine, W, pause, cancelled) {
    const st = A.state, p = st.plan, res = st.res, g = pickedTable() || (res.ours.length === 1 && (res.want === Infinity || res.count >= res.want) ? res.ours[0] : null);
    const key = JSON.stringify([data.key, p.tables, g && g.id, p.solar.target, p.solar.W, p.solar.sets || null, A.PS().wallGap, p.solar.wallGap]);
    if (spot && spot.key === key) { RP.edit.refresh(); return; }
    spot = null; finding = true; legend(); RP.edit.refresh();
    const copy = PL.clone(p);
    let out = { key, none: true };
    if (g) {
      const r = await LY.best(copy, A.S, { ids: [g.id], pause, cancelled });
      if (!r || cancelled()) { if (mine === job) finding = false; return; }
      if (!r.why) {
        const t = r.moved ? r.tables[0] : null, s = t ? SO.shape(copy, Object.assign({}, g.t, t), W) : g;
        out = { key, id: g.id, t, foot: s.foot, z: s.base, gain: r.before > 0 ? r.after / r.before - 1 : 0, here: !t };
      }
    } else if (res.want !== Infinity && res.count < res.want) {
      const keys = RP.solarui.nextSizes();
      const r = keys.length ? await LY.spot(copy, A.S, W, keys, { pause, cancelled }) : null;
      if (cancelled()) { if (mine === job) finding = false; return; }
      if (r) out = { key, add: true, t: r.t, size: r.key, foot: r.g.foot, z: r.g.base, access: r.access };
    }
    finding = false;
    spot = out;
    legend();
    RP.edit.refresh();
  }
  /* the outline of the best position, for the marks on the view */
  M.marks = () => (A.state.map && spot && spot.foot && !spot.here ? [{ poly: spot.foot, z: spot.z, w: 90, color: 'best' }] : []);
  /* its label, and the words of the sun's path (RP.edit draws them over the view) */
  M.place = function (label, scr) {
    if (A.state.map && spot && spot.foot && !A.state.mode) {
      const c = [0, 1].map((i) => spot.foot.reduce((a, q) => a + q[i], 0) / spot.foot.length), xy = scr(c[0], c[1], spot.z + (spot.here ? 2600 : 60));
      if (xy) {
        const n = label(xy, spot.here ? 'Optimised position' : 'Optimised position' + (spot.gain > 0.001 ? ' <small>+' + (spot.gain * 100).toFixed(spot.gain < 0.1 ? 1 : 0) + '%</small>' : ''), 'bst' + (spot.here ? ' here' : ''), spot.here ? null : () => M.take());
        n.setAttribute('data-best', spot.here ? 'here' : spot.add ? 'add' : 'move');
      }
    }
    if (A.state.path) pathLabels(label, scr);
  };
  M.spot = () => spot;
  M.ready = () => !!(A.state.map && data && !finding && spot);
  M.data = () => data;
  /* the table put where the outline is: the picked one moved, or the next one added */
  M.take = function () {
    const s = spot, st = A.state;
    if (!s || !s.t) return;
    let id = s.id;
    A.change((p) => {
      // 6.17.0: the optimised position is the app's own: the table moved there is automatic again (a position lock is
      // released), a table added there is automatic, and the system size follows the tables
      if (s.add) { const t = Object.assign({}, s.t, { id: PL.newId(p, 't') }); id = t.id; p.tables.push(t); RP.solar.sizeFromTables(p); } else { const t = p.tables.find((x) => x.id === s.id); if (t) { Object.assign(t, s.t, { id: t.id }); if (t.locked === 'pos') delete t.locked; } }
    }, { keepPanels: true });
    if (id) { st.tab = 'solar'; A.select({ kind: 'table', id }, { view: true }); }
    A.shadeNow();
  };

  /* ---------- the key of the map, on the view ---------- */
  function legend() {
    const el = $('sunLegend'), st = A.state;
    if (!el) return;
    el.hidden = !(st.map && st.screen === 'edit' && st.res);
    if (el.hidden) { el.innerHTML = ''; return; }
    const grad = STOPS.map(([v, c]) => 'rgb(' + c.join(',') + ') ' + Math.round((v - 0.5) * 200) + '%').join(',');
    const many = st.res.ours.length > 1 && !pickedTable() && st.res.count >= st.res.want;
    const works = !data || (data.roofs.length && finding), line = !data ? 'Calculating' : !data.roofs.length ? 'No roof of the house is set for panels.' : finding ? 'Optimising position' : spot && spot.none ? (many ? 'Select a table for its optimised position' : st.res.ours.length ? '' : 'Set a system size in Solar') : spot && spot.foot && !spot.here ? 'Tap the mark to ' + (spot.add ? 'add the table' : 'move the table') : '';
    el.innerHTML = '';
    el.append(h('span', { class: 'hd1' }, h('b', { text: 'Solar access' }), h('small', { text: 'at panel height' })), h('i', { style: { background: 'linear-gradient(90deg,' + grad + ')' } }), h('span', { class: 'tk' }, ['50%', '75%', '100%'].map((t) => h('small', { text: t }))), ...(line ? [h('small', { class: 'ln' }, works ? RP.motion.mark(data ? 'seek' : 'sun', line, 16) : line)] : []));
  }
  M.legend = legend;

  /* ---------- the sun's path ---------- */
  const DAYS = { '12-21': [0xd9562b, '21 Dec'], '3-21': [0xe8963a, '21 Mar'], '6-21': [0xe3b437, '21 Jun'] };
  let path = null;
  function pathOf(only) {
    const st = A.state, W = st.res.W, H = W.house;
    if (!H) return null;
    const r = Math.max(8000, Math.min(26000, 0.95 * Math.max(H.bb[2] - H.bb[0], H.bb[3] - H.bb[1]))), c = [H.c[0], H.c[1], H.top];
    const at = (s) => [c[0] + s[0] * r, c[1] + s[1] * r, c[2] + s[2] * r], day = only || st.plan.view.day;
    const arc = (key, main) => {
      const d = SH.daylight(A.PS().location, key), pts = [], hours = [];
      for (let t = d.rise; t <= d.set + 1e-6; t += (d.set - d.rise) / 48) { const s = SH.sunAt(A.PS().location, W.faces, key, t); if (s.el >= -0.6) pts.push(at(s.s)); }
      for (let t = Math.ceil(d.rise); t <= Math.floor(d.set); t++) hours.push({ h: t, p: at(SH.sunAt(A.PS().location, W.faces, key, t).s) });
      const D = SH.dayOf(key), known = DAYS[key] || [0xd9562b, (key === 'today' ? 'Today' : D.d + ' ' + R.MONTHS[D.m - 1].slice(0, 3))];
      return { key, main, pts, hours, color: known[0], label: known[1], top: at(SH.sunAt(A.PS().location, W.faces, key, (d.rise + d.set) / 2).s) };
    };
    return { c, r, at, day, days: [arc(day, true)].concat(['12-21', '3-21', '6-21'].filter((k) => k !== day).map((k) => arc(k, false))), key: JSON.stringify([day, W.faces, H.bb, H.top, r]) };
  }
  M.togglePath = function (on) {
    A.state.path = on == null ? !A.state.path : !!on;
    path = null;
    if (!A.state.path) SC.setSunPath(null);
    A.rebuild();
    M.sun();
    if (A.state.path) M.pathView();
    A.redraw();
  };
  /* the path drawn for the day shown, and the sun on it at the time shown; called with every change of the sun */
  M.sun = function () {
    const st = A.state;
    if (!st.path || !st.res || !st.plan) return;
    const next = pathOf();
    if (!next) return;
    if (!path || path.key !== next.key) {
      path = next;
      SC.setSunPath({ c: path.c, r: path.r, days: path.days.map((d) => ({ pts: d.pts, hours: d.hours.map((q) => q.p), color: d.color, main: d.main })) });
      A.rebuild();
    }
    const s = SH.sunAt(A.PS().location, st.res.W.faces, st.plan.view.day, st.plan.view.time);
    SC.setPathSun(s.el > -0.6 ? path.at(s.s) : null);
  };
  M.path = () => path;
  /* for the video: the path of one day whatever the view shows: { points (to frame), draw(), sun(hour) }; M.film(null) puts
     the view's own back */
  M.film = function (day) {
    if (!day) { path = null; SC.setSunPath(null); M.sun(); return null; }
    const q = pathOf(day);
    if (!q) return null;
    return {
      points: pointsOf(q),
      draw: () => SC.setSunPath({ c: q.c, r: q.r, days: q.days.map((d) => ({ pts: d.pts, hours: d.hours.map((x) => x.p), color: d.color, main: d.main })) }),
      hide: () => SC.setSunPath(null),
      sun: (hour) => { const s = SH.sunAt(A.PS().location, A.state.res.W.faces, day, hour); SC.setPathSun(s.el > -0.6 ? q.at(s.s) : null); },
    };
  };
  /* the points a view of the path has to show: the arcs and the corners of the roof */
  const pointsOf = (o) => [].concat(...o.days.map((d) => d.pts.filter((_, i) => i % 6 === 0))).concat(A.state.res.W.house.poly.map((q) => [q[0], q[1], A.state.res.W.house.top]));
  M.pathPoints = () => (path ? pointsOf(path) : []);
  M.pathView = function (o) {
    if (!path) return;
    const pts = M.pathPoints(), how = { pitch: 0.5, points: pts, margin: 0.15, yaws: RP.look.frame.south(A.state.res.W.faces) };
    const make = (keep) => (keep ? RP.views.kept(A.state.res, how, keep) : RP.views.best(A.state.res, how));
    RP.cam.go(make(), { now: o && o.now, make, ms: 700, keepOut: false });
  };
  function pathLabels(label, scr) {
    if (!path) return;
    const W = A.state.res.W, put = (q, text, cls, o) => { const xy = scr(q[0], q[1], q[2]); if (xy) { const n = label([xy[0] + ((o && o.dx) || 0), xy[1] + ((o && o.dy) || 0)], text, cls); if (o && o.bg) n.style.background = o.bg; } };
    for (const [b, t] of [[0, 'N'], [90, 'E'], [180, 'S'], [270, 'W']]) { const v = SH.vec(b, 0, W.faces); put([path.c[0] + v[0] * path.r * 1.05, path.c[1] + v[1] * path.r * 1.05, path.c[2]], t, 'cmp' + (t === 'N' ? ' n' : '')); }
    for (const d of path.days) put(d.top, d.label, 'arc', { dy: -16, bg: '#' + d.color.toString(16).padStart(6, '0') });
    for (const q of path.days[0].hours) if ([9, 12, 15].includes(q.h)) put(q.p, R.hourText(q.h), 'hr', { dy: 15 });
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);

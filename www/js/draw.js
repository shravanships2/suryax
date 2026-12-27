/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved.
   Developed by Shravan Chaudhary for ST Green Energy, Agra. Proprietary software:
   not for copying or redistribution without his written permission. */
/* Draw: the outline of any block made wall by wall. An arrow and a number for a wall along one of
   the four directions; a tap on the view for a slanted wall, with its length from the tape if there
   is one. The last wall is worked out. No angle is ever asked: where the shape is not square the
   app asks for the last wall and a diagonal (engine/shapefit.js). The pad stays on the tray, so the
   drawing above is never covered. */
(function (root) {
  const RP = root.RP, A = RP.app, SC = RP.scene, G = RP.geo, U = RP.units, SF = RP.shapefit;
  const { h, ic, icon, toast, pad } = RP.ui;
  const D = (RP.draw = {});
  const ARROW = { r: '→', u: '↑', l: '←', d: '↓' };
  let s = null;      // { id, O, ex, ey, z, walls, cur: { dir, to, raw }, unit, extra: { len }, slant, tapping }

  D.on = () => !!s;
  /* start: the outline of block w is drawn again from its first corner, wall 1 the way it runs now */
  D.start = function (w) {
    const p = G.ccw(w.b.pts), e = G.edge(p, 0);
    s = { id: w.id, O: p[0].slice(), ex: e.d.slice(), ey: [-e.d[1], e.d[0]], z: w.shape === 'zone' || w.shape === 'hole' ? w.base : w.z0, walls: [], cur: { dir: null, to: null, raw: '' }, unit: RP.ui.lastUnit || 'mm', extra: { len: [] }, slant: false, tapping: false, label: w.label };
    A.state.mode = 'draw';
    RP.cam.fit(pad2(w.bb), { top: true, z: s.z });
    A.redraw();
  };
  const pad2 = (bb) => { const m = Math.max(1200, (bb[2] - bb[0]) * 0.3, (bb[3] - bb[1]) * 0.3); return [bb[0] - m, bb[1] - m, bb[2] + m, bb[3] + m]; };
  D.stop = function () { s = null; if (A.state.mode === 'draw') A.state.mode = null; SC.mark([]); A.redraw(); };

  const world = (q) => [s.O[0] + s.ex[0] * q[0] + s.ey[0] * q[1], s.O[1] + s.ex[1] * q[0] + s.ey[1] * q[1]];
  const local = (q) => [(q[0] - s.O[0]) * s.ex[0] + (q[1] - s.O[1]) * s.ex[1], (q[0] - s.O[0]) * s.ey[0] + (q[1] - s.O[1]) * s.ey[1]];
  const VEC = { r: [1, 0], u: [0, 1], l: [-1, 0], d: [0, -1] };
  /* the corners as they stand, in the drawing's own frame */
  function corners(walls) {
    const out = [[0, 0]];
    for (const w of walls) {
      const p = out[out.length - 1];
      if (w.dir) out.push([p[0] + VEC[w.dir][0] * w.L, p[1] + VEC[w.dir][1] * w.L]);
      else if (w.L) { const dx = w.to[0] - p[0], dy = w.to[1] - p[1], l = Math.hypot(dx, dy) || 1; out.push([p[0] + (dx / l) * w.L, p[1] + (dy / l) * w.L]); }
      else out.push(w.to.slice());
    }
    return out;
  }
  const typed = () => (s.cur.raw ? U.parse(s.cur.raw, s.unit) : null);
  /* the wall being typed, if it is ready to be kept */
  function pending() {
    const c = s.cur, L = typed();
    if (c.dir && L >= 20) return { dir: c.dir, L: Math.round(L) };
    if (c.to) return { to: c.to.slice(), L: L >= 20 ? Math.round(L) : null };
    return null;
  }
  function commit() {
    const w = pending();
    if (!w) return false;
    s.walls.push(w);
    s.cur = { dir: null, to: null, raw: '' };
    s.extra = { len: [] }; s.slant = false;
    RP.edit.buzz(6);
    return true;
  }
  /* which way on the screen each of the four directions of the drawing points: the arrow keys follow
     what the eye sees, however the view is turned */
  function screenDirs() {
    const a = SC.toScreen(s.O[0], s.O[1], s.z), bx = SC.toScreen(s.O[0] + s.ex[0] * 1000, s.O[1] + s.ex[1] * 1000, s.z), by = SC.toScreen(s.O[0] + s.ey[0] * 1000, s.O[1] + s.ey[1] * 1000, s.z);
    const out = { right: 'r', up: 'u', left: 'l', down: 'd' };
    if (!a || !bx || !by) return out;
    const X = [bx[0] - a[0], bx[1] - a[1]], Y = [by[0] - a[0], by[1] - a[1]];
    const sv = { r: X, u: Y, l: [-X[0], -X[1]], d: [-Y[0], -Y[1]] };
    for (const [key, v] of [['right', [1, 0]], ['up', [0, -1]], ['left', [-1, 0]], ['down', [0, 1]]]) {
      let best = null, bd = -Infinity;
      for (const k of Object.keys(sv)) { const d = sv[k][0] * v[0] + sv[k][1] * v[1]; if (d > bd) { bd = d; best = k; } }
      out[key] = best;
    }
    return out;
  }

  /* the walls drawn so far have come back to corner 1 (within 30 mm): the outline is closed */
  const atStart = () => { const p = corners(s.walls), e = p[p.length - 1]; return s.walls.length >= 3 && Math.hypot(e[0], e[1]) <= 30; };
  /* a tap within reach of corner 1 on the screen, once two walls are drawn */
  const onStart = (f) => { const c = SC.toScreen(s.O[0], s.O[1], s.z); return !!c && s.walls.length + (pending() ? 1 : 0) >= 2 && Math.hypot(f.x - c[0], f.y - c[1]) <= 36; };
  /* a tap on the view: where a slanted wall ends. 10 Dec 2026 (Bharat: "when im joinging or tapping on the
     first point after coming round it makes 5th wall it's not joining"): a tap on corner 1 closes the
     outline, it never starts another wall */
  D.tap = function (f) {
    if (!s || s.closed) return;
    if (onStart(f)) { close(); return; }
    const q = SC.planeAt(f.x, f.y, s.z);
    if (!q) return;
    if (pending() && !s.cur.to) { commit(); if (atStart()) { close(); return; } }
    s.cur = { dir: null, to: local(q).map(Math.round), raw: '' };
    s.tapping = false;
    RP.edit.buzz(6);
    A.redraw();
  };

  /* ---------- on the view: the walls drawn so far, their lengths, the corner numbers ---------- */
  const quad = (a, b, wd) => { const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, n = [(-dy / l) * wd, (dx / l) * wd]; return [[a[0] + n[0], a[1] + n[1]], [b[0] + n[0], b[1] + n[1]], [b[0] - n[0], b[1] - n[1]], [a[0] - n[0], a[1] - n[1]]]; };
  function shown() {
    const walls = s.walls.slice(), pend = pending();
    if (pend) walls.push(pend);
    return { walls, pts: corners(walls), pend: !!pend };
  }
  /* the closed outline as the app worked it out (its corners and walls), else null */
  const solved = () => (s.closed && s.result && s.result.pts && s.result.pts.length >= 3 ? s.result : null);
  D.marks = function () {
    if (!s) return [];
    const r = solved(), { walls, pts, pend } = r ? { walls: r.walls, pts: r.pts, pend: false } : shown(), k = SC.pxPerMm(s.O[0], s.O[1], s.z) || 0.05, wd = Math.max(15, 2.2 / k), out = [];
    for (let i = 0; i + 1 < pts.length; i++) out.push({ poly: G.ccw(quad(world(pts[i]), world(pts[i + 1]), wd)), z: s.z, color: pend && i === pts.length - 2 ? 'warn' : 'ok', fill: true, w: wd });
    if (r) { const a = world(pts[pts.length - 1]), b = world(pts[0]); out.push({ poly: G.ccw(quad(a, b, wd)), z: s.z, color: walls[walls.length - 1].typed ? 'ok' : 'warn', fill: true, w: wd }); }
    for (const q of pts) { const c = world(q); out.push({ poly: G.circle(c[0], c[1], wd * 2.4, 14), z: s.z, color: 'ok', fill: true, w: wd }); }
    // corner 1 ringed in gold: a tap on it closes the outline
    if (!s.closed && walls.length >= 2) out.push({ poly: G.circle(s.O[0], s.O[1], wd * 12, 28), z: s.z, color: 'warn', w: wd });
    return out;
  };
  D.labels = function (label, scr) {
    if (!s) return;
    const at = (q) => { const c = world(q); return scr(c[0], c[1], s.z); };
    const r = solved();
    if (r) {
      r.pts.forEach((q, i) => { const xy = at(q); if (xy) label([xy[0] - 12, xy[1] - 12], String(i + 1), 'dn'); });
      r.walls.forEach((w, i) => { const a = r.pts[i], b = r.pts[(i + 1) % r.pts.length], xy = at([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]); if (xy) label(xy, U.mm(w.L), 'dl' + (w.typed ? '' : ' gold')); });
      return;
    }
    const { walls, pts } = shown();
    // a corner back on corner 1 is corner 1: its number is not written twice
    pts.forEach((q, i) => { if (i && i === pts.length - 1 && Math.hypot(q[0], q[1]) <= 30) return; const xy = at(q); if (xy) label([xy[0] - 12, xy[1] - 12], String(i + 1), 'dn'); });
    walls.forEach((w, i) => {
      const a = pts[i], b = pts[i + 1], xy = at([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]);
      if (xy) label(xy, U.mm(Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]))) + (w.L ? '' : ' ?'), 'dl' + (w.L ? '' : ' gold'));
    });
  };

  /* ---------- the tray: the walls so far, the arrows, the pad ---------- */
  D.tray = function (t) {
    if (!s) return;
    const n = s.walls.length + 1;
    if (s.closed) { closedTray(t); return; }
    const c = s.cur, v = typed();
    const head = c.to ? 'Wall ' + n + ', slanted: enter the length (optional)' : c.dir ? 'Wall ' + n + ' ' + ARROW[c.dir] + ': enter the length' : s.tapping ? 'Tap the view where wall ' + n + ' ends' : 'Wall ' + n + ': select a direction, then enter the length';
    const dispText = c.raw ? (s.unit === 'ft' ? c.raw.replace("'", "' ") : s.unit === 'mm' ? U.mm(+c.raw) : c.raw) + (s.unit === 'mm' ? ' mm' : s.unit === 'm' ? ' m' : '') : '';
    t.appendChild(h('div', { class: 'dw-top' },
      h('div', { class: 'dw-say' }, h('small', { text: head }), h('b', { class: 'num' + (c.raw ? '' : ' dim'), text: dispText || '0' }), h('span', { class: 'num', text: v && s.unit !== 'mm' ? '= ' + U.mm(Math.round(v)) + ' mm' : v && v >= 305 ? '= ' + U.ft(v) : '' }),
        h('button', { class: 'cb gray sm', 'aria-label': 'Leave Draw', html: icon('x', 16, 2.4), onclick: D.stop })),
      h('div', { class: 'dw-walls' }, s.walls.map((w, i) => h('button', { class: 'chip gy', onclick: () => retype(i) }, (i + 1) + ' ' + (w.dir ? ARROW[w.dir] : '⤢') + ' ' + (w.L ? U.mm(w.L) : '?'))))));
    const sd = screenDirs();
    const arrow = (key, sym) => h('button', { class: 'dk ar' + (c.dir === sd[key] ? ' on' : ''), 'aria-label': 'Wall going ' + key, text: sym, onclick: () => { if (pending()) { commit(); if (atStart()) { close(); return; } } s.cur = { dir: sd[key], to: null, raw: '' }; s.tapping = false; A.redraw(); } });
    const key = (label, fn, cls, aria) => h('button', { class: 'dk ' + (cls || ''), 'aria-label': aria || null, onclick: fn }, label);
    const digit = (d) => key(d, () => { if (!c.dir && !c.to) { toast('Select a direction first, or use Slanted and tap the view.'); return; } if (c.raw.length < 9) c.raw += d; A.redraw(); });
    const ft = s.unit === 'ft';
    t.appendChild(h('div', { class: 'dw-pad' },
      h('div', { class: 'dw-ar' },
        h('i'), arrow('up', '↑'), h('i'),
        arrow('left', '←'), key('Slanted', () => { if (pending()) { commit(); if (atStart()) { close(); return; } } s.cur = { dir: null, to: null, raw: '' }; s.tapping = true; A.redraw(); }, 'sl' + (s.tapping || c.to ? ' on' : '')), arrow('right', '→'),
        h('i'), arrow('down', '↓'), h('i')),
      h('div', { class: 'dw-nums' },
        digit('7'), digit('8'), digit('9'), key(ic('bksp', 20), () => { c.raw = c.raw.slice(0, -1); A.redraw(); }, 'fn', 'Delete'),
        digit('4'), digit('5'), digit('6'), key(s.unit === 'ft' ? 'ft in' : s.unit, () => { s.unit = s.unit === 'mm' ? 'ft' : s.unit === 'ft' ? 'm' : 'mm'; RP.ui.lastUnit = s.unit; c.raw = ''; A.redraw(); }, 'fn', 'Unit'),
        digit('1'), digit('2'), digit('3'), ft ? key("'", () => { if (c.raw && c.raw.indexOf("'") < 0) c.raw += "'"; A.redraw(); }, 'fn', 'Feet') : s.unit === 'm' ? key('.', () => { if (c.raw.indexOf('.') < 0) c.raw += c.raw ? '.' : '0.'; A.redraw(); }, 'fn') : key('', null, 'off'),
        key(ic('undo', 20), undo, 'fn', 'Undo the last wall'), digit('0'), key('Next', () => { if (!commit()) toast(c.dir || c.to ? 'Enter the length of this wall.' : 'Select a direction first.'); else if (atStart()) { close(); return; } A.redraw(); }, 'go'), key('Close', close, 'go cl'))));
    t.appendChild(h('p', { class: 'hint', text: s.walls.length >= 2 ? 'Close, or tap corner 1 (ringed in gold), to calculate the last wall. Tap a wall above to edit its length.' : 'Outline of the ' + s.label.toLowerCase() + ', starting at corner 1. Select a direction, then enter the length.' }));
  };
  function undo() {
    if (s.cur.dir || s.cur.to || s.cur.raw) s.cur = { dir: null, to: null, raw: '' };
    else if (s.walls.length) s.walls.pop();
    s.tapping = false;
    A.redraw();
  }
  function retype(i) {
    const w = s.walls[i];
    pad({ title: 'Wall ' + (i + 1) + ' length', value: w.L || null, min: 20, max: 300000, allowEmpty: !w.dir, onDone: (v) => { if (v == null && w.dir) return; w.L = v == null ? null : Math.round(v); s.extra = { len: [] }; A.redraw(); } });
  }

  /* ---------- closing ---------- */
  function close() {
    if (pending()) commit();
    const t = s.walls[s.walls.length - 1];
    if (s.walls.length >= 3 && t && !t.dir && !t.L && t.to && Math.hypot(t.to[0], t.to[1]) <= 600) s.walls.pop();
    s.tapping = false;
    if (s.walls.length < 2) { toast('Add at least two walls before closing.'); A.redraw(); return; }
    s.closed = true;
    solve();
    A.redraw();
  }
  function solve() { s.result = SF.walk(s.walls, s.extra, { slant: s.slant }); return s.result; }
  function closedTray(t) {
    const r = s.result || solve(), n = r.walls.length;
    const say = !r.ok ? r.issues[0] : !r.exact ? 'One additional tape measurement is required for an exact shape.' : r.walls.every((w) => w.typed) ? 'Shape closed. All walls as entered.' : 'Shape closed. Values in gold are calculated: verify one with the tape.';
    t.appendChild(h('div', { class: 'selhead' }, h('span', { class: 'it soft', html: icon('ruler', 18) }), h('div', { class: 'm' }, h('b', { text: 'Draw · ' + s.label }), h('span', { text: n + ' walls' })), h('button', { class: 'cb gray', 'aria-label': 'Leave Draw', html: icon('x', 18, 2.4), onclick: D.stop })));
    t.appendChild(h('div', { class: 'nt ' + (r.ok ? (r.exact ? 'mint' : 'gold') : 'red'), text: say }));
    // 6.14.2 (open point 290): an outline drawn on a roof that would stand past its walls or in the place of another
    // thing is said before it is used
    const bad = r.ok ? misfitOf(r) : null;
    if (bad) t.appendChild(h('div', { class: 'nt red', data: { drawbad: 1 } }, h('span', { text: 'This outline is ' + RP.plan.misfitText(bad) + '. Check the walls, or use it and tap Move inside on its card.' })));
    const rows = r.walls.map((w, i) => h('button', { class: 'chip' + (w.typed ? ' gy' : ' sel'), onclick: () => typeWall(i) }, 'Wall ' + (i + 1) + ' · ' + U.mm(w.L)));
    if (r.diag) rows.push(h('button', { class: 'chip sel', onclick: () => typeDiag(0, 2) }, 'Diagonal 1 to 3 · ' + U.mm(r.diag)));
    t.appendChild(h('div', { class: 'row' }, rows));
    const btns = [];
    if (r.slip) btns.push(h('button', { class: 'bt tn', onclick: () => { s.slant = true; solve(); A.redraw(); } }, 'Last wall is slanted'));
    if (r.ok && !r.exact && r.need) btns.push(h('button', { class: 'bt tn', onclick: () => (r.need.wall != null ? typeWall(r.need.wall) : typeDiag(r.need.a, r.need.b)) }, ic('ruler', 18), r.need.wall != null ? 'Enter wall ' + (r.need.wall + 1) : 'Enter diagonal ' + (r.need.a + 1) + ' to ' + (r.need.b + 1)));
    if (r.ok) btns.push(h('button', { class: 'bt f', onclick: finish }, ic('check', 18), r.exact ? 'Use this shape' : 'Use as drawn'));
    btns.push(h('button', { class: 'bt tn', onclick: () => { s.closed = false; s.result = null; A.redraw(); } }, ic('pencil', 18), 'Edit walls'));
    t.appendChild(h('div', { class: 'btns' }, btns));
    t.appendChild(h('p', { class: 'hint', html: '<b>Tap a value</b> to enter the tape measurement. ' + n + ' walls' + (r.diag ? ', check diagonal ' + U.mm(r.diag) + ' mm.' : '.') }));
  }
  const nWalls = () => (s.result && s.result.walls && s.result.walls.length) || s.walls.length + 1;
  function setLen(a, b, L, diag) {
    const n = nWalls();
    if (!diag && b === (a + 1) % n && a < s.walls.length) { s.walls[a].L = L; }
    else { s.extra.len = s.extra.len.filter((m) => !((m.a === a && m.b === b) || (m.a === b && m.b === a))); if (L) s.extra.len.push({ a, b, L, diag: !!diag }); }
    if (!diag && a === s.walls.length) s.slant = true;      // the closing wall was read from the tape: it is what it is
    solve();
    A.redraw();
  }
  /* 6.14: a roof of ours with a parapet is measured inside it */
  const inParapet = () => { const P = A.state.plan, b = s && s.id && P ? P.blocks.find((x) => x.id === s.id) : null; return !!(P && P.inside && b && RP.plan.INSIDE[b.kind] && b.par); };
  function typeWall(i) {
    const n = nWalls(), r = s.result;
    pad({ title: 'Wall ' + (i + 1) + ', tape measurement', sub: (i === n - 1 ? 'Last wall: corner ' + n + ' to corner 1.' : 'Corner ' + (i + 1) + ' to corner ' + (i + 2) + '.') + (inParapet() ? ' Inside the parapet.' : ''), value: r ? r.walls[i].L : null, min: 20, max: 300000, onDone: (v) => setLen(i, (i + 1) % n, Math.round(v), false) });
  }
  function typeDiag(a, b) {
    const r = s.result, cur = r ? Math.round(Math.hypot(r.pts[b][0] - r.pts[a][0], r.pts[b][1] - r.pts[a][1])) : null;
    pad({ title: 'Diagonal, corner ' + (a + 1) + ' to corner ' + (b + 1), sub: 'Tape measurement across the shape. It fixes the corner angles.', value: cur, min: 20, max: 300000, onDone: (v) => setLen(a, b, Math.round(v), true) });
  }
  /* the outline as it would be saved, counter-clockwise, in the plan's millimetres */
  function ptsOf(r) {
    let pts = r.pts.map((q) => world(q).map(Math.round));
    if (G.area(pts) < 0) pts = pts.slice().reverse();
    return pts;
  }
  /* what is wrong with the outline where it stands, on a copy of the plan (PL.misfit); nothing for a building on the
     ground */
  function misfitOf(r) {
    const PL = RP.plan, P = PL.clone(A.state.plan), b = s && P.blocks.find((x) => x.id === s.id);
    if (!b || !b.on) return null;
    try { b.pts = ptsOf(r); const W2 = PL.world(P, A.S), w2 = W2.by.get(b.id); return w2 ? PL.misfit(W2, w2) : null; } catch (e) { return null; }
  }
  function finish() {
    const r = s.result, id = s.id;
    if (!r || !r.ok) return;
    let pts = r.pts.map((q) => world(q).map(Math.round)), tp = r.walls.map((w) => w.typed);
    const n = pts.length;
    if (G.area(pts) < 0) {           // kept counter-clockwise: the walls are numbered the other way round
      pts = pts.slice().reverse();
      tp = tp.map((_, k) => r.walls[(((n - 2 - k) % n) + n) % n].typed);
    }
    A.change((p) => {
      const b = p.blocks.find((x) => x.id === id);
      if (!b) return;
      const old = b.pts ? G.ccw(b.pts) : null;
      // 6.11: the same walls drawn again (as many, each the same way round): each wall keeps its roof edge and its chajja,
      // and what stands on the roof keeps its distances from its walls. Else the walls start afresh.
      const same = old && old.length === n && pts.every((_, i) => { const a = G.edge(old, i).d, c = G.edge(pts, i).d; return a[0] * c[0] + a[1] * c[1] > 0.85; });
      b.pts = pts;
      const m = Object.fromEntries(Object.entries(b.m || {}).filter(([k]) => !/^e\d+$/.test(k)));
      tp.forEach((y, k) => { if (y) m['e' + k] = 1; });
      b.m = m;
      if (same) { if ((RP.plan.KINDS[b.kind] || {}).room) RP.plan.followWalls(p, b.id, old); }
      else {
        // (7.0.0: a wall that is still there keeps what was said of it, and what stands beside it; the new ones start afresh)
        if (b.par) delete b.par.secs;
        if (old) RP.plan.reWall(p, b.id, old);
      }
    }, { keepPanels: false });
    s = null;
    A.state.mode = null;
    SC.mark([]);
    A.redraw();
    toast('Outline saved: ' + n + ' walls.');
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);

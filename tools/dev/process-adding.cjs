/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved.
   Developed by Shravan Chaudhary for ST Green Energy, Agra. Proprietary software:
   not for copying or redistribution without his written permission. */
/* 7.0.0, before anything was built: the ways of adding an object compared (docs/next/build-process.md, 4). Each way is a throwaway mode put over
   the app's own 3D view from here (nothing of it is in www): the same roofs, the same objects, the same finger, and a finger that misses.

     NODE_PATH=/opt/node-tools/node_modules node tools/dev/process-adding.cjs [--ways choose,place,drag,usual,both] [--views 3d,high,plan] [--sites 12] [--only h2,s4]
                                                                              [--shots <folder>] [--json <file>]
   THE WAYS
     choose   the object first (8 in sight), then its place on the model; built parts have a dot in each corner of the roof
     place    the place first, then the object among those that can stand there (the same dots)
     drag     the object is pulled from the bar onto the model; it is drawn 56 px above the finger
     usual    the object stands at its usual place at once (headroom at the rear left, tank on it, ...); a tap on the model moves it. A built part that
              happens to stand right is tapped once more in "with a tap to confirm": else a mirrored headroom would go unseen into the shade
     both     choose, but a tank or a dish stands on the headroom at once when there is one (its distances are typed after it, so it is seen); a tap moves it
   THE FINGER misses by a normal error of 1.6 mm (8.6 px on a screen 360 px and 67 mm wide) on both axes: 95% of the thumb's taps on a small target
   fell into a box of 6.5 mm (Parhi, Karlson, Bederson, MobileHCI 2006). The same seeds for every way.
   RIGHT: the object stands on the top it stands on in truth, a built part against the walls it is built against and no other, a loose object within
   1,200 mm (its two distances are typed after it in every way). Wrong: one mistake and one stop, then it is put right the shortest way that way has.
   THE ROOFS: the three houses of process.cjs and random ones (a headroom in any of the four corners, a tank on it or beside it, a duct at a side wall,
   an AC, a water heater, a dish, a room): how often each stands where is an assumption, no count of Indian roofs was found. */
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const { T, HOUSES, serve } = require('./process.cjs');
const { truth } = require('./process-ways.cjs');

/* ---------- the prototypes: put into the page ---------- */
const PAGE = () => {
  const RP = window.RP, A = RP.app, SC = RP.scene, PL = RP.plan, G = RP.geo, K = PL.KINDS, { h } = RP.ui;
  // built parts stand against the walls they are near to; the rest stands free (its distances are typed)
  const BUILT = new Set(['mumty', 'room', 'liftroom', 'duct', 'part']), NOT_ON_TOP = new Set(['mumty', 'liftroom', 'duct', 'part', 'cooler']);
  const MOST = ['mumty', 'tank', 'duct', 'ac', 'heater', 'room', 'dish'], ON_TOP = ['tank', 'stand', 'heater', 'dish', 'ac', 'mast', 'vent'];
  const REST = ['stand', 'part', 'liftroom', 'cooler', 'vent', 'mast', 'mtank', 'pots', 'walk', 'free', 'shed', 'stub', 'piperun', 'outlet', 'box'];
  const NAME = { mumty: 'Headroom', tank: 'Water tank', duct: 'Duct opening', ac: 'AC unit', heater: 'Water heater', room: 'Room', dish: 'Dish antenna', stand: 'Tank on stand', mast: 'Mast', vent: 'Vent pipe', part: 'Upper floor', liftroom: 'Lift room', cooler: 'Desert cooler', mtank: 'Masonry tank', pots: 'Planters', walk: 'Walkway', free: 'Keep-out area', shed: 'Shed', stub: 'Column stub', piperun: 'Pipe run', outlet: 'Outlet', box: 'Other' };
  const P = (window.__add = { way: 'choose', kind: null, at: null, last: null, all: false, drag: null });
  const css = document.createElement('style');
  css.textContent = '.wl.pdot{width:20px;height:20px;padding:0;border-radius:10px;background:#fff;border:3px solid var(--tint);pointer-events:none}.wl.pat{width:14px;height:14px;padding:0;border-radius:7px;background:var(--gold);border:2px solid #fff;pointer-events:none}.pghost{position:fixed;z-index:99;pointer-events:none;transform:translate(-50%,-50%);width:56px;height:56px}.tray .tile.on{outline:2.5px solid var(--tint)}#tray .row.tiles{grid-template-columns:repeat(4,minmax(0,1fr))}.pask{padding:10px 16px 8px;font-weight:600}#tray .tile{touch-action:none}#north,#viewBar,#barTab,#sunChip,#statePill,#view .fab,#btnAdd,#btnTurn,#view .view-br,#view .view-bl{visibility:hidden!important}';
  document.head.appendChild(css);
  const holds = (w) => !!(w && w.own && w.shape === 'prism' && w.k.room && !w.round), inner = (w) => G.ccw(w.inner || w.poly);
  const sizeOf = (kind) => { const pre = PL.PRESETS[kind], k = K[pre ? pre.kind : kind] || K.box; return k.d ? [k.d, k.d] : [pre ? pre.l : k.l, pre ? pre.w : k.w]; };
  const wide = (w) => { const q = inner(w), a = G.edge(q, 0).len, b = G.edge(q, 1).len; return [Math.min(a, b), Math.max(a, b)]; };
  const fits = (w, kind) => { const [l, d] = sizeOf(kind), [a, b] = wide(w); return Math.min(l, d) <= a && Math.max(l, d) <= b; };
  /* a dot in every corner of our roofs, for a built part (choose, drag, usual) or for any (place) */
  const dots = (k) => {
    const kind = k || P.kind || (P.drag && P.drag.kind) || (P.last && P.last.kind);
    if (P.way !== 'place' && !(kind && BUILT.has(kind))) return [];
    const out = [];
    for (const w of A.state.res.W.list) if (holds(w) && (w.kind === 'house' || w.kind === 'part' || w.kind === 'floor')) inner(w).forEach((v, i) => { if (A.state.res.W.list.some((y) => y.parent === w.id && y.poly && !(P.last && y.id === P.last.id) && (G.inPoly(y.poly, v[0], v[1]) || G.distToPoly(y.poly, v) < 60))) return; const s = SC.toScreen(v[0], v[1], w.top + (w.par ? w.par.h || 0 : 0)); if (s) out.push({ w, i, s }); });
    return out;
  };
  P.dots = (k) => dots(k).map((d) => ({ on: d.w.id, i: d.i, s: d.s }));
  /* the top the finger points at, and the point on it: a wall, a parapet or the ground close by counts as the nearest place inside */
  const spot = (x, y, kind) => {
    const W = A.state.res.W, hit = SC.pick(x, y, { skip: (u) => u.kind === 'table' });
    let w = hit && hit.kind === 'block' ? W.by.get(hit.id) : null;
    while (w && !holds(w)) w = w.parent ? W.by.get(w.parent) : null;
    while (w && w.parent && kind && (!fits(w, kind) || (NOT_ON_TOP.has(kind) && w.kind !== 'part' && w.kind !== 'floor'))) w = W.by.get(w.parent);
    if (!w) w = W.house;
    const p = SC.planeAt(x, y, w.top), q = inner(w);
    if (!p) return null;
    let c = p.slice(0, 2);
    if (!G.inPoly(q, c[0], c[1])) { let best = null; q.forEach((_, i) => { const e = G.edge(q, i), s = Math.max(0, Math.min(e.len, (c[0] - e.a[0]) * e.d[0] + (c[1] - e.a[1]) * e.d[1])), f = [e.a[0] + e.d[0] * s, e.a[1] + e.d[1] * s], d = Math.hypot(f[0] - c[0], f[1] - c[1]); if (!best || d < best.d) best = { d, f }; }); if (best.d > 4000) return null; c = best.f; }
    return { on: w.id, c };
  };
  const pointAt = (x, y, kind) => {
    const d = dots().map((o) => ({ o, d: Math.hypot(o.s[0] - x, o.s[1] - y) })).sort((a, b) => a.d - b.d)[0];
    return d && d.d < 30 ? { on: d.o.w.id, corner: d.o.i, c: inner(d.o.w)[d.o.i].slice() } : spot(x, y, kind);
  };
  /* the object put there: square to the walls; a built part against the walls its side comes within 900 of */
  const land = (kind, at, move) => {
    const W = A.state.res.W, w = W.by.get(at.on), q = inner(w), e0 = G.edge(q, 0), pre = PL.PRESETS[kind], real = pre ? pre.kind : kind, [l, d] = sizeOf(kind);
    let c = at.c.slice();
    const half = (n) => (Math.abs(n[0] * e0.d[0] + n[1] * e0.d[1]) * l + Math.abs(-n[0] * e0.d[1] + n[1] * e0.d[0]) * d) / 2, built = BUILT.has(kind), flush = [];
    // the nearest wall of each direction
    const gaps = q.map((_, i) => { const e = G.edge(q, i); return { i, e, g: -((c[0] - e.a[0]) * e.n[0] + (c[1] - e.a[1]) * e.n[1]) - half(e.n) }; }).sort((a, b) => a.g - b.g);
    for (const x of gaps) if (x.g < (built ? 900 : 0) && !flush.some((y) => Math.abs(y.e.n[0] * x.e.n[0] + y.e.n[1] * x.e.n[1]) > 0.7)) { c = [c[0] + x.e.n[0] * x.g, c[1] + x.e.n[1] * x.g]; flush.push(x); }
    let id = null;
    A.change((p) => {
      if (move && P.last) p.blocks = p.blocks.filter((b) => b.id !== P.last.id);
      const b = PL.makeBlock(p, real, c, Object.assign({ on: w.id, a: Math.atan2(e0.d[1], e0.d[0]) }, pre ? { l: pre.l, w: pre.w, h: pre.h } : {}));
      p.blocks.push(b); id = b.id;
    }, { keepPanels: true });
    P.last = { id, kind, on: w.id, flush: flush.map((x) => x.i), c };
    P.kind = null; P.at = null; P.all = false;
    A.redraw();
  };
  const usual = (kind) => {
    const W = A.state.res.W, H = W.house, q = inner(H), head = W.list.find((w) => w.kind === 'mumty' && w.own), e = (i) => G.edge(q, i);
    if (['tank', 'stand', 'dish', 'mast'].includes(kind) && head) return { on: head.id, c: head.c.slice() };
    if (kind === 'mumty') return { on: H.id, corner: 3, c: q[3].slice() };
    if (kind === 'room') return { on: H.id, corner: 2, c: q[2].slice() };
    if (kind === 'duct') return { on: H.id, c: [(e(1).a[0] + e(1).b[0]) / 2, (e(1).a[1] + e(1).b[1]) / 2] };
    if (kind === 'ac') return { on: H.id, c: [q[0][0] + 1000, q[0][1] + 500] };
    return { on: H.id, c: H.c.slice() };
  };
  const pick = (kind) => {
    if (P.way === 'place') { if (P.at) land(kind, kind && NOT_ON_TOP.has(kind) ? pointAt(P.at.x, P.at.y, kind) : P.at.on ? P.at : pointAt(P.at.x, P.at.y, kind)); return; }
    if (P.way === 'usual' || (P.way === 'both' && ['tank', 'dish'].includes(kind) && A.state.res.W.list.some((w) => w.kind === 'mumty' && w.own))) { P.last = null; land(kind, usual(kind)); return; }
    P.kind = kind; P.last = null; P.all = false; A.redraw();
  };
  const tile = (k) => {
    const n = h('button', { class: 'tile' + (P.kind === k ? ' on' : ''), data: { kind: k }, onclick: () => { if (P.way !== 'drag') pick(k); } }, RP.thumbs.el(k, 36), h('span', { text: NAME[k] || k }));
    if (P.way === 'drag') n.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      // (heard on the window: the tray is drawn again under the finger when the shade has been counted, and the tile is gone)
      const g = h('div', { class: 'pghost' }, RP.thumbs.el(k, 56)); let on = false;
      const mv = (ev) => { if (!on && ev.clientY < e.clientY - 12) { on = true; P.drag = { kind: k }; document.body.appendChild(g); RP.edit.refresh(); } if (on) { g.style.left = ev.clientX + 'px'; g.style.top = ev.clientY - 56 + 'px'; } };
      const up = (ev) => { P.log = [ev.type, Math.round(ev.clientX), Math.round(ev.clientY), on]; window.removeEventListener('pointermove', mv, true); window.removeEventListener('pointerup', up, true); g.remove(); if (!on) return; const r = document.getElementById('view').getBoundingClientRect(), at = pointAt(ev.clientX - r.left, ev.clientY - 56 - r.top, k); P.drag = null; P.last = null; if (at && ev.clientY - 56 < r.bottom) land(k, at); else A.redraw(); };
      window.addEventListener('pointermove', mv, true); window.addEventListener('pointerup', up, true);
    });
    return n;
  };
  const say = () => (P.way === 'place' ? (P.at ? 'Object at this place' : 'Tap the place of an object') : P.way === 'drag' ? 'Drag an object onto the roof' : P.kind ? 'Tap the place of the ' + (NAME[P.kind] || '').toLowerCase() : (P.way === 'usual' || P.way === 'both') && P.last ? 'Another place: tap it' : 'Objects on the roof');
  RP.modes.adding0 = {
    tap(hit, f) {
      if (P.way === 'place') { const at = pointAt(f.x, f.y, null), W = A.state.res.W; if (!at) return; P.at = Object.assign(at, { x: f.x, y: f.y, top: W.by.get(at.on).kind === 'mumty' }); P.last = null; A.redraw(); return; }
      const kind = P.kind || (P.last && P.last.kind); if (!kind || P.way === 'drag') return;
      const at = pointAt(f.x, f.y, kind); if (at) land(kind, at, !P.kind);
    },
    labels(label, scr) { for (const d of dots()) label(d.s, '', 'pdot'); if (P.at) label([P.at.x, P.at.y], '', 'pat'); return true; },
    marks() { const w = P.last && A.block(P.last.id); return w ? [{ poly: w.round ? G.circle(w.c[0], w.c[1], w.b.d / 2, 24) : w.poly, z: w.z1 != null ? w.z1 : w.top, w: 80 }] : []; },
    tray(t) {
      t.appendChild(h('div', { class: 'pask', text: say() }));
      const list = P.all ? MOST.concat(REST) : P.way === 'place' ? (P.at ? (P.at.top ? ON_TOP : MOST) : []) : MOST;
      t.appendChild(h('div', { class: 'row tiles', data: { ask: 1 } }, list.map(tile), list.length && !P.all ? h('button', { class: 'tile', data: { kind: 'all' }, onclick: () => { P.all = true; A.redraw(); } }, RP.ui.ic('plus', 24), h('span', { text: 'All objects' })) : null));
      return true;
    },
    stop() { A.setMode(null); },
  };
  P.moveLast = (x, y) => { const at = pointAt(x, y, P.last.kind); if (at) land(P.last.kind, at, true); };
  P.start = (way) => { Object.assign(P, { way, kind: null, at: null, last: null, all: false, drag: null }); A.state.sel = null; A.state.tab = 'build'; A.setMode('adding0'); };
  /* a roof with its walls known, as it is after the first step */
  P.open = async (x) => {
    const p = PL.newPlan(A.S, { l: x.roof.l, w: x.roof.w, floors: x.roof.floors, measured: true, faces: x.roof.faces, target: { kw: 0.0001 } });
    p.blocks[0].par = { h: x.roof.par, t: 115 }; p.site.facesHow = 'typed'; p.solar.target = { kw: 0 }; p.tables = []; p.solar.mode = 'manual';
    await A.openTemp(p, { title: 'Adding' });
    // (the layout of panels a new plan starts ends first, or it would put its tables back)
    for (let i = 0; i < 200; i++) { await new Promise((r) => setTimeout(r, 50)); if (!A.state.busy && A.state.res && !document.querySelector('.mo-screen, .load, .calm')) break; }
  };
  // the roof bare: the tables the app places on a new plan are taken off (they would lie over the places)
  P.bare = () => { A.change((q) => { q.tables = []; }, { keepPanels: true }); };
  /* what the numbers typed after it make of the object: its true size and place */
  P.settle = (t, b, on) => {
    A.change((p) => {
      const y = p.blocks.find((k) => k.id === (P.last && P.last.id)) || (() => { const n = PL.makeBlock(p, t.kind, b.c, { on }); p.blocks.push(n); return n; })();
      y.on = on;
      if (y.pts) y.pts = G.round(G.rect(b.c[0], b.c[1], b.l, b.w, 0)); else { y.cx = Math.round(b.c[0]); y.cy = Math.round(b.c[1]); }
      if (t.h) y.h = t.h; if (t.lift) y.lift = t.lift; if (t.par) y.par = { h: t.par, t: 115 };
      P.made = y.id;
    }, { keepPanels: true });
    P.last = null; A.redraw();
    return P.made;
  };
  P.host = (id) => { const w = A.state.res.W.by.get(id); return w && w.kind; };
  P.seen = (c, on) => { const W = A.state.res.W, w = W.by.get(on), s = SC.toScreen(c[0], c[1], w.top); if (!s) return null; const v = document.getElementById('view').getBoundingClientRect(), hit = SC.pick(s[0], s[1], { skip: (u) => u.kind === 'table' }), n = document.elementFromPoint(v.left + s[0], v.top + s[1]), free = !!(n && !n.closest('button')); return { s: [v.left + s[0], v.top + s[1]], ok: free && !!hit && hit.kind === 'block' && hit.id === on && hit.up }; };
};

/* ---------- roofs ---------- */
function rng(a) { return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const norm = (r) => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r());
function site(seed) {
  const r = rng(seed * 7919 + 13), R = (a, b) => Math.round((a + (b - a) * r()) / 10) * 10, L = R(6000, 12000), B = R(9000, 16000);
  const x = { roof: { l: L, w: B, floors: 1 + Math.floor(r() * 3), faces: Math.floor(r() * 360), par: R(750, 1100) }, things: [], side: {} }, boxes = [];
  const put = (t, l, w, x0, y0, on) => { const bx = [x0, y0, x0 + l, y0 + w]; if (!on && boxes.some((q) => bx[0] < q[2] + 250 && bx[2] > q[0] - 250 && bx[1] < q[3] + 250 && bx[3] > q[1] - 250)) return false; if (!on) boxes.push(bx); x.things.push({ ...t, l, w, box: bx, on }); return true; };
  const corner = (t, l, w) => { const c = Math.floor(r() * 4); return put(t, l, w, c === 1 || c === 2 ? L - l : 0, c >= 2 ? B - w : 0); };
  const sl = R(2200, 3000), sw = R(3000, 4600), turn = r() < 0.5 && L > 7000;
  corner({ id: 'stairs', kind: 'mumty', h: 2300 }, turn ? sw : sl, turn ? sl : sw);
  const s = boxes[0];
  if (r() < 0.75) put({ id: 'tank', kind: 'tank' }, 1100, 1100, R(s[0] + 150, s[2] - 1250), R(s[1] + 150, s[3] - 1250), 'stairs');
  else for (let i = 0; i < 20 && !put({ id: 'tank', kind: 'tank' }, 1100, 1100, r() < 0.5 ? R(300, 800) : L - 1100 - R(300, 800), R(300, B - 1400)); i++);
  if (r() < 0.6) for (let i = 0; i < 20; i++) { const l = R(900, 1500), w = R(900, 1500); if (put({ id: 'duct', kind: 'duct' }, l, w, r() < 0.5 ? 0 : L - l, R(1500, B - w - 1500))) break; }
  if (r() < 0.2) for (let i = 0; i < 20 && !corner({ id: 'room', kind: 'room', h: 2700 }, R(2400, 3200), R(2400, 3400)); i++);
  if (r() < 0.5) for (let i = 0; i < 20; i++) { const wall = Math.floor(r() * 4), g = R(200, 500); if (put({ id: 'ac', kind: 'ac' }, 780, 290, wall === 1 ? L - 780 - g : wall === 3 ? g : R(1200, L - 2000), wall === 0 ? g : wall === 2 ? B - 290 - g : R(1200, B - 1500))) break; }
  if (r() < 0.3) for (let i = 0; i < 20; i++) if (put({ id: 'heater', kind: 'heater' }, 2000, 1400, R(400, L - 2400), R(400, B - 1800))) break;
  if (r() < 0.25) put({ id: 'dish', kind: 'dish' }, 700, 700, R(s[0] + 100, s[2] - 800), R(s[1] + 100, s[3] - 800), 'stairs');
  return x;
}
/* the houses of process.cjs in the same form */
function known(x) {
  const tr = truth(x), out = { roof: x.roof, things: [], side: x.side };
  for (const t of x.things) if (t.kind !== 'theirs') { const b = tr[t.id]; out.things.push({ ...t, l: b.l, w: b.w, on: t.on, box: [b.c[0] - b.l / 2, b.c[1] - b.w / 2, b.c[0] + b.l / 2, b.c[1] + b.w / 2] }); }
  return out;
}

async function play(p, cdp, x, way, view, seed, o) {
  const r = rng(seed * 104729 + 7), SD = 8.6, c = { n: 0, taps: 0, drags: 0, stops: 0, sheets: 0, mistakes: 0, hidden: 0, err: [], wrong: [] }, ids = {};
  const touch = (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map(([a, b]) => ({ x: a, y: b, id: 0 })) });
  let aimed = r;
  const wait = (ms) => p.waitForTimeout(ms), miss = (q, k) => [q[0] + norm(k || r) * SD, q[1] + norm(k || r) * SD];
  let last = 0;
  const tap = async (q, k) => { const s = miss(q, k); if (k) { const d = 380 - (Date.now() - last); if (d > 0) await wait(d); last = Date.now() + 20; } await touch('touchStart', [s]); await wait(20); await touch('touchEnd', []); await wait(o.wait || 90); };
  const slide = async (a, b, hold) => { const s = miss(b, aimed); await touch('touchStart', [a]); if (hold) await wait(480); for (let i = 1; i <= 8; i++) { await touch('touchMove', [[a[0] + ((s[0] - a[0]) * i) / 8, a[1] + ((s[1] - a[1]) * i) / 8]]); await wait(12); } await touch('touchEnd', []); await wait(o.wait || 90); return s; };
  const mid = (css) => p.evaluate((css) => { const n = document.querySelector(css); if (!n) return null; const q = n.getBoundingClientRect(), t = document.getElementById('tray').getBoundingClientRect(); return q.top >= t.top - 2 && q.bottom <= Math.min(innerHeight, t.bottom) + 2 ? [q.left + q.width / 2, q.top + q.height / 2] : [q.left + q.width / 2, q.top + q.height / 2, 'low']; }, css);
  const still = () => p.evaluate(() => new Promise((ok) => { const t0 = performance.now(), go = () => (RP.cam.gliding && RP.cam.gliding() && performance.now() - t0 < 2500 ? requestAnimationFrame(go) : ok()); go(); }));
  await p.evaluate((x) => __add.open(x), { roof: x.roof });
  await p.waitForFunction(() => RP.app.state.res && RP.app.state.res.W.house && !RP.app.state.busy, null, { timeout: 30000 });
  await p.evaluate(() => __add.bare()); await wait(120);
  await p.waitForFunction(() => { const n = document.elementFromPoint(180, 620); return n && !!n.closest('#edit'); }, null, { timeout: 8000 }).catch(() => 0);
  const look = async (how) => { await p.evaluate((how) => { if (how === 'plan') document.getElementById('btnTop').click(); else if (how === 'high') { const s = RP.cam.state(); RP.views.go({ now: true }); const q = RP.cam.state(); RP.cam.go(RP.cam.frame(RP.views.box(RP.app.state.res, { walls: 600 }), { yaw: q.yaw, pitch: 1.12, margin: 0.12 }), { now: true }); } else RP.views.go({ now: true }); }, how); await still(); await wait(60); };
  await look(view);
  let flat = view === 'plan';
  await p.evaluate((w) => __add.start(w), way);
  const house = await p.evaluate(() => RP.app.state.res.W.house.id);
  for (const t of x.things) {
    const c0 = [(t.box[0] + t.box[2]) / 2, (t.box[1] + t.box[3]) / 2], on = t.on ? ids[t.on] : house, hb = t.on ? x.things.find((y) => y.id === t.on).box : [0, 0, x.roof.l, x.roof.w];
    const walls = [t.box[1] - hb[1] < 5 ? 0 : -1, hb[2] - t.box[2] < 5 ? 1 : -1, hb[3] - t.box[3] < 5 ? 2 : -1, t.box[0] - hb[0] < 5 ? 3 : -1].filter((i) => i >= 0), built = ['mumty', 'room', 'duct', 'part'].includes(t.kind);
    const kind = t.kind === 'stand' ? 'stand' : t.kind;
    if (t.kind === 'part') { ids[t.id] = await p.evaluate(([t, b, on]) => __add.settle(t, b, on), [t, { c: c0, l: t.l, w: t.w }, on]); continue; }   // (its own step, not one of the eight)
    c.n++; aimed = rng(seed * 7001 + c.n * 131);
    /* where the person aims: the dot of the corner it is built into, else the middle of the thing on the top it stands on; hidden behind something
       in this view: the Plan view first (a tap nothing asked for) */
    const aim = async () => {
      if (built && walls.length === 2) { const d = await p.evaluate(([on, i, k]) => { const q = __add.dots(k).find((d) => d.on === on && d.i === i), v = document.getElementById('view').getBoundingClientRect(); return q ? [v.left + q.s[0], v.top + q.s[1]] : null; }, [on, walls.includes(0) ? (walls.includes(3) ? 0 : 1) : walls.includes(1) ? 2 : 3, kind]); if (d) return d; }
      let s = await p.evaluate(([c, on]) => __add.seen(c, on), [c0, on]);
      if ((!s || !s.ok) && !flat) { c.hidden++; c.taps++; c.stops++; flat = true; await look('plan'); s = await p.evaluate(([c, on]) => __add.seen(c, on), [c0, on]); }
      if (!s) { await look('plan'); flat = true; s = await p.evaluate(([c, on]) => __add.seen(c, on), [c0, on]); }
      return s ? s.s : [180, 230];
    };
    const tile = async () => { let q = await mid('#tray .tile[data-kind="' + kind + '"]'); if (!q) { const all = await mid('#tray .tile[data-kind="all"]'); c.taps++; c.stops++; c.sheets++; await tap(all);
      // (the browser gives no click to the first touch after a drag whose tile was drawn again meanwhile: touched once more, not counted)
      for (let i = 0; i < 30 && !q; i++) { q = await mid('#tray .tile[data-kind="' + kind + '"]'); if (!q) { await wait(100); if (i % 8 === 7) await tap(all); } } c.stops++; } return q; };
    const right = () => p.evaluate(([on, walls, built, c0]) => { const L = __add.last; if (!L) return { ok: false, why: 'nothing placed' }; const w = RP.app.state.res.W.by.get(L.id), d = Math.hypot(w.c[0] - c0[0], w.c[1] - c0[1]); if (L.on !== on) return { ok: false, why: 'on another top', d }; if (built) { const f = L.flush.slice().sort().join(); return { ok: f === walls.slice().sort().join(), why: 'at walls ' + f + ', not ' + walls.join(), d }; } return { ok: d <= 1200, why: Math.round(d) + ' mm off', d }; }, [on, walls, built, c0]);
    c.taps0 = c.taps;
    if (way === 'choose') { const q = await tile(); c.taps++; await tap(q); const a = await aim(); c.taps++; await tap(a, aimed); }
    else if (way === 'place') {
      const a = await aim(); c.taps++; await tap(a, aimed);
      for (let i = 0; i < 3 && !(await p.evaluate(() => !!__add.at)); i++) { c.mistakes++; c.stops++; c.taps++; c.wrong.push(t.id + ': no place taken'); await tap(await aim(), aimed); }
      const q = await tile(); c.taps++; await tap(q);
    }
    else if (way === 'usual') { const q = await tile(); c.taps++; await tap(q); }
    else if (way === 'both') { const q = await tile(); c.taps++; await tap(q); if (!(await p.evaluate(() => !!__add.last))) { const a = await aim(); c.taps++; await tap(a, aimed); } }
    else { const q = await tile(); c.drags++; let a = await aim(); await slide(q, [a[0], a[1] + 56]); }
    let k = await right();
    if (process.env.ADD_TRACE) console.log('  ', t.id, way, JSON.stringify(await p.evaluate(() => ({ kind: __add.kind, at: __add.at, log: __add.log, last: __add.last, mode: RP.app.state.mode, busy: RP.app.state.busy, tiles: document.querySelectorAll('#tray .tile').length }))), JSON.stringify(k));
    if ((way === 'usual' || (way === 'both' && !built)) && !k.ok && !(way === 'both' && c.taps0 !== c.taps - 1)) { const a = await aim(); c.taps++; await tap(a, aimed); k = await right(); c.moved = (c.moved || 0) + 1; }
    else if (way === 'usual' && built) c.kept = (c.kept || 0) + 1;
    for (let i = 0; i < 3 && !k.ok; i++) {
      c.mistakes++; c.stops++; c.wrong.push(t.id + ': ' + k.why);
      const a = await aim();
      if (way === 'choose' || way === 'usual' || way === 'both') { if (k.why === 'nothing placed') { const q = await tile(); c.taps++; await tap(q); } c.taps++; await tap(a, aimed); }
      else if (way === 'drag' && k.why === 'nothing placed') { const q = await tile(); c.drags++; await slide(q, [a[0], a[1] + 56]); }
      else { c.drags++; const s = miss(a, aimed); await p.evaluate(([x, y]) => { const v = document.getElementById('view').getBoundingClientRect(); if (__add.last) __add.moveLast(x - v.left, y - v.top); }, s); }
      k = await right();
    }
    if (k.d != null && !built) c.err.push(Math.round(k.d));
    if (o.shots && c.n <= 3) await p.screenshot({ path: path.join(o.shots, ['adding', way, view, seed, c.n, t.id].join('-') + '.png') });
    ids[t.id] = await p.evaluate(([t, b, on]) => __add.settle(t, b, on), [t, { c: c0, l: t.l, w: t.w }, on]);
    await p.evaluate(() => { const P = __add; P.last = null; P.kind = null; P.at = null; });
  }
  await p.evaluate(() => { RP.app.setMode(null); });
  return c;
}

async function main() {
  const a = process.argv.slice(2), opt = (n, d) => { const i = a.indexOf('--' + n); return i < 0 ? d : a[i + 1]; };
  const ways = opt('ways', 'choose,place,drag,usual,both').split(','), views = opt('views', '3d,plan').split(','), N = Number(opt('sites', 12)), shots = opt('shots', '');
  if (shots) fs.mkdirSync(shots, { recursive: true });
  const server = await serve(path.join(__dirname, '../../www')), base = 'http://localhost:' + server.address().port;
  const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const ctx = await browser.newContext({ viewport: { width: 360, height: 740 }, deviceScaleFactor: shots ? 2 : 1, hasTouch: true, isMobile: true });
  await ctx.addInitScript(() => { for (const [k, v] of [['SURYAX_GATHER', 1], ['SURYAX_BAKE', 0], ['SURYAX_SUN', 1024], ['SURYAX_DOORS', 0]]) if (window[k] == null) window[k] = v; });
  const p = await ctx.newPage(), cdp = await ctx.newCDPSession(p), errs = [];
  p.on('pageerror', (e) => errs.push(e.message));
  await p.goto(base + '/index.html?opening=0'); await p.waitForFunction(() => window.RP && RP.app && RP.app.state.screen === 'home', null, { timeout: 60000 }); await p.waitForTimeout(800);
  await p.evaluate(PAGE);
  const all = [known(HOUSES.h1), known(HOUSES.h2), known(HOUSES.h3)].concat(Array.from({ length: N }, (_, i) => site(i + 1))), out = [], only = opt('only', ''), nameOf = (i) => (i < 3 ? 'h' + (i + 1) : 's' + (i - 2));
  const med = (l) => (l.length ? l.slice().sort((x, y) => x - y)[Math.floor(l.length / 2)] : 0);
  for (const view of views) for (const way of ways) {
    const s = { way, view, n: 0, taps: 0, drags: 0, stops: 0, sheets: 0, mistakes: 0, hidden: 0, moved: 0, kept: 0, err: [], wrong: [], fault: [] };
    for (let i = 0; i < all.length; i++) {
      if (only && !only.split(',').includes(nameOf(i))) continue;
      try { const c = await play(p, cdp, all[i], way, view, i + 1, { shots: shots && i === 0 ? shots : '' }); for (const k of ['n', 'taps', 'drags', 'stops', 'sheets', 'mistakes', 'hidden']) s[k] += c[k]; s.moved += c.moved || 0; s.kept += c.kept || 0; s.err.push(...c.err); s.wrong.push(...c.wrong.map((t) => nameOf(i) + ' ' + t)); }
      catch (e) { s.fault.push(nameOf(i) + ': ' + e.message.split('\n')[0]); }
    }
    const sec = s.taps * T.tap + s.drags * T.drag + s.stops * T.stop + s.sheets * T.sheet; s.seconds = sec; out.push(s);
    console.log([way.padEnd(7), view.padEnd(5), s.n + ' objects', 'taps ' + s.taps, 'drags ' + s.drags, 'stops ' + s.stops, 'mistakes ' + s.mistakes, 'hidden ' + s.hidden, 'moved ' + s.moved, 'an object ' + (sec / s.n).toFixed(2) + ' s' + (s.kept ? ' (with a tap to confirm the ' + s.kept + ' built parts that stood right: ' + ((sec + s.kept * T.tap) / s.n).toFixed(2) + ' s, taps ' + (s.taps + s.kept) + ')' : ''), 'loose objects off by ' + med(s.err) + ' mm (median)'].join('  '));
    if (s.wrong.length) console.log('     ' + s.wrong.slice(0, 14).join('; ')); if (s.fault.length) console.log('     faults: ' + s.fault.join('; '));
  }
  if (errs.length) console.log('page errors: ' + [...new Set(errs)].slice(0, 5).join(' | '));
  if (opt('json', '')) fs.writeFileSync(opt('json'), JSON.stringify(out, null, 1));
  await browser.close(); server.close();
}
if (require.main === module) main().catch((e) => { console.error(e); process.exit(1); });

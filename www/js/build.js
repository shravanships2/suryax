/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved.
   Developed by Shravan Chaudhary for ST Green Energy, Agra. Proprietary software:
   not for copying or redistribution without his written permission. */
/* The Build tab: the blocks of the site, the Add tray, and the card of the picked block with
   every size as a number to tap and type (mm, with the feet beside it). */
(function (root) {
  const RP = root.RP, A = RP.app, SC = RP.scene, PL = RP.plan, G = RP.geo, U = RP.units;
  const { h, icon, ic, sheet, toast, pick, pad, confirm } = RP.ui;
  const B = (RP.build = {});
  const K = PL.KINDS;
  const floorsWord = (n) => (n === 1 ? 'G' : 'G+' + (n - 1));

  /* ---------- the tray with nothing picked ---------- */
  B.tray = function (t) {
    const st = A.state, res = st.res, p = st.plan;
    if (!res) return;
    const W = res.W;
    const faces = p.site.faces;
    t.appendChild(h('div', { class: 'row' },
      h('button', { class: 'cd' + (faces == null ? ' unset' : p.site.facesHow === 'chip' ? ' ask' : ''), onclick: B.direction }, h('small', { text: 'House facing' }), h('b', { text: faces == null ? 'Not set' : Math.round(faces) + '° ' + RP.sun.compass(faces) })),
      h('button', { class: 'cd', onclick: () => RP.picture.menu() }, h('small', { text: 'Satellite image' }), h('b', { text: p.picture ? (p.picture.show === false ? 'Hidden' : 'On') : 'Add' })),
      h('button', { class: 'cd', onclick: () => RP.picture.startTrace() }, h('small', { text: 'Trace' }), h('b', { text: 'Buildings' })),
      h('button', { class: 'cd', onclick: () => B.floorHeight() }, h('small', { text: 'Floor height' }), h('b', { text: U.mm(A.floorH()) }))));
    const tile = (w) => h('button', { class: 'tile', onclick: () => A.select({ kind: 'block', id: w.id }) }, RP.thumbs.el(thumbKind(w), 36), h('span', { text: w.label }), h('small', { class: 'num', text: w.shape === 'zone' || w.shape === 'hole' ? U.mm(Math.round(Math.sqrt(w.area))) : U.mm(w.h) }));
    const ours = W.list.filter((w) => w.own), around = W.list.filter((w) => !w.own);
    // 6.3.2: existing panels are listed with what is around (a tap opens them in the Solar tab)
    const theirs = res.tables.filter((g) => !g.ours);
    t.appendChild(h('div', { class: 'tlbl', text: 'Building' }));
    t.appendChild(h('div', { class: 'row tiles' }, ours.map(tile)));
    t.appendChild(h('div', { class: 'tlbl', text: around.length || theirs.length ? 'Surroundings' : p.site.open ? 'Surroundings: no taller structures nearby' : 'Surroundings: none added' }));
    if (around.length || theirs.length) t.appendChild(h('div', { class: 'row tiles' }, around.map(tile), theirs.map(RP.solarui.theirTile)));
    // 6.15.1 (the seventh paper, P3 and P5): with nothing round the house, the two answers in one tap each
    else t.appendChild(h('div', { class: 'row acts2', data: { row: 'around' } },
      h('button', { class: 'chip', data: { act: 'neighbour' }, onclick: () => B.add('neighbour') }, ic('house', 16), 'Neighbouring building'),
      h('button', { class: 'chip' + (p.site.open ? ' on' : ''), data: { act: 'open' }, onclick: () => setOpen(!p.site.open) }, ic('check', 16), 'No taller structures nearby')));
    t.appendChild(h('p', { class: 'hint', html: '<b>Tap</b> an object to select it. <b>Press and hold</b> to move it. <b>Add</b> places a new object at the centre of the view.' }));
  };

  /* ---------- adding ---------- */
  // 6.18.2 (the eleventh paper, section 6): what stands on a roof in three groups, by what it is there for
  const GROUPS = [
    ['House', ['floor', 'part', 'wall', 'chajja', 'balcony', 'gate2', 'gate1']],
    ['Rooftop structures', ['mumty', 'room', 'liftroom', 'shed', 'duct', 'stub']],
    ['Rooftop services', ['tank', 'stand', 'mtank', 'heater', 'ac', 'cooler', 'dish', 'vent', 'mast', 'piperun', 'outlet']],
    ['Use of the roof', ['free', 'walk', 'pots', 'box']],
    ['Surroundings', ['neighbour', 'nmumty', 'tree', 'tower', 'pole', 'powerline', 'ohtank', 'hoarding']],
    ['Solar', ['table', 'theirs']],
  ];
  B.GROUPS = GROUPS;
  // the picture of a block's kind (RP.thumbs): a gate by its leaves
  const thumbKind = (w) => (w.kind === 'gate' ? (w.b.leaves === 1 ? 'gate1' : 'gate2') : w.kind);
  const LABEL = { nmumty: 'Neighbour with mumty', table: 'Proposed panels', theirs: 'Existing panels', gate2: 'Double gate', gate1: 'Single door gate' };
  for (const k of Object.keys(PL.PRESETS)) LABEL[k] = PL.PRESETS[k].label;
  B.addSheet = function () {
    sheet({ title: 'Add', sub: 'Placed at the centre of the view. Press and hold to move.', content: (api) => GROUPS.map(([name, kinds]) => [
      h('div', { class: 'lbl', text: name }),
      // 6.17.1: each kind by a picture of its own model (the ninth paper, 4), four in a row
      h('div', { class: 'adds' }, kinds.map((k) => h('button', { class: 'adt', data: { kind: k }, onclick: () => { api.close(); B.add(k, { run: true }); } }, RP.thumbs.el(k, 60), h('span', { text: LABEL[k] || K[k].label })))),
    ]) });
  };
  /* where to put a new block: on the top under the middle of the screen */
  function target(kind) {
    const s = SC.size(), W = A.state.res.W;
    const hit = SC.pick(s[0] / 2, s[1] / 2, { skip: (u) => u.kind === 'table' });
    let on = null, at = null;
    if (hit && hit.kind === 'block') {
      const w = W.by.get(hit.id);
      // standing on a surface that can hold things; a thing on the roof goes onto the roof under it
      let x = w;
      while (x && (x.round || x.shape === 'zone' || x.shape === 'hole' || x.shape === 'tree' || x.shape === 'tower' || (x.k.item && x.shape !== 'sheet'))) x = x.parent ? W.by.get(x.parent) : null;
      if (x) { on = x.id; at = hit.p.slice(0, 2); }
    }
    if (!at) { const g = SC.planeAt(s[0] / 2, s[1] / 2, 0); at = g || (W.house ? W.house.c : [0, 0]); }
    const k = K[kind] || K.room;
    // a thing around the house stands on the ground where the middle of the view meets it
    if (k.group === 'around' && kind !== 'neighbour') { const g = SC.planeAt(s[0] / 2, s[1] / 2, 0); if (g) at = g; }
    // 6.19.0: from a low view the middle of the view meets the ground hundreds of metres off: no farther out than 15 m
    // past the house, on the same side
    const H = W.house;
    if (H && RP.cam.state().pitch < 0.5) {
      const dx = at[0] - H.c[0], dy = at[1] - H.c[1], l = Math.hypot(dx, dy), max = Math.hypot(H.bb[2] - H.bb[0], H.bb[3] - H.bb[1]) / 2 + 15000;
      if (l > max) at = [H.c[0] + (dx / l) * max, H.c[1] + (dy / l) * max];
    }
    if (k.group === 'around' || kind === 'nmumty' || kind === 'house') on = null;
    else if (!on && W.house) { on = W.house.id; at = W.house.c.slice(); }
    return { on, at };
  }
  /* the default size, shrunk to fit what it stands on, turned square to it, kept inside */
  function fitIn(plan, b, P) {
    if (!P || !b.pts) return;
    const e = G.edge(P.inner, 0), a = Math.atan2(e.d[1], e.d[0]);
    const c = G.centroid(b.pts);
    const l = G.edge(b.pts, 0).len, w = G.edge(b.pts, 1).len;
    const bb = P.inner.map((v) => [(v[0] - c[0]) * e.d[0] + (v[1] - c[1]) * e.d[1], -(v[0] - c[0]) * e.d[1] + (v[1] - c[1]) * e.d[0]]);
    const box = G.bbox(bb);
    const k = Math.min(1, ((box[2] - box[0]) * 0.8) / l, ((box[3] - box[1]) * 0.8) / w);
    b.pts = G.round(G.rect(c[0], c[1], Math.round((l * k) / 10) * 10, Math.round((w * k) / 10) * 10, a));
    // in from the edges, toward the middle of the roof, until it is inside
    for (let i = 0; i < 20 && !G.inside(b.pts, P.inner, 5); i++) {
      const cc = G.centroid(b.pts), d = [(P.c[0] - cc[0]) * 0.15, (P.c[1] - cc[1]) * 0.15];
      b.pts = b.pts.map((v) => [Math.round(v[0] + d[0]), Math.round(v[1] + d[1])]);
    }
  }
  /* a building on the ground: where the screen looks, moved clear of the buildings already there */
  function clearSpot(W, b) {
    for (let i = 0; i < 12; i++) {
      const hitB = W.roots.find((r) => r.id !== b.id && r.shape === 'prism' && G.overlap(r.poly, b.pts || G.circle(b.cx, b.cy, b.d / 2, 12)));
      if (!hitB) return;
      const dx = hitB.bb[2] - Math.min(...(b.pts || [[b.cx - b.d / 2, 0]]).map((v) => v[0])) + 10;
      if (b.pts) b.pts = b.pts.map((v) => [v[0] + dx, v[1]]); else b.cx += dx;
    }
  }
  /* 6.3: a balcony or a chajja goes on the outside of a wall: of the building the view looks at (else the
     house), on its wall that faces the camera. A balcony's floor at the level of the top floor, with a
     railing on its three open sides; a chajja over a door of the ground floor. */
  function addOnWall(kind, leaves) {
    const W = A.state.res.W, s = SC.size(), k = K[kind];
    const hit = SC.pick(s[0] / 2, s[1] / 2, { skip: (u) => u.kind === 'table' });
    let host = hit && hit.kind === 'block' ? W.by.get(hit.id) : null;
    while (host && !(host.shape === 'prism' && host.k.room && host.b.pts)) host = host.parent ? W.by.get(host.parent) : null;
    if (!host) host = W.house;
    if (!host) { toast('Add the house first.'); return; }
    const cam = RP.cam.state(), cp = [cam.pos[0] * 1000, -cam.pos[2] * 1000];
    let best = null;
    host.poly.forEach((_, i) => {
      const e = G.edge(host.poly, i);
      if (e.len < 600) return;
      const m = [(e.a[0] + e.b[0]) / 2, (e.a[1] + e.b[1]) / 2], v = [cp[0] - m[0], cp[1] - m[1]], l = Math.hypot(v[0], v[1]) || 1;
      const score = (v[0] * e.n[0] + v[1] * e.n[1]) / l + Math.min(1, e.len / 4000) * 0.15;
      if (!best || score > best.score) best = { i, e, score };
    });
    if (!best) { toast('The walls are too short for a ' + RP.plan.low(k.label) + '.'); return; }
    const fh = A.fhOf(host.b);
    let id = null;
    A.change((p) => {
      const b = PL.makeBlock(p, kind, host.c, { on: host.id });
      b.att = 1;
      // 6.7: a gate: a double gate 3,000 wide, a single door gate 1,000 wide, on the ground
      const len = kind === 'gate' ? (leaves === 1 ? 1000 : 3000) : k.l;
      b.pts = PL.wallPts(host.poly, best.i, best.e.len / 2, Math.min(len, best.e.len - 100), k.w);
      if (kind === 'gate') { b.leaves = leaves === 1 ? 1 : 2; b.lift = 0; b.h = k.h; }
      else if (kind === 'balcony') {
        const floors = host.b.floors || Math.max(1, Math.round(host.h / fh));
        b.lift = Math.max(0, (floors >= 2 ? (floors - 1) * fh : host.h) - b.h);
        b.par = { h: k.rail, t: 115, hs: [0, null, null, null] };
      } else b.lift = k.lift || 2100;
      p.blocks.push(b);
      id = b.id;
    }, { keepPanels: true });
    if (id) { A.state.tab = 'build'; A.select({ kind: 'block', id }); RP.edit.buzz(10); }
  }
  /* 6.3: a thing set down around the house (a tree, a pole, a tower, a hoarding, an overhead tank) never
     stands inside a building (a pole added while the view looked at the roof stood inside the house, out
     of sight and out of reach): the free ground nearest to where the view looks, on the side of the
     camera, 800 clear of the buildings */
  function clearOf(W, b) {
    const poly0 = b.pts ? G.ccw(b.pts) : G.circle(b.cx, b.cy, (b.d || 1000) / 2, 12), c0 = G.centroid(poly0);
    const free = (dx, dy) => { const q = poly0.map((v) => [v[0] + dx, v[1] + dy]), big = G.inset(q, -800) || q; return !W.roots.some((x) => x.id !== b.id && x.shape === 'prism' && G.overlap(x.poly, big)); };
    if (free(0, 0)) return;
    const cam = RP.cam.state(), cp = [cam.pos[0] * 1000, -cam.pos[2] * 1000, cam.pos[1] * 1000];
    const list = [];
    for (let r = 1000; r <= 40000; r += 1000) for (let k = 0; k < 24; k++) {
      const a = (k / 24) * Math.PI * 2, dx = Math.cos(a) * r, dy = Math.sin(a) * r;
      if (free(dx, dy)) list.push({ dx, dy, score: r + 0.6 * Math.hypot(c0[0] + dx - cp[0], c0[1] + dy - cp[1]) });
    }
    if (!list.length) return;
    list.sort((p, q) => p.score - q.score);
    // in sight: nothing between the camera and it, and on the screen clear of its buttons
    const sz = SC.size();
    const seen = (o) => {
      const q = [c0[0] + o.dx, c0[1] + o.dy, 1500], sp = SC.toScreen(q[0], q[1], q[2]);
      if (!sp || sp[0] < 30 || sp[1] < 70 || sp[0] > sz[0] - 30 || sp[1] > sz[1] - 80) return false;
      const hit = SC.pick(sp[0], sp[1], { exact: true });
      if (!hit || hit.kind === 'ground') return true;
      return Math.hypot(hit.p[0] - cp[0], hit.p[1] - cp[1], hit.p[2] - cp[2]) >= Math.hypot(q[0] - cp[0], q[1] - cp[1], q[2] - cp[2]) - 800;
    };
    const best = list.slice(0, 60).find(seen) || list[0];
    if (b.pts) b.pts = b.pts.map((v) => [Math.round(v[0] + best.dx), Math.round(v[1] + best.dy)]); else { b.cx = Math.round(b.cx + best.dx); b.cy = Math.round(b.cy + best.dy); }
  }
  /* 6.5: a new block on free space: two solid things never share the same space. The nearest place clear
     of the others on the same surface (a roof inside its walls, or the ground), else where it was put
     (it is then red and named in the checks) */
  function freePlace(W, b, P, big) {
    const k = K[b.kind] || {};
    if (k.shape === 'zone' || k.shape === 'hole' || k.shape === 'sheet') return;
    const poly = PL.outline(b);
    const d = PL.freeSpot(W, poly, P ? P.id : null, [b.id], { room: !!k.room, step: big ? 500 : 200 });
    if (!d || (!d[0] && !d[1])) return;
    if (b.pts) b.pts = b.pts.map((v) => [Math.round(v[0] + d[0]), Math.round(v[1] + d[1])]);
    else { b.cx = Math.round(b.cx + d[0]); b.cy = Math.round(b.cy + d[1]); }
  }
  /* 6.15.1 (the seventh paper, P3): "Nothing taller around" is an answer, said once; a building added round the house
     makes it moot */
  function setOpen(on) { A.change((q) => { if (on) q.site.open = true; else delete q.site.open; }, { keepPanels: true }); }
  B.setOpen = setOpen;
  /* what stands round the house, asked in one sheet: from To measure, the Checklist and the shade pill */
  B.aroundAsk = function () {
    const p = A.state.plan;
    pick({ title: 'Surroundings', sub: 'Buildings, trees and towers near the house that are taller than its roof: the sources of shading on the panels.', options: [
      { label: 'Neighbouring building', sub: 'Adjoining a wall of the house, by its floors', icon: 'house', value: 'neighbour' },
      { label: 'Tree', icon: 'tree', value: 'tree' },
      { label: 'Mobile tower', icon: 'tower', value: 'tower' },
      { label: 'Other structure', sub: 'Pole, overhead tank, hoarding: from Add', icon: 'plus', value: 'add' },
      { label: 'No taller structures nearby', sub: 'No building, tree or tower near the house is taller than its roof', icon: 'check', value: 'open', on: !!p.site.open },
    ], onPick: (v) => { if (v === 'open') setOpen(!p.site.open); else if (v === 'add') B.addSheet(); else B.add(v); } });
  };
  /* 6.15.1 (the seventh paper, P5): a neighbour by the wall it stands against and its floors, then the gap: no slide
     round the house on a small screen. Apart: put where the view looks, as before. */
  function neighbourAsk() {
    const W = A.state.res.W, H = W.house;
    if (!H || !H.poly) return false;
    const poly = H.poly, c = G.centroid(poly);
    const outN = (e) => { const m = [(e.a[0] + e.b[0]) / 2, (e.a[1] + e.b[1]) / 2], k = (m[0] + e.n[0] * 10 - c[0]) ** 2 + (m[1] + e.n[1] * 10 - c[1]) ** 2 > (m[0] - c[0]) ** 2 + (m[1] - c[1]) ** 2 ? 1 : -1; return [e.n[0] * k, e.n[1] * k]; };
    const walls = poly.map((_, i) => { const e = G.edge(poly, i), n = outN(e); return { i, e, n, dir: RP.sun.compass(RP.plan.bearingOf(W, n)) }; });
    pick({ title: 'Neighbouring building', sub: 'Which wall of the house does it adjoin?', options: walls.map((x) => ({ label: 'Wall ' + (x.i + 1) + ' · ' + x.dir + (x.i === 0 ? ' (front)' : ''), sub: U.mm(Math.round(x.e.len)) + ' mm long', value: x.i }))
      .concat([{ label: 'Not adjoining', sub: 'Placed at the centre of the view; drag it into position', value: 'apart' }]), onPick: (v) => {
      if (v === 'apart') return addHere('neighbour');
      const x = walls[v];
      pick({ title: 'Building at wall ' + (x.i + 1), sub: 'Number of floors. A measured height is more accurate: enter it on its card.', options: [1, 2, 3, 4, 5, 6, 7].map((f) => ({ label: floorsWord(f), sub: f + (f === 1 ? ' floor' : ' floors') + ', ' + U.mm(f * A.floorH()) + ' mm', value: f })), onPick: (floors) => {
        pick({ title: 'Gap to wall ' + (x.i + 1), sub: 'From the wall of the house to the building.', options: [{ label: 'Adjoining', sub: 'No gap', value: 0 }, { label: '3 m', sub: 'Lane, approximate', value: 3000 }, { label: '6 m', sub: 'Road, approximate', value: 6000 }, { label: 'Enter the gap', sub: 'Measured with the tape or Google Maps', value: -1 }], onPick: (g) => {
          const put = (gap, measured) => neighbourAt(x, floors, gap, measured);
          if (g === -1) pad({ title: 'Gap to wall ' + (x.i + 1), sub: 'From the wall of the house to the building.', value: 0, min: 0, max: 100000, onDone: (v) => put(v, true) });
          else put(g, g === 0);
        } });
      } });
    } });
    return true;
  }
  /* a neighbour of these floors against wall x of the house, as long as the wall, 9,000 deep, gap mm from it */
  function neighbourAt(x, floors, gap, measured, quiet) {
    const e = x.e, n = x.n, deep = 9000, at = (s, d) => [Math.round(e.a[0] + e.d[0] * s + n[0] * d), Math.round(e.a[1] + e.d[1] * s + n[1] * d)];
    let id = null;
    A.change((p) => {
      const pts = G.ccw([at(0, gap), at(e.len, gap), at(e.len, gap + deep), at(0, gap + deep)]), cc = G.centroid(pts);
      const b = PL.makeBlock(p, 'neighbour', cc, { floors });
      b.pts = pts; b.floors = floors; b.how = 'floors';
      if (measured) b.m = Object.assign({}, b.m, { pos: 1 });
      p.blocks.push(b);
      id = b.id;
    }, { keepPanels: true });
    if (id && !quiet) { A.state.tab = 'build'; A.select({ kind: 'block', id }); RP.edit.buzz(10); }
  }
  /* 6.15.1 (the sixth paper, G5; the seventh, P9): Quick start, a new plan by questions in a low sheet, each answer
     drawn at once in the 3D view above it: the parapet, what stands on the roof, what stands at each wall, then the
     size. One question a step, one tap an answer; every answer can be changed later on its card. Nothing new in the
     plan's data: the answers are the blocks and the numbers the cards would make. */
  B.quickStart = function () {
    const st = A.state, ans = { step: 0, edge: undefined, on: {}, sides: {}, floorsAt: null, size: undefined };
    const chip = (label, on, fn, key) => h('button', { class: 'chip' + (on ? ' on' : ''), data: key ? { q: key } : {}, onclick: fn }, label);
    const wallsOf = () => {
      const W = st.res.W, H = W.house;
      if (!H) return [];
      const c = G.centroid(H.poly);
      return H.poly.map((_, i) => {
        const e = G.edge(H.poly, i), m = [(e.a[0] + e.b[0]) / 2, (e.a[1] + e.b[1]) / 2];
        const k = (m[0] + e.n[0] * 10 - c[0]) ** 2 + (m[1] + e.n[1] * 10 - c[1]) ** 2 > (m[0] - c[0]) ** 2 + (m[1] - c[1]) ** 2 ? 1 : -1, n = [e.n[0] * k, e.n[1] * k];
        return { i, e, n, dir: RP.sun.compass(PL.bearingOf(W, n)) };
      }).filter((x) => x.e.len >= 1000);
    };
    const walls = wallsOf();
    const last = 2 + walls.length;
    const setEdge = (v) => setBlock(st.res.W.house.id, (x) => { if (!v) { x.par = null; } else { x.par = Object.assign({ t: A.S.parapetT }, x.par || {}, { h: v }); delete x.par.hs; } x.m = Object.assign({}, x.m, { par: 1 }); });
    const kinds = ['mumty', 'tank', 'duct', 'ac', 'heater'];
    // tables on automatic that an answer put out of place are placed again at once (Add keeps them, red, for the person)
    const refit = () => { if (st.res && st.res.ours.some((g) => !g.fit.ok && !g.t.locked)) A.placePanels({ quiet: true, noUndo: true }); };
    const sheetApi = sheet({ title: 'Quick start', low: true, modal: true, sub: () => 'Step ' + (ans.step + 1) + ' of ' + (last + 1) + '. Each answer shows in the 3D view at once and can be changed later on its card.', content: (api) => {
      const go = (n) => { ans.step = Math.max(0, Math.min(last, n)); ans.floorsAt = null; api.refresh(); };
      const nav = (next, nextLabel) => h('div', { class: 'acts pad qs-nav', style: { marginTop: '10px' } },
        ans.step ? h('button', { class: 'bt', data: { act: 'qsback' }, text: 'Back', onclick: () => go(ans.step - 1) }) : null,
        next ? h('button', { class: 'bt f bl', data: { act: 'qsnext' }, text: nextLabel || 'Next', onclick: next }) : null);
      if (ans.step === 0) return [
        h('div', { class: 'lbl', text: 'Parapet height (mm)' }),
        h('div', { class: 'chips', data: { qs: 'edge' } }, [['None', 0], ['600', 600], ['900', 900], ['1,050', 1050]].map(([l, v]) => chip(l, ans.edge === v, () => { ans.edge = v; setEdge(v); refit(); go(1); }, 'edge' + v)),
          chip(ans.edge != null && ![0, 600, 900, 1050].includes(ans.edge) ? U.num(ans.edge) : 'Enter', ans.edge != null && ![0, 600, 900, 1050].includes(ans.edge), () => pad({ title: 'Parapet height', sub: 'Roof surface to the top of the parapet.', value: A.S.parapetH, min: 50, max: 3000, usual: [300, 1500], usualName: 'a parapet height', onDone: (v) => { ans.edge = v; setEdge(v); refit(); go(1); } }), 'edgeenter')),
        nav(() => go(1), ans.edge === undefined ? 'Skip' : 'Next'),
      ];
      if (ans.step === 1) return [
        h('div', { class: 'lbl', text: 'Rooftop objects (select all present)' }),
        h('div', { class: 'chips', data: { qs: 'on' } }, kinds.map((k) => chip(K[k].label, !!ans.on[k], () => {
          if (ans.on[k]) { const id = ans.on[k]; delete ans.on[k]; A.change((p) => { p.blocks = p.blocks.filter((b) => b.id !== id && b.on !== id); }, { keepPanels: true }); api.refresh(); return; }
          const before = new Set(st.plan.blocks.map((b) => b.id));
          addHere(k, Object.assign({ quiet: true }, spot(k)));
          const nb = st.plan.blocks.find((b) => !before.has(b.id) && b.kind === k);
          if (nb) ans.on[k] = nb.id;
          refit();
          api.refresh();
        }, k))),
        h('p', { class: 'hint', style: { margin: '8px 16px 0' }, text: 'Each object is placed with a standard size. Enter the measured sizes and position on its card.' }),
        nav(() => go(2)),
      ];
      if (ans.step < last) {
        const x = walls[ans.step - 2], a = ans.sides[x.i];
        const floors = ans.floorsAt === x.i;
        return [
          h('div', { class: 'lbl', text: 'Wall ' + (x.i + 1) + ' · ' + x.dir + (x.i === 0 ? ' (front)' : '') + ': adjoining site' }),
          h('div', { class: 'chips', data: { qs: 'side' + x.i } }, [['open', 'Open plot'], ['road', 'Road'], ['building', 'Building']].map(([v, l]) => chip(l, a && a.kind === v, () => {
            if (v === 'building') { ans.floorsAt = x.i; api.refresh(); return; }
            undo(x.i); ans.sides[x.i] = { kind: v };
            // 6.17.2: kept in the plan (site.sides); a road is drawn along its wall at once
            A.change((p) => { PL.setSide(p, x.i, v); }, { keepPanels: true });
            settle(); go(ans.step + 1);
          }, 'side' + v))),
          floors ? h('div', { class: 'lbl', text: 'Building height in floors (adjoining; enter a gap or a measured height on its card)' }) : null,
          floors ? h('div', { class: 'chips', data: { qs: 'floors' } }, [1, 2, 3, 4, 5, 6].map((f) => chip(floorsWord(f), a && a.floors === f, () => {
            undo(x.i);
            const before = new Set(st.plan.blocks.map((b) => b.id));
            // the wall as it stands now: a parapet answered in step 1 puts the outer face out by its thickness
            neighbourAt(wallsOf().find((y) => y.i === x.i) || x, f, 0, true, true);
            const nb = st.plan.blocks.find((b) => !before.has(b.id));
            ans.sides[x.i] = { kind: 'building', floors: f, id: nb && nb.id };
            A.change((p) => { PL.setSide(p, x.i, 'building'); }, { keepPanels: true });
            go(ans.step + 1);
          }, 'f' + f))) : null,
          a && a.kind === 'building' && !floors ? h('p', { class: 'hint', style: { margin: '8px 16px 0' }, text: 'Building, ' + floorsWord(a.floors) + ', adjoining the house.' }) : null,
          nav(() => go(ans.step + 1), a ? 'Next' : 'Skip'),
        ];
      }
      return [
        h('div', { class: 'lbl', text: 'System size' }),
        h('div', { class: 'chips', data: { qs: 'size' } }, chip('Maximum capacity', ans.size === null, () => size(null), 'max'), [2, 3, 4, 5, 6, 8, 10].map((kw) => chip(kw + ' kW', ans.size === kw, () => size(kw), 'kw' + kw))),
        ans.size !== undefined ? h('p', { class: 'hint', style: { margin: '8px 16px 0' }, data: { qs: 'placed' } }, st.busy ? RP.motion.mark('roof', 'Calculating layout', 18) : st.res ? st.res.count + ' panels, ' + RP.report.kwText(st.res.kwp) + ', placed for maximum solar access.' : '') : null,
        nav(() => api.close(), 'Done'),
      ];
      // the line under the sizes says what was placed once the placing has finished
      function size(kw) { ans.size = kw; A.change((q) => { q.solar.target = kw ? { kw } : null; delete q.solar.sets; }, { placeAgain: true }); api.refresh(); const wait = () => (st.busy ? setTimeout(wait, 200) : api.refresh()); setTimeout(wait, 200); }
    } });
    /* where a thing goes on a first plan (an assumption, open point 338): the mumty at the back corner of the roof on
       the left of the front, 1,500 in from both walls, so the middle of the roof stays free for the tables; the tank
       on the mumty when there is one; the rest where the view looks, in free space */
    function spot(k) {
      const W = st.res.W, H = W.house;
      if (!H) return {};
      if (k === 'mumty' && H.inner && H.inner.length >= 4) {
        const q = H.inner, c = q[3], a = q[2], b = q[0];
        const u = (p, r) => { const d = Math.hypot(p[0] - c[0], p[1] - c[1]) || 1; return [(p[0] - c[0]) / d * r, (p[1] - c[1]) / d * r]; };
        const x = u(a, 1500), y = u(b, 1500);
        return { on: H.id, at: [c[0] + x[0] + y[0], c[1] + x[1] + y[1]] };
      }
      if (k === 'tank' && ans.on.mumty) { const m = W.by.get(ans.on.mumty); if (m) return { on: m.id, at: m.c.slice() }; }
      return {};
    }
    // a building answered before, at a wall answered again: taken away
    function undo(i) { const a = ans.sides[i]; if (a && a.id) A.change((p) => { p.blocks = p.blocks.filter((b) => b.id !== a.id); }, { keepPanels: true }); delete ans.sides[i]; }
    // every wall answered and no building: nothing taller around
    function settle() { if (walls.every((x) => ans.sides[x.i]) && !walls.some((x) => ans.sides[x.i].kind === 'building') && !st.plan.site.open) setOpen(true); }
    return sheetApi;
  };
  B.add = function (kind, o) {
    if (kind === 'neighbour' && neighbourAsk()) return;
    return addHere(kind, o);
  };
  B.addHere = addHere;
  function addHere(kind, o) {
    if (kind === 'table') return RP.solarui.addTable();
    if (kind === 'theirs') return RP.solarui.addTable(true);
    if (kind === 'gate2' || kind === 'gate1') return addOnWall('gate', kind === 'gate1' ? 1 : 2);
    if (K[kind] && K[kind].wall) return addOnWall(kind);
    // 6.18.2: a preset is a kind with a name and a usual size of its own
    const pre = PL.PRESETS[kind];
    if (pre) return addHere(pre.kind, Object.assign({}, o, { preset: pre }));
    const W = A.state.res.W;
    // 6.15.1: Quick start says where (a mumty at a back corner of the roof, a tank on the mumty)
    const { on, at } = o && o.at ? { on: o.on || null, at: o.at } : target(kind === 'nmumty' ? 'neighbour' : kind);
    let id = null;
    A.change((p) => {
      const P = on ? W.by.get(on) : null;
      const a = P ? Math.atan2(G.edge(P.inner, 0).d[1], G.edge(P.inner, 0).d[0]) : 0;
      const real = kind === 'nmumty' ? 'neighbour' : kind;
      const ps = o && o.preset;
      const b = PL.makeBlock(p, real, at, Object.assign({ on, a }, ps ? { l: ps.l, w: ps.w, h: ps.h } : {}));
      if (ps) b.name = ps.label;
      if (kind === 'floor' && P && P.b.pts) { b.pts = G.round(P.inner.map((v) => v.slice())); }
      else if (P) fitIn(p, b, P);
      // 6.18.2: a power line along the road side of the house (its first wall with a road, else wall 1), 3 m out
      if (real === 'powerline') lineAlong(p, W, b);
      else if (!P && K[real] && K[real].group === 'around' && real !== 'neighbour') clearOf(W, b);
      else if (!P && b.pts) clearSpot(W, b);
      // 6.5: never in the space of another solid thing on the same surface: the free place nearest to it
      if (kind !== 'floor' && real !== 'powerline') freePlace(W, b, P, kind === 'nmumty');
      if (real === 'neighbour') { b.how = 'floors'; if (kind === 'nmumty') b.par = { h: A.S.parapetH, t: A.S.parapetT }; }
      p.blocks.push(b);
      if (kind === 'nmumty') {
        const c = G.centroid(b.pts), e = G.edge(b.pts, 0), f = G.edge(b.pts, 1);
        const m = PL.makeBlock(p, 'mumty', [c[0] - e.d[0] * e.len * 0.25 + f.d[0] * f.len * 0.25, c[1] - e.d[1] * e.len * 0.25 + f.d[1] * f.len * 0.25], { on: b.id });
        p.blocks.push(m);
        const tk = PL.makeBlock(p, 'tank', G.centroid(m.pts), { on: m.id });
        p.blocks.push(tk);
      }
      id = b.id;
    }, { keepPanels: true });
    if (id && !(o && o.quiet)) { A.state.tab = 'build'; A.select({ kind: 'block', id }); RP.edit.buzz(10); }
    // 6.15.1 (G4, P6): from the Add sheet, a thing on the roof asks its numbers one after the other
    if (id && o && o.run && RUN.has(kind)) setTimeout(() => measureRun(id), 260);
  }
  const RUN = new Set(['mumty', 'room', 'ac', 'heater', 'pots', 'box', 'wall', 'duct', 'cooler', 'stub', 'piperun']);
  /* 6.18.2: a new power line: beside the house along its road (the first wall with a road, else wall 1), its
     conductors 3 m from that wall, as long as the wall and 2 m past each end */
  function lineAlong(p, W, b) {
    const H = W.house;
    if (!H) return;
    let i = 0;
    for (let k = 0; k < H.poly.length; k++) { const sd = PL.sideOf(p, k); if (sd && sd.kind === 'road') { i = k; break; } }
    const e = G.edge(H.poly, i), k = K.powerline, L = Math.max(k.l, Math.round(e.len + 4000));
    const mid = [(e.a[0] + e.b[0]) / 2 + e.n[0] * (3000 + k.w / 2), (e.a[1] + e.b[1]) / 2 + e.n[1] * (3000 + k.w / 2)];
    b.pts = G.round(G.rect(mid[0], mid[1], L, k.w, Math.atan2(e.d[1], e.d[0])));
  }
  /* the numbers of a new thing one after the other (the sixth paper, G4): its length and width, its height, then its
     distance from the two walls its card names. Each pad says what comes next; Back ends the run. */
  function measureRun(id) {
    const w0 = A.block(id);
    if (!w0) return;
    // the names as To measure gives them: Length of the AC, From wall 2 to the AC
    const steps = [], names = [], of = ' of ' + PL.theName(w0.label);
    if (w0.b.pts && PL.isRect(w0.b.pts)) {
      steps.push((r) => typeSide(A.block(id), 0, null, r), (r) => typeSide(A.block(id), 1, null, r));
      names.push((w0.ins ? 'Inside length' : 'Length') + of, (w0.ins ? 'Inside width' : 'Width') + of);
    }
    if (w0.shape !== 'hole' && w0.shape !== 'zone') { steps.push((r) => typeHeight(A.block(id), r)); names.push('Height' + of); }
    // the wall each distance was named for at the start: the two walls a card names can change once the thing has moved
    const dist = (i) => (r) => { const w = A.block(id), d = w && wallDist(A.state.res.W, w, i); if (!d) return false; typeDist(w, d, r); };
    if (w0.parent) {
      const ds = PL.wallDists(A.state.res.W, w0);
      ds.slice(0, 2).forEach((d) => { steps.push(dist(d.i)); names.push((d.inside ? 'From wall ' : 'Gap to wall ') + (d.i + 1) + ' to ' + PL.theName(w0.label)); });
    }
    // 6.17.4: the same run as To measure, Start: its place ("2 of 5"), Skip, Next, Done
    runOf(steps.map((open, i) => ({ name: names[i], open: (run) => (A.block(id) ? open(run) : false) })));
  }
  B.measureRun = measureRun;
  /* the distance of a thing from wall i of the roof it stands on (or, for a building beside the house, of the house):
     the entry PL.wallDists gives for that wall, worked out for it when the wall is no longer one of the two it names */
  function wallDist(W, w, i) {
    const hit = PL.wallDists(W, w).find((q) => q.i === i);
    if (hit) return hit;
    const P = w.parent ? W.by.get(w.parent) : null, ref = P ? P.inner : W.house && W.house.id !== w.id ? W.house.poly : null;
    if (!ref || !ref[i] || !w.poly) return null;
    const e = G.edge(ref, i);
    let d = Infinity;
    for (const v of w.poly) { const s = (v[0] - e.a[0]) * e.n[0] + (v[1] - e.a[1]) * e.n[1]; d = Math.min(d, P ? -s : s); }
    return { i, d: Math.round(d), e, inside: !!P, full: true };
  }

  /* ---------- 6.17.4: the measurement run (the eighth paper, 5 D; board 6; finding F10) ----------
     A run is a list of numbers entered one after the other: each opens its pad with its place in the run ("3 of 23"),
     how the number stands now ("counted floors, ±500 mm"), Skip (the number stays as it is), Next (kept, the next
     opens) and Done (kept, the run ends). Closing a pad ends the run. steps: [{ name, how, open(run), sel }], where
     open(run) opens the pad (or the sheet) of the number and gives false when its object is gone; the run it gets is
     { at, of, how, next, then, skip, stop }. o.end({ entered, skipped }) is told when the run is over. */
  function runOf(steps, o) {
    o = o || {};
    const N = steps.length;
    let stopped = false, entered = 0, skipped = 0, endT = null;
    // whole: every number of the run was gone through (not ended on the way by Done or by closing a pad)
    let whole = false;
    const end = () => { clearTimeout(endT); endT = null; if (o.end) { const e = o.end; o.end = null; e({ entered, skipped, of: N, whole }); } };
    const go = (i) => {
      if (stopped) return;
      if (i >= N) { stopped = true; whole = true; return end(); }
      const s = steps[i];
      const run = { at: i + 1, of: N, name: s.name, how: s.how || '', next: steps[i + 1] ? steps[i + 1].name : null,
        then: () => { entered++; if (stopped) end(); else setTimeout(() => go(i + 1), 60); },
        skip: () => { skipped++; setTimeout(() => go(i + 1), 160); },
        // Done on the pad keeps the number first (then is called after it); a pad closed keeps nothing
        stop: () => { if (stopped) return; stopped = true; endT = setTimeout(end, 500); } };
      if (s.sel) s.sel();
      if (s.open(run) === false) { skipped++; go(i + 1); }
    };
    go(0);
  }
  B.runOf = runOf;
  const runWord = (run) => [run.of > 1 ? run.at + ' of ' + run.of : '', run.how || ''].filter(Boolean).join(' · ');
  /* To measure, Start: every pending number of the plan in the order of the list (the order of a survey, what can
     shade panels first), each row as the numbers it holds. Not in a run: the surroundings not entered yet (a question,
     no number) and a roof edge that differs wall by wall (its card). */
  function measureSteps(list) {
    const st = A.state, W = st.res.W, steps = [];
    const sel = (id) => () => { if (st.tab !== 'build') A.setTab('build'); const s = st.sel; if (!s || s.kind !== 'block' || s.id !== id) A.select({ kind: 'block', id }); };
    for (const x of list) {
      const how = x.how + (x.margin ? ', ±' + (x.what === 'facing' ? x.margin + '°' : U.mm(x.margin) + ' mm') : '');
      const w = x.id ? W.by.get(x.id) : null, id = x.id;
      const add = (name, open) => steps.push({ key: x.key, name, how, sel: id ? sel(id) : () => { if (st.tab !== 'build') A.setTab('build'); A.select(null); }, open: (run) => { const b = id ? A.block(id) : true; return b ? open(b, run) : false; } });
      if (x.what === 'facing') add('House facing', (b, run) => B.direction(run));
      else if (!w) continue;
      else if (x.what === 'walls') {
        const miss = w.b.pts.map((_, i) => i).filter((i) => !(w.b.m && w.b.m['e' + i]));
        if (PL.isRect(w.b.pts)) { for (const i of [0, 1]) if (miss.includes(i) || miss.includes(i + 2)) add((w.ins ? (i === 0 ? 'Inside length' : 'Inside width') : i === 0 ? 'Length' : 'Width') + ' of ' + PL.theName(w.label), (b, run) => typeSide(b, i, null, run)); }
        else for (const i of miss) add('Wall ' + (i + 1) + ' of ' + PL.theName(w.label), (b, run) => RP.edit.typeEdge(b, i, run));
      } else if (x.what === 'size') {
        const m = w.b.m || {};
        if (w.shape === 'round' || !w.b.pts) add((w.shape === 'tree' ? 'Crown width of ' : w.shape === 'tower' ? 'Base width of ' : 'Diameter of ') + PL.theName(w.label), (b, run) => typeDia(b, run));
        else for (const i of [0, 1]) if (!m['e' + i]) add((i === 0 ? 'Length' : 'Width') + ' of ' + PL.theName(w.label), (b, run) => typeSide(b, i, null, run));
      } else if (x.what === 'height') add('Height of ' + PL.theName(w.label), (b, run) => typeHeight(b, run));
      else if (x.what === 'parapet') { if (!(w.b.par && (w.b.par.hs || w.b.par.ks || (Array.isArray(w.b.par.secs) && w.b.par.secs.length)))) add('Parapet height of ' + PL.theName(w.label), (b, run) => typeParapet(b, run)); }
      else if (x.what === 'pos' && w.parent) {
        PL.wallDists(W, w).slice(0, 2).forEach((d0) => add('From wall ' + (d0.i + 1) + ' to ' + PL.theName(w.label), (b, run) => { const d = wallDist(A.state.res.W, b, d0.i); return d ? typeDist(b, d, run) : false; }));
      } else if (x.what === 'pos' && w.kind === 'neighbour') {
        add('Gap from ' + PL.theName(w.label) + ' to the house', (b, run) => { const d = PL.wallDists(A.state.res.W, b)[0]; return d ? typeDist(b, d, run) : false; });
      } else if (x.what === 'pos') {
        add('Distance of ' + PL.theName(w.label), (b, run) => distancePad(b, PL.fromHouse(A.state.res.W, b), run));
        add('Direction of ' + PL.theName(w.label), (b, run) => directionSheet(b, PL.fromHouse(A.state.res.W, b), run));
      }
    }
    return steps;
  }
  B.measureSteps = measureSteps;
  B.runMeasure = function (list) {
    const steps = measureSteps(list);
    if (!steps.length) { toast('No pending measurement is entered on a number pad.'); return; }
    runOf(steps, { end: (r) => {
      // gone through to its end: nothing stays selected and the view goes back to the whole roof (it stood close to
      // the last thing measured). Ended on the way: the thing in hand stays selected, its card open
      if (r.whole) { A.select(null); RP.views.go(); }
      // what is left stands on the Share tab's count; said here only when nothing is (a position counts as measured
      // with the first of its two distances, so entered and pending do not add up to the count at the start)
      const left = A.measureNow().reduce((n, x) => n + (x.n || 0), 0);
      toast(r.entered + (r.entered === 1 ? ' measurement' : ' measurements') + ' entered' + (r.skipped ? ', ' + r.skipped + ' skipped' : '') + '.' + (left || r.skipped ? '' : ' None pending.'));
    } });
  };
  /* the two ends of a number on the model, for the pad (o.dim): mm, [x, y, z]; frame: what the view shows with it */
  const camXY = () => { const c = RP.cam.state().pos; return [c[0] * 1000, -c[2] * 1000]; };
  const nearestTo = (pts, q) => pts.reduce((a, v) => (Math.hypot(v[0] - q[0], v[1] - q[1]) < Math.hypot(a[0] - q[0], a[1] - q[1]) ? v : a), pts[0]);
  const ringOf = (w) => (w.shape === 'round' || !w.poly || w.poly.length < 3 ? G.circle(w.c[0], w.c[1], Math.max(50, (w.b.d || 1000) / 2), 16) : w.poly);
  const frameOf = (w) => ringOf(w).flatMap((v) => [[v[0], v[1], w.base], [v[0], v[1], w.base + Math.min(w.h || 0, 12000)]]);
  function dimSide(w, i) { const q = G.ccw(w.b.pts), e = G.edge(q, i), z = w.z1 != null ? w.z1 : w.base + (w.h || 0); return { a: [e.a[0], e.a[1], z], b: [e.b[0], e.b[1], z], frame: frameOf(w) }; }
  function dimHeight(w) { const v = nearestTo(ringOf(w), camXY()), top = w.base + (w.h || 0); return { a: [v[0], v[1], w.base], b: [v[0], v[1], top], frame: frameOf(w) }; }
  function dimDia(w) { const u = RP.cam.state().yaw, r = (w.b.d || 1000) / 2, dx = Math.cos(u) * r, dy = Math.sin(u) * r, z = w.base + (w.h || 0); return { a: [w.c[0] - dx, w.c[1] - dy, z], b: [w.c[0] + dx, w.c[1] + dy, z], frame: frameOf(w) }; }
  function dimDist(w, d) {
    // from the wall to the nearest side: the corner of the thing nearest the wall, and its foot on the wall's line
    let best = null;
    for (const v of ringOf(w)) { const s = (v[0] - d.e.a[0]) * d.e.n[0] + (v[1] - d.e.a[1]) * d.e.n[1], k = d.inside ? -s : s; if (!best || k < best.k) best = { k, v, s }; }
    // on a roof: just over the roof. A building beside the house: at the top of the lower of the two, where the gap
    // is seen from above (at the ground it lies behind the walls)
    const H = A.state.res.W.house, top = w.base + (w.h || 0);
    const f = [best.v[0] - d.e.n[0] * best.s, best.v[1] - d.e.n[1] * best.s], z = w.parent || !H ? w.base + 60 : Math.min(H.top, top);
    return { a: [f[0], f[1], z], b: [best.v[0], best.v[1], z], wall: { a: [d.e.a[0], d.e.a[1], z], b: [d.e.b[0], d.e.b[1], z], n: d.i != null ? d.i + 1 : 0 }, frame: frameOf(w).concat([[d.e.a[0], d.e.a[1], z], [d.e.b[0], d.e.b[1], z]]) };
  }
  function dimGap(w) {
    // the shortest gap from the house to a thing around it: the nearest pair of points of the two outlines
    const H = A.state.res.W.house;
    if (!H) return null;
    const P = H.poly, Q = ringOf(w);
    let best = null;
    const foot = (p, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], l2 = dx * dx + dy * dy || 1, t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / l2)); return [a[0] + dx * t, a[1] + dy * t]; };
    const tryAll = (A1, B1, flip) => { for (const p of A1) for (let i = 0; i < B1.length; i++) { const q = foot(p, B1[i], B1[(i + 1) % B1.length]), dd = Math.hypot(p[0] - q[0], p[1] - q[1]); if (!best || dd < best.d) best = { d: dd, a: flip ? q : p, b: flip ? p : q }; } };
    tryAll(P, Q, false); tryAll(Q, P, true);
    const z = Math.min(H.z1 != null ? H.z1 : 3000, 3000);
    return { a: [best.a[0], best.a[1], z], b: [best.b[0], best.b[1], z], frame: frameOf(w).concat(P.map((v) => [v[0], v[1], z])) };
  }
  /* the width across a round thing (a tank, a tree's crown, a tower's base), in a run */
  function typeDia(w, run) {
    const tank = w.kind === 'tank' || w.kind === 'stand';
    pad({ run, dim: () => dimDia(A.block(w.id) || w), title: (w.shape === 'tree' ? 'Crown width, ' : w.shape === 'tower' ? 'Base width, ' : 'Diameter of the ') + RP.plan.low(w.label), sub: w.shape === 'tower' ? 'Leg to leg at the ground, or the width of the pole.' : tank ? 'Across, outside to outside, at its widest.' : 'Across, outside to outside.', value: w.b.d, min: tank ? 200 : 20, max: tank ? 6000 : 60000,
      check: w.parent ? fitCheck(w, w.b.d, (x, p, v) => { x.d = v; }, 2) : null,
      onDone: (v) => setBlock(w.id, (x) => { x.d = v; x.m = Object.assign({}, x.m, { d: 1 }); delete x.usual; }, run && run.then ? { after: run.then } : undefined) });
  }
  /* the parapet's one height, in a run (a roof edge that differs wall by wall is set on its card) */
  function typeParapet(w, run) {
    const all = (w.b.par && w.b.par.h) || A.S.parapetH;
    const dim = () => { const b = A.block(w.id) || w, q = b.poly, v = nearestTo(q, camXY()), z = b.z1 != null ? b.z1 : b.base + (b.h || 0); return { a: [v[0], v[1], z], b: [v[0], v[1], z + ((b.b.par && b.b.par.h) || all)], frame: frameOf(b) }; };
    pad({ run, dim, title: 'Parapet height of the ' + RP.plan.low(w.label), sub: 'Roof surface to the top of the parapet, all walls. A wall of another height: Roof edge on the card.', usual: [300, 1500], usualName: 'a parapet height', value: all, min: 50, max: 3000,
      presets: [600, 900, 1050].map((x) => ({ label: U.mm(x) + ' · ' + U.ft(x), value: x })),
      onDone: (x) => setBlock(w.id, (y) => { y.par = Object.assign({ h: A.S.parapetH, t: A.S.parapetT }, y.par || {}); y.par.h = x; y.m = Object.assign({}, y.m, { par: 1 }); }, run && run.then ? { after: run.then } : undefined) });
  }

  /* ---------- the card of the picked block ---------- */
  function cell(label, value, onclick, cls) {
    return h('button', { class: 'cd' + (cls ? ' ' + cls : ''), onclick }, h('small', { text: label }), typeof value === 'string' ? h('b', { text: value }) : value);
  }
  const lenCell = (label, mm, measured, onclick) => cell(label, A.len(mm), onclick, measured === false ? 'ask' : '');
  /* 6.14.1 (the rule of the fifth paper: what was typed stays where it was measured, the other part moves): the walls
     of a mumty or a room that were typed (b.m.walls) stay when its roof edge changes (a parapet added or made thicker,
     put on the chajja edge, the chajja's projection): the roof inside the parapet is worked out again. A change that
     types or moves the outline itself is left as it is. */
  const wallsNow = (p, id) => { const w = PL.world(p, A.S).by.get(id); return w ? PL.wallsOf(w).map((v) => v.slice()) : null; };
  function setBlock(id, fn, o) {
    A.change((p) => {
      const b = p.blocks.find((x) => x.id === id);
      if (!b) return;
      const keep = b.pts && b.m && b.m.walls && (b.kind === 'mumty' || b.kind === 'room') ? wallsNow(p, id) : null, pts0 = keep ? JSON.stringify(b.pts) : null;
      fn(b, p);
      if (!keep || !b.pts || !(b.m && b.m.walls) || JSON.stringify(b.pts) !== pts0) return;
      const now = wallsNow(p, id);
      if (!now || now.length !== keep.length || !now.some((v, i) => Math.hypot(v[0] - keep[i][0], v[1] - keep[i][1]) > 0.5)) return;
      // how far the walls stand outside the typed line on each wall now (inside it: below zero); the typed line that
      // puts the walls back where they were
      const q = G.ccw(b.pts), d = q.map((_, i) => { const e = G.edge(q, i); return (now[i][0] - e.a[0]) * e.n[0] + (now[i][1] - e.a[1]) * e.n[1]; });
      const r = G.insetEdges(keep, d);
      if (r && r.length === q.length) b.pts = G.round(r);
    }, o);
    // 6.15.1: the next number of a run, once the card shows this one
    if (o && o.after) setTimeout(o.after, 120);
  }
  /* 6.14.1 (Bharat, 15 Dec: "these things here on the roof when colliding with parapet should stay inside"): the check
     of a pad that changes where a thing stands or how large it is. change(b, plan, v) makes the change on a copy; the
     pad then says why a number cannot be kept and the most (or the least) that fits: "At most 975: wall 2". A thing
     that does not fit as it is (a plan made before) is not held back. */
  function fitCheck(w, cur, change, per) {
    const fit0 = !PL.misfit(A.state.res.W, w);
    const bad = (v) => { const q = PL.clone(A.state.plan), b = q.blocks.find((x) => x.id === w.id); change(b, q, v); const W2 = PL.world(q, A.S); return PL.misfit(W2, W2.by.get(w.id)); };
    return (v) => {
      if (!fit0 || v == null || !isFinite(v) || v === cur) return '';
      const r = PL.settle(cur, v, bad, 14, per);
      return r.why ? (v > cur ? 'At most ' : 'At least ') + U.mm(r.x) + ': ' + PL.misfitText(r.why, { short: true }) : '';
    };
  }
  B.fitCheck = fitCheck;
  /* 6.14.1: a change that is chosen, not typed (a tank's litres): tried on a copy; where the changed thing would stand
     past a wall or in another's place it is tried moved by up to 600 to a free place. { ok, d: [dx, dy] } or
     { ok: false, why }. A thing that does not fit as it is (a plan made before) is not held back. */
  function tryFit(w, change) {
    const ids = [w.id].concat(PL.descendants(A.state.plan, w.id));
    if (PL.misfit(A.state.res.W, w)) return { ok: true, d: [0, 0] };
    const q = PL.clone(A.state.plan);
    change(q.blocks.find((x) => x.id === w.id), q);
    const W2 = PL.world(q, A.S), w2 = W2.by.get(w.id), bad = PL.misfit(W2, w2);
    if (!bad) return { ok: true, d: [0, 0] };
    const d = bad.kid ? null : PL.freeSpot(W2, PL.wallsOf(w2).map((v) => v.slice()), w2.parent, ids, { room: !!w.k.room, wallsOnly: PL.soft(w), step: 50 });
    return d && Math.hypot(d[0], d[1]) <= 600 ? { ok: true, d } : { ok: false, why: PL.misfitText(bad, { short: true }) };
  }
  /* a tank's litres give it a typical size. 6.14.1: a larger tank that would stand past a wall or in another's place
     is moved in by up to 600, else it is not taken and the reason is said */
  function setLitres(w, v) {
    const r = w.parent ? tryFit(w, (x) => { x.d = PL.LITRES[v][0]; }) : { ok: true, d: [0, 0] };
    if (!r.ok) { say(w, 'A tank of ' + v + ' litres does not fit here: ' + r.why + '. Move the tank first.'); return; }
    setBlock(w.id, (x, p) => { x.litres = v; x.d = PL.LITRES[v][0]; x.h = PL.LITRES[v][1]; if (x.m) { delete x.m.d; delete x.m.h; } if (r.d[0] || r.d[1]) PL.moveBy(p, [x.id].concat(PL.descendants(p, x.id)), r.d[0], r.d[1]); });
  }
  /* a thing that stands past a wall or in another's place (a plan made before) is put on the free place nearest to it */
  function moveInside(w) {
    const W = A.state.res.W, ids = [w.id].concat(PL.descendants(A.state.plan, w.id));
    const d = PL.freeSpot(W, PL.wallsOf(w).map((v) => v.slice()), w.parent, ids, { room: !!w.k.room, wallsOnly: PL.soft(w), step: 50 });
    if (!d) { say(w, w.label + ' does not fit in the free area here. Reduce its size first.'); return; }
    A.change((p) => PL.moveBy(p, ids, d[0], d[1]));
  }

  B.card = function (t, w) {
    const st = A.state, b = w.b, k = w.k, W = st.res.W;
    if (st.mode === 'draw') { if (RP.draw.on()) { RP.draw.tray(t); return; } st.mode = null; }
    const host = b.att && w.parent ? W.by.get(w.parent) : null, wo = host && b.pts ? PL.wallOf(host.poly, b.pts) : null;
    // 6.14.2 (fifth paper, 3.7): the head says the name, what it stands on and its size in one line
    const head = h('div', { class: 'selhead' },
      RP.thumbs.el(thumbKind(w), 38),
      h('div', { class: 'm' }, h('b', { text: w.label }), h('span', { text: (wo ? 'Wall ' + (wo.i + 1) + ' of ' + PL.theName(host.label) : w.onPar != null ? 'Parapet of wall ' + (w.onPar + 1) + ' of ' + PL.theName(w.where) : 'on ' + w.where + (w.own || w.kind === 'powerline' ? '' : ' · neighbour')) + sizeLine(w, wo) })),
      h('button', { class: 'cb gray', 'aria-label': 'Done', html: icon('x', 18, 2.4), onclick: () => A.select(null) }));
    t.appendChild(head);
    // 6.14.2: a refusal (Copy, Turn) is said in the card, until the plan changes
    if (st.note && st.note.id === w.id && st.note.ver === st.plan.updated) t.appendChild(h('div', { class: 'nt red', data: { note: st.note.kind || 1 } }, h('span', { text: st.note.text })));
    // 6.14.1: a thing whose place is wrong says so in its card, in red, with the way out
    const bad = !wo ? PL.misfit(W, w) : null;
    if (bad && (bad.wall || bad.block)) {
      const sp = head.querySelector('.m span');
      sp.classList.add('red');
      sp.textContent = bad.wall ? (bad.i != null ? U.mm(bad.by) + (bad.below ? ' mm onto the chajja of wall ' + (bad.i + 1) + ' of ' + PL.theName(bad.wall.label) + ', beyond the wall below' : ' mm beyond wall ' + (bad.i + 1) + ' of ' + PL.theName(bad.wall.label)) : 'Beyond the edge of ' + PL.theName(bad.wall.label)) : 'Overlaps ' + PL.theName(bad.block.label);
      t.appendChild(h('div', { class: 'acts pad', data: { fix: 'inside' } }, h('button', { class: 'bt f bl', onclick: () => moveInside(w) }, 'Move inside')));
    }
    if (st.mode === 'shape') { shapeTray(t, w); return; }
    if (wo && w.kind === 'gate') { gateCard(t, w, host, wo); return; }
    if (wo && MOUNT[w.kind]) { faceCard(t, w, host, wo); return; }
    if (wo) { wallCard(t, w, host, wo); return; }
    // 6.11: the tank (its pipe, its clearances), a shed, the duct, a building: each in its own sections
    if (st.mode === 'pipe') { pipeTray(t, w); return; }
    if (w.kind === 'tank' || w.kind === 'stand') { tankCard(t, w); return; }
    if (w.shape === 'sheet') { shedCard(t, w); return; }
    if (w.shape === 'hole') { ductCard(t, w); return; }
    if (w.shape === 'prism' && k.room && b.pts) { buildingCard(t, w); return; }
    const rect = b.pts && PL.isRect(b.pts);
    if (w.kind === 'hoarding' && rect) { hoardingCard(t, w); return; }
    // every other thing: an AC, a heater, pots, a wall, a box, a place kept free, a dish, a tree, a tower, a pole
    const m = b.m || {}, size = [];
    if (b.pts) {
      const pts = G.ccw(b.pts);
      if (rect) size.push(lenCell('Length', G.edge(pts, 0).len, !!m.e0, () => typeSide(w, 0)), lenCell('Width', G.edge(pts, 1).len, !!m.e1, () => typeSide(w, 1)));
      else size.push(cell('Shape', pts.length + ' walls', () => A.setMode('shape')), cell('Area', h('b', { class: 'num', text: (w.area / 1e6).toFixed(1) + ' m²' }), () => A.setMode('shape')));
    } else size.push(lenCell(w.shape === 'tree' ? 'Crown' : w.shape === 'tower' ? 'Base' : 'Diameter', b.d, !!m.d, () => pad({ title: (w.shape === 'tree' ? 'Crown width, ' : w.shape === 'tower' ? 'Base width, ' : 'Diameter of the ') + RP.plan.low(w.label), sub: w.shape === 'tower' ? 'Leg to leg at the ground, or the width of the pole.' : 'Across, outside to outside.', value: b.d, min: 20, max: 60000,
      // 6.14.1: a diameter that would put it past a wall or into another thing is refused (it grows on both sides)
      check: w.parent ? fitCheck(w, b.d, (x, p, v) => { x.d = v; }, 2) : null, onDone: (v) => setBlock(b.id, (x) => { x.d = v; x.m = Object.assign({}, x.m, { d: 1 }); }) })));
    if (w.shape !== 'zone' && w.shape !== 'hole' && w.kind !== 'powerline') size.push(heightCell(w));
    const own = [];
    // 6.18.2: Mounting (an AC unit, a cooler, a dish, a mast); a power line by its voltage; an outlet's surround
    const mr = mountRow(w);
    if (mr) own.push(['Mounting', 'mount', [mr]]);
    if (w.kind === 'powerline') own.push(['Line', 'line', lineCells(w)]);
    if (w.k.keep) own.push(['Clearance', 'keep', [h('div', { class: 'cd wide', data: { row: 'keep' } }, rowHead('Civil block clearance', U.mm(w.k.keep) + ' mm'), h('p', { class: 'hint', text: 'Measured from the rim of the outlet. A table with a civil block inside it does not fit.' }))]]);
    if (w.shape === 'tree') {
      const T0 = PL.TREES, form = T0[b.form] ? b.form : 'round', leaves = PL.LEAVES[b.leaves] ? b.leaves : 'dense';
      own.push(['Tree', 'tree', [
        lenCell('Trunk', b.trunk == null ? 2500 : b.trunk, true, () => pad({ title: 'Clear trunk height', sub: 'Ground to the lowest foliage. 0 when the foliage begins at the ground.', value: b.trunk == null ? 2500 : b.trunk, min: 0, max: 30000, onDone: (v) => setBlock(b.id, (x) => { x.trunk = v; }) })),
        cell('Shape', T0[form].short, () => pick({ title: 'Tree shape', sub: 'The shape determines the shadow. Height, crown width and trunk height can be entered afterwards.', options: Object.keys(T0).map((kk) => ({ label: T0[kk].label, value: kk, on: kk === form })), onPick: (v) => setBlock(b.id, (x) => { x.form = v; const hh = x.h || 7000; x.trunk = Math.round((hh * T0[v].trunk) / 50) * 50; if (!(x.m && x.m.d)) x.d = Math.round((hh * T0[v].d) / 100) * 100; }) })),
        cell('Leaves', leaves === 'dense' ? 'Dense' : 'Thin', () => pick({ title: 'Leaves', sub: 'A dense crown blocks about 85% of direct sunlight; a thin or bare crown about 45%.', options: Object.keys(PL.LEAVES).map((kk) => ({ label: PL.LEAVES[kk].label, value: kk, on: kk === leaves })), onPick: (v) => setBlock(b.id, (x) => { x.leaves = v; }) }))]]);
    }
    if (w.shape === 'tower') {
      const form = PL.TOWERS[b.form] ? b.form : 'lattice', tw = PL.towerOf(b, w.h);
      own.push(['Tower', 'tower', [
        cell('Type', form === 'lattice' ? 'Lattice' : 'Single pole', () => pick({ title: 'Tower type', sub: 'A lattice tower casts a light, net-like shadow, counted as 25% shade. A single pole casts a full, narrow shadow.', options: Object.keys(PL.TOWERS).map((kk) => ({ label: PL.TOWERS[kk].label, value: kk, on: kk === form })), onPick: (v) => setBlock(b.id, (x) => { x.form = v; if (v === 'mono') { x.d = Math.min(x.d || 3000, 900); x.top = Math.round(x.d * 0.5); } else { x.d = Math.max(x.d || 0, 2000); x.top = 900; } }) })),
        lenCell('Top', tw.top, true, () => pad({ title: 'Width at the top', value: tw.top, min: 100, max: 10000, onDone: (v) => setBlock(b.id, (x) => { x.top = v; }) }))]]);
    }
    if ((k.lift || b.lift) && w.kind !== 'powerline') own.push([w.kind === 'ohtank' ? 'Stand' : mr ? 'Height' : 'Mounting', 'lift', [lenCell(w.kind === 'ohtank' ? 'Stand height' : 'Height above base', b.lift || 0, true, () => pad({ title: 'Height above base', sub: 'For example a chajja above a door, or a tank on a stand.', value: b.lift || 0, min: 0, max: 30000, onDone: (v) => setBlock(b.id, (x) => { x.lift = v; }) }))]]);
    if (w.shape === 'prism' && w.kind === 'wall') own.push(['Wall', 'wall', [cell('Parapet', w.par ? (w.par.same ? A.len(w.par.h) : 'Per wall') : 'Off', () => parapet(w))]]);
    // 6.15.1 (the seventh paper, P8): an AC's outdoor unit or a solar water heater by a usual size, one tap for three numbers
    if (USUAL[w.kind] && rect) own.push(['Standard size', 'usual', [h('div', { class: 'cd wide', data: { row: 'usual' } }, rowHead('Standard size', b.usual ? 'selected' : 'or enter the measured sizes above'),
      choose(USUAL[w.kind].map((u) => [u.label, U.mm(u.l) + ' × ' + U.mm(u.w) + ' × ' + U.mm(u.h), b.usual === u.key, () => setUsual(w, u), u.key])))]]);
    frame(t, w, { size: [tri('size', size)], pos: w.onPar != null ? [parCell(w)] : posCells(w), own, more: [b.pts && !rect ? outlineRow(w) : null, b.pts && rect ? outlineRow(w) : null], turn: !!b.pts && w.onPar == null });
  };
  /* ---------- 6.18.2: Mounting (the eleventh paper, section 6) ----------
     An AC unit, a desert cooler, a dish and an antenna mast stand on the roof, on the parapet (b.mount 'par': the world
     sets them on the parapet of the wall nearest to them) or, the first two, on the outside face of a wall on brackets
     (b.att, as a chajja hangs). */
  const MOUNT = { ac: ['roof', 'par', 'wall'], cooler: ['roof', 'par', 'wall'], dish: ['roof', 'par'], mast: ['roof', 'par'] };
  const MOUNT_WORD = { roof: 'On the roof', par: 'On the parapet', wall: 'On a wall face' };
  B.MOUNT = MOUNT;
  const mountOf = (w) => (w.b.att ? 'wall' : w.onPar != null ? 'par' : 'roof');
  /* the roof a thing is mounted on: what it stands on, when that is a building with walls */
  const mountHost = (w) => { const P = w.parent ? A.state.res.W.by.get(w.parent) : null; return P && P.shape === 'prism' && !P.round && !P.k.item ? P : null; };
  function mountRow(w) {
    const how = MOUNT[w.kind], P = how ? mountHost(w) : null;
    if (!P) return null;
    const cur = mountOf(w), sp = P.par ? PL.parSpot(P, w.c) : null, opts = [];
    opts.push([MOUNT_WORD.roof, 'On the slab', cur === 'roof', () => mountTo(w, 'roof'), 'roof']);
    const wall = sp ? sp.i : PL.onWall(P.poly, w.c).i;
    if (how.includes('par') && sp && sp.h > 0) opts.push([MOUNT_WORD.par, 'Wall ' + (wall + 1) + ' · ' + U.mm(sp.h) + ' mm', cur === 'par', () => mountTo(w, 'par'), 'par']);
    // a wall face is offered where no other building stands against that wall there
    if (how.includes('wall') && w.b.pts && (cur === 'wall' || !faceBlocked(w, P, wall))) opts.push([MOUNT_WORD.wall, 'Wall ' + (wall + 1) + ' · outside face', cur === 'wall', () => mountTo(w, 'wall'), 'wall']);
    return h('div', { class: 'cd wide', data: { row: 'mount', mount: cur } }, rowHead('Mounting', MOUNT_WORD[cur]), choose(opts));
  }
  function faceBlocked(w, P, i) {
    const W = A.state.res.W, e = G.edge(P.poly, i), q0 = G.ccw(w.b.pts), L = Math.min(Math.max(G.edge(q0, 0).len, G.edge(q0, 1).len), e.len), D = Math.min(G.edge(q0, 0).len, G.edge(q0, 1).len);
    const s = Math.max(L / 2, Math.min(e.len - L / 2, PL.onWall(P.poly, w.c).s)), q = G.ccw(PL.wallPts(P.poly, i, s, L, D)), small = G.inset(q, 20) || q;
    return W.roots.some((x) => x.id !== P.root && x.shape === 'prism' && !x.k.item && x.kind !== 'powerline' && G.overlap(x.poly, small));
  }
  B.mountTo = mountTo;
  function mountTo(w, how) {
    const P = mountHost(w);
    if (!P || mountOf(w) === how) return;
    const W = A.state.res.W, sp = PL.parSpot(P, w.c), e = G.edge(P.poly, sp.i), ang = Math.atan2(e.d[1], e.d[0]);
    setBlock(w.id, (x) => {
      // its length along the wall and its depth across it (a thing on a wall face is kept so: its first side lies on the wall)
      let L = 0, D = 0;
      if (x.pts) { const q = G.ccw(x.pts), a = G.edge(q, 0).len, c = G.edge(q, 1).len; if (x.att) { L = a; D = c; } else { L = Math.max(a, c); D = Math.min(a, c); } }
      const half = x.pts ? L / 2 : (x.d || 0) / 2, s = Math.max(Math.min(half, e.len / 2), Math.min(e.len - Math.min(half, e.len / 2), sp.s));
      const on = (off) => [e.a[0] + e.d[0] * s - e.n[0] * off, e.a[1] + e.d[1] * s - e.n[1] * off];
      const put = (c) => { if (x.pts) x.pts = G.round(G.rect(c[0], c[1], L, D, ang)); else { x.cx = Math.round(c[0]); x.cy = Math.round(c[1]); } };
      delete x.att; delete x.mount;
      if (how === 'par') { x.mount = 'par'; x.lift = 0; put(on(sp.t / 2)); }
      else if (how === 'wall') {
        x.att = 1;
        x.pts = PL.wallPts(P.poly, sp.i, s, Math.min(L, e.len), D);
        // 300 mm below the top of the wall, until its height is entered
        x.lift = Math.max(0, Math.round(P.top - P.base - (x.h || 0) - 300));
      } else {
        x.lift = 0;
        put(on(sp.t + (x.pts ? D / 2 : half) + 300));
        freePlace(W, x, P);
      }
      x.m = Object.assign({}, x.m, { pos: 0 });
    });
  }
  /* a thing on the parapet: how far it is from the nearer corner of its wall */
  function parCell(w) {
    const P = mountHost(w), e = G.edge(P.poly, w.onPar);
    let half = (w.b.d || 0) / 2;
    if (w.b.pts) { let a = Infinity, b = -Infinity; for (const q of w.poly) { const sv = (q[0] - e.a[0]) * e.d[0] + (q[1] - e.a[1]) * e.d[1]; a = Math.min(a, sv); b = Math.max(b, sv); } half = (b - a) / 2; }
    const s = w.parS, a0 = s - half, z0 = e.len - s - half, fromStart = a0 <= z0, t = P.par.edges[w.onPar].t;
    return lenCell('From the corner', Math.max(0, Math.round(Math.min(a0, z0))), !!(w.b.m && w.b.m.pos), () => pad({ title: 'From the corner, ' + RP.plan.low(w.label), sub: 'From the nearer corner of wall ' + (w.onPar + 1) + ' to the ' + RP.plan.low(w.label) + '.', value: Math.max(0, Math.round(Math.min(a0, z0))), min: 0, max: Math.max(0, Math.round(e.len - 2 * half)),
      onDone: (v) => setBlock(w.id, (x) => {
        const s2 = fromStart ? v + half : e.len - v - half, c = [e.a[0] + e.d[0] * s2 - e.n[0] * (t / 2), e.a[1] + e.d[1] * s2 - e.n[1] * (t / 2)];
        if (x.pts) { const c0 = G.centroid(x.pts), dx = c[0] - c0[0], dy = c[1] - c0[1]; x.pts = x.pts.map((q) => [Math.round(q[0] + dx), Math.round(q[1] + dy)]); } else { x.cx = Math.round(c[0]); x.cy = Math.round(c[1]); }
        x.m = Object.assign({}, x.m, { pos: 1 });
      }) }));
  }
  /* an AC unit or a cooler on the outside face of a wall: its size, where it is along the wall, how high its underside is */
  function faceCard(t, w, host, wo) {
    const b = w.b, m = b.m || {};
    const gap = Math.max(0, Math.round(Math.min(wo.s - wo.L / 2, wo.e.len - wo.s - wo.L / 2)));
    const size = [lenCell('Length', wo.L, !!m.e0, () => typeSide(w, 0)), lenCell('Depth', wo.P, !!m.e1, () => typeSide(w, 1)), heightCell(w)];
    const pos = [lenCell('From the corner', gap, !!m.pos, () => alongPad(w, host, wo)),
      lenCell('Height above ground', b.lift || 0, !!m.lift, () => pad({ title: 'Height above ground, ' + RP.plan.low(w.label), sub: 'From the ground to its underside.', value: b.lift || 0, min: 0, max: Math.max(0, Math.round(host.top - host.base)), onDone: (v) => setBlock(w.id, (x) => { x.lift = v; x.m = Object.assign({}, x.m, { lift: 1 }); }) }))];
    frame(t, w, { size: [tri('size', size)], pos, own: [['Mounting', 'mount', [mountRow(w)]]], turn: false });
  }
  /* a power line: its voltage, the height of its lowest conductor (for the drawing), and the clearance the regulations
     ask of a structure beside it */
  function lineCells(w) {
    const b = w.b, L = PL.lineOf(b);
    return [
      cell('Voltage', L.label, () => pick({ title: 'Line voltage', sub: 'As marked on the pole or stated by the distribution company.', options: PL.LINE_KEYS.map((kk) => ({ label: PL.LINES[kk].label, sub: 'Horizontal clearance ' + U.mm(PL.LINES[kk].h) + ' mm', value: kk, on: kk === L.key })), onPick: (v) => setBlock(b.id, (x) => { if (v === 'lt') delete x.kv; else x.kv = Number(v); }) })),
      lenCell('Conductor height', b.lift || 0, !!(b.m && b.m.lift), () => pad({ title: 'Height of the lowest conductor', sub: 'Above the ground, at the lowest point of the span beside the house.', value: b.lift || 0, min: 2000, max: 40000, onDone: (v) => setBlock(b.id, (x) => { x.lift = v; x.m = Object.assign({}, x.m, { lift: 1 }); }) })),
      h('div', { class: 'cd wide', data: { row: 'clearance' } }, rowHead('Statutory clearance', U.mm(L.h) + ' mm horizontal'),
        h('p', { class: 'hint', text: 'CEA (Measures relating to Safety and Electric Supply) Regulations, 2023, regulation ' + L.reg + ': no structure under an overhead line; ' + U.mm(L.h) + ' mm horizontal clearance from the nearest conductor at maximum wind deflection. Measured here from the conductors as drawn. A table under the line or inside the clearance does not fit.' })),
    ];
  }
  /* 6.15.1: usual sizes, length (along the wall it faces) x width x height, mm. The outdoor units from the makers'
     sheets read on 17 Dec 2026 (Panasonic CU-WU18YKYXF, 1.5 ton: 780 x 288 x 542; Haier Kinouchi 1.6 ton: 860 x 350 x 550;
     a 2 ton class unit 845 x 320 x 700); the solar water heaters (evacuated tubes, tank on top) from V-Guard's 200 LPD
     sheet (16 tubes, 2.4 x 1.9 m to install) and scaled by their tubes for 100 and 300 LPD: open point 337 */
  const USUAL = {
    ac: [{ key: 'ac15', label: '1.5 ton', l: 780, w: 290, h: 545 }, { key: 'ac16', label: '1.5 ton, large', l: 860, w: 350, h: 550 }, { key: 'ac2', label: '2 ton', l: 845, w: 320, h: 700 }],
    heater: [{ key: 'swh100', label: '100 LPD', l: 1400, w: 1900, h: 1400 }, { key: 'swh200', label: '200 LPD', l: 2400, w: 1900, h: 1400 }, { key: 'swh300', label: '300 LPD', l: 3200, w: 1900, h: 1400 }],
  };
  B.USUAL = USUAL;
  /* the size of a usual model, about the middle of the thing, its turn kept; the three numbers count as known */
  function setUsual(w, u) {
    setBlock(w.id, (x) => {
      const c = G.centroid(x.pts), e = G.edge(G.ccw(x.pts), 0), a = Math.atan2(e.d[1], e.d[0]);
      x.pts = G.round(G.rect(c[0], c[1], u.l, u.w, a)); x.h = u.h; x.usual = u.key;
      x.m = Object.assign({}, x.m, { e0: 'usual', e1: 'usual', h: 'usual' });
    });
  }
  /* ---------- 6.14.2 (fifth paper, 3.7; P7 of the seventh paper, 16 Dec): one order on every card. The head; Size, in
     three cells; Position, from two walls and turned; what only this kind has, under its own heading; More; Turn, Copy,
     Delete in their place. The 3D view keeps its size ---------- */
  function sizeLine(w, wo) {
    if (wo) return ' · ' + U.mm(Math.round(wo.L)) + ' × ' + U.mm(Math.round(wo.P));
    if (w.round || !w.b.pts) return w.b.d ? ' · ⌀ ' + U.mm(Math.round(w.b.d)) : '';
    if (!PL.isRect(w.b.pts)) return ' · ' + w.poly.length + ' walls';
    const q = w.ins ? w.inner : G.ccw(w.b.pts);
    return ' · ' + U.mm(Math.round(G.edge(q, 0).len)) + ' × ' + U.mm(Math.round(G.edge(q, 1).len)) + (w.ins ? ' inside' : '');
  }
  const tri = (key, cells, label) => { const l = cells.filter(Boolean); return l.length ? h('div', { class: 'tri' + (l.length === 3 ? '' : ' n' + l.length), data: { row: key } }, label ? h('small', { class: 'trl', text: label }) : null, l) : null; };
  /* how far a thing is turned from the walls of what it stands on: 0 when square to them */
  function turnedOf(w) {
    if (!w.b.pts || w.round) return null;
    const P = w.parent ? A.block(w.parent) : null;
    const base = G.angDeg(G.edge(w.poly, 0).d), wall = P ? G.angDeg(G.edge(P.inner || P.poly, 0).d) : 0;
    let d = G.norm180(base - wall);
    while (d > 45) d -= 90;
    while (d < -45) d += 90;
    return Math.round(d);
  }
  B.turnedOf = turnedOf;
  const turnedCell = (w) => { const d = turnedOf(w); return d == null ? null : cell('Rotation', Math.abs(d) < 1 ? 'Square' : (d > 0 ? '+' : '\u2212') + Math.abs(d) + '°', () => turnPad(w)); };
  /* Position: from the two walls of what it stands on, and turned; a thing round our house by its distance and direction */
  function posCells(w) {
    const cells = [];
    whereCells(w, cells);
    if (w.parent) cells.push(turnedCell(w));
    return cells;
  }
  function frame(t, w, o) {
    const cells = [];
    const size = (o.size || []).filter(Boolean);
    if (size.length) cells.push(secHead('Size', 'size'), ...size);
    const pos = (o.pos || []).filter(Boolean);
    if (pos.length) cells.push(secHead('Position', 'pos'), tri('pos', pos));
    for (const [title, key, list] of o.own || []) { const l = list.filter(Boolean); if (l.length) cells.push(secHead(title, key), ...l); }
    const more = (o.more || []).filter(Boolean);
    if (more.length) cells.push(secHead('More', 'more'), ...more);
    t.appendChild(h('div', { class: 'cards' }, cells));
    t.appendChild(chipRow(o.acts || [o.turn === false ? null : ['rotate', 'Rotate', () => turnPad(w), 'turn'], ['copy', 'Duplicate', () => copy(w), 'copy'], ['trash', 'Delete', () => del(w), 'delete']]));
    if (o.hint) t.appendChild(h('p', { class: 'hint', html: o.hint })); else moveHint(t, w);
  }
  /* a refusal said in the card of the thing (Copy, Turn), until the next change of the plan */
  function say(w, text, kind) { A.state.note = { id: w.id, text, kind: kind || 1, ver: A.state.plan.updated }; A.redraw(); }
  B.say = say;
  /* ---------- 6.11: the cards in sections (Bharat, 10 Dec: "properly in their respective categories ... easily
     seeable ... not hidden"), as the table's card: full rows first, then the cells two to a line ---------- */
  const lnOf = (b, sm) => h('span', { class: 'ln' }, h('b', { class: 'num', text: b }), sm ? h('small', { text: sm }) : null);
  const rowHead = (label, right, link) => h('div', { class: 'cdh' }, h('small', { text: label }), right ? h('span', { class: link ? 'go' : 'qt', text: right }) : null);
  const choose = (list) => RP.ui.fitLabels(h('div', { class: 'setpick' }, list.filter(Boolean).map(([b, sm, on, fn, key]) => h('button', { class: on ? 'on' : '', data: key ? { pick: key } : {}, onclick: fn }, h('b', { text: b }), sm ? h('small', { text: sm }) : null))));
  // 6.14: a heading between the parts of a card (the duct and its shade, the tank and its pipe)
  const secHead = (text, key) => h('div', { class: 'cdsec', data: key ? { sec: key } : {}, text });
  const chipRow = (list) => h('div', { class: 'row acts2' }, list.filter(Boolean).map(([ico, text, fn, key]) => h('button', { class: 'chip', data: key ? { act: key } : {}, onclick: fn }, ic(ico, 16), text)));
  const ftOf = (mm) => (A.S.feet !== 'pad' ? U.ft(mm) : '');
  function heightCell(w) {
    // 6.17.1: the floors beside the label ("Height · G+3"): with the mm they did not fit a cell on a phone of 360 px
    const b = w.b, m = b.m || {};
    return cell('Height' + (b.floors ? ' · ' + floorsWord(b.floors) : ''), h('span', { class: 'ln' }, h('b', { class: 'num', text: U.mm(w.h) }), A.S.feet !== 'pad' ? h('small', { class: 'num', text: U.ft(w.h) }) : null), () => typeHeight(w), m.h || b.how === 'tape' || b.how === 'laser' || b.how === 'typed' ? '' : 'ask');
  }
  /* the outline: Edit corners and Redraw outline, always in sight */
  /* 6.14: the area of a roof typed inside its parapet is the area inside it */
  const areaIn = (w) => (w.ins ? Math.abs(G.area(w.inner)) : w.area);
  function outlineRow(w) {
    const n = w.poly.length, rect = PL.isRect(w.b.pts);
    return h('div', { class: 'cd wide', data: { row: 'outline' } }, rowHead('Outline', (rect ? 'Rectangle · 4 walls' : n + ' walls') + ' · ' + (areaIn(w) / 1e6).toFixed(1) + ' m²' + (w.ins ? ' inside' : '')),
      choose([['Edit corners', 'wall lengths and corners', false, () => A.setMode('shape'), 'corners'], ['Redraw outline', 'wall by wall, from corner 1', false, () => RP.draw.start(w), 'redraw']]));
  }
  /* the roof edge in words: what each wall has */
  function edgeWords(w) {
    const E = w.par ? w.par.edges : null, n = w.poly.length;
    if (!E) return ['No parapet', 'A parapet or a railing on any wall'];
    const par = [], rail = [], none = [], secs = [];
    E.forEach((e, i) => { if (e.rail) rail.push(i + 1); else if (e.wall > 0) par.push(i + 1); else none.push(i + 1); for (const x of e.secs || []) secs.push({ i: i + 1, h: x.h }); });
    const list = (a) => (a.length === n ? 'all walls' : (a.length === 1 ? 'wall ' : 'walls ') + a.join(', '));
    const hs = [...new Set(par.map((i) => E[i - 1].wall))], out = [];
    if (par.length) out.push('Parapet ' + (hs.length === 1 ? U.mm(hs[0]) : 'by wall') + ' · ' + list(par));
    if (rail.length) out.push('Railing ' + U.mm(E[rail[0] - 1].h) + ' · ' + list(rail));
    if (!par.length && !rail.length) out.push('No parapet');
    for (const x of secs.slice(0, 2)) out.push('Section ' + U.mm(x.h) + ' on wall ' + x.i);
    if (none.length && (par.length || rail.length)) out.push('No edge on ' + list(none));
    if (w.pe) out.push('On the chajja edge · ' + list(w.pe.map((x, i) => (x ? i + 1 : 0)).filter(Boolean)));
    return out;
  }
  /* the outline from above, wall 1 at the foot, each wall drawn as what it has (B.edgeSvg for the PDF too) */
  B.edgeSvg = function (w, W2, H2, o) {
    o = o || {};
    const e0 = G.edge(w.poly, 0), ang = Math.atan2(e0.d[1], e0.d[0]), c = Math.cos(-ang), sn = Math.sin(-ang);
    const rot = (q) => [q[0] * c - q[1] * sn, q[0] * sn + q[1] * c], R = w.poly.map(rot), bb = G.bbox(R);
    const pad0 = o.pad == null ? 18 : o.pad, foot = o.front ? 14 : 0;
    const k = Math.min((W2 - 2 * pad0) / Math.max(1, bb[2] - bb[0]), (H2 - 2 * pad0 - foot) / Math.max(1, bb[3] - bb[1]));
    const ox = (W2 - (bb[2] - bb[0]) * k) / 2, oy = (H2 - foot - (bb[3] - bb[1]) * k) / 2;
    const P = (q) => { const r = rot(q); return [ox + (r[0] - bb[0]) * k, oy + (bb[3] - r[1]) * k]; };
    const th = o.th || 5, n = w.poly.length, f = (v) => v.toFixed(1);
    let svg = '<svg xmlns="http://www.w3.org/2000/svg" width="' + W2 + '" height="' + H2 + '" viewBox="0 0 ' + W2 + ' ' + H2 + '"><polygon points="' + w.poly.map((q) => P(q).map(f).join(',')).join(' ') + '" fill="#ECE7DD"/>';
    // 6.14: the walls below, dashed, where the parapet stands on the chajja edge
    if (w.body) svg += '<polygon points="' + w.body.map((q) => P(q).map(f).join(',')).join(' ') + '" fill="none" stroke="#8A8F98" stroke-width="1.2" stroke-dasharray="4 3"/>';
    for (let i = 0; i < n; i++) {
      const e = G.edge(w.poly, i), E = w.par ? w.par.edges[i] : null;
      const pcs = E ? PL.parPieces(w, i) : [{ s0: 0, s1: e.len, h: 0, solid: 0 }];
      const at = (sv) => P([e.a[0] + e.d[0] * sv, e.a[1] + e.d[1] * sv]);
      const inn = P([e.a[0] - e.n[0] * 1000, e.a[1] - e.n[1] * 1000]), base = P(e.a), len = Math.hypot(inn[0] - base[0], inn[1] - base[1]) || 1, iv = [(inn[0] - base[0]) / len, (inn[1] - base[1]) / len];
      for (const pc of pcs) {
        const a = at(pc.s0), b = at(pc.s1), seg = (col, wd, extra) => '<line x1="' + f(a[0]) + '" y1="' + f(a[1]) + '" x2="' + f(b[0]) + '" y2="' + f(b[1]) + '" stroke="' + col + '" stroke-width="' + wd + '" stroke-linecap="square" ' + (extra || '') + '/>';
        const sec = E && E.secs && Math.abs(pc.h - E.wall) > 1;
        if (pc.rail) {
          svg += seg('#2F3338', Math.max(1.4, th * 0.35));
          const L = Math.hypot(b[0] - a[0], b[1] - a[1]), step = o.tick || 6;
          for (let d = 0; d <= L; d += step) { const x = a[0] + ((b[0] - a[0]) * d) / L, y = a[1] + ((b[1] - a[1]) * d) / L; svg += '<line x1="' + f(x) + '" y1="' + f(y) + '" x2="' + f(x + iv[0] * th) + '" y2="' + f(y + iv[1] * th) + '" stroke="#2F3338" stroke-width="1.1"/>'; }
        } else if (pc.solid > 0) svg += seg(sec ? '#5E5040' : '#A08E72', sec ? th + (pc.h > E.wall ? 4 : -1.5) : th);
        else svg += seg('#A9ADB5', 1.4, 'stroke-dasharray="3 3"');
      }
      if (o.nums) {
        const m2 = at(e.len / 2), out = [m2[0] - iv[0] * 14, m2[1] - iv[1] * 14];
        svg += '<circle cx="' + f(out[0]) + '" cy="' + f(out[1]) + '" r="9.5" fill="#FFFFFF" stroke="#B9BDC6" stroke-width="1.2"/><text x="' + f(out[0]) + '" y="' + f(out[1] + 3.8) + '" text-anchor="middle" font-family="Inter" font-weight="700" font-size="10.5" fill="#1F232A">' + (i + 1) + '</text>';
      }
    }
    // 6.14 (Bharat, 11 Dec: "so that we know which wall is which ... do something smart about it"): what stands on the
    // roof, drawn where it stands, so a wall is known by what is near it (the mumty, the tank, the duct); and north
    if (o.things && A.state.res) {
      const Wd = A.state.res.W;
      for (const x of Wd.list) {
        if (x.parent !== w.id || x.b.att || x.shape === 'zone' || x.shape === 'tree') continue;
        const pts = x.poly.map(P), big = x.k.room;
        svg += '<polygon points="' + pts.map((q) => q.map(f).join(',')).join(' ') + '" fill="' + (big ? '#D6CEBF' : '#E2DDD3') + '" stroke="#9C9384" stroke-width="1"' + (x.shape === 'hole' ? ' stroke-dasharray="3 2"' : '') + '/>';
        const bbx = G.bbox(pts), cx = (bbx[0] + bbx[2]) / 2, cy = (bbx[1] + bbx[3]) / 2, word = x.label.replace(/ \(.*\)$/, '');
        if (bbx[2] - bbx[0] > word.length * 5.2 + 4 && bbx[3] - bbx[1] > 12) svg += '<text x="' + f(cx) + '" y="' + f(cy + 3.5) + '" text-anchor="middle" font-family="Inter" font-weight="600" font-size="9.5" fill="#5C5446">' + word.replace(/&/g, '&amp;').replace(/</g, '&lt;') + '</text>';
      }
      const nb = PL.vecOf(Wd, 0), a0 = P([0, 0]), a1 = P([nb[0] * 1000, nb[1] * 1000]), L = Math.hypot(a1[0] - a0[0], a1[1] - a0[1]) || 1, u = [(a1[0] - a0[0]) / L, (a1[1] - a0[1]) / L];
      const nx = W2 - 20, ny = 26, t0 = [nx - u[0] * 11, ny - u[1] * 11], t1 = [nx + u[0] * 11, ny + u[1] * 11];
      svg += '<line x1="' + f(t0[0]) + '" y1="' + f(t0[1]) + '" x2="' + f(t1[0]) + '" y2="' + f(t1[1]) + '" stroke="#C0392B" stroke-width="2.2" stroke-linecap="round"/><circle cx="' + f(t1[0]) + '" cy="' + f(t1[1]) + '" r="2.6" fill="#C0392B"/><text x="' + f(nx + u[0] * 21) + '" y="' + f(ny + u[1] * 21 + 3.5) + '" text-anchor="middle" font-family="Inter" font-weight="700" font-size="10" fill="#C0392B">N</text>';
    }
    if (o.front) svg += '<text x="' + f(W2 / 2) + '" y="' + (H2 - 2) + '" text-anchor="middle" font-family="Inter" font-weight="600" font-size="9.5" letter-spacing="1" fill="#80858F">FRONT</text>';
    return svg + '</svg>';
  };
  function edgeRow(w) {
    const ws = edgeWords(w);
    return h('button', { class: 'cd wide pan', data: { row: 'edge' }, onclick: () => roofEdge(w) },
      h('span', { class: 'cdh' }, h('small', { text: 'Roof edge' }), h('span', { class: 'go', text: 'Edit walls ›' })),
      h('span', { class: 'prow' }, h('span', { class: 'ew' }, h('b', { class: 'num', text: ws[0] }), ws.slice(1).map((x) => h('small', { text: x }))),
        h('span', { class: 'edraw', html: B.edgeSvg(w, 58, 74, { pad: 5, th: 3, tick: 4 }) })));
  }
  const FINISHES = [['tiles', 'Terrace tiles', 'grey, 300 square'], ['terracotta', 'Terracotta tiles', 'red clay'], ['mosaic', 'Mosaic chips', 'white chips'], ['plain', 'Plain concrete', 'no finish']];
  function finishOf(w) {
    const W = A.state.res.W, root = W.by.get(w.root);
    const f = w.b.finish || (w.kind === 'mumty' ? 'plain' : root && root.b.finish) || 'tiles';
    return FINISHES.find((x) => x[0] === f) || FINISHES[0];
  }
  /* 6.17.2 (the tenth paper, M15 and M7): the wall colour of our house, and the walls with a road alongside. Both
     for the 3D view, the PDF's pictures and the video only: no dimension and no shade follows from them. */
  const wallColour = (b) => PL.WALL_COLOURS.find((x) => x[0] === b.wall) || PL.WALL_COLOURS[0];
  function wallColourSheet(w) {
    const cur = wallColour(w.b)[0];
    pick({ title: 'Wall colour', sub: 'Appearance in the 3D view, the PDF and the video. Display only.', options: PL.WALL_COLOURS.map(([v, l, hex]) => ({ label: l, value: v, swatch: hex, on: v === cur })), onPick: (v) => setBlock(w.id, (x) => { if (v === 'cream') delete x.wall; else x.wall = v; }) });
  }
  const roadWalls = (w) => ((A.state.plan.site.sides || []).filter((x) => x && x.kind === 'road' && x.wall < w.poly.length).map((x) => x.wall));
  const roadText = (w) => { const r = roadWalls(w); return r.length ? (r.length === 1 ? 'Wall ' : 'Walls ') + r.map((i) => i + 1).join(', ') : 'None'; };
  function roadSheet(w) {
    sheet({ title: 'Adjoining road', sub: 'Walls with a road alongside. Shown in the 3D view; no effect on shading.', content: (api) => {
      const W = A.state.res.W, H = W.house, on = roadWalls(H);
      return [h('div', { class: 'chips', data: { road: 'walls' } }, H.poly.map((_, i) => {
        const e = G.edge(H.poly, i);
        if (e.len < 1000) return null;
        const c = G.centroid(H.poly), mid = [(e.a[0] + e.b[0]) / 2, (e.a[1] + e.b[1]) / 2];
        const k = (mid[0] + e.n[0] * 10 - c[0]) ** 2 + (mid[1] + e.n[1] * 10 - c[1]) ** 2 > (mid[0] - c[0]) ** 2 + (mid[1] - c[1]) ** 2 ? 1 : -1;
        return h('button', { class: 'chip' + (on.includes(i) ? ' on' : ''), data: { wall: i }, text: 'Wall ' + (i + 1) + ' · ' + RP.sun.compass(PL.bearingOf(W, [e.n[0] * k, e.n[1] * k])) + (i === 0 ? ' (front)' : ''), onclick: () => { A.change((p) => { PL.setSide(p, i, on.includes(i) ? null : 'road'); }, { keepPanels: true }); api.refresh(); } });
      }))];
    } });
  }
  // for the links of the checks and the emulator's pictures
  B.wallColour = () => { const H = A.state.res && A.state.res.W.house; if (H) wallColourSheet(H); };
  B.road = () => { const H = A.state.res && A.state.res.W.house; if (H) roadSheet(H); };
  function finishSheet(w) {
    const cur = finishOf(w)[0];
    pick({ title: 'Roof finish, ' + RP.plan.low(w.label), sub: 'Appearance in the 3D view, the PDF and the video. Display only: dimensions do not change.', options: FINISHES.map(([v, l, sm]) => ({ label: l, sub: sm, value: v, on: v === cur })), onPick: (v) => setBlock(w.id, (x) => { x.finish = v; }) });
  }
  /* a building (the house, a floor, a room, a mumty, a neighbour): its sizes, where it is, its door, its roof edge and
     chajja, then its outline, finish and panels */
  function buildingCard(t, w) {
    const st = A.state, b = w.b, k = w.k, W = st.res.W, m = b.m || {}, rect = PL.isRect(b.pts), house = W.house && w.id === W.house.id;
    const size = [];
    if (rect) {
      const pts = G.ccw(b.pts), walls = w.ins && (w.kind === 'mumty' || w.kind === 'room');
      size.push(tri('size', [lenCell(w.ins ? 'Inside length' : 'Length', G.edge(pts, 0).len, !!m.e0, () => typeSide(w, 0)), lenCell(w.ins ? 'Inside width' : 'Width', G.edge(pts, 1).len, !!m.e1, () => typeSide(w, 1)), heightCell(w)], w.ins ? 'Roof inside the parapet' : null));
      // 6.14.1: a mumty or a room with a parapet is typed inside it; its walls are shown too, and either can be typed
      if (walls) { const wp = PL.wallsOf(w); size.push(tri('walls', [lenCell('Length', G.edge(wp, 0).len, true, () => typeWalls(w, 0)), lenCell('Width', G.edge(wp, 1).len, true, () => typeWalls(w, 1))], 'Walls')); }
    } else size.push(tri('size', [cell('Shape', w.poly.length + ' walls', () => A.setMode('shape')), cell(w.ins ? 'Area inside' : 'Area', h('b', { class: 'num', text: (areaIn(w) / 1e6).toFixed(1) + ' m²' }), () => A.setMode('shape')), heightCell(w)]));
    const f = st.plan.site.faces;
    const pos = house ? [cell('House facing', f == null ? 'Not set' : Math.round(f) + '° ' + RP.sun.compass(f), B.direction, f == null ? 'unset' : A.state.plan.site.facesHow === 'chip' ? 'ask' : '')] : posCells(w);
    const door = w.kind === 'mumty' ? PL.doorOf(w, W) : null, own = [];
    if (door) own.push(['Door', 'door', [cell('Door', h('span', { class: 'ln' }, h('b', { text: 'Wall ' + (door.wall + 1) + (door.w ? ' · ' + U.mm(door.w) : '') }), h('small', { text: (door.out ? 'opens onto the roof' : 'opens in') + ', hinges ' + (door.hinge === 'r' ? 'right' : 'left') })), () => doorSheet(w), ((st.res.issues || []).some((i) => i.ref && i.ref.door && i.ref.block === w.id) ? 'ask ' : '') + 'wide')]]);
    own.push([w.kind === 'mumty' ? 'Top of the mumty' : 'Roof edge and chajja', 'edge', [edgeRow(w),
      cell('Chajja', b.ch && b.ch.out > 0 ? h('span', { class: 'ln' }, h('b', { class: 'num', text: U.mm(b.ch.out) }), h('small', { text: Array.isArray(b.ch.es) && b.ch.es.length === b.pts.length ? b.ch.es.filter(Boolean).length + (b.ch.es.filter(Boolean).length === 1 ? ' wall' : ' walls') : 'all walls' })) : 'Off', () => chajja(w))]]);
    const fin = w.own ? finishOf(w) : null;
    frame(t, w, { size, pos, own, more: [outlineRow(w),
      k.lift || b.lift ? lenCell('Height above base', b.lift || 0, true, () => pad({ title: 'Height above base', value: b.lift || 0, min: 0, max: 30000, onDone: (v) => setBlock(b.id, (x) => { x.lift = v; }) })) : null,
      // 7.0.0: how a building looks is one row (js/appear.js, RP.appear.cell); without that file the two rows of before
      RP.appear && RP.appear.cell ? RP.appear.cell(w, { cell, lnOf, setBlock }) : fin ? cell('Roof finish', lnOf(fin[1], fin[2]), () => finishSheet(w)) : null,
      RP.appear && RP.appear.cell ? null : house ? cell('Wall colour', wallColour(b)[1], () => wallColourSheet(w)) : null,
      house ? cell('Adjoining road', roadText(w), () => roadSheet(w)) : null,
      w.own ? cell('Panels on top', (b.solar != null ? b.solar : k.solar) ? 'Yes' : 'No', () => setBlock(b.id, (x) => { x.solar = !(x.solar != null ? x.solar : k.solar); })) : null] });
  }

  /* 6.11: the roof edge of a building, wall by wall (Bharat, 10 Dec: "first we do parapet normally and then choose
     any wall or walls to convert it into railing"; "we can have parapet on the mumty too ... 1,2 layers of bricks in
     height or maybe more or they can be any thick"); sections of another height (a stretch taller or lower) */
  const PAR_H = [{ label: '1 course of brick · 100', value: 100 }, { label: '2 courses · 200', value: 200 }].concat([300, 600, 900, 1050].map((x) => ({ label: U.mm(x) + ' · ' + U.ft(x), value: x })));
  function roofEdge(w0) {
    const id = w0.id;
    const tidy = (par, n) => {
      if (Array.isArray(par.hs) && (par.hs.length !== n || par.hs.every((v) => v == null))) delete par.hs;
      if (Array.isArray(par.ks) && (par.ks.length !== n || par.ks.every((v) => !v))) delete par.ks;
      if (Array.isArray(par.secs) && !par.secs.length) delete par.secs;
    };
    // a parapet started on a mumty or a room is low and thin (Bharat, 10 Dec: "small 1,2 layers of bricks in height or maybe
    // more"): two courses, half a brick; on the house and a floor, App settings' parapet
    const low = w0.kind === 'mumty' || w0.kind === 'room';
    // 6.14.3 (open point 313): a refusal of Stands on, The chajja edge, said under its wall until another chip is tapped
    let refused = null;
    // a building of ours on this roof that fits now and would stand on the chajja if wall i's parapet stood on its edge
    const onStrip = (i) => {
      const W0 = A.state.res.W, q = PL.clone(A.state.plan), y = q.blocks.find((x) => x.id === id);
      const nn = y.pts.length, c = Object.assign({}, y.ch), pe = Array.isArray(c.pe) && c.pe.length === nn ? c.pe.slice() : new Array(nn).fill(false);
      pe[i] = true; c.pe = pe; c.down = 0; y.ch = c;
      const W2 = PL.world(q, A.S);
      for (const x of W2.list) {
        if (x.parent !== id || !x.k.room || x.b.att) continue;
        const bad = PL.misfit(W2, x), was = W0.by.get(x.id);
        if (bad && bad.wall && bad.below && !(was && PL.misfit(W0, was))) return PL.theName(x.label).replace(/^./, (m) => m.toUpperCase()) + ' would project ' + U.mm(bad.by) + ' mm onto the chajja of wall ' + (bad.i + 1) + ', beyond the wall below. A building must be within the walls. Move it first.';
      }
      return null;
    };
    const setPar = (fn) => setBlock(id, (y) => { const n = y.pts.length, fresh = !y.par; y.par = Object.assign(low ? { h: 200, t: 115 } : { h: A.S.parapetH, t: A.S.parapetT }, y.par || {}); if (fresh) y.par.hs = new Array(n).fill(0); fn(y.par, n); tidy(y.par, n); y.m = Object.assign({}, y.m, { par: 1 }); });
    sheet({ title: 'Roof edge, ' + RP.plan.low(w0.label), sub: 'Parapet, railing or no edge, set per wall. A section sets a different height on part of a wall.', content: (api) => {
      const w = A.block(id) || w0, b = w.b, n = w.poly.length, E = w.par ? w.par.edges : null, R = PL.railOf(b.par), W = A.state.res.W;
      const kindOf = (i) => (!E ? 'none' : E[i].rail ? 'rail' : E[i].wall > 0 ? 'par' : 'none');
      const ch = b.ch || {}, hasCh = (i) => ch.out > 0 && (!Array.isArray(ch.es) || ch.es.length !== n || !!ch.es[i]);
      const peAt = (i) => Array.isArray(ch.pe) && ch.pe.length === n && !!ch.pe[i];
      const setPe = (i, v) => setBlock(id, (y) => { const nn = y.pts.length, c = Object.assign({}, y.ch), pe = Array.isArray(c.pe) && c.pe.length === nn ? c.pe.slice() : new Array(nn).fill(false); pe[i] = v; c.pe = pe; if (v) c.down = 0; if (!pe.some(Boolean)) delete c.pe; y.ch = c; });
      const chip = (label, on, fn, key) => h('button', { class: 'chip' + (on ? ' on' : ''), data: { edge: key }, text: label, onclick: () => { refused = null; fn(); setTimeout(() => api.refresh(), 0); } });
      const out = [h('div', { class: 'edgeart' }, h('span', { html: B.edgeSvg(w, 300, 178, { nums: true, pad: 30, th: 6, tick: 7, front: w.kind === 'house', things: true }) }),
        h('div', { class: 'edgekey', html: '<i class="k1"></i>Parapet <i class="k2"></i>Railing <i class="k3"></i>Section <i class="k4"></i>None' }))];
      for (let i = 0; i < n; i++) {
        const e = G.edge(w.poly, i), kd = kindOf(i), face = RP.sun.compass(PL.bearingOf(W, e.n));
        const val = kd === 'rail' ? U.mm(R.h) : kd === 'par' ? U.mm(E[i].wall) + (E[i].secs ? ' · section' : '') : E && E[i].secs ? 'section' : 'None';
        out.push(h('div', { class: 'lbl edgel' }, h('span', { text: 'Wall ' + (i + 1) + ' · faces ' + face + ' · ' + U.mm(Math.round(e.len)) + ' long' }),
          kd === 'par' ? h('button', { class: 'lk', text: val, onclick: () => pad({ back: api, title: 'Parapet on wall ' + (i + 1), usual: [300, 1500], usualName: 'a parapet height', sub: 'Roof surface to the top of the parapet on this wall.', value: E[i].wall, min: 50, max: 3000, presets: PAR_H, onDone: (x) => setPar((par, nn) => { par.hs = Array.isArray(par.hs) && par.hs.length === nn ? par.hs.slice() : new Array(nn).fill(null); par.hs[i] = x === par.h ? null : x; }) }) }) : h('span', { class: 'ev', text: val })));
        out.push(h('div', { class: 'chips', data: { wall: i } },
          chip('Parapet', kd === 'par', () => setPar((par, nn) => { par.ks = Array.isArray(par.ks) && par.ks.length === nn ? par.ks.slice() : new Array(nn).fill(null); par.ks[i] = null; par.hs = Array.isArray(par.hs) && par.hs.length === nn ? par.hs.slice() : new Array(nn).fill(null); if (par.hs[i] === 0) par.hs[i] = null; if (!(par.h > 0)) par.h = low ? 200 : A.S.parapetH; }), 'par'),
          chip('Railing', kd === 'rail', () => setPar((par, nn) => { par.ks = Array.isArray(par.ks) && par.ks.length === nn ? par.ks.slice() : new Array(nn).fill(null); par.ks[i] = 'rail'; }), 'rail'),
          chip('None', kd === 'none', () => setPar((par, nn) => { par.ks = Array.isArray(par.ks) && par.ks.length === nn ? par.ks.slice() : new Array(nn).fill(null); par.ks[i] = null; par.hs = Array.isArray(par.hs) && par.hs.length === nn ? par.hs.slice() : new Array(nn).fill(null); par.hs[i] = 0; }), 'none')));
        // 6.14: a wall with a chajja: its parapet or railing on the wall, or on the chajja's edge
        // 6.14.2 (open point 276): not on the chajja edge where a building stands against the wall: there is no chajja there
        const by = kd !== 'none' && hasCh(i) ? PL.chajjaBlocked(w, W, i) : null;
        if (kd !== 'none' && hasCh(i) && (!by || peAt(i))) out.push(h('div', { class: 'chips', data: { stands: i } }, h('span', { class: 'chipl', text: 'Mounted on' }),
          chip('The wall', !peAt(i), () => setPe(i, false), 'onwall'),
          by ? null : chip('The chajja edge', peAt(i), () => { if (peAt(i)) return; const why = onStrip(i); if (why) refused = { i, text: why }; else setPe(i, true); }, 'onedge')));
        if (refused && refused.i === i) out.push(h('p', { class: 'hint red', data: { standsrefuse: i } }, refused.text));
        if (by) out.push(h('p', { class: 'hint' + (peAt(i) ? ' red' : ''), data: { standsno: i } }, 'Mounted on the wall: ' + PL.theName(by) + ' adjoins this wall, so there is no chajja here.' + (peAt(i) ? ' Select The wall to correct it.' : '')));
      }
      const kv = (k, v, fn, key) => h('button', { class: 'kv', data: key ? { kv: key } : {}, onclick: fn }, h('span', { class: 'k', text: k }), h('span', { class: 'vv', text: v }));
      if (E && E.some((e) => !e.rail && e.wall > 0)) {
        out.push(h('div', { class: 'lbl', text: 'Parapet' }));
        out.push(h('div', { class: 'g' },
          kv('Height', U.mm(b.par.h || 0) + ' mm', () => pad({ back: api, title: 'Parapet height', sub: 'Roof surface to the top of the parapet, for walls without an individual height. One brick course is about 100 mm.', value: b.par.h || A.S.parapetH, min: 50, max: 3000, presets: PAR_H, onDone: (x) => setPar((par) => { par.h = x; }) }), 'parh'),
          kv('Thickness', U.mm(b.par.t || A.S.parapetT) + ' mm', () => pad({ back: api, title: 'Parapet thickness', sub: 'Plastered brick: about 115 (half brick), 230 (one brick). Civil blocks are placed inside the parapet.', value: b.par.t || A.S.parapetT, min: 50, max: 600, presets: [115, 150, 230, 250].map((x) => ({ label: U.mm(x), value: x })), onDone: (x) => setPar((par) => { par.t = x; delete par.ts; }) }), 'part')));
      }
      if (E && E.some((e) => e.rail)) {
        const setRail = (fn) => setPar((par) => { par.rail = Object.assign({}, PL.RAIL, par.rail || {}); fn(par.rail); });
        out.push(h('div', { class: 'lbl', text: 'Railing' }));
        out.push(h('div', { class: 'g' },
          kv('Height, from the roof', U.mm(R.h) + ' mm', () => pad({ back: api, title: 'Railing height', sub: 'Roof surface to the top of the railing.', value: R.h, min: 300, max: 3000, presets: [900, 1000, 1100, 1200].map((x) => ({ label: U.mm(x) + ' · ' + U.ft(x), value: x })), onDone: (x) => setRail((r) => { r.h = x; }) }), 'railh'),
          kv('Base wall', R.base ? U.mm(R.base) + ' mm high' : 'None', () => pad({ back: api, title: 'Base wall under the railing', sub: 'The low wall below the railing. 0 when the railing is fixed to the roof surface.', value: R.base, min: 0, max: 1500, presets: [0, 100, 150, 230, 300].map((x) => ({ label: U.mm(x), value: x })), onDone: (x) => setRail((r) => { r.base = x; }) }), 'railb'),
          kv('Type', R.type === 'pipes' ? 'Steel pipes' : 'Steel bars', () => { setRail((r) => { r.type = r.type === 'pipes' ? 'bars' : 'pipes'; }); setTimeout(() => api.refresh(), 0); }, 'railt')));
      }
      out.push(h('div', { class: 'lbl', text: 'Sections of another height' }));
      const secs = (b.par && Array.isArray(b.par.secs)) ? b.par.secs : [];
      if (secs.length) out.push(h('div', { class: 'g' }, secs.map((x, j) => kv('Wall ' + (x.i + 1) + ', ' + U.mm(x.at || 0) + ' from its corner, ' + U.mm(x.len) + ' long', U.mm(x.h) + ' high', () => sectionSheet(w, j, api), 'sec' + j))));
      out.push(h('div', { class: 'acts pad', style: { marginTop: '10px' } },
        h('button', { class: 'bt gy bl', data: { act: 'addsec' }, onclick: () => sectionSheet(w, null, api) }, ic('plus', 18), 'Add a section'),
        b.par ? h('button', { class: 'bt gy bl', style: { marginTop: '8px' }, onclick: () => { api.close(); setBlock(id, (x) => { x.par = null; }); } }, 'No edge on any wall') : null));
      return out;
    } });
  }
  /* a section of the roof edge: a stretch of one wall at another height (taller, as a raised part by the stairs,
     or lower, as a step down); 0 high is a gap in the parapet */
  function sectionSheet(w0, j, up) {
    const id = w0.id;
    const cur = () => { const b = (A.block(id) || w0).b; return b.par && Array.isArray(b.par.secs) && j != null ? b.par.secs[j] : null; };
    const start = j != null ? null : { i: 0, at: 0, len: Math.min(2000, Math.round(G.edge(w0.poly, 0).len)), h: ((w0.b.par && w0.b.par.h) || A.S.parapetH) + 600 };
    let made = j;
    const setSec = (fn) => setBlock(id, (y) => {
      const n = y.pts.length;
      y.par = Object.assign({ h: A.S.parapetH, t: A.S.parapetT }, y.par || {});
      y.par.secs = Array.isArray(y.par.secs) ? y.par.secs.slice() : [];
      if (made == null) { y.par.secs.push(Object.assign({}, start)); made = y.par.secs.length - 1; }
      const x = Object.assign({}, y.par.secs[made]);
      fn(x, n);
      const L = G.edge(G.ccw(y.pts), x.i).len;
      x.at = Math.max(0, Math.min(Math.round(x.at), Math.round(L - 50)));
      x.len = Math.max(50, Math.min(Math.round(x.len), Math.round(L - x.at)));
      y.par.secs[made] = x;
    });
    if (j == null) setSec(() => {});
    sheet({ title: 'Section of the roof edge', sub: 'Part of a wall at a different height: higher (a raised part) or lower (a step down). Height 0 leaves a gap.', content: (api) => {
      const x = cur() || (made != null ? ((A.block(id) || w0).b.par.secs || [])[made] : start), w = A.block(id) || w0;
      if (!x) return [];
      const kv = (k, v, fn, key) => h('button', { class: 'kv', data: { kv: key }, onclick: fn }, h('span', { class: 'k', text: k }), h('span', { class: 'vv', text: v }));
      return [
        h('div', { class: 'lbl', text: 'Wall' }),
        h('div', { class: 'chips' }, w.poly.map((_, i) => h('button', { class: 'chip' + (x.i === i ? ' on' : ''), text: 'Wall ' + (i + 1), onclick: () => { setSec((y) => { y.i = i; }); setTimeout(() => api.refresh(), 0); } }))),
        h('div', { class: 'g' },
          kv('From the corner', U.mm(x.at) + ' mm', () => pad({ back: api, title: 'From the corner', sub: 'From the first corner of wall ' + (x.i + 1) + ' (as the walls are numbered) to the start of the section.', value: x.at, min: 0, max: 200000, onDone: (v) => setSec((y) => { y.at = v; }) }), 'at'),
          kv('Length', U.mm(x.len) + ' mm', () => pad({ back: api, title: 'Length of the section', value: x.len, min: 50, max: 200000, onDone: (v) => setSec((y) => { y.len = v; }) }), 'len'),
          kv('Height', U.mm(x.h) + ' mm', () => pad({ back: api, title: 'Height of the section', sub: 'Roof surface to the top of the section. Higher or lower than the rest of the wall; 0 for a gap.', value: x.h, min: 0, max: 6000, presets: PAR_H, onDone: (v) => setSec((y) => { y.h = v; }) }), 'h')),
        h('div', { class: 'acts pad', style: { marginTop: '12px' } }, h('button', { class: 'bt gy bl', onclick: () => { api.close(); setBlock(id, (y) => { if (y.par && Array.isArray(y.par.secs)) { y.par.secs = y.par.secs.filter((_, k) => k !== made); if (!y.par.secs.length) delete y.par.secs; } }); if (up) setTimeout(() => up.refresh(), 0); } }, 'Remove this section')),
      ];
    }, onClose: () => { if (up) setTimeout(() => up.refresh(), 0); } });
  }

  /* 6.11: a tank: its size as measured, its air vent pipe, and how near the structure stands to it */
  const PIPE_TOPS = [['cowl', 'Cowl'], ['bend', 'Bend'], ['open', 'Open']];
  function tankClear(w) {
    const res = A.state.res, out = [], gap = A.S.tankGap != null ? A.S.tankGap : 20, r = (w.b.d || 1000) / 2;
    const pipe = (res.W.extra || []).find((x) => x.id === w.id + '~p');
    const gapTo = (sq, c, rr) => (G.inPoly(sq, c[0], c[1]) ? -G.distToPoly(sq, c) : G.distToPoly(sq, c)) - rr;
    for (const g of res.ours) {
      if (!g.kg || !g.legs || g.on !== w.parent) continue;
      let best = null;
      for (const l of g.legs) { const d = gapTo(l.sq, w.c, r); if (!best || d < best.d) best = { d, l }; }
      if (best && best.d < 800) out.push({ key: 'block', text: 'Civil block ' + best.l.name + ' of ' + g.name + (best.d < 0 ? ': on the tank' : ': ' + U.mm(Math.round(best.d)) + ' mm from the tank'), sub: U.mm(gap) + ' clearance for casting (App settings)', bad: best.d < gap - 0.5 });
      const lid = G.circle(w.c[0], w.c[1], 210, 16);
      if (G.overlap(lid, g.steelFoot)) {
        let a = Infinity, b2 = -Infinity;
        for (const q of lid) { const v = g.local(q)[1]; a = Math.min(a, v); b2 = Math.max(b2, v); }
        const low = Math.round(RP.solar.lowOver(g, a, b2) - w.top);
        out.push({ key: 'lid', text: 'Steel over the lid: ' + U.mm(low) + ' mm', sub: 'About 450 mm allows the lid to open for cleaning', warn: low < 450 });
      }
      if (pipe) {
        let pb = null;
        for (const l of g.legs) { const d = gapTo(l.sq, pipe.c, pipe.pipe.d / 2); if (!pb || d < pb.d) pb = { d, l }; }
        if (pb && pb.d < 800) out.push({ key: 'pblock', text: 'Civil block ' + pb.l.name + ': ' + (pb.d < 0 ? 'on the pipe' : U.mm(Math.round(pb.d)) + ' mm from the pipe'), sub: U.mm(gap) + ' clearance for casting', bad: pb.d < gap - 0.5 });
        if (G.inPoly(g.steelFoot, pipe.c[0], pipe.c[1])) { const v = g.local(pipe.c)[1], low = Math.round(RP.solar.lowOver(g, v - 40, v + 40) - pipe.top); out.push({ key: 'pipe', text: 'Air vent pipe: ' + (low < 0 ? U.mm(-low) + ' mm into the steel' : U.mm(low) + ' mm under the steel'), sub: U.mm(A.S.clearance || 150) + ' required, as for any object below it', bad: low < (A.S.clearance || 150) - 0.5 }); }
      }
    }
    return out;
  }
  /* 6.14 (Bharat, 11 Dec: "Ui of tank amd all the thing that are related like this is mixed.and the pipe placement
     procedure is not great"): the card in three parts, the tank, its air vent pipe, the clearances to the structure;
     the pipe's side named by the wall of the roof it faces, as everywhere; a spot in a wall or off the roof refused */
  /* where the pipe of the tank w stands with gap g toward the direction v: { c, ok, room } (room: the most gap there is) */
  function pipeAt(w, v, g, d) {
    const W = A.state.res.W, P = w.parent ? W.by.get(w.parent) : null, r = (w.b.d || 1000) / 2;
    const R = r + g + d / 2, c = [w.c[0] + v[0] * R, w.c[1] + v[1] * R];
    return { c, ok: pipeFree(W, w, c, d) };
  }
  /* a pipe of diameter d at c: inside the walls of what the tank stands on, and in no solid thing */
  function pipeFree(W, w, c, d) {
    const P = w.parent ? W.by.get(w.parent) : null;
    if (P && P.shape === 'prism' && !(G.inPoly(P.inner, c[0], c[1]) && G.distToPoly(P.inner, c) >= d / 2 - 0.5)) return false;
    return !W.list.some((x) => x.parent === w.parent && x.id !== w.id && !PL.soft(x) && x.shape !== 'tree' && (G.inPoly(x.poly, c[0], c[1]) || G.distToPoly(x.poly, c) < d / 2));
  }
  function tankCard(t, w) {
    const st = A.state, b = w.b, m = b.m || {}, W = st.res.W, P = PL.pipeOf(w), r = (b.d || 1000) / 2;
    const size = [tri('size', [
      cell('Diameter', lnOf(U.mm(b.d), m.d ? ftOf(b.d) : 'typical'), () => pad({ title: 'Diameter of the tank', sub: 'Across, outside to outside, at its widest.', value: b.d, min: 200, max: 6000, check: w.parent ? fitCheck(w, b.d, (x, p, v) => { x.d = v; }, 2) : null, onDone: (v) => setBlock(b.id, (x) => { x.d = v; x.m = Object.assign({}, x.m, { d: 1 }); }) }), m.d ? '' : 'ask'),
      cell('Height', lnOf(U.mm(w.h), m.h ? ftOf(w.h) : 'typical'), () => typeHeight(w), m.h ? '' : 'ask'),
      cell('Litres', lnOf(String(b.litres || 1000), 'a typical size'), () => pick({ title: 'Tank size', sub: 'Typical size for this capacity. On a tight roof, measure the tank and enter its Diameter and Height.', options: Object.keys(PL.LITRES).map((l) => ({ label: l + ' litres', sub: U.mm(PL.LITRES[l][0]) + ' across, ' + U.mm(PL.LITRES[l][1]) + ' high', value: +l, on: +l === (b.litres || 1000) })), onPick: (v) => setLitres(w, v) }))])];
    const own = [];
    if (w.k.lift || b.lift) own.push(['Stand', 'stand', [lenCell('Stand height', b.lift || 0, true, () => pad({ title: 'Stand height', sub: 'Base surface to the underside of the tank.', value: b.lift || 0, min: 0, max: 30000, onDone: (v) => setBlock(b.id, (x) => { x.lift = v; }) }))]]);
    // its air vent pipe
    const cells = [];
    const sideP = P ? sideWord(w, [Math.cos(P.ang), Math.sin(P.ang)]) : '';
    cells.push(h('div', { class: 'cd wide', data: { row: 'pipe' } }, rowHead('Pipe', P ? U.mm(Math.max(0, Math.round(P.gap))) + ' from the tank, toward ' + sideP : 'none'),
      choose([['None', 'no pipe', !P, () => setBlock(b.id, (x) => { delete x.pipe; }), 'nopipe'], ['Beside the tank', P ? U.mm(P.d) + ' mm, ' + U.mm(P.z1 - P.z0) + ' high' : U.mm(PL.PIPE.d) + ' mm, ' + U.mm(PL.PIPE.h) + ' high', !!P, () => { if (!P) { const sp = PL.pipeSpot(W, w); setBlock(b.id, (x) => { x.pipe = { dx: sp.dx, dy: sp.dy, d: PL.PIPE.d, h: PL.PIPE.h, top: PL.PIPE.top }; }); } }, 'pipe']])));
    if (P) {
      const setPipe = (fn) => setBlock(b.id, (x) => { x.pipe = Object.assign({}, PL.PIPE, x.pipe || {}); fn(x.pipe); });
      const dirNow = [Math.cos(P.ang), Math.sin(P.ang)], gapNow = Math.max(0, Math.round(P.gap));
      // the pipe put toward v at gap g, or a toast where it cannot stand
      const putPipe = (v, g, d) => {
        const at = pipeAt(w, v, g, d);
        if (!at.ok) { toast('No space there: the pipe would intersect a wall or a rooftop object.'); return; }
        setPipe((q) => { q.d = d; q.dx = Math.round((at.c[0] - w.c[0]) * 10) / 10; q.dy = Math.round((at.c[1] - w.c[1]) * 10) / 10; });
      };
      cells.push(cell('Pipe height', lnOf(U.mm(P.z1 - P.z0), 'top, above the roof'), () => pad({ title: 'Height of the pipe', sub: 'Roof surface to its top (the cowl).', value: P.z1 - P.z0, min: 100, max: 10000, presets: [1000, 1500, 2000].map((x) => ({ label: U.mm(x), value: x })), onDone: (v) => setPipe((q) => { q.h = v; }) })));
      cells.push(cell('Pipe size', lnOf(U.mm(P.d) + ' mm', 'PVC, outside'), () => pad({ title: 'Pipe size', sub: 'Outside diameter.', value: P.d, min: 20, max: 300, presets: [50, 75, 110].map((x) => ({ label: U.mm(x) + ' mm', value: x })), onDone: (v) => putPipe(dirNow, gapNow, v) })));
      cells.push(cell('Gap from the tank', lnOf(U.mm(gapNow), 'tank side to pipe side'), () => pad({ title: 'Gap from the tank', sub: 'Tank side to pipe side. The pipe remains on the same side of the tank.', value: gapNow, min: 0, max: 20000, onDone: (v) => putPipe(dirNow, v, P.d) })));
      // the side of the tank it stands on, by the walls of the roof the tank stands on
      const host = w.parent ? W.by.get(w.parent) : null, ref = host ? host.inner || host.poly : null;
      const sides = ref ? ref.map((_, i) => { const e = G.edge(ref, i); return { i, v: e.n }; }) : [];
      cells.push(cell('Toward', sideP, () => pick({ title: 'Side of the tank', sub: 'The pipe is placed on the side of the tank facing this wall, at the same gap. For any other position: Place the pipe, Tap on the roof.', options: sides.map((x) => ({ label: 'Wall ' + (x.i + 1) + ' · ' + RP.sun.compass(PL.bearingOf(W, x.v)), value: x.i, on: Math.abs(x.v[0] * dirNow[0] + x.v[1] * dirNow[1] - 1) < 0.02 })), onPick: (i) => putPipe(sides[i].v, gapNow, P.d) })));
      cells.push(cell('Top', (PIPE_TOPS.find((x) => x[0] === P.top) || PIPE_TOPS[0])[1], () => pick({ title: 'Top of the pipe', options: PIPE_TOPS.map(([v, l]) => ({ label: l, value: v, on: v === P.top })), onPick: (v) => setPipe((q) => { q.top = v; }) })));
    }
    if (P) cells.push(h('button', { class: 'cd wide', data: { act: 'placepipe' }, onclick: () => { st.pipeFor = w.id; A.setMode('pipe'); } }, h('small', { text: 'Place the pipe' }), lnOf('Tap on the roof', 'on the roof, around the tank')));
    own.push(['Air vent pipe', 'pipe', cells]);
    const cl = tankClear(w);
    if (cl.length) own.push(['Clearances', 'clear', [h('div', { class: 'cd wide clr', data: { row: 'clear' } }, rowHead('To the structure', null),
      cl.map((x) => h('div', { class: 'cl' + (x.bad ? ' bad' : x.warn ? ' warn' : ''), data: { cl: x.key } }, h('span', { class: 'cli', html: icon(x.bad ? 'x' : x.warn ? 'alert' : 'check', 12, 3) }), h('span', { class: 'clt' }, h('b', { text: x.text }), h('small', { text: x.sub })))))]]);
    frame(t, w, { size, pos: posCells(w), own, turn: false });
  }
  function pipeTray(t, w) {
    t.appendChild(h('p', { class: 'hint', html: '<b>Tap the roof</b> at the position of the air vent pipe: beside the tank or away from it, inside the parapet.' }));
    t.appendChild(h('div', { class: 'btns' }, h('button', { class: 'bt f', onclick: () => A.setMode(null) }, ic('x', 18), 'Cancel')));
  }
  B.pipeTap = function (f) {
    const st = A.state, w = st.pipeFor ? A.block(st.pipeFor) : null;
    if (!w) { A.setMode(null); return; }
    const q = SC.planeAt(f.x, f.y, w.base);
    if (!q) return;
    // 6.14: on the roof the tank stands on, inside its parapet, clear of the tank and of anything solid
    const P0 = PL.pipeOf(w), d = (P0 && P0.d) || PL.PIPE.d, r = (w.b.d || 1000) / 2;
    if (Math.hypot(q[0] - w.c[0], q[1] - w.c[1]) < r + d / 2 || !pipeFree(st.res.W, w, q, d)) { toast('The pipe must be on the roof, inside the parapet and clear of other objects.'); return; }
    setBlock(w.id, (x) => { x.pipe = Object.assign({}, PL.PIPE, x.pipe || {}, { dx: Math.round(q[0] - w.c[0]), dy: Math.round(q[1] - w.c[1]) }); });
    st.pipeFor = null;
    A.setMode(null);
  };

  /* 6.11: a tin shed (Bharat, 10 Dec: "the teen can be individual or can be attached to wall of anything ... could be
     lower than the height of that wall ... mostly at small angles"): on its own posts, or fixed to a wall with posts on
     its open side; sloped down to one side; its sheet */
  function shedCard(t, w) {
    const st = A.state, b = w.b, m = b.m || {}, sh = PL.sheetOf(w), W = st.res.W, wallFix = sh.form === 'wall';
    const fixed = wallFix ? nearestWall(w) : null;
    const height = cell(wallFix ? 'Height at the wall' : 'Height, high side', lnOf(U.mm(w.h), fixed && fixed.top > w.z1 ? U.mm(Math.round(fixed.top - w.z1)) + ' below its top' : 'above the roof'), () => pad({ title: wallFix ? 'Height at the wall' : 'Height of the high side', sub: 'Roof surface to the sheet at its high side. When fixed to a wall, it may be below the top of the wall.', value: w.h, min: 300, max: 10000, onDone: (v) => setBlock(b.id, (x) => { x.h = v; x.m = Object.assign({}, x.m, { h: 1 }); }) }), m.h ? '' : 'ask');
    const cells = [
      h('div', { class: 'cd wide', data: { row: 'form' } }, rowHead('Type', fixed ? 'fixed to ' + fixed.name : null), choose([['On posts', 'free-standing', !wallFix, () => setBlock(b.id, (x) => { x.form = 'posts'; }), 'posts'], ['Fixed to a wall', 'posts on the open side', wallFix, () => fixToWall(w), 'wall']])),
      h('div', { class: 'cd wide', data: { row: 'sheet' } }, rowHead('Sheet', null), choose([['Tin', 'GI, corrugated', sh.sheet === 'tin', () => setBlock(b.id, (x) => { x.sheet = 'tin'; }), 'tin'], ['Polycarbonate', 'translucent', sh.sheet === 'poly', () => setBlock(b.id, (x) => { x.sheet = 'poly'; }), 'poly'], ['Bamboo', 'tattar', sh.sheet === 'bamboo', () => setBlock(b.id, (x) => { x.sheet = 'bamboo'; }), 'bamboo']])),
      cell('Slope', lnOf(Math.round(sh.slope) + '°', 'low side ' + U.mm(Math.round(sh.lo - w.z0))), () => pick({ title: 'Slope of the sheet', sub: 'Down from the high side. Most sheds slope 5° to 15°.', options: [0, 5, 10, 15, 20].map((v) => ({ label: v ? v + '°' : 'Flat', value: v, on: Math.round(sh.slope) === v })), onPick: (v) => setBlock(b.id, (x) => { x.slope = v; }) })),
    ];
    if (!wallFix && sh.slope > 0) cells.push(cell('Slopes toward', lnOf('Side ' + (sh.low + 1), RP.sun.compass(PL.bearingOf(W, G.edge(w.poly, sh.low).n))), () => pick({ title: 'Slopes toward', sub: 'The low side of the shed. Sides are numbered in the order of its corners.', options: w.poly.map((_, i) => ({ label: 'Side ' + (i + 1) + ' · ' + RP.sun.compass(PL.bearingOf(W, G.edge(w.poly, i).n)), value: i, on: i === sh.low })), onPick: (v) => setBlock(b.id, (x) => { x.low = v; }) })));
    const sz = [];
    if (b.pts && PL.isRect(b.pts)) {
      const pts = G.ccw(b.pts), hiE = (sh.low + 2) % 4, along = wallFix ? hiE : 0;
      sz.push(lenCell(wallFix ? 'Along the wall' : 'Length', G.edge(pts, along).len, !!m['e' + along], () => typeSide(w, along % 2, wallFix ? 'Length along the wall' : 'Length')));
      sz.push(lenCell(wallFix ? 'Projection' : 'Width', G.edge(pts, (along + 1) % 4).len, !!m['e' + ((along + 1) % 4)], () => typeSide(w, (along + 1) % 2, wallFix ? 'Projection' : 'Width')));
    }
    sz.push(height);
    cells.push(cell('Posts', lnOf(String(sh.posts.length), '75 square'), null));
    if (wallFix) cells.push(h('button', { class: 'cd wide', data: { act: 'fix' }, onclick: () => fixToWall(w) }, h('small', { text: 'Fix to the nearest wall' }), lnOf(fixed ? 'Fixed to ' + fixed.name : 'Not fixed', 'moves it onto the wall')));
    frame(t, w, { size: [tri('size', sz)], pos: posCells(w), own: [[w.kind === 'tattar' ? 'Bamboo shade' : 'Shed', 'shed', cells]] });
  }
  /* the wall a shed is fixed to: the inside of the roof's parapet, or the outside of a building standing on the roof
     (a mumty, a room): { e (its line, its normal toward the shed), name, top } nearest the shed */
  function wallsNear(w) {
    const W = A.state.res.W, P = w.parent ? W.by.get(w.parent) : null, out = [];
    if (!P) return out;
    const n = P.inner.length;
    for (let i = 0; i < n; i++) { const e = G.edge(P.inner, i); out.push({ a: e.a, b: e.b, d: e.d, n: [-e.n[0], -e.n[1]], len: e.len, name: 'the parapet, wall ' + (i + 1) + ' of the ' + RP.plan.low(P.label), top: P.z1 + (P.par ? P.par.edges[i % P.par.edges.length].h : 0) }); }
    for (const x of W.list) if (x.parent === P.id && x.shape === 'prism' && x.k.room && x.id !== w.id) {
      for (let i = 0; i < x.poly.length; i++) { const e = G.edge(x.poly, i); out.push({ a: e.a, b: e.b, d: e.d, n: e.n, len: e.len, name: 'wall ' + (i + 1) + ' of the ' + RP.plan.low(x.label), top: x.z1 }); }
    }
    return out;
  }
  function nearestWall(w) {
    const sh = PL.sheetOf(w), hiE = G.edge(w.poly, (sh.low + 2) % w.poly.length), mid = [(hiE.a[0] + hiE.b[0]) / 2, (hiE.a[1] + hiE.b[1]) / 2];
    let best = null;
    for (const x of wallsNear(w)) { const d = G.distSeg(mid, x.a, x.b); if (!best || d < best.d) best = Object.assign({ d }, x); }
    return best && best.d < 400 ? best : null;
  }
  /* fixed to the nearest wall: the shed turned square to it, its high side against it, the same size */
  function fixToWall(w) {
    const b = w.b, c = G.centroid(w.poly);
    let best = null;
    for (const x of wallsNear(w)) { const d = G.distSeg(c, x.a, x.b); if (!best || d < best.d) best = Object.assign({ d }, x); }
    if (!best) { say(w, 'No wall near the shed. Move it to a wall first.'); return; }
    const pts0 = G.ccw(b.pts), L = Math.max(G.edge(pts0, 0).len, 500), Pj = Math.max(G.edge(pts0, 1).len, 500);
    const s = Math.max(L / 2, Math.min(best.len - L / 2, (c[0] - best.a[0]) * best.d[0] + (c[1] - best.a[1]) * best.d[1]));
    const m0 = [best.a[0] + best.d[0] * s + best.n[0] * 5, best.a[1] + best.d[1] * s + best.n[1] * 5];
    const a0 = [m0[0] - best.d[0] * L / 2, m0[1] - best.d[1] * L / 2], a1 = [m0[0] + best.d[0] * L / 2, m0[1] + best.d[1] * L / 2];
    const pts = G.ccw(G.round([a0, a1, [a1[0] + best.n[0] * Pj, a1[1] + best.n[1] * Pj], [a0[0] + best.n[0] * Pj, a0[1] + best.n[1] * Pj]]));
    // the side against the wall is the high side; the opposite side is the low one
    let hi = 0, dmin = Infinity;
    for (let i = 0; i < 4; i++) { const e = G.edge(pts, i), q = [(e.a[0] + e.b[0]) / 2, (e.a[1] + e.b[1]) / 2], d = G.distSeg(q, best.a, best.b); if (d < dmin) { dmin = d; hi = i; } }
    setBlock(b.id, (x) => { x.pts = pts; x.form = 'wall'; x.low = (hi + 2) % 4; if (!x.slope) x.slope = 10; });
    toast('Fixed to ' + best.name + '.');
  }

  /* 6.14: the wall of the roof a side of a thing faces (Bharat, 11 Dec: "put small marks on walls so that we know which
     wall is which"): the numbers of From wall and of the marks on the 3D, so Wall 3 means the same wall everywhere.
     n: the side's outward direction. The nearest wall ahead that faces that way, or -1 */
  function wallFacing(w, n, from) {
    const W = A.state.res.W, P = w.parent ? W.by.get(w.parent) : null;
    if (!P) return -1;
    const ref = P.inner || P.poly, c = from || w.c;
    let best = -1, bt = Infinity, bd = -1, bdi = -1;
    for (let i = 0; i < ref.length; i++) {
      const e = G.edge(ref, i), d = e.n[0] * n[0] + e.n[1] * n[1];
      if (d > bd) { bd = d; bdi = i; }
      if (d < 0.85) continue;
      const ahead = (e.a[0] - c[0]) * e.n[0] + (e.a[1] - c[1]) * e.n[1], along = (c[0] - e.a[0]) * e.d[0] + (c[1] - e.a[1]) * e.d[1];
      if (ahead > -1 && along > -300 && along < e.len + 300 && ahead < bt) { bt = ahead; best = i; }
    }
    return best >= 0 ? best : bd >= 0.85 ? bdi : -1;
  }
  B.wallFacing = wallFacing;
  /* a side of a thing by the wall of the roof it faces and its compass point: "Wall 3 · S" */
  function sideWord(w, n, from) {
    const W = A.state.res.W, j = wallFacing(w, n, from), cp = RP.sun.compass(PL.bearingOf(W, n));
    return j >= 0 ? 'Wall ' + (j + 1) + ' · ' + cp : cp;
  }

  /* 6.11: the duct: its opening, the cover on it, and a shade over it on posts (Bharat, 10 Dec: "we have teen shades
     on duct too but have options in duct to add that with settings to adjust"). 6.14 (11 Dec: "Height of duct and shade
     is mixed their adjustments are mixed"): the card in two parts, the duct and then its shade, each height named for
     what it is; the shade's low side keeps clear of the duct's wall (PL.dshadeOf); its low side named by the wall of
     the roof it faces */
  function ductCard(t, w) {
    const st = A.state, b = w.b, m = b.m || {}, pts = G.ccw(b.pts), rect = PL.isRect(b.pts), n = pts.length;
    const ds = PL.dshadeOf(w), S2 = ds ? ds.S : null;
    const setShade = (fn) => setBlock(b.id, (x) => { x.shade = Object.assign({}, PL.DSHADE, x.shade || {}); fn(x.shade); });
    const lowOf = (i) => ((i % n) + n) % n;
    const sideOf = (i) => { const e = G.edge(pts, i); return sideWord(w, e.n, [(e.a[0] + e.b[0]) / 2, (e.a[1] + e.b[1]) / 2]); };
    const sz = [];
    if (rect) sz.push(lenCell('Opening length', G.edge(pts, 0).len, !!m.e0, () => typeSide(w, 0)), lenCell('Opening width', G.edge(pts, 1).len, !!m.e1, () => typeSide(w, 1)));
    else sz.push(cell('Shape', n + ' sides', () => A.setMode('shape')), cell('Area', h('b', { class: 'num', text: (Math.abs(G.area(pts)) / 1e6).toFixed(2) + ' m²' }), () => A.setMode('shape')));
    sz.push(cell('Duct height', lnOf(U.mm(b.kerb || 0), b.kerb ? 'its wall, above the roof' : 'flush with the roof'), () => pad({ title: 'Height of the duct', sub: 'Roof surface to the top of the low wall around the opening. 0 when the opening is flush with the roof.', value: b.kerb || 0, min: 0, max: 2000, presets: [0, 300, 450, 600].map((x) => ({ label: U.mm(x), value: x })), onDone: (v) => setBlock(b.id, (x) => { x.kerb = v; }) })));
    const cells = [cell('Cover on the opening', ({ tattar: 'Tattar', tin: 'Tin sheet', open: 'Open' })[b.cover || 'tattar'] || 'Tattar', () => pick({ title: 'Cover on the opening', sub: 'The cover on the opening. Structure columns may be placed on a tattar or a tin sheet, not on an open duct.', options: [['tattar', 'Tattar (grill on top)'], ['tin', 'Tin sheet'], ['open', 'Open, no cover']].map(([v, l]) => ({ label: l, value: v, on: (b.cover || 'tattar') === v })), onPick: (v) => setBlock(b.id, (x) => { x.cover = v; }) }))];
    const shade = [];
    shade.push(h('div', { class: 'cd wide', data: { row: 'dshade' } }, rowHead('Sheet', S2 ? 'on 4 posts on the duct wall' : null),
      choose([['None', 'open to the sky', !S2, () => setBlock(b.id, (x) => { delete x.shade; }), 'none'], ['Tin', 'GI, corrugated', !!S2 && S2.sheet === 'tin', () => setShade((q) => { q.sheet = 'tin'; }), 'tin'], ['Polycarbonate', 'translucent', !!S2 && S2.sheet === 'poly', () => setShade((q) => { q.sheet = 'poly'; }), 'poly']])));
    if (S2) {
      const pre = [...new Set([Math.ceil(ds.minH / 50) * 50, 1200, 1500, 2000].filter((x) => x >= ds.minH))].sort((a, c) => a - c);
      shade.push(cell('Shade height', lnOf(U.mm(S2.h), ds.raised ? 'raised to clear the duct' : 'high side, above the roof'), () => pad({ title: 'Height of the shade', sub: 'Roof surface to the sheet at its high side. At least ' + U.mm(ds.minH) + ': its low side remains ' + PL.DCLEAR + ' mm above the duct.', value: S2.h, min: ds.minH, max: 5000, presets: pre.map((x) => ({ label: U.mm(x), value: x })), onDone: (v) => setShade((q) => { q.h = v; }) })));
      shade.push(cell('Shade slope', lnOf(Math.round(S2.slope) + '°', 'low side ' + U.mm(S2.h - ds.drop) + ' high'), () => pick({ title: 'Slope of the shade', options: [0, 5, 10, 15, 20].map((v) => ({ label: v ? v + '°' : 'Flat', value: v, on: Math.round(S2.slope) === v })), onPick: (v) => setShade((q) => { q.slope = v; }) })));
      if (S2.slope > 0) shade.push(cell('Low side toward', sideOf(lowOf(S2.low)), () => pick({ title: 'Low side of the shade', sub: 'The side of the duct towards which the sheet slopes, named by the roof wall it faces.', options: pts.map((_, i) => ({ label: sideOf(i), value: i, on: i === lowOf(S2.low) })), onPick: (v) => setShade((q) => { q.low = v; }) })));
      shade.push(cell('Shade overhang', lnOf(U.mm(S2.over), 'beyond the duct'), () => pad({ title: 'Overhang', sub: 'Projection of the sheet beyond the opening, on all sides.', value: S2.over, min: 0, max: 1500, presets: [0, 100, 150, 300].map((x) => ({ label: U.mm(x), value: x })), onDone: (v) => setShade((q) => { q.over = v; }) })));
    }
    frame(t, w, { size: [tri('size', sz)], pos: posCells(w), own: [['Duct', 'duct', cells], ['Shade over the duct', 'dshade', shade]],
      more: [h('div', { class: 'cd wide', data: { row: 'outline' } }, rowHead('Outline', rect ? 'Rectangle' : n + ' sides'), choose([['Edit corners', 'side lengths and corners', false, () => A.setMode('shape'), 'corners']]))] });
  }
  function moveHint(t, w) {
    const W = A.state.res.W;
    if (W.house && w.id === W.house.id && A.S.lockHouse !== false) { t.appendChild(h('p', { class: 'hint', text: 'House position is locked: a drag on the house moves the view. To unlock: App settings, Defaults for new plans, House position.' })); return; }
    const small = w.round || w.area < 1.5e6;
    t.appendChild(h('p', { class: 'hint', html: '<b>Press and hold</b> the ' + RP.plan.low(w.label) + ' to move it.' + (small ? ' A move handle is shown beside a small object.' : '') }));
  }
  /* 6.3: a balcony or a chajja on the outside of a wall: its size, its height on the wall, how far it is
     from the corner; moved along the walls with a finger */
  /* the storeys of a building, and where a block on its wall is: a balcony by the floor it stands at, a
     chajja by the storey it is on and its height above that storey's floor (6.3.1) */
  const storeysOf = (host, fh) => Math.max(1, host.b.floors || Math.round(host.h / fh));
  function storeyAt(lift, fh, n) { const i = Math.max(0, Math.min(n - 1, Math.floor((lift + 1) / fh))); return { i, above: lift - i * fh }; }
  const storeyWord = (i) => (i ? 'G+' + i : 'G');
  function wallCard(t, w, host, wo) {
    const b = w.b, m = b.m || {}, balcony = w.kind === 'balcony', fh = A.fhOf(host.b), n = storeysOf(host, fh);
    const gap = Math.max(0, Math.round(Math.min(wo.s - wo.L / 2, wo.e.len - wo.s - wo.L / 2)));
    const level = (b.lift || 0) + (balcony ? w.h : 0);
    const k = Math.round(level / fh), lw = balcony && k >= 1 && Math.abs(level - k * fh) < 1 ? 'G+' + k + ' · ' : '';
    const at = storeyAt(b.lift || 0, fh, n);
    const size = [lenCell('Length', wo.L, !!m.e0, () => typeSide(w, 0)), lenCell('Projection', wo.P, !!m.e1, () => typeSide(w, 1))];
    const cells = [
      balcony ? cell('Floor level', h('span', { class: 'ln' }, h('b', { class: 'num', text: lw + U.mm(level) }), A.S.feet !== 'pad' ? h('small', { class: 'num', text: U.ft(level) }) : null), () => levelPad(w, host, fh, n)) : null,
      balcony ? null : cell('Floor', storeyWord(at.i), () => storeyPick(w, host, fh, n)),
      balcony ? null : lenCell('Height above the floor', at.above, true, () => abovePad(w, host, fh, n)),
      balcony ? cell('Railing', b.par && b.par.h > 0 ? A.len(b.par.h) : 'None', () => railPad(w)) : null,
      lenCell('From the corner', gap, true, () => alongPad(w, host, wo)),
    ].filter(Boolean);
    size.push(lenCell('Slab', w.h, true, () => pad({ title: 'Slab of the ' + RP.plan.low(w.label), sub: 'Its thickness.', value: w.h, min: 50, max: 600, presets: [100, 125, 150].map((x) => ({ label: U.mm(x), value: x })), onDone: (v) => setBlock(w.id, (x) => { if (balcony) x.lift = Math.max(0, (x.lift || 0) + (x.h || w.h) - v); x.h = v; }) })));
    const rail = cells.find((c) => c && c.firstChild && c.firstChild.textContent === 'Railing');
    frame(t, w, { size: [tri('size', size)], pos: [cells.find((c) => c.firstChild.textContent === 'From the corner')].concat(cells.filter((c) => c !== rail && c.firstChild.textContent !== 'From the corner')), own: rail ? [['Balcony', 'balcony', [rail]]] : [], turn: false,
      hint: '<b>Press and hold</b> the ' + RP.plan.low(w.label) + ' to move it along the walls of ' + PL.theName(host.label) + ', around the corners, and onto the wall of another building. The arrow sets its height.' });
  }
  /* 6.7: a gate on the outside of a wall, on the ground: double or single, its width, its height, how far it is
     from the corner; moved along the walls with a finger as a balcony is */
  function gateCard(t, w, host, wo) {
    const b = w.b, m = b.m || {}, two = b.leaves !== 1;
    const gap = Math.max(0, Math.round(Math.min(wo.s - wo.L / 2, wo.e.len - wo.s - wo.L / 2)));
    const type = cell('Type', two ? 'Double gate' : 'Single door gate', () => pick({ title: 'Type of gate', options: [
        { label: 'Double gate', sub: 'Two leaves, 3,000 wide (10 ft): for a car', value: 2, on: two },
        { label: 'Single door gate', sub: 'One leaf, 1,000 wide: for people', value: 1, on: !two },
      ], onPick: (v) => setBlock(w.id, (x) => {
        x.leaves = v;
        const host2 = A.block(w.parent), at = PL.wallOf(host2.poly, x.pts), L = v === 1 ? 1000 : 3000;
        x.pts = PL.wallPts(host2.poly, at.i, at.s, Math.min(L, at.e.len - 100), at.P);
      }) }));
    const size = [lenCell('Width', wo.L, !!m.e0, () => typeSide(w, 0)),
      lenCell('Height', w.h, !!m.h, () => pad({ title: 'Height of the gate', sub: 'From the ground to its top. 2,100 is 7 ft.', value: w.h, min: 900, max: 6000, presets: [1800, 2100, 2400, 2700].map((x) => ({ label: U.mm(x), value: x, on: x === w.h })), onDone: (v) => setBlock(w.id, (x) => { x.h = v; x.m = Object.assign({}, x.m, { h: 1 }); }) })),
    ];
    frame(t, w, { size: [tri('size', size)], pos: [lenCell('From the corner', gap, true, () => alongPad(w, host, wo))], own: [['Gate', 'gate', [type]]], turn: false,
      hint: '<b>Press and hold</b> the gate to move it along the walls of ' + PL.theName(host.label) + ' and around the corners. Display only: it occupies no roof space and casts no shade on the roof.' });
  }
  /* a balcony's floor: any floor of its building, G+1 and up (6.3.1: up to the top storey) */
  function levelPad(w, host, fh, n) {
    const b = w.b, presets = [];
    for (let i = 1; i <= Math.max(1, Math.min(6, n - 1)); i++) presets.push({ label: 'G+' + i + ' · ' + U.mm(i * fh), value: i * fh, on: Math.abs((b.lift || 0) + w.h - i * fh) < 1 });
    pad({ title: 'Floor level of the balcony', sub: 'Its floor above the foot of ' + PL.theName(host.label) + '. G+1 is the first floor.', value: (b.lift || 0) + w.h, min: 0, max: 60000, presets, onDone: (v) => setBlock(w.id, (x) => { x.lift = Math.max(0, v - (x.h || w.h)); }) });
  }
  /* a chajja: the storey it is on, its height above that storey's floor staying as it was */
  function storeyPick(w, host, fh, n) {
    const at = storeyAt(w.b.lift || 0, fh, n), opts = [];
    for (let i = 0; i < Math.min(n, 7); i++) opts.push({ label: storeyWord(i), sub: i ? 'Floor at ' + U.mm(i * fh) + ' above the ground' : 'Ground floor', value: i, on: i === at.i });
    pick({ title: 'Floor of the chajja', sub: 'Height above that floor remains ' + U.mm(at.above) + ' mm.', options: opts, onPick: (i) => setBlock(w.id, (x) => { x.lift = i * fh + at.above; }) });
  }
  function abovePad(w, host, fh, n) {
    const at = storeyAt(w.b.lift || 0, fh, n);
    pad({ title: 'Height above the floor', sub: 'The underside of the chajja above the floor of ' + storeyWord(at.i) + '. Over a door or a window, about 2,100.', value: at.above, min: 0, max: 20000, presets: [1800, 2100, 2400, 2700].map((x) => ({ label: U.mm(x), value: x, on: x === at.above })), onDone: (v) => setBlock(w.id, (x) => { x.lift = at.i * fh + v; }) });
  }
  function railPad(w) {
    const b = w.b;
    pad({ title: 'Railing of the balcony', sub: 'Its floor to the top of the railing. 0: no railing.', value: b.par && b.par.h > 0 ? b.par.h : 1000, min: 0, max: 2000, presets: [{ label: 'No railing', value: 0 }].concat([900, 1000, 1050].map((x) => ({ label: U.mm(x), value: x }))), onDone: (v) => setBlock(w.id, (x) => { x.par = v > 0 ? { h: v, t: (x.par && x.par.t) || 115, hs: [0, null, null, null] } : null; }) });
  }
  /* how far from the nearer corner of its wall: the block slides along the wall to it */
  function alongPad(w, host, wo) {
    const a = wo.s - wo.L / 2, z = wo.e.len - wo.s - wo.L / 2, fromStart = a <= z;
    pad({ title: 'From the corner, ' + RP.plan.low(w.label), sub: 'From the nearer corner of wall ' + (wo.i + 1) + ' to the end of the ' + RP.plan.low(w.label) + '.', value: Math.max(0, Math.round(Math.min(a, z))), min: 0, max: Math.max(0, Math.round(wo.e.len - wo.L)), onDone: (v) => setBlock(w.id, (x) => {
      const s = fromStart ? v + wo.L / 2 : wo.e.len - v - wo.L / 2;
      x.pts = PL.wallPts(host.poly, wo.i, s, wo.L, wo.P);
      x.m = Object.assign({}, x.m, { pos: 1 });
    }) });
  }
  /* 6.3: a hoarding: its board, and the legs it stands on */
  function hoardingCard(t, w) {
    const b = w.b, m = b.m || {}, pts = G.ccw(b.pts), legs = PL.legsOf(w), cells = [];
    cells.push(lenCell('Board length', G.edge(pts, 0).len, !!m.e0, () => typeSide(w, 0)));
    cells.push(lenCell('Board height', w.h, !!m.h, () => pad({ title: 'Height of the board', sub: 'The board itself, its bottom edge to its top edge.', value: w.h, min: 300, max: 20000, presets: [2400, 3000, 4500, 6000].map((x) => ({ label: U.mm(x), value: x })), onDone: (v) => setBlock(w.id, (x) => { x.h = v; x.m = Object.assign({}, x.m, { h: 1 }); }) })));
    cells.push(lenCell('Height to the board', b.lift || 0, true, () => pad({ title: 'Height to the board', sub: 'Ground or roof surface to the bottom edge of the board.', value: b.lift || 0, min: 0, max: 60000, presets: [2400, 3000, 4500, 6000].map((x) => ({ label: U.mm(x), value: x })), onDone: (v) => setBlock(w.id, (x) => { x.lift = v; }) })));
    cells.push(cell('Legs', legs.length ? legs.length + ' · ' + U.mm(PL.LEG) + ' square' : 'None', () => pad({ kind: 'int', unit: 'legs', title: 'Legs of the hoarding', sub: 'Steel columns under the board. Usually two up to 7 m, three up to 12 m.', value: legs.length || 2, min: 1, max: 8, onDone: (v) => setBlock(w.id, (x) => { x.legs = v; }) })));
    const top = cell('Top', h('span', { class: 'ln' }, h('b', { class: 'num', text: U.mm(w.z1) }), h('small', { text: 'above the ground' })), () => {});
    const legsC = cells.pop();
    frame(t, w, { size: [tri('size', cells)], pos: posCells(w), own: [['Hoarding', 'hoarding', [legsC, top]]] });
  }

  function shapeTray(t, w) {
    const c = RP.edit.corner();
    t.appendChild(h('p', { class: 'hint', html: '<b>Drag</b> a corner. <b>Tap +</b> on a wall to add a corner. <b>Tap a wall\'s number</b> to enter its taped length. Corners snap square to the walls.' }));
    t.appendChild(h('div', { class: 'btns' },
      c != null && w.b.pts && w.b.pts.length > 3 ? h('button', { class: 'bt rf', onclick: () => RP.edit.removeCorner(w, c) }, ic('trash', 18), 'Remove corner ' + (c + 1)) : null,
      h('button', { class: 'bt f', onclick: () => { RP.edit.setCorner(null); A.setMode(null); } }, ic('check', 18), 'Done')));
  }

  /* length (edge 1) or width (edge 2) of a rectangle; both walls that way get the number */
  function typeSide(w, i, title, run) {
    const pts = G.ccw(w.b.pts), e = G.edge(pts, i), house = w.kind === 'house';
    pad({ run, dim: () => dimSide(A.block(w.id) || w, i), usual: house ? [2000, 40000] : w.k.room ? [1000, 30000] : null, usualName: house ? 'a wall of the house' : 'a wall of a room or mumty', title: (title || (w.ins ? (i === 0 ? 'Inside length' : 'Inside width') : i === 0 ? 'Length' : 'Width')) + ' of the ' + RP.plan.low(w.label), sub: (w.ins ? 'Inside the parapet, from wall to wall. ' : '') + (i === 0 ? 'Along wall 1 (and wall 3).' : 'Along wall 2 (and wall 4).'), value: Math.round(e.len), min: 50, max: 300000,
      check: fitCheck(w, Math.round(e.len), (x, p, v) => { const old = x.pts.map((q) => q.slice()); x.pts = PL.edgeLenPts(x.pts, i, v); if (w.k.room) PL.followWalls(p, x.id, old); }),
      onDone: (v) => setBlock(w.id, (x, p) => {
      const old = x.pts.map((q) => q.slice());
      x.pts = PL.edgeLenPts(x.pts, i, v);
      x.m = Object.assign({}, x.m, { ['e' + i]: 1, ['e' + (i + 2)]: 1 }); delete x.usual;
      if (x.m.walls) delete x.m.walls;
      // 6.11: what stands on it keeps its distances from its walls
      if (w.k.room) PL.followWalls(p, x.id, old);
    }, run && run.then ? { after: run.then } : undefined) });
  }
  /* 6.14.1 (Bharat, 16 Dec: "roof mumty my guy measure the roof without the parapet then he add the parapet thickness"):
     a mumty or a room is typed inside its parapet. Its card shows its walls too, and a person who taped the walls from
     the roof below types them: the roof inside the parapet is then worked out (b.m.walls marks it). */
  function typeWalls(w, i) {
    const e = G.edge(G.ccw(w.b.pts), i), we = G.edge(PL.wallsOf(w), i), delta = we.len - e.len;
    const set = (x, p, v) => { const old = x.pts.map((q) => q.slice()); x.pts = PL.edgeLenPts(x.pts, i, v - delta); if (w.k.room) PL.followWalls(p, x.id, old); };
    pad({ title: (i === 0 ? 'Length' : 'Width') + ' of the walls of the ' + RP.plan.low(w.label), sub: 'Taped length, outside the walls. Roof inside the parapet, calculated: ' + (delta >= 0 ? U.mm(delta) + ' less.' : U.mm(-delta) + ' more.'), value: Math.round(we.len), min: 50 + Math.max(0, Math.ceil(delta)), max: 300000,
      check: fitCheck(w, Math.round(we.len), set),
      onDone: (v) => setBlock(w.id, (x, p) => { set(x, p, v); x.m = Object.assign({}, x.m, { ['e' + i]: 1, ['e' + (i + 2)]: 1, walls: 1 }); }) });
  }
  /* 6.3.2: the floors as six short chips on one line, and one quiet line for the floor height
     (Bharat, 8 Dec: "the floor heigh ui/ux looks a bit cluttered fix it smartly"): the number is the
     plan's floor height, or this building's own; Change opens it over the pad, which then comes back */
  function typeHeight(w, run) {
    const b = w.b, k = w.k, id = w.id;
    const now = () => A.block(id) || w;
    const fh = () => A.fhOf(now().b);
    let presets = null;
    if (k.floors) presets = () => [1, 2, 3, 4, 5, 6].map((n) => ({ label: floorsWord(n), value: -n, on: now().b.floors === n }));
    else if (k.h) presets = [{ label: 'Usual ' + U.mm(k.h), value: k.h }];
    // measured with the phone: a thing on our roof from two aims, a building around from its distance
    const near = w.own;
    const measure = () => RP.tools.height({ kind: near ? 'on' : 'far', title: 'Height of ' + PL.theName(w.label), distance: near ? null : distanceTo(w), onDone: (v) => setBlock(id, (x) => {
      const H = A.state.res.W.house;
      delete x.floors;
      // far: the tool gives how far its top is above the roof the person stands on
      x.h = Math.max(100, Math.round(near ? v : (H ? H.top : 0) + v - w.base - (w.par ? w.par.h : 0)));
      x.how = near ? 'tape' : 'phone';
      x.m = Object.assign({}, x.m, { h: 1 }); delete x.usual;
    }, run && run.then ? { after: run.then } : undefined),
    // in a run: a height from the phone goes on to the next number; the tool closed without one brings this pad back
    onCancel: run ? () => { const b = A.block(id); if (b) typeHeight(b, run); else if (run.stop) run.stop(); } : null });
    pad({ run, dim: () => dimHeight(now()), usual: w.kind === 'mumty' || w.kind === 'room' ? [1800, 3600] : null, usualName: 'a ' + RP.plan.low(w.label), title: 'Height of ' + PL.theName(w.label), value: w.h, min: 50, max: 200000, presets, grid: !!k.floors,
      sub: k.floors ? () => 'Floors of ' + U.mm(fh()) + ' each, or the height entered manually.' : 'Base to top' + (w.shape === 'prism' && k.room ? ', without the parapet.' : '.'),
      valueOf: k.floors ? () => now().h : null,
      link: k.floors ? () => ({ text: 'Floor height ' + U.mm(fh()) + (now().b.floorH ? ', this building only' : ''), label: 'Change', short: 'Floor ' + U.mm(fh()), run: (api) => floorHere(id, api) }) : null,
      extra: { label: 'Measure with the phone', icon: 'camera', run: measure },
      onDone: (v) => setBlock(id, (x) => {
        if (v < 0) { x.floors = -v; delete x.h; x.how = 'floors'; x.m = Object.assign({}, x.m); delete x.m.h; return; }
        delete x.floors; x.h = v; x.m = Object.assign({}, x.m, { h: 1 }); delete x.usual; if (!w.own) x.how = 'typed';
      }, run && run.then ? { after: run.then } : undefined) });
  }
  /* the floor height of one building: the plan's, or its own (a neighbour built higher, say) */
  function floorHere(id, back) {
    const w = A.block(id);
    if (!w) return;
    const own = w.b.floorH, plan = A.floorH();
    const presets = (own ? [{ label: 'Same as the plan · ' + U.mm(plan), value: 0 }] : []).concat(FLOOR_PRESETS(own || plan));
    pad({ title: 'Floor height of the ' + RP.plan.low(w.label), sub: 'This building only. The plan: ' + U.mm(plan) + ' (Build, Floor height).', value: own || plan, min: 2000, max: 6000, presets, back,
      // a building counted in floors grows or shrinks with them; a height typed in mm stays as typed
      onDone: (x) => setBlock(id, (y) => { if (!x || x === A.floorH()) delete y.floorH; else y.floorH = x; }) });
  }
  const FLOOR_PRESETS = (cur) => [3048, 3200, 3353].map((v) => ({ label: U.ft(v) + ' · ' + U.mm(v), value: v, on: v === cur }));
  /* from where the person stands on our roof to a building around: the gap plus half our roof */
  function distanceTo(w) {
    const H = A.state.res.W.house;
    if (!H) return 10000;
    return Math.round(G.polyDist(w.poly, H.poly) + Math.sqrt(H.area) / 2);
  }
  /* where a block is: from the walls of what it stands on, or the gap to our house. 6.5: a thing around the
     house (a tree, a pole, a tower, a hoarding, an overhead tank) by its distance from our house in metres
     and its compass direction, as they are measured on site */
  function whereCells(w, cells) {
    const W = A.state.res.W, m = w.b.m || {};
    if (!w.parent && w.k.group === 'around' && w.kind !== 'neighbour' && W.house) {
      const fh = PL.fromHouse(W, w);
      cells.push(cell('Distance from the house', lenM(fh.d), () => distancePad(w, fh), m.pos ? '' : 'ask'));
      cells.push(cell('Direction from the house', h('span', { class: 'ln' }, h('b', { class: 'num', text: Math.round(fh.bearing) + '° ' + RP.sun.compass(fh.bearing) }), h('small', { text: 'from north' })), () => directionSheet(w, fh), m.pos ? '' : 'ask'));
      return;
    }
    for (const d of PL.wallDists(W, w)) cells.push(lenCell(d.inside ? 'From wall ' + (d.i + 1) : 'Gap to wall ' + (d.i + 1), Math.max(0, d.d), !!m.pos, () => typeDist(w, d)));
  }
  /* 6.5: a big distance in metres, with the feet under it */
  const lenM = (mm) => h('span', { class: 'ln' }, h('b', { class: 'num', text: U.m(mm, 1) }), A.S.feet !== 'pad' ? h('small', { class: 'num', text: U.ft(mm) }) : null);
  /* a thing around the house put at a distance from our house (the gap to its nearest side) and a compass
     direction from the middle of our house */
  function placeFromHouse(w, d, b) {
    const W = A.state.res.W, at = PL.atFromHouse(W, d, b, w);
    if (!at) return;
    A.change((p) => {
      PL.moveBy(p, [w.id].concat(PL.descendants(p, w.id)), at[0] - w.c[0], at[1] - w.c[1]);
      const x = p.blocks.find((q) => q.id === w.id);
      x.m = Object.assign({}, x.m, { pos: 1 });
    });
  }
  // 6.6: what is measured, in the words of the guide (Training, Site measurement)
  const howLink = () => ({ text: 'Tape, laser or Google Maps', label: 'How to measure', run: (api) => { api.close(); RP.trainui.measure(); } });
  function distancePad(w, fh, run) {
    const t = RP.plan.low(w.label);
    pad({ run, dim: () => dimGap(A.block(w.id) || w), title: 'Distance from the house', sub: 'The shortest gap from the outer wall of the house to the nearest side of the ' + t + ': perpendicular to the facing wall, or from the corner when it is beyond a corner.', unit: 'm', value: fh.d, min: 0, max: 500000, link: howLink, onDone: (v) => { placeFromHouse(w, v, fh.bearing); if (run && run.then) setTimeout(run.then, 120); } });
  }
  function directionSheet(w, fh, run) {
    const pts = [['N', 0], ['NE', 45], ['E', 90], ['SE', 135], ['S', 180], ['SW', 225], ['W', 270], ['NW', 315]];
    const t = RP.plan.low(w.label);
    // 6.17.4, in a run: the direction taken is kept and the next number opens; Skip leaves it; closing ends the run
    let kept = false;
    const set = (b) => { placeFromHouse(w, fh.d, b); if (run && run.then) setTimeout(run.then, 160); };
    sheet({ title: 'Direction from the house', sub: (run ? runWord(run) + '. ' : '') + 'Compass direction from the centre of the roof to the centre of the ' + t + '. Now ' + Math.round(fh.bearing) + '° ' + RP.sun.compass(fh.bearing) + '.', onClose: () => { if (run && !kept && run.stop) run.stop(); }, content: (api) => [
      h('div', { class: 'dirs' }, pts.map(([n, b]) => h('button', { class: 'chip' + (Math.abs(G.norm180(fh.bearing - b)) < 1 ? ' on' : ''), text: n, onclick: () => { kept = true; api.close(); set(b); } }))),
      h('div', { class: 'acts pad', style: { marginTop: '14px' } },
        h('button', { class: 'bt f bl', onclick: () => { kept = true; api.close(); RP.tools.compass({ title: 'Direction of the ' + t, sub: 'Stand at the centre of the roof. Hold the phone flat, at arm\'s length from steel. Point its top edge at the centre of the ' + t + '.', onDone: (b) => set(b), onCancel: run ? () => { const b = A.block(w.id); if (b) directionSheet(b, PL.fromHouse(A.state.res.W, b), run); else if (run.stop) run.stop(); } : null }); } }, ic('compass', 20), 'Use the phone\'s compass'),
        h('button', { class: 'bt tn bl', onclick: () => pad({ back: api, kind: 'num', unit: '°', title: 'Direction, degrees from north', sub: 'East is 90, south 180, west 270.', value: Math.round(fh.bearing), min: 0, max: 359.9, onDone: (v) => { if (run) { kept = true; api.close(); } set(v); } }) }, ic('pencil', 20), 'Enter degrees'),
        run ? h('button', { class: 'bt gy bl', data: { act: 'skip' }, onclick: () => { kept = true; api.close(); run.skip(); } }, 'Skip') : null),
      h('div', { class: 'nt gold' }, h('span', { html: icon('info', 18) }), h('span', { text: 'Measured from the centre of the roof. Steel near the phone (a tank stand, a railing, a car below) deflects a phone compass by 10° or more.' })),
      h('div', { class: 'acts pad' }, h('button', { class: 'bt tn bl', onclick: () => { api.close(); RP.trainui.measure(); } }, ic('info', 20), 'How to measure')),
    ] });
  }
  function typeDist(w, d, run) {
    pad({ run, dim: () => dimDist(w, d), title: (d.inside ? 'From wall ' : 'Gap to wall ') + (d.i + 1), sub: d.inside ? 'From the inside face of the wall to the nearest side of the ' + RP.plan.low(w.label) + '.' : 'From the wall of the house to the nearest side of the ' + RP.plan.low(w.label) + '.', value: Math.max(0, d.d), min: 0, max: 100000,
      check: fitCheck(w, Math.max(0, Math.round(d.d)), (x, p, v) => { const mv = v - d.d, nn = d.inside ? [-d.e.n[0], -d.e.n[1]] : d.e.n; PL.moveBy(p, [w.id].concat(PL.descendants(p, w.id)), nn[0] * mv, nn[1] * mv); }),
      onDone: (v) => {
      const move = v - d.d;
      const n = d.inside ? [-d.e.n[0], -d.e.n[1]] : d.e.n;
      A.change((p) => {
        const ids = [w.id].concat(PL.descendants(p, w.id));
        PL.moveBy(p, ids, n[0] * move, n[1] * move);
        const b = p.blocks.find((x) => x.id === w.id);
        b.m = Object.assign({}, b.m, { pos: 1 });
      });
      if (run && run.then) setTimeout(run.then, 120);
    } });
  }
  /* the parapet: one height for all walls, and any wall its own (or none). 6.3.1: the sheet stays open
     under the number pad of a row and comes back with the new value (it is drawn from the block as it is
     now), so the next row can be set; Remove parapet and the X close it. */
  function parapet(w0) {
    const id = w0.id, label = RP.plan.low(w0.label);
    sheet({ title: 'Parapet, ' + label, sub: 'Set one height for all walls, or a height per wall.', content: (api) => {
      const w = A.block(id) || w0, b = w.b, n = w.poly.length;
      const edges = w.par ? w.par.edges : null, all = (b.par && b.par.h) || 0, tAll = (b.par && b.par.t) || A.S.parapetT;
      const setAll = (fn) => setBlock(id, (y) => { y.par = Object.assign({ h: A.S.parapetH, t: A.S.parapetT }, y.par || {}); fn(y.par); y.m = Object.assign({}, y.m, { par: 1 }); });
      const wallH = (i) => (edges ? edges[i].h : 0);
      const out = [h('div', { class: 'g' },
        h('button', { class: 'kv', onclick: () => pad({ back: api, title: 'Parapet height, all walls', sub: 'Roof surface to the top of the parapet.', usual: [300, 1500], usualName: 'a parapet height', value: all || A.S.parapetH, min: 50, max: 3000, presets: [600, 900, 1050].map((x) => ({ label: U.mm(x) + ' · ' + U.ft(x), value: x })), onDone: (x) => setAll((par) => { par.h = x; delete par.hs; }) }) }, h('span', { class: 'k', text: 'All walls' }), h('span', { class: 'vv', text: w.par ? (w.par.same ? A.lenText(w.par.h) : 'Varies') : 'None' })),
        h('button', { class: 'kv', onclick: () => pad({ back: api, title: 'Parapet thickness', sub: 'Plastered brick: about 150 (half brick) or 250 (full brick).', value: tAll, min: 50, max: 600, presets: [115, 130, 150, 230, 250].map((x) => ({ label: U.mm(x), value: x })), onDone: (x) => setAll((par) => { par.t = x; delete par.ts; }) }) }, h('span', { class: 'k', text: 'Thickness' }), h('span', { class: 'vv', text: U.mm(tAll) + ' mm' })))];
      if (b.pts) {
        out.push(h('div', { class: 'lbl', text: 'Per wall' }));
        out.push(h('div', { class: 'g' }, w.poly.map((_, i) => h('button', { class: 'kv', onclick: () => pad({ back: api, title: 'Parapet on wall ' + (i + 1), usual: [300, 1500], usualName: 'a parapet height', sub: 'Wall ' + (i + 1) + ', ' + U.mm(Math.round(G.edge(w.poly, i).len)) + ' mm long. Wall numbers are shown in Shape mode.', value: wallH(i) || all || A.S.parapetH, min: 50, max: 3000, presets: [{ label: 'No parapet', value: 0 }, { label: 'Same as all walls', value: -1 }].concat([600, 700, 900, 1050].map((x) => ({ label: U.mm(x), value: x }))), onDone: (x) => setAll((par) => {
          const hs = Array.isArray(par.hs) && par.hs.length === n ? par.hs.slice() : new Array(n).fill(null);
          hs[i] = x === -1 ? null : x;
          if (hs.every((v) => v == null)) delete par.hs; else par.hs = hs;
        }) }) }, h('span', { class: 'k', text: 'Wall ' + (i + 1) + ' · ' + U.mm(Math.round(G.edge(w.poly, i).len)) + ' long' }), h('span', { class: 'vv', text: wallH(i) > 0 ? U.mm(wallH(i)) + ' mm' : 'None' })))));
      }
      out.push(h('div', { class: 'acts pad', style: { marginTop: '12px' } }, h('button', { class: 'bt gy bl', onclick: () => { api.close(); setBlock(id, (x) => { x.par = null; }); } }, 'Remove parapet')));
      return out;
    } });
  }
  /* a chajja: a thin slab out from the top of a wall, on any side or sides of any building. 6.3.1: as the
     parapet, the sheet stays open under its number pads and its wall chips, with the new values. */
  function chajja(w0) {
    const id = w0.id, label = RP.plan.low(w0.label);
    sheet({ title: 'Chajja, ' + label, sub: 'A slab projecting from the wall. It casts shade, and structures must clear it.', content: (api) => {
      const w = A.block(id) || w0, b = w.b, n = w.poly.length, c = b.ch || {};
      const has = (i) => c.out > 0 && (!Array.isArray(c.es) || c.es.length !== n || !!c.es[i]);
      const set = (fn) => setBlock(id, (y) => { y.ch = Object.assign({ out: 600, t: 100, down: 0 }, y.ch || {}); fn(y.ch); if (!(y.ch.out > 0)) y.ch = null; });
      return [
        h('div', { class: 'g' },
          h('button', { class: 'kv', onclick: () => pad({ back: api, title: 'Chajja projection', sub: 'Measured from the outer face of the wall.', value: c.out || 600, min: 50, max: 3000, presets: [300, 450, 600, 900].map((x) => ({ label: U.mm(x), value: x })), onDone: (x) => set((ch) => { ch.out = x; }) }) }, h('span', { class: 'k', text: 'Projection' }), h('span', { class: 'vv', text: c.out > 0 ? U.mm(c.out) + ' mm' : 'None' })),
          h('button', { class: 'kv', onclick: () => pad({ back: api, title: 'Chajja thickness', value: c.t || 100, min: 30, max: 600, onDone: (x) => set((ch) => { ch.t = x; }) }) }, h('span', { class: 'k', text: 'Thickness' }), h('span', { class: 'vv', text: U.mm(c.t || 100) + ' mm' })),
          h('button', { class: 'kv', onclick: () => pad({ back: api, title: 'Drop below the top of the ' + label, sub: '0 if the chajja is level with the roof slab.', value: c.down || 0, min: 0, max: 20000, onDone: (x) => set((ch) => { ch.down = x; if (x > 0) delete ch.pe; }) }) }, h('span', { class: 'k', text: 'Drop below roof level' }), h('span', { class: 'vv', text: U.mm(c.down || 0) + ' mm' }))),
        h('div', { class: 'lbl', text: 'Walls' }),
        h('div', { class: 'chips' }, [h('button', { class: 'chip' + (c.out > 0 && !Array.isArray(c.es) ? ' on' : ''), text: 'All walls', onclick: () => { set((ch) => { delete ch.es; }); api.refresh(); } })].concat(
          w.poly.map((_, i) => h('button', { class: 'chip' + (has(i) && Array.isArray(c.es) ? ' on' : ''), text: 'Wall ' + (i + 1), onclick: () => { set((ch) => { const es = Array.isArray(ch.es) && ch.es.length === n ? ch.es.slice() : new Array(n).fill(false); es[i] = !es[i]; ch.es = es; if (!es.some(Boolean)) ch.out = 0; }); api.refresh(); } })))),
        h('div', { class: 'acts pad', style: { marginTop: '12px' } }, h('button', { class: 'bt gy bl', onclick: () => { api.close(); setBlock(id, (x) => { x.ch = null; }); } }, 'Remove chajja')),
        h('p', { class: 'hint', text: 'Wall numbers are shown in Shape mode. Wall 1 is the front.' }),
      ];
    } });
  }
  /* 6.10: the door of a mumty (Bharat, 10 Dec 2026: "either we can rotate mumty or move it's gate ... and that gate opens
     if the structure is near that we can see like if it is opening or not"): its wall, its place on it, its width, which
     way it opens and where its hinges are. The floor it sweeps is drawn on the roof while the mumty is picked, red when
     something stands in the way; the checks say what. */
  function doorSheet(w0) {
    const id = w0.id;
    // 6.11: the door's swing is drawn while this sheet is open (and whenever something stands in its way)
    A.state.doorOpen = id;
    A.redraw();
    sheet({ title: 'Door of the ' + RP.plan.low(w0.label), sub: 'The door from the stairs to the roof. Its swing area is kept clear of the structure, the panels and rooftop objects.', onClose: () => { if (A.state.doorOpen === id) { A.state.doorOpen = null; A.redraw(); } }, content: (api) => {
      const st = A.state, w = A.block(id) || w0, D = PL.doorOf(w, st.res.W);
      if (!D) return [h('p', { class: 'hint', text: 'This mumty has no wall long enough for a door.' })];
      const e = D.e, blocked = (st.res.issues || []).find((i) => i.ref && i.ref.door && i.ref.block === id);
      // the door as it stands now, kept on the mumty with the change
      const set = (fn) => setBlock(id, (y) => { y.door = Object.assign({ wall: D.wall, at: Math.round(D.at), w: D.w, out: D.out, hinge: D.hinge }, y.door || {}); fn(y.door); });
      const kv = (k, v, fn) => h('button', { class: 'kv', onclick: fn }, h('span', { class: 'k', text: k }), h('span', { class: 'vv', text: v }));
      const chip = (label, on, fn) => h('button', { class: 'chip' + (on ? ' on' : ''), text: label, onclick: () => { fn(); api.refresh(); } });
      return [
        h('div', { class: 'nt ' + (blocked ? 'red' : 'mint'), text: blocked ? blocked.text : D.out ? 'Door swing area clear.' : 'The door opens into the mumty.' }),
        h('div', { class: 'lbl', text: 'Wall and orientation' }),
        h('div', { class: 'chips' }, w.poly.map((_, i) => { const f = G.edge(w.poly, i); return f.len >= 1000 ? chip('Wall ' + (i + 1) + ' · ' + RP.sun.compass(PL.bearingOf(st.res.W, f.n)), D.wall === i, () => set((d) => { d.wall = i; d.at = null; })) : null; })),
        h('div', { class: 'g' },
          kv('From the corner', U.mm(Math.round(D.at)) + ' mm', () => pad({ back: api, title: 'Door from the corner', sub: 'Facing the door from the roof: from the left corner of wall ' + (D.wall + 1) + ' (' + U.mm(Math.round(e.len)) + ' mm long) to the door frame.', value: Math.round(D.at), min: 0, max: Math.max(0, Math.round(e.len - D.w)), onDone: (x) => set((d) => { d.at = x; }) })),
          kv('Width', U.mm(D.w) + ' mm', () => pad({ back: api, title: 'Door width', sub: 'The opening, frame to frame.', value: D.w, min: RP.plan.DOOR.min, max: Math.max(RP.plan.DOOR.min, Math.round(e.len - 100)), presets: [750, 900, 1000, 1200].map((x) => ({ label: U.mm(x), value: x })), onDone: (x) => set((d) => { d.w = x; }) }))),
        h('div', { class: 'lbl', text: 'Opens' }),
        h('div', { class: 'chips' }, chip('Out onto the roof', D.out, () => set((d) => { d.out = true; })), chip('Into the mumty', !D.out, () => set((d) => { d.out = false; }))),
        h('div', { class: 'lbl', text: 'Hinge side, facing the door from the roof' }),
        h('div', { class: 'chips' }, chip('Left', D.hinge === 'l', () => set((d) => { d.hinge = 'l'; })), chip('Right', D.hinge === 'r', () => set((d) => { d.hinge = 'r'; }))),
        h('p', { class: 'hint', text: D.out ? 'The door swing area is shown on the roof while this sheet is open: green when clear, red when obstructed. Afterwards it is shown only when obstructed.' : 'A door opening into the mumty needs no roof space.' }),
      ];
    } });
  }
  function turnPad(w) {
    const base = G.angDeg(G.edge(w.poly, 0).d);
    const P = w.parent ? A.block(w.parent) : null;
    const wall = P ? G.angDeg(G.edge(P.inner, 0).d) : 0;
    // 6.14.1: a turn that would leave it past a wall or in another's place is tried with the thing moved by up to 600;
    // if that does not fit either, it is not turned and the reason is said
    const tryTurn = (deg) => {
      const ids = [w.id].concat(PL.descendants(A.state.plan, w.id));
      if (PL.misfit(A.state.res.W, w)) return { ok: true, d: [0, 0] };
      const q = PL.clone(A.state.plan);
      PL.turnBy(q, ids, w.c, (deg * Math.PI) / 180);
      const W2 = PL.world(q, A.S), w2 = W2.by.get(w.id), bad = PL.misfit(W2, w2);
      if (!bad) return { ok: true, d: [0, 0] };
      const d = bad.kid ? null : PL.freeSpot(W2, PL.wallsOf(w2).map((v) => v.slice()), w2.parent, ids, { room: !!w.k.room, wallsOnly: PL.soft(w), step: 50 });
      return d && Math.hypot(d[0], d[1]) <= 600 ? { ok: true, d } : { ok: false, why: PL.misfitText(bad, { short: true }) };
    };
    const turn = (deg) => {
      const r = tryTurn(deg);
      // 6.14.2: the refusal is said in the card, not by a message that flashes
      if (!r.ok) { say(w, 'Does not fit when rotated ' + Math.round(deg) + '°: ' + r.why + '.', 'turn'); return; }
      A.change((p) => { const ids = [w.id].concat(PL.descendants(p, w.id)); PL.turnBy(p, ids, w.c, (deg * Math.PI) / 180); if (r.d[0] || r.d[1]) PL.moveBy(p, ids, r.d[0], r.d[1]); });
    };
    pad({ kind: 'num', unit: '°', title: 'Rotate the ' + RP.plan.low(w.label), sub: 'Degrees, anticlockwise. Or drag the rotation handle in the view.', value: 0, min: -360, max: 360, check: (v) => { if (!v) return ''; const r = tryTurn(v); return r.ok ? '' : 'Does not fit when rotated ' + Math.round(v) + '°: ' + r.why; }, presets: [
      { label: '+90°', value: 90 }, { label: '−90°', value: -90 }, { label: 'Square to the walls', value: 'sq' },
    ], onDone: (v) => { if (v === 'sq') { let d = G.norm180(wall - base); while (d > 45) d -= 90; while (d < -45) d += 90; turn(d); } else if (v) turn(v); } });
  }
  function copy(w) {
    let id = null;
    // beside the original: across its width, or on the ground right next to it
    const e0 = w.b.pts ? G.edge(G.ccw(w.b.pts), 0) : { d: [1, 0], len: w.b.d || 1000 };
    let shift0 = [e0.d[0] * (e0.len + (w.parent ? 300 : 0)), e0.d[1] * (e0.len + (w.parent ? 300 : 0))];
    // 6.14.1: on a roof the copy stands beside the original, on the first side that has the room (300 apart), else in
    // the free place nearest to that; with none, nothing is copied (it landed across the wall before)
    if (w.parent && (!PL.soft(w) || PL.walled(w))) {
      const W = A.state.res.W, foot = PL.wallsOf(w), o = { room: !!w.k.room, wallsOnly: PL.soft(w), step: 100, clear: [{ poly: foot, w }] };
      const at = (s) => foot.map((v) => [v[0] + s[0], v[1] + s[1]]);
      const span = (d) => { let lo = Infinity, hi = -Infinity; for (const v of w.poly) { const t = v[0] * d[0] + v[1] * d[1]; lo = Math.min(lo, t); hi = Math.max(hi, t); } return hi - lo; };
      const sides = [e0.d, [-e0.d[0], -e0.d[1]], [-e0.d[1], e0.d[0]], [e0.d[1], -e0.d[0]]].map((d) => { const L = span(d) + 300; return [Math.round(d[0] * L), Math.round(d[1] * L)]; });
      let found = sides.find((s) => !PL.clash(W, at(s), w.parent, [], o)) || null;
      if (!found) { const d = PL.freeSpot(W, at(shift0), w.parent, [], o); if (d) found = [shift0[0] + d[0], shift0[1] + d[1]]; }
      if (!found) { say(w, 'No free space on ' + w.where + ' for a duplicate of ' + PL.theName(w.label) + '.', 'copy'); return; }
      shift0 = found;
    }
    A.change((p) => {
      const ids = [w.id].concat(PL.descendants(p, w.id));
      const map = new Map();
      const src = p.blocks.filter((b) => ids.includes(b.id));
      const shift = shift0;
      for (const b of src) { const c = PL.clone(b); c.id = PL.newId(p, 'b'); map.set(b.id, c.id); p.blocks.push(c); }
      for (const b of p.blocks) if (map.has(b.id) === false && [...map.values()].includes(b.id)) { /* new */ }
      for (const [oldId, newId] of map) {
        const c = p.blocks.find((x) => x.id === newId);
        if (c.on && map.has(c.on)) c.on = map.get(c.on);
        if (c.pts) c.pts = c.pts.map((v) => [Math.round(v[0] + shift[0]), Math.round(v[1] + shift[1])]);
        else { c.cx = Math.round(c.cx + shift[0]); c.cy = Math.round(c.cy + shift[1]); }
        if (oldId === w.id) id = newId;
      }
      for (const t of p.tables.filter((x) => ids.includes(x.on) && x.ours === false)) {
        const c = PL.clone(t); c.id = PL.newId(p, 't'); c.on = map.get(t.on); c.cx = Math.round(c.cx + shift[0]); c.cy = Math.round(c.cy + shift[1]); p.tables.push(c);
      }
    }, { keepPanels: true });
    if (id) A.select({ kind: 'block', id });
  }
  async function del(w) {
    const kids = PL.descendants(A.state.plan, w.id);
    if (w.id === (A.state.res.W.house || {}).id && !(await confirm({ title: 'Delete the house?', text: 'All objects on it will also be deleted: ' + (kids.length ? kids.length + ' blocks and ' : '') + 'the panels.', yes: 'Delete', danger: true }))) return;
    A.change((p) => {
      const ids = [w.id].concat(kids);
      p.blocks = p.blocks.filter((b) => !ids.includes(b.id));
      p.tables = p.tables.filter((t) => !ids.includes(t.on));
    });
    A.select(null);
    toast(w.label + ' deleted. Undo to restore.');
  }

  /* ---------- the direction, the floor height ---------- */
  B.direction = function (run) {
    const p = A.state.plan;
    const pts = [['N', 0], ['NE', 45], ['E', 90], ['SE', 135], ['S', 180], ['SW', 225], ['W', 270], ['NW', 315]];
    // 6.17.4, in a run (To measure, Start): the facing taken is kept and the next number opens
    run = run && run.then ? run : null;
    let kept = false;
    const setFaces = (v, how) => { setFacesNow(v, how); if (run) setTimeout(run.then, 200); };
    sheet({ title: 'House facing', sub: (run ? runWord(run) + '. ' : '') + 'Direction the front of the house (wall 1, gate side) faces.', onClose: () => { if (run && !kept && run.stop) run.stop(); }, content: (api) => [
      h('div', { class: 'dirs' }, pts.map(([n, b]) => h('button', { class: 'chip' + (p.site.faces === b ? ' on' : ''), text: n, onclick: () => { kept = true; api.close(); setFaces(b, 'chip'); } }))),
      // 6.15.1 (the seventh paper, P2): a chip is a start, 45° wide; the facing stays to measure until typed or measured
      h('p', { class: 'hint', style: { margin: '6px 16px 0' }, text: 'A direction chip is accurate to 22.5° and remains under To measure. Counted as measured: a shadow on the roof, the compass, degrees entered, or the satellite image.' }),
      h('div', { class: 'acts pad', style: { marginTop: '14px' } },
        // 6.16.0: by the sun, from a shadow on the roof: no sensor, and steel does not disturb it
        h('button', { class: 'bt f bl', data: { act: 'sunface' }, onclick: () => { const H = A.state.res && A.state.res.W.house; if (!H) return; kept = true; api.close(); RP.tools.sunFacing({ poly: H.poly, faces: p.site.faces, location: A.S.location, onDone: (v) => setFaces(v, 'sun'), onCancel: run ? () => B.direction(run) : null }); } }, ic('sun', 20), 'By the sun, from a shadow'),
        h('button', { class: 'bt tn bl', onclick: () => { kept = true; api.close(); RP.tools.compass({ onDone: (v) => setFaces(v, 'compass'), onCancel: run ? () => B.direction(run) : null }); } }, ic('compass', 20), 'Use the phone\'s compass'),
        // the degrees are the choice made: Done closes both; Back from the pad comes back to the directions
        h('button', { class: 'bt tn bl', onclick: () => pad({ back: api, kind: 'num', unit: '°', title: 'House facing, degrees from north', sub: 'East is 90, south 180, west 270.', value: p.site.faces == null ? 180 : p.site.faces, min: 0, max: 359.9, onDone: (v) => { kept = true; api.close(); setFaces(v, 'typed'); } }) }, ic('pencil', 20), 'Enter degrees')),
      run ? h('div', { class: 'acts pad' }, h('button', { class: 'bt gy bl', data: { act: 'skip' }, onclick: () => { kept = true; api.close(); run.skip(); } }, 'Skip')) : null,
      h('div', { class: 'nt gold' }, h('span', { html: icon('info', 18) }), h('span', { text: 'A phone compass near steel or a car can deviate by 10°. A shadow matched on the roof is accurate to about 2°, as is a satellite image with north at the top: Satellite image, then North is up.' })),
    ] });
  };
  // 6.15.1: how the facing was taken (site.facesHow): 'chip', 'compass', 'typed', 'picture', 'sun' (6.16.0); a chip stays to measure
  function setFacesNow(b, how) { A.change((p) => { p.site.faces = Math.round(G.norm360(b) * 10) / 10; p.site.facesHow = how || 'typed'; }, { placeAgain: true }); }
  const setFaces = setFacesNow;
  B.setFaces = setFaces;
  /* 6.3.2: the floor height of this plan, ours and the neighbours (before 6.3.2 this changed App
     settings, and so every plan on the phone); a new plan takes it from App settings, Buildings */
  B.floorHeight = function () {
    const cur = A.floorH();
    pad({ title: 'Floor height of this plan', sub: 'Applies to every building entered in floors: the house and the neighbouring buildings.', value: cur, min: 2000, max: 6000, usual: [2700, 4200], usualName: 'a floor height', presets: FLOOR_PRESETS(cur),
      onDone: (v) => { if (v !== cur) A.change((p) => { p.floorH = v; }); } });
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);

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
      h('button', { class: 'cd' + (faces == null ? ' ask' : ''), onclick: B.direction }, h('small', { text: 'House facing' }), h('b', { text: faces == null ? 'Not set' : Math.round(faces) + '° ' + RP.sun.compass(faces) })),
      h('button', { class: 'cd', onclick: () => RP.picture.menu() }, h('small', { text: 'Map picture' }), h('b', { text: p.picture ? (p.picture.show === false ? 'Hidden' : 'On') : 'Add' })),
      h('button', { class: 'cd', onclick: () => RP.picture.startTrace() }, h('small', { text: 'Trace' }), h('b', { text: 'Buildings' })),
      h('button', { class: 'cd', onclick: () => B.floorHeight() }, h('small', { text: 'Floor height' }), h('b', { text: U.mm(A.floorH()) }))));
    const tile = (w) => h('button', { class: 'tile', onclick: () => A.select({ kind: 'block', id: w.id }) }, ic(w.k.icon || 'cube', 22), h('span', { text: w.label }), h('small', { class: 'num', text: w.shape === 'zone' || w.shape === 'hole' ? U.mm(Math.round(Math.sqrt(w.area))) : U.mm(w.h) }));
    const ours = W.list.filter((w) => w.own), around = W.list.filter((w) => !w.own);
    // 6.3.2: existing panels are listed with what is around (a tap opens them in the Solar tab)
    const theirs = res.tables.filter((g) => !g.ours);
    t.appendChild(h('div', { class: 'tlbl', text: 'Our house' }));
    t.appendChild(h('div', { class: 'row tiles' }, ours.map(tile)));
    t.appendChild(h('div', { class: 'tlbl', text: around.length || theirs.length ? 'Around' : 'Around: nothing yet' }));
    if (around.length || theirs.length) t.appendChild(h('div', { class: 'row tiles' }, around.map(tile), theirs.map(RP.solarui.theirTile)));
    t.appendChild(h('p', { class: 'hint', html: '<b>Tap</b> a block to pick it. <b>Hold</b> a block to move it. <b>Add</b> puts a new block where you look.' }));
  };

  /* ---------- adding ---------- */
  const GROUPS = [
    ['House', ['floor', 'part', 'room', 'mumty', 'wall', 'chajja', 'balcony', 'gate2', 'gate1']],
    ['On the roof', ['duct', 'tank', 'stand', 'ac', 'heater', 'dish', 'shed', 'pots', 'free', 'box']],
    ['Around', ['neighbour', 'nmumty', 'tree', 'tower', 'pole', 'ohtank', 'hoarding']],
    ['Solar', ['table', 'theirs']],
  ];
  const LABEL = { nmumty: 'Neighbour with mumty', table: 'Our panels', theirs: 'Existing panels', gate2: 'Double gate', gate1: 'Single door gate' };
  B.addSheet = function () {
    sheet({ title: 'Add a block', sub: 'Added at the centre of the view. Drag it onto any block.', content: (api) => GROUPS.map(([name, kinds]) => [
      h('div', { class: 'lbl', text: name }),
      h('div', { class: 'chips' }, kinds.map((k) => h('button', { class: 'chip', data: { kind: k }, onclick: () => { api.close(); B.add(k); } }, ic((K[k] && K[k].icon) || (k === 'nmumty' ? 'house' : /^gate/.test(k) ? 'gate' : 'panel'), 16), LABEL[k] || K[k].label))),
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
    if (!best) { toast('The walls are too short for a ' + k.label.toLowerCase() + '.'); return; }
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
  B.add = function (kind) {
    if (kind === 'table') return RP.solarui.addTable();
    if (kind === 'theirs') return RP.solarui.addTable(true);
    if (kind === 'gate2' || kind === 'gate1') return addOnWall('gate', kind === 'gate1' ? 1 : 2);
    if (K[kind] && K[kind].wall) return addOnWall(kind);
    const W = A.state.res.W;
    const { on, at } = target(kind === 'nmumty' ? 'neighbour' : kind);
    let id = null;
    A.change((p) => {
      const P = on ? W.by.get(on) : null;
      const a = P ? Math.atan2(G.edge(P.inner, 0).d[1], G.edge(P.inner, 0).d[0]) : 0;
      const real = kind === 'nmumty' ? 'neighbour' : kind;
      const b = PL.makeBlock(p, real, at, { on, a });
      if (kind === 'floor' && P && P.b.pts) { b.pts = G.round(P.inner.map((v) => v.slice())); }
      else if (P) fitIn(p, b, P);
      if (!P && K[real] && K[real].group === 'around' && real !== 'neighbour') clearOf(W, b);
      else if (!P && b.pts) clearSpot(W, b);
      // 6.5: never in the space of another solid thing on the same surface: the free place nearest to it
      if (kind !== 'floor') freePlace(W, b, P, kind === 'nmumty');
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
    if (id) { A.state.tab = 'build'; A.select({ kind: 'block', id }); RP.edit.buzz(10); }
  };

  /* ---------- the card of the picked block ---------- */
  function cell(label, value, onclick, cls) {
    return h('button', { class: 'cd' + (cls ? ' ' + cls : ''), onclick }, h('small', { text: label }), typeof value === 'string' ? h('b', { text: value }) : value);
  }
  const lenCell = (label, mm, measured, onclick) => cell(label, A.len(mm), onclick, measured === false ? 'ask' : '');
  function setBlock(id, fn, o) { A.change((p) => { const b = p.blocks.find((x) => x.id === id); if (b) fn(b, p); }, o); }

  B.card = function (t, w) {
    const st = A.state, b = w.b, k = w.k, W = st.res.W;
    if (st.mode === 'draw') { if (RP.draw.on()) { RP.draw.tray(t); return; } st.mode = null; }
    const host = b.att && w.parent ? W.by.get(w.parent) : null, wo = host && b.pts ? PL.wallOf(host.poly, b.pts) : null;
    const head = h('div', { class: 'selhead' },
      h('span', { class: 'it soft', html: icon(k.icon || 'cube', 18) }),
      h('div', { class: 'm' }, h('b', { text: w.label }), h('span', { text: wo ? 'Wall ' + (wo.i + 1) + ' of ' + PL.theName(host.label) : 'on ' + w.where + (w.own ? '' : ' · theirs') })),
      h('button', { class: 'cb gray', 'aria-label': 'Done', html: icon('x', 18, 2.4), onclick: () => A.select(null) }));
    t.appendChild(head);
    if (st.mode === 'shape') { shapeTray(t, w); return; }
    if (wo && w.kind === 'gate') { gateCard(t, w, host, wo); return; }
    if (wo) { wallCard(t, w, host, wo); return; }
    const cells = [];
    // the way the house faces sits on the house itself, where it is looked for
    if (W.house && w.id === W.house.id) { const f = st.plan.site.faces; cells.push(cell('House facing', f == null ? 'Not set' : Math.round(f) + '° ' + RP.sun.compass(f), B.direction, f == null ? 'ask' : '')); }
    const m = b.m || {};
    const rect = b.pts && PL.isRect(b.pts);
    if (w.kind === 'hoarding' && rect) { hoardingCard(t, w, cells); return; }
    if (b.pts) {
      const pts = G.ccw(b.pts);
      if (rect) {
        cells.push(lenCell(w.shape === 'hole' ? 'Opening' : 'Length', G.edge(pts, 0).len, !!m.e0, () => typeSide(w, 0)));
        cells.push(lenCell('Width', G.edge(pts, 1).len, !!m.e1, () => typeSide(w, 1)));
      } else {
        cells.push(cell('Shape', pts.length + ' walls', () => A.setMode('shape')));
        cells.push(cell('Area', h('b', { class: 'num', text: (w.area / 1e6).toFixed(1) + ' m²' }), () => A.setMode('shape')));
      }
    } else cells.push(lenCell(w.shape === 'tree' ? 'Crown' : w.shape === 'tower' ? 'Base' : 'Diameter', b.d, !!m.d, () => pad({ title: (w.shape === 'tree' ? 'Crown width, ' : w.shape === 'tower' ? 'Base width, ' : 'Diameter of the ') + w.label.toLowerCase(), sub: w.shape === 'tower' ? 'Leg to leg at the ground, or the width of the pole.' : 'Across, outside to outside.', value: b.d, min: 20, max: 60000, onDone: (v) => setBlock(b.id, (x) => { x.d = v; x.m = Object.assign({}, x.m, { d: 1 }); }) })));
    if (w.shape !== 'zone' && w.shape !== 'hole') {
      const fl = b.floors ? floorsWord(b.floors) + ' · ' : '';
      cells.push(cell('Height', h('span', { class: 'ln' }, h('b', { class: 'num', text: fl + U.mm(w.h) }), A.S.feet !== 'pad' ? h('small', { class: 'num', text: U.ft(w.h) }) : null), () => typeHeight(w), m.h || b.how === 'tape' || b.how === 'laser' || b.how === 'typed' ? '' : 'ask'));
    }
    if (w.shape === 'hole') {
      cells.push(cell('Cover', ({ tattar: 'Tattar', tin: 'Tin sheet', open: 'Open' })[b.cover || 'tattar'] || 'Tattar', () => pick({ title: 'Cover of the duct', sub: 'On a tattar or a tin sheet the legs of the structure may stand. An open duct keeps them off.', options: [['tattar', 'Tattar (grill on top)'], ['tin', 'Tin sheet'], ['open', 'Open, nothing on it']].map(([v, l]) => ({ label: l, value: v, on: (b.cover || 'tattar') === v })), onPick: (v) => setBlock(b.id, (x) => { x.cover = v; }) })));
      cells.push(lenCell('Kerb', b.kerb || 0, true, () => pad({ title: 'Kerb round the duct', sub: 'A low wall round the opening, if there is one. 0 when it is flush with the roof.', value: b.kerb || 0, min: 0, max: 2000, onDone: (v) => setBlock(b.id, (x) => { x.kerb = v; }) })));
    }
    if (w.kind === 'tank' || w.kind === 'stand') cells.push(cell('Litres', String(b.litres || 1000), () => pick({ title: 'Tank size', options: Object.keys(PL.LITRES).map((l) => ({ label: l + ' litres', sub: U.mm(PL.LITRES[l][0]) + ' across, ' + U.mm(PL.LITRES[l][1]) + ' high', value: +l, on: +l === (b.litres || 1000) })), onPick: (v) => setBlock(b.id, (x) => { x.litres = v; x.d = PL.LITRES[v][0]; x.h = PL.LITRES[v][1]; }) })));
    if (w.shape === 'tree') {
      const T0 = PL.TREES, form = T0[b.form] ? b.form : 'round', leaves = PL.LEAVES[b.leaves] ? b.leaves : 'dense';
      cells.push(lenCell('Trunk', b.trunk == null ? 2500 : b.trunk, true, () => pad({ title: 'Trunk to the first branches', sub: 'Height where the leaves begin. 0 if they begin at the ground.', value: b.trunk == null ? 2500 : b.trunk, min: 0, max: 30000, onDone: (v) => setBlock(b.id, (x) => { x.trunk = v; }) })));
      cells.push(cell('Shape', T0[form].short, () => pick({ title: 'Tree shape', sub: 'The shape decides the shadow. Height, crown width and trunk can be typed after.', options: Object.keys(T0).map((k) => ({ label: T0[k].label, value: k, on: k === form })), onPick: (v) => setBlock(b.id, (x) => { x.form = v; const hh = x.h || 7000; x.trunk = Math.round((hh * T0[v].trunk) / 50) * 50; if (!(x.m && x.m.d)) x.d = Math.round((hh * T0[v].d) / 100) * 100; }) })));
      cells.push(cell('Leaves', leaves === 'dense' ? 'Dense' : 'Thin', () => pick({ title: 'Leaves', sub: 'A dense crown stops about 85% of the direct sun, a thin or bare one about 45%.', options: Object.keys(PL.LEAVES).map((k) => ({ label: PL.LEAVES[k].label, value: k, on: k === leaves })), onPick: (v) => setBlock(b.id, (x) => { x.leaves = v; }) })));
    }
    if (w.shape === 'tower') {
      const form = PL.TOWERS[b.form] ? b.form : 'lattice', t = PL.towerOf(b, w.h);
      cells.push(cell('Type', form === 'lattice' ? 'Lattice' : 'Single pole', () => pick({ title: 'Tower type', sub: 'A lattice casts a thin net of shadow, counted as a quarter shade. A single pole casts a full, narrow shadow.', options: Object.keys(PL.TOWERS).map((k) => ({ label: PL.TOWERS[k].label, value: k, on: k === form })), onPick: (v) => setBlock(b.id, (x) => { x.form = v; if (v === 'mono') { x.d = Math.min(x.d || 3000, 900); x.top = Math.round(x.d * 0.5); } else { x.d = Math.max(x.d || 0, 2000); x.top = 900; } }) })));
      cells.push(lenCell('Top', t.top, true, () => pad({ title: 'Width at the top', value: t.top, min: 100, max: 10000, onDone: (v) => setBlock(b.id, (x) => { x.top = v; }) })));
    }
    whereCells(w, cells);
    if (k.lift || b.lift) cells.push(lenCell('Lift', b.lift || 0, true, () => pad({ title: 'Lift above what it stands on', sub: 'A chajja over a door, a tank on a stand.', value: b.lift || 0, min: 0, max: 30000, onDone: (v) => setBlock(b.id, (x) => { x.lift = v; }) })));
    if (w.shape === 'prism' && (k.room || w.kind === 'balcony' || w.kind === 'wall')) cells.push(cell('Parapet', w.par ? (w.par.same ? A.len(w.par.h) : 'Per wall') : 'Off', () => parapet(w)));
    if (w.shape === 'prism' && k.room && b.pts) cells.push(cell('Chajja', b.ch && b.ch.out > 0 ? h('span', { class: 'ln' }, h('b', { class: 'num', text: U.mm(b.ch.out) }), h('small', { text: Array.isArray(b.ch.es) && b.ch.es.length === b.pts.length ? b.ch.es.filter(Boolean).length + (b.ch.es.filter(Boolean).length === 1 ? ' wall' : ' walls') : 'all walls' })) : 'Off', () => chajja(w)));
    // 6.10: the door of a mumty: its wall, where on it, its width, which way it opens
    const door = w.kind === 'mumty' ? PL.doorOf(w, W) : null;
    if (door) cells.push(cell('Door', h('span', { class: 'ln' }, h('b', { text: 'Wall ' + (door.wall + 1) }), h('small', { text: door.out ? 'opens onto the roof' : 'opens in' })), () => doorSheet(w), (st.res.issues || []).some((i) => i.ref && i.ref.door && i.ref.block === w.id) ? 'ask' : ''));
    if (w.own && w.shape === 'prism' && k.room) cells.push(cell('Panels on it', (b.solar != null ? b.solar : k.solar) ? 'Yes' : 'No', () => setBlock(b.id, (x) => { x.solar = !(x.solar != null ? x.solar : k.solar); })));
    t.appendChild(h('div', { class: 'cards' }, cells));
    const acts = [];
    if (b.pts) acts.push(h('button', { class: 'chip', onclick: () => A.setMode('shape') }, ic('pencil', 16), 'Shape'));
    if (b.pts) acts.push(h('button', { class: 'chip', onclick: () => RP.draw.start(w) }, ic('ruler', 16), 'Draw'));
    if (b.pts) acts.push(h('button', { class: 'chip', onclick: () => turnPad(w) }, ic('rotate', 16), 'Turn'));
    acts.push(h('button', { class: 'chip', onclick: () => copy(w) }, ic('copy', 16), 'Copy'));
    acts.push(h('button', { class: 'chip', onclick: () => del(w) }, ic('trash', 16), 'Delete'));
    t.appendChild(h('div', { class: 'row acts2' }, acts));
    moveHint(t, w);
  };
  function moveHint(t, w) {
    const small = w.round || w.area < 1.5e6;
    t.appendChild(h('p', { class: 'hint', html: '<b>Hold</b> the ' + w.label.toLowerCase() + ' and slide to move it.' + (small ? ' Small on the screen, it has a move handle beside it.' : '') }));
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
    const cells = [
      lenCell('Length', wo.L, !!m.e0, () => typeSide(w, 0)),
      lenCell('Projection', wo.P, !!m.e1, () => typeSide(w, 1)),
      balcony ? cell('Floor level', h('span', { class: 'ln' }, h('b', { class: 'num', text: lw + U.mm(level) }), A.S.feet !== 'pad' ? h('small', { class: 'num', text: U.ft(level) }) : null), () => levelPad(w, host, fh, n)) : null,
      balcony ? null : cell('Floor', storeyWord(at.i), () => storeyPick(w, host, fh, n)),
      balcony ? null : lenCell('Height above the floor', at.above, true, () => abovePad(w, host, fh, n)),
      balcony ? cell('Railing', b.par && b.par.h > 0 ? A.len(b.par.h) : 'None', () => railPad(w)) : null,
      lenCell('Slab', w.h, true, () => pad({ title: 'Slab of the ' + w.label.toLowerCase(), sub: 'Its thickness.', value: w.h, min: 50, max: 600, presets: [100, 125, 150].map((x) => ({ label: U.mm(x), value: x })), onDone: (v) => setBlock(w.id, (x) => { if (balcony) x.lift = Math.max(0, (x.lift || 0) + (x.h || w.h) - v); x.h = v; }) })),
      lenCell('From the corner', gap, true, () => alongPad(w, host, wo)),
    ].filter(Boolean);
    t.appendChild(h('div', { class: 'cards' }, cells));
    t.appendChild(h('div', { class: 'row acts2' },
      h('button', { class: 'chip', onclick: () => copy(w) }, ic('copy', 16), 'Copy'),
      h('button', { class: 'chip', onclick: () => del(w) }, ic('trash', 16), 'Delete')));
    t.appendChild(h('p', { class: 'hint', html: '<b>Hold</b> the ' + w.label.toLowerCase() + ' and slide: it moves along the walls of ' + PL.theName(host.label) + ', round the corners, and onto the wall of another building. The arrow sets its height.' }));
  }
  /* 6.7: a gate on the outside of a wall, on the ground: double or single, its width, its height, how far it is
     from the corner; moved along the walls with a finger as a balcony is */
  function gateCard(t, w, host, wo) {
    const b = w.b, m = b.m || {}, two = b.leaves !== 1;
    const gap = Math.max(0, Math.round(Math.min(wo.s - wo.L / 2, wo.e.len - wo.s - wo.L / 2)));
    t.appendChild(h('div', { class: 'cards' },
      cell('Type', two ? 'Double gate' : 'Single door gate', () => pick({ title: 'Type of gate', options: [
        { label: 'Double gate', sub: 'Two leaves, 3,000 wide (10 ft): for a car', icon: 'gate', value: 2, on: two },
        { label: 'Single door gate', sub: 'One leaf, 1,000 wide: for people', icon: 'gate', value: 1, on: !two },
      ], onPick: (v) => setBlock(w.id, (x) => {
        x.leaves = v;
        const host2 = A.block(w.parent), at = PL.wallOf(host2.poly, x.pts), L = v === 1 ? 1000 : 3000;
        x.pts = PL.wallPts(host2.poly, at.i, at.s, Math.min(L, at.e.len - 100), at.P);
      }) })),
      lenCell('Width', wo.L, !!m.e0, () => typeSide(w, 0)),
      lenCell('Height', w.h, !!m.h, () => pad({ title: 'Height of the gate', sub: 'From the ground to its top. 2,100 is 7 ft.', value: w.h, min: 900, max: 6000, presets: [1800, 2100, 2400, 2700].map((x) => ({ label: U.mm(x), value: x, on: x === w.h })), onDone: (v) => setBlock(w.id, (x) => { x.h = v; x.m = Object.assign({}, x.m, { h: 1 }); }) })),
      lenCell('From the corner', gap, true, () => alongPad(w, host, wo))));
    t.appendChild(h('div', { class: 'row acts2' },
      h('button', { class: 'chip', onclick: () => copy(w) }, ic('copy', 16), 'Copy'),
      h('button', { class: 'chip', onclick: () => del(w) }, ic('trash', 16), 'Delete')));
    t.appendChild(h('p', { class: 'hint', html: '<b>Hold</b> the gate and slide: it moves along the walls of ' + PL.theName(host.label) + ' and round the corners. It is drawn only: it takes no space and throws no shade on the roof.' }));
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
    pick({ title: 'Floor of the chajja', sub: 'Its height above that floor stays ' + U.mm(at.above) + ' mm.', options: opts, onPick: (i) => setBlock(w.id, (x) => { x.lift = i * fh + at.above; }) });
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
    pad({ title: 'From the corner, ' + w.label.toLowerCase(), sub: 'From the nearer corner of wall ' + (wo.i + 1) + ' to the end of the ' + w.label.toLowerCase() + '.', value: Math.max(0, Math.round(Math.min(a, z))), min: 0, max: Math.max(0, Math.round(wo.e.len - wo.L)), onDone: (v) => setBlock(w.id, (x) => {
      const s = fromStart ? v + wo.L / 2 : wo.e.len - v - wo.L / 2;
      x.pts = PL.wallPts(host.poly, wo.i, s, wo.L, wo.P);
      x.m = Object.assign({}, x.m, { pos: 1 });
    }) });
  }
  /* 6.3: a hoarding: its board, and the legs it stands on */
  function hoardingCard(t, w, cells) {
    const b = w.b, m = b.m || {}, pts = G.ccw(b.pts), legs = PL.legsOf(w);
    cells.push(lenCell('Board length', G.edge(pts, 0).len, !!m.e0, () => typeSide(w, 0)));
    cells.push(lenCell('Board height', w.h, !!m.h, () => pad({ title: 'Height of the board', sub: 'The board itself, its bottom edge to its top edge.', value: w.h, min: 300, max: 20000, presets: [2400, 3000, 4500, 6000].map((x) => ({ label: U.mm(x), value: x })), onDone: (v) => setBlock(w.id, (x) => { x.h = v; x.m = Object.assign({}, x.m, { h: 1 }); }) })));
    cells.push(lenCell('Height to the board', b.lift || 0, true, () => pad({ title: 'Height to the board', sub: 'The legs: from the ground, or the roof it stands on, to the bottom of the board.', value: b.lift || 0, min: 0, max: 60000, presets: [2400, 3000, 4500, 6000].map((x) => ({ label: U.mm(x), value: x })), onDone: (v) => setBlock(w.id, (x) => { x.lift = v; }) })));
    cells.push(cell('Legs', legs.length ? legs.length + ' · ' + U.mm(PL.LEG) + ' square' : 'None', () => pad({ kind: 'int', unit: 'legs', title: 'Legs of the hoarding', sub: 'Steel columns under the board. Usually two up to 7 m, three up to 12 m.', value: legs.length || 2, min: 1, max: 8, onDone: (v) => setBlock(w.id, (x) => { x.legs = v; }) })));
    cells.push(cell('Top', h('span', { class: 'ln' }, h('b', { class: 'num', text: U.mm(w.z1) }), h('small', { text: 'above the ground' })), () => {}));
    whereCells(w, cells);
    t.appendChild(h('div', { class: 'cards' }, cells));
    t.appendChild(h('div', { class: 'row acts2' },
      h('button', { class: 'chip', onclick: () => turnPad(w) }, ic('rotate', 16), 'Turn'),
      h('button', { class: 'chip', onclick: () => copy(w) }, ic('copy', 16), 'Copy'),
      h('button', { class: 'chip', onclick: () => del(w) }, ic('trash', 16), 'Delete')));
    moveHint(t, w);
  }

  function shapeTray(t, w) {
    const c = RP.edit.corner();
    t.appendChild(h('p', { class: 'hint', html: '<b>Drag</b> a corner. <b>Tap +</b> on a wall to add a corner. <b>Tap a wall\'s number</b> to type its length from the tape. Corners click square to the walls.' }));
    t.appendChild(h('div', { class: 'btns' },
      c != null && w.b.pts && w.b.pts.length > 3 ? h('button', { class: 'bt rf', onclick: () => RP.edit.removeCorner(w, c) }, ic('trash', 18), 'Remove corner ' + (c + 1)) : null,
      h('button', { class: 'bt f', onclick: () => { RP.edit.setCorner(null); A.setMode(null); } }, ic('check', 18), 'Done')));
  }

  /* length (edge 1) or width (edge 2) of a rectangle; both walls that way get the number */
  function typeSide(w, i) {
    const pts = G.ccw(w.b.pts), e = G.edge(pts, i);
    pad({ title: (i === 0 ? 'Length' : 'Width') + ' of the ' + w.label.toLowerCase(), sub: i === 0 ? 'Along wall 1 (and wall 3).' : 'Along wall 2 (and wall 4).', value: Math.round(e.len), min: 50, max: 300000, onDone: (v) => setBlock(w.id, (x) => {
      x.pts = PL.edgeLenPts(x.pts, i, v);
      x.m = Object.assign({}, x.m, { ['e' + i]: 1, ['e' + (i + 2)]: 1 });
    }) });
  }
  /* 6.3.2: the floors as six short chips on one line, and one quiet line for the floor height
     (Bharat, 8 Dec: "the floor heigh ui/ux looks a bit cluttered fix it smartly"): the number is the
     plan's floor height, or this building's own; Change opens it over the pad, which then comes back */
  function typeHeight(w) {
    const b = w.b, k = w.k, id = w.id;
    const now = () => A.block(id) || w;
    const fh = () => A.fhOf(now().b);
    let presets = null;
    if (k.floors) presets = () => [1, 2, 3, 4, 5, 6].map((n) => ({ label: floorsWord(n), value: -n, on: now().b.floors === n }));
    else if (k.h) presets = [{ label: 'Usual ' + U.mm(k.h), value: k.h }];
    // measured with the phone: a thing on our roof from two aims, a building around from its distance
    const near = w.own;
    const measure = () => RP.tools.height({ kind: near ? 'on' : 'far', title: 'Height of the ' + w.label.toLowerCase(), distance: near ? null : distanceTo(w), onDone: (v) => setBlock(id, (x) => {
      const H = A.state.res.W.house;
      delete x.floors;
      // far: the tool gives how far its top is above the roof the person stands on
      x.h = Math.max(100, Math.round(near ? v : (H ? H.top : 0) + v - w.base - (w.par ? w.par.h : 0)));
      x.how = near ? 'tape' : 'phone';
      x.m = Object.assign({}, x.m, { h: 1 });
    }) });
    pad({ title: 'Height of the ' + w.label.toLowerCase(), value: w.h, min: 50, max: 200000, presets, grid: !!k.floors,
      sub: k.floors ? () => 'Floors of ' + U.mm(fh()) + ' each, or the height typed by hand.' : 'From what it stands on to its top' + (w.shape === 'prism' && k.room ? ', without the parapet.' : '.'),
      valueOf: k.floors ? () => now().h : null,
      link: k.floors ? () => ({ text: 'Floor height ' + U.mm(fh()) + (now().b.floorH ? ', this building only' : ''), label: 'Change', run: (api) => floorHere(id, api) }) : null,
      extra: { label: 'Measure with the phone', icon: 'camera', run: measure },
      onDone: (v) => setBlock(id, (x) => {
        if (v < 0) { x.floors = -v; delete x.h; x.how = 'floors'; x.m = Object.assign({}, x.m); delete x.m.h; return; }
        delete x.floors; x.h = v; x.m = Object.assign({}, x.m, { h: 1 }); if (!w.own) x.how = 'typed';
      }) });
  }
  /* the floor height of one building: the plan's, or its own (a neighbour built higher, say) */
  function floorHere(id, back) {
    const w = A.block(id);
    if (!w) return;
    const own = w.b.floorH, plan = A.floorH();
    const presets = (own ? [{ label: 'Same as the plan · ' + U.mm(plan), value: 0 }] : []).concat(FLOOR_PRESETS(own || plan));
    pad({ title: 'Floor height of the ' + w.label.toLowerCase(), sub: 'This building only. The plan: ' + U.mm(plan) + ' (Build, Floor height).', value: own || plan, min: 2000, max: 6000, presets, back,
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
      cells.push(cell('Distance from our house', lenM(fh.d), () => distancePad(w, fh), m.pos ? '' : 'ask'));
      cells.push(cell('Direction from our house', h('span', { class: 'ln' }, h('b', { class: 'num', text: Math.round(fh.bearing) + '° ' + RP.sun.compass(fh.bearing) }), h('small', { text: 'from north' })), () => directionSheet(w, fh), m.pos ? '' : 'ask'));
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
  // 6.6: what is measured, in the words of the guide (How to use, Measuring around the house)
  const howLink = () => ({ text: 'Tape, laser or Google Maps', label: 'How to measure', run: (api) => { api.close(); RP.guide.measure(); } });
  function distancePad(w, fh) {
    const t = w.label.toLowerCase();
    pad({ title: 'Distance from our house', sub: 'The shortest gap from our outer wall to the nearest side of the ' + t + ': square to the wall it faces, or from the corner when it stands off a corner.', unit: 'm', value: fh.d, min: 0, max: 500000, link: howLink, onDone: (v) => placeFromHouse(w, v, fh.bearing) });
  }
  function directionSheet(w, fh) {
    const pts = [['N', 0], ['NE', 45], ['E', 90], ['SE', 135], ['S', 180], ['SW', 225], ['W', 270], ['NW', 315]];
    const t = w.label.toLowerCase();
    sheet({ title: 'Direction from our house', sub: 'Compass direction from the middle of our roof to the middle of the ' + t + '. Now ' + Math.round(fh.bearing) + '° ' + RP.sun.compass(fh.bearing) + '.', content: (api) => [
      h('div', { class: 'dirs' }, pts.map(([n, b]) => h('button', { class: 'chip' + (Math.abs(G.norm180(fh.bearing - b)) < 1 ? ' on' : ''), text: n, onclick: () => { api.close(); placeFromHouse(w, fh.d, b); } }))),
      h('div', { class: 'acts pad', style: { marginTop: '14px' } },
        h('button', { class: 'bt f bl', onclick: () => { api.close(); RP.tools.compass({ title: 'Direction of the ' + t, sub: 'Stand in the middle of our roof. Hold the phone flat, an arm\'s length from steel. Point its top edge at the middle of the ' + t + '.', onDone: (b) => placeFromHouse(w, fh.d, b) }); } }, ic('compass', 20), 'Use the phone\'s compass'),
        h('button', { class: 'bt tn bl', onclick: () => pad({ back: api, kind: 'num', unit: '°', title: 'Direction, degrees from north', sub: 'East is 90, south 180, west 270.', value: Math.round(fh.bearing), min: 0, max: 359.9, onDone: (v) => placeFromHouse(w, fh.d, v) }) }, ic('pencil', 20), 'Type the degrees')),
      h('div', { class: 'nt gold' }, h('span', { html: icon('info', 18) }), h('span', { text: 'Stand in the middle of our roof: the direction is counted from there. Steel near the phone (a tank stand, a railing, a car below) turns a phone compass by 10° or more.' })),
      h('div', { class: 'acts pad' }, h('button', { class: 'bt tn bl', onclick: () => { api.close(); RP.guide.measure(); } }, ic('info', 20), 'How to measure')),
    ] });
  }
  function typeDist(w, d) {
    pad({ title: (d.inside ? 'From wall ' : 'Gap to our wall ') + (d.i + 1), sub: d.inside ? 'From the inside face of the wall to the nearest side of the ' + w.label.toLowerCase() + '.' : 'From our wall to the nearest side of the ' + w.label.toLowerCase() + '.', value: Math.max(0, d.d), min: 0, max: 100000, onDone: (v) => {
      const move = v - d.d;
      const n = d.inside ? [-d.e.n[0], -d.e.n[1]] : d.e.n;
      A.change((p) => {
        const ids = [w.id].concat(PL.descendants(p, w.id));
        PL.moveBy(p, ids, n[0] * move, n[1] * move);
        const b = p.blocks.find((x) => x.id === w.id);
        b.m = Object.assign({}, b.m, { pos: 1 });
      });
    } });
  }
  /* the parapet: one height for all walls, and any wall its own (or none). 6.3.1: the sheet stays open
     under the number pad of a row and comes back with the new value (it is drawn from the block as it is
     now), so the next row can be set; Remove parapet and the X close it. */
  function parapet(w0) {
    const id = w0.id, label = w0.label.toLowerCase();
    sheet({ title: 'Parapet, ' + label, sub: 'Set one height for all walls, or a height per wall.', content: (api) => {
      const w = A.block(id) || w0, b = w.b, n = w.poly.length;
      const edges = w.par ? w.par.edges : null, all = (b.par && b.par.h) || 0, tAll = (b.par && b.par.t) || A.S.parapetT;
      const setAll = (fn) => setBlock(id, (y) => { y.par = Object.assign({ h: A.S.parapetH, t: A.S.parapetT }, y.par || {}); fn(y.par); });
      const wallH = (i) => (edges ? edges[i].h : 0);
      const out = [h('div', { class: 'g' },
        h('button', { class: 'kv', onclick: () => pad({ back: api, title: 'Parapet height, all walls', sub: 'Roof surface to the top of the parapet.', value: all || A.S.parapetH, min: 50, max: 3000, presets: [600, 900, 1050].map((x) => ({ label: U.mm(x) + ' · ' + U.ft(x), value: x })), onDone: (x) => setAll((par) => { par.h = x; delete par.hs; }) }) }, h('span', { class: 'k', text: 'All walls' }), h('span', { class: 'vv', text: w.par ? (w.par.same ? A.lenText(w.par.h) : 'Varies') : 'None' })),
        h('button', { class: 'kv', onclick: () => pad({ back: api, title: 'Parapet thickness', sub: 'Plastered brick: about 150 (half brick) or 250 (full brick).', value: tAll, min: 50, max: 600, presets: [115, 130, 150, 230, 250].map((x) => ({ label: U.mm(x), value: x })), onDone: (x) => setAll((par) => { par.t = x; delete par.ts; }) }) }, h('span', { class: 'k', text: 'Thickness' }), h('span', { class: 'vv', text: U.mm(tAll) + ' mm' })))];
      if (b.pts) {
        out.push(h('div', { class: 'lbl', text: 'Per wall' }));
        out.push(h('div', { class: 'g' }, w.poly.map((_, i) => h('button', { class: 'kv', onclick: () => pad({ back: api, title: 'Parapet on wall ' + (i + 1), sub: 'Wall ' + (i + 1) + ', ' + U.mm(Math.round(G.edge(w.poly, i).len)) + ' mm long. Wall numbers are shown in Shape mode.', value: wallH(i) || all || A.S.parapetH, min: 50, max: 3000, presets: [{ label: 'No parapet', value: 0 }, { label: 'Same as all walls', value: -1 }].concat([600, 700, 900, 1050].map((x) => ({ label: U.mm(x), value: x }))), onDone: (x) => setAll((par) => {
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
    const id = w0.id, label = w0.label.toLowerCase();
    sheet({ title: 'Chajja, ' + label, sub: 'A slab projecting from the wall. It casts shade, and structures must clear it.', content: (api) => {
      const w = A.block(id) || w0, b = w.b, n = w.poly.length, c = b.ch || {};
      const has = (i) => c.out > 0 && (!Array.isArray(c.es) || c.es.length !== n || !!c.es[i]);
      const set = (fn) => setBlock(id, (y) => { y.ch = Object.assign({ out: 600, t: 100, down: 0 }, y.ch || {}); fn(y.ch); if (!(y.ch.out > 0)) y.ch = null; });
      return [
        h('div', { class: 'g' },
          h('button', { class: 'kv', onclick: () => pad({ back: api, title: 'Chajja projection', sub: 'Measured from the outer face of the wall.', value: c.out || 600, min: 50, max: 3000, presets: [300, 450, 600, 900].map((x) => ({ label: U.mm(x), value: x })), onDone: (x) => set((ch) => { ch.out = x; }) }) }, h('span', { class: 'k', text: 'Projection' }), h('span', { class: 'vv', text: c.out > 0 ? U.mm(c.out) + ' mm' : 'None' })),
          h('button', { class: 'kv', onclick: () => pad({ back: api, title: 'Chajja thickness', value: c.t || 100, min: 30, max: 600, onDone: (x) => set((ch) => { ch.t = x; }) }) }, h('span', { class: 'k', text: 'Thickness' }), h('span', { class: 'vv', text: U.mm(c.t || 100) + ' mm' })),
          h('button', { class: 'kv', onclick: () => pad({ back: api, title: 'Drop below the top of the ' + label, sub: '0 if the chajja is level with the roof slab.', value: c.down || 0, min: 0, max: 20000, onDone: (x) => set((ch) => { ch.down = x; }) }) }, h('span', { class: 'k', text: 'Drop below roof level' }), h('span', { class: 'vv', text: U.mm(c.down || 0) + ' mm' }))),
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
    sheet({ title: 'Door of the ' + w0.label.toLowerCase(), sub: 'The door from the stairs to the roof. Where it opens is kept clear of the structure, the panels and what stands on the roof.', content: (api) => {
      const st = A.state, w = A.block(id) || w0, D = PL.doorOf(w, st.res.W);
      if (!D) return [h('p', { class: 'hint', text: 'This mumty has no wall long enough for a door.' })];
      const e = D.e, blocked = (st.res.issues || []).find((i) => i.ref && i.ref.door && i.ref.block === id);
      // the door as it stands now, kept on the mumty with the change
      const set = (fn) => setBlock(id, (y) => { y.door = Object.assign({ wall: D.wall, at: Math.round(D.at), w: D.w, out: D.out, hinge: D.hinge }, y.door || {}); fn(y.door); });
      const kv = (k, v, fn) => h('button', { class: 'kv', onclick: fn }, h('span', { class: 'k', text: k }), h('span', { class: 'vv', text: v }));
      const chip = (label, on, fn) => h('button', { class: 'chip' + (on ? ' on' : ''), text: label, onclick: () => { fn(); api.refresh(); } });
      return [
        h('div', { class: 'nt ' + (blocked ? 'red' : 'mint'), text: blocked ? blocked.text : D.out ? 'The door opens clear of everything on the roof.' : 'The door opens into the mumty.' }),
        h('div', { class: 'lbl', text: 'Wall, and the way it faces' }),
        h('div', { class: 'chips' }, w.poly.map((_, i) => { const f = G.edge(w.poly, i); return f.len >= 1000 ? chip('Wall ' + (i + 1) + ' · ' + RP.sun.compass(PL.bearingOf(st.res.W, f.n)), D.wall === i, () => set((d) => { d.wall = i; d.at = null; })) : null; })),
        h('div', { class: 'g' },
          kv('From the corner', U.mm(Math.round(D.at)) + ' mm', () => pad({ back: api, title: 'Door from the corner', sub: 'Facing the door from the roof: from the left corner of wall ' + (D.wall + 1) + ' (' + U.mm(Math.round(e.len)) + ' mm long) to the door frame.', value: Math.round(D.at), min: 0, max: Math.max(0, Math.round(e.len - D.w)), onDone: (x) => set((d) => { d.at = x; }) })),
          kv('Width', U.mm(D.w) + ' mm', () => pad({ back: api, title: 'Door width', sub: 'The opening, frame to frame.', value: D.w, min: RP.plan.DOOR.min, max: Math.max(RP.plan.DOOR.min, Math.round(e.len - 100)), presets: [750, 900, 1000, 1200].map((x) => ({ label: U.mm(x), value: x })), onDone: (x) => set((d) => { d.w = x; }) }))),
        h('div', { class: 'lbl', text: 'Opens' }),
        h('div', { class: 'chips' }, chip('Out onto the roof', D.out, () => set((d) => { d.out = true; })), chip('Into the mumty', !D.out, () => set((d) => { d.out = false; }))),
        h('div', { class: 'lbl', text: 'Hinges, as you face the door from the roof' }),
        h('div', { class: 'chips' }, chip('Left', D.hinge === 'l', () => set((d) => { d.hinge = 'l'; })), chip('Right', D.hinge === 'r', () => set((d) => { d.hinge = 'r'; }))),
        h('p', { class: 'hint', text: D.out ? 'While the mumty is picked, the floor the door sweeps is drawn on the roof: green when it is clear, red when something is in the way.' : 'A door that opens into the mumty needs no space on the roof.' }),
      ];
    } });
  }
  function turnPad(w) {
    const base = G.angDeg(G.edge(w.poly, 0).d);
    const P = w.parent ? A.block(w.parent) : null;
    const wall = P ? G.angDeg(G.edge(P.inner, 0).d) : 0;
    const turn = (deg) => A.change((p) => PL.turnBy(p, [w.id].concat(PL.descendants(p, w.id)), w.c, (deg * Math.PI) / 180));
    pad({ kind: 'num', unit: '°', title: 'Turn the ' + w.label.toLowerCase(), sub: 'Degrees, turning left. Or drag the round knob on the view.', value: 0, min: -360, max: 360, presets: [
      { label: '+90°', value: 90 }, { label: '−90°', value: -90 }, { label: 'Square to the walls', value: 'sq' },
    ], onDone: (v) => { if (v === 'sq') { let d = G.norm180(wall - base); while (d > 45) d -= 90; while (d < -45) d += 90; turn(d); } else if (v) turn(v); } });
  }
  function copy(w) {
    let id = null;
    A.change((p) => {
      const ids = [w.id].concat(PL.descendants(p, w.id));
      const map = new Map();
      const src = p.blocks.filter((b) => ids.includes(b.id));
      // beside the original: across its width, or on the ground right next to it
      const e = w.b.pts ? G.edge(G.ccw(w.b.pts), 0) : { d: [1, 0], len: w.b.d || 1000 };
      const shift = [e.d[0] * (e.len + (w.parent ? 300 : 0)), e.d[1] * (e.len + (w.parent ? 300 : 0))];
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
    if (w.id === (A.state.res.W.house || {}).id && !(await confirm({ title: 'Delete the house?', text: 'Everything on it will also be deleted: ' + (kids.length ? kids.length + ' blocks and ' : '') + 'the panels.', yes: 'Delete', danger: true }))) return;
    A.change((p) => {
      const ids = [w.id].concat(kids);
      p.blocks = p.blocks.filter((b) => !ids.includes(b.id));
      p.tables = p.tables.filter((t) => !ids.includes(t.on));
    });
    A.select(null);
    toast(w.label + ' deleted. Undo brings it back.');
  }

  /* ---------- the direction, the floor height ---------- */
  B.direction = function () {
    const p = A.state.plan;
    const pts = [['N', 0], ['NE', 45], ['E', 90], ['SE', 135], ['S', 180], ['SW', 225], ['W', 270], ['NW', 315]];
    sheet({ title: 'House facing', sub: 'Direction the front of the house (wall 1, gate side) faces.', content: (api) => [
      h('div', { class: 'dirs' }, pts.map(([n, b]) => h('button', { class: 'chip' + (p.site.faces === b ? ' on' : ''), text: n, onclick: () => { api.close(); setFaces(b); } }))),
      h('div', { class: 'acts pad', style: { marginTop: '14px' } },
        h('button', { class: 'bt f bl', onclick: () => { api.close(); RP.tools.compass({ onDone: setFaces }); } }, ic('compass', 20), 'Use the phone\'s compass'),
        // the degrees are the choice made: Done closes both; Back from the pad comes back to the directions
        h('button', { class: 'bt tn bl', onclick: () => pad({ back: api, kind: 'num', unit: '°', title: 'House facing, degrees from north', sub: 'East is 90, south 180, west 270.', value: p.site.faces == null ? 180 : p.site.faces, min: 0, max: 359.9, onDone: (v) => { api.close(); setFaces(v); } }) }, ic('pencil', 20), 'Enter degrees')),
      h('div', { class: 'nt gold' }, h('span', { html: icon('info', 18) }), h('span', { text: 'A phone compass near steel or a car can be 10° off. A map picture with north at the top is more exact: Map picture, then North is up.' })),
    ] });
  };
  function setFaces(b) { A.change((p) => { p.site.faces = Math.round(G.norm360(b) * 10) / 10; }, { placeAgain: A.state.plan.solar.mode === 'auto' }); }
  B.setFaces = setFaces;
  /* 6.3.2: the floor height of this plan, ours and the neighbours (before 6.3.2 this changed App
     settings, and so every plan on the phone); a new plan takes it from App settings, Buildings */
  B.floorHeight = function () {
    const cur = A.floorH();
    pad({ title: 'Floor height of this plan', sub: 'Every building counted in floors, ours and the neighbours.', value: cur, min: 2000, max: 6000, presets: FLOOR_PRESETS(cur),
      onDone: (v) => { if (v !== cur) A.change((p) => { p.floorH = v; }); } });
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);

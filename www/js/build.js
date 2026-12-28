/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved.
   Developed by Shravan Chaudhary for ST Green Energy, Agra. Proprietary software:
   not for copying or redistribution without his written permission. */
/* The Build tab: the blocks of the site, the Add tray, and the card of the picked block with
   every size as a number to tap and type (mm, with the feet beside it). */
(function (root) {
  const RP = root.RP, A = RP.app, SC = RP.scene, PL = RP.plan, G = RP.geo, U = RP.units;
  const { h, icon, ic, sheet, toast, pick, pad, confirm } = RP.ui, C = RP.card;
  const B = (RP.build = {});
  const K = PL.KINDS;
  // (7.0.0: G+1 counts from the ground; an upper floor on the roof has 1 floor, 2 floors)
  const floorsWord = (n, up) => (up ? n + (n === 1 ? ' floor' : ' floors') : n === 1 ? 'G' : 'G+' + (n - 1));
  const cap = (t) => t.charAt(0).toUpperCase() + t.slice(1);
  // a wall of w at the start of a line: "Rear wall", "Right wall 2" (PL.wallName)
  const Wall = (w, i) => cap(PL.wallName(w, i));
  // the width across a round thing, as its cell, its pad and the run name it
  const acrossOf = (w) => (w.shape === 'tree' ? 'Crown width of ' : w.shape === 'tower' ? 'Base width of ' : 'Diameter of ') + PL.theName(w.label);

  /* ---------- the tray with nothing picked ----------
     7.0.0: the three steps of a plan (adding.js). To 6.21.0 a row of cells (facing, satellite image, trace, floor height: the last three are in the plan's menu now), a tile for every
     block, and the Add sheet with 38 pictures; New plan's form, Quick start, the three sheets of a neighbour and the list To measure asked the same numbers in other orders */
  B.tray = function (t) { RP.adding.tray(t); };
  B.addSheet = (o) => RP.adding.all(o);
  B.aroundAsk = () => { if (A.state.tab !== 'build') A.setTab('build'); RP.adding.go(2); };
  // the picture of a block's kind (RP.thumbs): a gate by its leaves
  const thumbKind = (w) => (w.kind === 'gate' ? (w.b.leaves === 1 ? 'gate1' : 'gate2') : w.kind);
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
  /* 6.3: a balcony, a sunshade or a gate goes on the outside of a wall: 7.0.0: of the wall that was tapped, there. A balcony's floor at the level of the top floor, with a railing on
     its three open sides; a sunshade over a door of the ground floor; a gate on the ground (6.7: a double gate 3,000 wide, a single door gate 1,000) */
  B.onWallAt = function (kind, host, c) {
    const real = /^gate[12]$/.test(kind) ? 'gate' : kind, k = K[real], leaves = kind === 'gate1' ? 1 : 2, at = PL.onWall(host.poly, c), e = at.e, fh = A.fhOf(host.b);
    if (e.len < 600) { toast('Walls too short for a ' + PL.low(k.label) + '.'); return null; }
    let id = null;
    A.change((p) => {
      const b = PL.makeBlock(p, real, host.c, { on: host.id }), len = Math.min(real === 'gate' ? (leaves === 1 ? 1000 : 3000) : k.l, e.len - 100);
      b.att = 1;
      b.pts = PL.wallPts(host.poly, at.i, Math.max(len / 2, Math.min(e.len - len / 2, at.s)), len, k.w);
      if (real === 'gate') { b.leaves = leaves; b.lift = 0; b.h = k.h; }
      else if (real === 'balcony') {
        const floors = host.b.floors || Math.max(1, Math.round(host.h / fh));
        b.lift = Math.max(0, (floors >= 2 ? (floors - 1) * fh : host.h) - b.h);
        b.par = { h: k.rail, t: 115, hs: [0, null, null, null] };
      } else b.lift = k.lift || 2100;
      p.blocks.push(b);
      id = b.id;
    }, { keepPanels: true });
    return id;
  };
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
  /* a thing set down without a finger: at a place given (the links of the checks, the sample sites) or where the view looks. From the screen everything goes through RP.adding.choose */
  B.add = (kind, o) => (o && o.at ? addHere(kind, o) : /^(powerline)$/.test(kind) ? addHere(kind, o) : RP.adding.choose(kind));
  B.addHere = addHere;
  function addHere(kind, o) {
    if (kind === 'table') return RP.solarui.addTable();
    if (kind === 'theirs') return RP.solarui.addTable(true);
    if (kind === 'gate2' || kind === 'gate1' || (K[kind] && K[kind].wall)) {
      const wid = B.onWallAt(kind, A.state.res.W.house, (o && o.at) || G.centroid([0, 1].map((i) => A.state.res.W.house.poly[i])));
      if (wid && !(o && o.quiet)) { A.state.tab = 'build'; A.select({ kind: 'block', id: wid }); RP.edit.buzz(10); }
      return;
    }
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
  }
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
    let stopped = false, entered = 0, sure = 0, skipped = 0, endT = null;
    // whole: every number of the run was gone through (not ended on the way by Done or by closing a pad)
    let whole = false;
    const end = () => { clearTimeout(endT); endT = null; if (o.end) { const e = o.end; o.end = null; e({ entered, confirmed: sure, skipped, of: N, whole }); } };
    const go = (i) => {
      if (stopped) return;
      if (i >= N) { stopped = true; whole = true; return end(); }
      const s = steps[i];
      // 7.0.0: what the pad can say of the next number before this one is worked out (ui.js, pad)
      const nx = (k) => (steps[k] ? steps[k].short || steps[k].name : null), peek = steps[i + 1] ? { name: steps[i + 1].name, next: nx(i + 2), keys: steps[i + 1].keys || null } : null;
      const run = { at: i + 1, of: N, name: s.name, how: s.how || '', says: !!s.says, link: i ? null : o.link || null, next: nx(i + 1), peek,
        then: () => { entered++; if (RP.ui.confirmed()) sure++; if (stopped) end(); else RP.ui.later(() => go(i + 1), 60); },
        skip: () => { skipped++; if (!stopped) RP.ui.later(() => go(i + 1), 60); },
        // Done on the pad keeps the number first (then is called after it); a pad closed keeps nothing
        stop: () => { if (stopped) return; stopped = true; endT = setTimeout(end, 500); } };
      if (s.sel) s.sel();
      if (s.open(run) === false) { skipped++; go(i + 1); }
    };
    go(0);
  }
  B.runOf = runOf;
  B.dims = { side: (w, i) => dimSide(w, i), height: (w) => dimHeight(w), ridge: (w) => dimRidge(w), dia: (w) => dimDia(w), dist: (w, d) => dimDist(w, d), gap: (w) => dimGap(w),
    // a table: its outline on the roof as a thing
    table: (g, d) => dimDist({ poly: g.foot, base: g.base, h: 600, parent: 1 }, d) };
  B.pads = { corner: (w, run) => typeCorner(w, run), cornerName: (w) => cornerName(w), side: (...a) => typeSide(...a), height: (...a) => typeHeight(...a), dist: (...a) => typeDist(...a), dia: (...a) => typeDia(...a), parapet: (...a) => typeParapet(...a), distance: (...a) => distancePad(...a), direction: (...a) => directionSheet(...a), voltage: (...a) => voltage(...a) };
  B.roofEdge = (w, done) => roofEdge(w, done); B.copy = (w) => copy(w); B.del = (w) => del(w);
  const runWord = (run) => [run.of > 1 ? run.at + ' of ' + run.of : '', run.how || ''].filter(Boolean).join(' · ');
  /* To measure, Start: every pending number of the plan in the order of the list (the order of a survey, what can
     shade panels first), each row as the numbers it holds. Not in a run: the surroundings not entered yet (a question,
     no number) and a roof edge that differs wall by wall (its card). */
  function measureSteps(list) {
    const st = A.state, W = st.res.W, steps = [];
    const sel = (id) => () => { if (st.tab !== 'build') A.setTab('build'); const s = st.sel; if (!s || s.kind !== 'block' || s.id !== id) A.select({ kind: 'block', id }); };
    for (const x of list) {
      // (the grey number says itself that it is not measured: "not measured, ±1,000 mm" was cut beside "From the rear wall" at 360 px)
      const plain = /not measured$/.test(x.how), how = [plain ? '' : x.what === 'facing' ? 'approximate' : x.how, x.margin ? '±' + (x.what === 'facing' ? x.margin + '°' : U.mm(x.margin) + ' mm') : ''].filter(Boolean).join(', ');
      const w = x.id ? W.by.get(x.id) : null, id = x.id;
      // 7.0.0: the size of several copies of a thing, or the far end of a row of them (report.js, together)
      const many = x.all ? 'the ' + x.all.length + ' ' + PL.low(String(w.label).replace(/ \d+$/, '')) + 's' : null;
      const more = () => { also = x.all ? ((off) => ({ id, fn: (p) => PL.sameAs(p, id, off, x.what) }))(PL.offsets(st.plan, id, x.all)) : x.row ? { id, fn: (p, trial) => { const b = p.blocks.find((y) => y.id === id); if (b && (trial || (b.m && b.m.pos))) PL.spread(p, x.row); } } : null; };
      const add = (name, open, keys) => steps.push({ key: x.key, name, how, says: !plain, keys, sel: id ? sel(id) : () => { if (st.tab !== 'build') A.setTab('build'); A.select(null); }, open: (run) => { const b = id ? A.block(id) : true; more(); return b ? open(b, run) : false; } });
      if (x.what === 'facing') add('House facing', (b, run) => RP.adding.facing(run), RP.adding.DEGREES);
      else if (!w) continue;
      else if (x.what === 'walls') {
        const o = PL.wallsOpen(w), miss = (o && o.walls) || [];
        // (an L and a slanted roof by the numbers they were asked by)
        if (o && o.parts) for (const i of o.parts) add(PL.PARTS[PL.partsOf(w.b).k][i][2] + ' of the roof', (b, run) => RP.adding.partPad(i, run));
        else if (PL.isRect(w.b.pts)) { for (const i of [0, 1]) if (miss.includes(i) || miss.includes(i + 2)) add(PL.sizeOf(w, i), (b, run) => typeSide(b, i, null, run)); }
        else for (const i of miss) add(Wall(w, i) + ' of ' + PL.theName(w.label), (b, run) => RP.edit.typeEdge(b, i, run));
      } else if (x.what === 'size') {
        const m = w.b.m || {};
        if (w.shape === 'round' || !w.b.pts) add(many ? 'Diameter of ' + many : acrossOf(w), (b, run) => typeDia(b, run));
        else for (const i of [0, 1]) if (!m['e' + i]) add((i === 0 ? 'Length' : 'Width') + ' of ' + (many || PL.theName(w.label)), (b, run) => typeSide(b, i, null, run));
      } else if (x.what === 'height') add('Height of ' + (many || PL.theName(w.label)), (b, run) => typeHeight(b, run));
      else if (x.what === 'rise') add('Ridge height of ' + PL.theName(w.label), (b, run) => RP.adding.risePad(b, run));
      else if (x.what === 'kv') add('Voltage of ' + PL.theName(w.label), (b, run) => voltage(b, run));
      else if (x.what === 'door') add('Door of ' + PL.theName(w.label), (b, run) => doorSide(b, run));
      else if (x.what === 'parapet') { if (!(w.b.par && (w.b.par.hs || w.b.par.ks || (Array.isArray(w.b.par.secs) && w.b.par.secs.length)))) add('Parapet height of ' + PL.theName(w.label), (b, run) => typeParapet(b, run)); }
      else if (x.what === 'pos' && w.parent) {
        // (7.0.0: of a place that is half known only the distance that is not)
        const at = (w.b.m && w.b.m.at) || [], near = PL.wallDists(W, w).slice(0, 2), rest = near.filter((d0) => !at.includes(d0.i));
        (rest.length ? rest : near).forEach((d0) => add(x.row ? fromTo(w, d0).replace(PL.theName(w.label), 'the last ' + PL.low(String(w.label).replace(/ \d+$/, ''))) : fromTo(w, d0), (b, run) => { const d = wallDist(A.state.res.W, b, d0.i); return d ? typeDist(b, d, run) : false; }));
      } else if (x.what === 'pos' && w.kind === 'neighbour') {
        add(PL.distName(PL.wallDists(W, w)[0] || { i: 0, inside: false }, W.home, w.label), (b, run) => { const d = PL.wallDists(A.state.res.W, b)[0]; return d ? typeDist(b, d, run) : false; });
      } else if (x.what === 'pos') {
        if (!known(w, 'fd')) add(PL.farName(w.label), (b, run) => distancePad(b, PL.fromHouse(A.state.res.W, b), run), { unit: 'm' });
        if (!known(w, 'fb')) add(PL.dirName(w.label), (b, run) => RP.adding.bearingPad(b, run), RP.adding.DEGREES);
      }
    }
    return steps;
  }
  B.measureSteps = measureSteps;
  B.runMeasure = function (list) {
    const steps = measureSteps(list), from = A.state.tab;
    if (!steps.length) { toast('The remaining values are entered on the card of the object.'); return; }
    A.state.measuring = true;
    runOf(steps, { end: (r) => {
      A.state.measuring = false; also = null; A.sceneSync();
      // gone through to its end: nothing stays selected and the view goes back to the whole roof (it stood close to
      // the last thing measured). Ended on the way: the thing in hand stays selected, its card open
      // 7.0.0 (the lead, 27 Dec): and the app goes back to the tab the run was started from: from Share the person sends at once
      if (r.whole) { A.select(null); if (from !== A.state.tab) A.setTab(from); RP.views.go(); }
      // (what is still required stands on the count of the tray and of the Share tab, once it is worked out again; a run closed at its first number says nothing)
      // (the fourth improvement round: seven numbers confirmed as they stood, not a digit typed, and "7 measurements entered": what was typed and what was confirmed are two things)
      const typed = r.entered - r.confirmed, n = (k) => k + (k === 1 ? ' measurement' : ' measurements');
      if (r.entered || r.skipped) toast((typed ? n(typed) + ' entered' + (r.confirmed ? ', ' + r.confirmed + ' confirmed' : '') : r.confirmed ? n(r.confirmed) + ' confirmed' : '') + (r.entered && r.skipped ? ', ' : '') + (r.skipped ? r.skipped + ' not measured' : '') + '.');
    } });
  };
  /* 7.0.0: is that number of a thing measured (ui.js, pad: o.known)? e0, e1 its sides, h, d (across), par, fd (how far from the house), or the wall a distance is taken from */
  const known = (w, k) => { const m = (w && w.b && w.b.m) || {}; return typeof k === 'number' || /:/.test(k) ? !!m.pos || (m.at || []).includes(k) : k === 'fd' || k === 'fb' ? !!(m.pos || m[k]) : !!m[k]; };
  B.known = known;
  /* the two ends of a number on the model, for the pad (o.dim): mm, [x, y, z]; frame: what the view shows with it */
  const camXY = () => { const c = RP.cam.state().pos; return [c[0] * 1000, -c[2] * 1000]; };
  const nearestTo = (pts, q) => pts.reduce((a, v) => (Math.hypot(v[0] - q[0], v[1] - q[1]) < Math.hypot(a[0] - q[0], a[1] - q[1]) ? v : a), pts[0]);
  const ringOf = (w) => (w.shape === 'round' || !w.poly || w.poly.length < 3 ? G.circle(w.c[0], w.c[1], Math.max(50, (w.b.d || 1000) / 2), 16) : w.poly);
  const frameOf = (w) => ringOf(w).flatMap((v) => [[v[0], v[1], w.base], [v[0], v[1], w.base + Math.min(w.h || 0, 12000)]]);
  function dimSide(w, i) { const q = G.ccw(w.b.pts), e = G.edge(q, i), z = w.z1 != null ? w.z1 : w.base + (w.h || 0); return { a: [e.a[0], e.a[1], z], b: [e.b[0], e.b[1], z], frame: frameOf(w), body: frameOf(w) }; }
  // 7.0.0: the ridge over the top of the walls, at the end of the ridge nearest to the eye
  function dimRidge(w) {
    const P = w && PL.pitchOf(w, A.state.res.W), pts = P ? P.faces.tops.flatMap((f) => f.pts) : [], z = Math.max(...pts.map((q) => q[2]));
    if (!pts.length) return null;
    const v = nearestTo(pts.filter((q) => q[2] > z - 1), camXY());
    return { a: [v[0], v[1], w.z1], b: [v[0], v[1], z], frame: frameOf(w), body: frameOf(w) };
  }
  function dimHeight(w) { const v = nearestTo(ringOf(w), camXY()), top = w.base + (w.h || 0); return { a: [v[0], v[1], w.base], b: [v[0], v[1], top], frame: frameOf(w), body: frameOf(w) }; }
  function dimDia(w) { const u = RP.cam.state().yaw, r = (w.b.d || 1000) / 2, dx = Math.cos(u) * r, dy = Math.sin(u) * r, z = w.base + (w.h || 0); return { a: [w.c[0] - dx, w.c[1] - dy, z], b: [w.c[0] + dx, w.c[1] + dy, z], frame: frameOf(w), body: frameOf(w) }; }
  function dimDist(w, d) {
    // from the wall to the nearest side: the corner of the thing nearest the wall, and its foot on the wall's line
    let best = null;
    for (const v of ringOf(w)) { const s = (v[0] - d.e.a[0]) * d.e.n[0] + (v[1] - d.e.a[1]) * d.e.n[1], k = d.inside ? -s : s; if (!best || k < best.k) best = { k, v, s }; }
    // on a roof: just over the roof. A building beside the house: at the top of the lower of the two, where the gap
    // is seen from above (at the ground it lies behind the walls)
    const H = A.state.res.W.house, top = w.base + (w.h || 0);
    const f = [best.v[0] - d.e.n[0] * best.s, best.v[1] - d.e.n[1] * best.s], z = w.parent || !H ? w.base + 60 : Math.min(H.top, top);
    return { a: [f[0], f[1], z], b: [best.v[0], best.v[1], z], wall: { a: [d.e.a[0], d.e.a[1], z], b: [d.e.b[0], d.e.b[1], z], n: typeof d.i === 'number' ? d.i + 1 : 0 }, body: frameOf(w), frame: frameOf(w).concat([[d.e.a[0], d.e.a[1], z], [d.e.b[0], d.e.b[1], z]]) };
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
    return { a: [best.a[0], best.a[1], z], b: [best.b[0], best.b[1], z], body: frameOf(w), frame: frameOf(w).concat(P.map((v) => [v[0], v[1], z])) };
  }
  /* the width across a round thing (a tank, a tree's crown, a tower's base), in a run */
  function typeDia(w, run) {
    const tank = w.kind === 'tank' || w.kind === 'stand';
    pad({ run, known: known(w, 'd'), dim: () => dimDia(A.block(w.id) || w), title: acrossOf(w), sub: w.shape === 'tower' ? 'Outer faces of the legs at the ground, or of the pole.' : tank ? 'Outside to outside, at its widest.' : 'Outside to outside.', value: w.b.d, min: tank ? 200 : 20, max: tank ? 6000 : 60000,
      check: w.parent ? fitCheck(w, w.b.d, (x, p, v) => round1(w, x, p, v)) : null,
      onDone: (v) => setBlock(w.id, (x, p) => { round1(w, x, p, v); x.m = Object.assign({}, x.m, { d: 1 }); delete x.usual; }, run && run.then ? { after: run.then } : undefined) });
  }
  // (7.0.0: a round thing too keeps its distances from its walls when it is made larger)
  function round1(w, x, p, v) { const held = PL.heldBy(A.state.res.W, w); x.d = v; if (held.length) PL.holdTo(p, A.S, x.id, held); }
  /* the parapet's one height, in a run (a roof edge that differs wall by wall is set on its card) */
  function typeParapet(w, run) {
    const all = (w.b.par && w.b.par.h) || A.S.parapetH;
    const dim = () => { const b = A.block(w.id) || w, q = b.poly, v = nearestTo(q, camXY()), z = b.z1 != null ? b.z1 : b.base + (b.h || 0); return { a: [v[0], v[1], z], b: [v[0], v[1], z + ((b.b.par && b.b.par.h) || all)], frame: frameOf(b) }; };
    pad({ run, known: known(w, 'par'), dim, title: 'Parapet height of ' + RP.plan.theName(w.label), sub: 'Roof surface to the top of the parapet, all walls.', usual: [300, 1500], usualName: 'a parapet height', value: all, min: 50, max: 3000,
      presets: [600, 900, 1050].map((x) => ({ label: U.mm(x) + ' · ' + U.ft(x), value: x })),
      onDone: (x) => setBlock(w.id, (y) => { y.par = Object.assign({ h: A.S.parapetH, t: A.S.parapetT }, y.par || {}); y.par.h = x; y.m = Object.assign({}, y.m, { par: 1 }); }, run && run.then ? { after: run.then } : undefined) });
  }

  /* ---------- the card of the picked block ---------- */
  const cell = C.cell;
  const lenCell = (label, mm, measured, onclick) => cell(label, A.len(mm), onclick, measured === false ? 'ask' : '');
  /* 6.14.1 (the rule of the fifth paper: what was typed stays where it was measured, the other part moves): the walls
     of a mumty or a room that were typed (b.m.walls) stay when its roof edge changes (a parapet added or made thicker,
     put on the chajja edge, the chajja's projection): the roof inside the parapet is worked out again. A change that
     types or moves the outline itself is left as it is. */
  const wallsNow = (p, id) => { const w = PL.world(p, A.S).by.get(id); return w ? PL.wallsOf(w).map((v) => v.slice()) : null; };
  // 7.0.0: in a measuring run: what the number of one thing does to its copies, in the same change ({ id, fn(plan) })
  let also = null;
  function setBlock(id, fn, o) {
    A.change((p) => {
      const b = p.blocks.find((x) => x.id === id);
      if (!b) return;
      const keep = b.pts && b.m && b.m.walls && (b.kind === 'mumty' || b.kind === 'room') ? wallsNow(p, id) : null, pts0 = keep ? JSON.stringify(b.pts) : null;
      fn(b, p);
      if (also && also.id === id) also.fn(p);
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
    if (o && o.after) RP.ui.later(o.after, 120);
  }
  B.setBlock = setBlock;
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
    return d && Math.hypot(d[0], d[1]) <= 600 ? { ok: true, d, why: PL.misfitText(bad, { short: true }) } : { ok: false, why: PL.misfitText(bad, { short: true }) };
  }
  /* 7.0.0 (the first improvement round: 200 LPD chosen after the distances were typed, and 500 from the right wall stood there as 300): a new size that is chosen grows away from the two walls the thing is
     measured from (heldBy). Where it then stands in another's place: one whose place is not measured is moved to a free place up to 600 away, a measured one stays as it was and the reason is said */
  function resize(w, change, name, o) {
    const held = PL.heldBy(A.state.res.W, w), put = (x, p) => { change(x, p); if (held.length) PL.holdTo(p, A.S, x.id, held); };
    const r = w.parent ? tryFit(w, put) : { ok: true, d: [0, 0] }, moved = r.ok && (r.d[0] || r.d[1]);
    if (!r.ok || (moved && w.b.m && w.b.m.pos)) { say(w, name + ' does not fit here: ' + (r.why || 'the distances leave less room') + '. Check its position first.'); return false; }
    setBlock(w.id, (x, p) => { put(x, p); if (moved) PL.moveBy(p, [x.id].concat(PL.descendants(p, x.id)), r.d[0], r.d[1]); }, o);
    return true;
  }
  /* a tank's litres give it a typical size */
  function setLitres(w, v) { resize(w, (x) => { x.litres = v; x.d = PL.LITRES[v][0]; x.h = PL.LITRES[v][1]; if (x.m) { delete x.m.d; delete x.m.h; } }, U.num(Number(v)) + ' L'); }
  /* a thing that stands past a wall or in another's place (a plan made before) is put on the free place nearest to it */
  function moveInside(w) {
    const W = A.state.res.W, ids = [w.id].concat(PL.descendants(A.state.plan, w.id));
    const d = PL.freeSpot(W, PL.wallsOf(w).map((v) => v.slice()), w.parent, ids, { room: !!w.k.room, wallsOnly: PL.soft(w), step: 50 });
    if (!d) { say(w, 'No free space of this size here. Reduce its size first.'); return; }
    A.change((p) => PL.moveBy(p, ids, d[0], d[1]));
  }

  /* where a thing is, in a card's head: "on the house", "on the staircase headroom of the left neighbour", "on the rear wall of the house", "on the parapet, left wall of the house" */
  function standsOn(w, wo, host) {
    if (wo) return 'on ' + PL.theWall(host, wo.i) + ' of ' + PL.theName(host.label);
    if (w.onPar != null) return 'on the parapet, ' + PL.wallName(A.state.res.W.by.get(w.parent), w.onPar) + ' of ' + PL.theName(w.where);
    const W = A.state.res.W, R = !w.own && w.root && w.root !== w.parent ? W.by.get(w.root) : null;
    return 'on ' + (w.parent ? PL.theName(w.where) : w.where) + (R && R.id !== w.id ? ' of ' + PL.theName(R.label).replace(/ (\d+)$/, '\u00a0$1') : '');
  }
  B.card = function (t, w) {
    const st = A.state, b = w.b, k = w.k, W = st.res.W;
    if (st.mode === 'draw') { if (RP.draw.on()) { RP.draw.tray(t); return; } st.mode = null; }
    const host = b.att && w.parent ? W.by.get(w.parent) : null, wo = host && b.pts ? PL.wallOf(host.poly, b.pts) : null;
    // 6.14.2 (fifth paper, 3.7): the head says the name, what it stands on and its size in one line
    const head = C.head(t, { pic: RP.thumbs.el(thumbKind(w), 38), name: w.label, line: standsOn(w, wo, host) + sizeLine(w, wo) });
    // 6.14.2: a refusal (Copy, Turn) is said in the card, until the plan changes
    if (st.note && st.note.id === w.id && st.note.ver === st.plan.updated) t.appendChild(h('div', { class: 'nt red', data: { note: st.note.kind || 1 } }, h('span', { text: st.note.text })));
    // 6.14.1: a thing whose place is wrong says so in its card, in red, with the way out
    const bad = !wo ? PL.misfit(W, w) : null;
    if (bad && (bad.wall || bad.block)) {
      const sp = head.querySelector('.m span');
      sp.classList.add('red');
      sp.textContent = bad.wall ? (bad.i != null ? U.mm(bad.by) + (bad.below ? ' mm onto the sunshade of ' + PL.theWall(bad.wall, bad.i) + ', beyond the wall below' : ' mm beyond ' + PL.theWall(bad.wall, bad.i) + ' of ' + PL.theName(bad.wall.label)) : 'Beyond the edge of ' + PL.theName(bad.wall.label)) : 'Overlaps ' + PL.theName(bad.block.label);
      t.appendChild(h('div', { class: 'acts pad', data: { fix: 'inside' } }, h('button', { class: 'bt f bl', onclick: () => moveInside(w) }, w.parent ? 'Move inside' : 'Move clear')));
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
    } else size.push(lenCell(w.shape === 'tree' ? 'Crown' : w.shape === 'tower' ? 'Base' : 'Diameter', b.d, !!m.d, () => pad({ title: acrossOf(w), sub: w.shape === 'tower' ? 'Outer faces of the legs at the ground, or of the pole.' : 'Outside to outside.', value: b.d, min: 20, max: 60000,
      // 6.14.1: a diameter that would put it past a wall or into another thing is refused (it grows on both sides)
      check: w.parent ? fitCheck(w, b.d, (x, p, v) => round1(w, x, p, v)) : null, onDone: (v) => setBlock(b.id, (x, p) => { round1(w, x, p, v); x.m = Object.assign({}, x.m, { d: 1 }); }) })));
    if (w.shape !== 'zone' && w.shape !== 'hole' && w.kind !== 'powerline') size.push(heightCell(w));
    // 6.18.2: Mounting (an AC unit, a cooler, a dish, a mast); a power line by its voltage; an outlet's surround
    const own = [], up = [mountRow(w)], dims = [C.line('size', size)];
    if (w.kind === 'powerline') { const l = lineCells(w); up.push(l[1]); own.push(l[0], l[2]); }
    if (w.k.slab) own.push(h('div', { class: 'cd wide', data: { row: 'slab' } }, rowHead('Columns', 'None on this area'), h('p', { class: 'hint', text: 'Panels may extend over it.' })));
    if (w.k.keep) own.push(h('div', { class: 'cd wide', data: { row: 'keep' } }, rowHead('Civil block clearance', U.mm(w.k.keep) + ' mm'), h('p', { class: 'hint', text: 'Rim of the outlet to a civil block.' })));
    if (w.shape === 'tree') {
      const T0 = PL.TREES, form = T0[b.form] ? b.form : 'round', leaves = PL.LEAVES[b.leaves] ? b.leaves : 'dense';
      own.push(C.line('tree', [
        lenCell('Trunk', b.trunk == null ? 2500 : b.trunk, true, () => pad({ title: 'Clear trunk height', sub: 'Ground to the lowest foliage. 0: foliage from the ground.', value: b.trunk == null ? 2500 : b.trunk, min: 0, max: 30000, onDone: (v) => setBlock(b.id, (x) => { x.trunk = v; }) })),
        cell('Shape', T0[form].short, () => pick({ title: 'Tree shape', options: Object.keys(T0).map((kk) => ({ label: T0[kk].label, value: kk, on: kk === form })), onPick: (v) => setBlock(b.id, (x) => { x.form = v; const hh = x.h || 7000; x.trunk = Math.round((hh * T0[v].trunk) / 50) * 50; if (!(x.m && x.m.d)) x.d = Math.round((hh * T0[v].d) / 100) * 100; }) })),
        cell('Leaves', leaves === 'dense' ? 'Dense' : 'Thin', () => pick({ title: 'Leaves', sub: 'Sunlight blocked: dense about 85%, thin about 45%.', options: Object.keys(PL.LEAVES).map((kk) => ({ label: PL.LEAVES[kk].label, value: kk, on: kk === leaves })), onPick: (v) => setBlock(b.id, (x) => { x.leaves = v; }) }))]));
    }
    if (w.shape === 'tower') {
      const form = PL.TOWERS[b.form] ? b.form : 'lattice', tw = PL.towerOf(b, w.h);
      own.push(C.line('tower', [
        cell('Type', form === 'lattice' ? 'Lattice' : 'Single pole', () => pick({ title: 'Tower type', sub: 'Lattice: about 25% shade. Single pole: a full, narrow shadow.', options: Object.keys(PL.TOWERS).map((kk) => ({ label: PL.TOWERS[kk].label, value: kk, on: kk === form })), onPick: (v) => setBlock(b.id, (x) => { x.form = v; if (v === 'mono') { x.d = Math.min(x.d || 3000, 900); x.top = Math.round(x.d * 0.5); } else { x.d = Math.max(x.d || 0, 2000); x.top = 900; } }) })),
        lenCell('Top', tw.top, true, () => pad({ title: 'Width at the top', value: tw.top, min: 100, max: 10000, onDone: (v) => setBlock(b.id, (x) => { x.top = v; }) }))]));
    }
    if ((k.lift || b.lift || PL.concreteTank(b)) && w.kind !== 'powerline') up.push(lenCell(w.kind === 'ohtank' || PL.concreteTank(b) ? 'Stand height' : 'Height above base', b.lift || 0, true, () => pad({ title: 'Height above base', sub: 'Base surface to its underside.', value: b.lift || 0, min: 0, max: 30000, onDone: (v) => setBlock(b.id, (x) => { x.lift = v; }) })));
    if (w.shape === 'prism' && w.kind === 'wall') own.push(cell('Parapet', w.par ? (w.par.same ? A.len(w.par.h) : 'Per wall') : 'Off', () => parapet(w)));
    // 7.0.0: columns placed as a grid: all of them deleted by one tap (each of them alone: Delete on the model)
    const set = PL.mates(A.state.plan, w.id);
    if (set.length) own.push(cell('Grid of ' + (set.length + 1) + ' columns', 'Delete all', () => { A.change((p) => { p.blocks = p.blocks.filter((x) => x.id !== w.id && !set.includes(x.id)); }); A.select(null); toast(set.length + 1 + ' columns deleted. Undo to restore.'); }));
    // 6.15.1 (the seventh paper, P8): an AC's outdoor unit or a solar water heater by a usual size, one tap for three numbers
    if (USUAL[w.kind] && rect) dims.push(h('div', { class: 'cd wide', data: { row: 'usual' } }, rowHead('Standard size', null),
      choose(USUAL[w.kind].map((u) => [u.label, [u.l, u.w, u.h].map((x) => U.mm(x)).join('\u200a×\u200a'), b.usual === u.key, () => setUsual(w, u), u.key]))));
    frame(t, w, { size: dims, pos: w.onPar != null ? [parCell(w)] : posCells(w), height: up, options: own, more: [b.pts ? outlineRow(w) : null] });
  };
  /* ---------- 6.18.2: Mounting (the eleventh paper, section 6) ----------
     An AC unit, a desert cooler, a dish and an antenna mast stand on the roof, on the parapet (b.mount 'par': the world
     sets them on the parapet of the wall nearest to them) or, the first two, on the outside face of a wall on brackets
     (b.att, as a chajja hangs). */
  const MOUNT = { ac: ['roof', 'par', 'wall'], cooler: ['roof', 'par', 'wall'], dish: ['roof', 'par'], mast: ['roof', 'par'] };
  const MOUNT_WORD = { roof: 'On the roof', par: 'On the parapet', wall: 'On the wall' };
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
    if (how.includes('par') && sp && sp.h > 0) opts.push([MOUNT_WORD.par, Wall(P, wall) + ' · ' + U.mm(sp.h), cur === 'par', () => mountTo(w, 'par'), 'par']);
    // a wall face is offered where no other building stands against that wall there
    if (how.includes('wall') && w.b.pts && (cur === 'wall' || !faceBlocked(w, P, wall))) opts.push([MOUNT_WORD.wall, Wall(P, wall) + ', outside', cur === 'wall', () => mountTo(w, 'wall'), 'wall']);
    return h('div', { class: 'cd wide', data: { row: 'mount', mount: cur } }, rowHead('Mounting', null), choose(opts));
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
    return lenCell('From the corner', Math.max(0, Math.round(Math.min(a0, z0))), !!(w.b.m && w.b.m.pos), () => pad({ title: 'From the corner to ' + PL.theName(w.label), sub: 'Nearer corner of ' + PL.theWall(P, w.onPar) + ' to its nearest side.', value: Math.max(0, Math.round(Math.min(a0, z0))), min: 0, max: Math.max(0, Math.round(e.len - 2 * half)),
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
      lenCell('Height above ground', b.lift || 0, !!m.lift, () => pad({ title: 'Height above ground of ' + PL.theName(w.label), sub: 'Ground to its underside.', value: b.lift || 0, min: 0, max: Math.max(0, Math.round(host.top - host.base)), onDone: (v) => setBlock(w.id, (x) => { x.lift = v; x.m = Object.assign({}, x.m, { lift: 1 }); }) }))];
    frame(t, w, { size: [C.line('size', size)], pos: [pos[0]], height: [mountRow(w), pos[1]] });
  }
  /* a power line: its voltage, the height of its lowest conductor (for the drawing), and the clearance the regulations
     ask of a structure beside it */
  // 7.0.0: the voltage is asked with the distance, and is nobody's choice until it is (a plan of an earlier version keeps the word it had)
  const voltSet = (b) => PL.lineOf(b).known || (A.state.plan.q || 0) < 2;
  function voltage(w, run) {
    const id = w.id, L = PL.lineOf(w.b);
    let done = false;
    pick({ title: 'Voltage of ' + PL.theName(w.label), sub: ['As marked on the pole or stated by the DISCOM', run ? runWord(run) : ''].filter(Boolean).join(' · '),
      options: PL.LINE_KEYS.map((k) => ({ label: PL.LINES[k].label, sub: 'Horizontal clearance ' + U.mm(PL.LINES[k].h) + ' mm', value: k, on: voltSet(w.b) && k === L.key })).concat(run ? [{ label: 'Not known', value: null }] : []),
      onPick: (v) => { done = true; if (v == null) { if (run) run.skip(); return; } setBlock(id, (x) => { if (v === 'lt') delete x.kv; else x.kv = Number(v); x.m = Object.assign({}, x.m, { kv: 1 }); }, run && run.then ? { after: run.then } : undefined); },
      onClose: () => setTimeout(() => { if (!done && run && run.stop) run.stop(); }, 0) });
  }
  function lineCells(w) {
    const b = w.b, L = PL.lineOf(b), ALL = PL.LINE_KEYS.map((k) => PL.LINES[k]);
    return [
      cell('Voltage', voltSet(b) ? L.label : 'Select', () => voltage(w), voltSet(b) ? '' : 'ask'),
      lenCell('Conductor height', b.lift || 0, !!(b.m && b.m.lift), () => pad({ title: 'Height of the lowest conductor', sub: 'Ground to the lowest point of the span beside the house.', value: b.lift || 0, min: 2000, max: 40000, onDone: (v) => setBlock(b.id, (x) => { x.lift = v; x.m = Object.assign({}, x.m, { lift: 1 }); }) })),
      h('div', { class: 'cd wide', data: { row: 'clearance' } }, rowHead('Statutory clearance', voltSet(b) ? U.mm(L.h) + ' mm horizontal' : U.mm(Math.min(...ALL.map((x) => x.h))) + ' to ' + U.mm(Math.max(...ALL.map((x) => x.h))) + ' mm, by the voltage'),
        // (the rule in full, and how it is measured: docs/now/building.md. 7.0.0: two lines in place of eight)
        h('p', { class: 'hint', text: 'CEA Regulations 2023, ' + (voltSet(b) ? 'regulation ' + L.reg : 'regulations 62 and 63') + '. No structure under the line or within the clearance.' })),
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
  /* the size of a usual model, its turn and its distances kept; the three numbers count as known */
  const toUsual = (x, u) => {
    const c = G.centroid(x.pts), e = G.edge(G.ccw(x.pts), 0), a = Math.atan2(e.d[1], e.d[0]);
    x.pts = G.round(G.rect(c[0], c[1], u.l, u.w, a)); x.h = u.h; x.usual = u.key;
    x.m = Object.assign({}, x.m, { e0: 'usual', e1: 'usual', h: 'usual' });
  };
  B.toUsual = toUsual;
  const setUsual = (w, u) => resize(w, (x) => toUsual(x, u), u.label);
  /* 7.0.0: a solar water heater of any litres a day from 100 to 300: its length between the ones of the three usual models, as they were worked out by their tubes (open point 337) */
  B.heaterOf = (v) => { const l = USUAL.heater, i = v <= 200 ? 0 : 1, a = l[i], b = l[i + 1], k = (v - 100 * (i + 1)) / 100; return Object.assign({}, a, { key: 'swh' + v, label: v + ' LPD', l: Math.round((a.l + (b.l - a.l) * k) / 10) * 10 }); };
  /* 7.0.0: asked before its place, as the litres of a tank: the size was found on the card only, after the distances */
  B.heaterPad = function (w, run) {
    const now = /^swh(\d+)$/.exec(w.b.usual || ''), at = now ? Number(now[1]) : 200;
    pad({ run, known: !!w.b.usual, dim: () => { const x = A.block(w.id); return x && dimSide(x, 0); }, kind: 'int', unit: 'LPD', title: 'Capacity of ' + PL.theName(w.label), hint: 'Litres per day, on its plate', value: at, min: 100, max: 300, grid: true, presets: [100, 200, 300].map((v) => ({ label: String(v), value: v, on: at === v })),
      live: (v) => { if (v == null || v < 100 || v > 300) return ''; const u = B.heaterOf(Math.round(v)); return whole(U.mm(u.l), U.mm(u.w)) + ' mm'; },
      onDone: (v) => setBlock(w.id, (x, p) => { const held = PL.heldBy(A.state.res.W, w); toUsual(x, B.heaterOf(v)); if (held.length) PL.holdTo(p, A.S, x.id, held.map((q) => ({ i: q.i, d: Math.max(0, q.d) }))); }, { after: run && run.then }) });
  };
  /* ---------- 6.14.2 (fifth paper, 3.7; P7 of the seventh paper, 16 Dec): one order on every card. The head; Size, in
     three cells; Position, from two walls and turned; what only this kind has, under its own heading; More; Turn, Copy,
     Delete in their place. The 3D view keeps its size ---------- */
  // (a size is not broken in two at the end of a line)
  const whole = (a, b2) => a + '\u00a0×\u00a0' + b2;
  function sizeLine(w, wo) {
    if (wo) return ' · ' + whole(U.mm(Math.round(wo.L)), U.mm(Math.round(wo.P)));
    if (w.round || !w.b.pts) return w.b.d ? ' · ⌀\u00a0' + U.mm(Math.round(w.b.d)) : '';
    if (!PL.isRect(w.b.pts)) return ' · ' + w.poly.length + ' walls';
    const q = w.ins && !w.cont ? w.inner : G.ccw(w.b.pts);   // (of a part of a roof the part, as it was typed)
    return ' · ' + whole(U.mm(Math.round(G.edge(q, 0).len)), U.mm(Math.round(G.edge(q, 1).len))) + (w.ins ? '\u00a0inside' : '');
  }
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
  /* the card in the one order of every card (card.js); the house has its two actions at the end of it: on the model the whole view is the house, and a slip there would take everything */
  function frame(t, w, o) {
    C.draw(t, o);
    if (w.id === (A.state.res.W.house || {}).id) C.acts(t, [['copy', 'Duplicate', () => copy(w), 'copy'], ['trash', 'Delete', () => del(w), 'delete']]);
    if (o.hint) t.appendChild(h('p', { class: 'hint', html: o.hint }));
  }
  /* a refusal said in the card of the thing (Copy, Turn), until the next change of the plan */
  function say(w, text, kind) { A.state.note = { id: w.id, text, kind: kind || 1, ver: A.state.plan.updated }; A.redraw(); }
  B.say = say;
  /* ---------- 6.11: the cards in sections (Bharat, 10 Dec: "properly in their respective categories ... easily
     seeable ... not hidden"), as the table's card: full rows first, then the cells two to a line ---------- */
  const lnOf = (b, sm) => h('span', { class: 'ln' }, h('b', { class: 'num', text: b }), sm ? h('small', { text: sm }) : null);
  const rowHead = (label, right, link) => h('div', { class: 'cdh' }, h('small', { text: label }), right ? h('span', { class: link ? 'go' : 'qt', text: right }) : null);
  const choose = (list) => RP.ui.fitLabels(h('div', { class: 'setpick' }, list.filter(Boolean).map(([b, sm, on, fn, key]) => h('button', { class: on ? 'on' : '', data: key ? { pick: key } : {}, onclick: fn }, h('b', { text: b }), sm ? h('small', { text: sm }) : null))));
  const ftOf = (mm) => (A.S.feet !== 'pad' ? U.ft(mm) : '');
  function heightCell(w) {
    // 6.17.1: the floors beside the label ("Height · G+3"): with the mm they did not fit a cell on a phone of 360 px
    const b = w.b, m = b.m || {};
    if (PL.fromOurs(b)) { const up = PL.topOver(w, A.state.res.W.house), n = b.over == null ? b.above : null; return cell('Top above roof', h('span', { class: 'ln' }, h('b', { class: 'num', text: n === 0 ? 'Same height' : n != null ? (n > 0 ? '+' : '\u2212') + Math.abs(n) + (Math.abs(n) === 1 ? ' floor' : ' floors') : U.mmSigned(up) }), h('small', { class: 'num', text: n != null ? U.mmSigned(up) + ' mm' : A.S.feet !== 'pad' ? U.ft(Math.abs(up)) : '' })), () => typeHeight(w), m.h || b.how === 'typed' ? '' : 'ask'); }
    return cell('Height' + (b.floors ? ' · ' + floorsWord(b.floors, !!w.parent) : ''), h('span', { class: 'ln' }, h('b', { class: 'num', text: U.mm(w.h) }), A.S.feet !== 'pad' ? h('small', { class: 'num', text: U.ft(w.h) }) : null), () => typeHeight(w), m.h || b.how === 'tape' || b.how === 'laser' || b.how === 'typed' ? '' : 'ask');
  }
  /* the outline: Edit corners and Redraw outline, always in sight */
  /* 6.14: the area of a roof typed inside its parapet is the area inside it */
  // 7.0.0: of a part of a roof the part, by its own sides (PL.measured), never the roof as it is drawn past it
  const areaIn = (w) => PL.measured(w).area;
  function outlineRow(w) {
    const n = w.poly.length, rect = PL.isRect(w.b.pts);
    return h('div', { class: 'cd wide', data: { row: 'outline' } }, rowHead('Outline', (rect ? 'Rectangle · 4 walls' : n + ' walls') + ' · ' + (areaIn(w) / 1e6).toFixed(1) + ' m²' + (w.ins ? ' inside' : '')),
      choose([['Edit corners', 'wall lengths and corners', false, () => A.setMode('shape'), 'corners'], ['Redraw outline', 'wall by wall', false, () => RP.draw.start(w), 'redraw']]));
  }
  /* the roof edge in words: what each wall has */
  function edgeWords(w) {
    const E = w.par ? w.par.edges : null, n = w.poly.length;
    if (!E) return ['No parapet', 'Parapet or railing, per wall'];
    // (a side where the roof goes on has no edge: it is not a wall without a parapet)
    const par = [], rail = [], none = [], secs = [], open = [], real = n - (w.cont || []).filter(Boolean).length;
    E.forEach((e, i) => { if (w.cont && w.cont[i]) return; if (e.rail) rail.push(i); else if (e.open) open.push(i); else if (e.wall > 0) par.push(i); else none.push(i); for (const x of e.secs || []) secs.push({ i, h: x.h }); });
    const list = (a) => (a.length === real && real > 2 ? 'all walls' : PL.wallsCell(w, a));
    const hs = [...new Set(par.map((i) => E[i].wall))], out = [];
    if (par.length) out.push('Parapet ' + (hs.length === 1 ? U.mm(hs[0]) : 'per wall') + ' · ' + list(par));
    if (open.length) out.push('Perforated ' + U.mm(E[open[0]].wall) + ' · ' + list(open));
    if (rail.length) out.push('Railing ' + U.mm(E[rail[0]].h) + ' · ' + list(rail));
    if (!par.length && !rail.length && !open.length) out.push('No parapet');
    for (const x of secs.slice(0, 2)) out.push('Section ' + U.mm(x.h) + ' · ' + PL.wallName(w, x.i));
    if (none.length && (par.length || rail.length || open.length)) out.push('No edge · ' + list(none));
    if (w.pe) out.push('On the sunshade edge · ' + list(w.pe.map((x, i) => (x ? i : -1)).filter((i) => i >= 0)));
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
      const pcs = w.cont && w.cont[i] ? [] : E ? PL.parPieces(w, i) : [{ s0: 0, s1: e.len, h: 0, solid: 0 }];   // (none drawn where the roof goes on)
      const at = (sv) => P([e.a[0] + e.d[0] * sv, e.a[1] + e.d[1] * sv]);
      const inn = P([e.a[0] - e.n[0] * 1000, e.a[1] - e.n[1] * 1000]), base = P(e.a), len = Math.hypot(inn[0] - base[0], inn[1] - base[1]) || 1, iv = [(inn[0] - base[0]) / len, (inn[1] - base[1]) / len];
      for (const pc of pcs) {
        const a = at(pc.s0), b = at(pc.s1), seg = (col, wd, extra) => '<line x1="' + f(a[0]) + '" y1="' + f(a[1]) + '" x2="' + f(b[0]) + '" y2="' + f(b[1]) + '" stroke="' + col + '" stroke-width="' + wd + '" stroke-linecap="square" ' + (extra || '') + '/>';
        const sec = E && E.secs && Math.abs(pc.h - E.wall) > 1;
        if (pc.rail) {
          svg += seg('#2F3338', Math.max(1.4, th * 0.35));
          const L = Math.hypot(b[0] - a[0], b[1] - a[1]), step = o.tick || 6;
          for (let d = 0; d <= L; d += step) { const x = a[0] + ((b[0] - a[0]) * d) / L, y = a[1] + ((b[1] - a[1]) * d) / L; svg += '<line x1="' + f(x) + '" y1="' + f(y) + '" x2="' + f(x + iv[0] * th) + '" y2="' + f(y + iv[1] * th) + '" stroke="#2F3338" stroke-width="1.1"/>'; }
        } else if (pc.solid > 0 && pc.open) svg += seg('#A08E72', th, 'style="stroke-linecap:butt" stroke-dasharray="' + f(th * 0.8) + ' ' + f(th * 0.6) + '"');
        else if (pc.solid > 0) svg += seg(sec ? '#5E5040' : '#A08E72', sec ? th + (pc.h > E.wall ? 4 : -1.5) : th);
        else svg += seg('#A9ADB5', 1.4, 'stroke-dasharray="3 3"');
      }
      if (o.nums) {
        const m2 = at(e.len / 2), out = [m2[0] - iv[0] * 14, m2[1] - iv[1] * 14];
        svg += '<circle cx="' + f(out[0]) + '" cy="' + f(out[1]) + '" r="10.5" fill="#FFFFFF" stroke="#B9BDC6" stroke-width="1.2"/><text x="' + f(out[0]) + '" y="' + f(out[1] + 4.3) + '" text-anchor="middle" font-family="Inter" font-weight="700" font-size="12" fill="#1F232A">' + (i + 1) + '</text>';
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
        if (bbx[2] - bbx[0] > word.length * 6.6 + 4 && bbx[3] - bbx[1] > 14) svg += '<text x="' + f(cx) + '" y="' + f(cy + 4.2) + '" text-anchor="middle" font-family="Inter" font-weight="600" font-size="12" fill="#5C5446">' + word.replace(/&/g, '&amp;').replace(/</g, '&lt;') + '</text>';
      }
      if (A.state.plan.site.faces != null) {
      const nb = PL.vecOf(Wd, 0), a0 = P([0, 0]), a1 = P([nb[0] * 1000, nb[1] * 1000]), L = Math.hypot(a1[0] - a0[0], a1[1] - a0[1]) || 1, u = [(a1[0] - a0[0]) / L, (a1[1] - a0[1]) / L];
      const nx = W2 - 30, ny = 30, t0 = [nx - u[0] * 11, ny - u[1] * 11], t1 = [nx + u[0] * 11, ny + u[1] * 11];
      svg += '<line x1="' + f(t0[0]) + '" y1="' + f(t0[1]) + '" x2="' + f(t1[0]) + '" y2="' + f(t1[1]) + '" stroke="#C0392B" stroke-width="2.2" stroke-linecap="round"/><circle cx="' + f(t1[0]) + '" cy="' + f(t1[1]) + '" r="2.6" fill="#C0392B"/><text x="' + f(nx + u[0] * 21) + '" y="' + f(ny + u[1] * 21 + 4) + '" text-anchor="middle" font-family="Inter" font-weight="700" font-size="12" fill="#C0392B">N</text>'; }
    }
    if (o.front) svg += '<text x="' + f(W2 / 2) + '" y="' + (H2 - 2) + '" text-anchor="middle" font-family="Inter" font-weight="600" font-size="12" letter-spacing=".6" fill="#6B6F78">FRONT</text>';
    return svg + '</svg>';
  };
  function edgeRow(w) {
    const ws = edgeWords(w);
    return h('button', { class: 'cd wide pan', data: { row: 'edge' }, onclick: () => roofEdge(w) },
      h('span', { class: 'cdh' }, h('small', { text: 'Roof edge' }), h('span', { class: 'go', text: 'Edit walls ›' })),
      h('span', { class: 'prow' }, h('span', { class: 'ew' }, h('b', { class: 'num', text: ws[0] }), ws.slice(1).map((x) => h('small', { text: x }))),
        h('span', { class: 'edraw', html: B.edgeSvg(w, 58, 74, { pad: 5, th: 3, tick: 4 }) })));
  }
  /* 6.17.2 (the tenth paper, M7): the walls with a road alongside. For the 3D view, the PDF's pictures and the video only: no dimension and no
     shade follows from it. (The wall colour and the roof finish: 7.0.0, House appearance, js/appear.js) */
  const roadWalls = (w) => ((A.state.plan.site.sides || []).filter((x) => x && x.kind === 'road' && x.wall < w.poly.length).map((x) => x.wall));
  const roadText = (w) => { const r = roadWalls(w); return r.length ? cap(PL.wallsCell(w, r)) : 'None'; };
  function roadSheet(w) {
    sheet({ title: 'Adjoining road', sub: 'Shown in the 3D view. No effect on shading.', content: (api) => {
      const W = A.state.res.W, H = W.house, on = roadWalls(H);
      return [h('div', { class: 'chips', data: { road: 'walls' } }, H.poly.map((_, i) => {
        const e = G.edge(H.poly, i);
        if (e.len < 1000) return null;
        const c = G.centroid(H.poly), mid = [(e.a[0] + e.b[0]) / 2, (e.a[1] + e.b[1]) / 2];
        const k = (mid[0] + e.n[0] * 10 - c[0]) ** 2 + (mid[1] + e.n[1] * 10 - c[1]) ** 2 > (mid[0] - c[0]) ** 2 + (mid[1] - c[1]) ** 2 ? 1 : -1;
        return h('button', { class: 'chip' + (on.includes(i) ? ' on' : ''), data: { wall: i }, text: PL.wallTag(H, i) + ' · ' + RP.sun.compass(PL.bearingOf(W, [e.n[0] * k, e.n[1] * k])), onclick: () => { A.change((p) => { PL.setSide(p, i, on.includes(i) ? null : 'road'); }, { keepPanels: true }); api.refresh(); } });
      }))];
    } });
  }
  // for the links of the checks and the emulator's pictures
  B.wallColour = () => RP.appear.open();
  B.road = () => { const H = A.state.res && A.state.res.W.house; if (H) roadSheet(H); };
  /* a building (the house, a floor, a room, a mumty, a neighbour): its sizes, where it is, its door, its roof edge and
     chajja, then its outline, finish and panels */
  function buildingCard(t, w) {
    const st = A.state, b = w.b, k = w.k, W = st.res.W, m = b.m || {}, rect = PL.isRect(b.pts), house = W.house && w.id === W.house.id;
    const size = [];
    if (rect) {
      const pts = G.ccw(b.pts), walls = w.ins && (w.kind === 'mumty' || w.kind === 'room');
      size.push(C.line('size', [lenCell(PL.sizeName(w, 0), G.edge(pts, 0).len, !!m.e0, () => typeSide(w, 0)), lenCell(PL.sizeName(w, 1), G.edge(pts, 1).len, !!m.e1, () => typeSide(w, 1)), heightCell(w)], w.ins ? 'Roof inside the parapet' : null));
      // 6.14.1: a mumty or a room with a parapet is typed inside it; its walls are shown too, and either can be typed
      if (walls) { const wp = PL.wallsOf(w); size.push(C.line('walls', [lenCell('Length', G.edge(wp, 0).len, true, () => typeWalls(w, 0)), lenCell('Width', G.edge(wp, 1).len, true, () => typeWalls(w, 1))], 'Walls')); }
    } else size.push(C.line('size', [cell('Shape', w.poly.length + ' walls', () => A.setMode('shape')), cell(w.ins ? 'Area inside' : 'Area', h('b', { class: 'num', text: (areaIn(w) / 1e6).toFixed(1) + ' m²' }), () => A.setMode('shape')), heightCell(w)]));
    const f = st.plan.site.faces;
    const pos = house ? [cell('House facing', f == null ? 'Not set' : Math.round(f) + '° ' + RP.sun.compass(f), B.direction, f == null ? 'unset' : A.state.plan.site.facesHow === 'chip' ? 'ask' : '')] : posCells(w);
    const door = w.kind === 'mumty' ? PL.doorOf(w, W) : null, own = [];
    // (7.0.0, the third improvement round: the wall the app took for the door stood there as firm as a measured number: grey until somebody has said it)
    if (door) own.push(cell('Door', h('span', { class: 'ln' }, h('b', { text: Wall(w, door.wall) + (door.w ? ' · ' + U.mm(door.w) : '') }), h('small', { text: (door.out ? 'opens onto the roof' : 'opens in') + ', hinge ' + (door.hinge === 'r' ? 'right' : 'left') })), () => doorSheet(w), (b.door && b.door.wall != null ? ((st.res.issues || []).some((i) => i.ref && i.ref.door && i.ref.block === w.id) ? 'bad ' : '') : 'ask ') + 'wide', 'door'));
    // 7.0.0: a metal sheet or a clay tile roof has its slopes in the place of a parapet
    const slopes = RP.adding.slopeCells(w, (l, v, fn) => cell(l, h('b', { class: /^\d/.test(v) ? 'num' : '', text: v }), fn));
    own.push(...(slopes || [edgeRow(w)]),
      cell('Sunshade', b.ch && b.ch.out > 0 ? h('span', { class: 'ln' }, h('b', { class: 'num', text: U.mm(b.ch.out) }), h('small', { text: Array.isArray(b.ch.es) && b.ch.es.length === b.pts.length ? PL.wallsCell(w, b.ch.es.map((x, i) => (x ? i : -1)).filter((i) => i >= 0)) : 'all walls' })) : 'Off', () => chajja(w)),
      cell('Roof type', PL.ROOFS[PL.roofOf(b)].label, () => RP.adding.roofType(w)),
      house ? cell('Adjoining road', roadText(w), () => roadSheet(w)) : null,
      // 7.0.0: a floor the family plans on it: its roof is kept free, and the shade of that floor is told (PL.planned)
      w.own && w.kind === 'part' ? cell('Planned floor', b.next ? '1 floor' : 'None', () => setBlock(b.id, (x) => { if (x.next) delete x.next; else x.next = 1; }, b.next ? undefined : { note: PL.low(w.label) + ' kept free' }), '', 'next') : null,
      w.own && PL.ROOFS[PL.roofOf(b)].panels && !PL.planned(w) ? cell('Panels on top', (b.solar != null ? b.solar : k.solar) ? 'Yes' : 'No', () => { const no = b.solar != null ? b.solar : k.solar; setBlock(b.id, (x) => { x.solar = !no; }, no ? { note: PL.low(w.label) + ' kept free' } : undefined); }) : null);
    frame(t, w, { size, pos, options: own, more: [outlineRow(w)],
      height: [k.lift || b.lift ? lenCell('Height above base', b.lift || 0, true, () => pad({ title: 'Height above base', value: b.lift || 0, min: 0, max: 30000, onDone: (v) => setBlock(b.id, (x) => { x.lift = v; }) })) : null],
      // 7.0.0: how a building looks is one row (js/appear.js)
      look: [RP.appear.cell(w, { cell, lnOf, setBlock })] });
  }

  /* 6.11: the roof edge of a building, wall by wall (Bharat, 10 Dec: "first we do parapet normally and then choose
     any wall or walls to convert it into railing"; "we can have parapet on the mumty too ... 1,2 layers of bricks in
     height or maybe more or they can be any thick"); sections of another height (a stretch taller or lower) */
  const PAR_H = [{ label: '1 course of brick · 100', value: 100 }, { label: '2 courses · 200', value: 200 }].concat([300, 600, 900, 1050].map((x) => ({ label: U.mm(x) + ' · ' + U.ft(x), value: x })));
  // done: when the sheet is closed (it was opened from the parapet's pad of a new plan)
  function roofEdge(w0, done) {
    const id = w0.id;
    const tidy = (par, n) => {
      if (Array.isArray(par.hs) && (par.hs.length !== n || par.hs.every((v) => v == null))) delete par.hs;
      if (Array.isArray(par.ks) && (par.ks.length !== n || par.ks.every((v) => !v))) delete par.ks;
      if (Array.isArray(par.secs) && !par.secs.length) delete par.secs;
    };
    // a parapet started on a mumty or a room is low and thin (Bharat, 10 Dec: "small 1,2 layers of bricks in height or maybe
    // more"): two courses, half a brick; on the house and a floor, Company settings' parapet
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
        if (bad && bad.wall && bad.below && !(was && PL.misfit(W0, was))) return cap(PL.theName(x.label)) + ' would project ' + U.mm(bad.by) + ' mm onto the sunshade of ' + PL.theWall(bad.wall, bad.i) + '. Move it inside the wall below first.';
      }
      return null;
    };
    // (7.0.0: its height counts as known once a height was typed, or where no wall has a parapet of brick: a railing chosen for one side left the standard 900 of the others as if it were measured)
    const setPar = (fn, typed) => setBlock(id, (y) => { const n = y.pts.length, fresh = !y.par; y.par = Object.assign(low ? { h: 200, t: 115 } : { h: A.S.parapetH, t: A.S.parapetT }, y.par || {}); if (fresh) y.par.hs = new Array(n).fill(0); fn(y.par, n); tidy(y.par, n); if (typed || !y.pts.some((_, i) => (y.par.ks || [])[i] !== 'rail' && ((y.par.hs || [])[i] != null ? y.par.hs[i] : y.par.h) > 0)) y.m = Object.assign({}, y.m, { par: 1 }); });
    sheet({ title: 'Roof edge', sub: w0.label, onClose: () => { if (done) done(); }, content: (api) => {
      const w = A.block(id) || w0, b = w.b, n = w.poly.length, E = w.par ? w.par.edges : null, R = PL.railOf(b.par), W = A.state.res.W;
      const kindOf = (i) => (!E ? 'none' : E[i].rail ? 'rail' : E[i].wall > 0 ? (E[i].open ? 'open' : 'par') : 'none');
      const ch = b.ch || {}, hasCh = (i) => ch.out > 0 && (!Array.isArray(ch.es) || ch.es.length !== n || !!ch.es[i]);
      const peAt = (i) => Array.isArray(ch.pe) && ch.pe.length === n && !!ch.pe[i];
      const setPe = (i, v) => setBlock(id, (y) => { const nn = y.pts.length, c = Object.assign({}, y.ch), pe = Array.isArray(c.pe) && c.pe.length === nn ? c.pe.slice() : new Array(nn).fill(false); pe[i] = v; c.pe = pe; if (v) c.down = 0; if (!pe.some(Boolean)) delete c.pe; y.ch = c; });
      const chip = (label, on, fn, key) => h('button', { class: 'chip' + (on ? ' on' : ''), data: { edge: key }, text: label, onclick: () => { refused = null; fn(); setTimeout(() => api.refresh(), 0); } });
      const out = [h('div', { class: 'edgeart' }, h('span', { html: B.edgeSvg(w, 300, 178, { nums: true, pad: 30, th: 6, tick: 7, front: w.kind === 'house', things: true }) }),
        h('div', { class: 'edgekey', html: '<i class="k1"></i>Parapet <i class="k2"></i>Railing <i class="k3"></i>Section <i class="k4"></i>None' }))];
      const M = PL.measured(w);
      for (let i = 0; i < n; i++) {
        const e = G.edge(w.poly, i), kd = kindOf(i), face = A.state.plan.site.faces == null ? '' : RP.sun.compass(PL.bearingOf(W, e.n)) + ' · ';
        // 7.0.0, a part of a roof: where the roof goes on there is no edge to set
        if (M.sides[i].goes) { out.push(h('div', { class: 'lbl edgel', data: { goes: i } }, h('span', { text: PL.wallTag(w, i) + ' · ' + face + 'the roof continues' }))); continue; }
        const val = kd === 'rail' ? U.mm(R.h) : kd === 'par' || kd === 'open' ? U.mm(E[i].wall) + (E[i].secs ? ' · section' : '') : E && E[i].secs ? 'section' : 'None';
        out.push(h('div', { class: 'lbl edgel' }, h('span', { text: PL.wallTag(w, i) + ' · ' + face + U.mm(Math.round(M.sides[i].len)) + (M.inside && !M.part ? ' inside' : ' long') }),
          kd === 'par' || kd === 'open' ? h('button', { class: 'lk', text: val, onclick: () => pad({ back: api, title: 'Parapet, ' + PL.wallName(w, i), usual: [300, 1500], usualName: 'a parapet height', sub: 'Roof surface to the top of the parapet.', value: E[i].wall, min: 50, max: 3000, presets: PAR_H, onDone: (x) => setPar((par, nn) => { par.hs = Array.isArray(par.hs) && par.hs.length === nn ? par.hs.slice() : new Array(nn).fill(null); par.hs[i] = x === par.h ? null : x; }, true) }) }) : h('span', { class: 'ev', text: val })));
        out.push(h('div', { class: 'chips', data: { wall: i } },
          chip('Parapet', kd === 'par', () => setPar((par, nn) => { par.ks = Array.isArray(par.ks) && par.ks.length === nn ? par.ks.slice() : new Array(nn).fill(null); par.ks[i] = null; par.hs = Array.isArray(par.hs) && par.hs.length === nn ? par.hs.slice() : new Array(nn).fill(null); if (par.hs[i] === 0) par.hs[i] = null; if (!(par.h > 0)) par.h = low ? 200 : A.S.parapetH; }), 'par'),
          // 7.0.0: a parapet with openings (jali): the sun comes through its open share
          chip('Perforated', kd === 'open', () => setPar((par, nn) => { par.ks = Array.isArray(par.ks) && par.ks.length === nn ? par.ks.slice() : new Array(nn).fill(null); par.ks[i] = 'open'; par.hs = Array.isArray(par.hs) && par.hs.length === nn ? par.hs.slice() : new Array(nn).fill(null); if (par.hs[i] === 0) par.hs[i] = null; if (!(par.h > 0)) par.h = A.S.parapetH; }), 'open'),
          chip('Railing', kd === 'rail', () => setPar((par, nn) => { par.ks = Array.isArray(par.ks) && par.ks.length === nn ? par.ks.slice() : new Array(nn).fill(null); par.ks[i] = 'rail'; }), 'rail'),
          chip('None', kd === 'none', () => setPar((par, nn) => { par.ks = Array.isArray(par.ks) && par.ks.length === nn ? par.ks.slice() : new Array(nn).fill(null); par.ks[i] = null; par.hs = Array.isArray(par.hs) && par.hs.length === nn ? par.hs.slice() : new Array(nn).fill(null); par.hs[i] = 0; }), 'none')));
        // 6.14: a wall with a chajja: its parapet or railing on the wall, or on the chajja's edge
        // 6.14.2 (open point 276): not on the chajja edge where a building stands against the wall: there is no chajja there
        const by = kd !== 'none' && hasCh(i) ? PL.chajjaBlocked(w, W, i) : null;
        if (kd !== 'none' && hasCh(i) && (!by || peAt(i))) out.push(h('div', { class: 'chips', data: { stands: i } }, h('span', { class: 'chipl', text: 'Mounted on' }),
          chip('The wall', !peAt(i), () => setPe(i, false), 'onwall'),
          by ? null : chip('The sunshade edge', peAt(i), () => { if (peAt(i)) return; const why = onStrip(i); if (why) refused = { i, text: why }; else setPe(i, true); }, 'onedge')));
        if (refused && refused.i === i) out.push(h('p', { class: 'hint red', data: { standsrefuse: i } }, refused.text));
        if (by) out.push(h('p', { class: 'hint' + (peAt(i) ? ' red' : ''), data: { standsno: i } }, 'No sunshade here: ' + PL.theName(by) + ' adjoins this wall.' + (peAt(i) ? ' Select The wall.' : '')));
      }
      const kv = (k, v, fn, key) => h('button', { class: 'kv', data: key ? { kv: key } : {}, onclick: fn }, h('span', { class: 'k', text: k }), h('span', { class: 'vv', text: v }));
      if (E && E.some((e) => !e.rail && e.wall > 0)) {
        out.push(h('div', { class: 'lbl', text: 'Parapet' }));
        out.push(h('div', { class: 'g' },
          kv('Height', U.mm(b.par.h || 0) + ' mm', () => pad({ back: api, title: 'Parapet height', sub: 'Roof surface to the top. All walls without a height of their own.', value: b.par.h || A.S.parapetH, min: 50, max: 3000, presets: PAR_H, onDone: (x) => setPar((par) => { par.h = x; }, true) }), 'parh'),
          kv('Thickness', U.mm(b.par.t || A.S.parapetT) + ' mm', () => pad({ back: api, title: 'Parapet thickness', sub: 'Half brick: about 115. One brick: about 230.', value: b.par.t || A.S.parapetT, min: 50, max: 600, presets: [115, 150, 230, 250].map((x) => ({ label: U.mm(x), value: x })), onDone: (x) => setPar((par) => { par.t = x; delete par.ts; }) }), 'part'),
          E.some((e) => e.open) ? kv('Open share', Math.round(PL.openOf(b.par) * 100) + '%', () => pad({ back: api, kind: 'int', unit: '%', title: 'Open share', sub: 'Openings, share of the wall face.', value: Math.round(PL.openOf(b.par) * 100), min: 5, max: 90, presets: [20, 30, 40, 50].map((x) => ({ label: x + '%', value: x })), onDone: (x) => setPar((par) => { par.open = x; }) }), 'open') : null));
      }
      if (E && E.some((e) => e.rail)) {
        const setRail = (fn) => setPar((par) => { par.rail = Object.assign({}, PL.RAIL, par.rail || {}); fn(par.rail); });
        out.push(h('div', { class: 'lbl', text: 'Railing' }));
        out.push(h('div', { class: 'g' },
          kv('Height, from the roof', U.mm(R.h) + ' mm', () => pad({ back: api, title: 'Railing height', sub: 'Roof surface to the top of the railing.', value: R.h, min: 300, max: 3000, presets: [900, 1000, 1100, 1200].map((x) => ({ label: U.mm(x) + ' · ' + U.ft(x), value: x })), onDone: (x) => setRail((r) => { r.h = x; }) }), 'railh'),
          kv('Base wall', R.base ? U.mm(R.base) + ' mm high' : 'None', () => pad({ back: api, title: 'Base wall under the railing', sub: '0: railing fixed to the roof surface.', value: R.base, min: 0, max: 1500, presets: [0, 100, 150, 230, 300].map((x) => ({ label: U.mm(x), value: x })), onDone: (x) => setRail((r) => { r.base = x; }) }), 'railb'),
          kv('Type', R.type === 'pipes' ? 'Steel pipes' : 'Steel bars', () => { setRail((r) => { r.type = r.type === 'pipes' ? 'bars' : 'pipes'; }); setTimeout(() => api.refresh(), 0); }, 'railt')));
      }
      out.push(h('div', { class: 'lbl', text: 'Sections of another height' }));
      const secs = (b.par && Array.isArray(b.par.secs)) ? b.par.secs : [];
      if (secs.length) out.push(h('div', { class: 'g' }, secs.map((x, j) => kv(Wall(w, x.i) + ' · ' + U.mm(x.at || 0) + ' from the corner · ' + U.mm(x.len) + ' long', U.mm(x.h) + ' high', () => sectionSheet(w, j, api), 'sec' + j))));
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
    sheet({ title: 'Section of the roof edge', sub: 'Part of a wall at another height. 0: gap.', content: (api) => {
      const x = cur() || (made != null ? ((A.block(id) || w0).b.par.secs || [])[made] : start), w = A.block(id) || w0;
      if (!x) return [];
      const kv = (k, v, fn, key) => h('button', { class: 'kv', data: { kv: key }, onclick: fn }, h('span', { class: 'k', text: k }), h('span', { class: 'vv', text: v }));
      return [
        h('div', { class: 'lbl', text: 'Wall' }),
        h('div', { class: 'chips' }, w.poly.map((_, i) => h('button', { class: 'chip' + (x.i === i ? ' on' : ''), text: PL.wallTag(w, i), onclick: () => { setSec((y) => { y.i = i; }); setTimeout(() => api.refresh(), 0); } }))),
        h('div', { class: 'g' },
          kv('From the corner', U.mm(x.at) + ' mm', () => pad({ back: api, title: 'From the corner to the section', sub: 'First corner of ' + PL.theWall(w, x.i) + ' to the start of the section.', value: x.at, min: 0, max: 200000, onDone: (v) => setSec((y) => { y.at = v; }) }), 'at'),
          kv('Length', U.mm(x.len) + ' mm', () => pad({ back: api, title: 'Length of the section', value: x.len, min: 50, max: 200000, onDone: (v) => setSec((y) => { y.len = v; }) }), 'len'),
          kv('Height', U.mm(x.h) + ' mm', () => pad({ back: api, title: 'Height of the section', sub: 'Roof surface to the top of the section. 0: gap.', value: x.h, min: 0, max: 6000, presets: PAR_H, onDone: (v) => setSec((y) => { y.h = v; }) }), 'h')),
        h('div', { class: 'acts pad', style: { marginTop: '12px' } }, h('button', { class: 'bt gy bl', onclick: () => { api.close(); setBlock(id, (y) => { if (y.par && Array.isArray(y.par.secs)) { y.par.secs = y.par.secs.filter((_, k) => k !== made); if (!y.par.secs.length) delete y.par.secs; } }); if (up) setTimeout(() => up.refresh(), 0); } }, 'Remove this section')),
      ];
    }, onClose: () => { if (up) setTimeout(() => up.refresh(), 0); } });
  }

  /* 6.11: a tank: its size as measured, its air vent pipe, and how near the structure stands to it */
  const PIPE_TOPS = [['cowl', 'Cowl'], ['bend', 'Bend'], ['open', 'Open']];
  function tankClear(w) {
    const res = A.state.res, out = [], gap = A.PS().tankGap != null ? A.PS().tankGap : 20, r = (w.b.d || 1000) / 2;
    const pipe = (res.W.extra || []).find((x) => x.id === w.id + '~p');
    const gapTo = (sq, c, rr) => (G.inPoly(sq, c[0], c[1]) ? -G.distToPoly(sq, c) : G.distToPoly(sq, c)) - rr;
    for (const g of res.ours) {
      if (!g.kg || !g.legs || g.on !== w.parent) continue;
      let best = null;
      for (const l of g.legs) { const d = gapTo(l.sq, w.c, r); if (!best || d < best.d) best = { d, l }; }
      if (best && best.d < 800) out.push({ key: 'block', text: 'Civil block ' + best.l.name + ' of ' + g.name + (best.d < 0 ? ': on the tank' : ': ' + U.mm(Math.round(best.d)) + ' mm from the tank'), sub: U.mm(gap) + ' mm required for casting', bad: best.d < gap - 0.5 });
      const lid = G.circle(w.c[0], w.c[1], 210, 16);
      if (G.overlap(lid, g.steelFoot)) {
        let a = Infinity, b2 = -Infinity;
        for (const q of lid) { const v = g.local(q)[1]; a = Math.min(a, v); b2 = Math.max(b2, v); }
        const low = Math.round(RP.solar.lowOver(g, a, b2) - w.top);
        out.push({ key: 'lid', text: 'Steel over the lid: ' + U.mm(low) + ' mm', sub: 'About 450 mm required to open the lid', warn: low < 450 });
      }
      if (pipe) {
        let pb = null;
        for (const l of g.legs) { const d = gapTo(l.sq, pipe.c, pipe.pipe.d / 2); if (!pb || d < pb.d) pb = { d, l }; }
        if (pb && pb.d < 800) out.push({ key: 'pblock', text: 'Civil block ' + pb.l.name + ': ' + (pb.d < 0 ? 'on the pipe' : U.mm(Math.round(pb.d)) + ' mm from the pipe'), sub: U.mm(gap) + ' mm required for casting', bad: pb.d < gap - 0.5 });
        if (G.inPoly(g.steelFoot, pipe.c[0], pipe.c[1])) { const v = g.local(pipe.c)[1], low = Math.round(RP.solar.lowOver(g, v - 40, v + 40) - pipe.top); out.push({ key: 'pipe', text: 'Air vent pipe: ' + (low < 0 ? U.mm(-low) + ' mm into the steel' : U.mm(low) + ' mm under the steel'), sub: U.mm(A.PS().clearance || 150) + ' mm required, as over any object', bad: low < (A.PS().clearance || 150) - 0.5 }); }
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
    const size = [C.line('size', [
      cell('Diameter', lnOf(U.mm(b.d), m.d ? ftOf(b.d) : 'standard'), () => pad({ title: acrossOf(w), sub: 'Outside to outside, at its widest.', value: b.d, min: 200, max: 6000, check: w.parent ? fitCheck(w, b.d, (x, p, v) => round1(w, x, p, v)) : null, onDone: (v) => setBlock(b.id, (x, p) => { round1(w, x, p, v); x.m = Object.assign({}, x.m, { d: 1 }); }) }), m.d ? '' : 'ask'),
      cell('Height', lnOf(U.mm(w.h), m.h ? ftOf(w.h) : 'standard'), () => typeHeight(w), m.h ? '' : 'ask'),
      cell('Capacity', lnOf(U.num(b.litres || 1000) + ' L', 'standard size'), () => pick({ title: 'Tank capacity', sub: 'Sets the standard diameter and height.', options: Object.keys(PL.LITRES).map((l) => ({ label: U.num(Number(l)) + ' L', sub: '⌀ ' + U.mm(PL.LITRES[l][0]) + ' × ' + U.mm(PL.LITRES[l][1]), value: +l, on: +l === (b.litres || 1000) })), onPick: (v) => setLitres(w, v) }))])];
    const own = [], up = [];
    if (w.k.lift || b.lift) up.push(lenCell('Stand height', b.lift || 0, true, () => pad({ title: 'Stand height', sub: 'Base surface to the underside of the tank.', value: b.lift || 0, min: 0, max: 30000, onDone: (v) => setBlock(b.id, (x) => { x.lift = v; }) })));
    // its air vent pipe
    const cells = [];
    const sideP = P ? sideWord(w, [Math.cos(P.ang), Math.sin(P.ang)]) : '';
    cells.push(h('div', { class: 'cd wide', data: { row: 'pipe' } }, rowHead('Pipe', P ? U.mm(Math.max(0, Math.round(P.gap))) + ' from the tank · ' + sideP : null),
      choose([['None', 'no pipe', !P, () => setBlock(b.id, (x) => { delete x.pipe; }), 'nopipe'], ['Beside the tank', P ? U.mm(P.d) + ' mm, ' + U.mm(P.z1 - P.z0) + ' high' : U.mm(PL.PIPE.d) + ' mm, ' + U.mm(PL.PIPE.h) + ' high', !!P, () => { if (!P) { const sp = PL.pipeSpot(W, w); setBlock(b.id, (x) => { x.pipe = { dx: sp.dx, dy: sp.dy, d: PL.PIPE.d, h: PL.PIPE.h, top: PL.PIPE.top }; }); } }, 'pipe']])));
    if (P) {
      const setPipe = (fn) => setBlock(b.id, (x) => { x.pipe = Object.assign({}, PL.PIPE, x.pipe || {}); fn(x.pipe); });
      const dirNow = [Math.cos(P.ang), Math.sin(P.ang)], gapNow = Math.max(0, Math.round(P.gap));
      // the pipe put toward v at gap g, or a toast where it cannot stand
      const putPipe = (v, g, d) => {
        const at = pipeAt(w, v, g, d);
        if (!at.ok) { toast('No space there: a wall or another object is in the way.'); return; }
        setPipe((q) => { q.d = d; q.dx = Math.round((at.c[0] - w.c[0]) * 10) / 10; q.dy = Math.round((at.c[1] - w.c[1]) * 10) / 10; });
      };
      cells.push(cell('Pipe height', lnOf(U.mm(P.z1 - P.z0), 'above the roof'), () => pad({ title: 'Height of the air vent pipe', sub: 'Roof surface to its top.', value: P.z1 - P.z0, min: 100, max: 10000, presets: [1000, 1500, 2000].map((x) => ({ label: U.mm(x), value: x })), onDone: (v) => setPipe((q) => { q.h = v; }) })));
      cells.push(cell('Pipe size', lnOf(U.mm(P.d) + ' mm', 'PVC, outside'), () => pad({ title: 'Diameter of the air vent pipe', sub: 'Outside diameter.', value: P.d, min: 20, max: 300, presets: [50, 75, 110].map((x) => ({ label: U.mm(x) + ' mm', value: x })), onDone: (v) => putPipe(dirNow, gapNow, v) })));
      cells.push(cell('Gap from the tank', lnOf(U.mm(gapNow), 'tank side to pipe side'), () => pad({ title: 'Gap from the tank to the pipe', sub: 'Tank side to pipe side.', value: gapNow, min: 0, max: 20000, onDone: (v) => putPipe(dirNow, v, P.d) })));
      // the side of the tank it stands on, by the walls of the roof the tank stands on
      const host = w.parent ? W.by.get(w.parent) : null, ref = host ? host.inner || host.poly : null;
      const sides = ref ? ref.map((_, i) => { const e = G.edge(ref, i); return { i, v: e.n }; }) : [];
      cells.push(cell('Side of the tank', sideP, () => pick({ title: 'Side of the tank', sub: 'Toward this wall, at the same gap.', options: sides.map((x) => ({ label: Wall(host, x.i) + ' · ' + RP.sun.compass(PL.bearingOf(W, x.v)), value: x.i, on: Math.abs(x.v[0] * dirNow[0] + x.v[1] * dirNow[1] - 1) < 0.02 })), onPick: (i) => putPipe(sides[i].v, gapNow, P.d) })));
      cells.push(cell('Top', (PIPE_TOPS.find((x) => x[0] === P.top) || PIPE_TOPS[0])[1], () => pick({ title: 'Top of the pipe', options: PIPE_TOPS.map(([v, l]) => ({ label: l, value: v, on: v === P.top })), onPick: (v) => setPipe((q) => { q.top = v; }) })));
    }
    if (P) cells.push(h('button', { class: 'cd wide', data: { act: 'placepipe' }, onclick: () => { st.pipeFor = w.id; A.setMode('pipe'); } }, h('small', { text: 'Place the pipe' }), lnOf('Tap on the roof', 'near the tank')));
    own.push({ title: 'Air vent pipe', key: 'pipe', cells });
    const cl = tankClear(w);
    if (cl.length) own.push({ title: 'Clearances', key: 'clear', cells: [h('div', { class: 'cd wide clr', data: { row: 'clear' } }, rowHead('To the structure', null),
      cl.map((x) => h('div', { class: 'cl' + (x.bad ? ' bad' : x.warn ? ' warn' : ''), data: { cl: x.key } }, h('span', { class: 'cli', html: icon(x.bad ? 'x' : x.warn ? 'alert' : 'check', 12, 3) }), h('span', { class: 'clt' }, h('b', { text: x.text }), h('small', { text: x.sub })))))] });
    frame(t, w, { size, pos: posCells(w), height: up, options: own });
  }
  function pipeTray(t, w) {
    t.appendChild(h('p', { class: 'hint', html: '<b>Tap the roof</b> at the position of the air vent pipe, inside the parapet.' }));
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
    const height = cell(wallFix ? 'At the wall' : 'High side', lnOf(U.mm(w.h), fixed && fixed.top > w.z1 ? U.mm(Math.round(fixed.top - w.z1)) + ' below its top' : 'above the roof'), () => pad({ title: wallFix ? 'Height at the wall' : 'Height of the high side', sub: 'Roof surface to the sheet.', value: w.h, min: 300, max: 10000, onDone: (v) => setBlock(b.id, (x) => { x.h = v; x.m = Object.assign({}, x.m, { h: 1 }); }) }), m.h ? '' : 'ask');
    const cells = [
      h('div', { class: 'cd wide', data: { row: 'form' } }, rowHead('Type', fixed ? fixed.name : null), choose([['On posts', 'free-standing', !wallFix, () => setBlock(b.id, (x) => { x.form = 'posts'; }), 'posts'], ['Fixed to a wall', 'posts on the open side', wallFix, () => fixToWall(w), 'wall']])),
      h('div', { class: 'cd wide', data: { row: 'sheet' } }, rowHead('Sheet', null), choose([['Metal sheet', 'GI, corrugated', sh.sheet === 'tin', () => setBlock(b.id, (x) => { x.sheet = 'tin'; }), 'tin'], ['Polycarbonate', 'translucent', sh.sheet === 'poly', () => setBlock(b.id, (x) => { x.sheet = 'poly'; }), 'poly'], ['Bamboo', 'mats', sh.sheet === 'bamboo', () => setBlock(b.id, (x) => { x.sheet = 'bamboo'; }), 'bamboo']])),
      cell('Slope', lnOf(Math.round(sh.slope) + '°', 'low side ' + U.mm(Math.round(sh.lo - w.z0))), () => pick({ title: 'Slope of the sheet', sub: 'Down from the high side. Usual: 5° to 15°.', options: [0, 5, 10, 15, 20].map((v) => ({ label: v ? v + '°' : 'Flat', value: v, on: Math.round(sh.slope) === v })), onPick: (v) => setBlock(b.id, (x) => { x.slope = v; }) })),
    ];
    if (!wallFix && sh.slope > 0) cells.push(cell('Low side', lnOf(cap(PL.wallName(w, sh.low, true)), RP.sun.compass(PL.bearingOf(W, G.edge(w.poly, sh.low).n))), () => pick({ title: 'Low side of the roof', options: w.poly.map((_, i) => ({ label: cap(PL.wallName(w, i, true)) + ' · ' + RP.sun.compass(PL.bearingOf(W, G.edge(w.poly, i).n)), value: i, on: i === sh.low })), onPick: (v) => setBlock(b.id, (x) => { x.low = v; }) })));
    const sz = [];
    if (b.pts && PL.isRect(b.pts)) {
      const pts = G.ccw(b.pts), hiE = (sh.low + 2) % 4, along = wallFix ? hiE : 0;
      sz.push(lenCell(wallFix ? 'Along the wall' : 'Length', G.edge(pts, along).len, !!m['e' + along], () => typeSide(w, along % 2, wallFix ? 'Length along the wall' : 'Length')));
      sz.push(lenCell(wallFix ? 'Projection' : 'Width', G.edge(pts, (along + 1) % 4).len, !!m['e' + ((along + 1) % 4)], () => typeSide(w, (along + 1) % 2, wallFix ? 'Projection' : 'Width')));
    }
    sz.push(height);
    cells.push(cell('Posts', lnOf(String(sh.posts.length), '75 square'), null));
    if (wallFix) cells.push(h('button', { class: 'cd wide', data: { act: 'fix' }, onclick: () => fixToWall(w) }, h('small', { text: 'Fix to the nearest wall' }), lnOf(fixed ? cap(fixed.name) : 'Not fixed', 'moves it to the wall')));
    frame(t, w, { size: [C.line('size', sz)], pos: posCells(w), options: cells });
  }
  /* the wall a shed is fixed to: the inside of the roof's parapet, or the outside of a building standing on the roof
     (a mumty, a room): { e (its line, its normal toward the shed), name, top } nearest the shed */
  function wallsNear(w) {
    const W = A.state.res.W, P = w.parent ? W.by.get(w.parent) : null, out = [];
    if (!P) return out;
    const n = P.inner.length;
    for (let i = 0; i < n; i++) { const e = G.edge(P.inner, i); out.push({ a: e.a, b: e.b, d: e.d, n: [-e.n[0], -e.n[1]], len: e.len, name: 'parapet, ' + PL.wallName(P, i), top: P.z1 + (P.par ? P.par.edges[i % P.par.edges.length].h : 0) }); }
    for (const x of W.list) if (x.parent === P.id && x.shape === 'prism' && x.k.room && x.id !== w.id) {
      for (let i = 0; i < x.poly.length; i++) { const e = G.edge(x.poly, i); out.push({ a: e.a, b: e.b, d: e.d, n: e.n, len: e.len, name: PL.wallName(x, i) + ', ' + PL.low(x.label), top: x.z1 }); }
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
    if (!best) { say(w, 'No wall near this roof. Move it to a wall first.'); return; }
    const pts0 = G.ccw(b.pts), L = Math.max(G.edge(pts0, 0).len, 500), Pj = Math.max(G.edge(pts0, 1).len, 500);
    const s = Math.max(L / 2, Math.min(best.len - L / 2, (c[0] - best.a[0]) * best.d[0] + (c[1] - best.a[1]) * best.d[1]));
    const m0 = [best.a[0] + best.d[0] * s + best.n[0] * 5, best.a[1] + best.d[1] * s + best.n[1] * 5];
    const a0 = [m0[0] - best.d[0] * L / 2, m0[1] - best.d[1] * L / 2], a1 = [m0[0] + best.d[0] * L / 2, m0[1] + best.d[1] * L / 2];
    const pts = G.ccw(G.round([a0, a1, [a1[0] + best.n[0] * Pj, a1[1] + best.n[1] * Pj], [a0[0] + best.n[0] * Pj, a0[1] + best.n[1] * Pj]]));
    // the side against the wall is the high side; the opposite side is the low one
    let hi = 0, dmin = Infinity;
    for (let i = 0; i < 4; i++) { const e = G.edge(pts, i), q = [(e.a[0] + e.b[0]) / 2, (e.a[1] + e.b[1]) / 2], d = G.distSeg(q, best.a, best.b); if (d < dmin) { dmin = d; hi = i; } }
    setBlock(b.id, (x) => { x.pts = pts; x.form = 'wall'; x.low = (hi + 2) % 4; if (!x.slope) x.slope = 10; });
    toast('Fixed: ' + best.name + '.');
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
  /* a side of a thing by the wall of the roof it faces and its compass point: "Rear wall · S" */
  function sideWord(w, n, from) {
    const W = A.state.res.W, j = wallFacing(w, n, from), cp = RP.sun.compass(PL.bearingOf(W, n));
    return j >= 0 ? Wall(W.by.get(w.parent), j) + ' · ' + cp : cp;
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
    sz.push(cell('Duct height', lnOf(U.mm(b.kerb || 0), b.kerb ? 'above the roof' : 'flush'), () => pad({ title: 'Height of the duct', sub: 'Roof surface to the top of its wall. 0: flush.', value: b.kerb || 0, min: 0, max: 2000, presets: [0, 300, 450, 600].map((x) => ({ label: U.mm(x), value: x })), onDone: (v) => setBlock(b.id, (x) => { x.kerb = v; }) })));
    const cells = [cell('Cover on the opening', ({ tattar: 'Grill cover', tin: 'Metal sheet', open: 'Open' })[b.cover || 'tattar'] || 'Grill cover', () => pick({ title: 'Cover on the opening', sub: 'Columns only on a grill cover or a metal sheet.', options: [['tattar', 'Grill cover'], ['tin', 'Metal sheet'], ['open', 'Open, no cover']].map(([v, l]) => ({ label: l, value: v, on: (b.cover || 'tattar') === v })), onPick: (v) => setBlock(b.id, (x) => { x.cover = v; }) })),
      // 7.0.0 (the fifth improvement round: "no table over the courtyard" took a second object with the same four numbers, which then lay as a green mat on the customer's picture)
      cell('Panels above', b.clear ? 'No' : 'Yes', () => setBlock(b.id, (x) => { if (b.clear) delete x.clear; else x.clear = 1; }, b.clear ? undefined : { note: PL.low(w.label) + ' kept free' }))];
    const shade = [];
    shade.push(h('div', { class: 'cd wide', data: { row: 'dshade' } }, rowHead('Sheet', S2 ? '4 posts on the duct wall' : null),
      choose([['None', 'open to the sky', !S2, () => setBlock(b.id, (x) => { delete x.shade; }), 'none'], ['Metal sheet', 'GI, corrugated', !!S2 && S2.sheet === 'tin', () => setShade((q) => { q.sheet = 'tin'; }), 'tin'], ['Polycarbonate', 'translucent', !!S2 && S2.sheet === 'poly', () => setShade((q) => { q.sheet = 'poly'; }), 'poly']])));
    if (S2) {
      const pre = [...new Set([Math.ceil(ds.minH / 50) * 50, 1200, 1500, 2000].filter((x) => x >= ds.minH))].sort((a, c) => a - c);
      shade.push(cell('Height', lnOf(U.mm(S2.h), ds.raised ? 'raised to clear the duct' : 'high side'), () => pad({ title: 'Height of the roof over the duct', sub: 'Roof surface to its high side. Minimum ' + U.mm(ds.minH) + '.', value: S2.h, min: ds.minH, max: 5000, presets: pre.map((x) => ({ label: U.mm(x), value: x })), onDone: (v) => setShade((q) => { q.h = v; }) })));
      shade.push(cell('Slope', lnOf(Math.round(S2.slope) + '°', 'low side ' + U.mm(S2.h - ds.drop)), () => pick({ title: 'Slope of the roof over the duct', options: [0, 5, 10, 15, 20].map((v) => ({ label: v ? v + '°' : 'Flat', value: v, on: Math.round(S2.slope) === v })), onPick: (v) => setShade((q) => { q.slope = v; }) })));
      if (S2.slope > 0) shade.push(cell('Low side', sideOf(lowOf(S2.low)), () => pick({ title: 'Low side of the roof over the duct', sub: 'Toward this wall.', options: pts.map((_, i) => ({ label: sideOf(i), value: i, on: i === lowOf(S2.low) })), onPick: (v) => setShade((q) => { q.low = v; }) })));
      shade.push(cell('Overhang', lnOf(U.mm(S2.over), 'on all sides'), () => pad({ title: 'Overhang of the roof over the duct', sub: 'Beyond the opening, on all sides.', value: S2.over, min: 0, max: 1500, presets: [0, 100, 150, 300].map((x) => ({ label: U.mm(x), value: x })), onDone: (v) => setShade((q) => { q.over = v; }) })));
    }
    frame(t, w, { size: [C.line('size', sz)], pos: posCells(w), options: [...cells, { title: 'Roof over the duct', key: 'dshade', cells: shade }],
      more: [h('div', { class: 'cd wide', data: { row: 'outline' } }, rowHead('Outline', rect ? 'Rectangle' : n + ' sides'), choose([['Edit corners', 'side lengths and corners', false, () => A.setMode('shape'), 'corners']]))] });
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
    const slab = lenCell('Slab', w.h, true, () => pad({ title: 'Slab thickness of ' + PL.theName(w.label), value: w.h, min: 50, max: 600, presets: [100, 125, 150].map((x) => ({ label: U.mm(x), value: x })), onDone: (v) => setBlock(w.id, (x) => { if (balcony) x.lift = Math.max(0, (x.lift || 0) + (x.h || w.h) - v); x.h = v; }) }));
    frame(t, w, { size: [C.line('size', size.concat(slab))], pos: [lenCell('From the corner', gap, true, () => alongPad(w, host, wo))],
      height: balcony ? [cell('Floor level', h('span', { class: 'ln' }, h('b', { class: 'num', text: lw + U.mm(level) }), A.S.feet !== 'pad' ? h('small', { class: 'num', text: U.ft(level) }) : null), () => levelPad(w, host, fh, n))]
        : [cell('Floor', storeyWord(at.i), () => storeyPick(w, host, fh, n)), lenCell('Height above the floor', at.above, true, () => abovePad(w, host, fh, n))],
      options: balcony ? [cell('Railing', b.par && b.par.h > 0 ? A.len(b.par.h) : 'None', () => railPad(w))] : [],
      hint: '<b>Press and hold</b> to move it along the walls. The arrow sets its height.' });
  }
  /* 6.7: a gate on the outside of a wall, on the ground: double or single, its width, its height, how far it is
     from the corner; moved along the walls with a finger as a balcony is */
  function gateCard(t, w, host, wo) {
    const b = w.b, m = b.m || {}, two = b.leaves !== 1;
    const gap = Math.max(0, Math.round(Math.min(wo.s - wo.L / 2, wo.e.len - wo.s - wo.L / 2)));
    const type = cell('Type', two ? 'Double gate' : 'Single door gate', () => pick({ title: 'Type of gate', options: [
        { label: 'Double gate', sub: 'Two leaves, 3,000 (10 ft) wide', value: 2, on: two },
        { label: 'Single door gate', sub: 'One leaf, 1,000 wide', value: 1, on: !two },
      ], onPick: (v) => setBlock(w.id, (x) => {
        x.leaves = v;
        const host2 = A.block(w.parent), at = PL.wallOf(host2.poly, x.pts), L = v === 1 ? 1000 : 3000;
        x.pts = PL.wallPts(host2.poly, at.i, at.s, Math.min(L, at.e.len - 100), at.P);
      }) }));
    const size = [lenCell('Width', wo.L, !!m.e0, () => typeSide(w, 0)),
      lenCell('Height', w.h, !!m.h, () => pad({ title: 'Height of the gate', sub: 'Ground to its top. 2,100: 7 ft.', value: w.h, min: 900, max: 6000, presets: [1800, 2100, 2400, 2700].map((x) => ({ label: U.mm(x), value: x, on: x === w.h })), onDone: (v) => setBlock(w.id, (x) => { x.h = v; x.m = Object.assign({}, x.m, { h: 1 }); }) })),
    ];
    frame(t, w, { size: [C.line('size', size)], pos: [lenCell('From the corner', gap, true, () => alongPad(w, host, wo))], options: [type],
      hint: '<b>Press and hold</b> to move it along the walls.' });
  }
  /* a balcony's floor: any floor of its building, G+1 and up (6.3.1: up to the top storey) */
  function levelPad(w, host, fh, n) {
    const b = w.b, presets = [];
    for (let i = 1; i <= Math.max(1, Math.min(6, n - 1)); i++) presets.push({ label: 'G+' + i + ' · ' + U.mm(i * fh), value: i * fh, on: Math.abs((b.lift || 0) + w.h - i * fh) < 1 });
    pad({ title: 'Floor level of the balcony', sub: 'Base of ' + PL.theName(host.label) + ' to the floor of the balcony.', value: (b.lift || 0) + w.h, min: 0, max: 60000, presets, onDone: (v) => setBlock(w.id, (x) => { x.lift = Math.max(0, v - (x.h || w.h)); }) });
  }
  /* a chajja: the storey it is on, its height above that storey's floor staying as it was */
  function storeyPick(w, host, fh, n) {
    const at = storeyAt(w.b.lift || 0, fh, n), opts = [];
    for (let i = 0; i < Math.min(n, 7); i++) opts.push({ label: storeyWord(i), sub: i ? U.mm(i * fh) + ' above the ground' : 'Ground floor', value: i, on: i === at.i });
    pick({ title: 'Floor of the sunshade', sub: 'Height above the floor: ' + U.mm(at.above) + ' mm, unchanged.', options: opts, onPick: (i) => setBlock(w.id, (x) => { x.lift = i * fh + at.above; }) });
  }
  function abovePad(w, host, fh, n) {
    const at = storeyAt(w.b.lift || 0, fh, n);
    pad({ title: 'Height of the sunshade above the floor', sub: 'Floor of ' + storeyWord(at.i) + ' to its underside.', value: at.above, min: 0, max: 20000, presets: [1800, 2100, 2400, 2700].map((x) => ({ label: U.mm(x), value: x, on: x === at.above })), onDone: (v) => setBlock(w.id, (x) => { x.lift = at.i * fh + v; }) });
  }
  function railPad(w) {
    const b = w.b;
    pad({ title: 'Railing of the balcony', sub: 'Floor to the top of the railing. 0: no railing.', value: b.par && b.par.h > 0 ? b.par.h : 1000, min: 0, max: 2000, presets: [{ label: 'No railing', value: 0 }].concat([900, 1000, 1050].map((x) => ({ label: U.mm(x), value: x }))), onDone: (v) => setBlock(w.id, (x) => { x.par = v > 0 ? { h: v, t: (x.par && x.par.t) || 115, hs: [0, null, null, null] } : null; }) });
  }
  /* how far from the nearer corner of its wall: the block slides along the wall to it */
  function alongPad(w, host, wo) {
    const a = wo.s - wo.L / 2, z = wo.e.len - wo.s - wo.L / 2, fromStart = a <= z;
    pad({ title: 'From the corner to ' + PL.theName(w.label), sub: 'Nearer corner of ' + PL.theWall(host, wo.i) + ' to its nearest side.', value: Math.max(0, Math.round(Math.min(a, z))), min: 0, max: Math.max(0, Math.round(wo.e.len - wo.L)), onDone: (v) => setBlock(w.id, (x) => {
      const s = fromStart ? v + wo.L / 2 : wo.e.len - v - wo.L / 2;
      x.pts = PL.wallPts(host.poly, wo.i, s, wo.L, wo.P);
      x.m = Object.assign({}, x.m, { pos: 1 });
    }) });
  }
  /* 6.3: a hoarding: its board, and the legs it stands on */
  function hoardingCard(t, w) {
    const b = w.b, m = b.m || {}, pts = G.ccw(b.pts), legs = PL.legsOf(w), cells = [];
    cells.push(lenCell('Board length', G.edge(pts, 0).len, !!m.e0, () => typeSide(w, 0)));
    cells.push(lenCell('Board height', w.h, !!m.h, () => pad({ title: 'Height of the board', sub: 'Bottom edge to top edge.', value: w.h, min: 300, max: 20000, presets: [2400, 3000, 4500, 6000].map((x) => ({ label: U.mm(x), value: x })), onDone: (v) => setBlock(w.id, (x) => { x.h = v; x.m = Object.assign({}, x.m, { h: 1 }); }) })));
    cells.push(lenCell('Height to the board', b.lift || 0, true, () => pad({ title: 'Height to the board', sub: 'Base surface to its bottom edge.', value: b.lift || 0, min: 0, max: 60000, presets: [2400, 3000, 4500, 6000].map((x) => ({ label: U.mm(x), value: x })), onDone: (v) => setBlock(w.id, (x) => { x.lift = v; }) })));
    cells.push(cell('Legs', legs.length ? legs.length + ' · ' + U.mm(PL.LEG) + ' square' : 'None', () => pad({ kind: 'int', unit: 'legs', title: 'Legs of the hoarding', sub: 'Usual: 2 up to 7 m, 3 up to 12 m.', value: legs.length || 2, min: 1, max: 8, onDone: (v) => setBlock(w.id, (x) => { x.legs = v; }) })));
    const top = cell('Top', h('span', { class: 'ln' }, h('b', { class: 'num', text: U.mm(w.z1) }), h('small', { text: 'above the ground' })), () => {});
    const legsC = cells.pop();
    frame(t, w, { size: [C.line('size', cells.slice(0, 2))], pos: posCells(w), height: [cells[2], top], options: [legsC] });
  }

  function shapeTray(t, w) {
    const c = RP.edit.corner();
    t.appendChild(h('p', { class: 'hint', html: '<b>Drag</b> a corner. <b>+</b> on a wall adds a corner. <b>Tap a wall number</b> to enter its length.' }));
    t.appendChild(h('div', { class: 'btns' },
      c != null && w.b.pts && w.b.pts.length > 3 ? h('button', { class: 'bt rf', onclick: () => RP.edit.removeCorner(w, c) }, ic('trash', 18), 'Remove corner ' + (c + 1)) : null,
      h('button', { class: 'bt f', onclick: () => { RP.edit.setCorner(null); A.setMode(null); } }, ic('check', 18), 'Done')));
  }

  /* length (edge 1) or width (edge 2) of a rectangle; both walls that way get the number */
  function typeSide(w, i, title, run) {
    const pts = G.ccw(w.b.pts), e = G.edge(pts, i), house = w.kind === 'house';
    pad({ run, known: known(w, 'e' + i), dim: () => dimSide(A.block(w.id) || w, i), usual: house ? [2000, 40000] : w.k.room ? [1000, 30000] : null, usualName: house ? 'a wall of the house' : 'a wall of a room or a staircase headroom', title: title ? title + ' of ' + PL.theName(w.label) : PL.sizeOf(w, i), sub: w.b.side && !w.parent && A.state.res.W.home ? (i % 2 ? 'Away from the house.' : 'Along ' + PL.theWall(A.state.res.W.home, w.b.side.i) + ' of the house.') : (w.ins ? 'Inside the parapet, along the ' : 'Along the ') + PL.wallsName(w, [i, i + 2]).replace(/walls$/, w.k.room ? 'walls' : 'sides') + '.', value: Math.round(e.len), min: 50, max: 300000,
      link: () => restLink(w, i, run),
      check: fitCheck(w, Math.round(e.len), (x, p, v) => sized(w, x, p, i, v)),
      onDone: (v) => setBlock(w.id, (x, p) => {
      sized(w, x, p, i, v);
      x.m = Object.assign({}, x.m, { ['e' + i]: 1, ['e' + (i + 2)]: 1 }); delete x.usual;
      if (x.m.walls) delete x.m.walls;
    }, run && run.then ? { after: run.then } : undefined) });
  }
  /* 7.0.0 (the first improvement round): a person on the roof cannot tape how deep an upper floor is, it stands on the rest of the roof. He tapes what is left before it: from the opposite wall. Its depth follows */
  function restLink(w, i, run) {
    const x = w.b; if (!(w.kind === 'part' || w.k.slab) || x.along == null || !PL.isRect(x.pts)) return null;
    const d0 = PL.gapTo(A.state.res.W, w, x.along), o = d0 && across(w, { i: x.along, e: d0.e }), e = G.edge(G.ccw(x.pts), i);
    if (!o || typeof o.i !== 'number' || Math.abs(e.d[0] * d0.e.n[0] + e.d[1] * d0.e.n[1]) < 0.9) return null;
    const P = PL.refOf(A.state.res.W, w), name = 'From ' + PL.sideName(o, P) + ' to ' + PL.theName(w.label);
    return { text: '', label: 'From ' + PL.sideName(o, P), same: true, run: (api) => {
      pad({ run: run ? Object.assign({}, run, { name, how: '', link: null }) : null, known: known(w, 'e' + i), dim: () => { const y = A.block(w.id) || w, g = PL.gapTo(A.state.res.W, y, o.i); return g && dimDist(y, { i: o.i, d: g.d, e: g.e, inside: true }); }, title: name, value: Math.max(0, o.d), min: 0, max: Math.round(o.d + e.len - 1000),
        check: fitCheck(w, Math.max(0, o.d), (y, p, v) => sized(w, y, p, i, e.len + o.d - v)),
        onDone: (v) => setBlock(w.id, (y, p) => { sized(w, y, p, i, e.len + o.d - v); y.m = Object.assign({}, y.m, { ['e' + i]: 1, ['e' + (i + 2)]: 1 }); }, run && run.then ? { after: run.then } : undefined) });
      setTimeout(() => api.close(), 0);
    } };
  }
  /* 7.0.0: side i of a rectangle at its new length. A thing on a roof grows away from the two walls it is measured from (a headroom in a corner stays in it, its true size is never
     refused there); 6.11: what stands on it keeps its distances from its walls */
  function sized(w, x, p, i, v) {
    // (the fourth improvement round: a building at a side of the house has its length along our wall and its depth away from it as numbers of its own: typed, they were laid as long as our wall again)
    if (x.side && !x.on) { x.side = Object.assign({}, x.side, i % 2 ? { deep: v } : { len: v }); PL.keepSides(p, A.S); return; }
    const old = x.pts.map((q) => q.slice()), held = (w.kind === 'part' || w.k.slab) && x.along != null ? alongHeld(w, x) : PL.heldBy(A.state.res.W, w);
    PL.wallTo(x, i, v);
    if (w.k.room) PL.followWalls(p, x.id, old);
    if (held.length) PL.holdTo(p, A.S, x.id, held);
  }
  // a floor along a wall of the roof below stays at that wall, and at the next one
  function alongHeld(w, x) { const W = A.state.res.W, P = W.by.get(w.parent), n = P.poly.length, g = (i) => { const d = PL.gapTo(W, w, i); return d && { i, d: d.d }; }; return [g(x.along), g((x.along + 1) % n)].filter(Boolean); }
  /* 6.14.1 (Bharat, 16 Dec: "roof mumty my guy measure the roof without the parapet then he add the parapet thickness"):
     a mumty or a room is typed inside its parapet. Its card shows its walls too, and a person who taped the walls from
     the roof below types them: the roof inside the parapet is then worked out (b.m.walls marks it). */
  function typeWalls(w, i) {
    const e = G.edge(G.ccw(w.b.pts), i), we = G.edge(PL.wallsOf(w), i), delta = we.len - e.len;
    const set = (x, p, v) => sized(w, x, p, i, v - delta);
    pad({ known: known(w, 'e' + i), title: (i === 0 ? 'Length' : 'Width') + ' of the walls of ' + RP.plan.theName(w.label), sub: 'Outside to outside. Inside the parapet: ' + (delta >= 0 ? U.mm(delta) + ' less.' : U.mm(-delta) + ' more.'), value: Math.round(we.len), min: 50 + Math.max(0, Math.ceil(delta)), max: 300000,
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
    // 7.0.0: a building beside the house by its height over this roof (b.above, b.over): as it is seen from there, whatever number of floors the house has
    if (PL.fromOurs(b) && k.floors) { aboveHeight(w, run); return; }
    if (seenFromRoof(w)) { groundHeight(w, run); return; }
    if (k.floors) presets = () => (w.parent ? [1, 2, 3] : [1, 2, 3, 4, 5, 6]).map((n) => ({ label: floorsWord(n, !!w.parent), value: -n, on: now().b.floors === n }));
    else if (k.h) { const usual = (b.form && PL.TREES[b.form] && PL.TREES[b.form].h) || k.h; presets = [{ label: 'Standard · ' + U.mm(usual), value: usual }]; }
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
    pad({ run, known: known(w, 'h'), dim: () => dimHeight(now()), usual: w.kind === 'mumty' || w.kind === 'room' ? [1800, 3600] : null, usualName: 'a ' + RP.plan.low(w.label), title: 'Height of ' + PL.theName(w.label), value: w.h, min: 50, max: 200000, presets, grid: !!k.floors,
      sub: k.floors ? null : 'Base to top' + (w.shape === 'prism' && k.room ? ', without the parapet.' : '.'),
      valueOf: k.floors ? () => now().h : null,
      link: k.floors ? () => ({ text: 'Floor height ' + U.mm(fh()) + (now().b.floorH ? ', this building only' : ''), label: 'Change', short: 'Floor ' + U.mm(fh()), run: (api) => floorHere(id, api) }) : null,
      extra: { label: 'Measure with the phone', icon: 'camera', run: measure },
      onDone: (v, by) => setBlock(id, (x, p) => {
        if (v < 0) { x.floors = -v; delete x.h; x.how = 'floors'; x.m = Object.assign({}, x.m); delete x.m.h; return; }
        // (the chip Standard is the standard height, not a measurement)
        const std = !!(by && by.preset), mark = (y) => { y.h = v; y.m = Object.assign({}, y.m, { h: 1 }); if (std) delete y.m.h; };
        delete x.floors; mark(x); delete x.usual; if (!w.own) { if (std) delete x.how; else x.how = 'typed'; }
        // 7.0.0: columns placed as a grid have one height
        for (const m of PL.mates(p, id)) mark(p.blocks.find((q) => q.id === m));
      }, run && run.then ? { after: run.then } : undefined) });
  }
  /* 7.0.0 (the second improvement round): how high a tree, a palm, a tower or a pole beside the house is. A person on the roof sees how far it rises over the roof; the pad asked its height and did not say from
     where, and from the ground it hangs on the number of floors: one floor wrong moved every shadow of it by 3 m. So it is asked from our roof, as a building beside the house (b.over), or from the ground by the
     link in the pad, for a tower whose height is known */
  const seenFromRoof = (w) => !w.parent && !w.own && w.k.group === 'around' && !w.k.floors && w.kind !== 'powerline' && !!A.state.res.W.house;
  B.seenFromRoof = (w) => seenFromRoof(w);
  function groundHeight(w, run, way) {
    const id = w.id, b = w.b, now = () => A.block(id) || w, top = () => A.state.res.W.house.top, after = run && run.then ? { after: run.then } : undefined;
    const ground = way ? way === 'ground' : b.over == null && !!(b.m && b.m.h), name = cap(PL.low(w.label)) + (ground ? ' from the ground' : ' above this roof'), usual = (b.form && PL.TREES[b.form] && PL.TREES[b.form].h) || w.k.h;
    const set = (v, how, gr) => setBlock(id, (x, p) => { delete x.floors; delete x.above; if (gr) { delete x.over; x.h = Math.round(v); } else { x.over = Math.round(v); PL.syncAbove(p, A.S); } x.m = Object.assign({}, x.m, { h: 1 }); if (how) x.how = how; else { delete x.how; delete x.m.h; } delete x.usual; }, after);
    pad({ known: known(w, 'h'), run: run ? Object.assign({}, run, { name }) : null, title: name, sub: ground ? 'Ground to its top.' : 'Roof surface to its top. Below the roof: minus.', signed: !ground, value: Math.round(ground ? now().h : now().z1 - top()), min: ground ? 50 : 50 - top(), max: 200000,
      dim: () => { const x = now(), v = nearestTo(ringOf(x), camXY()); return { a: [v[0], v[1], ground ? x.base : top()], b: [v[0], v[1], x.z1], frame: frameOf(x) }; },
      presets: ground && usual ? [{ label: 'Standard \u00b7 ' + U.mm(usual), value: usual }] : null,
      link: () => ({ text: '', label: ground ? 'Above this roof' : 'From the ground', same: true, run: (api) => { groundHeight(now(), run, ground ? 'roof' : 'ground'); setTimeout(() => api.close(), 0); } }),
      extra: { label: 'Measure with the phone', icon: 'camera', run: () => RP.tools.height({ kind: 'far', title: 'Height of ' + PL.theName(w.label), distance: distanceTo(w), onDone: (v) => set(v, 'phone'), onCancel: run ? () => { const x = A.block(id); if (x) groundHeight(x, run, way); else if (run.stop) run.stop(); } : null }) },
      onDone: (v, by) => set(v, by && by.preset ? null : 'typed', ground) });
  }
  /* 7.0.0 (the second improvement round: the pad took a typed height for the roof slab and put a parapet of 900 on it, the camera measured the top; neither said so): one meaning, the top of its parapet over
     our roof, by its name, by the line on the model and in the number. The height of the parapet stands beside the floors; the slab follows from both */
  function aboveHeight(w, run) {
    const id = w.id, now = () => A.block(id) || w, H = () => A.state.res.W.house, after = run && run.then ? { after: run.then } : undefined, par = (x) => (x.par ? x.par.h : 0), name = 'Top of ' + PL.bareName(w.label) + ' above roof';
    const over = (v, how) => setBlock(id, (x, p) => { delete x.above; x.over = Math.round(v - par(now())); x.how = how; x.m = Object.assign({}, x.m, { h: 1 }); PL.syncAbove(p, A.S); }, after);
    pad({ run: run ? Object.assign({}, run, { name }) : null, known: known(w, 'h'), signed: true, minus: (w.b.above || 0) < 0, title: name, sub: 'This roof to the top of its parapet. Below this roof: minus.', value: PL.topOver(now(), H()), min: -H().top, max: 200000, grid: true,
      valueOf: () => PL.topOver(now(), H()),
      dim: () => { const x = now(), t = H().top, v = nearestTo(ringOf(x), camXY()), z = x.z1 + par(x); return { a: [v[0], v[1], t], b: [v[0], v[1], z], frame: frameOf(x), body: frameOf(x) }; },
      presets: () => [[0, 'Same'], [1, '+1 floor'], [2, '+2'], [3, '+3'], [4, '+4']].map(([n, label]) => ({ label, value: 'f' + n, on: b0(now()) === n })),
      link: () => ({ text: 'Its parapet: ' + U.mm(par(now())), label: 'Change', short: 'Parapet ' + U.mm(par(now())), run: (api) => theirParapet(id, api) }),
      extra: { label: 'Measure with the phone', icon: 'camera', run: () => RP.tools.height({ kind: 'far', title: 'Height of ' + PL.theName(w.label), distance: distanceTo(w), onDone: (v) => over(v, 'phone'), onCancel: run ? () => { const x = A.block(id); if (x) aboveHeight(x, run); else if (run.stop) run.stop(); } : null }) },
      onDone: (v) => { if (typeof v === 'string') setBlock(id, (x, p) => { x.above = Number(v.slice(1)); delete x.over; x.how = 'floors'; x.m = Object.assign({}, x.m); delete x.m.h; PL.syncAbove(p, A.S); }, after); else over(v, 'typed'); } });
  }
  /* the parapet of a building beside the house. A top that was measured stays where it is: the slab under it moves */
  function theirParapet(id, back) {
    const w = A.block(id); if (!w) return;
    const had = w.par ? w.par.h : 0;
    pad({ back, title: 'Parapet of ' + PL.theName(w.label), sub: 'Its roof to the top of its parapet. 0: no parapet.', value: had, min: 0, max: 3000, usual: [0, 1800], usualName: 'a parapet height', presets: [['None', 0], ['600', 600], ['900', 900], ['1,050', 1050]].map(([label, value]) => ({ label, value, on: had === value })), grid: true,
      onDone: (v) => setBlock(id, (x, p) => { x.par = v ? Object.assign({ t: A.S.parapetT }, x.par || {}, { h: v }) : null; if (x.over != null) x.over = Math.round(x.over + had - v); x.m = Object.assign({}, x.m, { par: 1 }); PL.syncAbove(p, A.S); }) });
  }
  const b0 = (w) => (w.b.over == null ? w.b.above : null);
  /* the floor height of one building: the plan's, or its own (a neighbour built higher, say) */
  function floorHere(id, back) {
    const w = A.block(id);
    if (!w) return;
    const own = w.b.floorH, plan = A.floorH();
    const presets = (own ? [{ label: 'As the plan · ' + U.mm(plan), value: 0 }] : []).concat(FLOOR_PRESETS(own || plan));
    pad({ title: 'Floor height of ' + RP.plan.theName(w.label), sub: 'This building only. Plan: ' + U.mm(plan) + '.', value: own || plan, min: 2000, max: 6000, presets, back,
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
      cells.push(cell('Distance from the house', lenM(fh.d), () => distancePad(w, fh), known(w, 'fd') ? '' : 'ask'));
      cells.push(cell('Direction from the house', h('span', { class: 'ln' }, h('b', { class: 'num', text: Math.round(fh.bearing) + '° ' + RP.sun.compass(fh.bearing) }), h('small', { text: 'from north' })), () => directionSheet(w, fh), known(w, 'fb') ? '' : 'ask'));
      return;
    }
    for (const d of PL.onCard(PL.wallDists(W, w), W.house)) cells.push(lenCell(PL.sideCell(d, PL.refOf(W, w)), Math.max(0, d.d), !!m.pos || (m.at || []).includes(d.i), () => typeDist(w, d)));
    if (w.b.side && !w.parent && W.home) { const v = w.b.side.off || 0; cells.push(cell('From the ' + PL.cornerWord(W.home.poly, w.b.side.i) + ' corner', v < 0 ? h('b', { class: 'num', text: '\u2212' + U.mm(-v) }) : A.len(v), () => typeCorner(w), known(w, 'off') ? '' : 'ask')); }
  }
  /* 7.0.0 (the fourth improvement round: a neighbour that adjoins along a part of our side only: no number said where it begins): from our front corner, at the front and the rear from our left one. Where its length was
     never typed it goes on to the end of our wall */
  const cornerName = (w) => cap(PL.cornerWord(A.state.res.W.home.poly, w.b.side.i)) + ' corner to ' + PL.theName(w.label);
  function typeCorner(w, run) {
    const s = w.b.side, H = A.state.res.W.home, e = G.edge(H.poly, s.i), rev = PL.toCorner(H.poly, s.i), at = (k) => { const d = rev ? e.len - k : k; return [e.a[0] + e.d[0] * d, e.a[1] + e.d[1] * d]; };
    pad({ run, signed: true, known: known(w, 'off'), title: cornerName(w), sub: 'Along ' + PL.theWall(H, s.i) + ' of the house. Before that corner: minus.', value: s.off || 0, min: -50000, max: 100000,
      dim: () => { const y = A.block(w.id) || w, v = (y.b.side && y.b.side.off) || 0, z = Math.min(H.top, y.base + (y.h || 0)), a = at(0), b = at(v || 1); return { a: [a[0], a[1], z], b: [b[0], b[1], z], wall: { a: [e.a[0], e.a[1], z], b: [e.b[0], e.b[1], z], n: s.i + 1 }, frame: frameOf(y).concat([[a[0], a[1], z]]), body: frameOf(y) }; },
      onDone: (v) => setBlock(w.id, (x, p) => { const len = x.m && x.m.e0 && x.side.len ? x.side.len : Math.max(1000, Math.round(e.len - v)); x.side = Object.assign({}, x.side, { off: v, len }); x.m = Object.assign({}, x.m, { off: 1 }); PL.keepSides(p, A.S); }, run && run.then ? { after: run.then } : undefined) });
  }
  /* 6.5: a big distance in metres, with the feet under it */
  const lenM = (mm) => h('span', { class: 'ln' }, h('b', { class: 'num', text: U.m(mm, 1) }), A.S.feet !== 'pad' ? h('small', { class: 'num', text: U.ft(mm) }) : null);
  /* a thing around the house put at a distance from our house (the gap to its nearest side) and a compass
     direction from the middle of our house */
  // 7.0.0: a direction that was read stays with the thing when the facing of the house is corrected (b.dir)
  const placeFromHouse = (w, d, b, dir) => RP.adding.placeFrom(w, d, b, dir);
  // 6.6: what is measured, in the words of the guide (Training, Site measurement)
  const howLink = () => ({ text: 'Tape, laser or Google Maps', label: 'How to measure', run: (api) => { api.close(); RP.trainui.measure(); } });
  function distancePad(w, fh, run) {
    const t = RP.plan.low(w.label);
    pad({ run, known: known(w, 'fd'), dim: () => dimGap(A.block(w.id) || w), title: PL.farName(w.label), sub: 'Shortest gap from the outer wall', unit: 'm', value: fh.d, min: 0, max: 500000, link: howLink, onDone: (v) => { placeFromHouse(w, v, fh.bearing); if (run && run.then) RP.ui.later(run.then, 120); } });
  }
  function directionSheet(w, fh, run) {
    const pts = [['N', 0], ['NE', 45], ['E', 90], ['SE', 135], ['S', 180], ['SW', 225], ['W', 270], ['NW', 315]];
    const t = RP.plan.low(w.label);
    // 6.17.4, in a run: the direction taken is kept and the next number opens; Skip leaves it; closing ends the run
    let kept = false;
    // (7.0.0: as it is now: after 50 was typed the sheet still said 55)
    const now = () => PL.fromHouse(A.state.res.W, A.block(w.id) || w).bearing;
    const set = (b) => { placeFromHouse(w, fh.d, b, true); if (run && run.then) RP.ui.later(run.then, 160); };
    sheet({ title: PL.dirName(w.label), sub: () => (run ? runWord(run) + '. ' : '') + 'From the centre of the roof. Now ' + Math.round(now()) + '° ' + RP.sun.compass(now()) + '.', onClose: () => { if (run && !kept && run.stop) run.stop(); }, content: (api) => [
      h('div', { class: 'dirs' }, pts.map(([n, b]) => h('button', { class: 'chip' + (Math.abs(G.norm180(now() - b)) < 1 ? ' on' : ''), text: n, onclick: () => { kept = true; api.close(); set(b); } }))),
      h('div', { class: 'acts pad', style: { marginTop: '14px' } },
        h('button', { class: 'bt f bl', onclick: () => { kept = true; api.close(); RP.tools.compass({ title: PL.dirName(w.label), sub: 'Stand at the centre of the roof. Hold the phone flat, away from steel. Point its top edge at the centre of ' + PL.theName(w.label) + '.', onDone: (b) => set(b), onCancel: run ? () => { const b = A.block(w.id); if (b) directionSheet(b, PL.fromHouse(A.state.res.W, b), run); else if (run.stop) run.stop(); } : null }); } }, ic('compass', 20), 'Use the phone\'s compass'),
        h('button', { class: 'bt tn bl', onclick: () => pad({ back: api, kind: 'num', unit: '°', title: 'Direction, degrees from north', sub: 'East is 90, south 180, west 270.', value: Math.round(now()), min: 0, max: 359.9, onDone: (v) => { if (run) { kept = true; api.close(); } set(v); } }) }, ic('digits', 20), 'Enter degrees'),
        run ? h('button', { class: 'bt gy bl', data: { act: 'skip' }, onclick: () => { kept = true; api.close(); run.skip(); } }, 'Skip') : null),
      h('div', { class: 'nt gold' }, h('span', { html: icon('info', 18) }), h('span', { text: 'Compass: 10° off or more near steel or a car.' })),
      h('div', { class: 'acts pad' }, h('button', { class: 'bt tn bl', onclick: () => { api.close(); RP.trainui.measure(); } }, ic('guide', 20), 'How to measure')),
    ] });
  }
  // "From the rear wall to the water tank": the same words on Next, on the pad and in the run
  const fromTo = (w, d) => PL.distName(d, PL.refOf(A.state.res.W, w), w.label);
  function typeDist(w, d, run) {
    // 7.0.0: the other distance, where it is known, stays as it was typed (on walls that are not square to each other it changed by up to 130 mm)
    const put = (p, v) => {
      const o = d.inside ? PL.crossing(A.state.res.W, A.block(w.id) || w, d.i) : null;
      if (d.inside && PL.holdTo(p, A.S, w.id, [{ i: d.i, d: v }].concat(o ? [o] : []))) return;
      const n = d.inside ? [-d.e.n[0], -d.e.n[1]] : d.e.n; PL.moveBy(p, [w.id].concat(PL.descendants(p, w.id)), n[0] * (v - d.d), n[1] * (v - d.d));
    };
    pad({ run, known: known(w, d.i), dim: () => dimDist(w, d), title: fromTo(w, d), sub: d.line ? 'End of the area in use to its nearest side.' : d.inside ? null : 'Wall of the house to its nearest side.', value: Math.max(0, d.d), min: 0, max: 100000,
      link: d.inside ? () => { const o = across(w, d); return o ? { text: '', label: 'From ' + PL.sideName(o, PL.refOf(A.state.res.W, w)), same: true, run: (api) => { typeDist(A.block(w.id) || w, o, run ? Object.assign({}, run, { name: fromTo(w, o) }) : null); setTimeout(() => api.close(), 0); } } : null; } : null,
      // (the far end of a row: the ones before it move along with it, and are not in its way)
      check: fitCheck(w, Math.max(0, Math.round(d.d)), (x, p, v) => { put(p, v); if (also && also.id === w.id) also.fn(p, true); }),
      onDone: (v) => {
      A.change((p) => {
        const b = p.blocks.find((x) => x.id === w.id), side = b.side;
        put(p, v);
        PL.measuredFrom(p, A.S, w.id, d.i);
        if (also && also.id === w.id) also.fn(p);
        // 7.0.0: a building at a wall of the house keeps its wall and its gap
        if (side && side.i === d.i) { b.side = Object.assign({}, side, { gap: Math.max(0, Math.round(v)) }); PL.keepSides(p, A.S); }
      });
      if (run && run.then) RP.ui.later(run.then, 120);
    } });
  }
  /* 7.0.0: the wall across from the one a distance is named from, for a tape that starts there */
  function across(w, d) {
    const W = A.state.res.W, P = w.parent ? W.by.get(w.parent) : null;
    if (!P || !P.inner) return null;
    // (of those in sight: a headroom may stand before it)
    const walls = P.inner.map((_, i) => (P.cont && P.cont[i] ? null : PL.gapTo(W, w, i))).filter((g) => g && g.d > -400).map((g) => ({ i: g.i, d: Math.round(g.d), e: g.e, inside: true }));
    return PL.inSight(walls, w.poly, P, w.id).filter((g) => g.i !== d.i && g.e.n[0] * d.e.n[0] + g.e.n[1] * d.e.n[1] < -0.7).sort((a, b) => a.d - b.d)[0] || null;
  }
  /* the parapet: one height for all walls, and any wall its own (or none). 6.3.1: the sheet stays open
     under the number pad of a row and comes back with the new value (it is drawn from the block as it is
     now), so the next row can be set; Remove parapet and the X close it. */
  function parapet(w0) {
    const id = w0.id, label = RP.plan.low(w0.label);
    sheet({ title: 'Parapet', sub: w0.label, content: (api) => {
      const w = A.block(id) || w0, b = w.b, n = w.poly.length;
      const edges = w.par ? w.par.edges : null, all = (b.par && b.par.h) || 0, tAll = (b.par && b.par.t) || A.S.parapetT;
      const setAll = (fn) => setBlock(id, (y) => { y.par = Object.assign({ h: A.S.parapetH, t: A.S.parapetT }, y.par || {}); fn(y.par); y.m = Object.assign({}, y.m, { par: 1 }); });
      const wallH = (i) => (edges ? edges[i].h : 0);
      const out = [h('div', { class: 'g' },
        h('button', { class: 'kv', onclick: () => pad({ back: api, title: 'Parapet height, all walls', sub: 'Roof surface to the top of the parapet.', usual: [300, 1500], usualName: 'a parapet height', value: all || A.S.parapetH, min: 50, max: 3000, presets: [600, 900, 1050].map((x) => ({ label: U.mm(x) + ' · ' + U.ft(x), value: x })), onDone: (x) => setAll((par) => { par.h = x; delete par.hs; }) }) }, h('span', { class: 'k', text: 'All walls' }), h('span', { class: 'vv', text: w.par ? (w.par.same ? A.lenText(w.par.h) : 'Varies') : 'None' })),
        h('button', { class: 'kv', onclick: () => pad({ back: api, title: 'Parapet thickness', sub: 'With plaster. Half brick: about 150. Full brick: about 250.', value: tAll, min: 50, max: 600, presets: [115, 130, 150, 230, 250].map((x) => ({ label: U.mm(x), value: x })), onDone: (x) => setAll((par) => { par.t = x; delete par.ts; }) }) }, h('span', { class: 'k', text: 'Thickness' }), h('span', { class: 'vv', text: U.mm(tAll) + ' mm' })))];
      if (b.pts) {
        out.push(h('div', { class: 'lbl', text: 'Per wall' }));
        const M = PL.measured(w), long = (i) => U.mm(Math.round(M.part ? M.sides[i].len : G.edge(w.poly, i).len));
        out.push(h('div', { class: 'g' }, w.poly.map((_, i) => i).filter((i) => !M.sides[i].goes).map((i) => h('button', { class: 'kv', onclick: () => pad({ back: api, title: 'Parapet, ' + PL.wallName(w, i), usual: [300, 1500], usualName: 'a parapet height', sub: long(i) + ' mm long. Roof surface to the top of the parapet.', value: wallH(i) || all || A.S.parapetH, min: 50, max: 3000, presets: [{ label: 'No parapet', value: 0 }, { label: 'Same as all walls', value: -1 }].concat([600, 700, 900, 1050].map((x) => ({ label: U.mm(x), value: x }))), onDone: (x) => setAll((par) => {
          const hs = Array.isArray(par.hs) && par.hs.length === n ? par.hs.slice() : new Array(n).fill(null);
          hs[i] = x === -1 ? null : x;
          if (hs.every((v) => v == null)) delete par.hs; else par.hs = hs;
        }) }) }, h('span', { class: 'k', text: PL.wallTag(w, i) + ' · ' + long(i) + ' long' }), h('span', { class: 'vv', text: wallH(i) > 0 ? U.mm(wallH(i)) + ' mm' : 'None' })))));
      }
      out.push(h('div', { class: 'acts pad', style: { marginTop: '12px' } }, h('button', { class: 'bt gy bl', onclick: () => { api.close(); setBlock(id, (x) => { x.par = null; }); } }, 'Remove parapet')));
      return out;
    } });
  }
  /* a chajja: a thin slab out from the top of a wall, on any side or sides of any building. 6.3.1: as the
     parapet, the sheet stays open under its number pads and its wall chips, with the new values. */
  function chajja(w0) {
    const id = w0.id, label = RP.plan.low(w0.label);
    sheet({ title: 'Sunshade', sub: w0.label, content: (api) => {
      const w = A.block(id) || w0, b = w.b, n = w.poly.length, c = b.ch || {};
      const has = (i) => c.out > 0 && (!Array.isArray(c.es) || c.es.length !== n || !!c.es[i]);
      const set = (fn) => setBlock(id, (y) => { y.ch = Object.assign({ out: 600, t: 100, down: 0 }, y.ch || {}); fn(y.ch); if (!(y.ch.out > 0)) y.ch = null; });
      return [
        h('div', { class: 'g' },
          h('button', { class: 'kv', onclick: () => pad({ back: api, title: 'Sunshade projection', sub: 'Outer face of the wall to its edge.', value: c.out || 600, min: 50, max: 3000, presets: [300, 450, 600, 900].map((x) => ({ label: U.mm(x), value: x })), onDone: (x) => set((ch) => { ch.out = x; }) }) }, h('span', { class: 'k', text: 'Projection' }), h('span', { class: 'vv', text: c.out > 0 ? U.mm(c.out) + ' mm' : 'None' })),
          h('button', { class: 'kv', onclick: () => pad({ back: api, title: 'Sunshade thickness', value: c.t || 100, min: 30, max: 600, onDone: (x) => set((ch) => { ch.t = x; }) }) }, h('span', { class: 'k', text: 'Thickness' }), h('span', { class: 'vv', text: U.mm(c.t || 100) + ' mm' })),
          h('button', { class: 'kv', onclick: () => pad({ back: api, title: 'Drop below roof level', sub: '0: level with the roof slab.', value: c.down || 0, min: 0, max: 20000, onDone: (x) => set((ch) => { ch.down = x; if (x > 0) delete ch.pe; }) }) }, h('span', { class: 'k', text: 'Drop below roof level' }), h('span', { class: 'vv', text: U.mm(c.down || 0) + ' mm' }))),
        h('div', { class: 'lbl', text: 'Walls' }),
        h('div', { class: 'chips' }, [h('button', { class: 'chip' + (c.out > 0 && !Array.isArray(c.es) ? ' on' : ''), text: 'All walls', onclick: () => { set((ch) => { delete ch.es; }); api.refresh(); } })].concat(
          w.poly.map((_, i) => h('button', { class: 'chip' + (has(i) && Array.isArray(c.es) ? ' on' : ''), text: PL.wallTag(w, i), onclick: () => { set((ch) => { const es = Array.isArray(ch.es) && ch.es.length === n ? ch.es.slice() : new Array(n).fill(false); es[i] = !es[i]; ch.es = es; if (!es.some(Boolean)) ch.out = 0; }); api.refresh(); } })))),
        h('div', { class: 'acts pad', style: { marginTop: '12px' } }, h('button', { class: 'bt gy bl', onclick: () => { api.close(); setBlock(id, (x) => { x.ch = null; }); } }, 'Remove sunshade')),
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
    sheet({ title: 'Door', sub: w0.label, onClose: () => { if (A.state.doorOpen === id) { A.state.doorOpen = null; A.redraw(); } }, content: (api) => {
      const st = A.state, w = A.block(id) || w0, D = PL.doorOf(w, st.res.W);
      if (!D) return [h('p', { class: 'hint', text: 'No wall is long enough for a door.' })];
      const e = D.e, blocked = (st.res.issues || []).find((i) => i.ref && i.ref.door && i.ref.block === id);
      // the door as it stands now, kept on the mumty with the change
      const set = (fn) => setBlock(id, (y) => { y.door = Object.assign({ wall: D.wall, at: Math.round(D.at), w: D.w, out: D.out, hinge: D.hinge }, y.door || {}); fn(y.door); });
      const kv = (k, v, fn) => h('button', { class: 'kv', onclick: fn }, h('span', { class: 'k', text: k }), h('span', { class: 'vv', text: v }));
      const chip = (label, on, fn) => h('button', { class: 'chip' + (on ? ' on' : ''), text: label, onclick: () => { fn(); api.refresh(); } });
      return [
        h('div', { class: 'nt ' + (blocked ? 'red' : 'mint'), text: blocked ? blocked.text : D.out ? 'Door swing area clear.' : 'Opens in: no roof space required.' }),
        h('div', { class: 'lbl', text: 'Wall' }),
        h('div', { class: 'chips' }, w.poly.map((_, i) => { const f = G.edge(w.poly, i); return f.len >= 1000 ? chip(Wall(w, i) + ' · ' + RP.sun.compass(PL.bearingOf(st.res.W, f.n)), D.wall === i, () => set((d) => { d.wall = i; d.at = null; })) : null; })),
        h('div', { class: 'g' },
          kv('From the corner', U.mm(Math.round(D.at)) + ' mm', () => pad({ back: api, title: 'From the corner to the door', sub: 'Left corner of ' + PL.theWall(w, D.wall) + ', seen from the roof, to the door frame.', value: Math.round(D.at), min: 0, max: Math.max(0, Math.round(e.len - D.w)), onDone: (x) => set((d) => { d.at = x; }) })),
          kv('Width', U.mm(D.w) + ' mm', () => pad({ back: api, title: 'Door width', sub: 'Inside the frame.', value: D.w, min: RP.plan.DOOR.min, max: Math.max(RP.plan.DOOR.min, Math.round(e.len - 100)), presets: [750, 900, 1000, 1200].map((x) => ({ label: U.mm(x), value: x })), onDone: (x) => set((d) => { d.w = x; }) }))),
        h('div', { class: 'lbl', text: 'Opens' }),
        h('div', { class: 'chips' }, chip('Out, onto the roof', D.out, () => set((d) => { d.out = true; })), chip('In', !D.out, () => set((d) => { d.out = false; }))),
        h('div', { class: 'lbl', text: 'Hinge side, from the roof' }),
        h('div', { class: 'chips' }, chip('Left', D.hinge === 'l', () => set((d) => { d.hinge = 'l'; })), chip('Right', D.hinge === 'r', () => set((d) => { d.hinge = 'r'; }))),
      ];
    } });
  }
  /* 7.0.0: the side the door of a headroom opens to, asked where a table would keep it shut in one of the walls it can be in (RP.report, doorsToAsk): one tap. The door is drawn on the model meanwhile */
  function doorSide(w0, run) {
    const id = w0.id, st = A.state, l = RP.report.doorWalls(st.res, w0), now = PL.doorOf(w0, st.res.W);
    if (!l.length) return false;
    let done = false;
    st.doorOpen = id; A.redraw();
    pick({ title: 'Door of ' + PL.theName(w0.label), sub: ['Opens to', run ? runWord(run) : ''].filter(Boolean).join(' · '),
      options: l.map((x) => ({ label: cap(x.side), sub: x.by ? 'Under ' + x.by : 'Clear', value: x.i, on: !run && now && now.wall === x.i })).concat(run ? [{ label: 'Not known', value: null }] : []),
      onPick: (i) => { done = true; if (i == null) { if (run) run.skip(); return; } setBlock(id, (y) => { y.door = { wall: i }; }, run && run.then ? { after: run.then } : undefined); },
      onClose: () => { if (st.doorOpen === id) st.doorOpen = null; A.redraw(); setTimeout(() => { if (!done && run) run.stop(); }, 0); } });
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
      return d && Math.hypot(d[0], d[1]) <= 600 ? { ok: true, d, why: PL.misfitText(bad, { short: true }) } : { ok: false, why: PL.misfitText(bad, { short: true }) };
    };
    const turn = (deg) => {
      const r = tryTurn(deg);
      // 6.14.2: the refusal is said in the card, not by a message that flashes
      if (!r.ok) { say(w, 'Does not fit when rotated ' + Math.round(deg) + '°: ' + r.why + '.', 'turn'); return; }
      A.change((p) => { const ids = [w.id].concat(PL.descendants(p, w.id)); PL.turnBy(p, ids, w.c, (deg * Math.PI) / 180); if (r.d[0] || r.d[1]) PL.moveBy(p, ids, r.d[0], r.d[1]); });
    };
    pad({ kind: 'num', unit: '°', title: 'Rotate the ' + RP.plan.low(w.label), sub: 'Degrees, anticlockwise.', value: 0, min: -360, max: 360, check: (v) => { if (!v) return ''; const r = tryTurn(v); return r.ok ? '' : 'Does not fit when rotated ' + Math.round(v) + '°: ' + r.why; }, presets: [
      { label: '+90°', value: 90 }, { label: '−90°', value: -90 }, { label: 'Square to the walls', value: 'sq' },
    ], onDone: (v) => { if (v === 'sq') { let d = G.norm180(wall - base); while (d > 45) d -= 90; while (d < -45) d += 90; turn(d); } else if (v) turn(v); } });
  }
  function copy(w) {
    let id = null, row = null;
    // beside the original: across its width, or on the ground right next to it
    const e0 = w.b.pts ? G.edge(G.ccw(w.b.pts), 0) : { d: [1, 0], len: w.b.d || 1000 };
    let shift0 = [e0.d[0] * (e0.len + (w.parent ? 300 : 0)), e0.d[1] * (e0.len + (w.parent ? 300 : 0))];
    // 6.14.1: on a roof the copy stands beside the original, on the first side that has the room (300 apart), else in
    // the free place nearest to that; with none, nothing is copied (it landed across the wall before)
    if (w.parent && (!PL.soft(w) || PL.walled(w))) {
      const W = A.state.res.W, foot = PL.wallsOf(w), o = { room: !!w.k.room, wallsOnly: PL.soft(w), step: 100, clear: [{ poly: foot, w }] };
      const at = (s) => foot.map((v) => [v[0] + s[0], v[1] + s[1]]);
      const span = (d) => { let lo = Infinity, hi = -Infinity; for (const v of w.poly) { const t = v[0] * d[0] + v[1] * d[1]; lo = Math.min(lo, t); hi = Math.max(hi, t); } return hi - lo; };
      // (7.0.0: along the wall it stands at first, away from the other one it is measured from: four AC units in a row stood one behind the other into the roof)
      const ds = PL.wallDists(W, w), by = ds[0] && ds[0].d < 1000 ? ds[0] : null, ways = [e0.d, [-e0.d[0], -e0.d[1]], [-e0.d[1], e0.d[0]], [e0.d[1], -e0.d[0]]];
      if (by) { const rank = (d) => (Math.abs(d[0] * by.e.n[0] + d[1] * by.e.n[1]) > 0.3 ? 2 : ds[1] && d[0] * ds[1].e.n[0] + d[1] * ds[1].e.n[1] > 0 ? 1 : 0); ways.sort((a, b) => rank(a) - rank(b)); }
      const sides = ways.map((d) => { const L = span(d) + 300; return [Math.round(d[0] * L), Math.round(d[1] * L)]; });
      const inRow = by && ((w.b.m && w.b.m.at) || []).includes(by.i) ? by : null;
      // (a copy of a copy goes on at the step between those two: typed once, the distance holds for the rest of the row)
      const from = w.b.from && A.state.plan.blocks.find((x) => x.id === w.b.from && x.on === w.b.on), p0 = from && PL.offsets(A.state.plan, from.id, [w.id])[w.id];
      if (p0 && PL.likesOf(A.state.plan, w.b).some((x) => x.id === from.id) && Math.hypot(p0[0], p0[1]) >= Math.min(...sides.map((s) => Math.hypot(s[0], s[1]))) - 300) sides.unshift([Math.round(p0[0]), Math.round(p0[1])]);
      let found = sides.find((s) => !PL.clash(W, at(s), w.parent, [], o)) || null;
      if (!found) { const d = PL.freeSpot(W, at(shift0), w.parent, [], o); if (d) found = [shift0[0] + d[0], shift0[1] + d[1]]; }
      if (!found) { say(w, 'No free space on ' + PL.theName(w.where) + ' for a duplicate.', 'copy'); return; }
      // 7.0.0: a room may reach over the parapet, a copy of it would do so by chance: it is set against the inside face there
      const P = W.by.get(w.parent), over = P && P.inner ? PL.pastWall(P.inner, w.poly.map((v) => [v[0] + found[0], v[1] + found[1]])) : null;
      if (over && over.by <= 400) { const n = G.edge(P.inner, over.i).n, s = [Math.round(found[0] - n[0] * over.by), Math.round(found[1] - n[1] * over.by)]; if (!PL.clash(W, at(s), w.parent, [], o)) found = s; }
      shift0 = found;
      if (inRow && Math.abs(found[0] * inRow.e.n[0] + found[1] * inRow.e.n[1]) < 2) row = inRow.i;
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
        // 7.0.0: the sizes of a copy are those that were measured, its place is not: it stood as measured, and a copy of the building at a side went back into the first one (b.side)
        // (in a row along a wall it is as far from that wall as the first one)
        if (oldId === w.id) { id = newId; if (c.m) { c.m = Object.assign({}, c.m); delete c.m.pos; delete c.m.at; delete c.m.fd; delete c.m.fb; if (row != null) c.m.at = [row]; } delete c.side; delete c.dir; c.like = w.b.like || w.id; c.from = w.id; }
      }
      for (const t of p.tables.filter((x) => ids.includes(x.on) && x.ours === false)) {
        const c = PL.clone(t); c.id = PL.newId(p, 't'); c.on = map.get(t.on); c.cx = Math.round(c.cx + shift[0]); c.cy = Math.round(c.cy + shift[1]); p.tables.push(c);
      }
    }, { keepPanels: true });
    // 7.0.0: the copy has its distances on the model at once; its card is a tap away (More)
    if (id) A.select({ kind: 'block', id }, { bare: true });
  }
  async function del(w) {
    const kids = PL.descendants(A.state.plan, w.id);
    if (w.id === (A.state.res.W.house || {}).id && !(await confirm({ title: 'Delete the house?', text: 'All objects and panels on it are deleted too' + (kids.length ? ': ' + kids.length : '') + '.', yes: 'Delete', danger: true }))) return;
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
    const setFaces = (v, how) => { setFacesNow(v, how); if (run) RP.ui.later(run.then, 200); };
    sheet({ title: 'House facing', sub: (run ? runWord(run) + '. ' : '') + 'The direction the front of the house looks to.', onClose: () => { if (run && !kept && run.stop) run.stop(); }, content: (api) => [
      h('div', { class: 'dirs' }, pts.map(([n, b]) => h('button', { class: 'chip' + (p.site.faces === b ? ' on' : ''), text: n, onclick: () => { kept = true; api.close(); setFaces(b, 'chip'); } }))),
      // 6.15.1 (the seventh paper, P2): a chip is a start, 45° wide; the facing stays to measure until typed or measured
      h('p', { class: 'hint', style: { margin: '6px 16px 0' }, text: 'One of eight directions: ±22.5°. Measurement required.' }),
      h('div', { class: 'acts pad', style: { marginTop: '14px' } },
        // 6.16.0: by the sun, from a shadow on the roof: no sensor, and steel does not disturb it
        h('button', { class: 'bt f bl', data: { act: 'sunface' }, onclick: () => { const H = A.state.res && A.state.res.W.house; if (!H) return; kept = true; api.close(); RP.tools.sunFacing({ poly: H.poly, faces: p.site.faces, location: A.PS().location, onDone: (v) => setFaces(v, 'sun'), onCancel: run ? () => B.direction(run) : null }); } }, ic('sun', 20), 'By the sun, from a shadow'),
        h('button', { class: 'bt tn bl', onclick: () => { kept = true; api.close(); RP.tools.compass({ onDone: (v) => setFaces(v, 'compass'), onCancel: run ? () => B.direction(run) : null }); } }, ic('compass', 20), 'Use the phone\'s compass'),
        // the degrees are the choice made: Done closes both; Back from the pad comes back to the directions
        h('button', { class: 'bt tn bl', onclick: () => pad({ back: api, kind: 'num', unit: '°', title: 'House facing, degrees from north', sub: 'East is 90, south 180, west 270.', value: p.site.faces == null ? 180 : p.site.faces, min: 0, max: 359.9, onDone: (v) => { kept = true; api.close(); setFaces(v, 'typed'); } }) }, ic('digits', 20), 'Enter degrees')),
      run ? h('div', { class: 'acts pad' }, h('button', { class: 'bt gy bl', data: { act: 'skip' }, onclick: () => { kept = true; api.close(); run.skip(); } }, 'Skip')) : null,
      h('div', { class: 'nt gold' }, h('span', { html: icon('info', 18) }), h('span', { text: 'Error: compass up to 10° near steel or a car, shadow or satellite image about 2°.' })),
    ] });
  };
  // 6.15.1: how the facing was taken (site.facesHow): 'chip', 'compass', 'typed', 'picture', 'sun' (6.16.0); a chip stays to measure
  function setFacesNow(b, how) { RP.adding.setFaces(G.norm360(b), how || 'typed'); }
  const setFaces = setFacesNow;
  B.setFaces = setFaces;
  /* 6.3.2: the floor height of this plan, ours and the neighbours (before 6.3.2 this changed App
     settings, and so every plan on the phone); a new plan takes it from Company settings, Defaults for new plans */
  B.floorHeight = function () {
    const cur = A.floorH();
    pad({ title: 'Floor height of this plan', sub: 'Applies to every building entered in floors.', value: cur, min: 2000, max: 6000, usual: [2700, 4200], usualName: 'a floor height', presets: FLOOR_PRESETS(cur),
      onDone: (v) => { if (v !== cur) A.change((p) => { p.floorH = v; }); } });
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);

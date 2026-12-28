/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved.
   Developed by Shravan Chaudhary for ST Green Energy, Agra. Proprietary software:
   not for copying or redistribution without his written permission. */
/* 7.0.0: the screen that sets how a building looks (RP.appear; its data: engine/looks.js). Bharat, 27 Dec 2026: "House appearance: add settings to change how
   a house looks, for ours and for neighbours: wall colour with more choices, border colour, roof floor finish, parapet top, windows and doors (none, automatic,
   placed one by one), a few ready looks in one tap ... Looks only, not size or shade."

   It is the tray and not a sheet over the view: the model stays whole above it, can be turned and zoomed, and shows each tap at once. Two modes of the
   3D view (RP.modes, app.js): 'appear', the settings of one building (a tap on another building goes over to that one), and 'openings', its windows and
   doors one by one (a tap on a wall places one, the selected one is dragged along the wall and up and down). Each change is one step of Undo. */
(function (root) {
  const RP = root.RP, G = RP.geo, PL = RP.plan, U = RP.units, LS = RP.looks, SC = RP.scene, CAM = RP.cam, A = RP.app;
  const { h, icon, ic, toast, pad } = RP.ui;
  const AP = (RP.appear = {});
  const world = () => A.state.res && A.state.res.W, DT = () => RP.look && RP.look.details;
  const buzz = (ms) => { try { if (root.navigator && root.navigator.vibrate) root.navigator.vibrate(ms); } catch (e) { /* none */ } };

  /* the building a block belongs to, and all of its blocks that have walls: the house with its floors, rooms and stair room */
  const rootOf = (w, W) => (w.root && W.by.get(w.root)) || w;
  const has = (w) => LS.canOpen(w) || !!(w && w.shape === 'prism' && w.k && w.k.room && w.b && w.b.pts);
  const family = (R, W) => W.list.filter((x) => rootOf(x, W).id === R.id && LS.canOpen(x));
  const neighbours = (W) => W.roots.filter((x) => !x.own && has(x));
  const blockOf = (p, id) => p.blocks.find((x) => x.id === id);

  /* { id: the building, sub: the block whose own roof floor is set (its card was open), all: the change goes to every neighbour, back: how far the card was scrolled } */
  let at = null;
  /* one by one: { k: what a tap places, size: { window: [w, h] .. }, sel: { id: block, o: opening }, face: { id: block, i: wall }, move: while a finger drags } */
  let op = null;

  /* ---------- the row on a building's card (build.js) ---------- */
  AP.cell = function (w, K) {
    const W = world();
    if (!W || !has(w)) return null;
    const R = rootOf(w, W), L = LS.of(w, W), r = LS.readyOf(R, W), c = colours(R, W), fl = LS.floor(L.floor || plainFloor(w));
    const name = r && r.id !== 'standard' ? r.name : wallName(R, L.wall);
    // (the fourth improvement round: a room under a metal sheet roof was "Cement tiles": a covered roof has no floor of its own)
    const own = slab(w), cell = K.cell('Colours and finishes', h('span', { class: 'ap-line' }, K.lnOf(name, own ? fl.name : PL.ROOFS[PL.roofOf(w.b)].name), h('span', { class: 'ap-dots' }, (own ? [c.wall, c.edge, fl.swatch] : [c.wall, c.edge]).map((x) => h('i', { style: { background: x } })))), () => AP.open(w.id), 'wide');
    cell.dataset.row = 'appear';
    return cell;
  };
  const plainFloor = (w) => (w.kind === 'mumty' ? 'plain' : 'tiles'), slab = (w) => !PL.ROOFS[PL.roofOf(w.b)].pitched;
  const wallName = (R, id) => (id || R.own ? LS.wall(id || 'cream').name : NEXT.name);
  // a neighbour without a look of its own: cool grey plaster (look/palette.js, NEXT); the light trim that goes with a wall
  const NEXT = { id: 'cream', name: 'Standard grey', swatch: '#A9ACAD' }, TRIM = { id: null, name: 'Light trim', swatch: '#E2DCD2' };
  function colours(R, W) {
    const L = LS.of(R, W);
    return { wall: (L.wall ? LS.wall(L.wall) : R.own ? LS.wall('cream') : NEXT).swatch, edge: (L.edge ? LS.edge(L.edge) : TRIM).swatch };
  }

  /* ---------- opening and leaving ---------- */
  AP.open = function (id) {
    const W = world(), w = W && W.by.get(id || (W.house && W.house.id));
    if (!w || !has(w)) return;
    const tray = document.getElementById('tray'), back = tray ? tray.scrollTop : 0;
    if (A.state.tab !== 'build') A.setTab('build');
    if (!A.state.sel || A.state.sel.id !== w.id) A.select({ kind: 'block', id: w.id });
    at = { id: rootOf(w, W).id, sub: w.id, all: false, back };
    A.setMode('appear');
    top();
    // walls do not show in the Plan view
    if (SC.isFlat && SC.isFlat()) RP.views.go();
  };
  const top = (y) => { const t = document.getElementById('tray'); if (t) t.scrollTop = y || 0; };
  function leave() { const y = at ? at.back : 0; at = null; op = null; A.setMode(null); top(y); }

  /* a change of the building, or of every neighbour: one step of Undo; no panel is laid out again */
  function change(fn) {
    const W = world(), ids = at.all ? neighbours(W).map((x) => x.id) : [at.id];
    A.change((p) => { for (const id of ids) { const b = blockOf(p, id); if (b) { own(b, W); fn(b, p); } } }, { keepPanels: true });
  }
  /* a second building of ours wears the look of the house: its first change starts from that */
  function own(b, W) {
    const w = W.by.get(b.id), H = W.house;
    if (!w || !w.own || !H || H.id === b.id || b.look || b.wall || b.finish) return;
    const L = LS.of(H, W);
    LS.set(b, { wall: L.wall, edge: L.edge, floor: L.floor, cop: L.cop });
  }

  /* ---------- the drawings of the choices ---------- */
  const shade = (hex, k) => '#' + [1, 3, 5].map((i) => Math.max(0, Math.min(255, Math.round(parseInt(hex.slice(i, i + 2), 16) * k))).toString(16).padStart(2, '0')).join('');
  const svg = (w, hh, body) => '<svg viewBox="0 0 ' + w + ' ' + hh + '" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' + body + '</svg>';
  const P = (pts, fill, more) => '<path d="M' + pts.map((q) => q[0].toFixed(1) + ' ' + q[1].toFixed(1)).join('L') + 'Z" fill="' + fill + '"' + (more || '') + '/>';
  /* a piece of roof floor, seen from above: 72 by 36 */
  function floorArt(f) {
    const c = f.swatch, line = shade(c, 0.8), out = ['<rect width="72" height="36" fill="' + c + '"/>'];
    const rnd = ((s) => () => (s = (s * 16807) % 2147483647) / 2147483647)(f.id.length * 7919 + 13);
    const grid = (px, py, w0, tone) => {
      for (let y = 0; y < 36; y += py) for (let x = 0; x < 72; x += px) out.push('<rect x="' + x + '" y="' + y + '" width="' + px + '" height="' + py + '" fill="' + shade(c, 1 + (rnd() - 0.5) * tone) + '" stroke="' + line + '" stroke-width="' + w0 + '"/>');
    };
    if (f.id === 'tiles') grid(18, 18, 1.1, 0.07);
    else if (f.id === 'terracotta') grid(9, 9, 0.9, 0.18);
    else if (f.id === 'stone') grid(24, 18, 1, 0.16);
    else if (f.id === 'mosaic') {
      const q = [];
      for (let j = 0; j <= 5; j++) { q.push([]); for (let i = 0; i <= 10; i++) q[j].push([i * 8 - 4 + (rnd() - 0.5) * 5, j * 9 - 4 + (rnd() - 0.5) * 5]); }
      const chips = ['#F2EFEA', '#E9E4DC', '#F6F4F0', '#DDD9D2', '#CFD4D6', '#F0ECE6', '#C9B7A6'];
      for (let j = 0; j < 5; j++) for (let i = 0; i < 10; i++) out.push(P([q[j][i], q[j][i + 1], q[j + 1][i + 1], q[j + 1][i]], chips[Math.floor(rnd() * chips.length)], ' stroke="' + shade(c, 0.86) + '" stroke-width="0.9"'));
    } else if (f.id === 'oxide') out.push('<path d="M10 0H34L20 36H-4Z" fill="#FFFFFF" opacity=".08"/>');
    return svg(72, 36, out.join(''));
  }
  /* the top of a parapet from the street, in the colours of the building, each layer with the shadow it throws on what is under it: 84 by 46, thin layers a little thicker than built */
  function topArt(t, c) {
    const k = 0.076, y0 = 10, W = 84, thick = (l) => l.t * (l.t < 100 ? 1.6 : 1) * k, own = t.fixed === 'clay' ? '#A9583B' : t.fixed === 'stone' ? '#C49A82' : c.edge, out = [];
    const band = (y, hh, fill) => out.push('<rect x="0" y="' + y.toFixed(1) + '" width="' + W + '" height="' + hh.toFixed(1) + '" fill="' + fill + '"/>');
    band(y0, 46 - y0, c.wall);
    // the shadows first, each longer the further its layer stands out; then the layers from the lowest up
    let y = y0;
    const L = t.layers.map((l) => { const q = { y, h: thick(l) + (l.fall || 0) * k, out: l.out }; y += thick(l); return q; });
    const last = L[L.length - 1];
    if (last) out.push('<rect x="0" y="' + (last.y + last.h).toFixed(1) + '" width="' + W + '" height="' + (last.out * k * 0.62 + 1).toFixed(1) + '" fill="#1C1C1E" opacity=".22"/>');
    for (let i = L.length - 1; i >= 0; i--) {
      const q = L[i], up = L[i - 1];
      if (t.layers[i].fall) {
        const n = 8, w = W / n;
        for (let j = 0; j < n; j++) {
          const x = j * w, r = w / 2;
          out.push('<path d="M' + x.toFixed(1) + ' ' + q.y.toFixed(1) + 'h' + w.toFixed(1) + 'v' + q.h.toFixed(1) + 'a' + r.toFixed(1) + ' 3 0 0 1 -' + w.toFixed(1) + ' 0Z" fill="' + shade(own, j % 2 ? 0.95 : 1.06) + '"/><rect x="' + (x + w - 1.5).toFixed(1) + '" y="' + q.y.toFixed(1) + '" width="1.5" height="' + q.h.toFixed(1) + '" fill="#1C1C1E" opacity=".18"/>');
        }
        out.push('<rect x="0" y="' + q.y.toFixed(1) + '" width="' + W + '" height="2" fill="#FFFFFF" opacity=".25"/>');
        continue;
      }
      band(q.y, q.h, shade(own, 1 - i * 0.035));
      if (up) out.push('<rect x="0" y="' + q.y.toFixed(1) + '" width="' + W + '" height="' + Math.max(1, (up.out - q.out) * k * 0.6).toFixed(1) + '" fill="#1C1C1E" opacity=".2"/>');
      if (!i) out.push('<rect x="0" y="' + q.y.toFixed(1) + '" width="' + W + '" height="1.2" fill="#FFFFFF" opacity=".5"/>');
    }
    return svg(W, 46, out.join(''));
  }
  const OPEN_ART = {
    window: '<rect x="3" y="4" width="16" height="14" rx="1"/><path d="M11 4v14M3 11h16M1.5 18h19"/>',
    door: '<path d="M5.5 19V3.5h11V19M3 19h16"/><path d="M13.6 11.4v.4"/>',
    vent: '<rect x="3" y="6" width="16" height="10" rx="1"/><path d="M5.5 9h11M5.5 11h11M5.5 13h11"/>',
  };
  const openArt = (k) => '<svg viewBox="0 0 22 22" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">' + OPEN_ART[k] + '</svg>';

  /* ---------- the tray of the settings ---------- */
  const sec = (label, value, key) => h('div', { class: 'ap-h', data: { ap: key } }, h('span', { text: label }), value ? h('b', { text: value }) : null);
  const two = (list) => h('div', { class: 'setpick' }, list.filter(Boolean).map(([b, sm, on, fn, key]) => h('button', { class: on ? 'on' : '', data: { pick: key }, onclick: fn }, h('b', { text: b }), sm ? h('small', { text: sm }) : null)));
  const choice = (key, id, on, name, art, fn) => h('button', { class: on ? 'on' : '', data: { [key]: id || 'none' }, 'aria-label': name, title: name, 'aria-pressed': on ? 'true' : 'false', onclick: fn }, art);
  const storeyName = (w, f) => (w.z0 < 1 ? ['Ground floor', 'First floor', 'Second floor', 'Third floor'][f] || 'Floor ' + f : w.label + (LS.storeys(w).n > 1 ? ', floor ' + (f + 1) : ''));

  function tray(t) {
    const W = world(), R = at && W && W.by.get(at.id);
    if (!R) { A.state.mode = null; at = null; return false; }
    const w = W.by.get(at.sub) || R, own = R.own, L = LS.of(R, W), c = colours(R, W), ready = LS.readyOf(R, W), floor = LS.of(w, W).floor || plainFloor(w);
    const redo = (fn) => () => { change(fn); };
    t.appendChild(h('div', { class: 'selhead ap-top' },
      h('div', { class: 'm' }, h('b', { text: own ? 'House appearance' : 'Appearance, ' + (at.all ? 'all neighbours' : R.label) }), h('span', { text: 'Display only. Sizes and shading unchanged.' })),
      h('button', { class: 'cb gray', 'aria-label': 'Done', html: icon('x', 18, 2.4), onclick: leave })));
    const box = h('div', { class: 'ap' });
    t.appendChild(box);
    const others = own ? 0 : neighbours(W).length;
    if (others > 1) {
      box.appendChild(two([
        ['This building', R.label, !at.all, () => { at.all = false; A.redraw(); }, 'one'],
        ['All neighbours', others + ' buildings', at.all, () => { at.all = true; toAll(R.id); A.redraw(); }, 'all'],
      ]));
    }
    box.appendChild(sec('Style', ready ? ready.name : 'Custom', 'style'));
    box.appendChild(h('div', { class: 'ap-looks' + (own ? '' : ' next') }, LS.READY.map((r) => choice('look', r.id, !!ready && ready.id === r.id, r.name, [h('img', { src: 'img/looks/' + r.id + (own || r.id !== 'standard' ? '' : '-next') + '.webp', alt: '' }), h('span', { text: r.short })], redo((b) => LS.setReady(b, r.id))))));

    const wallNow = L.wall || 'cream', walls = own ? LS.WALLS : [NEXT].concat(LS.WALLS.slice(1));
    box.appendChild(sec('Wall colour', walls.find((x) => x.id === wallNow).name, 'wall'));
    box.appendChild(h('div', { class: 'ap-sw' }, walls.map((x) => choice('wall', x.id, x.id === wallNow, x.name, h('i', { style: { background: x.swatch } }), redo((b) => LS.set(b, { wall: x.id === 'cream' ? null : x.id }))))));

    const edges = [TRIM].concat(LS.EDGES);
    box.appendChild(sec('Border colour', edges.find((x) => x.id === L.edge).name, 'edge'));
    box.appendChild(h('div', { class: 'ap-sw' }, edges.map((x) => choice('edge', x.id, x.id === L.edge, x.name, h('i', { style: { background: x.swatch } }), redo((b) => LS.set(b, { edge: x.id }))))));

    // the roof floor is that of the block whose card was open: a floor, a room or the stair room may have one of its own
    const sub = w.id !== R.id;
    if (slab(w)) box.appendChild(sec('Roof floor' + (sub ? ' · ' + w.label : ''), LS.floor(floor).name, 'floor'));
    if (slab(w)) box.appendChild(h('div', { class: 'ap-fl' }, LS.FLOORS.map((f) => choice('floor', f.id, f.id === floor, f.name, [h('span', { class: 'art', html: floorArt(f) }), h('span', { text: f.name })], () => {
      const fn = (b) => LS.set(b, { floor: f.id });
      if (sub) A.change((p) => fn(blockOf(p, w.id)), { keepPanels: true }); else change(fn);
    }))));

    const cop = L.cop || 'flat';
    box.appendChild(sec('Parapet top', LS.top(cop).name, 'cop'));
    box.appendChild(h('div', { class: 'ap-tops' }, LS.TOPS.map((x) => choice('cop', x.id, x.id === cop, x.name, [h('span', { class: 'art', html: topArt(x, c) }), h('span', { text: x.name })], redo((b) => LS.set(b, { cop: x.id === 'flat' ? null : x.id }))))));

    const set = openState(R, W);
    box.appendChild(sec('Windows and doors', null, 'open'));
    box.appendChild(two([
      ['None', 'plain walls', set.how === 'none', () => openings('none'), 'none'],
      ['Automatic', 'evenly spaced', set.how === 'auto', () => openings('auto'), 'auto'],
      at.all ? null : ['Manual', set.how === 'list' ? set.n + ' placed' : 'one by one', set.how === 'list', () => openings('list'), 'list'],
    ]));
    return true;
  }
  /* how the windows and doors of a building are set: 'none', 'auto' or 'list', and how many there are in the list */
  function openState(R, W) {
    if (R.b.open === 'auto') return { how: 'auto', n: 0 };
    const n = family(R, W).reduce((a, w) => a + (w.b.openings || []).length, 0);
    return { how: n ? 'list' : 'none', n };
  }
  /* the look of one neighbour on all of them; the windows of a list belong to its own walls and are not copied */
  function toAll(id) {
    const W = world(), src = W.by.get(id).b, open = src.open === 'auto' ? 'auto' : null;
    const L = LS.of(W.by.get(id), W), look = src.look ? JSON.stringify(src.look) : null;
    A.change((p) => {
      for (const x of neighbours(W)) {
        const b = blockOf(p, x.id);
        if (!b || b.id === id) continue;
        if (look) { delete b.wall; delete b.finish; b.look = JSON.parse(look); } else LS.set(b, { wall: L.wall, edge: L.edge, floor: L.floor === 'tiles' ? null : L.floor, cop: L.cop });
        LS.clear(p, W.list.filter((y) => rootOf(y, W).id === b.id).map((y) => y.id));
        if (open) b.open = open;
      }
    }, { keepPanels: true });
  }
  function openings(how) {
    const W = world(), R = W.by.get(at.id), was = openState(R, W);
    if (how === 'list') { if (was.how === 'auto') toList(R, W); manual(); return; }
    if (how === was.how && !at.all) return;
    change((b, p) => {
      LS.clear(p, W.list.filter((y) => rootOf(y, W).id === b.id).map((y) => y.id));
      if (how === 'auto') b.open = 'auto';
    });
  }
  /* what the rule draws, as a list that can be changed one by one */
  function toList(R, W) {
    A.change((p) => {
      delete blockOf(p, R.id).open;
      for (const w of family(R, W)) {
        const b = blockOf(p, w.id), st = LS.storeys(w), O = DT().openings(w, W), walls = PL.wallsOf(w);
        delete b.open; delete b.openings;
        const add = (k, i, q) => { const f = LS.at(w, (q.z0 + q.z1) / 2).f; LS.put(b, { id: LS.newId(b), k, i, s: (q.s0 + q.s1) / 2, w: q.s1 - q.s0, h: q.z1 - q.z0, sill: q.z0 - w.z0 - f * st.h, f }); };
        const wallOf = (e) => walls.findIndex((v) => Math.hypot(v[0] - e.a[0], v[1] - e.a[1]) < 1);
        for (const q of O.wins) add('window', q.wall, q);
        for (const q of (O.door ? [O.door] : []).concat(O.doors)) { const i = wallOf(q.e); if (i >= 0) add('door', i, q); }
      }
    }, { keepPanels: true });
  }

  RP.modes.appear = {
    // a tap on a building: that one's settings; on a floor, a room or the stair room of it: its own roof floor
    tap(hit) {
      const W = world(), w = hit && hit.kind === 'block' ? W.by.get(hit.id) : null;
      if (!w || !has(w) || !at) return;
      const R = rootOf(w, W);
      if (R.id === at.id && at.sub === w.id) return;
      at.all = at.all && !R.own;
      at.id = R.id; at.sub = w.id; at.back = 0;
      A.state.sel = { kind: 'block', id: w.id };
      buzz(10);
      A.redraw();
    },
    labels: () => true,
    marks: () => [],
    tray,
    stop: leave,
  };

  /* ---------- windows and doors, one by one ---------- */
  function manual() {
    const W = world(), R = W.by.get(at.id), keep = op && op.id === R.id ? op : null;
    op = { id: R.id, k: keep ? keep.k : 'window', size: keep ? keep.size : {}, sel: null, face: null, move: null, from: CAM.state() };
    for (const k of Object.keys(LS.OPEN)) if (!op.size[k]) op.size[k] = [LS.OPEN[k].w, LS.OPEN[k].h];
    A.setMode('openings');
    top();
    const f = R.own ? { id: R.id, i: 0 } : faces(R, W)[0];
    if (f) look(f);
  }
  /* the walls of the building that a window can be placed on, in order: the building's own, then those of what is built on it */
  function faces(R, W) {
    const out = [];
    for (const w of family(R, W)) { const walls = PL.wallsOf(w); walls.forEach((_, i) => { if (G.edge(walls, i).len >= 900) out.push({ id: w.id, i }); }); }
    return out;
  }
  const edgeOf = (w, i) => G.edge(PL.wallsOf(w), i);
  /* the camera before a wall: straight and nearly level; where a building or a tree is in the way, from a little to the side, and only then from higher up */
  function look(f) {
    const W = world(), w = W.by.get(f.id);
    if (!w) return;
    op.face = f;
    const e = edgeOf(w, f.i), z1 = w.z0 + w.h + (w.par ? 900 : 0), pts = [];
    for (const [q, z] of [[e.a, w.z0], [e.b, w.z0], [e.a, z1], [e.b, z1]]) pts.push([q[0], q[1], z]);
    const yaw = Math.atan2(e.n[0], -e.n[1]), mine = new Set(W.list.filter((x) => rootOf(x, W).id === rootOf(w, W).id).map((x) => x.id));
    const walls = W.list.filter((x) => !mine.has(x.id) && x.poly && x.shape !== 'zone' && x.shape !== 'hole');
    const blocked = (pose) => {
      const c = [pose.pos.x * 1000, -pose.pos.z * 1000, pose.pos.y * 1000];
      let n = 0;
      for (const k of [0.2, 0.5, 0.8]) {
        const to = [e.a[0] + e.d[0] * e.len * k + e.n[0] * 60, e.a[1] + e.d[1] * e.len * k + e.n[1] * 60, w.z0 + w.h * 0.55];
        for (let j = 0; j < 60; j++) {
          const s = j / 60, p = [c[0] + (to[0] - c[0]) * s, c[1] + (to[1] - c[1]) * s, c[2] + (to[2] - c[2]) * s];
          if (walls.some((x) => p[2] < x.z1 && p[2] > x.z0 && p[0] > x.bb[0] && p[0] < x.bb[2] && p[1] > x.bb[1] && p[1] < x.bb[3] && G.inPoly(x.poly, p[0], p[1]))) { n++; break; }
        }
      }
      return n;
    };
    const s = SC.size(), room = s[0] > 1 && s[1] > 1 ? RP.look.frame.room(s[0], s[1]) : null;
    let best = null;
    for (const [turn, pitch] of [[0, 0.16], [0.45, 0.2], [-0.45, 0.2], [0.8, 0.24], [-0.8, 0.24], [0, 0.45], [0.5, 0.5], [-0.5, 0.5], [0, 0.75], [0, 1]]) {
      const pose = CAM.frame(null, { points: pts, yaw: yaw + turn, pitch, margin: 0.1, room }), n = blocked(pose);
      if (!best || n < best.n) best = { n, pose };
      if (!n) break;
    }
    CAM.go(best.pose);
  }

  /* the wall under a finger: { w, i, s, z, e } or null */
  function wallAt(hit) {
    const W = world(), w = hit && hit.kind === 'block' ? W.by.get(hit.id) : null;
    if (!w || hit.up || !LS.canOpen(w) || rootOf(w, W).id !== op.id || hit.p[2] > w.z0 + w.h || hit.p[2] < w.z0) return null;
    const walls = PL.wallsOf(w);
    let best = null;
    for (let i = 0; i < walls.length; i++) {
      const e = G.edge(walls, i), d = [hit.p[0] - e.a[0], hit.p[1] - e.a[1]], s = d[0] * e.d[0] + d[1] * e.d[1], o = d[0] * e.n[0] + d[1] * e.n[1];
      if (s < -200 || s > e.len + 200 || Math.abs(o) > 900) continue;
      if (!best || Math.abs(o) < Math.abs(best.o)) best = { w, i, s, o, z: hit.p[2], e };
    }
    return best;
  }
  const taken = (w) => DT().taken(w, world());
  const rects = (w) => LS.rects(w, taken(w));
  /* the selected one, as it is in the plan now: { w, r: its rectangle, o: its entry, e: its wall }, or null */
  function now() {
    const W = world(), w = op && op.sel && W && W.by.get(op.sel.id), r = w && rects(w).find((x) => x.o.id === op.sel.o);
    return r ? { w, r, o: r.o, e: edgeOf(w, r.i) } : null;
  }
  const NONE = 'Insufficient wall length for this size.';
  function save(w, o) { A.change((p) => LS.put(blockOf(p, w.id), o), { keepPanels: true }); }

  function tapWall(hit) {
    if (!op) return;
    const q = wallAt(hit);
    if (!q) { if (op.sel) { op.sel = null; A.redraw(); } return; }
    op.face = { id: q.w.id, i: q.i };
    const r = rects(q.w).find((x) => x.i === q.i && q.s > x.s0 - 60 && q.s < x.s1 + 60 && q.z > x.z0 - 60 && q.z < x.z1 + 60);
    if (r) { op.sel = { id: q.w.id, o: r.o.id }; op.k = r.o.k; buzz(10); A.redraw(); return; }
    if (op.k === 'door' && q.w.kind === 'mumty') { toast('Door of the staircase headroom: set on its own card.'); return; }
    const [ww, hh] = op.size[op.k], f = LS.at(q.w, q.z).f, want = { k: op.k, i: q.i, s: line(q.w, q.i, q.s, null), w: ww, h: hh, f };
    const o = LS.spot(q.w, want, taken(q.w));
    if (!o) { toast(NONE); return; }
    o.id = LS.newId(q.w.b);
    op.sel = { id: q.w.id, o: o.id };
    buzz(12);
    save(q.w, o);
  }
  /* a middle in line with that of another opening of this wall that is close to it, else to 50 mm */
  function line(w, i, s, skip) {
    const near = 14 / Math.max(0.004, SC.pxPerMm(...mid(w, i, s)));
    let best = null;
    for (const r of rects(w)) { const c = (r.s0 + r.s1) / 2; if (r.i === i && r.o.id !== skip && Math.abs(c - s) < Math.min(400, near) && (best == null || Math.abs(c - s) < Math.abs(best - s))) best = c; }
    return best != null ? best : Math.round(s / 50) * 50;
  }
  const mid = (w, i, s) => { const e = edgeOf(w, i); return [e.a[0] + e.d[0] * s, e.a[1] + e.d[1] * s, w.z0 + w.h / 2]; };

  /* ---------- the outline of the selected one ---------- */
  let mark = null;
  // is the wall seen from outside, and not from over the roof in the Plan view
  const seen = (e) => { const c = CAM.state().pos; return !(SC.isFlat && SC.isFlat()) && (c[0] * 1000 - e.a[0]) * e.n[0] + (-c[2] * 1000 - e.a[1]) * e.n[1] > 100; };
  const corners = (e, r) => [[r.s0, r.z0], [r.s1, r.z0], [r.s1, r.z1], [r.s0, r.z1]].map(([s, z]) => SC.toScreen(e.a[0] + e.d[0] * s + e.n[0] * 20, e.a[1] + e.d[1] * s + e.n[1] * 20, z));
  function outline() {
    const q = now();
    if (!q || !seen(q.e)) return '';
    const m = op.move, r = m ? { s0: m.s - q.o.w / 2, s1: m.s + q.o.w / 2, z0: m.z, z1: m.z + (q.r.z1 - q.r.z0) } : q.r, c = corners(q.e, r);
    if (c.some((x) => !x)) return '';
    const d = 'M' + c.map((x) => x[0].toFixed(1) + ' ' + x[1].toFixed(1)).join('L') + 'Z', bad = m && !m.ok;
    let out = '<svg class="dimv"><path class="o" d="' + d + '"/><path class="' + (bad ? 'bad' : '') + '" d="' + d + '"/>';
    let tags = '';
    if (m) {
      // while it moves: the length of wall from the nearer corner, and the height of its sill
      const left = m.s - q.o.w / 2, right = q.e.len - m.s - q.o.w / 2, near = left <= right, s0 = near ? 0 : r.s1, s1 = near ? r.s0 : q.e.len, zm = (r.z0 + r.z1) / 2;
      const p = (s, z) => SC.toScreen(q.e.a[0] + q.e.d[0] * s + q.e.n[0] * 20, q.e.a[1] + q.e.d[1] * s + q.e.n[1] * 20, z);
      const ln = (a, b, text, dx) => { if (!a || !b) return; out += '<path class="o" d="M' + a.join(' ') + 'L' + b.join(' ') + '"/><path class="' + (bad ? 'bad' : '') + '" d="M' + a.join(' ') + 'L' + b.join(' ') + '"/>'; tags += '<div class="dimt num' + (bad ? ' bad' : '') + '" style="left:' + ((a[0] + b[0]) / 2 + (dx || 0)).toFixed(1) + 'px;top:' + ((a[1] + b[1]) / 2).toFixed(1) + 'px">' + text + '</div>'; };
      ln(p(s0, zm), p(s1, zm), U.mm(near ? left : right));
      if (m.sill > 40) ln(p(m.s, r.z0 - m.sill), p(m.s, r.z0), U.mm(m.sill), 34);
    }
    return out + '</svg>' + tags;
  }

  RP.modes.openings = {
    tap: tapWall,
    // only the selected one is dragged: a finger anywhere else moves the view, as on every screen of the app
    grab(hit, f) {
      const q = now();
      if (!q || !seen(q.e)) return false;
      const c = corners(q.e, q.r);
      if (c.some((x) => !x)) return false;
      const x0 = Math.min(...c.map((x) => x[0])) - 12, x1 = Math.max(...c.map((x) => x[0])) + 12, y0 = Math.min(...c.map((x) => x[1])) - 12, y1 = Math.max(...c.map((x) => x[1])) + 12;
      const p = f.x > x0 && f.x < x1 && f.y > y0 && f.y < y1 ? SC.onWall(f.x, f.y, q.e) : null;
      if (!p) return false;
      f.ap = { ds: p[0] - (q.r.s0 + q.r.s1) / 2, dz: p[1] - q.r.z0, x: f.x, y: f.y, on: false };
      return true;
    },
    drag(f) {
      const q = now(), d = f.ap;
      if (!q || !d) return;
      if (!d.on && Math.hypot(f.x - d.x, f.y - d.y) < 6) return;
      const p = SC.onWall(f.x, f.y, q.e);
      if (!p) return;
      d.on = true;
      const st = LS.storeys(q.w), K = LS.OPEN[q.o.k], hh = q.r.z1 - q.r.z0, mm = SC.pxPerMm(...mid(q.w, q.r.i, p[0]));
      // the storey its middle is in; the sill at the usual height, or in line with another of this storey, when it is close to it
      const f0 = LS.at(q.w, p[1] - d.dz + hh / 2).f, up = p[1] - d.dz - q.w.z0 - f0 * st.h, near = Math.min(250, 9 / Math.max(0.004, mm));
      const lines = [K.sill].concat(q.o.k === 'door' ? [] : rects(q.w).filter((r) => r.o.id !== q.o.id && r.f === f0 && r.o.k !== 'door').map((r) => r.o.sill == null ? LS.OPEN[r.o.k].sill : r.o.sill));
      let sill = Math.round(up / 50) * 50;
      for (const v of lines) if (Math.abs(up - v) < near) { sill = v; break; }
      const want = LS.fit(Object.assign({}, q.o, { s: line(q.w, q.r.i, p[0] - d.ds, q.o.id), sill, f: f0 }), q.e.len, st), o = want && LS.spot(q.w, want, taken(q.w), q.o.id);
      // shown where it will be: over another one, at the nearest free place; none on this floor: in red under the finger
      const r = o || want;
      if (!r) return;
      op.move = { s: r.s, z: q.w.z0 + r.f * st.h + r.sill, sill: r.sill, o, ok: !!o };
      if (mark && mark.isConnected) mark.innerHTML = outline();
    },
    drop() {
      const q = now(), m = op && op.move;
      if (op) op.move = null;
      if (!q || !m) { if (mark && mark.isConnected) mark.innerHTML = outline(); return; }
      if (!m.o) { toast(NONE); A.redraw(); return; }
      save(q.w, Object.assign({}, q.o, m.o, { id: q.o.id }));
    },
    abort() { if (op) op.move = null; if (mark && mark.isConnected) mark.innerHTML = outline(); },
    labels(label) { mark = label([0, 0], outline(), 'apo'); return true; },
    marks: () => [],
    tray: openTray,
    // back to the settings, and to the view there was before the walls
    stop: () => { op.sel = null; const c = op.from; A.setMode('appear'); top(1e6); if (c) CAM.go({ yaw: c.yaw, pitch: c.pitch, pos: SC.V(0, 0, 0).fromArray(c.pos) }); },
  };

  /* ---------- its tray ---------- */
  function openTray(t) {
    const W = world(), R = op && at && W && W.by.get(at.id);
    if (!R) { A.state.mode = null; at = null; op = null; return false; }
    const q = now(), n = openState(R, W).n;
    if (!q) op.sel = null;
    t.appendChild(h('div', { class: 'selhead ap-top' },
      h('div', { class: 'm' }, h('b', { text: 'Windows and doors' + (n ? ' · ' + n : '') }), h('span', { text: q ? LS.OPEN[q.o.k].name + ', ' + PL.wallName(q.w, q.r.i) + ', ' + PL.low(storeyName(q.w, q.r.f)) + '. Drag to move.' : 'Tap a wall to add. Display only.' })),
      h('button', { class: 'cb gray', 'aria-label': 'Done', html: icon('x', 18, 2.4), onclick: () => RP.modes.openings.stop() })));
    const box = h('div', { class: 'ap' });
    t.appendChild(box);
    box.appendChild(h('div', { class: 'setpick ap-kind' }, Object.keys(LS.OPEN).map((k) => h('button', { class: op.k === k ? 'on' : '', data: { open: k }, onclick: () => { op.k = k; op.sel = null; A.redraw(); } }, h('span', { html: openArt(k) }), h('b', { text: LS.OPEN[k].name })))));
    // the wall the camera faces: the next and the one before
    const list = faces(R, W), j = op.face ? list.findIndex((f) => f.id === op.face.id && f.i === op.face.i) : -1, f = list[Math.max(0, j)];
    const step = (d) => { op.sel = null; look(list[(Math.max(0, j) + d + list.length) % list.length]); A.redraw(); };
    if (list.length > 1 && f && !q) {
      const w = W.by.get(f.id), e = edgeOf(w, f.i);
      box.appendChild(h('div', { class: 'ap-step' }, h('button', { class: 'cb soft prev', 'aria-label': 'Previous wall', html: icon('chev', 20), onclick: () => step(-1) }),
        h('button', { class: 'm', 'aria-label': 'Face this wall', onclick: () => look(f) }, h('b', { text: PL.wallName(w, f.i).replace(/^./, (c) => c.toUpperCase()) }), h('span', { text: w.label + ' · ' + RP.sun.compass(PL.bearingOf(W, e.n)) })),
        h('button', { class: 'cb soft', 'aria-label': 'Next wall', html: icon('chev', 20), onclick: () => step(1) })));
    }
    if (!q) {
      const s = op.size[op.k];
      box.appendChild(sec('Size', null, 'size'));
      box.appendChild(sizes(op.k, s, (v) => { op.size[op.k] = v; A.redraw(); }));
      return true;
    }
    const { w, r, o, e } = q, ww = r.s1 - r.s0, hh = r.z1 - r.z0, st = LS.storeys(w), sill = r.z0 - w.z0 - r.f * st.h, free = LS.LIMIT;
    const put = (v) => { const x = LS.spot(w, Object.assign({}, o, { sill }, v), taken(w), o.id); if (!x) { toast(NONE); return; } save(w, Object.assign({}, x, { id: o.id })); };
    const num = (label, value, min, max, fn) => h('button', { class: 'cd', onclick: () => pad({ title: label, value: Math.round(value), min: Math.round(min), max: Math.round(max), onDone: fn }) }, h('small', { text: label }), h('b', { class: 'num', text: U.mm(value) }));
    box.appendChild(sizes(o.k, [ww, hh], (v) => { op.size[o.k] = v; put({ w: v[0], h: v[1] }); }));
    const acts = [];
    if (st.n > 1) acts.push(h('button', { class: 'chip', data: { act: 'storeys' }, onclick: () => {
      const list2 = LS.storeysOf(w, LS.tidy(Object.assign({}, o, { s: (r.s0 + r.s1) / 2, w: ww, h: hh, sill, f: r.f, i: r.i })), taken(w));
      if (!list2.length) { toast('No clear position on the other floors of this wall.'); return; }
      A.change((p) => { const b = blockOf(p, w.id); for (const x of list2) LS.put(b, x); }, { keepPanels: true });
      toast('Copied to ' + list2.length + (list2.length === 1 ? ' floor.' : ' floors.'));
    } }, ic('floors', 16), 'Copy to all floors'));
    acts.push(h('button', { class: 'chip', data: { act: 'remove' }, onclick: () => { const id = o.id; op.sel = null; A.change((p) => LS.drop(blockOf(p, w.id), id), { keepPanels: true }); } }, ic('trash', 16), 'Remove'));
    box.appendChild(h('div', { class: 'row acts2' }, acts));
    box.appendChild(h('div', { class: 'cards ap-num' }, h('div', { class: 'tri' },
      num('Width', ww, free.least, e.len - 2 * free.corner, (v) => put({ w: v })),
      num('Height', hh, free.least, st.h - free.top - (o.k === 'door' ? 0 : 50), (v) => put({ h: v })),
      num(o.k === 'door' ? 'Threshold' : 'Sill height', sill, 0, st.h - free.top - hh, (v) => put({ sill: v }))),
    h('div', { class: 'tri n2' },
      num('From left corner', r.s0, free.corner, e.len - free.corner - ww, (v) => put({ s: v + ww / 2 })),
      num('From right corner', e.len - r.s1, free.corner, e.len - free.corner - ww, (v) => put({ s: e.len - v - ww / 2 })))));
    return true;
  }
  // a usual size by the name it is ordered by, 4 × 4 ft (300 mm a foot), and in mm
  const feet = (mm) => String(Math.round(mm / 30) / 10);
  const sizes = (k, now2, fn) => h('div', { class: 'ap-sizes' }, LS.OPEN[k].sizes.map((v) => h('button', { class: Math.abs(v[0] - now2[0]) < 1 && Math.abs(v[1] - now2[1]) < 1 ? 'on' : '', data: { size: v.join('x') }, onclick: () => fn(v.slice()) }, h('b', { class: 'num', text: feet(v[0]) + ' × ' + feet(v[1]) + ' ft' }), h('small', { class: 'num', text: v[0] + '×' + v[1] }))));

  /* ---------- by a link (main.js): the pictures of the emulator and the checks ----------
     sheet=appearance (ours), appearance-next (a neighbour), openings (one by one); with look=<id>, next=<id>, open=auto */
  AP.demo = function (sh, q) {
    const W = world(), H = W && W.house;
    if (!/^(appearance(-next)?|openings)$/.test(sh) || !H) return;
    const N = neighbours(W), look1 = q.get('look'), look2 = q.get('next'), auto = q.get('open') === 'auto';
    if (look1 || look2 || auto) {
      A.change((p) => {
        if (look1) LS.setReady(blockOf(p, H.id), look1);
        if (look2) for (const x of N) LS.setReady(blockOf(p, x.id), look2);
        if (auto) blockOf(p, H.id).open = 'auto';
      }, { keepPanels: true });
    }
    AP.open(sh === 'appearance-next' && N[0] ? N[0].id : H.id);
    if (sh === 'openings') openings('list');
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);

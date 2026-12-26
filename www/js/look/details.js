/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved.
   Developed by Shravan Chaudhary for ST Green Energy, Agra. Proprietary software:
   not for copying or redistribution without his written permission. */
/* 6.21.0, the look (docs/look/style-guide.md, 3 and 11): the one line of detail a building gets. The stair room: its
   door, where the plan has it. Our own house: a row of windows on every floor and a front door with one low step.
   A neighbour: the door of its stair room, in grey, nothing else. No grilles, no sills, no lamps: a wall is empty on
   purpose. For the eye only: the plan, the engine and the shade do not know any of it, and a finger goes through it to
   the wall behind. What the plan has on a wall or beside it comes first (a gate, a balcony, a chajja, an AC unit, a
   building next door): the windows make way. */
(function (root) {
  const RP = root.RP || (root.RP = {});
  RP.look = RP.look || {};
  const DT = (RP.look.details = {});
  /* all in mm. A window: 1,400 x 1,300, its head 2,200 above the floor and never nearer than `over` to the ceiling, in a
     frame 60 wide; between the middles of two windows at most `pitch`; none nearer than `corner` to a corner of the
     house; a wall shorter than `wall` has none, and none is lower than `low`. The front door: its head in line with the
     windows, `clear` between the two frames */
  const WIN = (DT.WIN = { w: 1400, h: 1300, head: 2200, over: 450, sill: 900, corner: 700, pitch: 4700, wall: 2200, low: 650, frame: 60 });
  const DOOR = (DT.DOOR = { w: 1100, clear: 800, low: 1900, step: { h: 150, out: 600, past: 240 } });
  // how far out of the wall: the frame, and what is set in it. Flat: at 14 the sides of the frames showed as hard lines
  const OUT = (DT.OUT = { win: [8, 4], door: [8, 4] });
  // what is drawn. balcony: a plain door onto each balcony, like the front door
  DT.on = { windows: true, front: true, balcony: true };
  const HAS = { house: 1, floor: 1, part: 1, room: 1 };

  /* ---------- where they go ---------- */
  /* the openings along a wall of length L: their middles and widths; the bare wall between them and at both ends is the
     same everywhere. front: the wall with the front door (door: that one is the door on the ground floor; only: there
     is no window over it on the floors above) */
  function columns(L, front) {
    const ww = Math.max(800, Math.min(WIN.w, L * 0.36));
    const row = (n) => { const g = (L - n * ww) / (n + 1), out = []; for (let j = 0; j < n; j++) out.push({ s: g * (j + 1) + ww * (j + 0.5), w: ww }); return out; };
    let n = L < WIN.wall ? 0 : Math.max(1, Math.ceil((L + ww) / WIN.pitch) - 1);
    if (!front || L < DOOR.w + 2 * WIN.corner) return row(n);
    // from the middle of the door to the middle of the window beside it, at the least
    const by = DOOR.w / 2 + WIN.frame + DOOR.clear + WIN.frame + ww / 2;
    if (n < 2 && L >= 2 * (by + ww / 2 + WIN.corner)) n = 2;
    if (n === 1 && L >= 5200) { const c = row(2); c[1].door = true; return c; }       // a narrow front: a window and the door
    const c = row(n);
    if (n % 2) { c[(n - 1) / 2].door = true; return c; }                               // the door in the place of the middle one
    const k = n / 2, half = L / 2;
    if (c[k].s - half < by) { c[k].s = half + by; c[k - 1].s = half - by; }
    c.splice(k, 0, { s: half, w: DOOR.w, door: true, only: true });
    return c;
  }
  /* what the plan hangs on the walls of w, wall by wall, as rectangles on the wall: { kind, s0, s1, z0, z1 } */
  function hung(w, W, walls) {
    const PL = RP.plan, G = RP.geo, out = walls.map(() => []);
    if (!W) return out;
    for (const x of W.list) {
      if (x.parent !== w.id || !x.b.att || !x.b.pts) continue;
      const at = PL.wallOf(walls, x.poly);
      out[at.i].push({ kind: x.kind, s0: at.s - at.L / 2, s1: at.s + at.L / 2, z0: x.shape === 'sheet' ? x.z1 - 250 : x.z0, z1: x.z1 });
    }
    for (const c of W.extra || []) {
      if (c.of !== w.id || c.kind !== 'chajja' || !walls[c.wall]) continue;
      const e = G.edge(walls, c.wall), sv = c.poly.map((q) => (q[0] - e.a[0]) * e.d[0] + (q[1] - e.a[1]) * e.d[1]);
      out[c.wall].push({ kind: 'slab', s0: Math.min(...sv), s1: Math.max(...sv), z0: c.z0, z1: c.z1 });
    }
    // the parts of the electrical layout on the outside of a wall, where the scene hands them over (W.elec: res.elec)
    for (const p of (W.elec && W.elec.parts) || []) if (p.at && !p.gone && p.at.on === w.id && p.at.side === 'out' && out[p.at.wall]) out[p.at.wall].push({ kind: 'box', s0: p.at.s - 200, s1: p.at.s + 200, z0: p.at.z - 250, z1: p.at.z + 250 });
    return out;
  }
  const spot = (e, s, o) => [e.a[0] + e.d[0] * s + e.n[0] * o, e.a[1] + e.d[1] * s + e.n[1] * o];
  // a thing on the wall before an opening: how far it keeps a window off sideways, and what it takes above itself
  const OFF = { gate: [280, 260], balcony: [100, 2300] }, off = (q) => OFF[q.kind] || [120, 100];
  const beside = (q, s, wd) => q.s0 - off(q)[0] < s + wd / 2 + WIN.frame && q.s1 + off(q)[0] > s - wd / 2 - WIN.frame;
  const before = (q, s, wd, z0, z1) => q.z0 < z1 + 100 && q.z1 + off(q)[1] > z0 && beside(q, s, wd);
  /* an opening steps aside for what hangs before it, the whole column of it so that the floors stay in line: by 900 at
     the most, to where it is free on the most floors. rows: the lower and the upper line of the openings of each floor */
  function aside(c, list, things, rows, L) {
    const hard = things.filter((q) => q.kind !== 'chajja' && q.kind !== 'slab');
    if (!hard.length) return;
    const taken = (s) => rows.filter((r, f) => (!f || !c.only) && hard.some((q) => (OFF[q.kind] || q.z0 <= r.floor + 1500) && before(q, s, c.w, c.door && !f ? r.floor : r.sill, r.head))).length;
    const free = (s) => Math.abs(s - c.s) <= 900 && Math.min(s, L - s) >= c.w / 2 + WIN.corner && list.every((o) => o === c || Math.abs(o.s - s) >= (o.w + c.w) / 2 + 2 * WIN.frame + 400);
    let best = [taken(c.s), 0, c.s];
    for (const q of hard) for (const s of [q.s0 - off(q)[0] - c.w / 2 - WIN.frame - 1, q.s1 + off(q)[0] + c.w / 2 + WIN.frame + 1]) {
      const n = free(s) ? taken(s) : 99, by = Math.abs(s - c.s);
      if (n < best[0] || (n === best[0] && by < best[1])) best = [n, by, s];
    }
    c.s = best[2];
  }
  /* does something close the wall there: a neighbour within 1 m, at whatever height (nobody opens a window over the plot
     next door); a building of ours within 1 m or a thing within 450 mm, in front of the opening itself; the other wing
     of the same building across a narrow court */
  function closed(w, W, walls, e, s0, s1, z0, z1) {
    const G = RP.geo, strip = (far) => G.ccw([spot(e, s0 - 300, 6), spot(e, s1 + 300, 6), spot(e, s1 + 300, far), spot(e, s0 - 300, far)]);
    for (const o of [350, 650, 1000]) for (const s of [s0, (s0 + s1) / 2, s1]) { const q = spot(e, s, o); if (G.inPoly(walls, q[0], q[1])) return true; }
    if (!W) return false;
    const wide = strip(1000), near = strip(450), bb = G.bbox(wide), under = new Set([w.id]);
    for (let p = w.parent; p && !under.has(p); p = (W.by.get(p) || {}).parent) under.add(p);    // what it stands on is not beside it
    for (const x of W.list) {
      if (under.has(x.id) || x.b.att || x.kind === 'powerline' || !G.bbOverlap(x.bb, bb)) continue;
      const room = x.k.room && x.shape === 'prism' && !x.round;
      if (room && !x.own) { if (!x.parent && G.overlap(wide, x.poly)) return true; continue; }
      if (!room && x.shape !== 'prism' && x.shape !== 'round') continue;
      if (x.z0 > z1 + 100 || x.z1 + (x.par ? x.par.h : 0) < z0 - 100) continue;
      if (G.overlap(room ? wide : near, x.poly)) return true;
    }
    return false;
  }
  /* a floor or a room at the edge of a roof stands behind the parapet of that roof: its windows start above it. (Built out
     over the parapet, flush with the wall below, it has nothing before it) */
  function parapetBefore(w, W, e, s) {
    const PL = RP.plan, P = w.parent && W ? W.by.get(w.parent) : null;
    if (!P || !P.par || P.round || !P.poly) return 0;
    const at = PL.onWall(P.poly, spot(e, s, 0));
    return at.d > 40 && at.d < 500 && at.e.n[0] * e.n[0] + at.e.n[1] * e.n[1] > 0.7 ? PL.parAt(P, at.i, at.s - 800, at.s + 800) : 0;
  }
  // the wall of an added floor that stands over the front of the house, or -1
  function above(w, W, E) {
    const G = RP.geo, H = W && W.house, walls = H && H.id !== w.id && w.root === H.id ? RP.plan.wallsOf(H) : null;
    if (!walls || !DT.on.front || W.list.some((x) => x.parent === H.id && x.kind === 'gate' && RP.plan.wallOf(walls, x.poly).i === 0)) return -1;
    const e = G.edge(walls, 0);
    return E.findIndex((q) => q.n[0] * e.n[0] + q.n[1] * e.n[1] > 0.99 && Math.abs(q.len - e.len) < 600 && G.distSeg([(q.a[0] + q.b[0]) / 2, (q.a[1] + q.b[1]) / 2], e.a, e.b) < 500);
  }
  /* the windows of a building of ours and its front door: { wins: [{ e, wall, floor, s0, s1, z0, z1 }], door: { e, s0, s1,
     z0, z1, foot, step } or null, doors: those onto balconies }; s along the wall, z above the ground */
  DT.openings = function (w, W) {
    const G = RP.geo, walls = RP.plan.wallsOf(w), res = { wins: [], door: null, doors: [] };
    if (!HAS[w.kind] || w.round || /\blift\b/i.test(w.b.name || '')) return res;    // (the machine room of a lift has none)
    const floors = Math.max(1, w.b.floors || Math.round(w.h / 3200)), fh = w.h / floors, things = hung(w, W, walls);
    const house = !!(W && W.house && W.house.id === w.id && w.z0 < 1), E = walls.map((_, i) => G.edge(walls, i));
    // the front is the first wall of the house; a gate there is its way in: no second door beside it. A floor added on the
    // house keeps the front's windows in line with those below (above)
    const gate = (q) => q.kind === 'gate', front = DT.on.front && house && !things[0].some(gate) ? 0 : house ? -1 : above(w, W, E);
    const cols = E.map((e, i) => columns(e.len, i === front));
    // behind a parapet the first row of the whole building starts higher, so that it runs round in one line
    let rise = 0;
    E.forEach((e, i) => { for (const c of cols[i]) rise = Math.max(rise, parapetBefore(w, W, e, c.s)); });
    const rows = Array.from({ length: floors }, (_, f) => {
      const floor = w.z0 + f * fh, sill = floor + (f || !rise ? WIN.sill : Math.max(WIN.sill, rise + 250));
      return { floor, sill, head: Math.min(Math.max(floor + WIN.head, sill + 1150), floor + fh - WIN.over) };
    });
    E.forEach((e, i) => { for (const c of cols[i]) aside(c, cols[i], things[i], rows, e.len); });
    E.forEach((e, i) => {
      for (let f = 0; f < floors; f++) {
        const zf = rows[f].floor, sill = rows[f].sill;
        let list = cols[i].filter((c) => (house && !f) || !c.only).map((c) => ({ s: c.s, w: c.w, door: !!c.door && house && !f, only: !!c.only }));
        // a chajja of the plan has its window under it; those that would crowd it go
        for (const q of things[i]) {
          if (q.kind !== 'chajja' || q.s1 - q.s0 < 900 || q.z0 < zf + 1700 || q.z0 > zf + fh - 100) continue;
          const s = (q.s0 + q.s1) / 2, ww = Math.min(WIN.w, q.s1 - q.s0 - 300), hit = (c) => Math.abs(c.s - s) < (c.w + ww) / 2 + 500;
          if (list.some((c) => c.door && hit(c)) || s - ww / 2 < 300 || s + ww / 2 > e.len - 300) continue;
          list = list.filter((c) => !hit(c)); list.push({ s, w: ww });
        }
        // the heads of a row are one line: as high as the ceiling and what hangs over the windows allow
        let head = rows[f].head;
        for (const c of list) for (const q of things[i]) if (!OFF[q.kind] && q.z0 > zf + 1500 && q.z0 < head + 120 && beside(q, c.s, c.w)) head = q.z0 - 120;
        for (const c of list) {
          const barred = (wd, z0) => things[i].some((q) => before(q, c.s, c.w, z0, head)) || closed(w, W, walls, e, c.s - wd / 2, c.s + wd / 2, z0, head);
          if (c.door) {
            const step = head - zf - DOOR.step.h >= DOOR.low, z0 = zf + (step ? DOOR.step.h : 0);
            if (head - z0 >= DOOR.low - 100 && !barred(DOOR.w, zf)) { res.door = { e, s0: c.s - DOOR.w / 2, s1: c.s + DOOR.w / 2, z0, z1: head, foot: zf, step }; continue; }
            if (c.only) continue;
          }
          const h = Math.min((c.w * WIN.h) / WIN.w, head - sill), wd = Math.min(c.w, h * 1.3);
          if (h < WIN.low || !DT.on.windows || barred(wd, head - h)) continue;
          res.wins.push({ e, wall: i, floor: f, s0: c.s - wd / 2, s1: c.s + wd / 2, z0: head - h, z1: head });
        }
        // the door onto a balcony of this floor, its head in line with the windows
        if (DT.on.balcony) for (const q of things[i]) {
          const s = (q.s0 + q.s1) / 2, top = rows[f].head;
          if (q.kind === 'balcony' && q.s1 - q.s0 > 1300 && Math.abs(q.z1 - zf) < 300 && top - q.z1 > DOOR.low - 100 && !closed(w, W, walls, e, s - 450, s + 450, q.z1, top)) res.doors.push({ e, s0: s - 450, s1: s + 450, z0: q.z1, z1: top });
        }
      }
    });
    return res;
  };

  /* ---------- how they are drawn ----------
     Flat parts on a wall: only the faces that can be seen, all of one colour in one mesh, uv in metres */
  const sheet = () => ({ pos: [], nor: [], uv: [], col: [] });
  // a face by its four corners [s, o, z], counter-clockwise as seen; n: its direction along the wall, out of it, up
  function face(B, e, c, n, shade) {
    const N = [e.d[0] * n[0] + e.n[0] * n[1], n[2], -(e.d[1] * n[0] + e.n[1] * n[1])];
    const P = c.map(([s, o, z]) => { const q = spot(e, s, o); return [q[0] / 1000, z / 1000, -q[1] / 1000]; });
    for (const k of [0, 1, 2, 0, 2, 3]) {
      B.pos.push(P[k][0], P[k][1], P[k][2]); B.nor.push(N[0], N[1], N[2]); B.col.push(shade, shade, shade);
      B.uv.push((c[k][0] + c[k][1] - c[0][0]) / 1000, (c[k][2] - c[0][2]) / 1000);
    }
  }
  const flat = (B, e, s0, s1, z0, z1, o, shade) => face(B, e, [[s0, o, z0], [s1, o, z0], [s1, o, z1], [s0, o, z1]], [0, 1, 0], shade);
  /* the narrow sides: one that looks along the wall (dir 1 or -1), one that looks up or down. soft: lit nearly as the
     front is. A side 8 mm wide is less than a point of the screen: lit by itself it was a broken black line along each
     frame, at 3 in the afternoon even when lit half so. In a sun that rakes the wall it still shows, as a fine bright line */
  const lit = (n, soft) => (soft ? [n[0] * 0.42, 0.91, n[2] * 0.42] : n);
  const side = (B, e, s, z0, z1, o0, o1, dir, shade, soft) => face(B, e, dir < 0 ? [[s, o0, z0], [s, o1, z0], [s, o1, z1], [s, o0, z1]] : [[s, o1, z0], [s, o0, z0], [s, o0, z1], [s, o1, z1]], lit([dir, 0, 0], soft), shade);
  const level = (B, e, s0, s1, z, o0, o1, dir, shade, soft) => face(B, e, dir > 0 ? [[s0, o0, z], [s0, o1, z], [s1, o1, z], [s1, o0, z]] : [[s0, o0, z], [s1, o0, z], [s1, o1, z], [s0, o1, z]], lit([0, 0, dir], soft), shade);
  function box(B, e, s0, s1, z0, z1, o0, o1, shade, soft) {
    flat(B, e, s0, s1, z0, z1, o1, shade);
    side(B, e, s0, z0, z1, o0, o1, -1, shade, soft); side(B, e, s1, z0, z1, o0, o1, 1, shade, soft);
    level(B, e, s0, s1, z1, o0, o1, 1, shade, soft); level(B, e, s0, s1, z0, o0, o1, -1, shade, soft);
  }
  // a frame round an opening, o out of the wall; what is set in it stands `back` out; a door's has no lower side
  function frame(B, e, s0, s1, z0, z1, [o, back], door) {
    const t = WIN.frame, a = s0 - t, b = s1 + t, up = z1 + t, dn = door ? z0 : z0 - t;
    flat(B, e, a, s0, dn, up, o, 1); flat(B, e, s1, b, dn, up, o, 1); flat(B, e, s0, s1, z1, up, o, 1);
    side(B, e, a, dn, up, 0, o, -1, 1, true); side(B, e, b, dn, up, 0, o, 1, 1, true); level(B, e, a, b, up, 0, o, 1, 1, true);
    side(B, e, s0, z0, z1, back, o, 1, 1, true); side(B, e, s1, z0, z1, back, o, -1, 1, true); level(B, e, s0, s1, z1, back, o, -1, 1, true);
    if (!door) { flat(B, e, s0, s1, dn, z0, o, 1); level(B, e, a, b, dn, 0, o, -1, 1, true); level(B, e, s0, s1, z0, back, o, 1, 1, true); }
  }
  // a door: the leaf in its frame, a small dark handle on the side away from the hinges
  function door(leaf, fr, e, s0, s1, z0, z1, hinge, handle) {
    const [o, back] = OUT.door, h = hinge === 'r' ? s0 + 75 : s1 - 75;
    frame(fr, e, s0, s1, z0, z1, [o, back], true);
    flat(leaf, e, s0, s1, z0, z1, back, 1);
    if (handle) box(leaf, e, h - 8, h + 8, z0 + 945, z0 + 1055, back, back + 18, 0.42, true);
  }
  /* the mesh of a sheet. A thin part throws no shadow and closes no sky (it lies on the wall); none is picked: the wall
     behind answers a finger, as before. o.solid: a real body (the step); o.tones: with the shades of its faces (the
     handle on a door); o.look: marked as drawn for the eye alone: hidden where the buildings are shown as glass, and left
     out of the scene's own white for what is not ours */
  function put(B, add, K, mt, o) {
    if (!B.pos.length) return null;
    o = o || {};
    const T = K.T, g = new T.BufferGeometry(), at = (name, list, n) => g.setAttribute(name, new T.Float32BufferAttribute(list, n));
    at('position', B.pos, 3); at('normal', B.nor, 3); at('uv', B.uv, 2);
    if (o.tones) { at('color', B.col, 3); if (!mt.vertexColors) { mt.vertexColors = true; mt.needsUpdate = true; } }
    const x = add(K.mesh(g, mt, !!o.solid));
    x.raycast = () => {};
    if (!o.solid) x.userData.noocc = true;
    if (o.look) x.userData.look = true;
    return x;
  }
  // the frames have the colour of the coping: on a house of another wall colour that is a colour of its own
  const trim = (W, m, K, own) => { const c = K.wallsOf(W, m).coping; return c === m.coping ? own : c; };
  const doorsApart = () => !!(RP.look.doors && RP.look.doors.house);   // look/doors.js draws every door and gate where it is there
  /* the openings the windows need in the walls (scene.js, cutsOf): a window is set into its wall */
  const known = new WeakMap(), openingsOf = (w, W) => { let o = known.get(w); if (!o) known.set(w, (o = DT.openings(w, W))); return o; };
  DT.openingsOf = openingsOf;
  DT.holes = (w, W) => (w.own && HAS[w.kind] && w.shape === 'prism' && !w.round ? openingsOf(w, W).wins.map((q) => ({ i: q.wall, s0: q.s0, s1: q.s1, z0: q.z0, z1: q.z1 })) : []);
  /* a window as it is fitted here: the plaster turns into the opening, a stone sill, an aluminium frame with two sliding halves, one a
     little before the other, dark glass with a curtain drawn to one side behind it. All of it inside the wall but the sill's nose */
  const SET = (DT.SET = { deep: 110, frame: 45, sash: 38, step: 18, sill: 30, nose: 28 });
  function window(P, e, q, r) {
    const { s0, s1, z0, z1 } = q, D = -SET.deep, f = SET.frame, a = SET.sash, mid = (s0 + s1) / 2;
    // the sides of the opening, seen from outside
    side(P.wall, e, s0, z0, z1, D, 0, 1, 1); side(P.wall, e, s1, z0, z1, D, 0, -1, 1); level(P.wall, e, s0, s1, z1, D, 0, -1, 1);
    // the sill, its nose a little over the wall
    level(P.sill, e, s0 - 20, s1 + 20, z0 + SET.sill, 0, SET.nose, 1, 1); level(P.sill, e, s0, s1, z0 + SET.sill, D, 0, 1, 1); flat(P.sill, e, s0 - 20, s1 + 20, z0, z0 + SET.sill, SET.nose, 1);
    side(P.sill, e, s0 - 20, z0, z0 + SET.sill, 0, SET.nose, -1, 1); side(P.sill, e, s1 + 20, z0, z0 + SET.sill, 0, SET.nose, 1, 1); level(P.sill, e, s0 - 20, s1 + 20, z0, 0, SET.nose, -1, 1);
    // the outer frame, then the two halves: the left one before the right one
    const b = z0 + SET.sill, o = D + 46, bar = (u0, u1, v0, v1, out, back) => { flat(P.frame, e, u0, u1, v0, v1, out, 1); if (u1 - u0 < 120) { side(P.frame, e, u0, v0, v1, back, out, -1, 1); side(P.frame, e, u1, v0, v1, back, out, 1, 1); } else { level(P.frame, e, u0, u1, v1, back, out, 1, 1); level(P.frame, e, u0, u1, v0, back, out, -1, 1); } };
    bar(s0, s0 + f, b, z1, o, D); bar(s1 - f, s1, b, z1, o, D); bar(s0 + f, s1 - f, z1 - f, z1, o, D); bar(s0 + f, s1 - f, b, b + f * 0.8, o, D);
    const curtain = r() < 0.7 ? (r() < 0.5 ? -1 : 1) : 0, wide = 0.45 + 0.4 * r();
    [[s0 + f, mid + a / 2, o - 8], [mid - a / 2, s1 - f, o - 8 - SET.step]].forEach(([u0, u1, out], k) => {
      const v0 = b + f * 0.8, v1 = z1 - f;
      bar(u0, u0 + a, v0, v1, out, D); bar(u1 - a, u1, v0, v1, out, D); bar(u0 + a, u1 - a, v1 - a, v1, out, D); bar(u0 + a, u1 - a, v0, v0 + a, out, D);
      const g0 = u0 + a, g1 = u1 - a, drawn = curtain && (curtain < 0) === (k === 0) ? wide : 0, at = curtain < 0 ? g0 + (g1 - g0) * drawn : g1 - (g1 - g0) * drawn;
      // the glass, lighter where the curtain hangs behind it
      if (drawn) { flat(P.glass, e, curtain < 0 ? g0 : at, curtain < 0 ? at : g1, v0 + a, v1 - a, out - 14, 2.6); flat(P.glass, e, curtain < 0 ? at : g0, curtain < 0 ? g1 : at, v0 + a, v1 - a, out - 14, 1); } else flat(P.glass, e, g0, g1, v0 + a, v1 - a, out - 14, 1);
    });
  }
  DT.house = function (w, W, add, m, ours, K) {
    if (doorsApart()) RP.look.doors.house(w, W, add, m, ours, K);
    if (w.kind === 'mumty') {
      if (doorsApart()) return;
      const D = RP.plan.doorOf(w, W);
      if (!D) return;
      const leaf = sheet(), fr = sheet();
      door(leaf, fr, D.e, D.at, D.at + D.w, w.z0, w.z0 + D.h, D.hinge, ours);
      put(fr, add, K, ours ? trim(W, m, K, m.doorFrame) : m.nBand);
      if (ours) put(leaf, add, K, m.door, { tones: true });
      else put(leaf, add, K, K.mat('archGrey', () => K.std('#C9CCD0', { roughness: 0.6 })), { look: true });
      return;
    }
    if (!ours || !HAS[w.kind]) return;
    const O = openingsOf(w, W), fr = sheet(), gl = sheet(), leaf = sheet(), st = sheet(), S = DOOR.step, past = WIN.frame + S.past, wc = K.wallsOf(W, m);
    const P = { wall: sheet(), sill: sheet(), frame: sheet(), glass: gl }, r = K.seeded(K.hash(w.id) + 31);
    // a finger on a window finds the wall, as before: the wall is open there now
    for (const q of O.wins) { window(P, q.e, q, r); if (RP.look.doors && RP.look.doors.pane) RP.look.doors.pane(add, K, m, q); }
    put(P.wall, add, K, wc.wall, { look: true }); put(P.sill, add, K, K.mat('sill', () => K.std('#B9B2A6', { roughness: 0.7 })), { look: true, solid: true }); put(P.frame, add, K, K.mat('sash', () => K.std('#4A3B30', { roughness: 0.45 })), { look: true });
    for (const d of doorsApart() ? [] : O.door ? [O.door].concat(O.doors) : O.doors) {
      door(leaf, fr, d.e, d.s0, d.s1, d.z0, d.z1, 'l', true);
      if (d.step) box(st, d.e, d.s0 - past, d.s1 + past, d.foot, d.foot + S.h, 0, S.out, 1);
    }
    put(leaf, add, K, m.door, { tones: true, look: true });
    put(st, add, K, K.wallsOf(W, m).coping, { solid: true, look: true });
    put(fr, add, K, trim(W, m, K, m.winFrame), { look: true });
    put(gl, add, K, m.winGlass, { look: true, tones: true, solid: true });   // the glass closes the wall again: else the sun shone through the house
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);

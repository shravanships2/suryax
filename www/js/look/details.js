/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved.
   Developed by Shravan Chaudhary for ST Green Energy, Agra. Proprietary software:
   not for copying or redistribution without his written permission. */
/* 6.21.0, the look (docs/look/style-guide.md, 3 and 11): the one line of detail a building gets. The stair room: its
   door, where the plan has it. 7.0.0 (Bharat, 27 Dec 2026: "the app must not draw them on our house by itself. They show only if someone adds them"): windows and
   doors on a building only where its plan says so (RP.looks): 'auto', a row of windows on every floor and a front door with one low step, by the rule below;
   or each at the place a person gave it (placed). For our house and for a neighbour alike. For the eye only: the engine and the shade do
   not know any of it, and a finger goes through it to the wall behind. What the plan has on a wall or beside it comes first (a gate, a balcony, a
   sunshade, an AC unit, a building next door): the windows of the rule make way. */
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
  const HAS = { house: 1, floor: 1, part: 1, room: 1, neighbour: 1 };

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
  /* the front of a neighbour: the wall that looks onto the street our front wall looks onto; across that street, the one that looks at us */
  function frontOf(w, W, E) {
    const H = W && W.house, walls = H && RP.plan.wallsOf(H); if (!walls) return 0;
    const h = RP.geo.edge(walls, 0), k = (w.c[0] - h.a[0]) * h.n[0] + (w.c[1] - h.a[1]) * h.n[1] > 3000 ? -1 : 1; let best = 0, most = -9;
    E.forEach((e, i) => { const v = k * (e.n[0] * h.n[0] + e.n[1] * h.n[1]) + Math.min(e.len, 6000) / 40000; if (v > most) { most = v; best = i; } });
    return best;
  }
  /* by rule: the windows of a building and its front door: { wins: [{ e, wall, floor, s0, s1, z0, z1 }], door: { e, s0, s1,
     z0, z1, foot, step } or null, doors: those onto balconies }; s along the wall, z above the ground */
  DT.openings = function (w, W) {
    const G = RP.geo, walls = RP.plan.wallsOf(w), res = { wins: [], door: null, doors: [] };
    if (!HAS[w.kind] || w.round || /\blift\b/i.test(w.b.name || '')) return res;    // (the machine room of a lift has none)
    const floors = Math.max(1, w.b.floors || Math.round(w.h / 3200)), fh = w.h / floors, things = hung(w, W, walls);
    const E = walls.map((_, i) => G.edge(walls, i)), next = !w.own && !w.parent && w.z0 < 1, house = next || !!(W && W.house && W.house.id === w.id && w.z0 < 1), face = next ? frontOf(w, W, E) : 0;
    // the front is the first wall of the house; a gate there is its way in: no second door beside it. A floor added on the
    // house keeps the front's windows in line with those below (above)
    const gate = (q) => q.kind === 'gate', front = DT.on.front && house && !things[face].some(gate) ? face : house ? -1 : above(w, W, E);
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
  /* what a window or a door that a person places may not stand in: a gate, an AC unit on the wall, the door of a stair room: [per wall: { kind, s0, s1, z0, z1 }] */
  DT.taken = function (w, W) {
    const walls = RP.plan.wallsOf(w), out = hung(w, W, walls).map((l) => l.filter((q) => q.kind === 'gate' || q.kind === 'ac' || q.kind === 'box')), D = w.kind === 'mumty' ? RP.plan.doorOf(w, W) : null;
    if (D && out[D.wall]) out[D.wall].push({ kind: 'door', s0: D.at, s1: D.at + D.w, z0: w.z0, z1: w.z0 + D.h });
    return out;
  };
  /* one by one, where the plan has them (RP.looks.rects): the same as openings above. A door on the ground is the front door's kind, over the ground it has a pane of
     glass, as onto a balcony; with a sill it has a step */
  DT.placed = function (w, W) {
    const G = RP.geo, LS = RP.looks, walls = RP.plan.wallsOf(w), st = LS.storeys(w), res = { wins: [], door: null, doors: [] };
    for (const q of LS.rects(w, DT.taken(w, W))) {
      const e = G.edge(walls, q.i), foot = w.z0 + q.f * st.h;
      if (q.k === 'door' && w.kind !== 'mumty') { const low = w.z0 < 1 && !q.f; res.doors.push({ e, s0: q.s0, s1: q.s1, z0: q.z0, z1: q.z1, foot, step: low && q.z0 - foot > 40, type: low ? 'front' : 'balcony', key: w.id + ':' + q.o.id }); }
      else res.wins.push({ e, wall: q.i, floor: q.f, s0: q.s0, s1: q.s1, z0: q.z0, z1: q.z1, one: q.s1 - q.s0 < 750, id: q.o.id });
    }
    return res;
  };

  /* ---------- how they are drawn ----------
     Flat parts on a wall: only the faces that can be seen, all of one colour in one mesh, uv in metres */
  const sheet = () => ({ pos: [], nor: [], uv: [], col: [], win: [], own: [] });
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
    if (o.room) { at('win', B.win, 4); at('own', B.own, 3); }
    if (o.tones) { at('color', B.col, 3); if (!mt.vertexColors) { mt.vertexColors = true; mt.needsUpdate = true; } }
    const x = add(K.mesh(g, mt, !!o.solid));
    x.raycast = () => {};
    if (!o.solid) x.userData.noocc = true;
    if (o.look) x.userData.look = true;
    return x;
  }
  // the frames have the colour of the coping: on a house of another wall colour that is a colour of its own
  const trim = (W, m, K, own, w) => { const c = K.wallsOf(W, m, w).coping; return c === m.coping ? own : c; };
  const doorsApart = () => !!(RP.look.doors && RP.look.doors.house);   // look/doors.js draws every door and gate where it is there
  /* the openings the windows need in the walls (scene.js, cutsOf): a window is set into its wall */
  const NONE = { wins: [], door: null, doors: [] };
  const known = new WeakMap(), openingsOf = (w, W) => { let o = known.get(w); if (!o) { const how = RP.looks.openOf(w, W); known.set(w, (o = how === 'auto' ? DT.openings(w, W) : how === 'list' ? DT.placed(w, W) : NONE)); } return o; };
  DT.openingsOf = openingsOf;
  DT.forget = (w) => known.delete(w);      // (one of its windows is moved by a finger: js/appear.js)
  DT.holes = (w, W) => openingsOf(w, W).wins.map((q) => ({ i: q.wall, s0: q.s0, s1: q.s1, z0: q.z0, z1: q.z1 }));
  /* a window as it is fitted here: the plaster turns into the opening, a stone sill, an aluminium frame with two sliding halves, one a
     little before the other, dark glass with a curtain drawn to one side behind it. All of it inside the wall but the sill's nose. q.one: a narrow one
     (a ventilator) has a single pane */
  const SET = (DT.SET = { deep: 110, frame: 45, sash: 38, step: 18, sill: 30, nose: 28 });
  function window(P, e, q, r, n) {
    const { s0, s1, z0, z1 } = q, D = -SET.deep, f = SET.frame, a = SET.sash, mid = (s0 + s1) / 2;
    // the sides of the opening, seen from outside
    side(P.wall, e, s0, z0, z1, D, 0, 1, 1); side(P.wall, e, s1, z0, z1, D, 0, -1, 1); level(P.wall, e, s0, s1, z1, D, 0, -1, 1);
    // the sill, its nose a little over the wall
    level(P.sill, e, s0 - 20, s1 + 20, z0 + SET.sill, 0, SET.nose, 1, 1); level(P.sill, e, s0, s1, z0 + SET.sill, D, 0, 1, 1); flat(P.sill, e, s0 - 20, s1 + 20, z0, z0 + SET.sill, SET.nose, 1);
    side(P.sill, e, s0 - 20, z0, z0 + SET.sill, 0, SET.nose, -1, 1); side(P.sill, e, s1 + 20, z0, z0 + SET.sill, 0, SET.nose, 1, 1); level(P.sill, e, s0 - 20, s1 + 20, z0, 0, SET.nose, -1, 1);
    // the outer frame, then the two halves: the left one before the right one
    const b = z0 + SET.sill, o = D + 46, bar = (u0, u1, v0, v1, out, back) => { flat(P.frame, e, u0, u1, v0, v1, out, 1); if (u1 - u0 < 120) { side(P.frame, e, u0, v0, v1, back, out, -1, 1); side(P.frame, e, u1, v0, v1, back, out, 1, 1); } else { level(P.frame, e, u0, u1, v1, back, out, 1, 1); level(P.frame, e, u0, u1, v0, back, out, -1, 1); } };
    bar(s0, s0 + f, b, z1, o, D); bar(s1 - f, s1, b, z1, o, D); bar(s0 + f, s1 - f, z1 - f, z1, o, D); bar(s0 + f, s1 - f, b, b + f * 0.8, o, D);
    // the room behind it: its size and colours, how far the curtain is drawn (none in every fourth window), whether its lamp burns after sunset
    const own = [r() < 0.25 ? 0 : 0.25 + 0.75 * r(), r(), (r() * 0.2 + 0.1 + 0.6180340 * n) % 1], wide = [mid, z0 + SET.sill, (s1 - s0) / 2, z1 - z0 - SET.sill];
    if (burns(own)) P.lamps.push([e, s0, s1, z0, z1, q.floor === 0 && q.z0 < 2500 && !P.up]);
    (q.one ? [[s0 + f, s1 - f, o - 8]] : [[s0 + f, mid + a / 2, o - 8], [mid - a / 2, s1 - f, o - 8 - SET.step]]).forEach(([u0, u1, out]) => {
      const v0 = b + f * 0.8, v1 = z1 - f;
      bar(u0, u0 + a, v0, v1, out, D); bar(u1 - a, u1, v0, v1, out, D); bar(u0 + a, u1 - a, v1 - a, v1, out, D); bar(u0 + a, u1 - a, v0, v0 + a, out, D);
      const g0 = u0 + a, g1 = u1 - a, w0 = v0 + a, w1 = v1 - a;
      flat(P.glass, e, g0, g1, w0, w1, out - 14, 1);
      for (const [u, v] of [[g0, w0], [g1, w0], [g1, w1], [g0, w0], [g1, w1], [g0, w1]]) { P.glass.win.push((u - wide[0]) / 1000, (v - wide[1]) / 1000, wide[2] / 1000, wide[3] / 1000); P.glass.own.push(...own); }
    });
  }
  /* the glass of a window. Behind it stands a room, worked out for each point from where the eye looks in: a floor, a ceiling, walls, a
     door in the back wall, a curtain drawn to one side; dark at the back by day. On it, as in the half mirrored glass that is used
     here, the sky, down to the line of roofs and trees across the street. After sunset a lamp burns in some rooms (EVE) */
  const EVE = (DT.EVE = { value: 0 });
  let lampOn = null;       // what the lamps throw out of the windows (spill): nothing by day
  DT.hour = (el) => { const k = Math.max(0, Math.min(1, (1 - el) / 4)); EVE.value = k * k * (3 - 2 * k); if (lampOn) { lampOn.color.setScalar(EVE.value); lampOn.visible = EVE.value > 0.004; } };
  const burns = (own) => own[2] <= 0.62;
  const ROOM = `
    vec3 roomSeen() {
      vec3 N = normalize( vOut ), T = vec3( N.z, 0.0, - N.x ), V = normalize( vAt - cameraPosition ), D = vec3( dot( V, T ), V.y, max( 0.02, - dot( V, N ) ) ), P = vec3( vWin.xy, 0.0 );
      float X = vWin.z + 0.5 + 0.9 * vOwn.y, top = vWin.w + 0.42, low = - 0.85, deep = 2.9 + 1.5 * vOwn.z;
      float tx = ( X - P.x * sign( D.x ) ) / ( abs( D.x ) + 1e-4 ), ty = ( D.y > 0.0 ? top - P.y : P.y - low ) / ( abs( D.y ) + 1e-4 ), tz = deep / D.z, t = min( tx, min( ty, tz ) );
      vec3 H = P + D * t, wall = mix( vec3( 0.56, 0.51, 0.43 ), vec3( 0.44, 0.50, 0.49 ), step( 0.55, vOwn.y ) ), c = wall * 0.8;
      if ( t >= tz ) { float u = H.x + ( vOwn.z - 0.5 ) * 1.7; c = mix( wall, vec3( 0.12, 0.075, 0.045 ), step( abs( u ), 0.43 ) * step( H.y, 1.18 ) ); }
      else if ( t >= ty ) c = D.y > 0.0 ? vec3( 0.62, 0.60, 0.56 ) : vec3( 0.27, 0.225, 0.18 );
      vec3 day = hemisphereLights[ 0 ].skyColor * RECIPROCAL_PI, lamp = vec3( 8.2, 4.9, 2.1 ) * eve * step( vOwn.z, 0.62 ), seen;
      vec3 up = vec3( 0.0, top - 0.25, 1.5 ) - H; float d2 = dot( up, up );
      seen = c * ( day * vec3( 1.0, 0.97, 0.90 ) * ( 0.95 / ( 1.0 + 0.62 * H.z * H.z ) + 0.03 ) + lamp * ( 0.07 + 0.85 / ( 1.0 + 0.9 * d2 ) ) );
      // the curtain, a hand behind the glass
      vec2 q = P.xy + D.xy / D.z * 0.09; float s = vOwn.z < 0.5 ? - 1.0 : 1.0, e = ( q.x * s + vWin.z ) / ( 2.0 * vWin.z ), wd = 0.6 * vOwn.x, aa = fwidth( e ) + 1e-4;
      float fold = 0.78 + 0.22 * sin( q.x * 47.0 + 2.2 * sin( q.x * 15.0 + vOwn.y * 9.0 ) ) * ( 1.0 - smoothstep( 0.4, 1.4, fwidth( q.x ) * 47.0 ) );
      vec3 cloth = mix( vec3( 0.55, 0.51, 0.44 ), vec3( 0.44, 0.36, 0.28 ), step( 0.5, vOwn.y ) ) * fold * ( day * 0.58 + lamp * 0.42 );
      return mix( seen, cloth, smoothstep( wd + aa, wd - aa, e ) * step( 0.01, wd ) ) * 0.86;
    }`;
  function pane(K) {
    return K.mat('winRoom', () => {
      const x = K.std('#000000', { roughness: 0.05, metalness: 0, envMap: K.env(), envMapIntensity: 1.15 });
      x.onBeforeCompile = (s) => {
        s.uniforms.eve = EVE;
        s.vertexShader = 'attribute vec4 win; attribute vec3 own; varying vec4 vWin; varying vec3 vOwn; varying vec3 vAt; varying vec3 vOut;\n' + s.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n\tvWin = win; vOwn = own; vAt = ( modelMatrix * vec4( transformed, 1.0 ) ).xyz; vOut = mat3( modelMatrix ) * normal;');
        s.fragmentShader = 'uniform float eve; varying vec4 vWin; varying vec3 vOwn; varying vec3 vAt; varying vec3 vOut;\n' + s.fragmentShader
          .replace('void main() {', () => '#if NUM_HEMI_LIGHTS > 0\n' + ROOM + '\n#endif\nvoid main() {')
          .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n\t#if NUM_HEMI_LIGHTS > 0\n\ttotalEmissiveRadiance += roomSeen();\n\t#endif')
          .replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\n\tmaterial.specularColor = vec3( 0.17, 0.185, 0.20 );')
          .replace('#include <lights_fragment_maps>', `#include <lights_fragment_maps>
            #ifdef USE_ENVMAP
              // one glass on every floor of a front: from the dark of the street at its foot to a soft light at its head, half as blue as the sky; a
              // trace of what the pane really looks at in it, so that it lives when the view turns
              #if NUM_HEMI_LIGHTS > 0
                vec3 over = hemisphereLights[ 0 ].skyColor * RECIPROCAL_PI; over = mix( vec3( dot( over, vec3( 0.3, 0.5, 0.2 ) ) ), over, 0.5 );
                radiance = mix( over * ( 0.55 + 1.45 * smoothstep( 0.0, 1.0, vWin.y / vWin.w ) ), radiance, 0.16 );
              #endif
            #endif`);
      };
      x.customProgramCacheKey = () => 'winRoom';
      return x;
    });
  }
  /* after sunset a window with its lamp on lights its own reveal and sill. Added to the picture, by EVE. (A patch of light on the ground before it was tried in
     rounds 8 to 10: a stain in the picture, and it draws the eye from the plant) */
  function spill(list, w, add, K) {
    if (!list.length) return;
    const T = K.T, pos = [], col = [], W = [1, 0.60, 0.27], pt = (e, s, o, z, k) => { const q = spot(e, s, o); pos.push(q[0] / 1000, z / 1000, -q[1] / 1000); col.push(W[0] * k, W[1] * k, W[2] * k); };
    const quad = (e, a, b, c, d) => { for (const v of [a, b, c, a, c, d]) pt(e, ...v); };      // each: along the wall, out of it, up, how bright
    for (const [e, s0, s1, z0, z1] of list) {
      const D = -SET.deep + 46, b = z0 + SET.sill + 2, i = 2;
      quad(e, [s0 + i, D, b, 0.30], [s0 + i, 0, b, 0.10], [s0 + i, 0, z1, 0.10], [s0 + i, D, z1, 0.30]); quad(e, [s1 - i, D, b, 0.30], [s1 - i, 0, b, 0.10], [s1 - i, 0, z1, 0.10], [s1 - i, D, z1, 0.30]);
      quad(e, [s0, D, b, 0.32], [s1, D, b, 0.32], [s1, SET.nose, b, 0.12], [s0, SET.nose, b, 0.12]); quad(e, [s0, D, z1 - i, 0.26], [s1, D, z1 - i, 0.26], [s1, 0, z1 - i, 0.08], [s0, 0, z1 - i, 0.08]);
    }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3));
    lampOn = K.mat('lampSpill', () => new T.MeshBasicMaterial({ color: 0xffffff, vertexColors: true, transparent: true, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false, side: T.DoubleSide }));
    lampOn.color.setScalar(EVE.value); lampOn.visible = EVE.value > 0.004;
    const x = add(K.mesh(g, lampOn, false)); x.raycast = () => {}; x.receiveShadow = false; x.renderOrder = 3; Object.assign(x.userData, { noocc: true, nobake: true, look: true, decor: true });
  }
  /* where a wall meets the ground, and where the wall next door meets ours in one plane: a fine joint and a breath of dark beside it, as they
     have it (Blender's picture of the same scene has a base 8 to 10 of 255 darker at the foot of a wall than a metre off). A shade for the
     eye, on the floor and on the wall next door; the sun's own shadows know nothing of it. mm: the joint, how far the dark goes */
  const FOOT = (DT.FOOT = { joint: 15, line: 0.45, far: 900, dark: 0.17, wall: 180 });
  function contact(w, W, add, K, ours) {
    const G = RP.geo, T = K.T, poly = RP.plan.wallsOf(w), n = poly && poly.length, P = w.parent && W ? W.by.get(w.parent) : null, pos = [], col = [];
    if (!(n > 2) || w.round || w.shape !== 'prism' || !w.k.room || w.b.att) return;
    const pt = (x, y, z, a) => { pos.push(x / 1000, z / 1000, -y / 1000); col.push(0, 0, 0, a); };
    const quad = (a, b, c, d, a0, a1) => { for (const [q, k] of [[a, a0], [b, a0], [c, a1], [a, a0], [c, a1], [d, a1]]) pt(q[0], q[1], q[2], k); };   // a, b at the wall, c, d away from it
    const E = poly.map((_, i) => G.edge(poly, i));
    // corner i of the ring, o out of the walls, as edge e of it ends there: round the corner, or square to the wall where another house stands against one of the two walls there
    const shut = (k, at) => !!W && W.list.some((x) => x.id !== w.id && x.shape === 'prism' && x.k.room && x.z0 <= w.z0 + 1 && x.z1 > w.z0 + 500 && G.inPoly(x.poly, ...spot(E[k], at, 120)));
    const out = (i, o, e) => { const p = E[(i + n - 1) % n].n, q = E[i].n, k = o / Math.max(0.35, 1 + p[0] * q[0] + p[1] * q[1]), b = (i + n - 1) % n, square = shut(b, E[b].len - Math.min(150, E[b].len / 2)) || shut(i, Math.min(150, E[i].len / 2)); return square ? [poly[i][0] + E[e].n[0] * o, poly[i][1] + E[e].n[1] * o] : [poly[i][0] + (p[0] + q[0]) * k, poly[i][1] + (p[1] + q[1]) * k]; };
    const z = w.z0 + 2, roof = P ? P.inner || P.poly : null;
    // on a roof: only as far as the roof goes, or the dark of a stair room at the edge hangs in the air before the front. The roof in triangles, each strip cut by each
    const tri = roof ? T.ShapeUtils.triangulateShape(G.ccw(roof).map((q) => new T.Vector2(q[0], q[1])), []).map((f) => G.ccw(f.map((k) => G.ccw(roof)[k]))) : null;
    const strip = (e, a, b, c, d, a0, a1, o0, o1) => {
      if (!tri) return quad(a, b, c, d, a0, a1);
      for (const t of tri) {
        const q = G.clipConvex(G.ccw([a, b, c, d].map((v) => [v[0], v[1]])), t); if (!q || q.length < 3) continue;
        const dark = (v) => a0 + (a1 - a0) * Math.max(0, Math.min(1, ((v[0] - e.a[0]) * e.n[0] + (v[1] - e.a[1]) * e.n[1] - o0) / (o1 - o0)));
        for (let k = 1; k + 1 < q.length; k++) for (const v of [q[0], q[k], q[k + 1]]) pt(v[0], v[1], z, dark(v));
      }
    };
    if (w.z0 < 1 || P) for (let i = 0; i < n; i++) {
      const j = (i + 1) % n, m = spot(E[i], E[i].len / 2, 220);
      if (E[i].len < 300 || (P && !G.inPoly(P.inner || P.poly, m[0], m[1]))) continue;      // a stair room at the edge of a roof has no floor outside
      const at = (k, o) => [...out(k, o, i), z], J = FOOT.joint;
      const M = FOOT.far * 0.35, F = FOOT.far, k = FOOT.dark;
      for (const [o0, o1, a0, a1] of [[0, J, FOOT.line, FOOT.line], [J, M, k, k * 0.38], [M, F, k * 0.38, 0]]) strip(E[i], at(i, o0), at(j, o0), at(j, o1), at(i, o1), a0, a1, o0, o1);
    }
    // a house next door: the upright joint with ours, on its wall
    const H = W && W.house;
    if (!ours && !w.parent && H && H.id !== w.id && !H.round) for (const v of RP.plan.wallsOf(H)) for (let i = 0; i < n; i++) {
      const e = E[i], s = (v[0] - e.a[0]) * e.d[0] + (v[1] - e.a[1]) * e.d[1], o = (v[0] - e.a[0]) * e.n[0] + (v[1] - e.a[1]) * e.n[1], first = Math.abs(s) < 60, last = Math.abs(s - e.len) < 60;
      if (Math.abs(o) > 60 || (!first && !last) || e.len < 600) continue;
      const top = Math.min(H.top || H.z1, w.top || w.z1), at = (k, h) => [...spot(e, first ? k : e.len - k, 2), h], J = FOOT.joint;
      quad(at(0, 0), at(0, top), at(J, top), at(J, 0), FOOT.line, FOOT.line); quad(at(J, 0), at(J, top), at(FOOT.wall, top), at(FOOT.wall, 0), FOOT.dark, 0);
    }
    if (!pos.length) return;
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 4));
    const x = add(K.mesh(g, K.mat('contact', () => new T.MeshBasicMaterial({ color: 0xffffff, vertexColors: true, transparent: true, depthWrite: false, toneMapped: false, side: T.DoubleSide })), false));
    x.raycast = () => {}; x.receiveShadow = false; x.renderOrder = 2; Object.assign(x.userData, { noocc: true, nobake: true, look: true, decor: true });
  }
  DT.house = function (w, W, add, m, ours, K) {
    contact(w, W, add, K, ours);
    if (doorsApart()) RP.look.doors.house(w, W, add, m, ours, K);
    if (w.kind === 'mumty' && !doorsApart()) {
      const D = RP.plan.doorOf(w, W);
      if (!D) return;
      const leaf = sheet(), fr = sheet();
      door(leaf, fr, D.e, D.at, D.at + D.w, w.z0, w.z0 + D.h, D.hinge, ours);
      put(fr, add, K, ours ? trim(W, m, K, m.doorFrame, w) : m.nBand);
      if (ours) put(leaf, add, K, m.door, { tones: true });
      else put(leaf, add, K, K.mat('archGrey', () => K.std('#C9CCD0', { roughness: 0.6 })), { look: true });
      return;
    }
    const O = openingsOf(w, W); if (!O.wins.length && (doorsApart() || !(O.door || O.doors.length))) return;
    const fr = sheet(), gl = sheet(), leaf = sheet(), st = sheet(), S = DOOR.step, past = WIN.frame + S.past, wc = ours ? K.wallsOf(W, m, w) : null;
    const P = { wall: sheet(), sill: sheet(), frame: sheet(), glass: gl, lamps: [], up: w.z0 > 1 }, r = K.seeded(K.hash(w.id) + 31);
    // a finger on a window finds the wall, as before: the wall is open there now
    let n = K.hash(w.id) % 7; for (const q of O.wins) { window(P, q.e, q, r, n++); if (RP.look.doors && RP.look.doors.pane) RP.look.doors.pane(add, K, m, q); }
    spill(P.lamps, w, add, K);
    // (a neighbour's: painted with its wall after this: finish in scene.js, palette.js)
    put(P.wall, add, K, wc ? wc.wall : m.nWall, { look: ours }); put(P.sill, add, K, K.mat('sill', () => K.std('#B9B2A6', { roughness: 0.7 })), { look: true, solid: true }); put(P.frame, add, K, K.mat(ours ? 'sash' : 'sashNext', () => { const m = K.std(ours ? '#4A3B30' : '#484A4D', { roughness: 0.45 }); return RP.look.palette && RP.look.palette.lift ? RP.look.palette.lift(m, 0.6) : m; }), { look: true });
    for (const d of doorsApart() ? [] : O.door ? [O.door].concat(O.doors) : O.doors) {
      door(leaf, fr, d.e, d.s0, d.s1, d.z0, d.z1, 'l', true);
      if (d.step) box(st, d.e, d.s0 - past, d.s1 + past, d.foot, d.foot + S.h, 0, S.out, 1);
    }
    put(leaf, add, K, m.door, { tones: true, look: true });
    put(st, add, K, wc ? wc.coping : m.nCoping, { solid: true, look: true });
    put(fr, add, K, ours ? trim(W, m, K, m.winFrame, w) : m.nBand, { look: true });
    put(gl, add, K, pane(K), { look: true, room: true, solid: true });   // the glass closes the wall again: else the sun shone through the house
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);

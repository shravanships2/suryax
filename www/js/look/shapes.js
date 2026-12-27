/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved.
   Developed by Shravan Chaudhary for ST Green Energy, Agra. Proprietary software:
   not for copying or redistribution without his written permission. */
/* 6.21.0, the look (docs/look/style-guide.md, 1 to 3): shapes and proportions. What makes a house of a box is a few level
   lines, each a slab that stands out and throws a thin shadow: the edge of the roof's slab, the coping on the parapet, the
   slab of the stair room, a slim ledge at every floor between. And the water tank: a true round body with three ribs, a
   flat stepped top, a low base.
   For the eye only: the engine and the shade do not see any of it. So nothing here may be taken for a part of the plan, and
   nothing here throws a shadow on the roof that the plan does not have (Bharat, 26 Dec: "Keep all measurements exact"): a coping
   ends at the very height of the parapet and does not stand in over the roof, the slab of a stair room is flush with its walls but for
   a line of 8, the slab's edge on the facade is below the roof, a tank is as high and as wide as its card says, and no ledge goes
   into a building that stands next to it. */
(function (root) {
  const RP = root.RP || (root.RP = {}); RP.look = RP.look || {};
  const SH = (RP.look.shapes = {});
  /* the numbers, mm. out: how far it stands out from the wall, t: how thick. A coping is the top of the parapet itself: the
     wall under it is drawn as much lower (SH.under, scene.js) */
  const N = (SH.N = {
    slab: { out: 45, t: 130 },       // the edge of a roof's slab, on the facade
    room: { out: 8, t: 120 },        // the slab over a stair room, or over a room on the roof
    floor: { out: 25, t: 110 },      // a floor between two storeys; the foot of a parapet that stands on the chajja's edge
    coping: { out: 25, t: 45 },
    pad: { out: 40, t: 40 },         // the low base of a tank, inside its own height
  });
  /* 7.0.0: the top of the parapet as the building has it (RP.looks.TOPS: a flat coping, none, a border band, a cornice, clay tiles, stone), for ours and for the
     neighbours. Each ends at the parapet's own height and none stands in over the roof: the shade on the roof is that of the plan */
  const FLAT = { id: 'flat', layers: [{ t: 45, out: 25 }], under: 45 };
  const topOf = (w, W) => { const LS = RP.looks; return (LS && LS.of && LS.top(LS.of(w, W).cop || 'flat')) || FLAT; };
  /* how much lower than the plan the wall under a coping is drawn: the coping is the rest of it. solid: the height of that piece */
  SH.under = (w, solid, W) => (w.kind === 'wall' ? (topOf(w, W).layers.length ? N.coping.t : 0) : w.k && w.k.room && !w.round && w.h >= 1800 && w.par && w.par.edges && w.par.edges.length === w.poly.length && w.inner && w.inner !== w.poly && solid >= 100 ? topOf(w, W).under : 0);
  const STEP = 1500;                 // a long band in lengths of this at most: the light of the sky changes along it
  const cross = (a, b) => a[0] * b[1] - a[1] * b[0];
  let G = null;

  /* ---------- faces ---------- */
  /* flat faces gathered into one part. Corners in mm of the plan (z up), in order round the face as seen from outside.
     The texture lies in metres: a level face by the plan, as the roof's own finish does, an upright one along the wall */
  function pile() {
    const pos = [], nor = [], uv = [];
    const put = (v, n) => {
      pos.push(v[0] / 1000, v[2] / 1000, -v[1] / 1000); nor.push(n[0], n[2], -n[1]);
      if (Math.abs(n[2]) > 0.7) uv.push(v[0] / 1000, v[1] / 1000); else uv.push((v[1] * n[0] - v[0] * n[1]) / 1000, v[2] / 1000);
    };
    return {
      n: () => pos.length / 9,
      face(a, b, c, d) {
        const p = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], q = [d[0] - b[0], d[1] - b[1], d[2] - b[2]];
        const n = [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]], l = Math.hypot(n[0], n[1], n[2]);
        if (l < 20) return;
        for (let i = 0; i < 3; i++) n[i] /= l;
        for (const v of [a, b, c, a, c, d]) put(v, n);
      },
      // a face of something round: a direction of its own at each corner
      skin(p, n) { for (const i of [0, 1, 2, 0, 2, 3]) put(p[i], n[i]); },
      geo: (T) => partOf(T, pos, nor, uv),
    };
  }
  function partOf(T, pos, nor, uv) {
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
    return g;
  }
  /* one length of a band between two cuts across it, each [its point on the inside, its point outside], from the height z0
     to z1. o: { back: its inner side is seen, lie: where on a cut (0 to 1) the wall under it begins and ends: from below only
     what stands past the wall is seen; a, b: the end at that cut is seen } */
  function length(F, a, b, z0, z1, o) {
    const n = Math.max(1, Math.ceil(Math.hypot(b[1][0] - a[1][0], b[1][1] - a[1][1]) / STEP - 0.01)), lo = (v) => [v[0], v[1], z0], hi = (v) => [v[0], v[1], z1];
    const mix = (u, v, k) => [u[0] + (v[0] - u[0]) * k, u[1] + (v[1] - u[1]) * k], at = (k, i) => (k === n ? b[i] : mix(a[i], b[i], k / n));
    if (o.fall) { tiled(F, a, b, z1, o); return; }
    for (let k = 0; k < n; k++) {
      const p = at(k, 0), q = at(k, 1), r = at(k + 1, 1), s = at(k + 1, 0);
      F.face(hi(p), hi(q), hi(r), hi(s));
      // o.slant: the lower edge set back on a slant, so that a thin ledge has no hard line under it (from the street that broke into dashes)
      if (o.slant) { const up = (v) => [v[0], v[1], z0 + o.slant]; F.face(up(q), up(r), hi(r), hi(q)); const w = o.lie ? o.lie[1] : 0, a1 = lo(mix(p, q, w)), b1 = lo(mix(s, r, w)); F.face(a1, b1, up(r), up(q)); if (o.back) F.face(lo(s), lo(p), hi(p), hi(s)); continue; }
      F.face(lo(q), lo(r), hi(r), hi(q));
      for (const [u, v] of o.lie && !(k === 0 && o.a) && !(k === n - 1 && o.b) ? [[0, o.lie[0]], [o.lie[1], 1]] : [[0, 1]]) F.face(lo(mix(p, q, u)), lo(mix(s, r, u)), lo(mix(s, r, v)), lo(mix(p, q, v)));
      if (o.back) F.face(lo(s), lo(p), hi(p), hi(s));
    }
    if (o.a) F.face(lo(a[0]), lo(a[1]), hi(a[1]), hi(a[0]));
    if (o.b) F.face(lo(b[1]), lo(b[0]), hi(b[0]), hi(b[1]));
  }

  /* 7.0.0: a parapet's top laid with clay tiles, as on houses of the south: a bed on one slope, from the inner face of the parapet out over the wall and a hand past it, half
     round tiles down it, one beside the other, a finger of mortar between two. The crown of a tile at the inner face is as high as the parapet of the plan, so nothing stands higher.
     a, b: the cuts of one run as in length; o.fall: how much lower the bed is at its lip, o.wide: how thick the wall is, o.lift: how thick the bed is there; o.few: next door, round by its light only: a third
     of the faces (a lane of ten such houses is as much to draw as the rest of the site) */
  const TILE = { pitch: 205, wide: 180, high: 40, sides: 6, few: 2 };
  function tiled(F, a, b, z, o) {
    const at = (v, h) => [v[0], v[1], h], mix = (u, v, k) => [u[0] + (v[0] - u[0]) * k, u[1] + (v[1] - u[1]) * k], w = o.wide / (o.wide + o.out), zi = z - TILE.high, zw = zi - o.fall * w, zl = zi - o.fall, T = o.lift;
    const A = [a[0], mix(a[0], a[1], w), a[1]], B = [b[0], mix(b[0], b[1], w), b[1]], under = z - ((RP.looks && RP.looks.top('tile')) || { under: 95 }).under;
    F.face(at(A[0], zi), at(A[2], zl), at(B[2], zl), at(B[0], zi));                                  // the bed
    F.face(at(A[2], zl - T), at(B[2], zl - T), at(B[2], zl), at(A[2], zl));                          // its lip
    F.face(at(A[1], zw - T), at(B[1], zw - T), at(B[2], zl - T), at(A[2], zl - T));                  // from below, past the wall
    F.face(at(B[0], under), at(A[0], under), at(A[0], zi), at(B[0], zi));                            // the inner face
    if (o.a) F.face(at(A[1], zw - T), at(A[2], zl - T), at(A[2], zl), at(A[0], zi));
    if (o.b) F.face(at(B[2], zl - T), at(B[1], zw - T), at(B[0], zi), at(B[2], zl));
    // the tiles: along the wall where both ends of the cuts have room for them
    const L1 = Math.hypot(b[1][0] - a[1][0], b[1][1] - a[1][1]) || 1, d = [(b[1][0] - a[1][0]) / L1, (b[1][1] - a[1][1]) / L1], s = (v) => (v[0] - a[1][0]) * d[0] + (v[1] - a[1][1]) * d[1];
    const s0 = Math.max(s(a[0]), s(a[1])), s1 = Math.min(s(b[0]), s(b[1])), n = Math.floor((s1 - s0) / TILE.pitch); if (n < 1) return;
    // from the lip in: a step of its own length, so that the ends of the tiles stand a little past the bed
    const nx = (a[0][0] - a[1][0]) - d[0] * s(a[0]), ny = (a[0][1] - a[1][1]) - d[1] * s(a[0]), D = Math.hypot(nx, ny) || 1, step = (s1 - s0) / n, k0 = -12 / D, c = D / Math.hypot(D, o.fall), e = -o.fall / Math.hypot(D, o.fall), up = [nx / D * e, ny / D * e, c];
    const pt = (t, k, h) => [a[1][0] + d[0] * t + nx * k + up[0] * h, a[1][1] + d[1] * t + ny * k + up[1] * h, zl + o.fall * k + up[2] * h], R = [], N1 = o.few ? TILE.few : TILE.sides;
    for (let j = 0; j <= N1; j++) { const q = (Math.PI * j) / N1, x = -Math.cos(q), y = Math.sin(q), l = Math.hypot(x / TILE.wide * 2, y / TILE.high); R.push({ x: x * TILE.wide / 2, y: y * TILE.high, n: [x / TILE.wide * 2 / l, y / TILE.high / l] }); }
    const nor = (r) => [d[0] * r.n[0] + up[0] * r.n[1], d[1] * r.n[0] + up[1] * r.n[1], up[2] * r.n[1]];
    for (let i = 0; i < n; i++) {
      const m = s0 + step * (i + 0.5), p = (r, k) => pt(m + r.x, k, r.y);
      for (let j = 0; j < N1; j++) { const u = R[j], v = R[j + 1], nu = nor(u), nv = nor(v); F.skin([p(u, 1), p(u, k0), p(v, k0), p(v, 1)], [nu, nu, nv, nv]); }
      // its two ends, each a fan of three
      if (o.few) { F.face(p(R[2], k0), p(R[1], k0), p(R[0], k0), p(R[0], k0)); continue; }
      for (let j = 0; j < N1; j += 2) { F.face(pt(m, k0, 0), p(R[j + 2], k0), p(R[j + 1], k0), p(R[j], k0)); F.face(pt(m, 1, 0), p(R[j], 1), p(R[j + 1], 1), p(R[j + 2], 1)); }
    }
  }

  /* ---------- where a band may be ---------- */
  const isRoom = (x) => x.shape === 'prism' && !x.round && !!x.k && !!x.k.room && !(x.b && x.b.att);
  /* what else stands on the site at these heights: buildings, walls, boxes. Not the block itself, not what it stands on.
     What hangs on a wall of this block (a balcony, a chajja put there by hand) ends a ledge at its height too */
  function near(w, W, z0, z1) {
    if (!W || !W.list) return [];
    const own = new Set();
    for (let x = w; x && !own.has(x.id); x = x.parent ? W.by.get(x.parent) : null) own.add(x.id);
    return W.list.filter((x) => !own.has(x.id) && x.shape === 'prism' && !x.round
      && (x.b && x.b.att ? x.parent === w.id && (x.kind === 'balcony' || x.kind === 'chajja') : isRoom(x) || x.kind === 'wall' || x.kind === 'box')
      && x.z0 < z1 - 5 && x.z1 + (x.par ? x.par.h : 0) > z0 + 5);
  }
  const outOf = (e, s, d) => [e.a[0] + e.d[0] * s + e.n[0] * d, e.a[1] + e.d[1] * s + e.n[1] * d];
  /* the part of an outline inside the strip of wall e between d0 and d1 out from it: { s0, s1 (along the wall), gap } */
  function inStrip(poly, e, d0, d1) {
    const box = G.ccw([outOf(e, 0, d0), outOf(e, e.len, d0), outOf(e, e.len, d1), outOf(e, 0, d1)]);
    if (!G.bbOverlap(G.bbox(poly), G.bbox(box))) return null;
    const q = G.clipConvex(G.ccw(poly), box);
    if (!q || q.length < 3 || Math.abs(G.area(q)) < 40) return null;
    let s0 = Infinity, s1 = -Infinity, gap = Infinity;
    for (const v of q) { const x = v[0] - e.a[0], y = v[1] - e.a[1], s = x * e.d[0] + y * e.d[1]; s0 = Math.min(s0, s); s1 = Math.max(s1, s); gap = Math.min(gap, x * e.n[0] + y * e.n[1]); }
    return { s0: Math.max(0, s0), s1: Math.min(e.len, s1), gap };
  }
  /* the stretches of wall e with room for a band d out: [[from, to, depth]]. Against another building there is none (least:
     what is left there instead); in a gap too narrow for two bands each building takes half of it */
  function room(e, d, things, least) {
    const cuts = [], marks = [0, e.len], out = [];
    for (const B of things) {
      const q = inStrip(B.poly, e, 1, B.flat ? d : 2 * d + 10), half = !q ? d : B.flat || q.gap < 3 ? 0 : (q.gap - 10) / 2;
      if (half < d) { cuts.push([q.s0, q.s1, half < d * 0.25 ? least || 0 : half]); marks.push(q.s0, q.s1); }
    }
    marks.sort((a, b) => a - b);
    for (let i = 0; i + 1 < marks.length; i++) {
      const u = marks[i], v = marks[i + 1], last = out[out.length - 1];
      if (v - u < 1) continue;
      let x = d;
      for (const c of cuts) if ((u + v) / 2 > c[0] && (u + v) / 2 < c[1]) x = Math.min(x, c[2]);
      if (last && last[2] === x) last[1] = v; else out.push([last ? last[1] : 0, v, x]);
    }
    if (out.length) out[out.length - 1][1] = e.len;
    return out.filter((q) => q[2] > 0 && (least || q[1] - q[0] > 120 || out.length === 1));
  }
  /* true where nothing stands in a corner */
  const clearOf = (things) => (quad) => !things.some((B) => { const q = G.clipConvex(G.ccw(B.poly), G.ccw(quad)); return q && q.length > 2 && Math.abs(G.area(q)) > 40; });

  /* ---------- a band along the walls ---------- */
  /* runs[i]: the stretches of wall i that have the band, each { s0, s1: along the wall, z: its top, t: how far it goes in
     from the face of the wall, d: how far out, h0, h1: that end stands against something }. T: how thick. Two that meet at a
     corner at one height, or at an inside corner, are cut on its slant; a lower one dies away on the side of a higher one; a
     free end stands lap past the end of its wall. o: { lap: also how far it stands past the inner face, clear(corner):
     nothing stands there, spare(i, first): the room past that end of wall i, on(i, first): how far it runs on past the
     corner, along the end of a chajja } */
  function band(F, p, runs, T, o) {   // o.back: its inner side is seen, though it does not stand in over the wall's own
    const n = p.length, E = p.map((_, i) => G.edge(p, i)), lap = o.lap || 0;
    const line = (i, d) => outOf(E[i], 0, d), square = (i, r, s) => [outOf(E[i], s, -r.t), outOf(E[i], s, r.d)];
    const by = (i, r, j, din, dout) => { const c = [G.lineX(line(i, -r.t), E[i].d, line(j, din), E[j].d), G.lineX(line(i, r.d), E[i].d, line(j, dout), E[j].d)]; return c[0] && c[1] ? c : null; };
    // one end of run k of wall i: [the cut, whether that end needs a face, the last cut where it dies away on a higher wall]
    const cut = (i, k, first) => {
      const list = runs[i], r = list[k], L = E[i].len, sg = first ? -1 : 1, s = first ? r.s0 : r.s1, held = first ? r.h0 : r.h1;
      if (held) return [square(i, r, s), true];
      if (first ? s > 1 : s < L - 1) {
        const q = list[k + sg];
        if (!q || Math.abs((first ? q.s1 : q.s0) - s) > 1 || q.z < r.z - 2) return [square(i, r, s + sg * lap), true];
        if (q.z > r.z + 2) return [square(i, r, s - sg * lap), false, [outOf(E[i], s + sg * 3, lap - r.t), outOf(E[i], s + sg * 3, 0)]];
        return [square(i, r, s), q.d < r.d - 0.5 || q.t < r.t - 0.5];
      }
      const j = (i + n + sg) % n, side = runs[j], q = first ? side[side.length - 1] : side[0], c0 = first ? E[i].a : E[i].b;
      const meets = q && !(first ? q.h1 : q.h0) && (first ? q.s1 > E[j].len - 1 : q.s0 < 1), turn = first ? cross(E[j].d, E[i].d) : cross(E[i].d, E[j].d);   // turn over 0: an outside corner
      if (meets && Math.abs(turn) < 0.03) return [square(i, r, s), q.z < r.z - 2 || q.d < r.d - 0.5];
      if (meets && (Math.abs(q.z - r.z) <= 2 || turn < 0)) {
        const c = by(i, r, j, -q.t, q.d), far = Math.max(r.t, r.d, q.t, q.d) * 4;
        if (c && c.every((v) => Math.hypot(v[0] - c0[0], v[1] - c0[1]) < far) && (turn < 0 || o.clear([c0, outOf(E[i], first ? 0 : L, r.d), c[1], outOf(E[j], first ? E[j].len : 0, q.d)]))) return [c, q.z < r.z - 2];
        return [square(i, r, s), true];
      }
      // the wall round the corner is higher: this band ends on its inner face
      const x = meets && q.z > r.z ? by(i, r, j, lap - q.t + 3, lap - q.t + 3) : null, u = x && G.lineX(line(i, 0), E[i].d, line(j, lap - q.t + 3), E[j].d);
      if (u) return [x.map((v) => [v[0] - E[i].d[0] * sg * lap, v[1] - E[i].d[1] * sg * lap]), false, [x[0], u]];
      return [square(i, r, s + sg * (o.on ? o.on(i, first) : Math.min(lap, o.spare(j, !first)))), true];
    };
    runs.forEach((list, i) => list.forEach((r, k) => {
      const a = cut(i, k, true), b = cut(i, k, false), back = lap > 0 || !!o.back;
      const f = o.fall ? { fall: o.fall, wide: r.t, out: r.d, lift: T, few: o.few } : {};
      length(F, a[0], b[0], r.z - T, r.z, Object.assign({ back, lie: back ? [(lap + 3) / (r.t + r.d), (r.t - 3) / (r.t + r.d)] : null, a: a[1], b: b[1], slant: o.slant && r.d <= 30 ? r.d : 0 }, f));
      if (a[2]) length(F, a[2], a[0], r.z - T, r.z, Object.assign({ back }, f));
      if (b[2]) length(F, b[0], b[2], r.z - T, r.z, Object.assign({ back }, f));
    }));
  }
  /* the edge of a slab round the outline p with its top at z, T thick; dOf(i): how far out on wall i. chs: the chajjas of
     this block: where one stands at this height it is the edge itself. t: how far it goes in under the wall's line (where
     it is one with the roof's own finish) */
  function ledge(F, w, W, p, z, T, dOf, chs, t) {
    const n = p.length, at = chs.filter((c) => c.z0 < z - 2 && c.z1 > z - T + 2), things = near(w, W, z - T, z);
    const runs = p.map((_, i) => room(G.edge(p, i), dOf(i), things.concat(at.map((c) => ({ poly: c.poly, flat: true })))).map(([s0, s1, d]) => ({ s0, s1, z, t: t || 0, d })));
    // where the wall round the corner has a chajja at this height, the edge runs on along the end of it to its front
    const on = (i, first) => {
      const e = G.edge(p, i), j = (i + n + (first ? -1 : 1)) % n, f = G.edge(p, j), q = first ? e.a : e.b, way = (e.d[0] * f.n[0] + e.d[1] * f.n[1]) * (first ? -1 : 1);
      const c = way > 0.985 && at.find((x) => x.wall === j && !x.edge && Math.abs(x.z1 - z) < 3 && G.distToPoly(x.poly, q) < 2);
      return c ? Math.max(...c.poly.map((v) => (v[0] - q[0]) * f.n[0] + (v[1] - q[1]) * f.n[1])) : 0;
    };
    band(F, p, runs, T, { clear: clearOf(things), on, slant: true });
  }
  /* the coping on the parapet, each part of it at its own height; none under a railing without a wall, none where a stair
     room is built out over the parapet */
  /* 7.0.0: C: one layer of the parapet's top { t, out, fall }, dz: how far under the top it begins; a layer under the first is only on the face of the wall, and only as
     deep as the parapet is high */
  function copings(F, w, W, over, ours, C, dz) {
    const p = w.poly, n = p.length;
    if (!w.par || !w.par.edges || w.par.edges.length !== n || !w.inner || w.inner === p) return;
    const kids = W && W.list ? W.list.filter((x) => x.parent === w.id && isRoom(x)) : [], things = near(w, W, w.z1 + 60, w.z1 + w.par.h).filter((x) => !kids.includes(x)), sp = [];
    const runs = p.map((_, i) => {
      const e = G.edge(p, i), t = w.par.edges[i].t;
      let list = [];
      sp.push(room(e, C.out, things, ours ? 1 : 0.01));
      for (const pc of RP.plan.parPieces(w, i)) {
        const z = w.z1 + pc.solid + over - dz, last = list[list.length - 1];
        if (!(pc.solid >= 100) || (dz && pc.solid < dz + C.t + 10)) continue;
        if (last && Math.abs(last.z - z) < 1 && pc.s0 - last.s1 < 1) last.s1 = pc.s1; else list.push({ s0: pc.s0, s1: pc.s1, z, t: dz ? 2 : t, d: C.out });
      }
      for (const x of kids) {
        const q = inStrip(x.poly, e, -t * 0.4, -t * 0.2);
        if (q) list = list.flatMap((r) => (x.z1 < r.z || q.s1 <= r.s0 || q.s0 >= r.s1 ? [r] : [Object.assign({}, r, { s1: q.s0, h1: true }), Object.assign({}, r, { s0: q.s1, h0: true })].filter((y) => y.s1 - y.s0 > 60)));
      }
      // where another building touches, only the part that stands out goes
      return list.flatMap((r) => sp[i].filter((q) => q[1] > r.s0 + 1 && q[0] < r.s1 - 1).map((q) => ({ s0: Math.max(r.s0, q[0]), s1: Math.min(r.s1, q[1]), z: r.z, t: r.t, d: q[2], h0: q[0] <= r.s0 + 1 && r.h0, h1: q[1] >= r.s1 - 1 && r.h1 })));
    });
    const spare = (j, first) => { const l = sp[j], q = first ? l[0] : l[l.length - 1]; return q && (first ? q[0] < 1 : q[1] > G.edge(p, j).len - 1) ? q[2] : 0; };
    band(F, p, runs, C.t, { lap: 0, back: !dz, spare, clear: clearOf(things), fall: C.fall, few: !ours });
  }

  /* ---------- a building ---------- */
  /* called for every building of the site, ours and theirs, after its walls, its roof, its parapet and its chajjas */
  SH.house = function (w, W, add, m, ours, K) {
    G = K.G;
    const p = w.poly, F = pile(), chs = ((W && W.extra) || []).filter((c) => c.of === w.id && c.kind === 'chajja');
    const open = !(w.par && w.par.h > 0), small = w.kind === 'mumty' || (w.kind === 'room' && !!w.parent), D = small ? N.room : N.slab;
    // two buildings that meet have their floors at one height: theirs a few mm lower, so that no two faces lie in one plane
    const low = ours ? 0 : 4 + (K.hash(w.id) % 3) * 3;
    // a floor of the same outline stands on it: a floor between two storeys, not a roof
    const between = !!W && W.list.some((x) => x.parent === w.id && (x.kind === 'floor' || x.kind === 'part') && x.area > 0.96 * w.area);
    const level = chs.find((c) => Math.abs(c.z1 - w.z1) < 3), T = level ? Math.max(60, Math.min(200, level.h)) : between ? N.floor.t : D.t;
    // the finish of a stair room's roof runs on over the edge of its slab when it is plain; any other is framed by the edge (7.0.0: so is a house with a border colour of its own)
    const slabM = ours && small && open ? K.slabFor(w, W) : null, S = slabM && slabM.userData.key === 'slab-cap' && !(RP.looks && RP.looks.of(w, W).edge) ? pile() : F;
    // (7.0.0: a roof that slopes lies over the walls: they have no slab to show)
    const slopes = ((W && W.extra) || []).some((c) => c.of === w.id && c.kind === 'pitch');
    if (!slopes) ledge(S, w, W, p, w.z1 - (open ? 0 : low), T, (i) => (between || (w.pe && w.pe[i]) ? N.floor.out : D.out), chs, S === F ? 0 : 2);
    const floors = small ? 1 : w.b.floors || Math.round(w.h / 3200);
    for (let i = 1; i < floors; i++) ledge(F, w, W, w.body || p, w.z0 + (w.h * i) / floors - low, N.floor.t, () => N.floor.out, chs);
    const top = topOf(w, W), X = top.fixed ? pile() : F; let dz = 0;
    if (!slopes) for (const C of top.layers) { copings(X, w, W, -low / 2, ours, C, dz); dz += C.t; }
    if (S !== F && S.n()) add(K.mesh(S.geo(K.T), slabM));
    if (F.n()) add(K.mesh(F.geo(K.T), ours ? K.wallsOf(W, m, w).band : m.nBand));
    // a coping of clay tiles or of stone has its own colour, whatever the border's is
    if (X !== F && X.n()) add(K.mesh(X.geo(K.T), K.mat('cop-' + top.fixed, () => K.std(top.fixed === 'clay' ? '#AE6B4B' : '#B4998B'))));
  };

  /* a wall by itself (a screen wall on the roof) has the same coping, over all of its top; 1 mm lower than a parapet's of
     the same height, where the two meet */
  SH.wall = function (w, W, add, m, ours, K) {
    G = K.G;
    if (!topOf(w, W).layers.length) return;
    const C = N.coping, z = w.z1 - 1, things = near(w, W, z - C.t, z), p = w.poly;
    const q = G.insetEdges(p, p.map((_, i) => -Math.min(...room(G.edge(p, i), C.out, things, 0.01).map((r) => r[2]))));
    if (q) add(K.mesh(K.extrude(q, z - C.t, z), ours ? K.wallsOf(W, m, w).band : m.nBand));
  };

  /* ---------- the tank ---------- */
  /* a round part turned about the upright line through c: strips of points [radius, height, normal out, normal up], from
     the foot outside to the middle of the top. Between two strips the edge is sharp, along one it is smooth */
  function turned(T, c, strips, sides) {
    const pos = [], nor = [], uv = [], dir = [];
    for (let k = 0; k <= sides; k++) { const a = ((k % sides) / sides) * Math.PI * 2; dir.push([Math.cos(a), Math.sin(a)]); }
    const put = (q, k) => { const [x, y] = dir[k]; pos.push((c[0] + q[0] * x) / 1000, q[1] / 1000, -(c[1] + q[0] * y) / 1000); nor.push(q[2] * x, q[3], -q[2] * y); uv.push(((k / sides) * Math.PI * 2 * q[0]) / 1000, q[1] / 1000); };
    for (const s of strips) for (let i = 0; i + 1 < s.length; i++) for (let k = 0; k < sides; k++) {
      const a = s[i], b = s[i + 1];
      put(a, k); put(a, k + 1); put(b, k + 1);
      if (b[0] > 0.5) { put(a, k); put(b, k + 1); put(b, k); }
    }
    return partOf(T, pos, nor, uv);
  }
  // a side, a level ring looking up, and a rim b wide between the two, which catches the light
  const side = (r, z0, z1) => [[r, z0, 1, 0], [r, z1, 1, 0]], flat = (r0, r1, z) => [[r0, z, 0, 1], [r1, z, 0, 1]], rim = (r, z, b) => [[r, z - b, 1, 0], [r - b, z, 0, 1]];
  /* how far the low base of a tank may stand out: to what is next to the tank, to the edge of its roof */
  function padOut(w, W, R) {
    const P = w.parent && W ? W.by.get(w.parent) : null, pipe = RP.plan.pipeOf(w), gaps = [(R * N.pad.out) / 560];
    if (w.onPar != null) return 0;
    if (P && P.inner) gaps.push(G.inPoly(P.inner, w.c[0], w.c[1]) ? G.distToPoly(P.inner, w.c) - R - 4 : 0);
    if (pipe) gaps.push(pipe.gap - 4);
    for (const x of (W && W.list) || []) {
      if (x.id === w.id || x.parent !== w.parent || !x.poly || !x.c || x.shape === 'zone' || x.shape === 'sheet' || (x.b && x.b.att)) continue;
      const g = x.shape === 'round' ? Math.hypot(x.c[0] - w.c[0], x.c[1] - w.c[1]) - (x.b.d || 0) / 2 : G.distToPoly(x.poly, w.c);
      gaps.push((g - R - 4) / (x.kind === 'tank' ? 2 : 1));
    }
    const g = Math.min(...gaps);
    return g < 12 ? 0 : g;
  }
  SH.tank = function (w, W, add, m, K) {
    G = K.G;
    const T = K.T, c = w.c, ours = w.own !== false, R = (w.b.d || 1000) / 2, H = w.h, z3 = w.z1, cope = ours ? m.band : m.nBand;   // concrete, whatever colour the house's borders have
    if (!(R > 50) || !(H > 100)) return false;
    if (w.kind === 'ohtank') {
      // the colony's overhead tank: plain concrete between a ring at its foot and a flat slab, its roof a little domed
      const foot = Math.min(260, H * 0.08), lid = Math.min(200, H * 0.07), rise = H * 0.06, r = R - Math.min(120, R * 0.05), zt = z3 - rise, dome = [];
      for (let i = 0; i <= 4; i++) { const q = 1 - i / 4, k = (2 * rise * q) / R, l = Math.hypot(1, k); dome.push([R * q, z3 - rise * q * q, k / l, 1 / l]); }
      add(K.mesh(turned(T, c, [side(r, w.z0 + foot, zt - lid), dome], 48), m.pole));
      add(K.mesh(turned(T, c, [side(R, w.z0, w.z0 + foot), flat(R, r, w.z0 + foot), [[r, zt - lid, 0, -1], [R, zt - lid, 0, -1]], side(R, zt - lid, zt)], 48), cope));
      return true;
    }
    // the tank of the references (1,120 across, 1,360 high with its base) in the size the plan gives this one: its ribs
    // are as wide as its card says, its lid as high
    const sides = ours && K.quality() !== 'fast' ? 48 : 32, k = Math.max(0.5, Math.min(1.4, H / 1360)), stood = w.kind === 'stand' || (w.b.lift || 0) > 150, pad = stood ? 0 : N.pad.t * Math.min(1, k);
    const B = R * 0.975, D = B * 0.77, L = B * 0.385, b = 5 * k, h = 17 * k, z0 = w.z0 + pad, z2 = z3 - 50 * k, z1 = z2 - 70 * k, s = [];
    let z = z0;
    // a rib: a band with its two edges on the slant: the upper one catches the light, the lower one is dark
    for (const f of [0.268, 0.54, 0.811]) { const v = z0 + (z1 - z0) * f, e = 15 * k; s.push(side(B, z, v - h - e), [[B, v - h - e, 0.8, -0.6], [R, v - h, 0.95, -0.3]], side(R, v - h, v + h), [[R, v + h, 0.98, 0.2], [B, v + h + e, 0.9, 0.44]]); z = v + h + e; }
    s.push(side(B, z, z1 - b), rim(B, z1, b), flat(B - b, D, z1), side(D, z1, z2 - b), rim(D, z2, b), flat(D - b, L, z2), side(L, z2, z3 - b), rim(L, z3, b), flat(L - b, 0, z3));
    add(K.mesh(turned(T, c, s, sides), m.tankBlack));
    if (pad) { const r = R + padOut(w, W, R); add(K.mesh(turned(T, c, [side(r, Math.min(w.z0, w.base), z0), flat(r, B - 5, z0)], sides), cope)); }
    return true;
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);

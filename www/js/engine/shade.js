/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved.
   Developed by Shravan Chaudhary for ST Green Energy, Agra. Proprietary software:
   not for copying or redistribution without his written permission. */
/* Sun and shade, worked out from the geometry, not from the picture. A point on a panel is in
   shade when the line from it to the sun meets a block, a parapet, a tree crown or another panel.
   Most things stop the sun whole. A tree crown and a lattice tower stop a share of it (`op`).
   The 3D view draws its shadows with the same sun, so what is seen is what is counted. */
(function (root) {
  const RP = root.RP || (root.RP = {});
  const G = RP.geo, SUN = RP.sun;
  const rad = (d) => (d * Math.PI) / 180, deg = (r) => (r * 180) / Math.PI;

  // Agra and Mathura: units per kWp by month and the share of the light that comes straight from
  // the sun (the rest comes from the whole sky and is hardly cut by a neighbour)
  const MONTH_KWH = [118, 128, 160, 166, 166, 146, 121, 116, 126, 140, 126, 114];
  const BEAM_SHARE = [0.55, 0.62, 0.65, 0.65, 0.62, 0.55, 0.4, 0.4, 0.5, 0.62, 0.58, 0.52];
  const YEAR = 2026;
  // 6.16.0: on a clear moment this share of the light on the glass comes straight from the sun (assumed for the hazy
  // sky of Agra: a clear day there has about a quarter from the sky); so a month with BEAM_SHARE of its units from the
  // sun makes BEAM_SHARE / CLEAR of them in clear moments, and the rest under cloud
  const CLEAR = 0.75;
  // 7.0.0: a plan's city brings its own months and share of direct sun with its location (RP.cities: kwh, beam, climate); without them, and for Agra,
  // the numbers above. Where a world is at hand its own settings are asked (W.S: those of the plan's city), so no caller can count a plan by the
  // sun of another place
  const kwhOf = (loc) => (loc && loc.kwh) || MONTH_KWH, beamOf = (loc) => (loc && loc.beam) || BEAM_SHARE;
  const locOf = (W, S) => (W && W.S && W.S.location) || S.location;

  /* the sun's direction in the plan frame, for a front facing `faces` (compass degrees) */
  function vec(az, el, faces) {
    const th = rad(az - faces - 180), ce = Math.cos(rad(el));
    return [ce * Math.sin(th), ce * Math.cos(th), Math.sin(rad(el))];
  }
  const at = (loc, m, d, h, y) => SUN.at(loc, y || YEAR, m, d, h);

  const cache = new Map();
  function times(loc, kind, from, to) {
    const key = [kind, loc.lat, loc.lon, from, to].join(',');
    if (cache.has(key)) return cache.get(key);
    const out = [];
    if (kind === 'dec') for (let h = from; h <= to + 1e-9; h += 1 / 6) out.push({ h, p: at(loc, 12, 21, h) });
    else if (kind === 'decCoarse') for (let h = from; h <= to + 1e-9; h += 0.5) out.push({ h, p: at(loc, 12, 21, h) });
    else if (kind === 'jun') for (let h = from; h <= to + 1e-9; h += 1 / 6) out.push({ h, p: at(loc, 6, 21, h) });
    else if (kind === 'junCoarse') for (let h = from; h <= to + 1e-9; h += 0.5) out.push({ h, p: at(loc, 6, 21, h) });
    // 6.16.0: the 21st of each month every half hour, for the units; every hour ('year') for the map of a roof
    else if (kind === 'yearHalf') {
      for (let m = 1; m <= 12; m++) for (let h = 5.25; h <= 19.5; h += 0.5) { const p = at(loc, m, 21, h); if (p.el > 3) out.push({ m: m - 1, h, p, dni: SUN.dni(p.el) }); }
    } else if (kind === 'year') {
      for (let m = 1; m <= 12; m++) for (let h = 5.5; h <= 19.5; h += 1) { const p = at(loc, m, 21, h); if (p.el > 3) out.push({ m: m - 1, h, p, dni: SUN.dni(p.el) }); }
    }
    for (const t of out) t.s = null;
    cache.set(key, out);
    return out;
  }
  const withVec = (list, faces) => list.map((t) => Object.assign({}, t, { s: vec(t.p.az, t.p.el, faces) }));

  /* ---------- what throws shade ---------- */
  function prism(poly, z0, z1, id) { return { poly, z0, z1, bb: G.bbox(poly), id }; }
  function casters(W, tables, opts) {
    const o = opts || {}, out = [];
    for (const w of W.all || W.list) {
      const up = o.boost ? o.boost(w) || 0 : 0;
      // 6.7: a gate stands on the ground, under every roof. 6.18.2: the conductors of a power line throw no shade that counts
      if (w.shape === 'zone' || w.kind === 'gate' || w.kind === 'powerline') continue;
      if (w.shape === 'hole') {
        if (w.h > 0) { const inn = G.inset(w.poly, -120) || w.poly; out.push(prism(inn, w.z0, w.z1, w.id)); }
        continue;
      }
      if (w.shape === 'tree') {
        // the trunk whole, the crown in slices of its own outline, stopping the share its leaves stop
        const t = RP.plan.treeOf(w.b, w.h);
        if (t.trunk > 0) out.push(prism(G.circle(w.c[0], w.c[1], t.trunkR, 6), w.z0, w.z0 + t.trunk, w.id));
        t.slices.forEach((s, i) => out.push(Object.assign(prism(G.circle(w.c[0], w.c[1], s.r, 12), w.z0 + s.z0, w.z0 + s.z1 + (i === t.slices.length - 1 ? up : 0), w.id), { op: t.op })));
        continue;
      }
      if (w.shape === 'tower') {
        const t = RP.plan.towerOf(w.b, w.h);
        for (const s of t.parts) out.push(Object.assign(prism(G.rect(w.c[0], w.c[1], s.w, s.w, 0), w.z0 + s.z0, w.z0 + s.z1, w.id), s.op < 1 ? { op: s.op } : {}));
        continue;
      }
      // 6.11: the pipe of a tank is a rod (W.rods); a sheet roof by its slope, in strips, stopping the share its sheet stops
      if (w.kind === 'pipe') continue;
      // 7.0.0: a roof that slopes: what lies under its planes, over each convex piece of its outline (roof: the planes)
      if (w.shape === 'pitched') {
        for (const p of w.pitch.pieces) out.push(Object.assign(prism(p, w.z0, w.z1 + up, w.id), { roof: up ? w.pitch.planes.map((F) => Object.assign({}, F, { z: F.z + up })) : w.pitch.planes }));
        continue;
      }
      if (w.shape === 'sheet') {
        const sh = RP.plan.sheetOf(w);
        for (const st of sh.strips) out.push(Object.assign(prism(st.poly, st.z0 - 50, st.z1 + up, w.id), sh.op < 1 ? { op: sh.op } : {}));
        continue;
      }
      const poly = w.round ? G.circle(w.c[0], w.c[1], (w.b.d || 1000) / 2, 16) : w.poly;
      out.push(prism(poly, w.z0, w.z1 + (w.par ? 0 : up), w.id));
      // 6.3: the steel legs a hoarding stands on
      for (const L of RP.plan.legsOf(w)) out.push(prism(L.poly, L.z0, L.z1, w.id));
      if (w.par) {
        const p = w.poly, q = w.inner, n = p.length;
        if (q && q.length === n)
          for (let i = 0; i < n; i++) {
            const pe = w.par.edges ? w.par.edges[i] : w.par;
            if (!(pe.h > 0)) continue;
            if (!pe.rail && !pe.secs && !pe.open) { out.push(prism(G.ccw([p[i], p[(i + 1) % n], q[(i + 1) % n], q[i]]), w.z1, w.z1 + pe.h + up, w.id)); continue; }
            // 6.11: a railing (solid to its base wall, its bars a thin net above) and sections of another height
            const e = G.edge(p, i), t = pe.t, L = e.len;
            for (const pc of RP.plan.parPieces(w, i)) {
              const a = pc.s0 < 1 ? p[i] : [e.a[0] + e.d[0] * pc.s0, e.a[1] + e.d[1] * pc.s0], b = pc.s1 > L - 1 ? p[(i + 1) % n] : [e.a[0] + e.d[0] * pc.s1, e.a[1] + e.d[1] * pc.s1];
              const ai = pc.s0 < 1 ? q[i] : [a[0] - e.n[0] * t, a[1] - e.n[1] * t], bi = pc.s1 > L - 1 ? q[(i + 1) % n] : [b[0] - e.n[0] * t, b[1] - e.n[1] * t];
              const poly = G.ccw([a, b, bi, ai]);
              // 7.0.0: a perforated parapet lets the open share of its wall through
              if (pc.solid > 0) out.push(pc.open ? Object.assign(prism(poly, w.z1, w.z1 + pc.solid + up, w.id), { op: 1 - pc.open }) : prism(poly, w.z1, w.z1 + pc.solid + (pc.rail ? 0 : up), w.id));
              if (pc.rail && pc.h > pc.solid) out.push(Object.assign(prism(poly, w.z1 + pc.solid, w.z1 + pc.h + up, w.id), { op: pe.type === 'pipes' ? 0.12 : 0.22 }));
            }
          }
      }
    }
    for (const g of tables || []) {
      if (o.skipTables && o.skipTables.has(g.id)) continue;
      for (const p of g.panels) {
        if (p.skip) continue;
        const zs = p.corners.map((c) => c[2]);
        out.push({ quad: true, o: p.o, e1: p.e1, e2: p.e2, n: p.n, d: p.n[0] * p.o[0] + p.n[1] * p.o[1] + p.n[2] * p.o[2], l1: p.e1[0] ** 2 + p.e1[1] ** 2 + p.e1[2] ** 2, l2: p.e2[0] ** 2 + p.e2[1] ** 2 + p.e2[2] ** 2, z0: Math.min(...zs), z1: Math.max(...zs), bb: G.bbox(p.foot), id: g.id });
      }
    }
    return out;
  }

  function hits(P, s, c) {
    if (P[2] >= c.z1) return false;
    if (c.quad) {
      const den = c.n[0] * s[0] + c.n[1] * s[1] + c.n[2] * s[2];
      if (Math.abs(den) < 1e-9) return false;
      const t = (c.d - (c.n[0] * P[0] + c.n[1] * P[1] + c.n[2] * P[2])) / den;
      if (t <= 1) return false;
      const x = P[0] + s[0] * t - c.o[0], y = P[1] + s[1] * t - c.o[1], z = P[2] + s[2] * t - c.o[2];
      const a = (x * c.e1[0] + y * c.e1[1] + z * c.e1[2]) / c.l1, b = (x * c.e2[0] + y * c.e2[1] + z * c.e2[2]) / c.l2;
      return a >= 0 && a <= 1 && b >= 0 && b <= 1;
    }
    const t0 = Math.max(1e-3, (c.z0 - P[2]) / s[2]), t1 = (c.z1 - P[2]) / s[2];
    if (t1 <= t0) return false;
    const ax = P[0] + s[0] * t0, ay = P[1] + s[1] * t0, bx = P[0] + s[0] * t1, by = P[1] + s[1] * t1;
    if (Math.max(ax, bx) < c.bb[0] || Math.min(ax, bx) > c.bb[2] || Math.max(ay, by) < c.bb[1] || Math.min(ay, by) > c.bb[3]) return false;
    if (c.roof) return underRoof(P, s, c, t0, t1);
    return G.segHitsPoly([ax, ay], [bx, by], c.poly);
  }
  /* 7.0.0: does the line from P to the sun, between t0 and t1 along it, run through what lies under the planes of a roof (c.roof) over a convex outline: each side of the outline and
     each plane cuts the line, and a piece has to be left */
  function underRoof(P, s, c, t0, t1) {
    let lo = t0, hi = t1;
    const cut = (f0, f1) => {      // the part of the line where f0 + f1 t <= 0
      if (Math.abs(f1) < 1e-12) return f0 <= 0;
      const t = -f0 / f1;
      if (f1 > 0) { if (t < hi) hi = t; } else if (t > lo) lo = t;
      return hi > lo;
    };
    const p = c.poly, n = p.length;
    for (let i = 0; i < n; i++) {
      const a = p[i], b = p[(i + 1) % n], nx = b[1] - a[1], ny = a[0] - b[0];
      if (!cut((P[0] - a[0]) * nx + (P[1] - a[1]) * ny, s[0] * nx + s[1] * ny)) return false;
    }
    for (const F of c.roof) if (!cut(P[2] - F.z - F.k * ((P[0] - F.a[0]) * F.n[0] + (P[1] - F.a[1]) * F.n[1]), s[2] - F.k * (s[0] * F.n[0] + s[1] * F.n[1]))) return false;
    return hi - lo > 1e-6;
  }
  /* how much of the sun is stopped on the way to P: 0 none, 1 all. One tree or tower counts once,
     however many of its parts the line passes through (its densest part first in the list). */
  function shadeAt(P, s, cs) {
    let clear = 1, seen = null;
    for (let i = 0; i < cs.length; i++) {
      const c = cs[i];
      if (c.op < 1 && seen && seen.indexOf(c.id) >= 0) continue;
      if (!hits(P, s, c)) continue;
      if (!(c.op < 1)) return 1;
      clear *= 1 - c.op;
      (seen || (seen = [])).push(c.id);
    }
    return 1 - clear;
  }
  /* in shade, for the 21 December check and for choosing a place: half the sun or more is stopped */
  const blocked = (P, s, cs) => shadeAt(P, s, cs) >= 0.5;
  /* casters that can reach a point at height z at all */
  const above = (cs, z) => cs.filter((c) => c.z1 > z);
  /* 6.16.0: the casters whose shadow at the sun s can fall anywhere on a box of points (bb, from z0 to z1): the rest are
     not asked about each point. skip: a table whose own panels lie in one plane and never shade each other */
  function reaching(cs, bb, z0, z1, s, skip) {
    const out = [];
    for (let i = 0; i < cs.length; i++) {
      const c = cs[i];
      if (c.z1 <= z0 || (skip != null && c.quad && c.id === skip)) continue;
      const t0 = Math.max(0, (c.z0 - z1) / s[2]), t1 = (c.z1 - z0) / s[2];
      if (t1 < t0) continue;
      const x0 = s[0] * t0, x1 = s[0] * t1, y0 = s[1] * t0, y1 = s[1] * t1, b = c.bb;
      if (bb[2] + Math.max(x0, x1) < b[0] || bb[0] + Math.min(x0, x1) > b[2] || bb[3] + Math.max(y0, y1) < b[1] || bb[1] + Math.min(y0, y1) > b[3]) continue;
      out.push(c);
    }
    return out;
  }

  /* ---------- 6.7: thin rods (the lightning arrester) ----------
     A rod of 25 mm is far thinner than the gaps between the six points of a panel, so its shadow is worked out
     as a shadow of its own: a line on the glass, dark near the rod and fading with distance, because the sun is a
     disc half a degree across and not a point. At a distance t from the rod, the rod covers a strip of the sun
     (d / t wide against the sun's 0.0093 radians): all of it up to about 108 rod widths (2.7 m for 25 mm), half
     of it up to about 266 widths (6.6 m). Where half or more of the sun is stopped along the line, the panel the
     line crosses is in shade (the rule of the six points). Its loss: the cells of a panel are joined in series,
     so the panel's current falls to that of its most shaded cell; a line 25 mm wide across a half cell of about
     100 mm takes about a quarter of that panel's direct sun while it is on it, or a string of cells is passed by
     its bypass diode (a third of the panel), whichever costs less. */
  const SUN_R = 0.004653;     // the sun's half width, radians
  const C50 = 0.404;          // a strip across the middle of the sun, this share of its half width wide each side, covers half of it
  /* the share of the sun's disc a strip covers that runs through its middle, c: the strip's half width against
     the sun's half width (as seen from the point) */
  const cover = (c) => (c >= 1 ? 1 : (2 / Math.PI) * (c * Math.sqrt(1 - c * c) + Math.asin(c)));
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  /* The shadow of a rod r ({ a, b, d }) on a plane (a point o on it, its normal n to the lit side), for the sun s:
     { A, B (the shadow of the rod's axis on the plane, as far as it reaches tMax), ta, tb (the distance along the
     sun's ray from A and B up to the rod), hw (the half width of the rod's own shadow on the plane, a vector across
     the line) }, or null */
  function rodOnPlane(o, n, s, r, tMax) {
    const ns = dot(n, s);
    if (ns <= 0.02) return null;
    const pd = dot(n, o), tOf = (X) => (dot(n, X) - pd) / ns;
    let A = r.a, B = r.b, ta = tOf(A), tb = tOf(B);
    const lerp = (P, Q, k) => [P[0] + (Q[0] - P[0]) * k, P[1] + (Q[1] - P[1]) * k, P[2] + (Q[2] - P[2]) * k];
    const lo = 3;
    if (ta <= lo && tb <= lo) return null;
    if (ta < lo || tb < lo) { const C = lerp(A, B, (lo - ta) / (tb - ta)); if (ta < lo) { A = C; ta = lo; } else { B = C; tb = lo; } }
    if (tMax) {
      if (ta >= tMax && tb >= tMax) return null;
      if (ta > tMax || tb > tMax) { const C = lerp(A, B, (tMax - ta) / (tb - ta)); if (ta > tMax) { A = C; ta = tMax; } else { B = C; tb = tMax; } }
    }
    const A2 = [A[0] - s[0] * ta, A[1] - s[1] * ta, A[2] - s[2] * ta], B2 = [B[0] - s[0] * tb, B[1] - s[1] * tb, B[2] - s[2] * tb];
    // across the line: square to the rod and to the sun, then down the sun's ray onto the plane
    const ax = [r.b[0] - r.a[0], r.b[1] - r.a[1], r.b[2] - r.a[2]];
    let e = [ax[1] * s[2] - ax[2] * s[1], ax[2] * s[0] - ax[0] * s[2], ax[0] * s[1] - ax[1] * s[0]];
    const le = Math.hypot(e[0], e[1], e[2]);
    if (le < 1e-9) return null;   // the sun straight along the rod
    e = [(e[0] / le) * (r.d / 2), (e[1] / le) * (r.d / 2), (e[2] / le) * (r.d / 2)];
    const k = dot(e, n) / ns, hw = [e[0] - s[0] * k, e[1] - s[1] * k, e[2] - s[2] * k];
    return { A: A2, B: B2, ta, tb, hw };
  }
  /* The rod's shadow on one panel at the sun s: { loss (the share of the panel's direct sun it takes), cover (of
     the sun, in the middle of the line on the glass), len (mm of the line on the glass) }, or null when the line
     where half the sun or more is stopped does not cross the glass */
  function rodBand(p, s, r) {
    const t50 = r.d / 2 / (C50 * SUN_R);
    const sh = rodOnPlane(p.o, p.n, s, r, t50);
    if (!sh) return null;
    const w1 = Math.hypot(p.e1[0], p.e1[1], p.e1[2]), w2 = Math.hypot(p.e2[0], p.e2[1], p.e2[2]);
    const loc = (X) => { const d = [X[0] - p.o[0], X[1] - p.o[1], X[2] - p.o[2]]; return [dot(d, p.e1) / w1, dot(d, p.e2) / w2]; };
    const a = loc(sh.A), b = loc(sh.B), hw = Math.hypot(sh.hw[0], sh.hw[1], sh.hw[2]);
    // the line clipped to the glass, grown by the half width of the shadow (Liang and Barsky)
    let k0 = 0, k1 = 1;
    const du = b[0] - a[0], dv = b[1] - a[1];
    for (const [pp, q] of [[-du, a[0] + hw], [du, w1 + hw - a[0]], [-dv, a[1] + hw], [dv, w2 + hw - a[1]]]) {
      if (Math.abs(pp) < 1e-9) { if (q < 0) return null; continue; }
      const t = q / pp;
      if (pp < 0) { if (t > k1) return null; if (t > k0) k0 = t; } else { if (t < k0) return null; if (t < k1) k1 = t; }
    }
    const ln = Math.hypot(du, dv), len = ln * (k1 - k0);
    if (len < 30 && ln > 30) return null;   // a corner only grazed
    const tm = sh.ta + (sh.tb - sh.ta) * ((k0 + k1) / 2), f = cover(r.d / 2 / (Math.max(1, tm) * SUN_R));
    // a cell across the line: 6 cells across the width, 24 or 22 half cells down the length (144 or 132 cells)
    const cw = w1 / 6, ch = w2 / (w2 < 2300 ? 24 : 22), cs = ln > 1e-6 ? Math.abs(du) / ln : 1, sn = ln > 1e-6 ? Math.abs(dv) / ln : 0;
    const frac = Math.min(1, (f * 2 * hw) / (cw * sn + ch * cs));
    // which of the three strings of cells (each a third of the width) the line crosses
    const u0 = Math.max(0, Math.min(a[0] + du * k0, a[0] + du * k1) - hw), u1 = Math.min(w1, Math.max(a[0] + du * k0, a[0] + du * k1) + hw);
    let nsub = 0;
    for (let j = 0; j < 3; j++) if (u1 > (w1 * j) / 3 && u0 < (w1 * (j + 1)) / 3) nsub++;
    return { loss: Math.min(frac, Math.max(1, nsub) / 3), cover: f, len };
  }
  /* the rods that can reach a panel: those with a part higher than its lowest corner */
  const rodsOver = (W, z) => (W.rods || []).filter((r) => Math.max(r.a[2], r.b[2]) > z);
  /* the share of a panel's direct sun the rods take at the sun s, and the first rod that shades it */
  function rodsAt(p, s, rods) {
    let keep = 1, id = null;
    for (const r of rods) { const b = rodBand(p, s, r); if (b) { keep *= 1 - b.loss; if (id == null) id = r.id; } }
    return { loss: 1 - keep, id };
  }

  /* points spread over one panel, a hair above the glass */
  const onGlass = (p, a, b) => [p.o[0] + p.e1[0] * a + p.e2[0] * b + p.n[0] * 5, p.o[1] + p.e1[1] * a + p.e2[1] * b + p.n[1] * 5, p.o[2] + p.e1[2] * a + p.e2[2] * b + p.n[2] * 5];
  function samples(p, nu, ns) {
    const out = [];
    for (let i = 0; i < nu; i++) for (let j = 0; j < ns; j++) out.push(onGlass(p, (i + 0.5) / nu, (j + 0.5) / ns));
    return out;
  }
  /* 6.16.0 (docs/archive/look-accuracy-proposal.md, section 4): the points that say whether a panel is in shade: the middle of
     the half cells at its corners, along its edges and in its middle. Before, six points well inside it: the edge of a
     shadow lay on a panel for up to half an hour before one of them saw it */
  const EDGE_A = [1 / 12, 0.5, 11 / 12], EDGE_B = [1 / 48, 0.25, 0.5, 0.75, 47 / 48];
  function edgePoints(p, all) {
    const out = [], long = Math.hypot(p.e2[0], p.e2[1], p.e2[2]) >= Math.hypot(p.e1[0], p.e1[1], p.e1[2]);
    for (const b of [EDGE_B[0], EDGE_B[4], EDGE_B[2], EDGE_B[1], EDGE_B[3]]) for (const a of EDGE_A) out.push(long ? onGlass(p, a, b) : onGlass(p, b, a));
    if (all) out.p = p;      // (every half cell may be asked: halfCells)
    return out;
  }
  /* 7.0.0 (the third improvement round): where a shadow can reach a panel and none of the fifteen is in it, the middles of all its half cells are asked as well: the corner of a shadow smaller than half a metre
     fell between them for a step or two (found from outside the engine by tools/dev/check: one panel, on 41 days of the year, in Bengaluru). A panel is then in shade when any of its half cells is, as its units
     are counted; in 3 of 100 questions the second look is needed. Everywhere but in Agra, 15 km round: "The shade calculation for Agra must not change" (Bharat, 27 Dec 2026): there the fifteen decide, as in build 180 */
  const AGRA = [27.18, 78.01], everyCell = (W, S) => { const l = locOf(W, S); return !(Math.abs(l.lat - AGRA[0]) < 0.14 && Math.abs(l.lon - AGRA[1]) < 0.15); };
  const halfCells = (pts) => pts.rest || (pts.rest = pts.p ? [].concat(...cellGroups(pts.p)) : []);
  const restDark = (pts, s, near) => { for (const P of halfCells(pts)) if (blocked(P, s, near)) return true; return false; };
  const inShade = (pts, s, near) => { for (const P of pts) if (blocked(P, s, near)) return true; return restDark(pts, s, near); };
  /* the same, with the thing that throws it: its id, or null */
  function shader(pts, s, near) {
    for (const P of pts) { const id = blockerAt(P, s, near); if (id != null) return id; }
    for (const P of halfCells(pts)) { const id = blockerAt(P, s, near); if (id != null) return id; }
    return null;
  }
  /* 6.16.0: the half cells of a panel as they are wired. A half-cut panel (every model listed) has 6 columns of cells and
     24 or 22 rows of half cells; its lower and its upper half are two circuits side by side, and each pair of columns is
     one string of cells with a bypass diode over the two halves. Six groups of half cells, then: [the lower half's three
     strings, the upper half's three], each a flat list of points, the cells farthest from the middle first (the edge of a
     shadow meets them first). In landscape the panel's length runs along the table, and its halves lie side by side */
  function cellGroups(p) {
    const w1 = Math.hypot(p.e1[0], p.e1[1], p.e1[2]), w2 = Math.hypot(p.e2[0], p.e2[1], p.e2[2]), long = w2 >= w1, nr = Math.max(w1, w2) < 2330 ? 24 : 22, groups = [];
    for (let half = 0; half < 2; half++) for (let k = 0; k < 3; k++) {
      const list = [];
      for (let r = 0; r < nr / 2; r++) for (let c = 0; c < 2; c++) {
        const x = (2 * k + c + 0.5) / 6, y = (half * (nr / 2) + r + 0.5) / nr;
        list.push({ P: long ? onGlass(p, x, y) : onGlass(p, y, x), d: Math.abs(y - 0.5) + Math.abs(x - 0.5) * 0.5 });
      }
      list.sort((a, b) => b.d - a.d);
      groups.push(list.map((q) => q.P));
    }
    return groups;
  }
  /* the sky over a roof in patches of equal area, for the light that comes from the sky and not from the sun */
  const SKY = [];
  for (let i = 0; i < 24; i++) for (let j = 0; j < 8; j++) {
    const az = ((i + 0.5) / 24) * 2 * Math.PI, sn = (j + 0.5) / 8, cs = Math.sqrt(1 - sn * sn);
    SKY.push([cs * Math.sin(az), cs * Math.cos(az), sn]);
  }
  /* the share of the sky's light on a panel that things round it stop */
  function skyLost(p, cs, bb, z0, z1, gid) {
    let open = 0, lost = 0;
    const pts = [onGlass(p, 0.25, 0.25), onGlass(p, 0.75, 0.25), onGlass(p, 0.25, 0.75), onGlass(p, 0.75, 0.75)];
    for (const d of SKY) {
      const c = p.n[0] * d[0] + p.n[1] * d[1] + p.n[2] * d[2];
      if (c <= 0) continue;
      open += c;
      const near = reaching(cs, bb, z0, z1, d, gid);
      if (!near.length) continue;
      let k = 0;
      for (const P of pts) k += shadeAt(P, d, near);
      lost += (c * k) / pts.length;
    }
    return open > 0 ? lost / open : 0;
  }

  /* Every panel of our tables: shade on the check day (21 December, 9 to 3 by default) and the
     share of the year's units it keeps (its Solar access). opts.boost raises blocks whose height is
     not sure, for the doubt check.
     6.16.0: the year by the half cells and the wiring. The current of a string of cells is that of its darkest cell; the
     three strings of a panel, each its lower and upper half side by side, sit in one line with those of every other
     panel; the inverter holds the current that gives the most (string by string of cells: at full current a shaded one is
     passed by its bypass diode and gives nothing; where most of the panels are in the same shade it takes the lower
     current). The light from the sky that things round the roof stop is counted too. Before, the shaded area alone, by
     six points, of the direct sun only. */
  function panelsShade(W, tables, plan, S, opts) {
    const o = opts || {}, loc = locOf(W, S), faces = W.faces, KWH = kwhOf(loc), BEAM = beamOf(loc);
    // 7.0.0, o.check: for the layout, which looks for a place with no shade on the check day: south of the tropic 21 June as well (the sun then passes north
    // of the zenith, and a building on the north shades what 21 December leaves clear). The count of 21 December (decPanels) is always asked without it
    const dec = withVec(times(loc, 'dec', S.checkFrom, S.checkTo).concat(o.check && RP.cities && RP.cities.south(loc) ? times(loc, 'jun', S.checkFrom, S.checkTo) : []), faces);
    const year = o.decOnly ? [] : withVec(times(loc, 'yearHalf'), faces);
    const all = casters(W, tables, { boost: o.boost }), cells = everyCell(W, S);
    const out = new Map(), every = [];
    let decPanels = 0, decThin = 0;
    for (const g of tables) {
      if (!g.ours) continue;
      const list = [], only = o.only && !o.only.has(g.id);
      for (const p of g.panels) {
        if (p.skip) continue;
        let zLow = Infinity, zTop = -Infinity;
        for (const c of p.corners) { zLow = Math.min(zLow, c[2]); zTop = Math.max(zTop, c[2]); }
        const bb = G.bbox(p.foot), cs = above(all, zLow), rods = rodsOver(W, zLow), decAt = [], thinAt = [];
        const row = { i: p.i, dec: 0, decAt, thinAt, loss: 0, lossM: new Array(12).fill(0), score: 1 };
        list.push(row);
        if (only) continue;
        const pts = edgePoints(p, cells);
        let decHits = 0;
        for (const t of dec) {
          const near = reaching(cs, bb, zLow, zTop, t.s, g.id);
          let k = 0;
          if (near.length) { for (const P of pts) if (blocked(P, t.s, near)) k++; if (!k && restDark(pts, t.s, near)) k = 1; }
          if (k) { decAt.push(t.h); decHits += k; }
          // 6.7: the line of a rod's shadow across the glass, counted apart: a thin line is not the shade of a
          // building or a tree, and it must not make every plan read "in shade" (its loss is in the units)
          else if (rods.length && rodsAt(p, t.s, rods).id != null) thinAt.push(t.h);
        }
        row.dec = decAt.length ? decHits / (dec.length * pts.length) : 0;
        if (decAt.length) decPanels++; else if (thinAt.length) decThin++;
        if (o.decOnly) continue;
        // the year: what each of its three strings of cells can carry at every step, where not everything
        const cap = new Map();
        let groups = null;
        year.forEach((t, q) => {
          if (p.n[0] * t.s[0] + p.n[1] * t.s[1] + p.n[2] * t.s[2] <= 0) return;
          const near = reaching(cs, bb, zLow, zTop, t.s, g.id);
          if (!near.length) return;
          groups = groups || cellGroups(p);
          const low = [1, 1, 1, 1, 1, 1];
          for (let k = 0; k < 6; k++) for (const P of groups[k]) { const c = 1 - shadeAt(P, t.s, near); if (c < low[k]) { low[k] = c; if (c <= 0) break; } }
          const v = [(low[0] + low[3]) / 2, (low[1] + low[4]) / 2, (low[2] + low[5]) / 2];
          if (v[0] < 0.995 || v[1] < 0.995 || v[2] < 0.995) cap.set(q, v.map((x) => 1 - CLEAR + CLEAR * x));
        });
        every.push({ p, row, cap, rods, sky: skyLost(p, cs, bb, zLow, zTop, g.id) });
      }
      out.set(g.id, list);
    }
    // the current the inverter holds at each step, all our panels in one line
    const amps = new Float64Array(year.length).fill(1);
    if (every.length) year.forEach((t, q) => {
      const low = [];
      for (const x of every) { const v = x.cap.get(q); if (v) for (const c of v) if (c < 0.995) low.push(c); }
      if (!low.length) return;
      low.sort((a, b) => b - a);
      const total = every.length * 3;
      let best = total - low.length, at1 = 1;
      low.forEach((c, k) => { const w = c * (total - low.length + k + 1); if (w > best + 1e-9) { best = w; at1 = c; } });
      amps[q] = at1;
    });
    let n = 0, loss = 0;
    /* 7.0.0 (the third improvement round: "7% of the year's units" beside a shadow of ten minutes a day): where in the day the loss falls: before the check hours, in them, after them, and the light of the sky that what
       stands around hides; four shares of a year, the mean of the panels */
    const cut = [0, 0, 0, 0], early = S.checkFrom - 1e-6, late = S.checkTo + 1e-6;
    for (const x of every) {
      const tot = new Float64Array(12), got = new Float64Array(12), part = new Float64Array(36), mine = [0, 0, 0, 0], p = x.p;
      year.forEach((t, q) => {
        const cosI = p.n[0] * t.s[0] + p.n[1] * t.s[1] + p.n[2] * t.s[2];
        if (cosI <= 0) return;
        const w = t.dni * cosI, v = x.cap.get(q), keep = x.rods.length ? 1 - rodsAt(p, t.s, x.rods).loss : 1, I = amps[q];
        let k = 3;
        if (v) { k = 0; for (const c of v) if (c >= I - 1e-9) k++; }
        const g = w * ((I * k) / 3) * keep;
        tot[t.m] += w; got[t.m] += g; if (g < w) part[t.m * 3 + (t.h < early ? 0 : t.h > late ? 2 : 1)] += w - g;
      });
      let el = 0, den = 0;
      // 6.3.2: the share of each month's units the shade takes (the units are counted month by month)
      for (let m = 0; m < 12; m++) {
        const clear = Math.min(1, BEAM[m] / CLEAR), lb = tot[m] > 0 ? 1 - got[m] / tot[m] : 0;
        x.row.lossM[m] = clear * lb + (1 - clear) * x.sky;
        // the sky's part of the clear moments, for a string that is not passed by
        x.row.lossM[m] += clear * (1 - CLEAR) * x.sky * (1 - lb);
        el += KWH[m] * x.row.lossM[m]; den += KWH[m];
        if (tot[m] > 0) for (let b = 0; b < 3; b++) mine[b] += (KWH[m] * clear * part[m * 3 + b]) / tot[m];
        mine[3] += KWH[m] * (x.row.lossM[m] - clear * lb);
      }
      for (let b = 0; b < 4; b++) cut[b] += mine[b] / den;
      x.row.loss = el / den; x.row.score = 1 - x.row.loss; x.row.sky = x.sky;
      n++; loss += x.row.loss;
    }
    return { panels: out, loss: n ? loss / n : 0, score: n ? 1 - loss / n : 1, decPanels, decThin, n, cut: n ? cut.map((v) => v / n) : null };
  }

  /* How much of the year's light a spot of a roof gets, on a grid, at the height of the low and the high edge of
     the panels: for choosing where the panels go, and (6.16.0) for the Sun map on the 3D view. Returns
     { look(x, y, z) -> { sun (0 to 1, the share of the open sky's light), dec (shade on the check day) },
       nx, ny, step, bb, sun: [low, high], dec: [low, high], in (which spots lie on the roof) }.
     6.16.0: the 21st of all twelve months hour by hour (before, six months), the light from the sky with it, and the
     work turned round: the shadow of each thing is laid on the grid for each position of the sun, so only the spots it
     falls on are looked at. A roof takes a tenth of the time it took. */
  async function roofMap(W, tables, surf, opts) {
    const o = opts || {}, S = o.S, loc = locOf(W, S), faces = W.faces, n = o.normal, step = o.step, KWH = kwhOf(loc), BEAM = beamOf(loc);
    const all = casters(W, tables, { skipTables: o.skipTables });
    const bb = G.bbox(surf.inner);
    const nx = Math.max(1, Math.ceil((bb[2] - bb[0]) / step) + 1), ny = Math.max(1, Math.ceil((bb[3] - bb[1]) / step) + 1), N = nx * ny;
    const on = new Uint8Array(N);
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      const x = bb[0] + i * step, y = bb[1] + j * step;
      if (G.inPoly(surf.inner, x, y) || G.distToPoly(surf.inner, [x, y]) <= step) on[j * nx + i] = 1;
    }
    // every ray, with the share of the year's units that comes along it: the sun's hours, then the patches of the sky
    const rays = [], months = KWH.reduce((x, y) => x + y, 0), tot = new Float64Array(12), sunList = withVec(times(loc, 'year'), faces);
    const cosOf = (d) => n[0] * d[0] + n[1] * d[1] + n[2] * d[2];
    for (const t of sunList) { const c = cosOf(t.s); if (c > 0) tot[t.m] += t.dni * c; }
    for (const t of sunList) { const c = cosOf(t.s); if (c > 0) rays.push({ s: t.s, w: ((KWH[t.m] * BEAM[t.m]) / months) * ((t.dni * c) / tot[t.m]) }); }
    let open = 0, sky = 0;
    for (let m = 0; m < 12; m++) sky += (KWH[m] * (1 - BEAM[m])) / months;
    // half of the patches of the sky are enough on a grid
    const patches = SKY.filter((d, i) => (Math.floor(i / 8) + i) % 2 === 0 && cosOf(d) > 0);
    for (const d of patches) open += cosOf(d);
    for (const d of patches) rays.push({ s: d, w: (sky * cosOf(d)) / open });
    // (7.0.0: 21 June too south of the tropic, as in the layout's own check)
    for (const t of withVec(times(loc, 'decCoarse', S.checkFrom, S.checkTo).concat(RP.cities && RP.cities.south(loc) ? times(loc, 'junCoarse', S.checkFrom, S.checkTo) : []), faces)) rays.push({ s: t.s, w: 0, dec: true });
    const lv = [o.zLo, o.zHi], lost = [new Float32Array(N), new Float32Array(N)], dec = [new Uint8Array(N), new Uint8Array(N)];
    const clear = new Float32Array(N).fill(1), seen = new Int32Array(N).fill(-1), touched = new Int32Array(N), mark = new Int32Array(N).fill(-1);
    const ids = new Map();
    for (const c of all) if (!ids.has(c.id)) ids.set(c.id, ids.size);
    let tick = Date.now(), stamp = 0;
    for (let k = 0; k < 2; k++) {
      const z = lv[k], cs = above(all, z);
      if (!cs.length) continue;
      for (const r of rays) {
        const s = r.s;
        let nt = 0;
        stamp++;
        for (const c of cs) {
          const t0 = Math.max(0, (c.z0 - z) / s[2]), t1 = (c.z1 - z) / s[2];
          if (t1 <= t0) continue;
          const i0 = Math.max(0, Math.ceil((c.bb[0] - Math.max(s[0] * t0, s[0] * t1) - bb[0]) / step)), i1 = Math.min(nx - 1, Math.floor((c.bb[2] - Math.min(s[0] * t0, s[0] * t1) - bb[0]) / step));
          if (i0 > i1) continue;
          const j0 = Math.max(0, Math.ceil((c.bb[1] - Math.max(s[1] * t0, s[1] * t1) - bb[1]) / step)), j1 = Math.min(ny - 1, Math.floor((c.bb[3] - Math.min(s[1] * t0, s[1] * t1) - bb[1]) / step));
          const thin = c.op < 1, id = thin ? ids.get(c.id) : 0;
          for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
            const q = j * nx + i;
            if (!on[q]) continue;
            const had = mark[q] === stamp;
            if (had && clear[q] <= 0) continue;
            // one tree or tower counts once, by its densest part (first in the list), as in shadeAt
            if (thin && had && seen[q] === id) continue;
            if (!hits([bb[0] + i * step, bb[1] + j * step, z], s, c)) continue;
            if (!had) { mark[q] = stamp; clear[q] = 1; seen[q] = -1; touched[nt++] = q; }
            if (thin) { clear[q] *= 1 - c.op; seen[q] = id; } else clear[q] = 0;
          }
        }
        for (let q = 0; q < nt; q++) { const g = touched[q]; if (r.dec) { if (clear[g] <= 0.5) dec[k][g] = 1; } else lost[k][g] += r.w * (1 - clear[g]); }
        if (o.pause && Date.now() - tick > 40) { await o.pause(); tick = Date.now(); if (o.cancelled && o.cancelled()) return null; }
      }
    }
    const sun = lost.map((a) => a.map((v) => 1 - v));
    const dz = Math.max(1, o.zHi - o.zLo);
    // the share of the year's light at a point, between the two heights and the spots round it; and the check day there
    const sunAt1 = (x, y, z) => {
      const fi = Math.max(0, Math.min(nx - 1, (x - bb[0]) / step)), fj = Math.max(0, Math.min(ny - 1, (y - bb[1]) / step));
      const i = Math.min(nx - 1, Math.floor(fi)), j = Math.min(ny - 1, Math.floor(fj)), i2 = Math.min(nx - 1, i + 1), j2 = Math.min(ny - 1, j + 1), u = fi - i, v = fj - j;
      const f = Math.max(0, Math.min(1, (z - o.zLo) / dz)), a = j * nx + i, b = j * nx + i2, c = j2 * nx + i, d = j2 * nx + i2;
      const wa = (1 - u) * (1 - v), wb = u * (1 - v), wc = (1 - u) * v, wd = u * v, m = sun[0], h = sun[1];
      return (m[a] * wa + m[b] * wb + m[c] * wc + m[d] * wd) * (1 - f) + (h[a] * wa + h[b] * wb + h[c] * wc + h[d] * wd) * f;
    };
    const decAt1 = (x, y, z) => {
      const i = Math.max(0, Math.min(nx - 1, Math.round((x - bb[0]) / step))), j = Math.max(0, Math.min(ny - 1, Math.round((y - bb[1]) / step)));
      return dec[(z - o.zLo) / dz < 0.5 ? 0 : 1][j * nx + i];
    };
    const look = (x, y, z) => ({ sun: sunAt1(x, y, z), dec: decAt1(x, y, z) });
    return { look, sunAt: sunAt1, decAt: decAt1, nx, ny, step, bb, sun, dec, in: on };
  }

  /* How a panel's facing and tilt change a year's units against the usual 15 degrees to the south;
     directionMonths: the same, month by month (6.3.2) */
  const factorCache = {}, monthsCache = {};
  function directionFactor(tiltDeg, facing, loc) {
    directionMonths(tiltDeg, facing, loc);
    return factorCache[[Math.round(tiltDeg * 10), Math.round(facing), loc.lat, loc.lon, loc.climate || ''].join(',')];
  }
  function directionMonths(tiltDeg, facing, loc) {
    const key = [Math.round(tiltDeg * 10), Math.round(facing), loc.lat, loc.lon, loc.climate || ''].join(','), KWH = kwhOf(loc), BEAM = beamOf(loc);
    if (monthsCache[key]) return monthsCache[key];
    const tl = times(loc, 'year');
    const poa = (tilt, az) => {
      const n = [Math.sin(rad(tilt)) * Math.sin(rad(az)), Math.sin(rad(tilt)) * Math.cos(rad(az)), Math.cos(rad(tilt))];
      const beam = new Float64Array(12), horiz = new Float64Array(12);
      for (const t of tl) {
        const p = t.p, ce = Math.cos(rad(p.el));
        const s = [ce * Math.sin(rad(p.az)), ce * Math.cos(rad(p.az)), Math.sin(rad(p.el))];
        beam[t.m] += t.dni * Math.max(0, n[0] * s[0] + n[1] * s[1] + n[2] * s[2]);
        horiz[t.m] += t.dni * s[2];
      }
      return (m) => BEAM[m] * (beam[m] / horiz[m]) + (1 - BEAM[m]) * (1 + Math.cos(rad(tilt))) / 2;
    };
    const cur = poa(tiltDeg, facing), ref = poa(15, 180);
    let num = 0, den = 0;
    const months = [];
    for (let m = 0; m < 12; m++) { const r = cur(m) / ref(m); months.push(r); num += KWH[m] * r; den += KWH[m]; }
    factorCache[key] = num / den;
    return (monthsCache[key] = months);
  }

  /* the sun at the plan's day and time, and the hours of daylight that day */
  function dayOf(key) {
    if (key === 'today') { const d = new Date(); return { y: d.getFullYear(), m: d.getMonth() + 1, d: d.getDate(), key }; }
    const [m, d] = String(key || '12-21').split('-').map(Number);
    return { m: m || 12, d: d || 21, key };
  }
  function sunAt(loc, faces, dayKey, hours) {
    const D = dayOf(dayKey), p = at(loc, D.m, D.d, hours, D.y);
    return { az: p.az, el: p.el, half: p.half, s: vec(p.az, p.el, faces) };
  }
  function daylight(loc, dayKey) {
    const D = dayOf(dayKey);
    let rise = 6, set = 18, prev = null;
    for (let h = 4; h <= 21; h += 1 / 12) {
      const e = at(loc, D.m, D.d, h, D.y).el;
      if (prev != null && prev <= 0 && e > 0) rise = h;
      if (prev != null && prev > 0 && e <= 0) set = h;
      prev = e;
    }
    // 6.21.0: rise and set are the ends of the time slider, in steps of 5 minutes; sunrise and sunset the moments themselves
    const q = SUN.day(loc, D.y || YEAR, D.m, D.d);
    return { rise, set, sunrise: q.rise, sunset: q.set };
  }
  /* ---------- 6.6: the annual shade analysis ---------- */
  /* Bharat, 8 Dec: "on which days it's getting the shade coz i saw they were getting shade in december but
     not in march and may". Every day of the year, every 10 minutes from 7 am to 5 pm, every panel of ours
     at its six points: a panel is in shade when half the sun or more is stopped at one of its points (the
     rule of 21 December), and the thing that stops it is named. */
  const MDAYS = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  const Y_H0 = 7, Y_STEPS = 60, Y_COLS = 21;   // 7 am to 5 pm in steps of 10 minutes; the chart in half hours
  /* the sun at every step of every day, where it is 3 degrees up or more: [{ doy, m, h, i, el, az }] */
  function yearSuns(loc) {
    const key = ['yearSuns', loc.lat, loc.lon].join(',');
    if (cache.has(key)) return cache.get(key);
    const out = [];
    let doy = 0;
    for (let m = 1; m <= 12; m++) for (let d = 1; d <= MDAYS[m - 1]; d++, doy++) {
      for (let i = 0; i <= Y_STEPS; i++) {
        const h = Y_H0 + i / 6, p = at(loc, m, d, h);
        if (p.el > 3) out.push({ doy, m: m - 1, h, i, el: p.el, az: p.az });
      }
    }
    cache.set(key, out);
    return out;
  }
  /* what stops half the sun or more at P: the thing that stops it whole, else the thickest of the things
     that each stop a share (a crown, a lattice); null when less than half is stopped */
  function blockerAt(P, s, cs) {
    let clear = 1, seen = null, best = null, bestOp = 0;
    for (let i = 0; i < cs.length; i++) {
      const c = cs[i];
      if (c.op < 1 && seen && seen.indexOf(c.id) >= 0) continue;
      if (!hits(P, s, c)) continue;
      if (!(c.op < 1)) return c.id;
      clear *= 1 - c.op;
      (seen || (seen = [])).push(c.id);
      if (c.op > bestOp) { bestOp = c.op; best = c.id; }
    }
    return 1 - clear >= 0.5 ? best : null;
  }
  /* 7.0.0 (the third improvement round): the minutes of so many steps: 10 each from its moment, but none after the last step of the check hours itself (end): "2:50 pm to 3 pm" and "20 min" stood in one row */
  const lasts = (steps, end) => steps * 10 - (end && steps > 1 ? 10 : 0);
  /* runs of days, a gap of 6 days or less closed, December into January joined: [{ a, b }] (day of the
     year, 0 is 1 January) */
  function runsOf(days, gap) {
    const runs = [];
    let cur = null;
    for (const d of days) { if (cur && d === cur.b + 1) cur.b = d; else { cur = { a: d, b: d }; runs.push(cur); } }
    const out = [];
    for (const r of runs) { const l = out[out.length - 1]; if (l && r.a - l.b <= (gap || 6) + 1) l.b = r.b; else out.push({ a: r.a, b: r.b }); }
    if (out.length > 1 && out[0].a <= 6 && out[out.length - 1].b >= 358) { const l = out.pop(); out[0] = { a: l.a, b: out[0].b, wrap: true }; }
    return out;
  }
  /* The year for our panels: { n (panels), days (with shade in the check hours), periods, minutes (the most
     in a day), panels (the most on a day), objects: [{ id, days, periods, from, to (hours), panels,
     minutes, worst: { doy, h } }], chart: 12 rows of 21 half hours from 7 am (share of the panels in shade,
     -1 where the sun is under 10 degrees on most days of the month) }. The check hours (App settings, 9 to 3)
     decide the days, the periods and the objects; the chart shows 7 am to 5 pm.
     o.pause: an async breath now and then (the phone stays usable); o.cancelled: stop, giving null.
     o.boost and o.only: the doubt check, heights not sure made taller and only those things counted. */
  async function yearShade(W, tables, S, opts) {
    const o = opts || {}, from = S.checkFrom, to = S.checkTo;
    const all = casters(W, tables, { boost: o.boost }), only = o.only ? new Set(o.only) : null, cells = everyCell(W, S);
    const panels = [];
    for (const g of tables) {
      if (!g.ours) continue;
      for (const p of g.panels) {
        if (p.skip) continue;
        const zLow = p.corners.reduce((a, c) => Math.min(a, c[2]), Infinity);
        let cs = above(all, zLow), rods = rodsOver(W, zLow);
        if (only) { cs = cs.filter((c) => only.has(c.id)); rods = rods.filter((r) => only.has(r.id)); }
        const zs = p.corners.map((c) => c[2]);
        panels.push({ key: g.id + ':' + p.i, gid: g.id, bb: G.bbox(p.foot), z0: Math.min(...zs), z1: Math.max(...zs), p, n: p.n, pts: edgePoints(p, cells), cs, rods });
      }
    }
    const N = panels.length;
    if (!N) return null;
    const suns = yearSuns(locOf(W, S));
    // (the strength of the sun by its height, kept with each sun)
    const beam = (t) => (t.dni != null ? t.dni : (t.dni = SUN.dni(t.el)));
    const sum = [], lit = [];
    for (let m = 0; m < 12; m++) { sum.push(new Float64Array(Y_COLS)); lit.push(new Uint16Array(Y_COLS)); }
    const dayMin = new Uint16Array(365), dayEnd = new Uint8Array(365), dayPan = new Uint16Array(365), obj = new Map(), day2 = new Map();
    let tick = Date.now(), day = -1, daySet = null;
    for (let q = 0; q < suns.length; q++) {
      const t = suns[q];
      if (t.doy !== day) { if (daySet) dayPan[day] = daySet.size; day = t.doy; daySet = new Set(); }
      const s = vec(t.az, t.el, W.faces), check = t.h >= from - 1e-9 && t.h <= to + 1e-9;
      let k = 0, step = null;
      for (const pn of panels) {
        if (pn.n[0] * s[0] + pn.n[1] * s[1] + pn.n[2] * s[2] <= 0.02) continue;   // the sun behind the glass
        let id = null, thin = false;
        const near = reaching(pn.cs, pn.bb, pn.z0, pn.z1, s, pn.gid);
        if (near.length) id = shader(pn.pts, s, near);
        // 6.7: the thin line of a rod: an object of its own, kept out of the days, the periods and the chart
        if (id == null && pn.rods.length) { id = rodsAt(pn.p, s, pn.rods).id; thin = id != null; }
        if (id == null) continue;
        if (!thin) k++;
        if (!thin && !only) {
          let e = day2.get(id); if (!e) day2.set(id, (e = { w: 0, days: new Set(), at: new Uint16Array(Y_STEPS + 1), q: -1, on: new Uint8Array(365 * (Y_STEPS + 1)) }));
          e.w += beam(t) * (pn.n[0] * s[0] + pn.n[1] * s[1] + pn.n[2] * s[2]); e.days.add(t.doy); if (e.q !== q) { e.q = q; e.at[t.i]++; e.on[t.doy * (Y_STEPS + 1) + t.i] = 1; }
        }
        if (!check) continue;
        if (!thin) daySet.add(pn.key);
        let e = obj.get(id);
        if (!e) obj.set(id, (e = { days: new Map(), most: 0, worst: null }));
        let d = e.days.get(t.doy);
        if (!d) e.days.set(t.doy, (d = { first: t.h, last: t.h, steps: 0, at: -1, panels: new Set() }));
        d.last = t.h; d.panels.add(pn.key);
        if (d.at !== q) { d.steps++; d.at = q; d.end = t.h >= to - 1e-9; }
        (step || (step = new Map())).set(id, (step.get(id) || 0) + 1);
      }
      if (check && k) { dayMin[t.doy] += 10; if (t.h >= to - 1e-9) dayEnd[t.doy] = 1; }
      if (step) for (const [id, c] of step) { const e = obj.get(id); if (c > e.most) { e.most = c; e.worst = { doy: t.doy, h: t.h }; } }
      if (t.i % 3 === 0 && t.el >= 10) { sum[t.m][t.i / 3] += k / N; lit[t.m][t.i / 3]++; }
      if (o.pause && (q & 63) === 0 && Date.now() - tick > 30) { await o.pause(); tick = Date.now(); if (o.cancelled && o.cancelled()) return null; }
    }
    if (daySet) dayPan[day] = daySet.size;
    const shadeDays = [];
    for (let d = 0; d < 365; d++) if (dayMin[d]) shadeDays.push(d);
    // a step stands for the 10 minutes from it; nothing counts past the end of the check hours
    const most = Math.round((to - from) * 60), lasts = RP.shade.lasts;
    const rodIds = new Set((W.rods || []).map((r) => r.id));
    const objects = [...obj.entries()].map(([id, e]) => {
      const ds = [...e.days.keys()].sort((a, b) => a - b), list = ds.map((d) => e.days.get(d));
      return {
        id, thin: rodIds.has(id), days: ds.length, periods: ds.length >= 365 ? [{ a: 0, b: 364, all: true }] : runsOf(ds),
        from: Math.min(...list.map((x) => x.first)), to: Math.min(to, Math.max(...list.map((x) => x.last)) + 1 / 6),
        panels: Math.max(...list.map((x) => x.panels.size)), minutes: Math.min(most, Math.max(...list.map((x) => lasts(x.steps, x.end)))), worst: e.worst ? Object.assign({ n: e.most }, e.worst) : null,
      };
    // 7.0.0: by what each takes (panels x minutes x days): by its days a tank that takes a little all year stood before the neighbour that takes ten times as much in summer
    }).sort((a, b) => a.thin - b.thin || b.days * b.panels * b.minutes - a.days * a.panels * a.minutes || b.days - a.days);
    /* 7.0.0 (the third improvement round: "Left neighbour: 2:50 pm to 3 pm" beside "7% of the year's units", and at 3:45 pm the page itself showed two panels in his shade): what throws shade over the whole day, 7 am to
       5 pm, by what it takes of the direct sun: [{ id, w (its share of it, 0 to 1), days, periods, bands: [[from, to], ...] in hours }]. A band: the steps of the day with its shade on five days of the year or more,
       a gap of half an hour closed; the two that hold the most.
       spans (the fourth improvement round: "Upper floor: before 9:40 am, all year", and at 9:25 am on 21 June the page itself had no panel in shade: the latest hour of any day stood beside every day with any shade): each
       band in its two parts, each with the days it is true of: what reaches into the check hours (the same days and hours as the analysis of the document gives), and what stays outside them */
    const span = (e, a, b) => {
      const am = a <= 3, pm = b >= Y_STEPS, L = [], N1 = Y_STEPS + 1, h1 = (i) => Y_H0 + i / 6, all1 = (x, gap) => (x.length >= 365 ? [{ a: 0, b: 364, all: true }] : runsOf(x, gap));
      for (let d = 0; d < 365; d++) { let f = -1, l = -1; for (let i = a; i <= b; i++) if (e.on[d * N1 + i]) { if (f < 0) f = i; l = i; } if (f >= 0) L.push({ d, f: h1(f), l: h1(l + 1) }); }
      const part = (x, gap) => (x.length ? { k: am && pm ? 'day' : am ? 'am' : pm ? 'pm' : 'mid', from: Math.min(...x.map((q) => q.f)), to: Math.max(...x.map((q) => q.l)), days: x.length, periods: all1(x.map((q) => q.d), gap) } : null);
      if (am === pm) return [part(L, 25)].filter(Boolean);
      const inn = L.filter((q) => (am ? q.l > from + 1e-6 : q.f <= to + 1e-6));
      return [part(inn), part(L.filter((q) => !inn.includes(q)), 25)].filter(Boolean);
    };
    const all2 = [...day2.values()].reduce((a, e) => a + e.w, 0), whole = [...day2.entries()].map(([id, e]) => {
      const bands = [], ds = [...e.days].sort((a, b) => a - b), least = Math.min(5, ds.length);
      for (let i = 0; i <= Y_STEPS; i++) if (e.at[i] >= least) { const b = bands[bands.length - 1]; if (b && i - b[1] <= 3) { b[1] = i; b[2] += e.at[i]; } else bands.push([i, i, e.at[i]]); }
      return { id, w: all2 > 0 ? e.w / all2 : 0, days: ds.length, periods: ds.length >= 365 ? [{ a: 0, b: 364, all: true }] : runsOf(ds, 25), spans: bands.slice().sort((a, b) => b[2] - a[2]).slice(0, 2).sort((a, b) => a[0] - b[0]).flatMap(([a, b]) => span(e, a, b)), bands: bands.sort((a, b) => b[2] - a[2]).slice(0, 2).sort((a, b) => a[0] - b[0]).map(([a, b]) => [Y_H0 + a / 6, Math.min(Y_H0 + Y_STEPS / 6, Y_H0 + (b + 1) / 6)]) };
    }).sort((a, b) => b.w - a.w);
    const chart = sum.map((row, m) => Array.from(row, (v, c) => (lit[m][c] < MDAYS[m] / 2 ? -1 : Math.round((v / lit[m][c]) * 1000) / 1000)));
    return {
      n: N, from, to, days: shadeDays.length, periods: shadeDays.length >= 365 ? [{ a: 0, b: 364, all: true }] : runsOf(shadeDays),
      minutes: Math.min(most, Math.max(0, ...Array.from(dayMin, (v, d) => lasts(v / 10, dayEnd[d])))), panels: Math.max(0, ...dayPan), dayPanels: Array.from(dayPan), objects, whole, chart, h0: Y_H0, cols: Y_COLS,
    };
  }

  /* ---------- 7.0.0: the whole year in the main result ----------
     Bharat, 27 Dec 2026: "in 11 of these cities the noon sun moves to the north side for some weeks in summer ... Our main check uses 21 December only, so it can
     miss shade from a taller building on the north. Make the main result cover the whole year for the plan's city."
     Every day of the year in the check hours, every 10 minutes, by the points and the rule of the annual analysis (yearShade): the same days, the same panels, 20 times as
     fast, because each table is asked first whether anything on the site can reach it at that sun at all; at most suns nothing can.
     { n (panels), days (with a panel in shade), periods, panels (the most on any one day), worst (that day: 0 is 1 January; of several the one with the longest shade, then
     the one nearest to 21 December), minutes (with a panel in shade on that day), steps (with a panel in shade, in the year), by: Map of a panel, 'table:place', to its days }.
     null without a panel of ours. o.boost, o.only: as in panelsShade (the doubt check, the pending measurements) */
  const yearVecs = new Map();
  function checkSuns(loc, from, to, faces) {
    const key = [loc.lat, loc.lon, from, to, faces].join(',');
    if (yearVecs.has(key)) return yearVecs.get(key);
    const all = yearSuns(loc).filter((t) => t.h >= from - 1e-9 && t.h <= to + 1e-9), doy = new Uint16Array(all.length), v = new Float64Array(all.length * 3), last = new Uint8Array(all.length);
    all.forEach((t, i) => { const s = vec(t.az, t.el, faces); doy[i] = t.doy; last[i] = t.h >= to - 1e-9 ? 1 : 0; v[3 * i] = s[0]; v[3 * i + 1] = s[1]; v[3 * i + 2] = s[2]; });
    const out = { n: all.length, doy, v, last };
    if (yearVecs.size > 6) yearVecs.clear();   // (a facing that is being turned)
    yearVecs.set(key, out);
    return out;
  }
  function yearTables(W, tables, all, only, S) {
    const out = [], cells = everyCell(W, S);
    for (const g of tables) {
      if (!g.ours || (only && !only.has(g.id))) continue;
      const ps = [];
      for (const p of g.panels) {
        if (p.skip) continue;
        const zs = p.corners.map((c) => c[2]);
        ps.push({ key: g.id + ':' + p.i, bb: G.bbox(p.foot), z0: Math.min(...zs), z1: Math.max(...zs), pts: edgePoints(p, cells), n: p.n });
      }
      if (!ps.length) continue;
      const z0 = Math.min(...ps.map((x) => x.z0));
      out.push({ id: g.id, ps, z0, z1: Math.max(...ps.map((x) => x.z1)), cs: above(all, z0),
        bb: [Math.min(...ps.map((x) => x.bb[0])), Math.min(...ps.map((x) => x.bb[1])), Math.max(...ps.map((x) => x.bb[2])), Math.max(...ps.map((x) => x.bb[3]))] });
    }
    return out;
  }
  /* one count, in as many goes as its caller likes: to(q) goes on to the q-th sun of the year, end() gives the answer; o.list: with `suns`, those with a panel in shade.
     o.at (a list of such suns): only these are looked at */
  function yearRun(W, tables, S, o) {
    const T = yearTables(W, tables, casters(W, tables, { boost: o.boost }), o.only, S), N = T.reduce((a, g) => a + g.ps.length, 0);
    if (!N) return null;
    const suns = checkSuns(locOf(W, S), S.checkFrom, S.checkTo, W.faces), days = new Map(), by = new Map(), s = [0, 0, 0];
    const only = o.at || null, lit = [];
    let at = 0;
    const to = (stop) => {
      for (let i = at; i < stop; i++) {
        const q = only ? only[i] : i;
        s[0] = suns.v[3 * q]; s[1] = suns.v[3 * q + 1]; s[2] = suns.v[3 * q + 2];
        let d = null;
        for (const g of T) {
          const near0 = reaching(g.cs, g.bb, g.z0, g.z1, s, g.id);
          if (!near0.length) continue;
          for (const p of g.ps) {
            if (p.n[0] * s[0] + p.n[1] * s[1] + p.n[2] * s[2] <= 0.02) continue;   // the sun behind the glass
            const near = reaching(near0, p.bb, p.z0, p.z1, s, g.id);
            if (!near.length || !inShade(p.pts, s, near)) continue;
            if (!d) { d = days.get(suns.doy[q]); if (!d) days.set(suns.doy[q], (d = { on: new Set(), k: 0, steps: 0, at: -1 })); }
            d.on.add(p.key); d.k++; if (d.at !== q) { d.at = q; d.steps++; d.end = suns.last[q]; if (o.list) lit.push(q); }
          }
        }
      }
      at = stop;
    };
    const end = () => {
      const list = [...days.keys()].sort((a, b) => a - b), far = (x) => { const k = Math.abs(x - 354); return Math.min(k, 365 - k); };
      let worst = null, steps = 0;
      for (const x of list) {
        const d = days.get(x), w = worst == null ? null : days.get(worst);
        steps += d.steps;
        for (const k of d.on) by.set(k, (by.get(k) || 0) + 1);
        if (!w || d.on.size > w.on.size || (d.on.size === w.on.size && (d.k > w.k || (d.k === w.k && far(x) < far(worst))))) worst = x;
      }
      // the panels in shade on that day, by their table (the main line's number, shared out)
      const on = new Map();
      if (worst != null) for (const k of days.get(worst).on) { const id = k.slice(0, k.lastIndexOf(':')); on.set(id, (on.get(id) || 0) + 1); }
      /* 7.0.0 (the second improvement round: "5 panels shaded, all year", where it was five from the end of August to mid April and one for the rest): the days with more than half of the most, and the
         others with the most of theirs: [{ n, days, periods, rest (all the other days of the year) }] */
      const most = worst == null ? 0 : days.get(worst).on.size, hi = list.filter((x) => days.get(x).on.size > most / 2), lo = list.filter((x) => days.get(x).on.size <= most / 2), runs = (l) => (l.length >= 365 ? [{ a: 0, b: 364, all: true }] : runsOf(l));
      const parts = !most ? [] : [{ n: most, days: hi.length, periods: runs(hi) }].concat(lo.length ? [{ n: Math.max(...lo.map((x) => days.get(x).on.size)), days: lo.length, periods: runs(lo), rest: list.length >= 365 }] : []);
      return { n: N, on, parts, days: list.length, periods: list.length >= 365 ? [{ a: 0, b: 364, all: true }] : runsOf(list), panels: worst == null ? 0 : days.get(worst).on.size, worst,
        minutes: worst == null ? 0 : Math.min(Math.round((S.checkTo - S.checkFrom) * 60), RP.shade.lasts(days.get(worst).steps, days.get(worst).end)), steps, by, suns: lit };
    };
    return { n: only ? only.length : suns.n, to, end };
  }
  /* whether the shadow of the things `ids` (what stands on the site, by its id) touches a panel of ours at any sun of the year in the check hours: true at the first.
     o.out: Map of an id to the mm it may stand off its place or be larger than typed: the shadow of everything within that is asked. o.cut: Map of an id to a wall ({ a, n })
     it never stands behind */
  function touches(W, tables, S, ids, o) {
    const all = casters(W, tables, {}).filter((c) => !c.quad && ids.has(c.id)), out = (o && o.out) || new Map(), cut = (o && o.cut) || new Map();
    for (const c of all) {
      const e = out.get(c.id);
      if (!e) continue;
      let q = G.inset(G.ccw(c.poly.map((v) => v.slice())), -e) || [[c.bb[0] - e, c.bb[1] - e], [c.bb[2] + e, c.bb[1] - e], [c.bb[2] + e, c.bb[3] + e], [c.bb[0] - e, c.bb[3] + e]];
      const k = cut.get(c.id); if (k) q = G.clipHalf(q, k.a, [-k.n[0], -k.n[1]], 0);
      if (q.length >= 3) { c.poly = q; c.bb = G.bbox(q); }
      // (a sloping roof that may stand e to any side is as high there as e further up its slope)
      if (c.roof) { c.roof = c.roof.map((F) => Object.assign({}, F, { z: F.z + F.k * e })); }
    }
    if (!all.length) return false;
    const T = yearTables(W, tables, all, null, S).filter((g) => g.cs.length);
    if (!T.length) return false;
    const suns = checkSuns(locOf(W, S), S.checkFrom, S.checkTo, W.faces), s = [0, 0, 0];
    // the days round 21 December and 21 June first: where there is a shadow it is found there soonest
    const order = touchOrder(suns);
    for (let k = 0; k < order.length; k++) {
      const q = order[k];
      s[0] = suns.v[3 * q]; s[1] = suns.v[3 * q + 1]; s[2] = suns.v[3 * q + 2];
      for (const g of T) {
        const near0 = reaching(g.cs, g.bb, g.z0, g.z1, s, g.id);
        if (near0.length) for (const p of g.ps) {
          if (p.n[0] * s[0] + p.n[1] * s[1] + p.n[2] * s[2] <= 0.02) continue;
          const near = reaching(near0, p.bb, p.z0, p.z1, s, g.id);
          if (near.length && inShade(p.pts, s, near)) return true;
        }
      }
    }
    return false;
  }
  function touchOrder(suns) {
    if (suns.order) return suns.order;
    const key = (q) => { const d = suns.doy[q], a = Math.abs(d - 354), b = Math.abs(d - 171); return Math.min(a, 365 - a, b); }, out = Array.from({ length: suns.n }, (_, i) => i);
    const ks = out.map(key);
    return (suns.order = out.sort((a, b) => ks[a] - ks[b] || a - b));
  }
  function yearCheck(W, tables, S, opts) { const r = yearRun(W, tables, S, opts || {}); if (!r) return null; r.to(r.n); return r.end(); }
  /* the same between the frames of a phone: o.pause an async breath every 12 ms, o.cancelled: stop, giving undefined */
  async function yearCheckLater(W, tables, S, opts) {
    const o = opts || {}, r = yearRun(W, tables, S, o);
    if (!r) return null;
    let tick = Date.now();
    for (let q = 0; q < r.n; q += 96) {
      r.to(Math.min(r.n, q + 96));
      if (o.pause && Date.now() - tick > 12) { await o.pause(); if (o.cancelled && o.cancelled()) return undefined; tick = Date.now(); }
    }
    return r.end();
  }

  /* 6.16.0 (the fifth paper, 3.10): one day of our panels, every 10 minutes from `from` to `to` (hours), by the same points
     and the same rule as the year: { n (panels), steps: [{ h, k (panels in shade), by: [{ id, k }] }], panels (that get
     shade at any time), free: [from, to] | null (the longest time with no panel in shade), thin (panels a rod's thin line
     crosses while nothing else shades them) } */
  function dayShade(W, tables, S, dayKey, from, to, step) {
    const all = casters(W, tables, {}), list = [], hit = new Set(), thin = new Set(), steps = [], ds = step || 1 / 6, cells = everyCell(W, S);
    let thinId = null;
    for (const g of tables) if (g.ours) for (const p of g.panels) {
      if (p.skip) continue;
      const zs = p.corners.map((c) => c[2]), z0 = Math.min(...zs);
      list.push({ key: g.id + ':' + p.i, gid: g.id, p, z0, z1: Math.max(...zs), bb: G.bbox(p.foot), pts: edgePoints(p, cells), cs: above(all, z0), rods: rodsOver(W, z0) });
    }
    for (let h = from; h <= to + 1e-9; h += ds) {
      const u = sunAt(locOf(W, S), W.faces, dayKey, h), by = new Map();
      let k = 0;
      if (u.el > 1) for (const x of list) {
        if (x.p.n[0] * u.s[0] + x.p.n[1] * u.s[1] + x.p.n[2] * u.s[2] <= 0.02) continue;
        const near = reaching(x.cs, x.bb, x.z0, x.z1, u.s, x.gid);
        let id = null;
        if (near.length) id = shader(x.pts, u.s, near);
        if (id != null) { k++; hit.add(x.key); by.set(id, (by.get(id) || 0) + 1); } else if (x.rods.length) { const r = rodsAt(x.p, u.s, x.rods).id; if (r != null) { thin.add(x.key); if (thinId == null) thinId = r; } }
      }
      steps.push({ h, k, el: u.el, by: [...by.entries()].map(([id, c]) => ({ id, k: c })).sort((a, b) => b.k - a.k) });
    }
    // the longest run of steps with no panel in shade; a step stands for the 10 minutes from it
    let best = null, cur = null;
    for (const s of steps) { if (!s.k && s.el > 1) { cur = cur || { a: s.h, b: s.h }; cur.b = s.h; if (!best || cur.b - cur.a > best.b - best.a) best = cur; } else cur = null; }
    const last = steps.length ? steps[steps.length - 1].h : to;
    return { n: list.length, steps, panels: hit.size, thin: thin.size, thinId, free: best && best.b > best.a ? [best.a, Math.min(last, best.b + (best.b < last - 1e-6 ? ds : 0))] : null };
  }
  /* 6.16.0: the highest the sun gets on a day, and when: { h, el } */
  function noon(loc, dayKey) {
    const D = dayOf(dayKey);
    let best = { h: 12, el: -90 };
    for (let h = 11; h <= 14; h += 1 / 60) { const e = at(loc, D.m, D.d, h, D.y).el; if (e > best.el) best = { h, el: e }; }
    return best;
  }

  /* how far a building can throw shade, as a multiple of how much taller it is, by direction
     (between the check hours, all year): [[bearing, multiple], ...] */
  function reach(loc, from, to) {
    const key = ['reach', loc.lat, loc.lon, from, to].join(',');
    if (cache.has(key)) return cache.get(key);
    const best = new Map();
    for (let m = 1; m <= 12; m++) for (const d of [1, 11, 21]) for (let h = from; h <= to + 1e-9; h += 1 / 12) {
      const p = at(loc, m, d, h);
      if (p.el <= 1) continue;
      const b = Math.round(p.az / 5) * 5 % 360, k = 1 / Math.tan(rad(p.el));
      if (!best.has(b) || best.get(b) < k) best.set(b, k);
    }
    const out = Array.from(best.entries()).sort((a, b) => a[0] - b[0]);
    cache.set(key, out);
    return out;
  }

  RP.shade = { lasts, inShade, shader, everyCell, MONTH_KWH, BEAM_SHARE, CLEAR, YEAR, MDAYS, SUN_R, C50, vec, times, casters, hits, blocked, blockerAt, shadeAt, above, reaching, samples, edgePoints, cellGroups, skyLost, panelsShade, roofMap, yearShade, yearCheck, yearCheckLater, touches, runsOf, directionFactor, directionMonths, dayOf, sunAt, daylight, noon, dayShade, reach, cover, rodOnPlane, rodBand, rodsAt };
  if (typeof module !== 'undefined' && module.exports) module.exports = RP.shade;
})(typeof globalThis !== 'undefined' ? globalThis : this);

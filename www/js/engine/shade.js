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

  /* the sun's direction in the plan frame, for a front facing `faces` (compass degrees) */
  function vec(az, el, faces) {
    const th = rad(az - faces - 180), ce = Math.cos(rad(el));
    return [ce * Math.sin(th), ce * Math.cos(th), Math.sin(rad(el))];
  }
  const at = (loc, m, d, h) => SUN.at(loc, YEAR, m, d, h);

  const cache = new Map();
  function times(loc, kind, from, to) {
    const key = [kind, loc.lat, loc.lon, from, to].join(',');
    if (cache.has(key)) return cache.get(key);
    const out = [];
    if (kind === 'dec') for (let h = from; h <= to + 1e-9; h += 1 / 6) out.push({ h, p: at(loc, 12, 21, h) });
    else if (kind === 'decCoarse') for (let h = from; h <= to + 1e-9; h += 0.5) out.push({ h, p: at(loc, 12, 21, h) });
    else if (kind === 'year') {
      for (let m = 1; m <= 12; m++) for (let h = 5.5; h <= 19.5; h += 1) { const p = at(loc, m, 21, h); if (p.el > 3) out.push({ m: m - 1, h, p, dni: SUN.dni(p.el) }); }
    } else if (kind === 'yearCoarse') {
      for (const m of [12, 2, 4, 6, 8, 10]) for (let h = 6.5; h <= 17.5; h += 1) { const p = at(loc, m, 21, h); if (p.el > 3) out.push({ m: m - 1, h, p, dni: SUN.dni(p.el) }); }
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
      if (w.shape === 'zone' || w.kind === 'gate') continue;   // 6.7: a gate stands on the ground, under every roof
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
            if (!pe.rail && !pe.secs) { out.push(prism(G.ccw([p[i], p[(i + 1) % n], q[(i + 1) % n], q[i]]), w.z1, w.z1 + pe.h + up, w.id)); continue; }
            // 6.11: a railing (solid to its base wall, its bars a thin net above) and sections of another height
            const e = G.edge(p, i), t = pe.t, L = e.len;
            for (const pc of RP.plan.parPieces(w, i)) {
              const a = pc.s0 < 1 ? p[i] : [e.a[0] + e.d[0] * pc.s0, e.a[1] + e.d[1] * pc.s0], b = pc.s1 > L - 1 ? p[(i + 1) % n] : [e.a[0] + e.d[0] * pc.s1, e.a[1] + e.d[1] * pc.s1];
              const ai = pc.s0 < 1 ? q[i] : [a[0] - e.n[0] * t, a[1] - e.n[1] * t], bi = pc.s1 > L - 1 ? q[(i + 1) % n] : [b[0] - e.n[0] * t, b[1] - e.n[1] * t];
              const poly = G.ccw([a, b, bi, ai]);
              if (pc.solid > 0) out.push(prism(poly, w.z1, w.z1 + pc.solid + (pc.rail ? 0 : up), w.id));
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
    return G.segHitsPoly([ax, ay], [bx, by], c.poly);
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
  function samples(p, nu, ns) {
    const out = [];
    for (let i = 0; i < nu; i++) for (let j = 0; j < ns; j++) {
      const a = (i + 0.5) / nu, b = (j + 0.5) / ns;
      out.push([p.o[0] + p.e1[0] * a + p.e2[0] * b + p.n[0] * 5, p.o[1] + p.e1[1] * a + p.e2[1] * b + p.n[1] * 5, p.o[2] + p.e1[2] * a + p.e2[2] * b + p.n[2] * 5]);
    }
    return out;
  }

  /* Every panel of our tables: shade on the check day (21 December, 9 to 3 by default) and the
     share of the year's sunlight it gets (its Solar access). opts.boost raises blocks whose height is
     not sure, for the doubt check. */
  function panelsShade(W, tables, plan, S, opts) {
    const o = opts || {}, loc = S.location, faces = W.faces;
    const dec = withVec(times(loc, 'dec', S.checkFrom, S.checkTo), faces);
    const year = o.decOnly ? [] : withVec(times(loc, 'year'), faces);
    const all = casters(W, tables, { boost: o.boost });
    const out = new Map();
    let n = 0, loss = 0, decPanels = 0, decThin = 0;
    for (const g of tables) {
      if (!g.ours) continue;
      const list = [];
      for (const p of g.panels) {
        if (p.skip) continue;
        const zLow = p.corners.reduce((a, c) => Math.min(a, c[2]), Infinity);
        const pts = samples(p, 3, 2), cs = above(all, zLow), rods = rodsOver(W, zLow);
        const decAt = [], thinAt = [];
        let decHits = 0;
        for (const t of dec) {
          let k = 0;
          for (const P of pts) if (blocked(P, t.s, cs)) k++;
          if (k) { decAt.push(t.h); decHits += k; }
          // 6.7: the line of a rod's shadow across the glass, counted apart: a thin line is not the shade of a
          // building or a tree, and it must not make every plan read "in shade" (its loss is in the units)
          else if (rods.length && rodsAt(p, t.s, rods).id != null) thinAt.push(t.h);
        }
        let tot = new Float64Array(12), lit = new Float64Array(12);
        for (const t of year) {
          const cosI = p.n[0] * t.s[0] + p.n[1] * t.s[1] + p.n[2] * t.s[2];
          if (cosI <= 0) continue;
          const w = t.dni * cosI, keep = rods.length ? 1 - rodsAt(p, t.s, rods).loss : 1;
          for (const P of pts) { tot[t.m] += w; lit[t.m] += w * (1 - shadeAt(P, t.s, cs)) * keep; }
        }
        let el = 0, den = 0;
        // 6.3.2: the share of each month's units the shade takes (the units are counted month by month)
        const lossM = new Array(12).fill(0);
        for (let m = 0; m < 12; m++) { const lb = tot[m] > 0 ? 1 - lit[m] / tot[m] : 0; lossM[m] = o.decOnly ? 0 : BEAM_SHARE[m] * lb; el += MONTH_KWH[m] * BEAM_SHARE[m] * lb; den += MONTH_KWH[m]; }
        const pl = o.decOnly ? 0 : el / den;
        list.push({ i: p.i, dec: decAt.length ? decHits / (dec.length * pts.length) : 0, decAt, thinAt, loss: pl, lossM, score: 1 - pl });
        n++; loss += pl; if (decAt.length) decPanels++; else if (thinAt.length) decThin++;
      }
      out.set(g.id, list);
    }
    return { panels: out, loss: n ? loss / n : 0, score: n ? 1 - loss / n : 1, decPanels, decThin, n };
  }

  /* how much sun a spot of a roof gets, on a grid, at the height of the low and the high edge of
     the panels: for choosing where the panels go. Returns a grid in the table's own frame. */
  async function roofMap(W, tables, surf, opts) {
    const o = opts || {}, S = o.S, loc = S.location, faces = W.faces;
    const dec = withVec(times(loc, 'decCoarse', S.checkFrom, S.checkTo), faces);
    const year = withVec(times(loc, 'yearCoarse'), faces);
    const all = casters(W, tables, { skipTables: o.skipTables });
    const n = o.normal;
    const step = o.step;
    const bb = G.bbox(surf.inner);
    const nx = Math.max(1, Math.ceil((bb[2] - bb[0]) / step) + 1), ny = Math.max(1, Math.ceil((bb[3] - bb[1]) / step) + 1);
    const lv = [o.zLo, o.zHi];
    const sun = [new Float32Array(nx * ny), new Float32Array(nx * ny)], decS = [new Uint8Array(nx * ny), new Uint8Array(nx * ny)];
    const cs = [above(all, o.zLo), above(all, o.zHi)];
    let tw = 0;
    const wts = year.map((t) => { const c = Math.max(0, n[0] * t.s[0] + n[1] * t.s[1] + n[2] * t.s[2]); tw += t.dni * c; return t.dni * c; });
    let tick = Date.now();
    for (let j = 0; j < ny; j++) {
      for (let i = 0; i < nx; i++) {
        const x = bb[0] + i * step, y = bb[1] + j * step;
        if (!G.inPoly(surf.inner, x, y) && G.distToPoly(surf.inner, [x, y]) > step) continue;
        for (let k = 0; k < 2; k++) {
          const P = [x, y, lv[k]];
          let lit = 0;
          for (let q = 0; q < year.length; q++) if (wts[q] > 0) lit += wts[q] * (1 - shadeAt(P, year[q].s, cs[k]));
          sun[k][j * nx + i] = tw > 0 ? lit / tw : 1;
          let d = 0;
          for (const t of dec) if (blocked(P, t.s, cs[k])) { d = 1; break; }
          decS[k][j * nx + i] = d;
        }
      }
      if (o.pause && Date.now() - tick > 40) { await o.pause(); tick = Date.now(); if (o.cancelled && o.cancelled()) return null; }
    }
    const look = (x, y, z) => {
      const fi = (x - bb[0]) / step, fj = (y - bb[1]) / step;
      const i = Math.max(0, Math.min(nx - 1, Math.round(fi))), j = Math.max(0, Math.min(ny - 1, Math.round(fj)));
      const f = Math.max(0, Math.min(1, (z - o.zLo) / Math.max(1, o.zHi - o.zLo)));
      const idx = j * nx + i;
      return { sun: sun[0][idx] * (1 - f) + sun[1][idx] * f, dec: f < 0.5 ? decS[0][idx] : decS[1][idx] };
    };
    return { look, nx, ny, step, bb };
  }

  /* How a panel's facing and tilt change a year's units against the usual 15 degrees to the south;
     directionMonths: the same, month by month (6.3.2) */
  const factorCache = {}, monthsCache = {};
  function directionFactor(tiltDeg, facing, loc) {
    directionMonths(tiltDeg, facing, loc);
    return factorCache[[Math.round(tiltDeg * 10), Math.round(facing), loc.lat, loc.lon].join(',')];
  }
  function directionMonths(tiltDeg, facing, loc) {
    const key = [Math.round(tiltDeg * 10), Math.round(facing), loc.lat, loc.lon].join(',');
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
      return (m) => BEAM_SHARE[m] * (beam[m] / horiz[m]) + (1 - BEAM_SHARE[m]) * (1 + Math.cos(rad(tilt))) / 2;
    };
    const cur = poa(tiltDeg, facing), ref = poa(15, 180);
    let num = 0, den = 0;
    const months = [];
    for (let m = 0; m < 12; m++) { const r = cur(m) / ref(m); months.push(r); num += MONTH_KWH[m] * r; den += MONTH_KWH[m]; }
    factorCache[key] = num / den;
    return (monthsCache[key] = months);
  }

  /* the sun at the plan's day and time, and the hours of daylight that day */
  function dayOf(key) {
    if (key === 'today') { const d = new Date(); return { m: d.getMonth() + 1, d: d.getDate(), key }; }
    const [m, d] = String(key || '12-21').split('-').map(Number);
    return { m: m || 12, d: d || 21, key };
  }
  function sunAt(loc, faces, dayKey, hours) {
    const D = dayOf(dayKey), p = at(loc, D.m, D.d, hours);
    return { az: p.az, el: p.el, s: vec(p.az, p.el, faces) };
  }
  function daylight(loc, dayKey) {
    const D = dayOf(dayKey);
    let rise = 6, set = 18, prev = null;
    for (let h = 4; h <= 21; h += 1 / 12) {
      const e = at(loc, D.m, D.d, h).el;
      if (prev != null && prev <= 0 && e > 0) rise = h;
      if (prev != null && prev > 0 && e <= 0) set = h;
      prev = e;
    }
    return { rise, set };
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
  /* runs of days, a gap of 6 days or less closed, December into January joined: [{ a, b }] (day of the
     year, 0 is 1 January) */
  function runsOf(days) {
    const runs = [];
    let cur = null;
    for (const d of days) { if (cur && d === cur.b + 1) cur.b = d; else { cur = { a: d, b: d }; runs.push(cur); } }
    const out = [];
    for (const r of runs) { const l = out[out.length - 1]; if (l && r.a - l.b <= 7) l.b = r.b; else out.push({ a: r.a, b: r.b }); }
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
    const all = casters(W, tables, { boost: o.boost }), only = o.only ? new Set(o.only) : null;
    const panels = [];
    for (const g of tables) {
      if (!g.ours) continue;
      for (const p of g.panels) {
        if (p.skip) continue;
        const zLow = p.corners.reduce((a, c) => Math.min(a, c[2]), Infinity);
        let cs = above(all, zLow), rods = rodsOver(W, zLow);
        if (only) { cs = cs.filter((c) => only.has(c.id)); rods = rods.filter((r) => only.has(r.id)); }
        panels.push({ key: g.id + ':' + p.i, p, n: p.n, pts: samples(p, 3, 2), cs, rods });
      }
    }
    const N = panels.length;
    if (!N) return null;
    const suns = yearSuns(S.location);
    const sum = [], lit = [];
    for (let m = 0; m < 12; m++) { sum.push(new Float64Array(Y_COLS)); lit.push(new Uint16Array(Y_COLS)); }
    const dayMin = new Uint16Array(365), dayPan = new Uint16Array(365), obj = new Map();
    let tick = Date.now(), day = -1, daySet = null;
    for (let q = 0; q < suns.length; q++) {
      const t = suns[q];
      if (t.doy !== day) { if (daySet) dayPan[day] = daySet.size; day = t.doy; daySet = new Set(); }
      const s = vec(t.az, t.el, W.faces), check = t.h >= from - 1e-9 && t.h <= to + 1e-9;
      let k = 0, step = null;
      for (const pn of panels) {
        if (pn.n[0] * s[0] + pn.n[1] * s[1] + pn.n[2] * s[2] <= 0.02) continue;   // the sun behind the glass
        let id = null, thin = false;
        for (const P of pn.pts) { id = blockerAt(P, s, pn.cs); if (id != null) break; }
        // 6.7: the thin line of a rod: an object of its own, kept out of the days, the periods and the chart
        if (id == null && pn.rods.length) { id = rodsAt(pn.p, s, pn.rods).id; thin = id != null; }
        if (id == null) continue;
        if (!thin) k++;
        if (!check) continue;
        if (!thin) daySet.add(pn.key);
        let e = obj.get(id);
        if (!e) obj.set(id, (e = { days: new Map(), most: 0, worst: null }));
        let d = e.days.get(t.doy);
        if (!d) e.days.set(t.doy, (d = { first: t.h, last: t.h, steps: 0, at: -1, panels: new Set() }));
        d.last = t.h; d.panels.add(pn.key);
        if (d.at !== q) { d.steps++; d.at = q; }
        (step || (step = new Map())).set(id, (step.get(id) || 0) + 1);
      }
      if (check && k) dayMin[t.doy] += 10;
      if (step) for (const [id, c] of step) { const e = obj.get(id); if (c > e.most) { e.most = c; e.worst = { doy: t.doy, h: t.h }; } }
      if (t.i % 3 === 0 && t.el >= 10) { sum[t.m][t.i / 3] += k / N; lit[t.m][t.i / 3]++; }
      if (o.pause && (q & 63) === 0 && Date.now() - tick > 30) { await o.pause(); tick = Date.now(); if (o.cancelled && o.cancelled()) return null; }
    }
    if (daySet) dayPan[day] = daySet.size;
    const shadeDays = [];
    for (let d = 0; d < 365; d++) if (dayMin[d]) shadeDays.push(d);
    // a step stands for the 10 minutes from it; nothing counts past the end of the check hours
    const most = Math.round((to - from) * 60);
    const rodIds = new Set((W.rods || []).map((r) => r.id));
    const objects = [...obj.entries()].map(([id, e]) => {
      const ds = [...e.days.keys()].sort((a, b) => a - b), list = ds.map((d) => e.days.get(d));
      return {
        id, thin: rodIds.has(id), days: ds.length, periods: ds.length >= 365 ? [{ a: 0, b: 364, all: true }] : runsOf(ds),
        from: Math.min(...list.map((x) => x.first)), to: Math.min(to, Math.max(...list.map((x) => x.last)) + 1 / 6),
        panels: Math.max(...list.map((x) => x.panels.size)), minutes: Math.min(most, Math.max(...list.map((x) => x.steps)) * 10), worst: e.worst ? Object.assign({ n: e.most }, e.worst) : null,
      };
    }).sort((a, b) => a.thin - b.thin || b.days - a.days || b.panels - a.panels);
    const chart = sum.map((row, m) => Array.from(row, (v, c) => (lit[m][c] < MDAYS[m] / 2 ? -1 : Math.round((v / lit[m][c]) * 1000) / 1000)));
    return {
      n: N, from, to, days: shadeDays.length, periods: shadeDays.length >= 365 ? [{ a: 0, b: 364, all: true }] : runsOf(shadeDays),
      minutes: Math.min(most, Math.max(0, ...dayMin)), panels: Math.max(0, ...dayPan), dayPanels: Array.from(dayPan), objects, chart, h0: Y_H0, cols: Y_COLS,
    };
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

  RP.shade = { MONTH_KWH, BEAM_SHARE, YEAR, MDAYS, SUN_R, C50, vec, times, casters, hits, blocked, blockerAt, samples, panelsShade, roofMap, yearShade, runsOf, directionFactor, directionMonths, dayOf, sunAt, daylight, reach, cover, rodOnPlane, rodBand, rodsAt };
  if (typeof module !== 'undefined' && module.exports) module.exports = RP.shade;
})(typeof globalThis !== 'undefined' ? globalThis : this);

/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved.
   Developed by Shravan Chaudhary for ST Green Energy, Agra. Proprietary software:
   not for copying or redistribution without his written permission. */
/* Panel tables. A table is one structure: rows up the slope, columns side by side, on legs. It
   stands on the top of one block, can sit anywhere on it and be turned to any angle. It fits when
   it keeps the wall gap from the inside face of the walls, clears what is under it, and every leg
   stands on the roof or on a room (never on a tank, a duct or the edge of a room). A raised table
   that runs over a room or the mumty is lifted by itself to pass over it.
   Table: { id, ours, on, cx, cy, az (degrees, the direction the rows run, from x), rows, cols,
            portrait, skip: [slot numbers left empty], front, back (heights of the low and high
            edge above the roof), kind: 'raised' | 'low', raise (false: never lift by itself) }
   A table of the prefabricated kit has size ('2x3', '2x4', '2x5') in place of rows, cols, front and
   back: its columns, heights and tilt are the kit's (engine/kit.js) for the panel of the plan, its
   legs never step aside, and it is checked on its steel: civil blocks on the slab and on nothing,
   nothing in the way of the steel, each wall passed over only where it is low enough. Glass past
   the outside of the house is told (fit.out), never hidden and never allowed over a neighbour. */
(function (root) {
  const RP = root.RP || (root.RP = {});
  const G = RP.geo, K = RP.kit;
  const mmT = (v) => (RP.units ? RP.units.mm(Math.round(v)) : String(Math.round(v)));
  // 7.0.0: a wall by its side, a thing by its name (plan.js)
  const theWall = (w, i, line) => RP.plan.theWall(w, i, line), theName = (label) => RP.plan.theName(label), cap = (t) => t.charAt(0).toUpperCase() + t.slice(1);
  const rad = (d) => (d * Math.PI) / 180, deg = (r) => (r * 180) / Math.PI;

  const MAX_SPAN = 4877;   // 16 ft at most between two pairs of legs
  const LEG_IN = 150;      // the end legs this far in from the end of the table
  const LEG_EDGE = 150;    // legs this far in from the low and the high edge
  const CIVIL = 300;       // the civil block cast round the foot of a raised leg, square and high
  const UNDER = 100;       // from the glass down to the underside of the purlins
  const MAX_LIFT = 3500;

  const STRUCTURES = [
    // 6.18.0: named by their height, as every structure (to 6.17.5: Raised 4 × 6 ... Low 1 × 3)
    { key: '4x6', label: 'Site-cut 4 × 6 ft', kind: 'raised', front: 1219, back: 1829 },
    { key: '6x8', label: 'Site-cut 6 × 8 ft', kind: 'raised', front: 1829, back: 2438 },
    { key: '6x10', label: 'Site-cut 6 × 10 ft', kind: 'raised', front: 1829, back: 3048 },
    { key: '8x10', label: 'Site-cut 8 × 10 ft', kind: 'raised', front: 2438, back: 3048 },
    { key: '1x3', label: 'Site-cut 1 × 3 ft', kind: 'low', front: 305, back: 914 },
  ];

  function dims(plan, t) {
    const s = plan.solar, portrait = t.portrait != null ? t.portrait : s.structure.portrait;
    // 7.0.0: the panels that are there already have a size of their own (four of 330 W were drawn, and kept free, as four of 580)
    const L = (t.ours === false && t.L) || s.L, B = (t.ours === false && t.W) || s.W;
    return portrait ? { pl: L, pw: B } : { pl: B, pw: L };
  }
  /* 7.0.0: existing panels as they are added: a plain raised table with a panel size of its own (std: the standard value, the size of the plan's panel, until it is chosen), so that another panel
     model for the new system does not change what stands on the roof already */
  const theirNew = (p, on, c, az, cols) => ({ id: RP.plan.newId(p, 't'), ours: false, on, cx: Math.round(c[0]), cy: Math.round(c[1]), az: Math.round(az * 10) / 10, rows: 2, cols, portrait: true, skip: [], front: 900, back: 1500, kind: 'raised', L: p.solar.L, W: p.solar.W, std: 1 });
  /* ... and brought inside the walls of the roof, gap from each it faces: tapped near the rear wall, eight panels stood 1.5 m past it, and their distance was asked from the front wall, 10 m away */
  function holdIn(p, t, W, gap) {
    const Sf = W.by.get(t.on), q = Sf && Sf.inner;
    if (!q || q.length < 3) return;
    const foot = shape(p, t, W).foot, at = [0, 0];
    for (let k = 0; k < 6; k++) {
      let moved = false;
      for (let i = 0; i < q.length; i++) {
        const e = G.edge(q, i), on = foot.map((v) => [v[0] + at[0] - e.a[0], v[1] + at[1] - e.a[1]]), along = on.map((v) => v[0] * e.d[0] + v[1] * e.d[1]);
        if (Math.max(...along) < 100 || Math.min(...along) > e.len - 100) continue;   // it does not stand in front of this wall
        const out = Math.max(...on.map((v) => v[0] * e.n[0] + v[1] * e.n[1])) + gap;
        if (out > 0.5 && out < 12000) { at[0] -= e.n[0] * out; at[1] -= e.n[1] * out; moved = true; }
      }
      if (!moved) break;
    }
    t.cx = Math.round(t.cx + at[0]); t.cy = Math.round(t.cy + at[1]);
  }
  const usedSlots = (t, g) => {
    const n = g ? g.rows * g.cols : Math.max(1, t.rows | 0) * Math.max(1, t.cols | 0);
    const skip = new Set((t.skip || []).filter((i) => i >= 0 && i < n));
    return { n, skip, count: n - skip.size };
  };

  /* 6.5: the column height adjustment of a table: its own when set on its card, else the system's
     (Solar, Structure). Every reader goes through here. */
  const extraOf = (plan, t) => K.adjust(t && t.extra != null ? t.extra : ((plan.solar || {}).structure || {}).extra);

  /* the shape of a table, before it is checked: footprint, panels, slope */
  function shape(plan, t, W) {
    const so = plan.solar;
    let gap = so.gap || 20, gapS = gap, rows, cols, pl, pw, Ls, Wu, tilt, rise, front0, back0, kg = null, drop = UNDER;
    if (t.size) {
      const kit = so.kit || K.KIT, st = so.structure || {};
      const P = { L: so.L, W: so.W, T: so.T || 35 }, civil = Object.assign({}, st.civil || K.CIVIL, t.civil || {});
      // 6.4: the column height adjustment (6.4.1: also below zero); 6.5: a table's own, else the system's
      // 6.13.0: the foot of the columns, the plan's own else its type's (a pedestal raises them)
      kg = K.geom(kit, K.sizeOf(kit, t.size) ? t.size : Object.keys(kit.sizes)[0], P, civil, extraOf(plan, t), st.foot || kit.foot);
      rows = 2; cols = Math.max(1, kg.cols); pl = P.L; pw = P.W; gap = kit.panelGapX; gapS = kg.rowGap;
      Ls = kg.Ls; Wu = cols * pw + (cols - 1) * gap; tilt = kg.tilt; rise = Ls * Math.sin(tilt); front0 = kg.front0; back0 = kg.back0; drop = kg.underDrop;
    } else {
      ({ pl, pw } = dims(plan, t));
      rows = Math.max(1, t.rows | 0); cols = Math.max(1, t.cols | 0);
      Ls = rows * pl + (rows - 1) * gap; Wu = cols * pw + (cols - 1) * gap;
      rise = Math.max(0, Math.min((t.back || 0) - (t.front || 0), Ls * 0.8));
      tilt = Math.asin(rise / Ls); front0 = t.front || 0; back0 = front0 + rise;
    }
    const Dv = Ls * Math.cos(tilt);
    const a = rad(t.az || 0), u = [Math.cos(a), Math.sin(a)], v = [-u[1], u[0]];
    const S = W.by.get(t.on);
    const base = S ? S.top : 0;
    const at = (su, sv) => [t.cx + u[0] * su + v[0] * sv, t.cy + u[1] * su + v[1] * sv];
    const local = (p) => [(p[0] - t.cx) * u[0] + (p[1] - t.cy) * u[1], (p[0] - t.cx) * v[0] + (p[1] - t.cy) * v[1]];
    const foot = [at(-Wu / 2, -Dv / 2), at(Wu / 2, -Dv / 2), at(Wu / 2, Dv / 2), at(-Wu / 2, Dv / 2)];
    // the glass with the ends of the purlins that pass it at the sides
    const hw = kg ? Math.max(Wu, kg.line) / 2 : Wu / 2;
    const steelFoot = kg ? [at(-hw, -Dv / 2), at(hw, -Dv / 2), at(hw, Dv / 2), at(-hw, Dv / 2)] : foot;
    // the rectangle round its civil blocks
    const bu = kg ? kg.blocksU / 2 : 0, bw = kg ? kg.civil.w / 2 : 0;
    const bm = kg ? kg.umid : 0;      // 6.16.0: the frames of a joined table with two different ends stand off its middle
    const blockFoot = kg ? [at(bm - bu, kg.vF - bw), at(bm + bu, kg.vF - bw), at(bm + bu, kg.vB + bw), at(bm - bu, kg.vB + bw)] : null;
    // facing: the compass bearing the panels look to (the low edge's side)
    const facing = G.norm360(W.faces - (t.az || 0));
    return { t, id: t.id, blockFoot, ours: t.ours !== false, on: t.on, surf: S, base, rows, cols, pl, pw, gap, gapU: gap, gapS, Ls, Wu, Dv, rise, tilt, tiltDeg: deg(tilt), front0, back0, drop, a, u, v, at, local, foot, steelFoot, facing, kg, size: kg ? kg.key : null, kind: kg ? 'prefab' : t.kind || 'raised' };
  }

  /* 6.16.0: the same table with its middle at another point of the same roof, facing the same way: only its place is
     worked out again (the layout tries thousands of places) */
  function movedTo(g, cx, cy) {
    const t = Object.assign({}, g.t, { cx, cy }), dx = cx - g.t.cx, dy = cy - g.t.cy, mv = (q) => q && q.map((p) => [p[0] + dx, p[1] + dy]);
    const u = g.u, v = g.v;
    return Object.assign({}, g, { t, foot: mv(g.foot), steelFoot: g.steelFoot === g.foot ? mv(g.foot) : mv(g.steelFoot), blockFoot: mv(g.blockFoot),
      at: (su, sv) => [cx + u[0] * su + v[0] * sv, cy + u[1] * su + v[1] * sv],
      local: (p) => [(p[0] - cx) * u[0] + (p[1] - cy) * u[1], (p[0] - cx) * v[0] + (p[1] - cy) * v[1]] });
  }

  /* the glass of each panel at a lift dz: corners in 3D, its plane, its footprint */
  function panels(g, dz) {
    const out = [], { skip } = usedSlots(g.t, g);
    const z0 = g.base + g.front0 + (dz || 0), ct = Math.cos(g.tilt), st = Math.sin(g.tilt);
    for (let r = 0; r < g.rows; r++) for (let c = 0; c < g.cols; c++) {
      const i = r * g.cols + c;
      const u0 = -g.Wu / 2 + c * (g.pw + g.gapU), u1 = u0 + g.pw;
      const s0 = r * (g.pl + g.gapS), s1 = s0 + g.pl;
      const P = (su, s) => { const q = g.at(su, -g.Dv / 2 + s * ct); return [q[0], q[1], z0 + s * st]; };
      const A = P(u0, s0), B = P(u1, s0), C = P(u1, s1), D = P(u0, s1);
      const e1 = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], e2 = [D[0] - A[0], D[1] - A[1], D[2] - A[2]];
      let n = [e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]];
      const ln = Math.hypot(n[0], n[1], n[2]) || 1;
      n = [n[0] / ln, n[1] / ln, n[2] / ln];
      out.push({ i, r, c, skip: skip.has(i), corners: [A, B, C, D], o: A, e1, e2, n, foot: [A, B, C, D].map((q) => [q[0], q[1]]), mid: [(A[0] + C[0]) / 2, (A[1] + C[1]) / 2, (A[2] + C[2]) / 2] });
    }
    return out;
  }
  /* height of the underside at the local depth v (from -Dv/2 at the low edge) */
  const glassTop = (g, v, dz) => g.base + g.front0 + (dz || 0) + (v + g.Dv / 2) * Math.tan(g.tilt);
  const under = (g, v, dz) => glassTop(g, v, dz) - g.drop;
  /* the lowest steel or glass of a kit table over the depths v0 to v1: under the rafters it is the
     rafter, past their ends only the glass */
  function lowOver(g, v0, v1) {
    const kg = g.kg;
    if (!kg) return under(g, v0, 0);
    const glass = (v) => glassTop(g, v, 0) - ((kg.panel.T || 35) + 4) / kg.cos;
    const r0 = kg.at(0, 0)[0], r1 = kg.at(kg.kit.frame.rafter, 0)[0];
    let low = Infinity;
    if (v0 < r0) low = Math.min(low, glass(v0));
    if (v1 > r0 && v0 < r1) low = Math.min(low, under(g, Math.max(v0, r0), 0));
    if (v1 > r1 && v0 >= r1) low = Math.min(low, glass(v0));
    return low;
  }

  /* 7.0.0: a solar water heater needs the sun itself: in the shade of our panels it gives the family no hot water. heaters: each one on our house, with nine points on its tubes (the tank along the
     high side, the tubes down to the south, as the 3D view draws them) and the sun at each hour from 9 to 3 on 21 December (south of the tropic 21 June as well, when it passes north of the zenith).
     darkOf: the share of those points and hours in the shade of the glass of one table, and the hours with a third of the points or more in it. The layout puts no table over a heater (fit.sunless)
     and counts one it shades as a loss (RP.layout, HEATER); where a table does it all the same, the checks say so (RP.report). Buildings and trees that shade a heater are no matter of our design */
  function heaters(W, S) {
    const list = W.list.filter((w) => w.own && w.kind === 'heater' && w.poly && w.poly.length === 4);
    if (!list.length) return list;
    const SH = RP.shade, suns = [], south = RP.plan.vecOf(W, 180);
    for (const day of RP.cities && RP.cities.south(S.location) ? ['12-21', '6-21'] : ['12-21']) for (let h = 9; h <= 15; h++) { const x = SH.sunAt(S.location, W.faces, day, h); if (x.el > 3) suns.push({ s: x.s, h, day }); }
    return list.map((w) => {
      const p = w.poly, a = G.edge(p, 0).len >= G.edge(p, 1).len ? [p[0], p[1], p[3]] : [p[1], p[2], p[0]], pts = [];
      let o = a[0], up = [a[2][0] - o[0], a[2][1] - o[1]];
      const along = [a[1][0] - o[0], a[1][1] - o[1]];
      if (up[0] * south[0] + up[1] * south[1] > 0) { o = [o[0] + up[0], o[1] + up[1]]; up = [-up[0], -up[1]]; }
      for (const u of [0.1, 0.5, 0.9]) for (const t of [0.1, 0.45, 0.8]) pts.push([o[0] + along[0] * u + up[0] * t, o[1] + along[1] * u + up[1] * t, w.z0 + 150 + (w.h - 250) * t]);
      return { w, pts, suns, low: Math.min(...pts.map((q) => q[2])) };
    });
  }
  /* 7.0.0 (the fourth improvement round: a dish antenna stood under Table 1, the plan said "Ready to send", and the family would have had no television that evening): each dish antenna on our house as a heater
     above, with its lines to the satellites of the television services in India, 83.0 to 108.2 degrees east (lyngsat.com, Dec 2026), in place of the hours of the sun. darkOf then gives the lines the glass of a
     table lies in. Its head is where the 3D view draws it */
  const TV = [83, 88, 91.5, 95, 108.2];
  function dishes(W, S) {
    const L = S.location, r = Math.PI / 180;
    return W.list.filter((w) => w.own && w.kind === 'dish').map((w) => {
      const z = w.z0 + Math.min(w.h || 1300, 1000) * 0.72, q = Math.max(250, Math.min(600, (w.b.d || 1000) / 2)) * 0.6;
      const suns = TV.map((e) => { const d = (e - L.lon) * r, la = L.lat * r, cg = Math.cos(la) * Math.cos(d), el = Math.atan2(cg - 0.15127, Math.sqrt(1 - cg * cg)), az = 180 - Math.atan2(Math.tan(d), Math.sin(la)) / r, v = RP.plan.vecOf(W, az); return { s: [v[0] * Math.cos(el), v[1] * Math.cos(el), Math.sin(el)], h: e, day: 'tv' }; });
      return { w, pts: [[w.c[0], w.c[1], z], [w.c[0] + q, w.c[1], z], [w.c[0] - q, w.c[1], z], [w.c[0], w.c[1] + q, z], [w.c[0], w.c[1] - q, z]], suns, low: z };
    });
  }
  // the glass of one table as one rectangle of its plane: what a shadow of it needs
  function glassOf(ps) {
    const live = (ps || []).filter((p) => !p.skip);
    if (!live.length) return null;
    const p0 = live[0], O = p0.o, l1 = Math.hypot(...p0.e1) || 1, l2 = Math.hypot(...p0.e2) || 1, e1 = p0.e1.map((v) => v / l1), e2 = p0.e2.map((v) => v / l2);
    let a0 = Infinity, a1 = -Infinity, b0 = Infinity, b1 = -Infinity, top = -Infinity;
    for (const p of live) for (const q of p.corners) {
      const d = [q[0] - O[0], q[1] - O[1], q[2] - O[2]], a = d[0] * e1[0] + d[1] * e1[1] + d[2] * e1[2], b = d[0] * e2[0] + d[1] * e2[1] + d[2] * e2[2];
      a0 = Math.min(a0, a); a1 = Math.max(a1, a); b0 = Math.min(b0, b); b1 = Math.max(b1, b); top = Math.max(top, q[2]);
    }
    return { O, n: p0.n, e1, e2, a0, a1, b0, b1, top };
  }
  // by: [dx, dy, dz], the glass moved by so much (the layout tries thousands of places of one table)
  function darkOf(x, glass, by) {
    const g = Array.isArray(glass) ? glassOf(glass) : glass, out = { share: 0, hours: [] }, m = by || [0, 0, 0];
    if (!g || !x.suns.length || g.top + m[2] <= x.low) return out;
    const { n, e1, e2, a0, a1, b0, b1 } = g, Ox = g.O[0] + m[0], Oy = g.O[1] + m[1], Oz = g.O[2] + m[2];
    let hit = 0;
    for (const v of x.suns) {
      const s = v.s, den = s[0] * n[0] + s[1] * n[1] + s[2] * n[2];
      if (Math.abs(den) < 1e-9) continue;
      let k = 0;
      for (const X of x.pts) {
        const px = X[0] - Ox, py = X[1] - Oy, pz = X[2] - Oz, t = -(px * n[0] + py * n[1] + pz * n[2]) / den;
        if (t <= 1) continue;
        const dx = px + s[0] * t, dy = py + s[1] * t, dz = pz + s[2] * t, a = dx * e1[0] + dy * e1[1] + dz * e1[2];
        if (a < a0 || a > a1) continue;
        const b = dx * e2[0] + dy * e2[1] + dz * e2[2];
        if (b >= b0 && b <= b1) k++;
      }
      hit += k;
      if (k * 3 >= x.pts.length) out.hours.push([v.day, v.h]);
    }
    out.share = hit / (x.suns.length * x.pts.length);
    return out;
  }
  /* 7.0.0: the doors of our staircase headrooms that open out onto the roof: [{ w, D }]. shuts: does a table stand in the way of one: { leg } a column in the floor the door sweeps, { low } its steel or
     glass lower over that floor than the door is high; null when the door opens. The layout keeps them open where the roof leaves it a choice (RP.layout, DOOR), the checks say where it is shut */
  const doors = (W) => W.list.filter((w) => w.own && w.kind === 'mumty').map((w) => ({ w, D: RP.plan.doorOf(w, W) })).filter((x) => x.D && x.D.out && x.D.swing);
  function shuts(g, x) {
    if (g.on !== x.w.parent) return null;
    const sw = x.D.swing, a = x.bb || (x.bb = G.bbox(sw)), b = G.bbox((g.steelFoot || g.foot).concat(g.blockFoot || []));
    if (a[0] > b[2] + 200 || a[2] < b[0] - 200 || a[1] > b[3] + 200 || a[3] < b[1] - 200) return null;
    const leg = (g.legs || (g.kg ? kitLegs(g).list : [])).find((l) => G.overlap(l.sq || G.rect(l.x, l.y, 160, 160, g.a || 0), sw));
    if (leg) return { leg };
    const hit = G.clipConvex(sw, G.ccw(g.steelFoot || g.foot));
    if (!hit || hit.length < 3) return null;
    const vs = hit.map((q) => g.local(q)[1]), low = lowOver(g, Math.min(...vs), Math.max(...vs));
    return low < x.w.z0 + x.D.h + 50 ? { low } : null;
  }
  // the heaters under the glass of a table, for its fit
  const overHeater = (g, obs) => obs.filter((w) => w.kind === 'heater' && G.overlap(w.poly, g.steelFoot || g.foot));

  /* what stands where the table would go: every block above the roof it stands on */
  function obstacles(g, W, margin) {
    const S = g.surf;
    if (!S) return [];
    const below = new Set();
    for (let x = S; x; x = x.parent ? W.by.get(x.parent) : null) below.add(x.id);
    const area = margin ? G.inset(g.foot, -margin) || g.foot : g.foot;
    const bb = G.bbox(area);
    // (6.18.2: a power line is no thing on the roof: lineCheck judges it by its clearance)
    return (W.all || W.list).filter((w) => !below.has(w.id) && !below.has(w.of) && w.kind !== 'powerline' && w.top >= g.base - 1 && G.bbOverlap(w.bb, bb) && G.overlap(w.poly, area));
  }
  /* 6.18.2: a table and the overhead power lines of the site (RP.plan.LINES: the CEA safety regulations of 2023,
     regulations 62 and 63). No structure is built under an existing overhead line, of any voltage and at any height;
     beside a line it keeps the horizontal clearance h from the nearest conductor, at any height. Counted from the
     table's steel outline to the conductors' run as it is entered (the regulation counts the conductors at their
     greatest swing in the wind: open point 502). null, or { why, mm, w } */
  function lineCheck(g, W) {
    const foot = g.steelFoot || g.foot;
    for (const w of W.list) {
      if (w.kind !== 'powerline') continue;
      const L = RP.plan.lineOf(w.b), dH = G.polyDist(foot, w.poly), name = 'the ' + L.short + ' line';
      if (dH < 0.5) return { why: 'Under ' + name + ': no structure under an overhead power line', mm: L.h, w };
      if (dH < L.h - 0.5) return { why: mmT(dH) + ' mm beside ' + name + ': ' + mmT(L.h) + ' mm needed', mm: L.h - dH, w };
    }
    return null;
  }

  /* 7.0.0: a part of the roof the family uses (a drying, a sitting, a prayer area: k.pass, a person's height) may lie under a table whose glass is that high at its low edge; no
     column stands in it (the check of the blocks) */
  // (over an area of stone or brick slab at any height: it only carries no column)
  const passOver = (w, g) => !!w.k.slab || !!(w.k.pass && (g.kg ? g.kg.lowEdge : g.kind === 'raised' ? g.t.front || 0 : 0) >= w.k.pass);
  /* inward distance of point q from edge e (negative: outside the wall) */
  const inward = (q, e) => -((q[0] - e.a[0]) * e.n[0] + (q[1] - e.a[1]) * e.n[1]);

  /* where the legs go: pairs across the table, a front and a back leg each; a pair that would
     land on a thing or on the edge of a room steps along the row */
  function legs(g, obs, dz) {
    const vf = -g.Dv / 2 + Math.min(LEG_EDGE, g.Dv / 4), vb = g.Dv / 2 - Math.min(LEG_EDGE, g.Dv / 4);
    const lim = g.Wu / 2 - Math.min(LEG_IN, g.Wu / 4);
    const span = 2 * lim, n = Math.max(2, Math.ceil(span / MAX_SPAN) + 1);
    const want = [];
    for (let k = 0; k < n; k++) want.push(-lim + (span * k) / (n - 1));
    const half = (g.kind === 'raised' ? CIVIL : 200) / 2;
    const standOn = (p) => {
      // the square under the leg: on the roof, on top of a room, or not possible
      const sq = G.rect(p[0], p[1], half * 2, half * 2, g.a);
      let on = null;
      for (const w of obs) {
        if (!G.overlap(w.poly, sq)) continue;
        if (w.shape === 'zone') return { bad: w };
        // a covered duct (tattar) is part of the roof: a leg may stand on it; an open one it may not
        if (w.shape === 'hole' && (w.b.cover || 'tattar') !== 'open') continue;
        if (w.k.room && w.shape === 'prism' && !noPanels(w) && G.inside(sq, w.poly, 1)) { if (!on || w.top > on.top) on = w; continue; }
        return { bad: w };
      }
      return { on };
    };
    const pairAt = (su) => {
      const f = standOn(g.at(su, vf)), b = standOn(g.at(su, vb));
      return f.bad || b.bad ? { bad: f.bad || b.bad } : { su, f: f.on, b: b.on };
    };
    const placed = [];
    let bad = null;
    const tryNear = (su, end) => {
      for (let k = 0; k <= 15; k++) for (const sg of k ? [1, -1] : [1]) {
        const d = sg * k * 100;
        if (end && Math.sign(d) === Math.sign(su) && d) continue; // the end pairs only step in
        const x = su + d;
        if (Math.abs(x) > lim + 1) continue;
        const p = pairAt(x);
        if (!p.bad) return p;
        if (!k) bad = p.bad;
      }
      return null;
    };
    for (let k = 0; k < want.length; k++) {
      const p = tryNear(want[k], k === 0 || k === want.length - 1);
      if (!p) return { ok: false, bad, list: [] };
      placed.push(p);
    }
    // a pair that stepped aside may leave too long a span: one more pair in the middle
    for (let guard = 0; guard < 4; guard++) {
      placed.sort((a, b) => a.su - b.su);
      let i = -1;
      for (let k = 0; k + 1 < placed.length; k++) if (placed[k + 1].su - placed[k].su > MAX_SPAN + 300) { i = k; break; }
      if (i < 0) break;
      const p = tryNear((placed[i].su + placed[i + 1].su) / 2, false);
      if (!p) return { ok: false, bad, list: [] };
      placed.push(p);
    }
    placed.sort((a, b) => a.su - b.su);
    // dedupe pairs that ended up on top of each other
    const list = [];
    for (const p of placed) if (!list.length || p.su - list[list.length - 1].su > 200) list.push(p);
    const out = [];
    for (const p of list) for (const [v, on] of [[vf, p.f], [vb, p.b]]) {
      const xy = g.at(p.su, v), top = under(g, v, dz);
      // 6.4: a leg stands on its base plate on the roof, the civil block cast round its foot
      const civil = g.kind === 'raised' && !on;
      const baseZ = on ? on.top : g.base;
      out.push({ x: xy[0], y: xy[1], su: p.su, v, z0: baseZ, z1: top, len: top - baseZ, on: on ? on.id : null, onLabel: on ? on.label : null, civil, front: v < 0 });
    }
    return { ok: true, list: out, pairs: list.length };
  }

  /* 6.14: the first foot (a list of points each) standing past the wall below a parapet on the chajja edge:
     { name, i (the wall), d (how far past it, mm) } or null */
  function onChajja(Sf, feet) {
    if (!Sf || !Sf.body) return null;
    const B = Sf.body;
    let worst = null;
    for (const f of feet) for (const q of f.pts) {
      if (G.inPoly(B, q[0], q[1])) continue;
      let best = null;
      for (let i = 0; i < B.length; i++) { if (Sf.pe && !Sf.pe[i]) continue; const e = G.edge(B, i), d = G.distSeg(q, e.a, e.b); if (!best || d < best.d) best = { d, i }; }
      if (best && best.d > 1 && (!worst || best.d > worst.d)) worst = { name: f.name, i: best.i, d: best.d };
    }
    return worst;
  }
  /* 7.0.0: a roof that takes no panels of ours (stone slab, metal sheet, clay tile), and the part of the roof that was mapped on a roof-only plan (Sf.use): nothing of a table past it, neither
     a column nor glass, because what stands there was not measured. The sides where the part ends at an edge of the roof keep their own checks. { why, mm } or null */
  // the lines where the part in use ends before the roof does: [{ i (its side), e }]
  function useEnds(Sf) {
    return !Sf || !Sf.use ? [] : Sf.use.map((_, i) => ({ i, e: G.edge(Sf.use, i) })).filter(({ i, e }) => (Sf.cont ? Sf.cont[i] : G.distToPoly(Sf.inner, [(e.a[0] + e.b[0]) / 2, (e.a[1] + e.b[1]) / 2]) >= 60));
  }
  const endName = (Sf, i) => (Sf.cont ? theWall(Sf, i, true) : 'the ' + RP.plan.wayOf(Sf, G.edge(Sf.use, i).n) + ' side');
  function outsideUse(Sf, pts, plan) {
    let worst = null;
    for (const { i, e } of useEnds(Sf)) for (const q of pts) { const d = -inward(q, e); if (d > 1 && (!worst || d > worst.mm)) worst = { i, mm: d }; }
    return worst ? { why: (plan && plan.used === 'shared' ? 'Past the dividing line' : 'Beyond the area in use at ' + endName(Sf, worst.i)) + ' by ' + mmT(worst.mm) + ' mm', mm: worst.mm } : null;
  }
  /* how far a table (its panels, its steel, its civil blocks) stands from each of those lines, the nearest first: [{ i, d, n (outward) }]. The roof of a twin house is shared: the line to the other owner is as firm as a
     wall, and nothing on the roof shows it to the mason (7.0.0, the third improvement round) */
  function endsOf(g) {
    const Sf = g.surf, legs = (g.fit && g.fit.legs && g.fit.legs.list) || (g.kg ? kitLegs(g).list : []), pts = legs.reduce((a, l) => a.concat(l.sq || []), (g.steelFoot || g.foot).slice());
    return useEnds(Sf).map(({ i, e }) => ({ i, d: Math.min(...pts.map((q) => inward(q, e))), n: e.n })).sort((a, b) => a.d - b.d);
  }
  /* why a roof takes no table, or '': its type, or the person's No to panels on it. 7.0.0 (the fourth improvement round: an upper floor was set to "Panels on top: No", its 8 panels stayed on it, "Auto,
     optimised", and the family was asked to approve them) */
  const noPanels = (Sf) => RP.plan.roofLine(RP.plan.roofOf(Sf.b)) || (RP.plan.planned(Sf) ? 'A floor is planned on top of ' + theName(Sf.label) : Sf.b.solar === false ? 'No panels on top of ' + theName(Sf.label) : '');
  /* 7.0.0 (the fifth improvement round: "Parapet clearance 600" was typed for a walkway along the wall, stood in its cell as "This plan", and no table moved: under a raised structure nobody read it): what is
     typed for this plan is kept by every table. wallGap: glass, steel and civil blocks that far from the inside face of the parapet, over no wall; itemGap: the civil blocks with their columns that far from
     what stands on the roof. Nothing typed: a raised structure goes up to the wall and over it, as before */
  const keptFree = (plan, k) => Math.max(0, Number(plan.solar[k]) || 0);
  /* is the table fit to build where it is: { ok, why, mm, dz, over, legs } */
  function check(plan, g, W, S, ourOthers) {
    const res = { ok: false, why: '', mm: 0, dz: 0, over: [], legs: null };
    const Sf = g.surf;
    const no = (why, mm, kind) => { res.why = why; res.mm = Math.round(mm || 0); res.kind = kind || 'wall'; return res; };
    if (!Sf) return no('Not on a roof');
    if (Sf.shape !== 'prism') return no('Panels are placed on flat roofs only');
    if (noPanels(Sf)) return no(noPanels(Sf), 0, 'roof');
    const gapW = plan.solar.wallGap != null ? plan.solar.wallGap : S.wallGap;
    const inner = Sf.inner, ni = inner.length;
    // 1. inside the walls, the wall gap from their inside face
    let worst = null;
    for (const q of g.foot) {
      if (G.inPoly(inner, q[0], q[1])) {
        for (let i = 0; i < ni; i++) {
          const e = G.edge(inner, i), s = inward(q, e);
          const t = (q[0] - e.a[0]) * e.d[0] + (q[1] - e.a[1]) * e.d[1];
          if (t < -gapW || t > e.len + gapW || s < -1) continue;
          if (s < gapW - 0.5 && (!worst || gapW - s > worst.short)) worst = { short: gapW - s, i, s };
        }
      } else {
        let best = null;
        for (let i = 0; i < ni; i++) { const e = G.edge(inner, i), d = G.distSeg(q, e.a, e.b); if (!best || d < best.d) best = { d, i }; }
        return no('Off the roof at ' + theWall(Sf, best.i), gapW + best.d, 'wall');
      }
    }
    if (worst) return no((worst.s < 1 ? 'Touches ' : 'Too close to ') + theWall(Sf, worst.i) + ': ' + Math.round(Math.max(0, worst.s)) + ' mm, ' + gapW + ' mm needed', worst.short, 'wall');
    for (let i = 0; i < ni; i++) { const e = G.edge(inner, i); if (G.segX(e.a, e.b, g.foot[0], g.foot[2]) || G.segX(e.a, e.b, g.foot[1], g.foot[3])) return no('Over the corner at ' + theWall(Sf, i), 0, 'wall'); }
    const past = outsideUse(Sf, g.foot, plan);
    if (past) return no(past.why, past.mm, 'use');
    // 2. what is under it; over a room a raised table lifts itself
    const low = g.kind === 'low';
    const margin = low ? (plan.solar.itemGap != null ? plan.solar.itemGap : S.itemGap || 300) : 0;
    const obs = obstacles(g, W, margin || 160);
    const clear = S.clearance || 150, roomClear = S.roomClear || 300;
    let dz = 0;
    const lowest = (w) => {
      const part = G.clipConvex(G.ccw(w.poly), g.foot);
      if (part.length < 3 || Math.abs(G.area(part)) < 100) return null;
      let vmin = Infinity;
      for (const q of part) vmin = Math.min(vmin, g.local(q)[1]);
      return vmin;
    };
    for (const w of obs) {
      if (w.shape === 'zone') { if (!passOver(w, g, 0) && G.overlap(w.poly, g.foot)) return no('Overlaps ' + theName(w.label), 0, 'item'); continue; }
      // (7.0.0: b.clear, no panels above an opening: a family wants its courtyard under the sky)
      if (w.shape === 'hole') { if (w.b.clear && G.overlap(w.poly, g.foot)) return no('Over ' + theName(w.label) + ', no panels above it', 0, 'clear'); if (low && (w.b.cover || 'tattar') === 'open' && G.overlap(w.poly, g.foot)) return no('Over the duct opening, which has no cover', 0, 'item'); continue; }
      if (low) { if (G.overlap(w.poly, G.inset(g.foot, -margin) || g.foot)) return no((G.overlap(w.poly, g.foot) ? 'Overlaps ' : 'Too close to ') + theName(w.label), 0, 'item'); continue; }
      if (!w.k.room || g.t.raise === false) continue;
      const vmin = lowest(w);
      if (vmin == null) continue;
      const need = w.z1 + (w.par ? w.par.h : 0) + roomClear - under(g, vmin, 0);
      if (need > dz) dz = need;
      res.over.push(w);
    }
    if (dz > MAX_LIFT) return no('Too high to pass over ' + (res.over[0] ? theName(res.over[0].label) : 'the room'), dz - MAX_LIFT, 'item');
    res.dz = Math.max(0, Math.round(dz));
    if (!low) for (const w of obs) {
      if (w.shape === 'zone' || w.shape === 'hole') continue;
      const vmin = lowest(w);
      if (vmin == null) continue;
      const top = w.z1 + (w.par ? w.par.h : 0);
      const short = top + (w.k.room ? roomClear : clear) - under(g, vmin, res.dz);
      if (short > 0.5) return no('Too low over ' + theName(w.label) + ': ' + Math.round(short) + ' mm short', short, 'item');
    }
    res.sunless = overHeater(g, obs);
    // 3. the legs
    const L = legs(g, obs, res.dz);
    if (!L.ok) return no('A column is on ' + (L.bad ? theName(L.bad.label) : 'the edge of an object'), 0, 'leg');
    res.legs = L;
    // 6.14: no leg on a chajja under a parapet on its edge (a cantilever)
    const cant = onChajja(Sf, L.list.filter((x) => !x.on).map((x) => ({ pts: [[x.x, x.y]], name: 'A column' })));
    if (cant) return no(cant.name + ' is on the sunshade of ' + theWall(Sf, cant.i) + ', ' + Math.round(cant.d) + ' mm beyond the wall below it: a cantilever', cant.d, 'leg');
    // 4. our other tables on the same roof; existing panels there (6.3.2) with the clearance round objects
    for (const o of ourOthers || []) {
      if (o.on !== g.on) continue;
      if (o.ours === false) { if (G.overlap(theirSpace(o, S), g.foot)) return no('Over the existing panels', 0, 'table'); continue; }
      if (G.overlap(G.inset(o.foot, -100) || o.foot, g.foot)) return no('Overlaps ' + (o.name || 'another table'), 0, 'table');
    }
    // 5. 6.18.2: the clearance of an overhead power line
    const ln = lineCheck(g, W);
    if (ln) return no(ln.why, ln.mm, 'line');
    res.ok = true;
    return res;
  }
  // the end of the part in use nearer than 300 mm: { d, word }, said on the card
  const nearEnd = (plan, g, fit) => { const x = g.surf && g.surf.use ? endsOf(Object.assign({}, g, { fit }))[0] : null; return x && x.d < 300 ? { d: Math.max(0, x.d), word: RP.plan.endWord(plan) } : null; };

  /* ---------- a table of the prefabricated kit ---------- */
  /* its columns: fixed by the kit, a civil block under each; F1, F2.. the front ones from the left
     seen from the low edge, R1, R2.. the rear ones (B1, B2.. until 6.16.0) */
  function kitLegs(g) {
    const kg = g.kg, cv = kg.civil, f = kg.kit.frame, out = [];
    kg.us.forEach((su, i) => {
      for (const [v, top, len, front] of [[kg.vF, kg.colTopF, kg.colF, true], [kg.vB, kg.colTopB, kg.colB, false]]) {
        const xy = g.at(su, v);
        out.push({ x: xy[0], y: xy[1], su, v, z0: g.base + kg.base, z1: g.base + top, len, on: null, onLabel: null, civil: cv.h > 0, front, name: (front ? 'F' : 'R') + (i + 1), blockL: cv.l, blockW: cv.w, blockH: cv.h, sq: G.rect(xy[0], xy[1], cv.l, cv.w, g.a) });
      }
    });
    return { ok: true, list: out, pairs: kg.us.length };
  }
  const legWord = (l) => (l.front ? 'Front' : 'Rear') + ' block ' + l.name.slice(1);

  /* 6.11: a tank (or a tank on a stand) and the air vent pipe: round things measured by their true circles */
  const roundThing = (w) => w.kind === 'tank' || w.kind === 'stand' || w.kind === 'pipe';
  function circleGap(sq, w) {
    const c = w.c, r = (w.b.d || 1000) / 2;
    return (G.inPoly(sq, c[0], c[1]) ? -G.distToPoly(sq, c) : G.distToPoly(sq, c)) - r;
  }
  /* 7.0.0 (the first improvement round: block R3 stood 10 mm from the headroom, F1 at 0 from the solar water heater, and nobody was told): the least room beside a civil block of a table that fits, to the
     parapets and edges of its roof and to what stands on it: { d, leg, to } in mm, or null when it is `most` or more. Tanks and pipes have a rule of their own (near), what is easily moved does not count */
  const ROOM = 50, TAPE = 20;      // Auto looks for 50 where it costs no units; said below what a tape can be off (Site measurement: ±20). Claude's numbers, open points
  function roomOf(g, W, most) {
    const Sf = g.surf, legs = g.kg && ((g.fit && g.fit.legs) || kitLegs(g)), q = Sf && Sf.inner, lim = most == null ? ROOM : most;
    if (!legs || !q || Sf.shape !== 'prism') return null;
    let best = null, steel = false;   // steel: its steel stands within that room of something too
    const take = (d, leg, to) => { if (d < lim && (!best || d < best.d - 0.01)) best = { d: Math.max(0, d), leg: leg.name, to }; }, same = q.length === Sf.poly.length;
    const walls = q.map((_, i) => (Sf.cont && Sf.cont[i] ? null : { i, e: G.edge(q, i) })).filter(Boolean);
    let things = null;
    // (and the line where the part in use ends: for its blocks and its steel)
    const ends = useEnds(Sf);
    for (const { i, e } of ends) { const d = Math.min(...(g.steelFoot || g.foot).map((v) => inward(v, e))); if (d < lim) take(d, { name: 'steel' }, { end: i }); }
    for (const leg of legs.list) {
      const sq = leg.sq, r = Math.hypot(leg.blockL, leg.blockW) / 2 + lim;
      for (const { i, e } of ends) take(Math.min(...sq.map((v) => inward(v, e))), leg, { end: i });
      for (const { i, e } of walls) if (G.distSeg([leg.x, leg.y], e.a, e.b) < r) take(Math.min(...sq.map((v) => G.distSeg(v, e.a, e.b)), G.distToPoly(sq, e.a)), leg, same ? { wall: i } : { edge: 1 });
      if (!things) things = obstacles(g, W, 320).filter((w) => !roundThing(w) && !w.round && w.shape !== 'zone' && w.shape !== 'sheet' && w.shape !== 'tree' && !RP.plan.soft(w) && w.z0 < g.base + Math.max(100, leg.blockH));
      for (const w of things) if (w.poly && G.distToPoly(w.poly, [leg.x, leg.y]) < r) take(G.polyDist(w.poly, sq), leg, { id: w.id, label: w.label });
    }
    /* 7.0.0 (the second improvement round: purlins of 3,630 in the 3,700 beside a headroom, "Fits", and no table there once the headroom was 80 wider than typed): the same for its steel and glass, to what
       rises beside them on the roof: a headroom, a room, a tank on a stand. What they pass over or under is no neighbour of theirs. leg: 'steel' */
    const foot = g.steelFoot || g.foot, dv = g.Dv / 2, inV = (v) => Math.max(-dv, Math.min(dv, v));
    for (const w of obstacles(g, W, 320)) {
      if (!w.poly || w.shape === 'zone' || w.shape === 'hole' || w.shape === 'tree' || (w.b && (w.b.att || w.b.mount === 'par'))) continue;
      const lv = w.poly.map((q) => g.local(q)[1]), a = inV(Math.min(...lv)), b = inV(Math.max(...lv));
      if (w.z1 + (w.par ? w.par.h : 0) <= lowOver(g, a, b) || w.z0 >= glassTop(g, b, 0) || G.overlap(w.poly, foot)) continue;
      const d = G.polyDist(w.poly, foot); if (d < lim) steel = true;
      take(d, { name: 'steel' }, { id: w.id, label: w.label });
    }
    return best && Object.assign(best, { steel });
  }
  /* 7.0.0 (the same review: Auto put the steel 150 mm over the parapet between two row houses, "Fits", "Overhang: None"): the building that stands against wall i of a roof, as high as it or higher: { id, label }
     or null. A table over that parapet is a matter between two owners: Auto takes such a place last, and it is told on the card, at Share, in the document and on the customer's page */
  function adjoins(W, Sf, i) {
    const m = W.adjoined || (W.adjoined = new Map()), key = Sf.id + ':' + i;
    if (!m.has(key)) {
      const e = G.edge(Sf.poly, i), p = (s, d) => [e.a[0] + e.d[0] * s + e.n[0] * d, e.a[1] + e.d[1] * s + e.n[1] * d], strip = e.len > 600 ? [p(200, 20), p(200, 170), p(e.len - 200, 170), p(e.len - 200, 20)] : null;
      const w = strip && (W.roots || []).find((x) => !x.own && x.kind === 'neighbour' && x.poly && x.z1 + (x.par ? x.par.h : 0) > Sf.top - 500 && G.overlap(x.poly, strip));
      m.set(key, w ? { id: w.id, label: w.label } : null);
    }
    return m.get(key);
  }
  // what a place over a wall costs the search, in panels a year: little over a wall of our own; a quarter of a panel over our half of one that is shared, half a panel past its middle (Claude's numbers, open
  // points), a little less the less it is past it: so the search finds the way back
  const OVER = 0.05, HALF = 0.25, SHARED = 0.5, wallCost = (fit) => ((fit && fit.walls) || []).reduce((a, x) => a + (x.by ? SHARED * (0.7 + 0.3 * Math.min(1, x.over / 300)) : x.half ? HALF : OVER), 0);
  /* can that table stand up to 100 mm to a side, with 20 mm or more round every block, as fit as now */
  function shiftable(plan, g, W, S, tables) {
    const others = (tables || []).filter((x) => x.id !== g.id);
    for (const d of [20, 40, 60, 100]) for (const [a, b] of [[0, 1], [0, -1], [1, 0], [-1, 0], [0.7, 0.7], [-0.7, 0.7], [0.7, -0.7], [-0.7, -0.7]]) {
      const q = g.at(a * d, b * d), g1 = movedTo(g, Math.round(q[0]), Math.round(q[1])), fit = fits(plan, g1, W, S, others);
      if (fit.ok && !(fit.out && fit.out.length > ((g.fit && g.fit.out) || []).length) && !(fit.near && fit.near.length) && !(fit.sunless && fit.sunless.length) && !roomOf(Object.assign({}, g1, { fit }), W, TAPE - 0.5)) return true;
    }
    return false;
  }
  /* is a kit table fit to build where it is: { ok, why, mm, kind, legs, over (things it stands over),
     walls: [{ i, over, above }] (walls its glass passes over), out: [{ i, mm, above }] (glass past
     the outside of the house: allowed by nothing but the geometry, and always told) } */
  function checkKit(plan, g, W, S, ourOthers) {
    const res = { ok: false, why: '', mm: 0, dz: 0, over: [], legs: null, walls: [], out: [], kind: '' };
    const no = (why, mm, kind) => { res.why = why; res.mm = Math.round(mm || 0); res.kind = kind || 'wall'; return res; };
    const Sf = g.surf, kg = g.kg;
    if (!Sf) return no('Not on a roof');
    if (Sf.shape !== 'prism') return no('Panels are placed on flat roofs only');
    if (noPanels(Sf)) return no(noPanels(Sf), 0, 'roof');
    const L = kitLegs(g);
    res.legs = L;
    if (kg.bad) return no(kg.bad, 0, 'kit');
    const clear = S.clearance != null ? S.clearance : 150, steelClear = S.steelClear != null ? S.steelClear : 50;
    const gapW = plan.solar.wallGap != null ? plan.solar.wallGap : S.wallGap;
    const poly = Sf.poly, inner = Sf.inner, n = poly.length, same = inner.length === n;
    const wallH = (i) => (Sf.par && Sf.par.edges[i] ? Sf.par.edges[i].h : 0);
    // 1. every civil block on the slab, inside the walls
    for (const leg of L.list) {
      let worst = null;
      for (const q of leg.sq) {
        if (G.inPoly(inner, q[0], q[1])) continue;
        let best = null;
        for (let i = 0; i < inner.length; i++) { const e = G.edge(inner, i), d = G.distSeg(q, e.a, e.b); if (!best || d < best.d) best = { d, i }; }
        if (!worst || best.d > worst.d) worst = best;
      }
      if (worst && worst.d > 1) return no(legWord(leg) + ' is ' + mmT(worst.d) + ' mm ' + (same && wallH(worst.i) > 0 ? 'on ' : 'off the roof at ') + theWall(Sf, worst.i), worst.d, 'leg');
    }
    // 1a. 7.0.0: the parapet clearance typed for this plan (not at a side where the roof goes on)
    const free = keptFree(plan, 'wallGap');
    if (free) {
      const pts = L.list.reduce((a, leg) => a.concat(leg.sq), (g.steelFoot || g.foot).concat(g.foot));
      let worst = null;
      for (let i = 0; i < inner.length; i++) {
        if (Sf.cont && Sf.cont[i]) continue;
        const e = G.edge(inner, i);
        for (const q of pts) { const s = inward(q, e), t = (q[0] - e.a[0]) * e.d[0] + (q[1] - e.a[1]) * e.d[1]; if (t > -free && t < e.len + free && s < free - 0.5 && (!worst || s < worst.s)) worst = { s, i }; }
      }
      if (worst) return no((worst.s < -0.5 ? mmT(-worst.s) + ' mm over ' + theWall(Sf, worst.i) + ': ' : mmT(Math.max(0, worst.s)) + ' mm from ' + theWall(Sf, worst.i) + ': ') + mmT(free) + ' mm clearance needed', free - worst.s, 'clear');
    }
    // 1b. 6.14: where the parapet stands on the chajja edge, the strip past the wall below is a cantilever: no block on it
    const cant = onChajja(Sf, L.list.map((leg) => ({ pts: leg.sq, name: legWord(leg) })));
    if (cant) return no(cant.name + ' is on the sunshade of ' + theWall(Sf, cant.i) + ', ' + mmT(cant.d) + ' mm beyond the wall below it: a cantilever', cant.d, 'leg');
    // 1c. 7.0.0: inside the part of the roof that was mapped
    // (and its civil blocks: the last ones stood 40 mm past the line of a shared roof, under steel that ended 10 mm before it)
    const past = outsideUse(Sf, L.list.reduce((a, leg) => a.concat(leg.sq), (g.steelFoot || g.foot).slice()), plan);
    if (past) return no(past.why, past.mm, 'use');
    // 2. no block on a thing, a duct or a kept free area
    const apart = keptFree(plan, 'itemGap'), obs = obstacles(g, W, Math.max(320, apart + 100));
    for (const leg of L.list) for (const w of obs) {
      // 7.0.0: and the clearance typed for this plan, round what stands there (not what is easily moved, nor an area or an opening of the roof)
      if (apart && w.shape !== 'zone' && w.shape !== 'hole' && w.shape !== 'tree' && !(w.k.keep && w.round) && !RP.plan.soft(w)) {
        const d = roundThing(w) ? circleGap(leg.sq, w) : G.overlap(w.poly, leg.sq) ? -1 : G.polyDist(w.poly, leg.sq);
        if (d >= -0.5 && d < apart - 0.5) return no(legWord(leg) + ' is ' + mmT(Math.max(0, d)) + ' mm from ' + theName(w.label) + ': ' + mmT(apart) + ' mm needed', apart - d, 'clear');
      }
      // 6.11: a tank and its pipe by their true circles, to the mm (their outlines have 24 and 12 sides)
      if (roundThing(w)) { if (circleGap(leg.sq, w) < -0.5) return no(legWord(leg) + ' is on ' + theName(w.label), 0, 'leg'); continue; }
      // 6.18.2: a rainwater outlet keeps its surround clear of civil blocks (k.keep, to its rim)
      if (w.k.keep && w.round) {
        const d = circleGap(leg.sq, w);
        if (d < -0.5) return no(legWord(leg) + ' is on ' + theName(w.label), 0, 'leg');
        if (d < w.k.keep - 0.5) return no(legWord(leg) + ' is ' + mmT(Math.max(0, d)) + ' mm from ' + theName(w.label) + ': ' + mmT(w.k.keep) + ' mm needed', w.k.keep - d, 'leg');
        continue;
      }
      if (!G.overlap(w.poly, leg.sq)) continue;
      return no(legWord(leg) + ' is on ' + theName(w.label), 0, 'leg');
    }
    // 6.11: room to cast a block beside a tank or its air vent pipe (Bharat, 10 Dec: "15-20mm gap from the tank ...
    // then give warning till 0"): nearer than S.tankGap the table still fits, with a warning; Auto layout keeps it
    const gapT = S.tankGap != null ? S.tankGap : 20;
    res.near = [];
    for (const leg of L.list) for (const w of obs) {
      if (!roundThing(w)) continue;
      const d = circleGap(leg.sq, w);
      if (d < gapT - 0.5) res.near.push({ leg: leg.name, word: legWord(leg), w: w.id, label: w.label, d: Math.max(0, Math.round(d)) });
    }
    res.sunless = overHeater(g, obs);
    // 3. nothing in the way of the steel, and room above what stands under the table
    const f = kg.kit.frame;
    const rearLow = g.base + kg.colTopB - (kg.kit.rearTop || 200) - kg.rearRise;
    // 6.13.0: a type without rear or side bracing has nothing there to be in the way
    const rearStrip = kg.us.length > 1 && kg.kit.rearKind !== 'none' ? [g.at(kg.us[0], kg.vB - 30), g.at(kg.us[kg.us.length - 1], kg.vB - 30), g.at(kg.us[kg.us.length - 1], kg.vB + 100), g.at(kg.us[0], kg.vB + 100)] : null;
    const sideLow = kg.kit.sideKind === 'none' ? Infinity : g.base + kg.colTopB - f.side.colDown, sideV = kg.at(f.D + f.A / kg.cos - f.side.rafterBack, 0)[0];
    for (const w of obs) {
      if (w.shape === 'hole') { if (w.b.clear && G.overlap(w.poly, g.steelFoot)) return no('Over ' + theName(w.label) + ', no panels above it', 0, 'clear'); continue; }
      if (w.shape === 'zone') { if (!passOver(w, g) && G.overlap(w.poly, g.foot)) return no('Over ' + theName(w.label), 0, 'item'); continue; }
      const top = w.z1 + (w.par ? w.par.h : 0), name = theName(w.label), Name = name.charAt(0).toUpperCase() + name.slice(1);
      const part = G.clipConvex(G.ccw(w.poly), g.steelFoot);
      if (part.length >= 3 && Math.abs(G.area(part)) > 100) {
        let vmin = Infinity, vmax = -Infinity;
        for (const q of part) { const lv = g.local(q)[1]; vmin = Math.min(vmin, lv); vmax = Math.max(vmax, lv); }
        const lowSteel = lowOver(g, vmin, vmax), highGlass = glassTop(g, vmax, 0);
        if (top + clear <= lowSteel + 0.5) res.over.push(w);
        else if (w.z0 > g.base + 1 && w.z0 >= highGlass + clear - 0.5) res.under = (res.under || []).concat([w]);
        else if (top < lowSteel) return no('Too low over ' + name + ': ' + mmT(top + clear - lowSteel) + ' mm short', top + clear - lowSteel, 'item');
        else return no(Name + ' obstructs the structure: ' + mmT(top - g.base) + ' mm high, the steel there at ' + mmT(lowSteel - g.base) + ' mm', top + clear - lowSteel, 'item');
      }
      if (rearStrip && top + steelClear > rearLow && w.z0 < g.base + kg.colTopB && G.overlap(w.poly, rearStrip)) return no(Name + ' obstructs the rear bracing', 0, 'item');
      if (top + steelClear > sideLow && w.z0 < g.base + kg.colTopB) for (const su of kg.us) {
        const strip = [g.at(su - 40, sideV), g.at(su + 40, sideV), g.at(su + 40, kg.vB), g.at(su - 40, kg.vB)];
        if (G.overlap(w.poly, strip)) return no(Name + ' obstructs a side bracing', 0, 'item');
      }
    }
    // 4. the walls, each with its own height: over a wall only with room above it, else the wall gap
    for (let i = 0; i < n; i++) {
      const e = same ? G.edge(inner, i) : G.edge(poly, i);
      let h = wallH(i);
      let part = G.clipHalf(g.steelFoot, e.a, [-e.n[0], -e.n[1]], gapW);          // nearer than the wall gap, or past the wall
      part = G.clipHalf(part, e.a, [-e.d[0], -e.d[1]], gapW);
      part = G.clipHalf(part, e.b, e.d, gapW);
      if (part.length < 3 || Math.abs(G.area(part)) < 100) continue;
      const span = (pp) => { let a = Infinity, b = -Infinity; for (const q of pp) { const lv = g.local(q)[1]; a = Math.min(a, lv); b = Math.max(b, lv); } return [a, b]; };
      let sMin = Infinity;
      for (const q of part) sMin = Math.min(sMin, inward(q, e));
      const vs = span(part), low = lowOver(g, vs[0], vs[1]);
      // 6.11: a wall with sections of another height: the highest over the stretch the steel crosses
      if (Sf.par && Sf.par.edges[i] && Sf.par.edges[i].secs) {
        const eo = G.edge(poly, i);
        let a = Infinity, b = -Infinity;
        for (const q of part) { const sv = (q[0] - eo.a[0]) * eo.d[0] + (q[1] - eo.a[1]) * eo.d[1]; a = Math.min(a, sv); b = Math.max(b, sv); }
        h = RP.plan.parAt(Sf, i, a, b);
      }
      // over the wall itself (its thickness): what is lowest there
      const tW = Sf.par && Sf.par.edges[i] ? Sf.par.edges[i].t : 0;
      const strip = G.clipHalf(G.clipHalf(part, e.a, [-e.n[0], -e.n[1]], 0), e.a, e.n, Math.max(tW, 1));
      const lowWall = strip.length >= 3 ? lowOver(g, ...span(strip)) : low;
      const wallTop = g.base + h;
      if (h > 0 && low < wallTop + clear - 0.5) {
        if (sMin < -0.5) return no(cap(theWall(Sf, i)) + ' is too high to pass over: ' + mmT(wallTop + clear - low) + ' mm short', wallTop + clear - low, 'wall');
        return no((sMin < 1 ? 'Touches ' : 'Too close to ') + theWall(Sf, i) + ': ' + Math.round(Math.max(0, sMin)) + ' mm, ' + gapW + ' mm needed', gapW - sMin, 'wall');
      }
      // (by: the next house has a say in it. A wall between two houses is each one's up to its middle: 10 mm over it are over our half (half), said on the card and no reason for two tables in place of one)
      if (sMin < -0.5) { const next = adjoins(W, Sf, i), past = -sMin > ((Sf.par && Sf.par.t) || 0) / 2 + 0.5; res.walls.push({ i, over: Math.round(-sMin), above: Math.round(lowWall - wallTop), h, wall: theWall(Sf, i), by: past ? next : null, half: !!next && !past }); }
    }
    // 5. past the outside of the house: never over another building; elsewhere told, in mm (wall: the name of that wall of the house)
    const rootW = W.by.get(Sf.root) || Sf, housePoly = rootW.poly;
    let outMax = 0, outAt = -1;
    // 6.11: from the house's own outline, named by the house's wall (a table on a mumty at the edge of the house was
    // measured from the mumty: "685 mm at wall 2" where the glass passed wall 3 of the house by 535 mm)
    for (const q of g.steelFoot) {
      if (G.inPoly(poly, q[0], q[1]) || G.inPoly(housePoly, q[0], q[1])) continue;
      let best = null;
      for (let i = 0; i < housePoly.length; i++) {
        const e = G.edge(housePoly, i), d = G.distSeg(q, e.a, e.b), out = (q[0] - e.a[0]) * e.n[0] + (q[1] - e.a[1]) * e.n[1];
        if (!best || d < best.d - 0.5 || (d < best.d + 0.5 && out > best.out)) best = { d, i, out };
      }
      if (best && best.d > outMax) { outMax = best.d; outAt = best.i; }
    }
    if (outMax > 1) {
      const bb = G.bbox(g.steelFoot);
      for (const w of W.all || W.list) {
        if (w.own || w.shape === 'zone' || w.shape === 'tree' || w.kind === 'powerline' || !G.bbOverlap(w.bb, bb) || !G.overlap(w.poly, g.steelFoot)) continue;
        return no('Overhangs ' + RP.plan.theName(w.label), outMax, 'neighbour');
      }
      const wl = rootW === Sf ? res.walls.find((x) => x.i === outAt) : null;
      res.out.push({ i: outAt, mm: Math.round(outMax), above: wl ? wl.above : null, wall: theWall(rootW, outAt) });
    }
    // 6. our other tables on the same roof: no steel or glass crossing; existing panels there (6.3.2)
    // keep the clearance round objects
    for (const o of ourOthers || []) {
      if (o.on !== g.on) continue;
      if (o.ours === false) { if (G.overlap(theirSpace(o, S), g.steelFoot)) return no('Over the existing panels', 0, 'table'); continue; }
      if (G.overlap(o.steelFoot || o.foot, g.steelFoot)) return no('Overlaps ' + (o.name || 'another table'), 0, 'table');
    }
    // 7. 6.18.2: the clearance of an overhead power line
    const ln = lineCheck(g, W);
    if (ln) return no(ln.why, ln.mm, 'line');
    res.ok = true;
    return res;
  }
  /* 6.3.2: the space existing panels take on a roof: their glass and the clearance round objects */
  const theirSpace = (o, S) => G.inset(o.foot, -((S && S.itemGap) || 300)) || o.foot;
  /* 7.0.0 (the third improvement round: the time of a layout): the two reasons a place is mostly refused for, asked before all the rest: another table stands there, or it is past the end of the area in
     use. g0: the table; others: what stands on the roof already. Gives (cx, cy) => true where it certainly cannot stand with its middle there; all other places are left to the full check, so the
     layouts are the same. On an open terrace of a society 930,000 of a million places were another table's, each found out in full */
  function refused(g0, others, S) {
    const c0 = [g0.t.cx, g0.t.cy], foot = g0.steelFoot || g0.foot, rel = foot.map((q) => [q[0] - c0[0], q[1] - c0[1]]), box = (q) => Array.isArray(q) && q.length === 4;
    const reach = (pts, n) => { let lo = Infinity, hi = -Infinity; for (const q of pts) { const d = q[0] * n[0] + q[1] * n[1]; if (d < lo) lo = d; if (d > hi) hi = d; } return [lo, hi]; };
    // two rectangles that lie over each other by more than SURE along each of their four directions share a piece of the roof
    const SURE = 20, dirs = (q) => [G.edge(q, 0).n, G.edge(q, 1).n], own = box(rel) ? dirs(foot) : null;
    const tables = !own ? [] : (others || []).filter((o) => o.on === g0.on && o.foot).map((o) => (o.ours === false ? (g0.kg ? theirSpace(o, S) : null) : (g0.kg ? o.steelFoot : null) || o.foot)).filter(box)
      .map((q) => own.concat(dirs(q)).map((n) => { const a = reach(q, n), b = reach(rel, n); return [n[0], n[1], a[0] - b[1] + SURE, a[1] - b[0] - SURE]; }));
    const pts = g0.kg ? kitLegs(g0).list.reduce((a, l) => a.concat(l.sq), foot.slice()) : g0.foot, ends = useEnds(g0.surf).map(({ e }) => [e.n[0], e.n[1], e.a[0] * e.n[0] + e.a[1] * e.n[1] - reach(pts.map((q) => [q[0] - c0[0], q[1] - c0[1]]), e.n)[1] + 1.01]);
    return (cx, cy) => {
      for (const e of ends) if (cx * e[0] + cy * e[1] > e[2]) return true;
      next: for (const l of tables) { for (const x of l) { const d = cx * x[0] + cy * x[1]; if (d <= x[2] || d >= x[3]) continue next; } return true; }
      return false;
    };
  }
  /* the right check for the table: the kit's, or the cut structure's */
  const fits = (plan, g, W, S, others) => (g.kg ? checkKit(plan, g, W, S, others) : check(plan, g, W, S, others));
  /* the fit of a kit table in a few words: "Fits. Panels overhang the front wall by 710 mm, clearance 1,282 mm" */
  function fitText(g) {
    const f = g.fit;
    if (!f) return '';
    if (!f.ok) return f.why;
    // (the line to the other owner of the roof, where the table comes near it)
    return fitWord(f) + (f.end ? ', ' + mmT(f.end.d) + ' mm to the ' + f.end.word : '');
  }
  function fitWord(f) {
    if (f.sunless && f.sunless.length) return 'Over the solar water heater, which needs direct sun';
    if (f.out && f.out.length) { const o = f.out[0]; return 'Fits. Panels overhang ' + o.wall + ' by ' + mmT(o.mm) + ' mm' + (o.above != null ? ', clearance ' + mmT(o.above) + ' mm' : ''); }
    if (f.walls && f.walls.length) { const o = f.walls.slice().sort((a, b) => (b.by ? 1 : 0) - (a.by ? 1 : 0))[0]; return 'Fits. Panels extend ' + mmT(o.over) + ' mm over ' + o.wall + (o.by ? ', where ' + theName(o.by.label) + ' adjoins' : '') + ', clearance ' + mmT(o.above) + ' mm'; }
    if (f.dz) return 'Lifted ' + mmT(f.dz) + ' mm to pass over ' + f.over.map((w) => theName(w.label)).join(' and ');
    return 'Fits';
  }

  /* 6.5: the least the columns of a kit table that does not fit must be lengthened for it to fit where it
     stands (in steps of 50, with no glass past the house), or null when longer columns do not help (a
     block off the roof, another table in the way) */
  function raiseToFit(plan, g, W, S, others) {
    if (!g || !g.kg || (g.fit && g.fit.ok) || g.kg.bad) return null;
    const cur = extraOf(plan, g.t);
    for (let add = 50; add <= 1500 && cur + add <= K.ADJUST.max; add += 50) {
      const g2 = shape(plan, Object.assign({}, g.t, { extra: cur + add }), W);
      const f = checkKit(plan, g2, W, S, others);
      if (f.ok && !(f.out && f.out.length)) return add;
      // a block off the roof or on a thing stays so at any height
      if (!f.ok && (f.kind === 'leg' || f.kind === 'table' || f.kind === 'kit' || f.kind === 'neighbour' || f.kind === 'use' || f.kind === 'roof' || f.kind === 'clear')) return null;
    }
    return null;
  }
  /* the other tables a table is checked against: our tables, and existing panels on its roof */
  const othersOf = (all, g) => all.filter((o) => o !== g && o.id !== g.id && (o.ours || o.on === g.on));

  /* every table of the plan, shaped and checked */
  function build(plan, W, S) {
    const all = plan.tables.map((t) => shape(plan, t, W));
    all.forEach((g, i) => { g.name = (g.ours ? 'Table ' : 'Existing panels ') + (all.filter((x) => x.ours === g.ours).indexOf(g) + 1); g.index = i; });
    for (const g of all) {
      // our other tables, and existing panels on the same roof (6.3.2)
      const others = g.ours ? othersOf(all, g) : [];
      g.fit = g.ours ? (g.kg ? checkKit(plan, g, W, S, others) : check(plan, g, W, S, others)) : { ok: true, dz: 0, over: [], legs: null };
      if (g.ours && g.fit.ok) g.fit.end = nearEnd(plan, g, g.fit);
      if (g.kg && !g.ours) g.fit.legs = kitLegs(g);
      else if (!g.ours) { const obs = obstacles(g, W, 0); const L = legs(g, obs, 0); g.fit.legs = L.ok ? L : { list: [] }; }
      const dz = g.fit.dz || 0;
      g.dz = dz;
      // the lowest and the highest point of the glass above the roof
      g.front = g.kg ? g.kg.lowEdge : (g.t.front || 0) + dz;
      g.back = g.kg ? g.kg.topEdge : (g.t.back || 0) + dz;
      if (g.kg) g.steel = K.members(g.kg);
      g.panels = panels(g, dz);
      g.count = g.panels.filter((p) => !p.skip).length;
      g.kw = (g.count * (plan.solar.watt || 580)) / 1000;
      g.legs = g.fit.legs ? g.fit.legs.list : [];
      if (!g.legs.length && g.fit.ok === false) { const L = g.kg ? kitLegs(g) : legs(g, [], dz); g.legs = L.list; }
    }
    return all;
  }

  /* a new table of our system with the plan's structure */
  function makeTable(plan, on, at, az, rows, cols, size) {
    const st = plan.solar.structure, base = { id: RP.plan.newId(plan, 't'), ours: true, on, cx: Math.round(at[0]), cy: Math.round(at[1]), az: Math.round((az || 0) * 10) / 10 };
    if (st.kind === 'prefab') return Object.assign(base, { size: size || sizesOf(plan)[0] || '2x3', skip: [] });
    return Object.assign(base, { rows: rows || st.rows || 2, cols: cols || 2, portrait: st.portrait, skip: [], front: st.front, back: st.back, kind: st.kind });
  }
  /* the table sizes of the plan's steel set that carry its panel, smallest first: ['2x3', '2x4', '2x5'] */
  function sizesOf(plan) {
    const kit = plan.solar.kit || K.KIT, st = plan.solar.structure || {};
    return K.setSizes(kit, st.set).filter((k) => K.across(kit, k, plan.solar.W) > 0).sort((a, b) => K.slots(kit, a, plan.solar.W) - K.slots(kit, b, plan.solar.W));
  }
  const panelsWanted = (plan) => {
    const tg = plan.solar.target;
    if (!tg) return Infinity;
    if (tg.panels) return Math.max(1, Math.round(tg.panels));
    if (tg.kw) return Math.max(1, Math.ceil((tg.kw * 1000) / (plan.solar.watt || 580) - 1e-9));
    return Infinity;
  };

  /* 6.14.2, in the engine since 6.14.3: the parts list of a plan, worked out from its own copy of its type: each table of
     the kit by its sets with its own column height adjustment and civil block, the side bracing as long as that table's
     frame makes it, the concrete as the blocks' volume. The weight counts the steel and the base plates. */
  function partsOf(p, res) {
    const kit = (p.solar.kit || K.KIT), gs = ((res && res.ours) || []).filter((g) => g.kg && g.size);
    if (!gs.length || !kit.parts) return null;
    const f = kit.frame, parts = kit.parts, rows = [], C = RP.prof;
    const kgOf = (q, len, n) => (q && C.KINDS[q.kind] ? (C.kgm(q.kind, q.d) * len * n) / 1000 : 0);
    const coat = (q) => (q ? RP.types.coatShort(q.coat) : '');
    const add = (k, label, q, n, len) => { if (!n) return; const r = rows.find((x) => x.k === k && x.len === len && x.label === label); if (r) { r.n += n; r.kg += kgOf(q, len, n); } else rows.push({ k, label, code: q && C.KINDS[q.kind] ? C.code(q.kind, q.d) : '', coat: coat(q), n, len, kg: kgOf(q, len, n) }); };
    const boms = [];
    for (const g of gs) {
      const extra = extraOf(p, g.t), b = K.bom(kit, g.size, { panels: g.count, civil: g.kg.civil, extra });
      boms.push(b);
      for (const [len, n] of Object.entries(b.columns)) add('column', 'Columns', parts.column, n, Number(len));
      add('rafter', 'Rafters', parts.rafter, b.rafters, f.rafter);
      for (const [len, n] of Object.entries(b.purlins)) add('purlin', 'Purlins', parts.purlin, n, Number(len));
      if (b.side && kit.sideKind !== 'none') {
        const k = g.kg, q = k.at(f.D + f.A / k.cos - f.side.rafterBack, -f.rafterDeep / 2);
        add('side', 'Side bracing', parts.side, b.side, Math.round(Math.hypot(q[0] - k.vB, q[1] - (k.colTopB - f.side.colDown))));
      }
      for (const [len, n] of Object.entries(b.rear)) add('rear', 'Rear bracing', parts.rear, n, Number(len));
    }
    const sum = K.bomSum(boms), pl = parts.plate || { l: f.plate[0], w: f.plate[1], t: f.plate[2], coat: 'hdg' }, B = parts.bolts || {};
    const steelKg = rows.reduce((a, r) => a + r.kg, 0), plateKg = (pl.l * pl.w * pl.t * C.STEEL) / 1e9;
    rows.sort((a, b) => ['column', 'rafter', 'purlin', 'side', 'rear'].indexOf(a.k) - ['column', 'rafter', 'purlin', 'side', 'rear'].indexOf(b.k) || a.len - b.len);
    const steel = rows.reduce((a, r) => a + r.n, 0);
    rows.push({ k: 'plate', label: 'Base plates', code: pl.l + ' × ' + pl.w + ' × ' + pl.t, coat: coat(pl), n: sum.plates, len: 0, kg: plateKg * sum.plates });
    rows.push({ k: 'anchors', label: (RP.types.ANCHOR[(parts.anchors || {}).kind] || 'Anchors'), code: (kit.anchors || 0) + ' a plate', coat: '', n: sum.anchors, len: 0, kg: 0 });
    rows.push({ k: 'bolts', label: 'Bolts ' + (B.frame || 'M10'), code: B.grade || '', coat: '', n: sum.m10, len: 0, kg: 0 });
    rows.push({ k: 'bolts', label: 'Bolts ' + (B.panel || 'M8'), code: B.grade || '', coat: '', n: sum.m8, len: 0, kg: 0 });
    const cv = gs[0].kg.civil;
    rows.push({ k: 'blocks', label: 'Civil blocks', code: cv.l + ' × ' + cv.w + ' × ' + cv.h, coat: 'Concrete', n: sum.blocks, len: 0, kg: 0 });
    return { rows, kg: steelKg + plateKg * sum.plates, steel, plates: sum.plates, anchors: sum.anchors, bolts: sum.m10 + sum.m8, blocks: sum.blocks, concrete: sum.concrete, spare: sum.spare, civil: cv, tables: gs.map((g) => g.name + ', ' + K.setName(g.size)) };
  }

  /* 6.17.0 (the eighth paper, rules A1 to A6): the layout is automatic and follows the person. A table the person
     placed (moved, turned, a typed distance) or set (its column height, the panels it carries) is locked: t.locked
     'pos' or 'set'. Every layout keeps a locked table and lays the rest out round it. solar.mode stays in the plan as
     a copy for saved plans and Arka: 'hand' while a table of ours is locked. */
  const syncMode = (plan) => { plan.solar.mode = (plan.tables || []).some((t) => t.ours !== false && t.locked) ? 'hand' : 'auto'; return plan.solar.mode; };
  const lock = (plan, t, how) => {
    if (t && t.ours !== false) t.locked = how === 'set' && t.locked === 'pos' ? 'pos' : how || 'pos';
    syncMode(plan);
  };
  const unlock = (plan, ids) => { for (const t of plan.tables || []) if (t.ours !== false && (!ids || ids.includes(t.id))) delete t.locked; syncMode(plan); };
  /* the panels a table of ours carries, without building it */
  const carried = (plan, t) => {
    const kit = plan.solar.kit || K.KIT;
    const n = t.size ? K.slots(kit, t.size, plan.solar.W) : Math.max(1, t.rows | 0) * Math.max(1, t.cols | 0);
    return n - new Set((t.skip || []).filter((i) => i >= 0 && i < n)).size;
  };
  const panelsOn = (plan) => (plan.tables || []).filter((t) => t.ours !== false).reduce((a, t) => a + carried(plan, t), 0);
  /* what the person does to the tables sets the size: a table added, copied, deleted, its size changed, a panel added
     or removed. The size becomes the panels on the roof, and the sets those of the tables, so that the next layout
     makes the same tables. A site-cut system has no sets: its tables are locked as they stand. */
  function sizeFromTables(plan) {
    const ours = (plan.tables || []).filter((t) => t.ours !== false), n = panelsOn(plan), so = plan.solar;
    if (!ours.length) { delete so.sets; syncMode(plan); return n; }
    const kw = so.target && so.target.kw ? panelsWanted(plan) : 0;
    // a size in kW stays as it is while the tables carry its panels: 6 kW of 580 W is 11 panels
    if (!(so.target && so.target.kw && kw === n)) so.target = { panels: n };
    if (so.structure.kind === 'prefab' && ours.every((t) => t.size)) so.sets = ours.map((t) => t.size);
    else { delete so.sets; for (const t of ours) if (!t.locked) t.locked = 'pos'; }
    syncMode(plan);
    return n;
  }

  RP.solar = { theirNew, holdIn, refused, adjoins, wallCost, SHARED, roomOf, endsOf, endName, shiftable, ROOM, TAPE, heaters, dishes, glassOf, darkOf, doors, shuts, partsOf, STRUCTURES, MAX_SPAN, CIVIL, UNDER, shape, movedTo, panels, under, glassTop, obstacles, legs, check, kitLegs, checkKit, lowOver, fits, fitText, build, makeTable, sizesOf, panelsWanted, usedSlots, dims, extraOf, raiseToFit, othersOf, syncMode, lock, unlock, carried, panelsOn, sizeFromTables };
  if (typeof module !== 'undefined' && module.exports) module.exports = RP.solar;
})(typeof globalThis !== 'undefined' ? globalThis : this);

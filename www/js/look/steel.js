/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved.
   Developed by Shravan Chaudhary for ST Green Energy, Agra. Proprietary software:
   not for copying or redistribution without his written permission. */
/* 6.21.0, the look (Bharat, 26 Dec: "Real thickness, bevels, joints, clamps, bolts, legs, base plates and wiring on the mounting
   structure"): what scene.js does not draw of a table from the plan. The members, the plates, the bolts and the clamps are there, each at
   its true size. Here: the bevelled edge of a cast civil block, and the wiring of the strings on the structure: two black solar
   cables clipped along the back purlin, and a grey conduit (pipe: its own list) down one back column into the floor. For the eye only (open point 580): the
   route of the cables on the roof is the Electrical layout's, so nothing of it is drawn here beyond the column's foot. */
(function (root) {
  const RP = root.RP || (root.RP = {}); RP.look = RP.look || {};
  const ST = (RP.look.steel = {});
  // mm: the bevel of a civil block; a cable's radius, the two apart, a clip every, how far it hangs between two; the conduit's radius
  const N = (ST.N = { bevel: 14, cable: 3.4, apart: 11, clip: 620, sag: 9, conduit: 12.5, saddle: 700, sleeve: [27, 46] });

  /* a cast block with its upper edges bevelled, in place of boxAt(x, y, z0, sx, sy, sz, a): inside the same box */
  ST.block = function (x, y, z0, sx, sy, sz, a, K) {
    const T = K.T, c = Math.min(N.bevel, sx * 0.1, sy * 0.1, sz * 0.2), X = sx / 2, Y = sy / 2, ca = Math.cos(a || 0), sa = Math.sin(a || 0), pos = [], nor = [];
    const V = (u, v, z) => [(x + u * ca - v * sa) / 1000, z / 1000, -(y + u * sa + v * ca) / 1000];
    const quad = (p, n) => { const q = p.map((s) => V(...s)), l = Math.hypot(...n), m = [(n[0] * ca - n[1] * sa) / l, n[2] / l, -(n[0] * sa + n[1] * ca) / l]; for (const k of [0, 1, 2, 0, 2, 3]) { pos.push(...q[k]); nor.push(...m); } };
    const C = [[-X, -Y], [X, -Y], [X, Y], [-X, Y]], D = [[-X + c, -Y + c], [X - c, -Y + c], [X - c, Y - c], [-X + c, Y - c]], n = [[0, -1], [1, 0], [0, 1], [-1, 0]], zc = z0 + sz - c, z1 = z0 + sz;
    for (let k = 0; k < 4; k++) {
      const j = (k + 1) % 4;
      quad([[...C[k], z0], [...C[j], z0], [...C[j], zc], [...C[k], zc]], [n[k][0], n[k][1], 0]);
      quad([[...C[k], zc], [...C[j], zc], [...D[j], z1], [...D[k], z1]], [n[k][0], n[k][1], 1]);
    }
    quad(D.map((q) => [...q, z1]), [0, 0, 1]);
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3));
    return g;
  };

  /* the wiring of one table of ours, added to the list of its black parts (junction boxes, leads, connectors): no draw call more.
     P(u, v, z): a point of the table in the plan, mm; box(c, X, Y, Z, sx, sy, sz): a small box turned with the table */
  ST.wires = function (g, list, K, P, box, set, pipe) {
    const kg = g.kg, T = K.T, f = kg && kg.kit && kg.kit.frame, TY = RP.types;
    if (!kg || !f || !f.E || !f.E.length || !kg.us || !kg.us.length || !(g.cols > 0)) return;
    const V = K.V, U = [g.u[0], g.u[1], 0], Vd = [g.v[0], g.v[1], 0], Up = [0, 0, 1], e = f.E[f.E.length - 1], wide = Math.max(24, TY.widthOf(TY.partsOf(kg.kit, set).purlin) * 0.36);
    // along the front side of the back purlin, half way up it
    const q = kg.at(e - wide - 10, Math.max(12, (f.hat.h || 40) * 0.45)), from = -g.Wu / 2 + Math.min(300, g.Wu * 0.08), us = kg.us, uc = us[us.length - 1], to = uc - 60;
    const tube = (pts, r, seg, sides, to) => { const t = new T.TubeGeometry(new T.CatmullRomCurve3(pts.map((p) => V(...P(p)))), seg, r / 1000, sides, false).toNonIndexed(); t.deleteAttribute('uv'); (to || list).push(t); };
    if (!(to - from > 500)) return;
    const n = Math.max(1, Math.round((to - from) / N.clip)), at = (k) => from + ((to - from) * k) / n;
    for (const s of [-1, 1]) {
      const z = q[1] + (s * N.apart) / 2, pts = [];
      for (let k = 0; k <= n; k++) { pts.push([at(k), q[0], z]); if (k < n) pts.push([(at(k) + at(k + 1)) / 2, q[0] - 2, z - N.sag * (0.7 + 0.3 * Math.sin(k * 2.3 + s))]); }
      // and round the corner to the mouth of the conduit
      pts.push([to + 34, q[0] - 6, z - 24]);
      tube(pts, N.cable, pts.length * 2, 5);
    }
    for (let k = 0; k <= n; k++) list.push(box(P([at(k), q[0] + 2, q[1]]), U, Vd, Up, 12, 12, 30));
    // the conduit on the front face of the last back column, from under the purlin into the floor beside its block
    const col = (g.steel || []).filter((s) => s.type === 'column' && Math.abs(s.a[0] - uc) < 5).sort((a, b) => b.a[1] - a.a[1])[0];
    if (!col) return;
    const deep = (s) => (s && s.h) || 60, block = (g.steel || []).find((s) => s.type === 'block' && Math.abs(s.a[0] - uc) < 5 && Math.abs(s.a[1] - col.a[1]) < 5), v = col.a[1] - Math.max(30, deep(col) / 2) - N.conduit - 2;
    const top = Math.min(q[1] - 40, col.b[2] - 60), foot = block ? block.b[2] : col.a[2], out = block ? block.a[1] - block.h / 2 - N.conduit - 6 : v, floor = block ? block.a[2] : foot;
    if (!(top - foot > 250)) return;
    tube([[to + 34, q[0] - 6, q[1] - 24], [uc - 8, (q[0] + v) / 2, top + 14], [uc, v, top - 40]], N.conduit * 0.8, 8, 8, pipe);
    if (block && out < v - 5) { tube([[uc, v, top], [uc, v, foot + 160]], N.conduit, 1, 12, pipe); tube([[uc, v, foot + 160], [uc, v - 4, foot + 90], [uc, out + 6, foot + 30], [uc, out, foot - 30], [uc, out, floor - 20]], N.conduit, 14, 12, pipe); }
    else tube([[uc, v, top], [uc, v, floor - 20]], N.conduit, 1, 12, pipe);
    // the sleeve in which it goes through the slab
    { const y = block && out < v - 5 ? out : v, s = new T.CylinderGeometry(N.sleeve[0] / 1000, (N.sleeve[0] + 5) / 1000, N.sleeve[1] / 1000, 14).toNonIndexed(), c = V(...P([uc, y, floor + N.sleeve[1] / 2])); s.deleteAttribute('uv'); s.translate(c.x, c.y, c.z); (pipe || list).push(s); }
    const m = Math.max(2, Math.round((top - foot) / N.saddle));
    for (let k = 0; k < m; k++) list.push(box(P([uc, v + 3, foot + 220 + ((top - foot - 320) * k) / Math.max(1, m - 1)]), U, Vd, Up, 46, 30, 16));
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);

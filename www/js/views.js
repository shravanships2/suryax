/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved.
   Developed by Shravan Chaudhary for ST Green Energy, Agra. Proprietary software:
   not for copying or redistribution without his written permission. */
/* The best view of our roof, worked out by the app. It looks at the panels from the side they face,
   where the glass shows, turned a little to the side that also shows the front of the house, and
   high enough to see over the parapet. A building, a tree or a tower between the camera and the
   roof moves it to the next angle, then higher. Our house and its panels then fill the view.
   Used when a plan opens, by Fit, when the day plays, and for every 3D picture of the design
   document, so a picture never depends on where the screen was left. */
(function (root) {
  const RP = root.RP, G = RP.geo;
  const VW = (RP.views = {});
  if (!root.THREE) return;
  const CAM = RP.cam, FR = RP.look.frame;
  const yawTo = (v) => Math.atan2(-v[0], v[1]);   // the view turned to look along the plan direction v
  const turn = (a) => { while (a > Math.PI) a -= 2 * Math.PI; while (a < -Math.PI) a += 2 * Math.PI; return a; };
  const parTop = (w) => w.z1 + (w.par ? Math.max(w.par.h || 0, ...(w.par.edges || []).map((e) => e.h || 0)) : 0);
  VW.yawTo = yawTo;

  /* What a view must show, mm [x0, y0, z0, x1, y1, z1]: our building with what stands on its roof,
     and the panels. o.walls: mm of wall below the roof to show (default the whole house);
     o.tables: the panels and their steel only (o.table: one table); o.pad: mm more on each side; o.rest: of a roof that
     was mapped in part all of it that is drawn. */
  VW.box = function (res, o) {
    o = o || {};
    const W = res.W, H = W.house, pts = [];
    let z0 = Infinity, z1 = -Infinity;
    if (H && !o.tables && !o.table) {
      for (const w of W.list) {
        if (!w.own || w.shape === 'zone' || w.shape === 'hole') continue;
        for (const q of o.rest ? w.poly : FR.outline(w)) pts.push(q);
        z1 = Math.max(z1, parTop(w));
      }
      z0 = o.walls != null ? Math.max(0, H.top - o.walls) : 0;
    }
    for (const g of o.table ? [o.table] : res.ours) {
      for (const q of g.steelFoot || g.foot) pts.push(q);
      z0 = Math.min(z0, g.base);
      for (const p of g.panels) z1 = Math.max(z1, p.corners[2][2], p.corners[3][2]);
    }
    if (!pts.length) { const b = W.bb; return [b[0], b[1], 0, b[2], b[3], Math.min(W.zmax || 6000, 12000)]; }
    const bb = G.bbox(pts), pad = o.pad || 0;
    return [bb[0] - pad, bb[1] - pad, Math.max(0, z0 - (o.padZ || 0)), bb[2] + pad, bb[3] + pad, z1 + (o.padZ || 0)];
  };

  /* the corners of everything built on the site (mm, [x, y, z]), for a view of the whole site: the
     camera then fits what is there, not the empty corners of a box round it. zTop: no higher than this */
  VW.sitePoints = function (W, zTop) {
    const out = [];
    for (const w of W.list) {
      if (w.shape === 'zone' || w.shape === 'hole') continue;
      const top = Math.min(zTop || Infinity, w.shape === 'tree' || w.shape === 'tower' ? w.z1 : parTop(w));
      let poly = w.poly;
      if (w.shape === 'tree') { const R = RP.plan.treeOf(w.b, w.h).R; poly = []; for (let i = 0; i < 8; i++) poly.push([w.c[0] + Math.cos((i * Math.PI) / 4) * R, w.c[1] + Math.sin((i * Math.PI) / 4) * R]); }
      for (const q of poly) out.push([q[0], q[1], w.z0], [q[0], q[1], top]);
    }
    return out;
  };

  /* the things that may stand between a camera and the roof: { poly, bb, z0, z1, op (how much of the
     view it takes: a wall all of it, leaves most, a lattice tower some), id } */
  function blockers(W) {
    const out = [];
    for (const w of W.list) {
      if (w.shape === 'zone' || w.shape === 'hole') continue;
      if (w.shape === 'tree') {
        const tr = RP.plan.treeOf(w.b, w.h), poly = [];
        for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; poly.push([w.c[0] + Math.cos(a) * tr.R * 0.85, w.c[1] + Math.sin(a) * tr.R * 0.85]); }
        out.push({ id: w.id, poly, bb: G.bbox(poly), z0: w.z0 + tr.trunk, z1: w.z1, op: tr.op });
      } else if (w.shape === 'tower') {
        const tw = RP.plan.towerOf(w.b, w.h), r = Math.max(tw.base, tw.top) / 2, poly = [];
        for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; poly.push([w.c[0] + Math.cos(a) * r, w.c[1] + Math.sin(a) * r]); }
        out.push({ id: w.id, poly, bb: G.bbox(poly), z0: w.z0, z1: w.z1, op: tw.form === 'mono' ? 0.5 : 0.3 });
      } else {
        // our own building up to its roof only: its parapet is what a view looks over, not into
        const top = w.own && w.k.room ? w.z1 : parTop(w);
        out.push({ id: w.id, poly: w.poly, bb: w.bb, z0: w.z0, z1: top, op: 1 });
      }
    }
    return out;
  }
  const cross = (a, b, c, d) => {
    const d1 = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]), d2 = (b[0] - a[0]) * (d[1] - a[1]) - (b[1] - a[1]) * (d[0] - a[0]);
    const d3 = (d[0] - c[0]) * (a[1] - c[1]) - (d[1] - c[1]) * (a[0] - c[0]), d4 = (d[0] - c[0]) * (b[1] - c[1]) - (d[1] - c[1]) * (b[0] - c[0]);
    return d1 * d2 < 0 && d3 * d4 < 0;
  };
  /* does the line from a to b (mm, 3D) pass through the thing? */
  function hits(a, b, o) {
    let t0 = 0, t1 = 1;
    const dz = b[2] - a[2];
    if (Math.abs(dz) < 1e-6) { if (a[2] < o.z0 || a[2] > o.z1) return false; }
    else {
      let ta = (o.z0 - a[2]) / dz, tb = (o.z1 - a[2]) / dz;
      if (ta > tb) { const x = ta; ta = tb; tb = x; }
      t0 = Math.max(t0, ta); t1 = Math.min(t1, tb);
      if (t0 >= t1) return false;
    }
    const p = [a[0] + (b[0] - a[0]) * t0, a[1] + (b[1] - a[1]) * t0], q = [a[0] + (b[0] - a[0]) * t1, a[1] + (b[1] - a[1]) * t1];
    if (Math.max(p[0], q[0]) < o.bb[0] || Math.min(p[0], q[0]) > o.bb[2] || Math.max(p[1], q[1]) < o.bb[1] || Math.min(p[1], q[1]) > o.bb[3]) return false;
    if (G.inPoly(o.poly, p[0], p[1]) || G.inPoly(o.poly, q[0], q[1])) return true;
    const n = o.poly.length;
    for (let i = 0; i < n; i++) if (cross(p, q, o.poly[i], o.poly[(i + 1) % n])) return true;
    return false;
  }
  /* 7.0.0 (Bharat, 27 Dec 2026, the raised structure on the customer's page: "in the side view our staircase headroom blocks the structure. Make it
     and anything on it see-through there"): of our own, what stands on the roof of the table g between a camera and that table. Gives a function of the
     camera's place (mm): a Map of the thing that stands on the roof itself (with all that is on it) and the share of the table, its panels and its
     columns, it hides */
  VW.standsOn = function (W, w, id) {
    // the thing on the roof `id` that carries w, or w itself; null for what is not on that roof
    let x = w, n = 0;
    while (x && x.parent !== id && n++ < 9) x = x.parent == null ? null : W.by.get(x.parent);
    return x && n < 9 ? x.of || x.id : null;
  };
  VW.before = function (res, g) {
    const W = res.W, id = g.surf && g.surf.id, own = new Map();
    for (const o of blockers(W)) { const w = W.by.get(o.id), on = w && w.own && VW.standsOn(W, w, id); if (on) { if (!own.has(on)) own.set(on, []); own.get(on).push(o); } }
    const aims = targets(res, g).map((t) => t.p), k = g.kg;
    if (k) for (const u of k.us) for (const [v, h] of [[k.vF, k.colF], [k.vB, k.colB]]) for (const f of [0.35, 0.8]) { const q = g.at(u, v); aims.push([q[0], q[1], g.base + h * f]); }
    return (from) => {
      const out = new Map();
      for (const [on, list] of own) { let n = 0; for (const p of aims) if (list.some((o) => hits(from, p, o))) n++; if (n) out.set(on, n / aims.length); }
      return out;
    };
  };
  /* 7.0.0: how much of the roof in use the buildings of others hide from a camera: a function of its pose (CAM.frame, CAM.state), 0 to 1, by a grid of points on that roof */
  VW.hidden = function (res) {
    const W = res.W, H = W.house, q = H && (H.part || H.inner || H.poly), aims = [];
    if (!q) return () => 0;
    const bb = G.bbox(q), others = blockers(W).filter((o) => { const w = W.by.get(o.id); return w && !w.own && o.op >= 0.5; });
    for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) { const p = [bb[0] + ((i + 0.5) / 6) * (bb[2] - bb[0]), bb[1] + ((j + 0.5) / 6) * (bb[3] - bb[1])]; if (G.inPoly(q, p[0], p[1])) aims.push([p[0], p[1], H.top + 300]); }
    // (the place of a pose of CAM.frame is a vector, that of CAM.state a list)
    return (pose) => { const q0 = pose.pos, p = Array.isArray(q0) ? { x: q0[0], y: q0[1], z: q0[2] } : q0, from = [p.x * 1000, -p.z * 1000, p.y * 1000]; let n = 0; for (const a of aims) if (others.some((o) => hits(from, a, o))) n++; return aims.length ? n / aims.length : 0; };
  };
  /* the points a view should reach: the panels (their high and low edges), else the roof */
  function targets(res, only) {
    const out = [], H = res.W.house;
    for (const g of only ? [only] : res.ours) {
      for (const p of g.panels) {
        if (p.skip) continue;
        const c = p.corners, mid = (i, j) => [(c[i][0] + c[j][0]) / 2, (c[i][1] + c[j][1]) / 2, (c[i][2] + c[j][2]) / 2 + 30];
        out.push({ p: mid(0, 1), w: 1 }, { p: mid(2, 3), w: 1 }, { p: [p.mid[0], p.mid[1], p.mid[2] + 30], w: 1 });
      }
    }
    if (H && !only) {
      const inner = G.inset(H.inner || H.poly, 800) || H.poly, z = H.top + 1100;
      for (const q of inner) out.push({ p: [q[0], q[1], z], w: out.length ? 0.4 : 1 });
      out.push({ p: [H.c[0], H.c[1], z], w: out.length ? 0.6 : 1 });
    }
    return out;
  }
  /* the share of the targets a camera at `from` (mm) sees, 0 to 1; 0 when it stands inside a thing */
  function seen(list, from, aims) {
    for (const o of list) if (from[2] > o.z0 && from[2] < o.z1 && G.inPoly(o.poly, from[0], from[1])) return 0;
    let got = 0, all = 0;
    for (const t of aims) {
      let k = 1;
      for (const o of list) {
        // the block the point stands on or above is not in the way of it
        if (t.p[2] >= o.z1 - 10 && G.inPoly(o.poly, t.p[0], t.p[1])) continue;
        if (hits(from, t.p, o)) { k *= 1 - o.op; if (k < 0.05) break; }
      }
      got += t.w * k; all += t.w;
    }
    return all ? got / all : 1;
  }

  /* For a camera that moves (the video), what a pose sees, each 0 to 1. panels(pose): the share of the
     panels and the roof in sight. front(pose): how free the front of the picture is: 1 with open ground
     between the camera and our house, less the more of that way lies over a neighbour's building about
     as high as our roof or higher (its roof or wall then fills the front of the picture, and its panels
     could be taken for ours). ours(pose), 6.21.0: the share of our house that nothing of others hides. */
  VW.watch = function (res) {
    const W = res.W, all = blockers(W), aims = targets(res), H = W.house, hid = FR.hidden(res, all, hits);
    const others = H ? W.list.filter((w) => !w.own && w.poly && w.shape !== 'zone' && w.shape !== 'hole' && w.shape !== 'tree' && w.shape !== 'tower' && parTop(w) >= H.top - 1500) : [];
    const at = (pose) => { const p = pose.pos; return [p.x * 1000, -p.z * 1000, p.y * 1000]; };
    return {
      panels: (pose) => seen(all, at(pose), aims),
      ours: (pose) => 1 - hid(at(pose), pose.pitch),
      front: (pose) => {
        if (!H || !others.length) return 1;
        const from = at(pose), dx = H.c[0] - from[0], dy = H.c[1] - from[1], L = Math.hypot(dx, dy);
        if (L < 1000) return 1;
        // three ways in: to the middle of the house and to a third of its size on each side
        const side = Math.hypot(H.bb[2] - H.bb[0], H.bb[3] - H.bb[1]) * 0.3, nx = -dy / L, ny = dx / L;
        let over = 0, n = 0;
        for (const k of [-1, 0, 1]) {
          const to = [H.c[0] + nx * side * k, H.c[1] + ny * side * k];
          for (let t = 0; t <= 1; t += 500 / L) {
            const x = from[0] + (to[0] - from[0]) * t, y = from[1] + (to[1] - from[1]) * t;
            if (G.inPoly(H.poly, x, y)) break;
            n++;
            if (others.some((w) => x >= w.bb[0] && x <= w.bb[2] && y >= w.bb[1] && y <= w.bb[3] && G.inPoly(w.poly, x, y))) over++;
          }
        }
        return n ? 1 - over / n : 1;
      },
    };
  };

  /* 6.20.0, for a view turned by hand (the customer's page): what of others stands between a camera and our roof. Gives a
     function of the camera's place (mm): a Map of the thing's id and the share of the panels and the roof it hides */
  VW.inWay = function (res) {
    const others = blockers(res.W).filter((o) => { const w = res.W.by.get(o.id); return w && !w.own; }), aims = targets(res);
    const all = aims.reduce((a, t) => a + t.w, 0) || 1;
    return (from) => {
      const out = new Map();
      for (const o of others) {
        let got = 0;
        if (from[2] > o.z0 && from[2] < o.z1 && G.inPoly(o.poly, from[0], from[1])) got = all;
        else for (const t of aims) if (hits(from, t.p, o)) got += t.w;
        if (got) out.set(o.id, got / all);
      }
      return out;
    };
  };

  /* The yaws to try, best first: from the front of the panels (or of the house when there are none),
     a little to the side that shows more of the front of the house, then the other side, then
     straighter or further round; last from behind. */
  function yaws(res, side) {
    const g = res.ours[0];
    let front;
    if (g) {
      // the average of the ways our tables face
      let x = 0, y = 0;
      for (const t of res.ours) { x += t.v[0] * t.count; y += t.v[1] * t.count; }
      front = Math.hypot(x, y) > 1e-6 ? yawTo([x, y]) : yawTo(g.v);
    } else front = 0;
    // the side nearer the street front of the house (yaw 0 looks at wall 1 from the road)
    let s = Math.abs(turn(front + 0.62)) <= Math.abs(turn(front - 0.62)) ? 1 : -1;
    if (side) s *= side;
    return FR.SIDES.map(([d, cost]) => ({ yaw: turn(front + d * s), cost }));
  }

  /* 6.21.0: the camera for a direction, framed round o.points or o.box, else round our house as it stands (look/frame.js),
     down to the ground where that makes it hardly smaller, with o.pad mm of ground round it. o.buttons: the working view,
     clear of its buttons */
  function framer(res, o) {
    const s = o.buttons ? RP.scene.size() : null, room = s && s[0] > 1 && s[1] > 1 ? FR.room(s[0], s[1]) : null, own = !o.points && !o.box, pts = own ? FR.points(res, o) : o.points;
    const box = o.box || (pts ? null : VW.box(res, o)), all = own && pts ? FR.points(res, { walls: Infinity, pad: o.pad }) : null, H = res.W.house, mid = H && (H.cont ? G.centroid(FR.outline(H)) : H.c);
    return (yaw, pitch) => {
      const at = (points) => CAM.frame(box, { yaw, pitch, points, aspect: o.aspect, margin: o.margin, room }), a = at(pts), b = all && at(all);
      // how far off the middle of the roof is, in each
      const off = (p) => p.pos.distanceTo(RP.scene.V(mid[0], mid[1], H.top));
      return b && off(b) <= off(a) * FR.WHOLE ? b : a;
    };
  }
  /* 7.0.0, o.feet: how many of the column feet of a table are seen over the parapet of its own roof, 0 to 1: a low view from the side showed the wall and hid the columns to their middle */
  const FEET = 0.45;
  const feetSeen = (W, g) => {
    const S = g.surf, w = S && W.by.get(S.id), at = [], walls = [];
    for (const u of g.kg.us) for (const v of [g.kg.vF, g.kg.vB]) { const q = g.at(u, v); at.push([q[0], q[1], g.base + 150]); }
    if (w && w.poly) w.poly.forEach((_, i) => { const E = w.par && w.par.edges ? w.par.edges[i] : null, h = E ? (E.rail ? E.base || 0 : E.h) : 0; if (h > 100) walls.push({ e: G.edge(w.inner || w.poly, i), z: g.base + h }); });
    const cross = (a, b, c, d) => { const x = (b[0] - a[0]) * (d[1] - c[1]) - (b[1] - a[1]) * (d[0] - c[0]); if (Math.abs(x) < 1e-6) return -1; const t = ((c[0] - a[0]) * (d[1] - c[1]) - (c[1] - a[1]) * (d[0] - c[0])) / x, s = ((c[0] - a[0]) * (b[1] - a[1]) - (c[1] - a[1]) * (b[0] - a[0])) / x; return t > 0 && t < 1 && s >= 0 && s <= 1 ? t : -1; };
    return (from) => at.filter((p) => !walls.some((x) => { const t = cross(from, p, x.e.a, x.e.b); return t >= 0 && from[2] + (p[2] - from[2]) * t < x.z; })).length / at.length;
  };
  VW.feetSeen = feetSeen;
  /* 7.0.0 (the fourth improvement round: a dish antenna stood right before the steel in the picture of the equipment): how many of the points are seen from a place, 0 to 1, past what stands on the roof and
     round it (a tree lets a part through) */
  VW.sight = (W, from, pts, not) => { const list = blockers(W).filter((o) => o.id !== not); return pts.reduce((a, p) => a + 1 - Math.min(1, list.reduce((m, o) => Math.max(m, hits(from, p, o) ? o.op : 0), 0)), 0) / (pts.length || 1); };
  /* 7.0.0 (the fifth improvement round: a solar water heater lay across the picture of the structure, in the document and on the customer's page): how much of the steel of a table, its columns from foot to top, is seen
     from a place past what stands on our own roof, 0 to 1 */
  VW.steelSeen = (W, g) => {
    const up = new Set(), pts = [];
    for (let w = g.surf && W.by.get(g.surf.id); w; w = w.parent ? W.by.get(w.parent) : null) up.add(w.id);
    const list = blockers(W).filter((o) => { const w = W.by.get(o.id); return w && w.own && !up.has(o.id); });
    if (g.kg) for (const u of g.kg.us) for (const [v, col] of [[g.kg.vF, g.kg.colF], [g.kg.vB, g.kg.colB]]) { const q = g.at(u, v); for (const k of [0.08, 0.5, 0.95]) pts.push([q[0], q[1], g.base + (col || 1800) * k]); }
    return (from) => (pts.length ? pts.reduce((a, p) => a + 1 - Math.min(1, list.reduce((m, o) => Math.max(m, hits(from, p, o) ? o.op : 0), 0)), 0) / pts.length : 1);
  };
  /* and what of our own roof lies large in the foreground of a picture of that table without hiding it: how wide it looks from there, 0 to about 1, for the largest */
  VW.crowd = (W, g) => {
    const up = new Set();
    for (let w = g.surf && W.by.get(g.surf.id); w; w = w.parent ? W.by.get(w.parent) : null) up.add(w.id);
    const c = [g.t.cx, g.t.cy], list = blockers(W).filter((o) => { const w = W.by.get(o.id); return w && w.own && !up.has(o.id) && o.z1 - o.z0 > 250; }).map((o) => ({ c: G.centroid(o.poly), r: Math.hypot(o.bb[2] - o.bb[0], o.bb[3] - o.bb[1]) / 2 }));
    return (from) => {
      const v = [c[0] - from[0], c[1] - from[1]], far = Math.hypot(v[0], v[1]) || 1; let most = 0;
      for (const o of list) {
        const q = [o.c[0] - from[0], o.c[1] - from[1]], ahead = (q[0] * v[0] + q[1] * v[1]) / far, off = Math.abs(q[0] * v[1] - q[1] * v[0]) / far;
        // (before the table, and in the picture: within a third of a right angle of its middle)
        if (ahead < 300 || ahead > far - g.Dv / 4 || off - o.r > ahead * 0.55) continue;
        most = Math.max(most, Math.min(1, o.r / Math.max(600, ahead)));
      }
      return most;
    };
  };
  /* The best pose for the view (aspect: width / height of the picture). o.pitch: the tilt to start
     from; o.side: 1 or -1 for the second side of the house; o.box: what to show; o.margin: share of
     the view kept free round it; o.open: o.table before the open background, where there is a choice.
     Returns { yaw, pitch, pos, seen }. */
  VW.best = function (res, o) {
    o = o || {};
    // (o.alone: the picture shows our house alone)
    const W = res.W, list = blockers(W).filter((x) => !o.alone || (W.by.get(x.id) || {}).own), aims = targets(res, o.table), stand = framer(res, o);
    // 6.21.0: and what others hide of our house, where the whole house is the subject
    const hidden = o.table || o.box ? null : FR.hidden(res, list, hits), behind = o.open ? FR.behind(res, o.table, list, hits) : null, feet = o.feet && o.table && o.table.kg ? ((a, b, c) => (from) => a(from) * b(from) * (1 - 0.35 * c(from)))(feetSeen(W, o.table), VW.steelSeen(W, o.table), VW.crowd(W, o.table)) : null;
    const p0 = o.pitch != null ? o.pitch : FR.TILT.print;
    const cands = [];
    const ys = o.yaws ? o.yaws.map((y, i) => ({ yaw: y, cost: i * 0.018 })) : yaws(res, o.side || 0);
    // o.avoid: yaws already used (a second picture should not repeat the first)
    const near = (y) => (o.avoid || []).some((a) => Math.abs(turn(y - a)) < 0.5);
    for (const [dp, more] of FR.STEEPER) for (const y of ys) cands.push({ yaw: y.yaw, pitch: Math.min(CAM.PMAX - 0.05, p0 + dp), cost: y.cost + more + (near(y.yaw) ? 0.6 : 0) });
    cands.sort((a, b) => a.cost - b.cost);
    let best = null;
    for (const c of cands) {
      // (the cheapest first: none of those left can be better than this)
      if (best && best.score >= 1 - c.cost) break;
      const pose = stand(c.yaw, c.pitch);
      const p = pose.pos, from = [p.x * 1000, -p.z * 1000, p.y * 1000];
      const s = seen(list, from, aims);
      const score = s - c.cost - (feet ? FEET * (1 - feet(from)) : 0) - (hidden ? FR.HIDDEN * hidden(from, c.pitch) : 0) - (behind ? FR.OPEN * behind(from) : 0);
      if (!best || score > best.score + 1e-9) best = Object.assign(pose, { seen: s, score });
    }
    return best;
  };

  /* 7.0.0: the buildings of others (with what stands on them) that a camera at this pose has before the table g: its glass or the foot and the middle of one of its columns */
  VW.between = function (res, pose, g) {
    const W = res.W, p = pose.pos, from = [p.x * 1000, -p.z * 1000, p.y * 1000], aims = targets(res, g).map((t) => t.p), out = new Set();
    if (g.kg) for (const u of g.kg.us) for (const v of [g.kg.vF, g.kg.vB]) { const q = g.at(u, v); for (const h of [120, 900]) aims.push([q[0], q[1], g.base + h]); }
    for (const o of blockers(W)) { const w = W.by.get(o.id); if (w && !w.own && w.kind !== 'tree' && aims.some((a) => hits(from, a, o))) for (const x of W.list) if (x.root === w.root) out.add(x.id); }
    return [...out];
  };

  /* 7.0.0: the buildings of others (with what stands on them) that hide more than `least` of the panels and the roof from a camera at this pose: those the customer's page draws clear */
  VW.hiding = function (res, pose, least) {
    const p = pose.pos, W = res.W, roots = new Set();
    for (const [id, share] of VW.inWay(res)([p.x * 1000, -p.z * 1000, p.y * 1000])) { const w = W.by.get(id); if (w && share > least) roots.add(w.root || w.id); }
    return W.list.filter((w) => roots.has(w.root || w.id)).map((w) => w.id);
  };
  /* 6.17.4: what VW.best shows, in the direction given (keep: { yaw, pitch }): the pose for a window that changed
     its size (the tray lowered or raised). The view keeps its direction; only how near it stands changes. */
  VW.kept = function (res, o, keep) {
    return framer(res, o || {})(keep.yaw, keep.pitch);
  };

  /* the best view on the screen now: o.now (no glide), o.play (higher, for the shadows of the day) */
  VW.how = (play) => (play ? { pitch: FR.TILT.day, pad: 1500, walls: 3000, buttons: true } : { pitch: FR.TILT.first, buttons: true });
  VW.go = function (o) {
    o = o || {};
    const st = RP.app.state;
    if (!st.res) return;
    const how = VW.how(o.play);
    const make = (keep) => (keep ? VW.kept(st.res, how, keep) : VW.best(st.res, how));
    CAM.go(make(), { now: o.now, make, ms: o.play ? 700 : 520 });
  };

  /* Where a person may stand to show the size of things: on the roof beside the first table, clear
     of walls, things and the table itself; how 'under': under its panels, between two frames.
     { x, y, z, face (plan direction the person looks) } or null */
  // side (6.20.0): 1 the right of the table first, -1 its left (seen from its front)
  VW.personSpot = function (res, how, side) {
    const g = res.ours.find((t) => t.kg) || res.ours[0], S = g && g.surf;
    if (!g || !S || !S.inner) return null;
    const room = G.inset(S.inner, 350);
    if (!room) return null;
    const half = Math.max(g.Wu, g.kg ? g.kg.line : 0) / 2, dv = g.Dv / 2, kg = g.kg;
    const things = res.W.list.filter((w) => w.parent === S.id && w.shape !== 'zone');
    const free = (q) => G.inPoly(room, q[0], q[1]) && !things.some((w) => G.inPoly(w.poly, q[0], q[1]) || G.distToPoly(w.poly, q) < 350);
    const mid = g.at(0, 0);
    // under the panels of a kit table, between two frames: the room left below them shows
    if (how === 'under' && kg && kg.us.length > 1) {
      const sv = kg.vF + (kg.vB - kg.vF) * 0.45;
      for (let i = 0; i + 1 < kg.us.length; i++) {
        const q = g.at((kg.us[i] + kg.us[i + 1]) / 2, sv);
        if (!free(q)) continue;
        const f = g.at((kg.us[i] + kg.us[i + 1]) / 2, kg.vF - 1000);
        return { x: q[0], y: q[1], z: S.top, face: [f[0] - q[0], f[1] - q[1]], under: true };
      }
    }
    const tries = [[-half - 550, -dv - 450], [half + 550, -dv - 450], [-half - 650, 0], [half + 650, 0], [-half + 400, -dv - 750], [half - 400, -dv - 750], [0, -dv - 800], [-half - 600, dv + 300], [half + 600, dv + 300], [-half * 0.5, dv + 600], [half * 0.5, dv + 600]];
    if (side) tries.sort((a, b) => (Math.sign(b[0]) === side) - (Math.sign(a[0]) === side));
    for (const [su, sv] of tries) {
      const q = g.at(su, sv);
      if (!free(q)) continue;
      if (res.ours.some((t) => G.inPoly(t.steelFoot || t.foot, q[0], q[1]) || G.distToPoly(t.steelFoot || t.foot, q) < 250)) continue;
      return { x: q[0], y: q[1], z: S.top, face: [mid[0] - q[0], mid[1] - q[1]] };
    }
    // a roof the table fills: under the low edge of the panels, between two front columns
    if (kg && kg.us.length > 1 && how !== 'under') {
      for (let i = 0; i + 1 < kg.us.length; i++) {
        const su = (kg.us[i] + kg.us[i + 1]) / 2, q = g.at(su, kg.vF - 350);
        if (!free(q)) continue;
        const f = g.at(su, kg.vF - 2000);
        return { x: q[0], y: q[1], z: S.top, face: [f[0] - q[0], f[1] - q[1]] };
      }
    }
    return null;
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);

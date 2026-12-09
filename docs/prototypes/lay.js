/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved.
   Developed by Shravan Chaudhary for ST Green Energy, Agra. Proprietary software:
   not for copying or redistribution without his written permission. */
/* Prototype for the proposal of 9 Dec 2026, 18:49 (not part of the app, see docs/outline-electrical-solution.md):
   a cable laid by hand. The person puts the points; this only joins each point to the next along the building
   and measures. It never chooses a way: where two points have no simple join it says so, and the person adds a
   point, a way through, or a typed run. Lengths in mm. Works in node and in the app's page (LAY).

   A point, as the person puts it:
     { on: 'roof', at: [x, y] }                         on the roof floor
     { on: 'wall', wall: i, side: 'out' | 'in', s, z }  on a wall of the house: s along it from its first corner,
                                                        z above the ground (the app shows a floor and a height)
     { on: 'ground', at: [x, y] }
     { on: 'duct', at: [x, y], z }                      in a duct, leaving it at the height z
     { on: 'room', at: [x, y], z }                      inside, on a wall the model does not have
   and on a point, how the run TO it is made:
     thru: true        through the wall or the parapet (the point before is the same place on the other face)
     typed: mm         a run the model cannot follow (the stairs, a room): its length as measured, drawn dashed
     flip: true        the other of the two square ways
     straight: true    straight, not square
     rise: mm          cable at this point that is not on the building (down a column, along a purlin) */
(function (root) {
  const hyp = Math.hypot;
  function make(site) {
    const H = site.house, n = H.poly.length, zr = H.top, zt = zr + H.par.h, GAP = 30;
    const W = [];
    for (let i = 0; i < n; i++) { const a = H.poly[i], b = H.poly[(i + 1) % n], L = hyp(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L]; W.push({ i, a, b, L, u, out: [u[1], -u[0]] }); }
    // how far a face stands from the wall's outer line: the outside face, the inside of the parapet, the inside of the wall
    const off = (side, z) => (side === 'out' ? GAP : -((z >= zr ? H.par.t : H.wallT) + GAP));
    const onWall = (i, s, o) => [W[i].a[0] + W[i].u[0] * s + W[i].out[0] * o, W[i].a[1] + W[i].u[1] * s + W[i].out[1] * o];
    const xyz = (p) => { if (p.on !== 'wall') return [p.at[0], p.at[1], p.on === 'roof' ? zr : p.on === 'ground' ? 0 : p.z]; const q = onWall(p.wall, p.s, off(p.side, p.z)); return [q[0], q[1], p.z]; };
    // where the faces of two walls next to each other meet, at the distance o from their outer lines
    function corner(i, j, o) {
      const A = onWall(i, 0, o), B = onWall(j, 0, o), u = W[i].u, v = W[j].u, d = u[0] * v[1] - u[1] * v[0];
      if (Math.abs(d) < 1e-9) return onWall(i, W[i].L, o);
      const t = ((B[0] - A[0]) * v[1] - (B[1] - A[1]) * v[0]) / d;
      return [A[0] + u[0] * t, A[1] + u[1] * t];
    }
    const solids = (site.solids || []).map((P) => [Math.min(...P.map((q) => q[0])) - 60, Math.min(...P.map((q) => q[1])) - 60, Math.max(...P.map((q) => q[0])) + 60, Math.max(...P.map((q) => q[1])) + 60]);
    const hits = (a, b) => solids.some((r) => { const x0 = Math.min(a[0], b[0]), x1 = Math.max(a[0], b[0]), y0 = Math.min(a[1], b[1]), y1 = Math.max(a[1], b[1]); return x1 > r[0] && x0 < r[2] && y1 > r[1] && y0 < r[3]; });
    // the two square ways between two places on one level: the one that crosses nothing, else the first
    function square(a, b, flip, kind) {
      if (Math.abs(a[0] - b[0]) < 1 || Math.abs(a[1] - b[1]) < 1) return [{ to: b, kind }];
      const e1 = [b[0], a[1], a[2]], e2 = [a[0], b[1], a[2]];
      let first = hits(a, e1) || hits(e1, b) ? (hits(a, e2) || hits(e2, b) ? e1 : e2) : e1;
      if (flip) first = first === e1 ? e2 : e1;
      return [{ to: first, kind }, { to: b, kind }];
    }
    // on one face of one wall: up or down first, then level (level first: flip)
    function onFace(p, q, flip, kind) {
      const a = xyz(p), b = xyz(q), mid = flip ? xyz(Object.assign({}, q, { z: p.z })) : xyz(Object.assign({}, p, { z: q.z }));
      const legs = []; if (hyp(mid[0] - a[0], mid[1] - a[1], mid[2] - a[2]) > 1) legs.push({ to: mid, kind }); if (hyp(b[0] - mid[0], b[1] - mid[1], b[2] - mid[2]) > 1) legs.push({ to: b, kind }); return legs;
    }
    // level and square inside a storey, then up or down at the end
    const inside = (a, b, flip) => square(a, [b[0], b[1], a[2]], flip, 'inside').concat(Math.abs(a[2] - b[2]) > 1 ? [{ to: b, kind: 'inside' }] : []);
    /* the run from p to q: a list of legs { to: [x, y, z], kind, len }, or { need: why } */
    function join(p, q) {
      const a = xyz(p), b = xyz(q);
      if (q.typed != null) return [{ to: b, kind: 'typed', len: q.typed }];
      if (q.thru) { if (p.on === 'wall' && q.on === 'wall' && p.wall === q.wall && p.side !== q.side && Math.abs(p.s - q.s) < 2 && Math.abs(p.z - q.z) < 2) return [{ to: b, kind: 'through' }]; return { need: 'Through: the point before must be the same place on the other face' }; }
      if (q.straight) return [{ to: b, kind: p.on === 'wall' ? 'wall-' + p.side : p.on }];
      if (p.on === 'roof' && q.on === 'roof') return square(a, b, q.flip, 'roof');
      if (p.on === 'ground' && q.on === 'ground') return [{ to: b, kind: 'ground' }];
      if (p.on === 'roof' && q.on === 'duct') { const top = [b[0], b[1], zr]; return (Math.abs(a[0] - top[0]) < 1 || Math.abs(a[1] - top[1]) < 1 ? [{ to: top, kind: 'roof' }] : [{ to: q.flip ? [top[0], a[1], zr] : [a[0], top[1], zr], kind: 'roof' }, { to: top, kind: 'roof' }]).concat([{ to: b, kind: 'duct' }]); }
      if (p.on === 'roof' && q.on === 'wall') {
        const foot = xyz({ on: 'wall', wall: q.wall, side: 'in', s: q.s, z: zr }), legs = square(a, foot, q.flip, 'roof');
        if (q.side === 'in') { if (q.z < zr) return { need: 'Below the roof: say how the cable gets inside (through a wall, into a duct, or a typed run)' }; return legs.concat([{ to: b, kind: 'wall-in' }]); }
        const up = [foot[0], foot[1], zt + GAP], over = xyz({ on: 'wall', wall: q.wall, side: 'out', s: q.s, z: zt + GAP });
        return legs.concat([{ to: up, kind: 'wall-in' }, { to: over, kind: 'over' }, { to: b, kind: 'wall-out' }]);
      }
      if (p.on === 'wall' && q.on === 'wall' && p.side === q.side) {
        if (p.wall === q.wall) return onFace(p, q, q.flip, 'wall-' + p.side);
        // level round the corners the shorter way, then up or down on the last wall
        const kind = 'wall-' + p.side, o = off(p.side, p.z), fwd = (q.wall - p.wall + n) % n, back = (p.wall - q.wall + n) % n, dir = fwd <= back ? 1 : -1, legs = [];
        let i = p.wall, c = null;
        while (i !== q.wall) { const j = (i + dir + n) % n; c = corner(dir > 0 ? i : j, dir > 0 ? j : i, o); legs.push({ to: [c[0], c[1], p.z], kind }); i = j; }
        const w = W[q.wall], s0 = (c[0] - w.a[0]) * w.u[0] + (c[1] - w.a[1]) * w.u[1];
        return legs.concat(onFace({ on: 'wall', wall: q.wall, side: q.side, s: s0, z: p.z }, q, true, kind));
      }
      if (p.on === 'wall' && p.side === 'out' && q.on === 'ground') { const foot = xyz(Object.assign({}, p, { z: 0 })); return [{ to: foot, kind: 'wall-out' }, { to: b, kind: 'ground' }]; }
      const isIn = (x) => x.on === 'room' || x.on === 'duct' || (x.on === 'wall' && x.side === 'in' && x.z < zr);
      if (isIn(p) && q.on === 'wall' && q.side === 'in' && q.z < zr) {
        // level and square to the wall, then along it, then up or down
        const w = W[q.wall], s0 = (a[0] - w.a[0]) * w.u[0] + (a[1] - w.a[1]) * w.u[1], at = { on: 'wall', wall: q.wall, side: 'in', s: s0, z: a[2] };
        return [{ to: xyz(at), kind: 'inside' }].concat(onFace(at, q, true, 'wall-in'));
      }
      if (isIn(p) && q.on === 'room') return inside(a, b, q.flip);
      return { need: 'No simple join from ' + p.on + ' to ' + q.on + ': add a point between, a way through, or a typed run' };
    }
    function cable(points) {
      const legs = []; let at = xyz(points[0]), L = points[0].rise || 0;
      for (let k = 1; k < points.length; k++) {
        const r = join(points[k - 1], points[k]);
        if (r.need) return { need: r.need, at: k };
        for (const g of r) { const len = g.len != null ? g.len : hyp(g.to[0] - at[0], g.to[1] - at[1], g.to[2] - at[2]); legs.push({ from: at.map(Math.round), to: g.to.map(Math.round), kind: g.kind, len: Math.round(len), point: k }); L += len; at = g.to; }
        L += points[k].rise || 0;
      }
      return { L: Math.round(L), legs, points: points.map((p) => xyz(p).map(Math.round)) };
    }
    return { xyz, join, cable, walls: W };
  }
  /* the cable to order for a route: 10% slack and 1 m at each end, rounded up to a whole metre (an assumption) */
  const order = (mm, runs) => (runs || 1) * Math.ceil((mm / 1000) * 1.1 + 2);
  root.LAY = { make, order };
  if (typeof module !== 'undefined' && module.exports) module.exports = root.LAY;
})(typeof globalThis !== 'undefined' ? globalThis : this);

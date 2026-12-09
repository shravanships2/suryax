/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved.
   Developed by Shravan Chaudhary for ST Green Energy, Agra. Proprietary software:
   not for copying or redistribution without his written permission. */
/* Prototype for the proposal of 9 Dec 2026 (not part of the app, see docs/outline-electrical-solution.md): cable
   routes worked out from the model.
   A cable runs square to the walls on the roof, round what stands on it, up and over the parapet of a free
   outside wall (one no neighbour stands against), straight down that wall, level along it, and across the
   ground. The shortest such way with the fewest bends is found on a grid: the x and y of every corner of the
   roof, of the things on it and of the two ends. Lengths in mm. Node or the app's page (ROUTE). */
(function (root) {
  const hyp = Math.hypot;
  const inPoly = (P, x, y) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const a = P[i], b = P[j]; if ((a[1] > y) !== (b[1] > y) && x < ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
  const bbox = (P) => [Math.min(...P.map((q) => q[0])), Math.min(...P.map((q) => q[1])), Math.max(...P.map((q) => q[0])), Math.max(...P.map((q) => q[1]))];
  const uniq = (a) => [...new Set(a.map((v) => Math.round(v)))].sort((x, y) => x - y);
  /* site: { house: { poly (a rectangle here), top, par: { h, t } }, solids: [poly on the roof], near: [{ poly, top }], step }
     an end: { on: 'roof', at: [x, y] } | { on: 'wall', wall: i, s (along the wall), z } | { on: 'ground', at: [x, y] }
     opts: { avoid: [wall numbers not to go down], bend: the cost of a bend, mm (300) } */
  function route(site, from, to, opts) {
    const o = opts || {}, H = site.house, zr = H.top, zt = zr + H.par.h, t = H.par.t, n = H.poly.length, BEND = o.bend == null ? 300 : o.bend, step = site.step || 250;
    const B = bbox(H.poly), IN = t + 60;                      // the line inside the parapet a cable is clipped along
    const boxes = site.solids.map((P) => { const b = bbox(P); return [b[0] - 80, b[1] - 80, b[2] + 80, b[3] + 80]; });
    const inBox = (x, y) => boxes.some((b) => x > b[0] + 1 && x < b[2] - 1 && y > b[1] + 1 && y < b[3] - 1);
    const walls = [];
    for (let i = 0; i < n; i++) {
      const a = H.poly[i], b = H.poly[(i + 1) % n], L = hyp(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], out = [u[1], -u[0]];
      const free = (s) => !(o.avoid || []).includes(i) && !site.near.some((N) => N.top > 50 && inPoly(N.poly, a[0] + u[0] * s + out[0] * 300, a[1] + u[1] * s + out[1] * 300));
      const ss = []; for (let s = step; s <= L - step + 1; s += step) if (free(s)) ss.push(s);
      walls.push({ i, a, b, L, u, out, ss, at: (s, off) => [a[0] + u[0] * s + out[0] * off, a[1] + u[1] * s + out[1] * off] });
    }
    const ends = [from, to], levels = uniq([0].concat(ends.filter((e) => e.on === 'wall').map((e) => e.z)));
    // the grid on the roof
    const xs0 = [B[0] + IN, B[2] - IN], ys0 = [B[1] + IN, B[3] - IN];
    for (const b of boxes) { xs0.push(b[0], b[2]); ys0.push(b[1], b[3]); }
    for (const e of ends) if (e.on === 'roof') { xs0.push(e.at[0]); ys0.push(e.at[1]); }
    for (const e of ends) if (e.on === 'wall') { const q = walls[e.wall].at(e.s, 0); xs0.push(q[0]); ys0.push(q[1]); }
    for (const e of ends) if (e.on === 'ground') { xs0.push(e.at[0]); ys0.push(e.at[1]); }
    for (const W of walls) for (const s of W.ss) { const q = W.at(s, -IN); xs0.push(q[0]); ys0.push(q[1]); }
    const xs = uniq(xs0).filter((x) => x >= B[0] + IN - 1 && x <= B[2] - IN + 1), ys = uniq(ys0).filter((y) => y >= B[1] + IN - 1 && y <= B[3] - IN + 1);
    const nodes = new Map(), adj = new Map();
    const add = (k, p) => { if (!nodes.has(k)) { nodes.set(k, p); adj.set(k, []); } return k; };
    const link = (a, b, w, d) => { adj.get(a).push([b, w, d]); adj.get(b).push([a, w, d]); };
    const rk = (i, j) => 'r' + i + '.' + j;
    xs.forEach((x, i) => ys.forEach((y, j) => { if (!inBox(x, y)) add(rk(i, j), [x, y, zr]); }));
    xs.forEach((x, i) => ys.forEach((y, j) => {
      if (!nodes.has(rk(i, j))) return;
      if (i + 1 < xs.length && nodes.has(rk(i + 1, j)) && !inBox((x + xs[i + 1]) / 2, y)) link(rk(i, j), rk(i + 1, j), xs[i + 1] - x, 'x');
      if (j + 1 < ys.length && nodes.has(rk(i, j + 1)) && !inBox(x, (y + ys[j + 1]) / 2)) link(rk(i, j), rk(i, j + 1), ys[j + 1] - y, 'y');
    }));
    const roofAt = (x, y) => { const i = xs.indexOf(Math.round(x)), j = ys.indexOf(Math.round(y)); return i >= 0 && j >= 0 && nodes.has(rk(i, j)) ? rk(i, j) : null; };
    // over the parapet and down the wall, at every free place; level runs along the wall
    for (const W of walls) {
      let prev = null;
      for (const s of W.ss) {
        const q = W.at(s, -IN), r = roofAt(q[0], q[1]);
        if (!r) { prev = null; continue; }
        const top = add('w' + W.i + '.' + s + '.top', W.at(s, -t / 2).concat(zt));
        link(r, top, H.par.h + IN - t / 2, 'z');                                  // up the inside face and onto the parapet
        let above = top, za = zt;
        for (const z of levels.slice().reverse()) { const k = add('w' + W.i + '.' + s + '.' + z, W.at(s, 60).concat(z)); link(above, k, za - z + (above === top ? t / 2 + 60 : 0), 'z'); above = k; za = z; }
        if (prev != null && s - prev <= step + 1) for (const z of levels) link('w' + W.i + '.' + prev + '.' + z, 'w' + W.i + '.' + s + '.' + z, s - prev, 'w' + W.i);
        prev = s;
      }
    }
    // the ends
    const hook = (e, key) => {
      if (e.on === 'roof') { const r = roofAt(e.at[0], e.at[1]); if (r) return r; const k = add(key, [e.at[0], e.at[1], zr]); let best = null, bd = 1e12; for (const [kk, p] of nodes) if (kk[0] === 'r') { const d = Math.abs(p[0] - e.at[0]) + Math.abs(p[1] - e.at[1]); if (d < bd) { bd = d; best = kk; } } link(k, best, bd, 'h'); return k; }
      if (e.on === 'wall') { const W = walls[e.wall], k = add(key, W.at(e.s, 60).concat(e.z)); for (const s of W.ss) { const kk = 'w' + W.i + '.' + s + '.' + Math.round(e.z); if (nodes.has(kk) && Math.abs(s - e.s) <= step) link(k, kk, Math.abs(s - e.s), 'w' + W.i); } return k; }
      const k = add(key, [e.at[0], e.at[1], 0]);
      for (const W of walls) for (const s of W.ss) { const kk = 'w' + W.i + '.' + s + '.0'; if (!nodes.has(kk)) continue; const p = nodes.get(kk); const along = Math.abs((e.at[0] - p[0]) * W.u[0] + (e.at[1] - p[1]) * W.u[1]); if (along <= step / 2 + 1) link(k, kk, hyp(p[0] - e.at[0], p[1] - e.at[1]), 'g'); }
      return k;
    };
    const A = hook(from, 'from'), Z = hook(to, 'to');
    // the shortest way, a bend counted as BEND mm (the state is the place and the way it was reached)
    const D = new Map([[A + '|', 0]]), prev = new Map(), done = new Set(), heap = [[0, A, '']];
    let end = null;
    while (heap.length) {
      let m = 0; for (let i = 1; i < heap.length; i++) if (heap[i][0] < heap[m][0]) m = i;
      const [d, u, dir] = heap.splice(m, 1)[0], ku = u + '|' + dir;
      if (done.has(ku)) continue; done.add(ku);
      if (u === Z) { end = ku; break; }
      for (const [v, w, dd] of adj.get(u)) { const kv = v + '|' + dd, nd = d + w + (dir && dir !== dd ? BEND : 0); if (nd < (D.has(kv) ? D.get(kv) : Infinity)) { D.set(kv, nd); prev.set(kv, ku); heap.push([nd, v, dd]); } }
    }
    if (!end) return null;
    const keys = []; for (let k = end; k; k = prev.get(k)) keys.unshift(k);
    const raw = keys.map((k) => nodes.get(k.split('|')[0]));
    let L = 0; for (let i = 1; i < raw.length; i++) L += hyp(raw[i][0] - raw[i - 1][0], raw[i][1] - raw[i - 1][1], raw[i][2] - raw[i - 1][2]);
    const pts = raw.filter((q, i, a) => { if (i === 0 || i === a.length - 1) return true; const p = a[i - 1], x = a[i + 1], v1 = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], v2 = [x[0] - q[0], x[1] - q[1], x[2] - q[2]], l1 = hyp(...v1) || 1, l2 = hyp(...v2) || 1; return (v1[0] * v2[0] + v1[1] * v2[1] + v1[2] * v2[2]) / (l1 * l2) < 0.9999; });
    return { L: Math.round(L), bends: pts.length - 2, pts: pts.map((q) => q.map(Math.round)), nodes: nodes.size };
  }
  /* the cable to order for a route: 10% slack and 1 m at each end, rounded up to a whole metre (an assumption) */
  const cable = (mm, runs) => (runs || 1) * Math.ceil((mm / 1000) * 1.1 + 2);
  root.ROUTE = { route, cable };
  if (typeof module !== 'undefined' && module.exports) module.exports = root.ROUTE;
})(typeof globalThis !== 'undefined' ? globalThis : this);

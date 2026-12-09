/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved.
   Developed by Shravan Chaudhary for ST Green Energy, Agra. Proprietary software:
   not for copying or redistribution without his written permission. */
/* Prototype for the proposal of 9 Dec 2026 (not part of the app, see docs/outline-electrical-solution.md): a
   rough finger stroke to a clean outline.
   The stroke gives which walls there are and which way each runs; the lengths are typed after. */
const hyp = Math.hypot;
function rdp(p, eps) {
  if (p.length < 3) return p.slice();
  const a = p[0], b = p[p.length - 1], dx = b[0] - a[0], dy = b[1] - a[1], l = hyp(dx, dy) || 1e-9;
  let k = -1, dm = 0;
  for (let i = 1; i < p.length - 1; i++) { const d = l < 1e-6 ? hyp(p[i][0] - a[0], p[i][1] - a[1]) : Math.abs(dy * (p[i][0] - a[0]) - dx * (p[i][1] - a[1])) / l; if (d > dm) { dm = d; k = i; } }
  if (dm <= eps) return [a, b];
  const L = rdp(p.slice(0, k + 1), eps), R = rdp(p.slice(k), eps);
  return L.slice(0, -1).concat(R);
}
const area = (p) => { let s = 0; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length]; s += a[0] * b[1] - b[0] * a[1]; } return s / 2; };
function crosses(p) {
  const n = p.length, o = (u, v, w) => Math.sign((v[0] - u[0]) * (w[1] - u[1]) - (v[1] - u[1]) * (w[0] - u[0]));
  const X = (a, b, c, d) => o(a, b, c) * o(a, b, d) < 0 && o(c, d, a) * o(c, d, b) < 0;
  for (let i = 0; i < n; i++) for (let j = i + 2; j < n; j++) { if (i === 0 && j === n - 1) continue; if (X(p[i], p[(i + 1) % n], p[j], p[(j + 1) % n])) return true; }
  return false;
}
/* which way an edge runs: r, u, l, d when within `snap` degrees of an axis, else s (slanted). y grows upward here. */
function dirOf(a, b, snap) {
  const t = (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI, q = ((Math.round(t / 90) * 90) % 360 + 360) % 360, off = Math.abs(((t - q + 540) % 360) - 180);
  return off <= snap ? { 0: 'r', 90: 'u', 180: 'l', 270: 'd' }[q] : 's';
}
/* raw: [[x, y]...] in screen pixels (y down). Returns { ok, pts (ccw, y up, wall 1 the front), dirs, why } */
function fromStroke(raw, o) {
  o = Object.assign({ snap: 30, eps: 0.05, tiny: 0.09, cluster: 0.035, round: 0.2 }, o || {});
  let p = [];
  for (const q of raw) { const v = [q[0], -q[1]]; if (!p.length || hyp(v[0] - p[p.length - 1][0], v[1] - p[p.length - 1][1]) >= 2) p.push(v); }
  if (p.length < 8) return { ok: false, why: 'short' };
  const xs = p.map((q) => q[0]), ys = p.map((q) => q[1]), w = Math.max(...xs) - Math.min(...xs), h = Math.max(...ys) - Math.min(...ys), D = hyp(w, h), S = Math.max(w, h);
  if (S < 40) return { ok: false, why: 'small' };
  // the general tilt of the drawing: a phone is rarely held square. Take the tilt (within 15 degrees) that
  // puts the most stroke length along the axes, and turn the stroke back by it.
  let best = 0, bs = -1;
  for (let t = -15; t <= 15; t += 1) {
    let s = 0;
    for (let i = 0; i + 4 < p.length; i += 2) { const a = p[i], b = p[i + 4], ang = (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI - t, off = Math.abs(((ang % 90) + 90) % 90 - 45); s += hyp(b[0] - a[0], b[1] - a[1]) * (off > 33 ? 1 : 0); }
    if (s > bs + 1e-9) { bs = s; best = t; } else if (Math.abs(s - bs) < 1e-9 && Math.abs(t) < Math.abs(best)) best = t;
  }
  if (best) { const c = Math.cos((-best * Math.PI) / 180), sn = Math.sin((-best * Math.PI) / 180); p = p.map((q) => [q[0] * c - q[1] * sn, q[0] * sn + q[1] * c]); }
  // start the ring at a far corner so that the place the finger started is not taken for a corner
  const cx = p.reduce((a, q) => a + q[0], 0) / p.length, cy = p.reduce((a, q) => a + q[1], 0) / p.length;
  let k0 = 0, dm = -1; p.forEach((q, i) => { const d = hyp(q[0] - cx, q[1] - cy); if (d > dm) { dm = d; k0 = i; } });
  const ring = p.slice(k0).concat(p.slice(0, k0)); ring.push(ring[0]);
  let v = rdp(ring, o.eps * D).slice(0, -1);
  // tidy: merge walls that run the same way, drop walls too short to be meant, drop spikes
  const clean = () => {
    for (let guard = 0; guard < 60; guard++) {
      const n = v.length; if (n < 3) return;
      let done = true;
      for (let i = 0; i < n; i++) {
        const a = v[(i + n - 1) % n], b = v[i], c = v[(i + 1) % n], d1 = dirOf(a, b, o.snap), d2 = dirOf(b, c, o.snap);
        const opp = { r: 'l', l: 'r', u: 'd', d: 'u' };
        const turn = Math.abs(((Math.atan2(c[1] - b[1], c[0] - b[0]) - Math.atan2(b[1] - a[1], b[0] - a[0])) * 180) / Math.PI);
        const t = Math.min(turn, 360 - turn);
        if ((d1 !== 's' && d1 === d2) || (d1 === 's' && d2 === 's' && t < 30) || (d1 !== 's' && opp[d1] === d2) || t < 14) { v.splice(i, 1); done = false; break; }
      }
      if (!done) continue;
      // a short slanted piece between two walls that run along the same axis is a step drawn in a hurry:
      // it is taken as square to them
      let sq = -1;
      for (let i = 0; i < v.length && sq < 0; i++) {
        const n2 = v.length, a = v[i], b = v[(i + 1) % n2], pa = v[(i + n2 - 1) % n2], nb = v[(i + 2) % n2];
        if (dirOf(a, b, o.snap) !== 's') continue;
        const d1 = dirOf(pa, a, o.snap), d2 = dirOf(b, nb, o.snap), lv = (d) => d === 'r' || d === 'l', up = (d) => d === 'u' || d === 'd';
        if (((lv(d1) && lv(d2)) || (up(d1) && up(d2))) && hyp(b[0] - a[0], b[1] - a[1]) < 0.34 * S) sq = i;
      }
      if (sq >= 0) {
        const n2 = v.length, a = v[sq], b = v[(sq + 1) % n2], d1 = dirOf(v[(sq + n2 - 1) % n2], a, o.snap);
        if (d1 === 'r' || d1 === 'l') { const x = (a[0] + b[0]) / 2; v[sq] = [x, a[1]]; v[(sq + 1) % n2] = [x, b[1]]; } else { const y = (a[1] + b[1]) / 2; v[sq] = [a[0], y]; v[(sq + 1) % n2] = [b[0], y]; }
        continue;
      }
      // a rounded corner: a short slanted piece between a level wall and an upright one is the corner itself
      let rc = -1;
      for (let i = 0; i < v.length && rc < 0; i++) {
        const n2 = v.length, a = v[i], b = v[(i + 1) % n2], pa = v[(i + n2 - 1) % n2], nb = v[(i + 2) % n2];
        if (dirOf(a, b, o.snap) !== 's') continue;
        const d1 = dirOf(pa, a, o.snap), d2 = dirOf(b, nb, o.snap), lv = (d) => d === 'r' || d === 'l', up = (d) => d === 'u' || d === 'd';
        if (((lv(d1) && up(d2)) || (up(d1) && lv(d2))) && hyp(b[0] - a[0], b[1] - a[1]) < o.round * S && n2 > 4) rc = i;
      }
      if (rc >= 0) { const n2 = v.length, a = v[rc], b = v[(rc + 1) % n2], d1 = dirOf(v[(rc + n2 - 1) % n2], a, o.snap); v[rc] = d1 === 'r' || d1 === 'l' ? [b[0], a[1]] : [a[0], b[1]]; v.splice((rc + 1) % n2, 1); continue; }
      // the shortest wall, if too short to be meant: take it out by joining its ends
      let m = -1, ml = Infinity;
      for (let i = 0; i < v.length; i++) { const a = v[i], b = v[(i + 1) % v.length], l = hyp(b[0] - a[0], b[1] - a[1]); if (l < ml) { ml = l; m = i; } }
      if (ml < o.tiny * S && v.length > 3) {
        const n2 = v.length, a = v[m], b = v[(m + 1) % n2], pa = v[(m + n2 - 1) % n2], nb = v[(m + 2) % n2];
        // the corner where the wall before and the wall after would meet
        const d1 = dirOf(pa, a, o.snap), d2 = dirOf(b, nb, o.snap);
        let q = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
        if (d1 !== 's' && d2 !== 's' && d1 !== d2 && { r: 'l', l: 'r', u: 'd', d: 'u' }[d1] !== d2) q = d1 === 'r' || d1 === 'l' ? [b[0], a[1]] : [a[0], b[1]];
        v[m] = q; v.splice((m + 1) % n2, 1); continue;
      }
      return;
    }
  };
  clean();
  if (v.length < 3) return { ok: false, why: 'few' };
  // square it: a level wall has one height, an upright wall one x
  const n = v.length, dirs = v.map((q, i) => dirOf(q, v[(i + 1) % n], o.snap));
  const H = (d) => d === 'r' || d === 'l', V = (d) => d === 'u' || d === 'd';
  const ey = dirs.map((d, i) => (H(d) ? (v[i][1] + v[(i + 1) % n][1]) / 2 : null)), ex = dirs.map((d, i) => (V(d) ? (v[i][0] + v[(i + 1) % n][0]) / 2 : null));
  let P = v.map((q, i) => { const a = (i + n - 1) % n; return [ex[a] != null ? ex[a] : ex[i] != null ? ex[i] : q[0], ey[a] != null ? ey[a] : ey[i] != null ? ey[i] : q[1]]; });
  // walls that nearly line up are made to line up, unless that folds the shape
  const snapTo = (idx) => {
    const val = [...new Set(P.map((q) => q[idx]))].sort((a, b) => a - b), map = new Map();
    let g = [val[0]];
    const flush = () => { const m = g.reduce((a, b) => a + b, 0) / g.length; g.forEach((x) => map.set(x, m)); };
    for (let i = 1; i < val.length; i++) { if (val[i] - g[g.length - 1] <= o.cluster * S) g.push(val[i]); else { flush(); g = [val[i]]; } }
    flush();
    const Q = P.map((q) => { const c = q.slice(); c[idx] = map.get(q[idx]); return c; });
    let fine = !crosses(Q) && Math.abs(area(Q)) > 0.5 * Math.abs(area(P));
    for (let i = 0; fine && i < Q.length; i++) { const a = Q[i], b = Q[(i + 1) % Q.length]; if (hyp(a[0] - b[0], a[1] - b[1]) < 1) fine = false; }
    if (fine) P = Q;
  };
  snapTo(0); snapTo(1);
  // after squaring: no wall of no length, no two walls in a row that run the same way
  for (let guard = 0; guard < 40; guard++) {
    const k = P.length; let cut = -1;
    for (let i = 0; i < k && cut < 0; i++) {
      const a = P[(i + k - 1) % k], b = P[i], c = P[(i + 1) % k];
      if (hyp(c[0] - b[0], c[1] - b[1]) < 1 || hyp(b[0] - a[0], b[1] - a[1]) < 1) cut = i;
      else { const d1 = dirOf(a, b, 2), d2 = dirOf(b, c, 2); if (d1 !== 's' && (d1 === d2 || { r: 'l', l: 'r', u: 'd', d: 'u' }[d1] === d2)) cut = i; }
    }
    if (cut < 0 || k <= 3) break;
    P.splice(cut, 1);
  }
  if (P.length < 3) return { ok: false, why: 'few' };
  if (crosses(P)) return { ok: false, why: 'crosses' };
  if (Math.abs(area(P)) < 0.02 * w * h) return { ok: false, why: 'flat' };
  if (area(P) < 0) P = P.slice().reverse();
  // wall 1: the lowest level wall going right (the front, at the foot of the screen); the leftmost if two
  const m = P.length, D2 = P.map((q, i) => dirOf(q, P[(i + 1) % m], 1));
  let f = -1;
  for (let i = 0; i < m; i++) if (D2[i] === 'r' && (f < 0 || P[i][1] < P[f][1] - 1e-6 || (Math.abs(P[i][1] - P[f][1]) < 1e-6 && P[i][0] < P[f][0]))) f = i;
  if (f < 0) f = 0;
  const pts = P.slice(f).concat(P.slice(0, f));
  return { ok: true, pts, dirs: pts.map((q, i) => dirOf(q, pts[(i + 1) % m], 1)), tilt: best };
}
module.exports = { fromStroke, dirOf, area, crosses, rdp };

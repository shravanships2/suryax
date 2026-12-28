/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved.
   Developed by Shravan Chaudhary for ST Green Energy, Agra. Proprietary software:
   not for copying or redistribution without his written permission. */
/* A shape from what a tape can give. Draw makes an outline wall by wall: a wall along one of four
   directions with its length, or a slanted wall to a point tapped roughly, with or without its
   length. A tape cannot measure an angle, so none is asked: the corners are worked out from the
   lengths, the diagonals typed and the walls known to be square to each other, as the corners that
   agree best with all of them (least squares). Lengths in mm. */
(function (root) {
  const RP = root.RP || (root.RP = {});
  const DIRS = { r: 0, u: 90, l: 180, d: 270 };

  /* rough: corners as drawn. meas: { len: [{ a, b, L, diag }] (a, b corner numbers),
     rel: [{ i, j, d }] (wall j runs d degrees round from wall i), square: [corner numbers] }.
     Corner 0 stays at the origin and wall 0 along +x. Levenberg-Marquardt. */
  function solve(rough, meas, opt) {
    const n = rough.length, o = Object.assign({ sLen: 10, sDiag: 15, sSq: 0.004, sDraw: 3000 }, opt || {});
    const len = meas.len || [], rel = meas.rel || [], square = meas.square || [];
    const pack = (P) => [P[1][0]].concat(...P.slice(2).map((p) => [p[0], p[1]]));
    const unpack = (v) => { const P = [[0, 0], [v[0], 0]]; for (let i = 2; i < n; i++) P.push([v[1 + (i - 2) * 2], v[2 + (i - 2) * 2]]); return P; };
    const a0 = Math.atan2(rough[1][1] - rough[0][1], rough[1][0] - rough[0][0]), ca = Math.cos(-a0), sa = Math.sin(-a0);
    const R = rough.map((p) => { const x = p[0] - rough[0][0], y = p[1] - rough[0][1]; return [x * ca - y * sa, x * sa + y * ca]; });
    const dirOf = (P, i) => { const p = P[i], q = P[(i + 1) % n], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; return [(q[0] - p[0]) / l, (q[1] - p[1]) / l]; };
    const res = (v) => {
      const P = unpack(v), r = [];
      for (const m of len) r.push((Math.hypot(P[m.b][0] - P[m.a][0], P[m.b][1] - P[m.a][1]) - m.L) / (m.diag ? o.sDiag : o.sLen));
      for (const m of rel) {              // the sine of how far wall j is from d degrees round from wall i
        const di = dirOf(P, m.i), dj = dirOf(P, m.j), t = (m.d * Math.PI) / 180, ex = di[0] * Math.cos(t) - di[1] * Math.sin(t), ey = di[0] * Math.sin(t) + di[1] * Math.cos(t);
        r.push((ex * dj[1] - ey * dj[0]) / o.sSq);
        r.push(Math.min(0, ex * dj[0] + ey * dj[1]) / o.sSq);     // and not the other way round
      }
      for (const i of square) {
        const p = P[(i + n - 1) % n], q = P[i], t = P[(i + 1) % n], ux = p[0] - q[0], uy = p[1] - q[1], wx = t[0] - q[0], wy = t[1] - q[1];
        r.push((ux * wx + uy * wy) / ((Math.hypot(ux, uy) || 1) * (Math.hypot(wx, wy) || 1)) / o.sSq);
      }
      const v0 = pack(R);
      for (let i = 0; i < v.length; i++) r.push((v[i] - v0[i]) / o.sDraw);   // the drawing: a very weak pull
      return r;
    };
    let v = pack(R), lam = 1e-3, r = res(v), cost = r.reduce((a, b) => a + b * b, 0), it = 0;
    for (; it < 200; it++) {
      const m = v.length, J = [];
      for (let j = 0; j < m; j++) { const h = 1e-3 * Math.max(1, Math.abs(v[j]) * 1e-3), w = v.slice(); w[j] += h; const r2 = res(w); J.push(r2.map((x, k) => (x - r[k]) / h)); }
      const A = [], g = [];
      for (let i = 0; i < m; i++) { A.push([]); g.push(-J[i].reduce((a, x, k) => a + x * r[k], 0)); for (let j = 0; j < m; j++) A[i].push(J[i].reduce((a, x, k) => a + x * J[j][k], 0)); }
      let done = false;
      for (let tries = 0; tries < 12; tries++) {
        const M = A.map((row, i) => row.map((x, j) => x + (i === j ? lam * (A[i][i] + 1e-9) : 0))), b = g.slice();
        for (let i = 0; i < m; i++) {
          let p = i;
          for (let k = i + 1; k < m; k++) if (Math.abs(M[k][i]) > Math.abs(M[p][i])) p = k;
          [M[i], M[p]] = [M[p], M[i]]; [b[i], b[p]] = [b[p], b[i]];
          for (let k = i + 1; k < m; k++) { const f = M[k][i] / (M[i][i] || 1e-12); for (let j = i; j < m; j++) M[k][j] -= f * M[i][j]; b[k] -= f * b[i]; }
        }
        const d = new Array(m);
        for (let i = m - 1; i >= 0; i--) { let s = b[i]; for (let j = i + 1; j < m; j++) s -= M[i][j] * d[j]; d[i] = s / (M[i][i] || 1e-12); }
        const w = v.map((x, i) => x + d[i]), r2 = res(w), c2 = r2.reduce((a, x) => a + x * x, 0);
        if (c2 < cost) { const step = Math.max(...d.map(Math.abs)); v = w; r = r2; done = cost - c2 < 1e-12 || step < 1e-4; cost = c2; lam = Math.max(lam / 5, 1e-9); break; }
        lam *= 5;
        if (tries === 11) done = true;
      }
      if (done) break;
    }
    const P = unpack(v), miss = len.map((m) => Math.hypot(P[m.b][0] - P[m.a][0], P[m.b][1] - P[m.a][1]) - m.L);
    const ang = P.map((q, i) => { const p = P[(i + n - 1) % n], t = P[(i + 1) % n]; return (Math.acos(Math.max(-1, Math.min(1, ((p[0] - q[0]) * (t[0] - q[0]) + (p[1] - q[1]) * (t[1] - q[1])) / ((Math.hypot(p[0] - q[0], p[1] - q[1]) || 1) * (Math.hypot(t[0] - q[0], t[1] - q[1]) || 1))))) * 180) / Math.PI; });
    return { P, miss, ang, it, free: 2 * n - 3, known: len.length + rel.length + square.length, worst: Math.max(0, ...miss.map(Math.abs)) };
  }

  /* The walls as drawn, in order: { dir: 'r' | 'u' | 'l' | 'd', L } or a slanted wall
     { to: [x, y] (tapped, rough), L (may be missing) }. The last wall, back to the start, is not
     drawn: it is worked out. `extra`: lengths typed after closing: { len: [{ a, b, L, diag }] }.
     Square walls that do not come back square to the start are a slip of the pad, unless
     opts.slant says the last wall really slants.
     10 Dec 2026 (Bharat: "when im joinging or tapping on the first point after coming round it makes 5th
     wall it's not joining"): walls that come back to the start (within CLOSE) have closed the outline
     themselves, their last wall is the closing wall and no wall of 0 mm is added after it; a last slanted
     wall tapped within opts.snap of the start is the closing wall (with its length when one was typed;
     with none it is worked out, as when Close is pressed). Square
     walls whose closing would run along wall 1 or along the last wall did not come back: two opposite
     sides differ, and that is said.
     Returns { pts (whole mm, in the drawing's own frame from the start corner), walls: [{ L, typed,
     slant }] with the closing wall last, ok, exact (false: more numbers are needed), need (what to
     measure next), issues: [text], back (the last wall drawn closes the outline) } */
  const CLOSE = 30;
  function walk(walls, extra, opts) {
    const issues = [];
    let slip = false;
    walls = (walls || []).slice();
    const tail = walls[walls.length - 1], snap = (opts && opts.snap) || 600;
    const tapBack = walls.length >= 3 && tail && !tail.dir && tail.to && Math.hypot(tail.to[0], tail.to[1]) <= snap;
    if (tapBack && !tail.L) walls.pop();
    if (walls.length < 2) return { ok: false, pts: [], walls: [], issues: ['Add at least two walls.'] };
    const vec = (dir) => { const t = (DIRS[dir] * Math.PI) / 180; return [Math.round(Math.cos(t)), Math.round(Math.sin(t))]; };
    // the drawing as it stands: straight walls by their numbers, slanted ones to where they were tapped
    const rough = [[0, 0]];
    for (const w of walls) {
      const p = rough[rough.length - 1];
      if (w.dir) { const d = vec(w.dir); rough.push([p[0] + d[0] * w.L, p[1] + d[1] * w.L]); }
      else if (w.L) { const dx = w.to[0] - p[0], dy = w.to[1] - p[1], l = Math.hypot(dx, dy) || 1; rough.push([p[0] + (dx / l) * w.L, p[1] + (dy / l) * w.L]); }
      else rough.push([w.to[0], w.to[1]]);
    }
    const end = rough[rough.length - 1], back = walls.length >= 3 && (Math.hypot(end[0], end[1]) <= CLOSE || (tapBack && !!tail.L));
    if (back) rough.pop();
    const n = rough.length;
    const typed = (extra && extra.len) || [];
    const slanted = walls.some((w) => !w.dir);
    let P = rough, exact = true, need = null;
    if (!slanted && !typed.length) {
      if (back) {
        // the last wall keeps its direction: its first corner goes onto the line through the start
        P = rough.map((p) => p.slice());
        if (vec(walls[walls.length - 1].dir)[0]) P[n - 1][1] = 0; else P[n - 1][0] = 0;
      } else {
        // every wall square: the shape must come back to the start along one of the four directions
        const last = rough[n - 1], dx = -last[0], dy = -last[1], off = Math.min(Math.abs(dx), Math.abs(dy));
        const cd = Math.abs(dx) >= Math.abs(dy) ? (dx > 0 ? 'r' : 'l') : dy > 0 ? 'u' : 'd';
        if (off > 30) { if (!(opts && opts.slant)) { issues.push(squareMiss(walls, dx, dy)); slip = true; } }
        else if (axis(cd) === axis(walls[0].dir) || axis(cd) === axis(walls[walls.length - 1].dir)) issues.push(notBack(walls, dx, dy, cd));
        else if (off > 0) { P = rough.map((p) => p.slice()); if (Math.abs(dx) < Math.abs(dy)) P[n - 1][0] = 0; else P[n - 1][1] = 0; }
      }
    } else {
      const len = [], rel = [];
      walls.forEach((w, i) => { if (w.L) len.push({ a: i, b: (i + 1) % n, L: w.L }); });
      for (const m of typed) len.push(m);
      const ref = walls.findIndex((w) => w.dir);
      walls.forEach((w, i) => { if (w.dir && i !== ref) rel.push({ i: ref, j: i, d: DIRS[w.dir] - DIRS[walls[ref].dir] }); });
      const s = solve(rough, { len, rel });
      // back into the frame of the drawing: wall 0 as it was drawn
      const a = Math.atan2(rough[1][1], rough[1][0]), c = Math.cos(a), sn = Math.sin(a);
      P = s.P.map((p) => [p[0] * c - p[1] * sn, p[0] * sn + p[1] * c]);
      const known = len.length + rel.length, free = 2 * n - 3;
      if (known < free) {
        exact = false;
        const noLen = walls.findIndex((w) => !w.dir && !w.L);
        const has = (x, y) => len.some((m) => (m.a === x && m.b === y) || (m.a === y && m.b === x));
        if (noLen >= 0) need = { wall: noLen };
        else if (!has(n - 1, 0)) need = { wall: n - 1 };
        else { for (let k = 0; k < n && !need; k++) { const x = k, y = (k + 2) % n; if (n > 3 && !has(x, y)) need = { a: x, b: y }; } }
      }
      len.forEach((m, k) => { if (Math.abs(s.miss[k]) > 15) issues.push((m.diag ? 'The diagonal ' + (m.a + 1) + ' to ' + (m.b + 1) : 'Wall ' + (m.a + 1)) + ' is inconsistent with the other measurements by ' + Math.round(Math.abs(s.miss[k])) + ' mm.'); });
    }
    const pts = P.map((p) => [Math.round(p[0]), Math.round(p[1])]);
    const out = [];
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n], w = walls[i];
      const t = typed.find((m) => !m.diag && ((m.a === i && m.b === (i + 1) % n) || (m.b === i && m.a === (i + 1) % n)));
      out.push({ L: Math.round(Math.hypot(q[0] - p[0], q[1] - p[1])), typed: !!((w && w.L) || t), slant: w ? !w.dir : Math.min(Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1])) > 30 });
    }
    let area = 0;
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
    if (Math.abs(area) < 1e4) issues.push('The walls do not enclose an area.');
    if (crosses(pts)) issues.push('Walls cross each other.');
    return { ok: !issues.length, slip, back, pts, walls: out, exact, need, issues, diag: n >= 4 ? Math.round(Math.hypot(pts[2][0] - pts[0][0], pts[2][1] - pts[0][1])) : null };
  }
  const axis = (k) => (k === 'r' || k === 'l' ? 'h' : 'v');
  /* square walls whose closing wall would run along wall 1 or along the last wall: the outline did not come
     back to the start, so two opposite sides differ */
  function notBack(walls, dx, dy, cd) {
    const gap = Math.round(Math.max(Math.abs(dx), Math.abs(dy))).toLocaleString('en-IN');
    const nums = { r: [], l: [], u: [], d: [] };
    walls.forEach((w, i) => nums[w.dir].push(i + 1));
    const [a, b] = axis(cd) === 'h' ? [nums.r, nums.l] : [nums.u, nums.d];
    const side = (x) => (x.length === 1 ? 'wall ' + x[0] : 'walls ' + x.join(' + '));
    if (!a.length || !b.length) return 'The outline does not close at corner 1: off by ' + gap + ' mm. Check the lengths.';
    return (a.length === 1 && b.length === 1 ? 'Walls ' + a[0] + ' and ' + b[0] : 'Opposite sides (' + side(a) + ' and ' + side(b) + ')') + ' differ by ' + gap + ' mm, so the outline does not close at corner 1. Check the lengths.';
  }
  /* why square walls do not close: which two sides differ, in mm */
  function squareMiss(walls, dx, dy) {
    const sum = { r: 0, l: 0, u: 0, d: 0 }, nums = { r: [], l: [], u: [], d: [] };
    walls.forEach((w, i) => { sum[w.dir] += w.L; nums[w.dir].push(i + 1); });
    // the last wall closes one direction; the other must already agree
    const hor = Math.abs(sum.r - sum.l), ver = Math.abs(sum.u - sum.d);
    const pick = Math.abs(dx) < Math.abs(dy) ? ['r', 'l', hor] : ['u', 'd', ver];
    const a = nums[pick[0]], b = nums[pick[1]];
    const side = (x) => (x.length === 1 ? 'wall ' + x[0] : 'walls ' + x.join(' + '));
    if (a.length && b.length) return (a.length === 1 && b.length === 1 ? 'Walls ' + a[0] + ' and ' + b[0] : 'Opposite sides (' + side(a) + ' and ' + side(b) + ')') + ' differ by ' + Math.round(pick[2]).toLocaleString('en-IN') + ' mm. Check the lengths, or mark the last wall as slanted.';
    return 'The outline does not close: off by ' + Math.round(Math.min(Math.abs(dx), Math.abs(dy))) + ' mm.';
  }
  function crosses(p) {
    const n = p.length, X = (a, b, c, d) => { const o = (u, v, w) => Math.sign((v[0] - u[0]) * (w[1] - u[1]) - (v[1] - u[1]) * (w[0] - u[0])); return o(a, b, c) * o(a, b, d) < 0 && o(c, d, a) * o(c, d, b) < 0; };
    for (let i = 0; i < n; i++) for (let j = i + 2; j < n; j++) { if (i === 0 && j === n - 1) continue; if (X(p[i], p[(i + 1) % n], p[j], p[(j + 1) % n])) return true; }
    return false;
  }

  /* ---------- 7.0.0: the outlines asked by their numbers, without drawing ----------
     An L: the whole length and depth and the piece that is missing at one corner (0 front left, 1 front right, 2 rear right, 3 rear left), as its two sides. Wall 1 stays the front wall,
     its left end the start; { pts } or { why } (the piece as large as the roof) */
  function cutCorner(l, w, cl, cw, corner) {
    if (!(l > 0 && w > 0 && cl > 0 && cw > 0)) return { why: 'Enter all four lengths' };
    if (cl >= l - 300 || cw >= w - 300) return { why: cl >= l - 300 ? 'The missing corner is as long as the front' : 'The missing corner is as deep as the side' };
    const P = [
      [[cl, 0], [l, 0], [l, w], [0, w], [0, cw], [cl, cw]],
      [[0, 0], [l - cl, 0], [l - cl, cw], [l, cw], [l, w], [0, w]],
      [[0, 0], [l, 0], [l, w - cw], [l - cl, w - cw], [l - cl, w], [0, w]],
      [[0, 0], [l, 0], [l, w], [cl, w], [cl, w - cw], [0, w - cw]],
    ][((corner || 0) + 4) % 4];
    return { pts: P.map((q) => q.map(Math.round)) };
  }
  /* A roof whose corners are not square: its four sides and the diagonal from the front left corner to the rear right one, by the tape (it cannot measure an angle). Two triangles over
     the diagonal: { pts } or { why, range: [least, most] of the diagonal } where the lengths do not meet */
  function slanted(front, right, rear, left, diag) {
    if (!(front > 0 && right > 0 && rear > 0 && left > 0)) return { why: 'Enter the four sides' };
    const lo = Math.max(Math.abs(front - right), Math.abs(rear - left)), hi = Math.min(front + right, rear + left);
    if (hi - lo < 2) return { why: 'The four sides do not close: measure them again' };
    // the least and the most a diagonal of a roof can be: no corner under 25 or over 155 degrees
    const by = (a, b, deg) => Math.sqrt(a * a + b * b - 2 * a * b * Math.cos((deg * Math.PI) / 180)), least = Math.max(by(front, right, 25), by(rear, left, 25)), most = Math.min(by(front, right, 155), by(rear, left, 155));
    const range = [Math.ceil(Math.max(lo + 1, least)), Math.floor(Math.min(hi - 1, most))];
    if (range[0] > range[1]) return { why: 'The four sides do not close: measure them again' };
    if (!(diag > 0)) return { why: 'Enter the diagonal', range };
    if (diag < range[0] || diag > range[1]) return { why: 'The diagonal does not meet the sides', range };
    const cx = (front * front + diag * diag - right * right) / (2 * front), cy = Math.sqrt(Math.max(0, diag * diag - cx * cx));
    const t = Math.atan2(cy, cx), k = (left * left + diag * diag - rear * rear) / (2 * left * diag), a = t + Math.acos(Math.max(-1, Math.min(1, k)));
    const pts = [[0, 0], [front, 0], [cx, cy], [left * Math.cos(a), left * Math.sin(a)]].map((q) => q.map(Math.round));
    if (crosses(pts)) return { why: 'The diagonal does not meet the sides', range };
    return { pts, range };
  }
  /* the diagonal the four sides would have if the front left corner were square: the value offered before it is measured */
  const squareDiag = (front, right, rear, left) => { const q = slanted(front, right, rear, left, Math.hypot(front, right)); return q.pts ? Math.round(Math.hypot(front, right)) : q.range ? Math.round((q.range[0] + q.range[1]) / 2) : null; };

  /* 7.0.0 (the fourth improvement round: the rear side of a slanted roof was put right by 82 mm, and the front that had been taped was 81 mm longer): the numbers an outline is made of, read from the outline itself:
     { k: 'l', c: the missing corner, v: [front, side, cut front, cut side] } of an L, { k: 'quad', v: [front, right, rear, left, diagonal] } of four walls that are not all square; null for any other. pts:
     anticlockwise, the front first. kept: the numbers as they were typed, taken while the outline still is theirs (same; corners are kept in whole mm, so a side read back can be 1 off) */
  function numbersOf(pts, kept) {
    const n = pts.length, len = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]), sq = (i) => { const a = pts[i], b = pts[(i + 1) % n], c = pts[(i + 2) % n]; return Math.abs((b[0] - a[0]) * (c[0] - b[0]) + (b[1] - a[1]) * (c[1] - b[1])) <= 0.01 * len(a, b) * len(b, c); };
    const as = (k, v, c) => (kept && kept.k === k && (c == null || kept.c === c) && Array.isArray(kept.v) && kept.v.length === v.length && v.every((x, i) => Math.abs(x - kept.v[i]) <= 2.5) ? { k, v: kept.v.slice(), c, same: true } : { k, v: v.map(Math.round), c, same: false });
    // (four sides that were typed stay these four, however little they are off square: rear 12,100 against front 12,000 is no rectangle to who measured it)
    if (n === 4) { const q = as('quad', [0, 1, 2, 3].map((i) => len(pts[i], pts[(i + 1) % 4])).concat(len(pts[0], pts[2]))); return q.same || ![0, 1, 2, 3].every(sq) ? q : null; }
    if (n !== 6 || ![0, 1, 2, 3, 4, 5].every(sq)) return null;
    const F = frameOf(pts, true), q = pts.map(F.to), xs = q.map((v) => v[0]), ys = q.map((v) => v[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
    const corners = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], c = corners.findIndex((v) => !q.some((w) => len(v, w) < 5));
    const inner = q.find((v) => [x0, x1].every((x) => Math.abs(v[0] - x) > 5) && [y0, y1].every((y) => Math.abs(v[1] - y) > 5));
    return c < 0 || !inner ? null : as('l', [x1 - x0, y1 - y0, Math.abs(corners[c][0] - inner[0]), Math.abs(corners[c][1] - inner[1])], c);
  }
  /* the number of an L (k) and its value (v) that make wall i as long as L: a wall of the whole length or depth is that number, one at the inner corner the missing piece, the rest of a side is the whole less
     the missing piece */
  function numberOfWall(pts, nums, i, L) {
    const n = pts.length, a = pts[i], b = pts[(i + 1) % n], F = frameOf(pts, true), u = F.to(a), w = F.to(b), along = Math.abs(w[0] - u[0]) > Math.abs(w[1] - u[1]) ? 0 : 1, len = Math.hypot(w[0] - u[0], w[1] - u[1]);
    if (Math.abs(len - nums.v[along]) <= 2.5) return { k: along, v: L };
    // (the inner corner: where the outline turns the other way)
    const inner = (k) => { const p = pts[(k + n - 1) % n], q = pts[k], r = pts[(k + 1) % n]; return (q[0] - p[0]) * (r[1] - q[1]) - (q[1] - p[1]) * (r[0] - q[0]) < 0; };
    return { k: along + 2, v: inner(i) || inner((i + 1) % n) ? L : nums.v[along] - L };
  }
  /* the frame of an outline: along its front from the first corner, and into the house. square: all its corners are, and the direction is that of its longest wall (corners are kept in whole mm: a front of 1,500
     turned with the house reads half a mm off, 3 mm over a side of 9 m) */
  function frameOf(pts, square) {
    const n = pts.length, dir = (i) => { const a = pts[i], b = pts[(i + 1) % n], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return { L, d: [(b[0] - a[0]) / L, (b[1] - a[1]) / L] }; }, a = pts[0];
    let d = dir(0).d;
    if (square) { let e = pts.map((_, i) => dir(i)).sort((x, y) => y.L - x.L)[0].d; for (let k = 0; k < 4 && e[0] * d[0] + e[1] * d[1] < 0.7; k++) e = [-e[1], e[0]]; d = e; }
    return { to: (v) => [(v[0] - a[0]) * d[0] + (v[1] - a[1]) * d[1], -(v[0] - a[0]) * d[1] + (v[1] - a[1]) * d[0]], from: (v) => [a[0] + v[0] * d[0] - v[1] * d[1], a[1] + v[0] * d[1] + v[1] * d[0]] };
  }
  /* the outline with number i of these at L and all the others as they are; its front left corner and the line of its front stay where they were: { pts, v } or { why } */
  function withNumber(pts, nums, i, L) {
    const v = nums.v.slice(); v[i] = L;
    const r = nums.k === 'l' ? cutCorner(v[0], v[1], v[2], v[3], nums.c) : slanted(...v);
    if (!r.pts) return { why: nums.k === 'quad' && i < 4 && /diagonal/.test(r.why) ? 'This side does not meet the other three and the diagonal' : r.why };
    const F = frameOf(pts, nums.k === 'l'), q = pts.map(F.to), at = nums.k === 'l' ? [Math.min(...q.map((x) => x[0])), Math.min(...q.map((x) => x[1]))] : [0, 0];
    return { pts: r.pts.map((x) => F.from([x[0] + at[0], x[1] + at[1]]).map(Math.round)), v };
  }

  RP.shapefit = { DIRS, solve, walk, cutCorner, slanted, squareDiag, numbersOf, numberOfWall, withNumber };
  if (typeof module !== 'undefined' && module.exports) module.exports = RP.shapefit;
})(typeof globalThis !== 'undefined' ? globalThis : this);

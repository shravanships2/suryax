/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved.
   Developed by Shravan Chaudhary for ST Green Energy, Agra. Proprietary software:
   not for copying or redistribution without his written permission. */
// Shaky strokes of known shapes, as a finger might draw them on a 320 x 300 canvas, and how many come out right.
const { fromStroke, dirOf } = require('./sketch.js');
let seed = 12345; const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
const gauss = () => { let u = 0; for (let i = 0; i < 6; i++) u += rnd(); return (u - 3) / 0.7071; };
const SHAPES = {
  'Rectangle (4 walls)': [[0, 0], [4, 0], [4, 3], [0, 3]],
  'L shape (6)': [[0, 0], [4, 0], [4, 2], [2, 2], [2, 4], [0, 4]],
  'U shape (8)': [[0, 0], [5, 0], [5, 4], [3.5, 4], [3.5, 1.5], [1.5, 1.5], [1.5, 4], [0, 4]],
  'T shape (8)': [[1.5, 0], [3.5, 0], [3.5, 2.5], [5, 2.5], [5, 4], [0, 4], [0, 2.5], [1.5, 2.5]],
  'Z shape (8)': [[0, 0], [3, 0], [3, 2], [5, 2], [5, 4], [2, 4], [2, 2], [0, 2]],
  'Steps (8)': [[0, 0], [5, 0], [5, 1.5], [3.5, 1.5], [3.5, 3], [2, 3], [2, 4.5], [0, 4.5]],
  'Plus shape (12)': [[1.5, 0], [3.5, 0], [3.5, 1.5], [5, 1.5], [5, 3.5], [3.5, 3.5], [3.5, 5], [1.5, 5], [1.5, 3.5], [0, 3.5], [0, 1.5], [1.5, 1.5]],
  'Cut corner, slanted (5)': [[0, 0], [4, 0], [4, 2], [2.5, 3.5], [0, 3.5]],
  'Notch in the back (8)': [[0, 0], [6, 0], [6, 4], [4, 4], [4, 2.8], [2.5, 2.8], [2.5, 4], [0, 4]],
};
const sig = (pts) => pts.map((q, i) => dirOf(q, pts[(i + 1) % pts.length], 30)).join('');
const cyc = (a, b) => a.length === b.length && (a + a).includes(b);
function stroke(shape, hard) {
  // the shape in pixels (y down on the screen), a little out of true
  const xs = shape.map((q) => q[0]), ys = shape.map((q) => q[1]), W = Math.max(...xs), H = Math.max(...ys), sc = Math.min(250 / W, 230 / H) * (0.75 + 0.25 * rnd());
  const k = hard ? 1.6 : 1;
  let P = shape.map((q) => [35 + q[0] * sc + gauss() * 0.02 * sc * k * Math.max(W, H) * 0.35, 280 - q[1] * sc + gauss() * 0.02 * sc * k * Math.max(W, H) * 0.35]);
  if (rnd() < 0.5) P = P.slice().reverse();
  const tilt = ((rnd() * 2 - 1) * (hard ? 10 : 6) * Math.PI) / 180, c = Math.cos(tilt), s = Math.sin(tilt);
  P = P.map((q) => [160 + (q[0] - 160) * c - (q[1] - 150) * s, 150 + (q[0] - 160) * s + (q[1] - 150) * c]);
  // the path along the walls with rounded corners, from a random place
  const n = P.length, path = [];
  const r0 = (4 + rnd() * 9) * k;
  for (let i = 0; i < n; i++) {
    const a = P[i], b = P[(i + 1) % n], nx = P[(i + 2) % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]), r = Math.min(r0, l * 0.3);
    const steps = Math.max(2, Math.round((l - 2 * r) / 4));
    for (let j = 0; j <= steps; j++) { const t = (r + ((l - 2 * r) * j) / steps) / l; path.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); }
    // the rounded corner at b
    const l2 = Math.hypot(nx[0] - b[0], nx[1] - b[1]), r2 = Math.min(r0, l2 * 0.3), p0 = [b[0] - ((b[0] - a[0]) / l) * r, b[1] - ((b[1] - a[1]) / l) * r], p1 = [b[0] + ((nx[0] - b[0]) / l2) * r2, b[1] + ((nx[1] - b[1]) / l2) * r2];
    for (let j = 1; j < 4; j++) { const t = j / 4; path.push([(1 - t) * (1 - t) * p0[0] + 2 * t * (1 - t) * b[0] + t * t * p1[0], (1 - t) * (1 - t) * p0[1] + 2 * t * (1 - t) * b[1] + t * t * p1[1]]); }
  }
  const st = Math.floor(rnd() * path.length), ring = path.slice(st).concat(path.slice(0, st));
  // the end: short of the start, or past it
  const e = Math.round((rnd() * 2 - 1) * (hard ? 9 : 6));
  let out = e < 0 ? ring.slice(0, ring.length + e) : ring.concat(ring.slice(0, e));
  // a shaky hand: quick jitter and a slow drift
  const ph1 = rnd() * 6.28, ph2 = rnd() * 6.28, A1 = (1 + rnd() * 3) * k, A2 = (1 + rnd() * 2.5) * k, f1 = 0.02 + rnd() * 0.03, f2 = 0.02 + rnd() * 0.03, j = (0.6 + rnd() * 1.2) * k;
  return out.map((q, i) => [q[0] + A1 * Math.sin(i * f1 * 4 + ph1) + gauss() * j, q[1] + A2 * Math.cos(i * f2 * 4 + ph2) + gauss() * j]);
}
const N = +process.argv[2] || 2000;
for (const hard of [false, true]) {
  console.log(hard ? '--- a rougher hand (more shake, more tilt, rounder corners)' : '--- an ordinary hand');
  let all = 0, good = 0;
  for (const [name, shape] of Object.entries(SHAPES)) {
    const truth = sig(require('./sketch.js').area(shape) < 0 ? shape.slice().reverse() : shape);
    let ok = 0; const why = {};
    for (let i = 0; i < N; i++) {
      const r = fromStroke(stroke(shape, hard));
      if (r.ok && cyc(truth, r.dirs.join(''))) ok++; else { const kx = r.ok ? r.dirs.join('') : 'refused:' + r.why; why[kx] = (why[kx] || 0) + 1; }
    }
    all += N; good += ok;
    const top = Object.entries(why).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([a, b]) => a + ' x' + b).join(', ');
    console.log((name + '                          ').slice(0, 26), (100 * ok / N).toFixed(1) + '%', top ? '  misses: ' + top : '');
  }
  console.log('all shapes', (100 * good / all).toFixed(1) + '%');
}

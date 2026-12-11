/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved.
   Developed by Shravan Chaudhary for ST Green Energy, Agra. Proprietary software:
   not for copying or redistribution without his written permission. */
// How the app's six points a panel compare with one point a half cell and with the cells' wiring.
// node shadecheck.js   (reads the engine from the repository; changes nothing there)
const ROOT = require('path').join(__dirname, '../../../www/js/engine/');
for (const f of ['units', 'geo', 'sun', 'kit', 'profiles', 'types', 'plan', 'solar', 'la', 'equip', 'shade', 'layout', 'report', 'elec', 'examples']) require(ROOT + f + '.js');
const RP = globalThis.RP, PL = RP.plan, R = RP.report, SH = RP.shade;
const S = PL.mergeDeep(PL.SETTINGS, {});

function grid(p, nu, ns) {
  const out = [];
  for (let j = 0; j < ns; j++) for (let i = 0; i < nu; i++) {
    const a = (i + 0.5) / nu, b = (j + 0.5) / ns;
    out.push({ i, j, P: [p.o[0] + p.e1[0] * a + p.e2[0] * b + p.n[0] * 5, p.o[1] + p.e1[1] * a + p.e2[1] * b + p.n[1] * 5, p.o[2] + p.e1[2] * a + p.e2[2] * b + p.n[2] * 5] });
  }
  return out;
}
// shade fraction at a point: the engine's own rule (a share of the sun's disc stopped), via blockerAt/hits through casters
function frac(P, s, cs) {
  // SH.blocked is 'half or more stopped'; we want the share: use the engine's shadeAt through blocked's caster test
  let keep = 1;
  for (const c of cs) { if (SH.hits(P, s, c)) { if (c.op == null || c.op >= 1) return 1; keep *= 1 - c.op; } }
  return 1 - keep;
}
function wired(sh) {
  // sh[j][i]: share of the sun stopped on the half cell in row j (0 = low edge) and column i; 24 rows, 6 columns
  // a half-cut panel: bottom half rows 0..11, top half 12..23; three pairs of substrings, columns (0,1), (2,3), (4,5);
  // each substring passes the current of its darkest cell; a pair carries the two halves' currents;
  // in a string held at full current by the panels in sun, a pair that cannot carry it is bypassed
  let out = 0, opt = 0;
  for (let k = 0; k < 3; k++) {
    let bot = 1, top = 1;
    for (let j = 0; j < 24; j++) for (const i of [2 * k, 2 * k + 1]) { const v = 1 - sh[j][i]; if (j < 12) bot = Math.min(bot, v); else top = Math.min(top, v); }
    const cap = (bot + top) / 2;
    if (cap >= 0.995) out += 1 / 3;
    opt += cap / 3;
  }
  return { string: out, best: opt };   // the share of the panel's direct-sun power kept
}
async function scenario(name, plan) {
  if (plan.solar.mode === 'auto') await RP.layout.place(plan, S, {});
  const res = R.evaluate(plan, S), W = res.W;
  const loc = S.location, faces = W.faces;
  const dec = SH.times(loc, 'dec', 9, 15).map((t) => Object.assign({}, t, { s: SH.vec(t.p.az, t.p.el, faces) }));
  const year = SH.times(loc, 'year').map((t) => Object.assign({}, t, { s: SH.vec(t.p.az, t.p.el, faces) }));
  const all = SH.casters(W, res.tables, {});
  let missed = 0, steps = 0, panels = 0;
  const yr = { app: 0, area: 0, string: 0, best: 0, den: 0 };
  for (const g of res.tables) {
    if (!g.ours) continue;
    for (const p of g.panels) {
      if (p.skip) continue;
      panels++;
      const zLow = Math.min(...p.corners.map((c) => c[2]));
      const cs = all.filter((c) => c.z1 > zLow);
      const six = SH.samples(p, 3, 2), fine = grid(p, 6, 24);
      for (const t of dec) {
        steps++;
        const a6 = six.some((P) => SH.blocked(P, t.s, cs));
        const anyCell = fine.some((q) => frac(q.P, t.s, cs) >= 0.5);
        if (anyCell && !a6) missed++;
      }
      // the year, weighted as the app weights it (21st of each month, hourly, clear-sky direct sun on the glass)
      const tot = new Float64Array(12), lA = new Float64Array(12), lF = new Float64Array(12), lS = new Float64Array(12), lB = new Float64Array(12);
      for (const t of year) {
        const cosI = p.n[0] * t.s[0] + p.n[1] * t.s[1] + p.n[2] * t.s[2];
        if (cosI <= 0) continue;
        const w = t.dni * cosI;
        tot[t.m] += w;
        let s6 = 0; for (const P of six) s6 += frac(P, t.s, cs); lA[t.m] += w * s6 / 6;
        const sh = Array.from({ length: 24 }, () => new Array(6).fill(0));
        let sf = 0; for (const q of fine) { const v = frac(q.P, t.s, cs); sh[q.j][q.i] = v; sf += v; }
        lF[t.m] += w * sf / 144;
        const e = wired(sh); lS[t.m] += w * (1 - e.string); lB[t.m] += w * (1 - e.best);
      }
      for (let m = 0; m < 12; m++) {
        if (!tot[m]) continue;
        const k = SH.MONTH_KWH[m] * SH.BEAM_SHARE[m];
        yr.app += k * lA[m] / tot[m]; yr.area += k * lF[m] / tot[m]; yr.string += k * lS[m] / tot[m]; yr.best += k * lB[m] / tot[m];
      }
      yr.den += SH.MONTH_KWH.reduce((a, b) => a + b, 0);
    }
  }
  const pc = (x) => (100 * x / (yr.den || 1)).toFixed(1) + '%';
  console.log([name.padEnd(9), 'panels', String(panels).padStart(2), '| 21 Dec steps where a half cell is in shade but no app point is:', String(missed).padStart(3), 'of', String(steps).padStart(4),
    '| year shade loss: app', pc(yr.app), ' one point a half cell', pc(yr.area), ' wired, panels bypassed', pc(yr.string), ' wired, each panel at its best', pc(yr.best)].join(' '));
}
(async () => {
  await scenario('sample', PL.samplePlan(S));
  for (const id of RP.examples.ids()) await scenario(id, RP.examples.build(id, S));
})();

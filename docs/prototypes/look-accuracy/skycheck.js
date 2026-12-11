/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved.
   Developed by Shravan Chaudhary for ST Green Energy, Agra. Proprietary software:
   not for copying or redistribution without his written permission. */
// The light from the sky that a panel loses to what stands round it (the app counts none of it).
const ROOT = require('path').join(__dirname, '../../../www/js/engine/');
for (const f of ['units', 'geo', 'sun', 'kit', 'profiles', 'types', 'plan', 'solar', 'la', 'equip', 'shade', 'layout', 'report', 'elec', 'examples']) require(ROOT + f + '.js');
const RP = globalThis.RP, PL = RP.plan, R = RP.report, SH = RP.shade;
const S = PL.mergeDeep(PL.SETTINGS, {});
function frac(P, s, cs) { let keep = 1; for (const c of cs) { if (SH.hits(P, s, c)) { if (c.op == null || c.op >= 1) return 1; keep *= 1 - c.op; } } return 1 - keep; }
// directions over the whole sky above the horizon, cosine weighted on the panel's plane later
const dirs = [];
for (let i = 0; i < 24; i++) for (let j = 0; j < 12; j++) {
  const az = (i + 0.5) / 24 * 2 * Math.PI, el = Math.asin((j + 0.5) / 12);   // equal areas of the sky
  dirs.push([Math.cos(el) * Math.sin(az), Math.cos(el) * Math.cos(az), Math.sin(el)]);
}
async function scenario(name, plan) {
  if (plan.solar.mode === 'auto') await RP.layout.place(plan, S, {});
  const res = R.evaluate(plan, S), W = res.W, all = SH.casters(W, res.tables, {});
  let worst = 0, sum = 0, n = 0;
  for (const g of res.tables) {
    if (!g.ours) continue;
    for (const p of g.panels) {
      if (p.skip) continue;
      const zLow = Math.min(...p.corners.map((c) => c[2]));
      const cs = all.filter((c) => c.z1 > zLow);
      const pts = SH.samples(p, 3, 2);
      let seen = 0, open = 0;
      for (const d of dirs) {
        const cosI = p.n[0] * d[0] + p.n[1] * d[1] + p.n[2] * d[2];
        if (cosI <= 0) continue;
        open += cosI;
        let lit = 0; for (const P of pts) lit += 1 - frac(P, d, cs);
        seen += cosI * lit / pts.length;
      }
      const lostSky = 1 - seen / open;      // the share of this panel's sky light that is cut
      // its share of the year's units: the sky light is (1 - beam share) of each month
      let num = 0, den = 0;
      for (let m = 0; m < 12; m++) { num += SH.MONTH_KWH[m] * (1 - SH.BEAM_SHARE[m]) * lostSky; den += SH.MONTH_KWH[m]; }
      const loss = num / den;
      sum += loss; n++; worst = Math.max(worst, loss);
    }
  }
  console.log(name.padEnd(9), 'sky light cut, as a share of the year\'s units: mean', (100 * sum / n).toFixed(1) + '%', ' worst panel', (100 * worst).toFixed(1) + '%');
}
(async () => {
  await scenario('sample', PL.samplePlan(S));
  for (const id of RP.examples.ids()) await scenario(id, RP.examples.build(id, S));
})();

/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved.
   Developed by Shravan Chaudhary for ST Green Energy, Agra. Proprietary software:
   not for copying or redistribution without his written permission. */
// How much a wrong house facing (a compass off by a few degrees) changes what the app finds.
const ROOT = require('path').join(__dirname, '../../../www/js/engine/');
for (const f of ['units', 'geo', 'sun', 'kit', 'profiles', 'types', 'plan', 'solar', 'la', 'equip', 'shade', 'layout', 'report', 'elec', 'examples']) require(ROOT + f + '.js');
const RP = globalThis.RP, PL = RP.plan, R = RP.report, SH = RP.shade;
const S = PL.mergeDeep(PL.SETTINGS, {});
async function run(name, make) {
  const base = make();
  if (base.solar.mode === 'auto') await RP.layout.place(base, S, {});
  const f0 = base.site.faces, row = [];
  for (const d of [-10, -5, 0, 5, 10]) {
    const p = JSON.parse(JSON.stringify(base));
    p.site.faces = (f0 + d + 360) % 360;
    p.solar.mode = 'manual';
    const res = R.evaluate(p, S);
    const sh = SH.panelsShade(res.W, res.tables, p, S);
    row.push((d > 0 ? '+' : '') + d + '°: in shade on 21 Dec ' + sh.decPanels + ' of ' + sh.n + ', year loss ' + (100 * sh.loss).toFixed(1) + '%');
  }
  console.log(name.padEnd(8), row.join(' | '));
}
(async () => {
  await run('sample', () => PL.samplePlan(S));
  for (const id of ['tight', 'around', 'big']) await run(id, () => RP.examples.build(id, S));
})();

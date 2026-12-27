/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved. */
/* The ninth paper: each proposed sample plan laid out and counted by the engine as it is.
   node docs/prototypes/solar-library/plans-run.js [ids...]   (prints one line a plan, and writes plans.json beside it) */
for (const f of ['units', 'geo', 'sun', 'kit', 'profiles', 'types', 'looks', 'cities', 'plan', 'solar', 'la', 'equip', 'shade', 'layout', 'report', 'elec', 'examples']) require('../../../www/js/engine/' + f + '.js');
const SP = require('./plans.js');
const { plan: PL, report: R, layout: LY, kit: K } = globalThis.RP;
const S = PL.SETTINGS;
(async () => {
  const only = process.argv.slice(2), out = {};
  for (const id of SP.ids()) {
    if (only.length && !only.includes(id)) continue;
    const p = SP.build(id, S), t0 = Date.now();
    await LY.place(p, S, {});
    const r = R.evaluate(p, S); R.shadeOf(p, S, r);
    const row = { tables: r.ours.map((g) => (g.size || g.rows + 'x' + g.cols) + ':' + g.count + (g.surf ? '@' + g.surf.label : '')), panels: r.count, want: r.want === Infinity ? 'max' : r.want, kwp: Math.round(r.kwp * 100) / 100,
      units: Math.round(r.units / 10) * 10, access: r.shade ? Math.round((1 - r.shade.loss) * 1000) / 10 : null, dec: r.shade ? r.shade.decPanels : null, fit: r.ours.every((g) => g.fit.ok), ms: Date.now() - t0 };
    out[id] = row;
    console.log(id, JSON.stringify(row));
    if (only.length && process.env.KEYS) console.log(' res keys', Object.keys(r).join(','), '\n shade keys', r.shade ? Object.keys(r.shade).join(',') : '', '\n table keys', Object.keys(r.ours[0] || {}).join(','));
  }
  if (!only.length) require('fs').writeFileSync(__dirname + '/plans.json', JSON.stringify(out, null, 1));
})().catch((e) => { console.error(e); process.exit(1); });

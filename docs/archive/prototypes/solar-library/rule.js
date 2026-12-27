/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved. */
/* The ninth paper (docs/solar-training-proposal.md), 22 Dec 2026: the rule of Auto layout after his answer on steel
   ("it's prefab structure so we don't need to worry more about that for now"). For each size on a roof: what the app
   chooses today, and what the proposed rule chooses: the most units a year; options within 0.5% of the most count as
   equal, and among them shadow-free on 21 December first, then the fewest empty slots, then the fewest tables.
   node docs/prototypes/solar-library/rule.js [example ids...] */
for (const f of ['units', 'geo', 'sun', 'kit', 'profiles', 'types', 'looks', 'cities', 'plan', 'solar', 'la', 'equip', 'shade', 'layout', 'report', 'elec', 'examples']) require('../../../www/js/engine/' + f + '.js');
const { plan: PL, report: R, layout: LY, solar: SO, examples: X, kit: K } = globalThis.RP;
const S = PL.SETTINGS, TOL = 0.005;
const run = (p) => { const r = R.evaluate(p, S); R.shadeOf(p, S, r); return r; };
const kitOf = (p) => p.solar.kit || K.KIT;
const kg = (p, r) => { try { let s = 0; for (const g of r.ours) { const parts = SO.partsOf(p, S, g); s += (parts.kg || parts.steelKg || 0); } return Math.round(s); } catch (e) { return null; } };
const row = (p, r, m) => ({ t: r.ours.map((g) => g.size || g.rows + 'x' + g.cols).join(','), n: r.count, u: Math.round(r.units), dec: r.shade ? r.shade.decPanels : 0, cols: r.ours.reduce((s, g) => s + (g.legs ? g.legs.length : 0), 0), empty: m ? m.spare : null, tables: r.ours.length, ok: r.ours.every((g) => g.fit.ok) });
(async () => {
  const ids = process.argv.slice(2); if (!ids.length) ids.push('house', 'tight');
  for (const id of ids) {
    const base = X.build(id, S);
    console.log('\n' + id);
    for (const kw of [2, 3, 4, 5, 6, 8, 10]) {
      const fresh = () => { const p = JSON.parse(JSON.stringify(base)); p.solar.target = { kw }; delete p.solar.sets; p.solar.mode = 'auto'; p.tables = p.tables.filter((t) => t.ours === false); return p; };
      const p0 = fresh(); await LY.place(p0, S, {}); const r0 = run(p0); const now = row(p0, r0);
      const n = r0.want === Infinity ? r0.count : r0.want;
      const ways = K.options(kitOf(p0), p0.solar.structure.set, p0.solar.W, n, kw, 6).slice(0, 12), list = [];
      for (const m of ways) { const p = fresh(); p.solar.sets = m.tables.slice(); await LY.place(p, S, {}); const r = run(p); if (r.count >= Math.min(n, r0.count)) list.push(Object.assign(row(p, r, m), { key: m.tables.join(',') })); }
      if (!list.length) { console.log(kw + ' kW', 'now', JSON.stringify(now), 'no other option places as many'); continue; }
      const top = Math.max(...list.map((x) => x.u)), near = list.filter((x) => x.u >= top * (1 - TOL));
      near.sort((a, b) => (a.dec ? 1 : 0) - (b.dec ? 1 : 0) || a.empty - b.empty || a.tables - b.tables || b.u - a.u);
      const pick = near[0];
      console.log(kw + ' kW', 'wanted', n, '| now', now.t, now.n + 'p', now.u, 'dec ' + now.dec, '| rule', pick.key, pick.n + 'p', pick.u, 'dec ' + pick.dec, 'empty ' + pick.empty, '| ' + (pick.u - now.u >= 0 ? '+' : '') + (pick.u - now.u), '| options ' + list.length + ', near ' + near.length + ', most ' + top);
    }
  }
})();

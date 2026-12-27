/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved. */
/* The eighth paper (docs/ui-redesign-proposal.md), 22 Dec 2026: the numbers its boards show, from the engine as it is.
   node docs/prototypes/ui-redesign/numbers.js [example id]
   1 the ways to make one size on one roof, each with its units and its shade (the Layout sheet by outcome);
   2 each size on the same roof (Compare sizes);
   3 what a table placed by hand costs against the best position, and how long the search takes. */
for (const f of ['units', 'geo', 'sun', 'kit', 'profiles', 'types', 'looks', 'cities', 'plan', 'solar', 'la', 'equip', 'shade', 'layout', 'report', 'elec', 'examples']) require('../../../www/js/engine/' + f + '.js');
const { plan: PL, report: R, layout: LY, solar: SO, examples: X, kit: K } = globalThis.RP;
const S = PL.SETTINGS;
const run = (p) => { const r = R.evaluate(p, S); R.shadeOf(p, S, r); return r; };
const kitOf = (p) => p.solar.kit || K.KIT;
const row = (p, r) => ({ tables: r.ours.map((g) => g.size || g.rows + 'x' + g.cols).join(' , '), panels: r.count, want: r.want === Infinity ? 'max' : r.want, kw: Math.round(r.kwp * 100) / 100, units: Math.round(r.units / 10) * 10, access: Math.round(r.shade.score * 100), dec: r.shade.decPanels, fit: r.ours.every((g) => g.fit.ok), columns: r.ours.reduce((a, g) => a + g.legs.length, 0), kg: (() => { const pl = SO.partsOf(p, r); return pl ? Math.round(pl.kg) : null; })() });
(async () => {
  const id = process.argv[2] || 'house', kwArg = +process.argv[3] || 0;
  const base = X.build(id, S);
  if (kwArg) base.solar.target = { kw: kwArg };
  console.log('example', id, 'panel', base.solar.watt, 'W');
  // 2 each size
  console.log('\nEACH SIZE');
  for (const kw of [2, 3, 4, 5, 6, 8, 10]) {
    const p = JSON.parse(JSON.stringify(base)); p.solar.target = { kw }; delete p.solar.sets; p.solar.mode = 'auto'; p.tables = p.tables.filter((t) => t.ours === false);
    const t0 = Date.now(); await LY.place(p, S, {}); const r = run(p);
    console.log(kw + ' kW', JSON.stringify(row(p, r)), (Date.now() - t0) + ' ms');
  }
  { const p = JSON.parse(JSON.stringify(base)); p.solar.target = null; delete p.solar.sets; p.solar.mode = 'auto'; p.tables = p.tables.filter((t) => t.ours === false);
    const t0 = Date.now(); await LY.place(p, S, {}); const r = run(p); console.log('Maximum', JSON.stringify(row(p, r)), (Date.now() - t0) + ' ms'); }
  // 1 the ways to make the size the example has
  console.log('\nTHE WAYS FOR', JSON.stringify(base.solar.target));
  const p0 = JSON.parse(JSON.stringify(base)); await LY.place(p0, S, {}); const r0 = run(p0);
  const n = r0.want === Infinity ? r0.count : r0.want, ways = K.options(kitOf(p0), p0.solar.structure.set, p0.solar.W, n, p0.solar.target && p0.solar.target.kw, 6).slice(0, 12);
  console.log('ways', ways.length);
  for (const m of ways) {
    const p = JSON.parse(JSON.stringify(base)); p.solar.sets = m.tables.slice(); p.solar.mode = 'auto'; p.tables = p.tables.filter((t) => t.ours === false);
    const t0 = Date.now(); await LY.place(p, S, {}); const r = run(p);
    console.log(JSON.stringify(m.tables), m.slots + ' places, ' + m.spare + ' empty', JSON.stringify(row(p, r)), (Date.now() - t0) + ' ms');
  }
  // 3 by hand against the best
  console.log('\nBY HAND');
  const ph = JSON.parse(JSON.stringify(p0)); const t = ph.tables.find((x) => x.ours !== false);
  console.log('auto at', Math.round(t.cx), Math.round(t.cy), JSON.stringify(row(p0, r0)));
  t.cx = 5600; t.cy = 6000; ph.solar.mode = 'hand';
  const rh = run(ph); console.log('hand at 5600 6000', JSON.stringify(row(ph, rh)));
  const t1 = Date.now(); const b = await LY.best(ph, S, {}); console.log('best: moved', b.moved, 'before', Math.round(b.before), 'after', Math.round(b.after), (Date.now() - t1) + ' ms');
})();

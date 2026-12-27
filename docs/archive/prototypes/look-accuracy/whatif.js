/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved.
   Developed by Shravan Chaudhary for ST Green Energy, Agra. Proprietary software:
   not for copying or redistribution without his written permission. */
// What the plan says if a tree grows or a neighbour builds a floor more (a common thing over 25 years).
const ROOT = require('path').join(__dirname, '../../../www/js/engine/');
for (const f of ['units', 'geo', 'sun', 'kit', 'profiles', 'types', 'plan', 'solar', 'la', 'equip', 'shade', 'layout', 'report', 'elec', 'examples']) require(ROOT + f + '.js');
const RP = globalThis.RP, PL = RP.plan, R = RP.report, SH = RP.shade;
const S = PL.mergeDeep(PL.SETTINGS, {});
function shadeOf(p) { const res = R.evaluate(p, S); const sh = SH.panelsShade(res.W, res.tables, p, S); return { dec: sh.decPanels, n: sh.n, loss: sh.loss }; }
const fmt = (r) => r.dec + ' of ' + r.n + ' in shade on 21 Dec, year loss ' + (100 * r.loss).toFixed(1) + '%';
(async () => {
  for (const [name, make, edit, what] of [
    ['around', () => RP.examples.build('around', S), (p) => { for (const b of p.blocks) if (b.kind === 'tree') b.h = (b.h || 6000) + 2000; }, 'every tree 2 m taller'],
    ['sample', () => PL.samplePlan(S), (p) => { for (const b of p.blocks) if (/neigh/.test(b.kind)) { if (b.floors) b.floors += 1; else b.h = (b.h || 6400) + 3200; } }, 'every neighbour a floor more'],
    ['simple', () => RP.examples.build('simple', S), (p) => { for (const b of p.blocks) if (/neigh/.test(b.kind)) { if (b.floors) b.floors += 1; else b.h = (b.h || 6400) + 3200; } }, 'every neighbour a floor more'],
    ['big', () => RP.examples.build('big', S), (p) => { for (const b of p.blocks) if (/neigh/.test(b.kind)) { if (b.floors) b.floors += 1; else b.h = (b.h || 6400) + 3200; } }, 'every neighbour a floor more'],
  ]) {
    const p = make();
    if (p.solar.mode === 'auto') await RP.layout.place(p, S, {});
    p.solar.mode = 'manual';
    const a = shadeOf(p);
    const q = JSON.parse(JSON.stringify(p)); edit(q);
    const b = shadeOf(q);
    console.log(name.padEnd(7), 'now:', fmt(a), '| ' + what + ':', fmt(b));
  }
})();

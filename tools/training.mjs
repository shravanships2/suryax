// SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved.
// Makes www/js/engine/training-data.js: each of the nine sample plans of Training (www/js/engine/training.js) laid out
// and counted by the engine as it is. The cards of Training read their numbers from that file, and a sample plan opens
// with its tables in place, so no number on a card is typed and none can go stale unseen: the engine test
// test/training173.test.js lays every plan out again and fails when the file differs. Run it after a change to the
// engine, to the panel or structure defaults, or to a sample plan:
//   node tools/training.mjs          writes the file and prints one line a plan
//   node tools/training.mjs check    writes nothing; says which plans differ (exit 1 when any does)
//   node tools/training.mjs md       writes docs/handover/training-6.17.3.md for reading: the nine sample plans as their
//                                    cards say them and the six guides, word for word as the app shows them
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
for (const f of ['units', 'geo', 'sun', 'kit', 'profiles', 'types', 'looks', 'cities', 'plan', 'solar', 'la', 'equip', 'shade', 'layout', 'report', 'elec', 'examples', 'training']) require(join(root, 'www/js/engine/' + f + '.js'));
const { plan: PL, report: R, layout: LY, training: TR } = globalThis.RP;
const S = PL.SETTINGS;
const file = join(root, 'www/js/engine/training-data.js');

// one plan: laid out by the engine, its result counted; the tables of ours with ids counted from one
export async function design(id) {
  const p = TR.build(id, S, { bare: true });
  await LY.place(p, S, {});
  const r = R.evaluate(p, S);
  R.shadeOf(p, S, r);
  const tables = p.tables.filter((t) => t.ours !== false).map((t, i) => Object.assign({}, t, { id: 'st' + (i + 1) }));
  return Object.assign({ tables }, TR.facts(p, r));
}

// the texts of Training for reading: the plans from engine/training.js and the data file, the guides from trainui.js
// (read with the screen's parts stubbed: only its list of guides is taken)
if (process.argv[2] === 'md') {
  require(join(root, 'www/js/engine/training-data.js'));
  const RP = globalThis.RP, D = RP.trainingData;
  RP.ui = { h: () => null, sheet: () => null }; RP.app = { S };
  require(join(root, 'www/js/trainui.js'));
  const num = (n) => RP.units.num(n), plain = (x) => String(x).replace(/\|/g, '/');
  let out = '# SuryaX handover: Training as built in 6.17.3, for reading\n\n' +
    'Part of the handover in `docs/handover/`. Made by `node tools/training.mjs md` from the app\'s own files\n' +
    '(`www/js/engine/training.js`, `www/js/engine/training-data.js`, `www/js/trainui.js`), not edited by hand: every\n' +
    'word below is on a screen of Training as it stands here. A word in **bold** is the name the screen carries.\n' +
    'Kept in the STG project as `claude/roof-planner-handover-training-6.17.3.md`.\n\n' +
    '## Sample plans\n\n' +
    'The numbers are what the engine gives with the default settings (' + num(D.unitsPerKwp) + ' units per kW a year*);\n' +
    '`test/training173.test.js` fails when they differ. *Estimate.\n\n' +
    '| Level | Sample plan | Plot | Site | Design | Shows | Exercises |\n|---|---|---|---|---|---|---|\n';
  for (const x of TR.PLANS) {
    const d = D.plans[x.id], lv = TR.LEVELS.find((q) => q[0] === x.level)[1];
    out += '| ' + [lv, '**' + x.title + '**, ' + x.size, x.plot, x.site, d.panels + ' panels' + (d.sizes.length > 1 ? ' (' + d.sizes.join(' + ') + ')' : '') + ', ' + d.kwp + ' kWp, ' + num(d.units) + ' units a year*, solar access ' + d.access + '%, ' + (d.dec ? d.dec + ' panels shaded on 21 Dec' : 'shadow-free on 21 Dec'), x.shows.join('; '), x.tasks.map((t) => t[1]).join('; ')].map(plain).join(' | ') + ' |\n';
  }
  out += '\n## Guides\n';
  for (const g of RP.trainui.GUIDES) {
    out += '\n### ' + g.title + '\n\n' + g.about + '\n';
    if (g.cap) out += '\nUnder its drawing: ' + g.cap + '\n';
    for (const [head, list] of g.parts) { out += '\n**' + head + '**\n\n'; list.forEach((t, i) => { out += (i + 1) + '. ' + t + '\n'; }); }
  }
  const to = join(root, 'docs/handover/training-6.17.3.md');
  writeFileSync(to, out);
  console.log('written: ' + to + ' (' + out.length + ' characters)');
  process.exit(0);
}
const check = process.argv[2] === 'check';
const out = {};
for (const id of TR.ids()) {
  const t0 = Date.now();
  out[id] = await design(id);
  const d = out[id];
  console.log(id, d.panels + ' panels', d.kwp + ' kWp', d.units + ' units', d.access + '%', 'shaded 21 Dec: ' + d.dec, 'tables: ' + d.sizes.join(' + '), d.fit ? '' : 'DOES NOT FIT', (Date.now() - t0) + ' ms');
}
const text = '/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved. */\n' +
  '/* The sample plans of Training as the engine lays them out with the default settings: their tables and the\n   numbers of their cards (unitsPerKwp: the units per kW a year the numbers were counted with).\n' +
  '   Made by tools/training.mjs: not edited by hand. test/training173.test.js fails when the engine gives another result. */\n' +
  '(function (root) {\n  const RP = root.RP || (root.RP = {});\n  RP.trainingData = { unitsPerKwp: ' + S.unitsPerKwp + ', plans: ' + JSON.stringify(out) + ' };\n' +
  "  if (typeof module !== 'undefined' && module.exports) module.exports = RP.trainingData;\n})(typeof globalThis !== 'undefined' ? globalThis : this);\n";
if (check) {
  const now = existsSync(file) ? readFileSync(file, 'utf8') : '';
  if (now !== text) { console.error('training-data.js is not current: run node tools/training.mjs'); process.exit(1); }
  console.log('training-data.js is current');
} else { writeFileSync(file, text); console.log('written: ' + file); }

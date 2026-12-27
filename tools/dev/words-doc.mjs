// SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved.
/* 7.0.0: the word list as people read it, written into docs/now/words.md from the one list the search and the test read (www/js/engine/words.js):
     node tools/dev/words-doc.mjs           writes the part between the two marks
     node tools/dev/words-doc.mjs -check    says whether the document is up to date (test/words171.test.js asks the same) */
import { readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
const W = createRequire(import.meta.url)('../../www/js/engine/words.js'), DOC = fileURLToPath(new URL('../../docs/now/words.md', import.meta.url));
const FROM = '<!-- the list: written by tools/dev/words-doc.mjs from www/js/engine/words.js, not by hand -->', TO = '<!-- end of the list -->';
export function table() {
  const out = [];
  for (const a of W.AREAS) {
    const found = a.list.some((e) => e.keys.length);
    out.push('### ' + a.name, '', found ? '| Word | What it is | Not | The search understands |' : '| Word | What it is | Not |', found ? '|---|---|---|---|' : '|---|---|---|');
    for (const e of a.list) {
      const not = [W.cut(e.not).join(', '), W.cut(e.was).length ? '*' + W.cut(e.was).join(', ') + '*' : ''].filter(Boolean).join(', ');
      // the same word in several languages stands once, under the first
      const seen = new Set(), said = Object.keys(W.LANGS).map((l) => { const t = W.cut(e[l]).filter((x) => !seen.has(x) && seen.add(x)); return t.length ? W.LANGS[l] + ' ' + t.join(', ') : ''; }).filter(Boolean);
      const more = e.keys.length ? said.concat(W.cut(e.en).length ? ['English ' + W.cut(e.en).join(', ')] : []).join('; ') : '';
      out.push('| **' + e.w + '** | ' + e.what + ' | ' + not + ' |' + (found ? ' ' + more + ' |' : ''));
    }
    out.push('');
  }
  return out.join('\n');
}
const doc = readFileSync(DOC, 'utf8'), i = doc.indexOf(FROM), j = doc.indexOf(TO);
if (i < 0 || j < i) { console.error('docs/now/words.md has not the two marks of the list'); process.exit(1); }
const now = doc.slice(0, i) + FROM + '\n\n' + table() + '\n' + doc.slice(j);
if (process.argv.includes('-check')) { const ok = now === doc; console.log(ok ? 'up to date' : 'docs/now/words.md differs from the list: node tools/dev/words-doc.mjs'); process.exit(ok ? 0 : 1); }
writeFileSync(DOC, now); console.log('written: ' + W.LIST.length + ' words, ' + W.NOT.length + ' that are on no screen');

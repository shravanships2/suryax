// SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved.
// The pass over the words of 6.17.1 (docs/ui-redesign-proposal.md, sections 2 and 6): every changed text is one entry
// of changes-6.17.1.txt, the file it is in, the text as it was and the text as it is. This script applies the entries
// to the source, so the list for his reading and the code cannot differ.
//   node docs/prototypes/words/apply.cjs            apply what is not applied yet, and say what was not found
//   node docs/prototypes/words/apply.cjs check      change nothing; say what would be done
//   node docs/prototypes/words/apply.cjs tests      where the tests and tools still hold a text as it was
//   node docs/prototypes/words/apply.cjs md         writes the list as tables: docs/handover/words-6.17.1.md and words-6.17.1-2.md
// The file: "@ file file" names the files of the entries after it (under www/js, or a path from the root with a
// slash at its start); "- " the text as it is in the source, "+ " the text in its place. Both are taken as written,
// spaces and escapes included. A line "= note" under an entry is its reason, printed in the table.
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..', '..', '..');
const mode = process.argv[2] || 'apply';
const src = fs.readFileSync(path.join(__dirname, 'changes-6.17.1.txt'), 'utf8').split('\n');
const entries = [];
let files = [], cur = null, group = '';
src.forEach((line, i) => {
  if (line.startsWith('@ ')) { files = line.slice(2).trim().split(/\s+/); cur = null; return; }
  if (line.startsWith('## ')) { group = line.slice(3).trim(); return; }
  if (line.startsWith('- ')) { cur = { files, old: line.slice(2), neu: null, note: '', line: i + 1, group }; entries.push(cur); return; }
  if (line.startsWith('+ ') && cur && cur.neu == null) { cur.neu = line.slice(2); return; }
  if (line === '+' && cur && cur.neu == null) { cur.neu = ''; return; }
  if (line.startsWith('= ') && cur) { cur.note = line.slice(2); return; }
  if (line.trim() && !line.startsWith('#')) throw new Error('changes-6.17.1.txt line ' + (i + 1) + ': not understood: ' + line);
});
const at = (f) => (f.startsWith('/') ? path.join(ROOT, f.slice(1)) : path.join(ROOT, 'www', 'js', f));
const count = (s, t) => (t ? s.split(t).length - 1 : 0);
if (mode === 'md') {
  // for his reading: the texts alone. Where an entry holds code round its texts, each quoted text of the old side
  // is set beside the one in the same place of the new side, and only the pairs that differ are printed.
  // Written as two files of the handover (each under its 50 KB), split at a group.
  const esc = (t) => t.replace(/\\u([0-9a-fA-F]{4})/g, (m, x) => String.fromCharCode(parseInt(x, 16))).replace(/\\'/g, "'").replace(/ '$/, '').replace(/\|/g, '\\|').replace(/</g, '&lt;');
  const lits = (t) => { const out = []; const re = /'((?:[^'\\]|\\.)*)'|`((?:[^`\\]|\\.)*)`/g; let m; while ((m = re.exec(t))) out.push((m[1] != null ? m[1] : m[2]).replace(/\\'/g, "'").replace(/\\n/g, ' ').replace(/\\u00b7/g, '·')); return out; };
  const codeLike = (t) => /=>|\bh\(|[{}]|' \+|\+ '|\? '|: '|',|\('/.test(t);
  const groups = [];
  let g = null, cur = null;
  const seen = new Set();
  const row = (was, now) => { const k = was + '\u0000' + now; if (was === now || seen.has(k)) return; seen.add(k); cur.rows.push('| ' + esc(was.trim()) + ' | ' + (esc(now.trim()) || '(removed)') + ' |'); };
  for (const e of entries) {
    if (e.group !== g) { g = e.group; seen.clear(); cur = { name: g, rows: [] }; groups.push(cur); }
    const a = lits(e.old), b = lits(e.neu);
    if (codeLike(e.old) && a.length && a.length === b.length) { a.forEach((t, i) => { if (/[A-Za-z]{2}/.test(t) || /[A-Za-z]{2}/.test(b[i])) row(t, b[i]); }); continue; }
    if (codeLike(e.old) && a.length && b.length) { row(a.filter((t) => !b.includes(t)).join(' ... '), b.filter((t) => !a.includes(t)).join(' ... ')); continue; }
    const bare = (t) => { const m = /^'((?:[^'\\]|\\.)*)'$/.exec(t.trim()); return m ? m[1] : t; };
    row(bare(e.old), bare(e.neu));
  }
  const text = (gr) => gr.map((x) => '\n### ' + x.name + '\n\n| Was | Now |\n|---|---|\n' + x.rows.join('\n') + '\n').join('');
  const total = text(groups).length;
  let cut = 0, size = 0;
  while (cut < groups.length - 1 && size + text([groups[cut]]).length <= total / 2 + 2000) { size += text([groups[cut]]).length; cut++; }
  const n = groups.reduce((s0, x) => s0 + x.rows.length, 0);
  const head = (part, names) => '# The texts changed in 6.17.1, part ' + part + ' of 2\n\n' +
    'Every text of the app that 6.17.1 changed, as it was and as it is now: ' + n + ' texts in ' + groups.length + ' groups, for his reading\n' +
    '(the eighth paper, `docs/ui-redesign-proposal.md`, sections 2 and 6: the standard for words and the table of terms).\n' +
    'Made by `node docs/prototypes/words/apply.cjs md` from `docs/prototypes/words/changes-6.17.1.txt`, the list the\n' +
    'changes were applied from, so this table and the code cannot differ. Not edited by hand. Where a text is put\n' +
    'together from parts in the code, each part is a row. This part: ' + names.join('; ') + '.\n' +
    (part === 1 ? 'Part 2: `words-6.17.1-2.md`.\n' : 'Part 1: `words-6.17.1.md`.\n') +
    'Not in this pass: the Electrical layout (not to start without his word), How to use, the worked examples and the\n' +
    'sample designs (replaced by Training in 6.17.3), and his own standing points on page 2 of the design PDF.\n';
  const out = path.join(ROOT, 'docs', 'handover');
  const one = groups.slice(0, cut), two = groups.slice(cut);
  fs.writeFileSync(path.join(out, 'words-6.17.1.md'), head(1, one.map((x) => x.name)) + text(one));
  fs.writeFileSync(path.join(out, 'words-6.17.1-2.md'), head(2, two.map((x) => x.name)) + text(two));
  console.log(n + ' texts in ' + groups.length + ' groups: words-6.17.1.md ' + (head(1, []).length + text(one).length) + ' bytes, words-6.17.1-2.md ' + (head(2, []).length + text(two).length) + ' bytes');
  process.exit(0);
}
if (mode === 'tests') {
  const dirs = ['test', 'test/ui', 'tools'];
  const list = [];
  for (const d of dirs) for (const f of fs.readdirSync(path.join(ROOT, d))) { const p = path.join(ROOT, d, f); if (fs.statSync(p).isFile()) list.push(p); }
  for (const e of entries) {
    const key = e.old.trim();
    if (key.length < 6 || key === e.neu.trim()) continue;
    for (const p of list) {
      const s = fs.readFileSync(p, 'utf8');
      if (!s.includes(key)) continue;
      const lines = s.split('\n').map((l, i) => (l.includes(key) ? i + 1 : 0)).filter(Boolean);
      console.log(path.relative(ROOT, p) + ':' + lines.join(',') + '  ' + key.slice(0, 90));
    }
  }
  process.exit(0);
}
let done = 0, already = 0, missing = 0;
const cache = new Map();
const read = (f) => { if (!cache.has(f)) cache.set(f, fs.readFileSync(at(f), 'utf8')); return cache.get(f); };
for (const e of entries) {
  if (e.neu == null) throw new Error('entry at line ' + e.line + ' has no "+" line');
  let hit = 0, was = 0;
  for (const f of e.files) {
    const s = read(f), n = count(s, e.old);
    // an entry whose new text holds the old one is applied once: when the new text is there, it is left
    if (e.neu && e.neu.includes(e.old) && count(s, e.neu) > 0) { was += count(s, e.neu); continue; }
    if (!n) { was += count(s, e.neu); continue; }
    cache.set(f, s.split(e.old).join(e.neu));
    hit += n;
  }
  if (hit) done += hit; else if (was) already++; else { missing++; console.log('NOT FOUND line ' + e.line + ' in ' + e.files.join(' ') + ': ' + e.old); }
}
if (mode !== 'check') for (const [f, s] of cache) if (s !== fs.readFileSync(at(f), 'utf8')) fs.writeFileSync(at(f), s);
console.log(entries.length + ' entries: ' + done + ' places ' + (mode === 'check' ? 'to change' : 'changed') + ', ' + already + ' entries applied before, ' + missing + ' not found');
process.exit(missing ? 1 : 0);

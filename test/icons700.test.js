/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved. */
/* 7.0.0: the icons (docs/now/words.md, The icons). One family: Material Symbols Rounded, weight 500, with trade icons drawn on its grid (tools/icons.mjs makes www/js/icons.js). Every name the
   code draws is an icon, every icon of the file is drawn somewhere, one icon stands for one thing. Where they stand and at what size: ICONS=1 tools/dev/screens360.cjs, the sheet icons.png. */
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs'), path = require('path');
const JS = path.join(__dirname, '..', 'www', 'js');
const files = (d) => fs.readdirSync(d).flatMap((f) => { const p = path.join(d, f); return fs.statSync(p).isDirectory() ? (/^(vendor|v4)$/.test(f) ? [] : files(p)) : /\.js$/.test(f) && f !== 'icons.js' ? [p] : []; });
const code = files(JS).map((f) => [path.relative(JS, f).replace(/\\/g, '/'), fs.readFileSync(f, 'utf8').replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, ' ')).replace(/(^|[^:'"\\])\/\/[^\n]*/g, '$1')]);
require(path.join(JS, 'icons.js'));
const I = globalThis.RP.icons, has = (n) => !!(I.ms[n] || I.tr[n] || I.tt[n]);
/* the names in the first argument of icon(..), ic(..), mrow(..), tile(..): 'x', or each outcome of a ? : */
function drawn() {
  const out = [];
  for (const [f, s] of code) {
    const re = /\b(?:icon|ic|mrow|tile)\(/g; let m;
    while ((m = re.exec(s))) {
      if (/function\s+$|const\s+$/.test(s.slice(Math.max(0, m.index - 10), m.index))) continue;
      let i = re.lastIndex, deep = 0, q = ''; const from = i;
      for (; i < s.length; i++) { const c = s[i]; if (q) { if (c === q) q = ''; continue; } if (c === "'" || c === '"') { q = c; continue; } if ('([{'.includes(c)) deep++; else if (')]}'.includes(c)) { if (!deep) break; deep--; } else if (c === ',' && !deep) break; }
      const a = s.slice(from, i), line = s.slice(0, from).split('\n').length;
      for (const x of a.matchAll(/([!=]==?\s*)?'([a-z0-9]+)'(\s*[!=]==?)?/g)) if (!x[1] && !x[3] && !/\[$/.test(a.slice(0, x.index))) out.push([x[2], f + ':' + line]);
    }
    for (const x of s.matchAll(/\bicon: '([a-z0-9]+)'/g)) out.push([x[1], f]);
  }
  return out;
}

test('every icon the code draws is in the set', () => {
  const l = drawn(); assert.ok(l.length > 150, String(l.length));
  assert.deepEqual(l.filter(([n]) => !has(n)), []);
});
test('every icon of the set is drawn somewhere, by its own name', () => {
  const all = code.map((x) => x[1]).join('\n');
  assert.deepEqual(Object.keys(I.ms).concat(Object.keys(I.tr)).filter((n) => !all.includes("'" + n + "'")), []);
  assert.deepEqual(Object.keys(I.as), [], 'no second names');
  assert.ok(!Object.keys(I.ms).concat(Object.keys(I.tr)).some((n) => /wand|spark|magic|^stars?$/.test(n)), 'no wands, no sparkles');
});
test('one icon for one thing: what had the same one before has its own', () => {
  const src = Object.fromEntries(code), at = (f, re) => { const m = re.exec(src[f]); assert.ok(m, f + ' ' + re); return m[1]; };
  const design = at('settings.js', /\['designpage', '(\w+)'/), lead = at('share.js', /mrow\('(\w+)', L \? 'Linked lead'/); assert.notEqual(design, lead, 'a design link, a lead');
  const S = [...src['settings.js'].matchAll(/\['(company|designpage|pdf|structures|panels|cities|defaults|spacing|inverters|place|sun|elec)', '(\w+)', '\w\w'\]/g)].map((m) => m[2]);
  assert.equal(S.length, 12); assert.equal(new Set(S).size, 12, 'the parts of Company settings: ' + S.join());
  assert.equal(new Set(['@par', '@open', '@rail'].map((k) => at('adding.js', new RegExp("'" + k + "': '(\\w+)'")))).size, 3, 'parapet, perforated parapet, railing');
  assert.notEqual(at('app.js', /label: 'Retry sync', icon: '(\w+)'/), at('share.js', /mrow\('(\w+)', 'Plans in Arka'/));
  assert.notEqual(at('share.js', /\['(\w+)', 'Plan file'/), at('share.js', /\['(\w+)', 'Design PDF'/));
  assert.notEqual(at('share.js', /mrow\('(\w+)', 'Start over'/), 'undo', 'one step back, and back to the start');
  // and the same thing has the same one
  assert.equal(at('share.js', /mrow\('(\w+)', 'Plans in Arka'/), at('home.js', /ic\('(\w+)', 20\), 'Restore plans from Arka'/));
  assert.equal(at('app.js', /label: 'Link to lead', icon: '(\w+)'/), lead);
});
test('the trade icons are drawn on the grid of the family: 24 by 24, nothing nearer to its edge than the stroke', () => {
  for (const [n, t] of Object.entries(I.tr)) {
    assert.ok(t.s || t.c, n);
    for (const [x, y, r] of t.c || []) assert.ok(x - r > 1 && y - r > 1 && x + r < 23 && y + r < 23, n);
    const M = [...(t.s || '').matchAll(/M(-?[\d.]+)[ ,](-?[\d.]+)/g)]; for (const m of M) assert.ok(+m[1] >= 2 && +m[1] <= 22 && +m[2] >= 2 && +m[2] <= 22, n + ' ' + m[0]);
  }
});

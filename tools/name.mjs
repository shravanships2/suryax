// SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved.
// Makes www/js/name.js: the parts of the name SuryaX (www/img/suryax.svg) for the opening of the app (7.0.0): every letter comes up by itself, the sun goes to the end of the X, its light falls through it. A picture
// file cannot do that: each part must be a shape of its own. Run it when the drawing changes (test/home181.test.js fails until it is run):
//   node tools/name.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
/* the box round a path of M, L, H, V, Q, C and Z with absolute numbers (the points of its curves counted in: a little larger than the ink, never smaller) */
export function bounds(d) {
  let x = 0, y = 0; const X = [], Y = [];
  for (const [, c, a] of d.matchAll(/([MLHVQCZ])([^MLHVQCZ]*)/g)) {
    const n = (a.match(/-?\d*\.?\d+/g) || []).map(Number);
    if (c === 'H') for (const v of n) { x = v; X.push(x); Y.push(y); } else if (c === 'V') for (const v of n) { y = v; X.push(x); Y.push(y); } else for (let i = 0; i + 1 < n.length; i += 2) { x = n[i]; y = n[i + 1]; X.push(x); Y.push(y); }
  }
  return [Math.min(...X), Math.min(...Y), Math.max(...X), Math.max(...Y)];
}
export function parts(svg) {
  const at = (p) => { const m = new RegExp('<(?:path|circle) data-part="' + p + '"[^>]*>').exec(svg); if (!m) throw new Error('No part ' + p); return m[0]; }, d = (p) => / d="([^"]+)"/.exec(at(p))[1], num = (s, k) => Number(new RegExp(' ' + k + '="([^"]+)"').exec(s)[1]);
  const sun = at('sun'), ax = /id="sx2"[^>]* x1="([^"]+)" y1="([^"]+)" x2="([^"]+)" y2="([^"]+)"/.exec(svg).slice(1).map(Number);
  return { box: /viewBox="([^"]+)"/.exec(svg)[1].split(' ').map(Number), ink: /<g fill="([^"]+)"/.exec(svg)[1], letters: ['S', 'u', 'r', 'y', 'a', 'x'].map((p) => ({ d: d(p), at: bounds(d(p)).map((v, i) => Math.round((v + (i < 2 ? -1 : 1)) * 10) / 10) })),
    beam: d('beam'), light: /<linearGradient id="sx2"[\s\S]*?<\/linearGradient>/.exec(svg)[0], sun: [num(sun, 'cx'), num(sun, 'cy'), num(sun, 'r')], head: ax.slice(0, 2), angle: Math.round((Math.atan2(ax[0] - ax[2], ax[3] - ax[1]) * 18000) / Math.PI) / 100 };
}
export function file(svg) {
  return `// SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved.
/* The parts of the name SuryaX, for the opening of the app. Made by tools/name.mjs from www/img/suryax.svg: not edited by hand.
   box: the view box of the drawing; ink: the colour of the letters; letters: S, u, r, y, a and the dark stroke of the X, each its outline and the box round it (left, top, right, bottom); beam: the light that is the other stroke
   of the X, light: its colours, head: where it leaves the sun, angle: how far it leans from the upright, degrees; sun: its middle and its radius. */
(function (root) {
  const RP = (root.RP = root.RP || {});
  RP.name = ${JSON.stringify(parts(svg), null, 1).replace(/\n\s*(?=[\d\]-])/g, '').replace(/\n/g, '\n  ')};
})(typeof globalThis !== 'undefined' ? globalThis : this);
`;
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const out = file(readFileSync(join(root, 'www', 'img', 'suryax.svg'), 'utf8'));
  writeFileSync(join(root, 'www', 'js', 'name.js'), out);
  console.log('www/js/name.js, ' + out.length + ' characters');
}

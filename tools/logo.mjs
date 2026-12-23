// SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved.
// Makes www/js/logo.js: the parts of the ST Green logo (www/img/stg-logo.svg) for the opening of the app (6.18.1), where
// the sun rises into its place while the two words come up: the sun, "ST" and "GREEN" must each be a shape of its own,
// which a picture file is not. Run it when the logo file changes (test/home181.test.js fails until it is run):
//   node tools/logo.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
export function parts(svg) {
  const box = /viewBox="([^"]+)"/.exec(svg)[1];
  const defs = /<defs>([\s\S]*?)<\/defs>/.exec(svg)[1];
  const ids = [...defs.matchAll(/id="([^"]+)"/g)].map((m) => m[1]);
  const shapes = [...svg.replace(/<defs>[\s\S]*?<\/defs>/, '').matchAll(/<(circle|ellipse|path)\b[^>]*\/>/g)].map((m) => m[0]);
  const sun = shapes.filter((x) => !x.startsWith('<path')), paths = shapes.filter((x) => x.startsWith('<path'));
  if (sun.length < 2 || paths.length !== 2 || ids.length !== 2) throw new Error('The logo is not the sun and two words: ' + sun.length + ' shapes, ' + paths.length + ' paths');
  return { box, defs, ids, sun: sun.join(''), st: paths[0], green: paths[1] };
}
export function file(svg) {
  const p = parts(svg), q = (s) => "'" + s.replace(/\\/g, '\\\\').replace(/'/g, "\\'") + "'";
  return `// SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved.
/* The parts of the ST Green logo, for the opening of the app. Made by tools/logo.mjs from www/img/stg-logo.svg: not
   edited by hand. box: the view box; defs: the two gradients of the sun (their ids in ids, so that a second copy on
   the screen can take its own); sun, st, green: the three shapes. */
(function (root) {
  const RP = (root.RP = root.RP || {});
  RP.logo = {
    box: ${q(p.box)},
    ids: ${JSON.stringify(p.ids)},
    defs: ${q(p.defs)},
    sun: ${q(p.sun)},
    st: ${q(p.st)},
    green: ${q(p.green)},
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
`;
}
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const out = file(readFileSync(join(root, 'www', 'img', 'stg-logo.svg'), 'utf8'));
  writeFileSync(join(root, 'www', 'js', 'logo.js'), out);
  console.log('www/js/logo.js, ' + out.length + ' characters');
}

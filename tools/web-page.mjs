// SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved.
// 6.20.0: the customer's design page for the web, made of the app's own files (www/design.html and what it lists): the
// page at Cloudflare draws a roof with the same code as the phone. It is written into the Next.js project of the page
// (branch web-static, folder web): public/d/index.html, and public/p/ with its scripts, styles, letters and the sample.
//   npm install --prefix /tmp/webtools three@0.170.0 esbuild subset-font
//   node tools/web-page.mjs <the folder web of the branch web-static> /tmp/webtools/node_modules [folder with sample.json and card.jpg]
// What becomes smaller on the way: of three.js only what is used is taken (the same version as www/js/vendor/vendor.js),
// of the icons only those of the page, of the letters only Latin ones, as woff2. Every file carries a mark of its content
// in its name, so a browser keeps it for good and a new one is never mixed up with an old one.
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..'), www = join(root, 'www');
const [web, mods, extra] = process.argv.slice(2);
if (!web || !mods || !existsSync(join(web, 'package.json'))) { console.error('node tools/web-page.mjs <web folder of web-static> <node_modules with three, esbuild, subset-font> [folder of the sample]'); process.exit(1); }
const need = createRequire(join(resolve(mods), 'x.js')), esbuild = need('esbuild'), subsetFont = need('subset-font');
const out = join(web, 'public', 'p'), pageDir = join(web, 'public', 'd');
mkdirSync(out, { recursive: true }); mkdirSync(pageDir, { recursive: true });
for (const f of readdirSync(out)) if (!extra && /^(sample|card)\./.test(f)) continue; else rmSync(join(out, f), { recursive: true });
const keep = (name, ext, data) => { const h = createHash('sha256').update(data).digest('hex').slice(0, 10), f = name + '.' + h + '.' + ext; writeFileSync(join(out, f), data); return '/p/' + f; };
const kb = (n) => Math.round(n / 1024) + ' KB', sizes = [];
const read = (p) => readFileSync(join(www, p), 'utf8');

const html = read('design.html');
const part = (a) => { const m = new RegExp('<!--' + a + '-->([\\s\\S]*?)<!--/' + a + '-->').exec(html); if (!m) throw new Error('design.html has no ' + a); return m[1]; };
const files = [...part('scripts').matchAll(/<script src="([^"]+)"><\/script>/g)].map((m) => m[1]);
const code = files.filter((f) => !/vendor\.js$|\/config\.js$|\/icons\.js$/.test(f)).map((f) => [f, read(f)]);
const NOTE = '/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved. Proprietary software: not for copying or redistribution without his written permission. */\n';

// ---- three.js, only what the page's scripts name
const vendor = read('js/vendor/vendor.js'), REV = /"(1\d\d)"/.exec(vendor.slice(vendor.indexOf('SPDX') > 0 ? 0 : 0))?.[1] || '';
const three = await import(join(resolve(mods), 'three', 'build', 'three.module.js'));
if (!vendor.includes('"' + three.REVISION + '"')) throw new Error('three.js ' + three.REVISION + ' is not the version of vendor.js');
const names = new Set(['REVISION']);
for (const [, s] of code) for (const m of s.matchAll(/\b(?:T|THREE)\.([A-Z]\w*)/g)) if (m[1] in three) names.add(m[1]);
const entry = 'import {' + [...names].join(',') + "} from 'three';window.THREE={" + [...names].join(',') + '};';
const t = await esbuild.build({ stdin: { contents: entry, resolveDir: resolve(mods, '..'), loader: 'js' }, bundle: true, minify: true, format: 'iife', target: 'es2020', legalComments: 'inline', write: false, nodePaths: [resolve(mods)] });
const threeFile = keep('three', 'js', Buffer.from(t.outputFiles[0].contents));
sizes.push('three.js ' + kb(t.outputFiles[0].contents.length) + ' (' + names.size + ' names)');

// ---- the icons the page's own scripts name
globalThis.RP = {};
new Function(read('js/icons.js'))();
const own = code.filter(([f]) => f.startsWith('js/page/')).map((x) => x[1]).join('\n'), I = globalThis.RP.icons, ms = {};
for (const k of Object.keys(I.ms)) if (own.includes("'" + k + "'")) ms[k] = [I.ms[k][0]];
const icons = '(function(r){(r.RP||(r.RP={})).icons=' + JSON.stringify({ ms, tr: {}, as: {}, tt: {} }) + '})(globalThis);';

// ---- the page's scripts, in the order of design.html
let js = '';
for (const [f, s] of code) {
  if (f === 'js/scene.js') js += icons + '\n';
  js += (await esbuild.transform(s, { minify: true, target: 'es2020', legalComments: 'none', charset: 'utf8' })).code.trim() + '\n';
}
const pageFile = keep('page', 'js', NOTE + js);
sizes.push('page ' + kb(js.length) + ' (' + code.length + ' files, ' + Object.keys(ms).length + ' icons)');

// ---- the letters
const LATIN = [[0x20, 0x7e], [0xa0, 0x17f], [0x2010, 0x2027], [0x2030, 0x203a], [0x20b9, 0x20b9], [0x2190, 0x2193], [0x2212, 0x2212], [0x2248, 0x2248], [0x2264, 0x2265]].map(([a, b]) => Array.from({ length: b - a + 1 }, (_, i) => String.fromCodePoint(a + i)).join('')).join('');
let css = read('css/design.css');
for (const m of [...css.matchAll(/url\(\.\.\/fonts\/([\w-]+)\.ttf\) format\('truetype'\)/g)]) {
  const w = await subsetFont(readFileSync(join(www, 'fonts', m[1] + '.ttf')), LATIN, { targetFormat: 'woff2' });
  css = css.replace(m[0], "url(" + keep(m[1].toLowerCase(), 'woff2', w) + ") format('woff2')");
  sizes.push(m[1] + ' ' + kb(w.length));
}
const small = (await esbuild.transform(css, { loader: 'css', minify: true, target: 'chrome90' })).code;
const cssFile = keep('page', 'css', NOTE + small);
sizes.push('styles ' + kb(small.length));
const logo = keep('logo', 'svg', readFileSync(join(www, 'img', 'stg-logo.svg')));

// ---- the sample design and the picture of a link in a chat
const had = (re) => { const f = readdirSync(out).find((x) => re.test(x)); return f ? '/p/' + f : ''; };
const sample = extra ? keep('sample', 'json', readFileSync(join(extra, 'sample.json'))) : had(/^sample\./);
const card = extra ? keep('card', 'jpg', readFileSync(join(extra, 'card.jpg'))) : had(/^card\./);

// ---- the page. /config.js (made when the site is built) gives the address of Arka and asks for the design at once
const fonts = [...small.matchAll(/\/p\/(?:marcellus|inter)[\w.-]+woff2/g)].map((m) => m[0]);
const head = ['<link rel="icon" href="' + logo + '" type="image/svg+xml">',
  '<meta name="description" content="Your roof in 3D with its solar panels: the position, the height, the sun and the units a year.">',
  '<meta name="referrer" content="no-referrer">',
  '<meta property="og:type" content="website">', '<meta property="og:site_name" content="ST Green Energy">',
  '<meta property="og:title" content="Your rooftop solar design">',
  '<meta property="og:description" content="Your roof in 3D: the position of the panels, their height, the sun and the units a year.">',
  // (a chat asks for a whole address: worker.js puts the host in front)
  ...(card ? ['<meta property="og:image" content="' + card + '" data-host>', '<meta property="og:image:width" content="1200">', '<meta property="og:image:height" content="630">', '<meta name="twitter:card" content="summary_large_image">'] : []),
  ...[...new Set(fonts)].map((f) => '<link rel="preload" href="' + f + '" as="font" type="font/woff2" crossorigin>'),
  '<link rel="stylesheet" href="' + cssFile + '">',
  '<script src="/config.js"></script>',
  '<script defer src="' + threeFile + '"></script>', '<script defer src="' + pageFile + '"></script>'].join('\n');
let page = html.replace(/<!--head-->[\s\S]*?<!--\/head-->/, () => head).replace(/<!--scripts-->[\s\S]*?<!--\/scripts-->/, '').replace('img/stg-logo.svg', logo)
  .replace(/<!-- 6\.20\.0:[\s\S]*?-->\n/, '');
writeFileSync(join(pageDir, 'index.html'), page);
// what config.js has to say of these files
writeFileSync(join(web, 'page.json'), JSON.stringify({ logo, sample }, null, 2) + '\n');
console.log(sizes.join('\n') + '\npage written to ' + pageDir + (sample ? '' : '\nno sample design: give the folder with sample.json and card.jpg'));

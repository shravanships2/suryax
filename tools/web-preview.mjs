// SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved.
// 7.0.0: the customer's page as a folder that opens by itself, for a preview that is not on the web (Bharat, 27 Dec: "Don't push the customer page to web-static,
// because that goes live by itself. Give me a separate preview"). The app's own files as they are (www/design.html and what it lists), a design beside them,
// every address relative. It asks Arka for nothing and sends nothing.
//   node tools/web-preview.mjs <folder to write> <design.json> [<name>=<design.json> ...]
// The first design is index.html; each other one a page of its own, <name>.html, and in index.html by #<name> (a link to a Claude artifact carries nothing else).
// Published as a Claude artifact (docs/now/release.md) or opened with any server.
import { copyFileSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const www = join(dirname(fileURLToPath(import.meta.url)), '..', 'www'), [out, first, ...more] = process.argv.slice(2);
if (!out || !first) { console.error('node tools/web-preview.mjs <folder> <design.json> [<name>=<design.json> ...]'); process.exit(1); }
rmSync(out, { recursive: true, force: true });
const files = new Set(), keep = (f) => { if (files.has(f)) return f; files.add(f); mkdirSync(dirname(join(out, f)), { recursive: true }); copyFileSync(join(www, f), join(out, f)); return f; };
const html = readFileSync(join(www, 'design.html'), 'utf8'), css = readFileSync(join(www, 'css', 'design.css'), 'utf8');
for (const m of html.matchAll(/<script src="([^"]+)"><\/script>/g)) if (!/\/config\.js$/.test(m[1])) keep(m[1]);
for (const m of css.matchAll(/url\(\.\.\/([^)]+)\)/g)) keep(m[1]);
keep('css/design.css'); keep('img/stg-logo.svg');
const page = (name, file, title) => {
  const d = JSON.parse(readFileSync(file, 'utf8')), data = name + '.json';
  writeFileSync(join(out, data), JSON.stringify(d.design || d));
  const by = name === 'index' ? JSON.stringify(Object.fromEntries(more.map((m) => m.slice(0, m.indexOf('='))).map((n) => [n, n + '.json']))) + '[location.hash.slice(1)]||' : '';
  const set = '<script>window.SURYAX_ARKA={url:"",key:""};window.SURYAX_PAGE={code:"sample",sample:' + by + '"' + data + '"};' + (by ? 'addEventListener("hashchange",()=>location.reload());' : '') + '</script>\n';
  writeFileSync(join(out, name + '.html'), html.replace('<title>Rooftop solar design</title>', '<title>' + title + '</title>\n<meta name="claude:search" content="The page a customer of ST Green Energy opens from his design link: a roof in 3D with its solar panels, the position, the height, the sun and the shade, the units a year, the equipment, the next steps and the approval. A preview with a sample house; nothing is sent from it.">')
    .replace(/<!--head-->\s*/, '').replace(/\s*<!--\/head-->/, '').replace('<script src="js/config.js"></script>\n', set));
};
page('index', first, 'Customer page preview');
for (const m of more) { const i = m.indexOf('='); page(m.slice(0, i), m.slice(i + 1), 'Customer page preview, ' + m.slice(0, i)); }
console.log(files.size + ' files of the app, ' + (1 + more.length) + ' design' + (more.length ? 's' : '') + ', in ' + out);

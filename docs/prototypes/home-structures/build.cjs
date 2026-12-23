/* SuryaX, the eleventh paper: makes docs/home-structures/prototype.html from template.html.
   It puts in the ST Green logo, the three present tab symbols (www/js/icons.js) and the two pictures of the existing
   plant, so that nothing of the app is typed by hand. Run: node docs/prototypes/home-structures/build.cjs */
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..', '..', '..');
global.window = global; global.RP = {};
require(path.join(root, 'www/js/icons.js'));
const ms = {}; for (const k of ['site', 'panel', 'sun', 'share']) ms[k] = RP.icons.ms[k];
const logo = fs.readFileSync(path.join(root, 'www/img/stg-logo.svg'), 'utf8');
const paths = [...logo.matchAll(/<path d="([^"]+)" fill="(#[0-9A-Fa-f]+)"/g)].map((m) => ({ d: m[1], fill: m[2] }));
const b64 = (f) => 'data:image/jpeg;base64,' + fs.readFileSync(path.join(root, 'docs/home-structures', f)).toString('base64');
let html = fs.readFileSync(path.join(__dirname, 'template.html'), 'utf8');
const put = (k, v) => { if (!html.includes(k)) throw new Error('no ' + k); html = html.split(k).join(v); };
put('%%MS%%', JSON.stringify(ms));
put('%%LOGO_ST%%', paths[0].d); put('%%LOGO_GREEN%%', paths[1].d);
put('%%IMG_NOW%%', b64('existing-now.jpg')); put('%%IMG_NEW%%', b64('existing-proposed.jpg'));
const out = path.join(root, 'docs/home-structures/prototype.html');
fs.writeFileSync(out, html);
console.log('written: ' + out + ' (' + html.length + ' characters)');

/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved. */
/* The ninth paper: two sheets for its boards, as pages drawn by Chrome: the icons (the app's 68 as they are, the family
   and the trade icons proposed, the objects by their own pictures) and the nine sample plans with what the engine made
   of each (plans.json).
   NODE_PATH=/opt/node-tools/node_modules node docs/prototypes/solar-library/sheets.cjs [folder of the screens] */
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const out = process.argv[2] || '/tmp/u2';
const F = path.join(__dirname, '../../../www/fonts/');
const src = fs.readFileSync(path.join(__dirname, '../../../www/js/ui.js'), 'utf8');
const body = src.slice(src.indexOf('const ICONS = {') + 14, src.indexOf('function icon(name'));
const ICONS = new Function('return ' + body.slice(0, body.lastIndexOf('}') + 1))();
const T = require('./icons.js');
const NM = '/tmp/icons/node_modules/@material-symbols/svg-500/rounded/';
const ms = (n, fill) => fs.readFileSync(NM + n + (fill ? '-fill' : '') + '.svg', 'utf8').replace('<svg', '<svg class="f"');
const now = (n, cls) => `<svg class="n ${cls || ''}" viewBox="0 0 24 24"><path d="${ICONS[n]}"/></svg>`;
const img = (f) => 'data:image/png;base64,' + fs.readFileSync(f).toString('base64');
const SP = (() => { globalThis.RP = { plan: {}, kit: {} }; const l = require('./plans.js').LIST; delete globalThis.RP; return l; })();
const DATA = JSON.parse(fs.readFileSync(path.join(__dirname, 'plans.json'), 'utf8'));
const css = `
@font-face{font-family:Inter;font-weight:400;src:url(file://${F}Inter-Regular.ttf)}@font-face{font-family:Inter;font-weight:500;src:url(file://${F}Inter-Medium.ttf)}
@font-face{font-family:Inter;font-weight:600;src:url(file://${F}Inter-SemiBold.ttf)}@font-face{font-family:Inter;font-weight:700;src:url(file://${F}Inter-Bold.ttf)}
*{box-sizing:border-box;margin:0;padding:0}body{font:14px/20px Inter,sans-serif;color:#1C1C1E;background:#fff;letter-spacing:-.006em;font-variant-numeric:tabular-nums}
h2{font-size:19px;line-height:24px;font-weight:700}h3{font-size:12px;letter-spacing:.05em;text-transform:uppercase;color:#6B6B70;font-weight:600;margin:16px 0 8px}
p{color:#6B6B70}`;
const WRONG = ['panel', 'sunmap', 'floors', 'wall', 'ac', 'shed', 'heater', 'house', 'gate', 'wand', 'best', 'tree', 'top', 'cube', 'box3', 'target'];
const FAMILY = ['arrow_back', 'undo', 'redo', 'more_vert', 'add', 'close', 'check', 'chevron_right', 'delete', 'content_copy', 'edit', 'search', 'settings', 'person', 'lock', 'info', 'warning', 'check_circle', 'download', 'ios_share', 'sync', 'cloud_done', 'straighten', 'height', 'explore', 'visibility', 'play_arrow', 'school', 'menu_book', 'rule', 'my_location', '3d_rotation', 'deployed_code', 'home_work', 'solar_power', 'sunny'];
const TRADE = [['plan', 'Plan view'], ['structure', 'Structure view'], ['irradiance', 'Irradiance map'], ['sunpath', 'Sun path'], ['table', 'Table'], ['keepout', 'Keep-out area'], ['arrester', 'Lightning arrester']];
const OBJ = ['tank', 'stand', 'heater', 'ac', 'shed', 'tree', 'tower'];
const icons = `<style>${css}
body{width:1240px;padding:30px 34px;display:grid;grid-template-columns:1fr 1.25fr;gap:44px}
.g{display:grid;grid-template-columns:repeat(12,1fr);gap:6px}.g div{height:40px;border-radius:8px;background:#F4F4F7;display:flex;align-items:center;justify-content:center}
.g div.w{background:#FFF1E0;box-shadow:inset 0 0 0 1.5px #E9A23B}
.n{width:24px;height:24px;fill:none;stroke:#1C1C1E;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}.f{width:24px;height:24px;fill:#1C1C1E}
ul{margin:12px 0 0 18px;color:#3A3A3E}li{margin:5px 0}
.row{display:flex;gap:10px;flex-wrap:wrap}.t{width:84px;border-radius:10px;background:#F4F4F7;padding:10px 4px 8px;text-align:center;font-size:11.5px;line-height:15px;color:#3A3A3E}
.t .tic{display:block;margin:0 auto 6px;color:#1C1C1E}.t img{display:block;width:64px;height:64px;border-radius:8px;margin:0 auto 6px}
.tabs{display:flex;gap:26px;margin-top:4px}.tabs div{text-align:center;font-size:11px;font-weight:500;color:#8E8E93}.tabs .on{color:#2E7D32;font-weight:600}.tabs .f{fill:currentColor;display:block;margin:0 auto 3px}
.two{display:flex;gap:34px;align-items:flex-end}
</style>
<div><h2>Now: 68 icons, each typed by hand as one path</h2><p>One weight, outline only. Marked: the 16 that do not read at 24 px or repeat another.</p>
<h3>The whole set at its size on the screen</h3><div class="g">${Object.keys(ICONS).map((n) => `<div class="${WRONG.includes(n) ? 'w' : ''}">${now(n)}</div>`).join('')}</div>
<ul><li>The roof objects and the views are guesses: the water heater reads as an eraser, the AC as a bench, the structure view as a bell.</li><li>Two cubes, two houses, a plus in a circle for a target.</li><li>A wand with sparkles for Auto layout.</li><li>No filled form: a selected tab differs by colour only.</li><li>An icon in front of every chip and row, whether it says anything or not.</li></ul></div>
<div><h2>Proposed: one family, seven trade icons, objects by their own picture</h2><p>Material Symbols Rounded, weight 500 (Google, Apache 2.0 licence). Outline, and filled for a selected state or a status.</p>
<h3>Interface: 36 of the family</h3><div class="g">${FAMILY.map((n) => `<div>${ms(n)}</div>`).join('')}</div>
<div class="two"><div><h3>Tabs: the selected one filled</h3><div class="tabs">${[['home_work', 'Build'], ['solar_power', 'Solar', 1], ['sunny', 'Sun'], ['ios_share', 'Share']].map(([n, l, on]) => `<div class="${on ? 'on' : ''}">${ms(n, on)}${l}</div>`).join('')}</div></div>
<div><h3>Status: filled</h3><div class="row">${['warning', 'check_circle', 'lock', 'error'].map((n) => ms(n, 1)).join('')}</div></div></div>
<h3>Trade icons, drawn on the family's grid: 24 px, 2 px stroke, rounded ends</h3><div class="row">${TRADE.map(([n, l]) => `<div class="t">${T.svg(n, 36)}${l}</div>`).join('')}</div>
<h3>Objects: a picture of the model the app draws</h3><div class="row">${OBJ.map((k) => `<div class="t"><img src="${img(path.join(out, 'obj-' + k + '.png'))}">${{ tank: 'Tank', stand: 'Tank on a stand', heater: 'Water heater', ac: 'AC', dish: 'Dish', shed: 'Tin shed', duct: 'Duct', tree: 'Tree', tower: 'Mobile tower' }[k]}</div>`).join('')}</div>
</div>`;
const cell = (x) => { const d = DATA[x.id]; return `<div class="pl"><img src="${img(path.join(out, 'thumb-' + x.id + '.png'))}"><div class="b"><div class="tt"><b>${x.title}</b><span>${x.size}</span></div>
<p>${x.plot} · ${x.site}</p><p class="d">${d.panels} panels · ${d.kwp.toFixed(2)} kWp · ${d.units.toLocaleString('en-IN')} units a year* · solar access ${d.access}%${d.dec ? ' · ' + d.dec + ' shaded, 21 Dec' : ''}</p>
<p class="k">Shows</p><p class="v">${x.shows.join(' · ')}</p><p class="k">Exercises</p><p class="v">${x.tasks.join(' · ')}</p></div></div>`; };
const plans = `<style>${css}
body{width:1500px;padding:26px 30px}
.lv{display:grid;grid-template-columns:150px 1fr 1fr 1fr;gap:16px;margin-bottom:16px;align-items:stretch}
.lv>h2{align-self:center}.lv>h2 small{display:block;font-size:13px;line-height:18px;font-weight:400;color:#6B6B70;margin-top:4px}
.pl{background:#F4F4F7;border-radius:14px;overflow:hidden}.pl img{display:block;width:100%;height:236px;object-fit:cover;object-position:50% 46%}
.b{padding:12px 14px 14px}.tt{display:flex;justify-content:space-between;font-size:17px;line-height:22px;font-weight:600}.tt b{font-weight:600}
.pl p{font-size:13px;line-height:18px}.pl .d{color:#1C1C1E;font-weight:500;margin-top:6px}.pl .k{font-size:11px;letter-spacing:.05em;text-transform:uppercase;font-weight:600;margin-top:8px}.pl .v{color:#1C1C1E}
</style>${['Basic', 'Intermediate', 'Advanced'].map((l) => `<div class="lv"><h2>${l}<small>${{ Basic: 'An open roof. The whole workflow.', Intermediate: 'Constraints on the roof and beside it.', Advanced: 'The year\'s shade, an existing plant, two roofs.' }[l]}</small></h2>${SP.filter((x) => x.level === l).map(cell).join('')}</div>`).join('')}`;
(async () => {
  const b = await chromium.launch();
  for (const [name, html, w] of [['sheet-icons', icons, 1240], ['sheet-plans', plans, 1500]]) {
    const p = await b.newPage({ viewport: { width: w, height: 600 }, deviceScaleFactor: 2 });
    await p.setContent(html); await p.waitForTimeout(500);
    await p.screenshot({ path: path.join(out, name + '.png'), fullPage: true }); await p.close(); console.log('made', name);
  }
  await b.close();
})().catch((e) => { console.error(e); process.exit(1); });

/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved. */
/* The ninth paper: the same icons in the app's own set and in two licensed families (Material Symbols, Apache 2.0;
   Phosphor, MIT), to choose one. The families are fetched with npm into /tmp/icons; nothing of them is in the repository.
   NODE_PATH=/opt/node-tools/node_modules node docs/prototypes/solar-library/icons-try.cjs [out.png] */
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const src = fs.readFileSync(path.join(__dirname, '../../../www/js/ui.js'), 'utf8');
const body = src.slice(src.indexOf('const ICONS = {') + 14, src.indexOf('function icon(name'));
const ICONS = new Function('return ' + body.slice(0, body.lastIndexOf('}') + 1))();
const NM = '/tmp/icons/node_modules/';
const ms = (n, fill, w) => { const f = NM + '@material-symbols/svg-' + (w || 400) + '/rounded/' + n + (fill ? '-fill' : '') + '.svg'; return fs.existsSync(f) ? fs.readFileSync(f, 'utf8') : null; };
const ph = (n, wt) => { const f = NM + '@phosphor-icons/core/assets/' + wt + '/' + n + (wt === 'regular' ? '' : '-' + wt) + '.svg'; return fs.existsSync(f) ? fs.readFileSync(f, 'utf8') : null; };
// the app's name, Material Symbols, Phosphor
const MAP = [
  ['back', 'arrow_back', 'arrow-left'], ['chev', 'chevron_right', 'caret-right'], ['plus', 'add', 'plus'], ['x', 'close', 'x'], ['check', 'check', 'check'],
  ['undo', 'undo', 'arrow-u-up-left'], ['redo', 'redo', 'arrow-u-up-right'], ['more', 'more_horiz', 'dots-three'], ['trash', 'delete', 'trash'], ['copy', 'content_copy', 'copy'],
  ['rotate', 'refresh', 'arrow-clockwise'], ['ruler', 'straighten', 'ruler'], ['compass', 'explore', 'compass'], ['camera', 'photo_camera', 'camera'], ['image', 'image', 'image'],
  ['sun', 'light_mode', 'sun'], ['video', 'videocam', 'video-camera'], ['share', 'ios_share', 'export'], ['eye', 'visibility', 'eye'], ['move', 'open_with', 'arrows-out-cardinal'],
  ['alert', 'warning', 'warning'], ['info', 'info', 'info'], ['user', 'person', 'user'], ['gear', 'settings', 'gear'], ['list', 'checklist', 'list-checks'],
  ['file', 'description', 'file-text'], ['download', 'download', 'download-simple'], ['calendar', 'calendar_today', 'calendar-blank'], ['pencil', 'edit', 'pencil-simple'], ['search', 'search', 'magnifying-glass'],
  ['cloud', 'cloud_done', 'cloud-check'], ['lock', 'lock', 'lock'], ['cube', 'deployed_code', 'cube'], ['roof', 'home', 'house'], ['bolt', 'bolt', 'lightning'], ['play', 'play_arrow', 'play'],
];
const miss = [];
const now = (n) => `<svg class="now" viewBox="0 0 24 24"><path d="${ICONS[n]}"/></svg>`;
const get = (s, tag) => { if (!s) { miss.push(tag); return '<span class="na">·</span>'; } return s.replace('<svg', '<svg class="f"'); };
const col = (title, note, f) => `<div class="col"><h2>${title}</h2><p>${note}</p><div class="g">${MAP.map((m) => `<div class="c">${f(m)}</div>`).join('')}</div></div>`;
const html = `<meta charset="utf-8"><style>
@font-face{font-family:Inter;src:url(file://${path.join(__dirname, '../../../www/fonts/Inter-Regular.ttf')})}
@font-face{font-family:Inter;font-weight:600;src:url(file://${path.join(__dirname, '../../../www/fonts/Inter-SemiBold.ttf')})}
body{margin:0;padding:20px;font:12px Inter,sans-serif;background:#fff;color:#1c2024;width:1560px;display:flex;gap:26px}
.col{flex:1}h2{font-size:15px;margin:0 0 2px}p{margin:0 0 12px;color:#687076}
.g{display:grid;grid-template-columns:repeat(9,1fr);gap:6px}
.c{display:flex;align-items:center;justify-content:center;height:46px;border:1px solid #eceef0;border-radius:6px;gap:8px}
.now{fill:none;stroke:#1c2024;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;width:24px;height:24px}
.f{width:24px;height:24px;fill:#1c2024;color:#1c2024}.na{color:#c00}
</style>
${col('Now', 'The app\'s own 68 icons: one path each, 2 px stroke', (m) => now(m[0]))}
${col('Material Symbols Rounded', 'Weight 400, outline; the filled form for a selected state', (m) => get(ms(m[1]), 'ms ' + m[1]) + get(ms(m[1], 1), 'msf ' + m[1]))}
${col('Phosphor', 'Regular; the duotone form for an object or a selected state', (m) => get(ph(m[2], 'regular'), 'ph ' + m[2]) + get(ph(m[2], 'duotone'), 'phd ' + m[2]))}`;
(async () => {
  const out = process.argv[2] || '/tmp/u2/ic/try.png';
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1600, height: 400 }, deviceScaleFactor: 1 });
  await p.setContent(html); await p.waitForTimeout(300);
  await p.screenshot({ path: out, fullPage: true }); await b.close();
  console.log('missing:', miss.join(', ') || 'none', out);
})();

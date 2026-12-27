// SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved.
// Makes www/js/icons.js: the icons of the app, copied from Material Symbols Rounded, weight 500 (Google, Apache
// License 2.0; the licence text is www/licences/apache-2.0.txt and is shown in App settings, Open-source licences).
// 7.0.0: one icon for one thing, clear at the size it has (14 to 26 px): a sheet of all uses at their real sizes: ICONS=1 in front of tools/dev/screens360.cjs.
// The app carries no icon font and makes no network call: only the paths of the icons it uses are copied, by this
// script, from the npm package @material-symbols/svg-500. Run it when an icon is added or changed:
//   npm install --prefix /tmp/icons @material-symbols/svg-500@0.51.0
//   node tools/icons.mjs /tmp/icons/node_modules
// The trade icons the family does not have (the plan view, the structure, the irradiance map, the sun's path, a
// table, a keep-out area, the lightning arrester, a wall, a perforated wall, a railing, an inverter) are drawn here on the family's grid: 24 by 24, 2 px margin,
// 2 px stroke, rounded ends (docs/archive/solar-training-proposal.md, section 4).
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const mods = process.argv[2] || join(root, 'node_modules');
const dir = join(mods, '@material-symbols', 'svg-500', 'rounded');
if (!existsSync(dir)) { console.error('Not found: ' + dir + '\nInstall the package first (see the head of this file).'); process.exit(1); }
const version = JSON.parse(readFileSync(join(mods, '@material-symbols', 'svg-500', 'package.json'), 'utf8')).version;

// the app's name of an icon: the symbol, and "fill" when the app also uses its filled form (a selected tab, a status)
const SET = {
  // actions and navigation
  back: 'arrow_back', chev: 'chevron_right', plus: 'add', x: 'close', check: 'check', undo: 'undo', redo: 'redo', restart: 'restart_alt', more: 'more_vert',
  trash: 'delete', copy: 'content_copy', rotate: 'rotate_90_degrees_cw', move: 'open_with', pencil: 'edit', search: 'search', download: 'download',
  share: ['share', 'fill'], link: 'link', bksp: 'backspace', play: ['play_arrow', 'only'], pause: ['pause', 'only'], logout: 'logout',
  qr: 'qr_code_2', open: 'open_in_new', digits: 'dialpad', sign: 'signature',
  // measuring and views
  ruler: 'straighten', compass: 'explore', north: 'navigation', height: 'height', width: 'arrow_range', gap: 'fit_width', target: 'my_location', pin: 'location_on', eye: 'visibility',
  camera: 'photo_camera', image: 'image', video: 'videocam', cube: ['deployed_code', 'fill'], orbit: '3d_rotation',
  full: 'fullscreen', unfull: 'fullscreen_exit',
  // status
  alert: ['warning', 'fill'], info: ['info', 'fill'], lock: ['lock', 'fill'], done: ['check_circle', 'fill'], fault: ['error', 'fill'],
  sync: 'sync', clouddown: 'cloud_download', asked: 'rate_review',
  // things of the app
  sun: ['sunny', 'fill'], panel: ['solar_power', 'fill'], bolt: ['bolt', 'fill'], user: 'person', lead: 'contact_page', gear: 'settings', phone: 'mobile',
  file: 'description', fileout: 'file_save', filein: 'upload_file', newplan: 'note_add', folder: 'folder', list: 'checklist', chat: 'chat', floors: 'stacks', route: 'route',
  training: 'school', guide: 'menu_book', company: 'domain', tune: 'tune',
  // the kinds of object, where no picture of the model is at hand
  house: 'home', roof: 'roofing', stairs: 'stairs', gate: 'gate', tank: 'water_drop', ac: 'heat_pump', heater: 'water_heater', shed: 'warehouse',
  pot: 'potted_plant', tree: 'nature', tower: 'cell_tower',
};
// a second name for one of them. (To 7.0.0 the names of before 6.17.1 stood here, wand and wa among them; the code has the names above now)
const ALIAS = {};
// drawn on the family's grid. s: a stroked path; c: filled circles [cx, cy, r]
const TRADE = {
  // the plan view: the roof from above, the staircase headroom in its corner
  plan: { s: 'M6 4h12a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zM4 13h6a1 1 0 0 1 1 1v6' },
  // the table's steel from the side: the rafter on its two columns, a base plate under each
  structure: { s: 'M3.5 15.2l17-7.4M7.5 13.6V20M16.5 9.6V20M5.5 20h4M14.5 20h4' },
  // irradiance over the roof: dots that grow toward the sunniest corner
  irradiance: { c: [[6, 18, 0.9], [12, 18, 1.3], [18, 18, 1.75], [6, 12, 1.3], [12, 12, 1.75], [18, 12, 2.15], [6, 6, 1.75], [12, 6, 2.15], [18, 6, 2.6]] },
  // a table of panels from above: two rows
  table: { s: 'M5 6h14a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2zM3 12h18M9 6v12M15 6v12' },
  // a keep-out area: hatched
  keepout: { s: 'M6 4h12a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zM4.6 12.4l7.8-7.8M5.2 18.8L18.8 5.2M11.6 19.4l7.8-7.8' },
  // the lightning arrester: its rod on a base, the air terminal's three points
  arrester: { s: 'M12 20V3.5M12 8.5L8.5 5M12 8.5L15.5 5M8 20h8' },
  // a wall: two courses of brick, the joints staggered
  wall: { s: 'M3 8h18v10H3zM3 13h18M9 8v5M15 8v5M12 13v5' },
  // a parapet with openings: the same wall, its openings in two rows
  openwall: { s: 'M4.5 6.5h15a1.5 1.5 0 0 1 1.5 1.5v8a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 16V8a1.5 1.5 0 0 1 1.5-1.5z', c: [[7.5, 10, 1.25], [12, 10, 1.25], [16.5, 10, 1.25], [7.5, 14, 1.25], [12, 14, 1.25], [16.5, 14, 1.25]] },
  // a railing: its rail, its foot and the bars between them
  railing: { s: 'M3 7h18M3 18h18M6 7v11M12 7v11M18 7v11' },
  // an inverter: the case on the wall, the wave of the current it gives
  inverter: { s: 'M7 4h10a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zM8 11c1-2.6 2.6-2.6 4 0s3 2.6 4 0' },
};

const path = (name) => {
  const f = join(dir, name + '.svg');
  if (!existsSync(f)) throw new Error('No symbol named ' + name);
  const m = /<path d="([^"]+)"\/>/.exec(readFileSync(f, 'utf8'));
  if (!m) throw new Error('No single path in ' + name);
  return m[1];
};
const ms = {};
let bytes = 0;
for (const [key, v] of Object.entries(SET)) {
  const [sym, fill] = Array.isArray(v) ? v : [v];
  // 'only': the filled form is the icon (play, pause)
  ms[key] = fill === 'only' ? [path(sym + '-fill')] : fill ? [path(sym), path(sym + '-fill')] : [path(sym)];
  bytes += ms[key].join('').length;
}
for (const [a, b] of Object.entries(ALIAS)) if (!ms[b] && !TRADE[b]) throw new Error('Alias ' + a + ' points to nothing: ' + b);
for (const k of Object.keys(TRADE)) if (ms[k]) throw new Error('One name, two icons: ' + k);

// 6.18.0 (the eleventh paper, section 7, style D; Bharat, 23 Dec, 14:40: "do the d-two tone coz it's going with the
// theme"): the icons of the five tabs, two-tone: an outline with a light fill of the same colour, grey while the tab is
// off and green while it is on. Drawn on the 24 grid. Build: a flat-roofed house with its staircase headroom; Solar: a module at its
// tilt, with its cells; Sun: the sun; Electrical and Share drawn the same way so that the bar is one family.
const LIGHT = 'fill="currentColor" fill-opacity=".26"', LINE = 'stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"';
const T_HOUSE = 'M5 10.5h14a1.5 1.5 0 0 1 1.5 1.5v7a1.5 1.5 0 0 1-1.5 1.5H5a1.5 1.5 0 0 1-1.5-1.5v-7A1.5 1.5 0 0 1 5 10.5z';
const T_MUMTY = 'M13.7 4.5h3.6a1.2 1.2 0 0 1 1.2 1.2v2.6a1.2 1.2 0 0 1-1.2 1.2h-3.6a1.2 1.2 0 0 1-1.2-1.2V5.7a1.2 1.2 0 0 1 1.2-1.2z';
const T_DOOR = 'M10 20.5v-5a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v5z';
const T_MOD = 'M8.2 5.5H21L15.8 18.5H3z', T_CELLS = 'M14.6 5.5L9.4 18.5M6.48 9.8h12.8M4.72 14.2h12.8';
const T_RAYS = 'M12 2.7v2.4M12 18.9v2.4M2.7 12h2.4M18.9 12h2.4M7.12 7.12L5.42 5.42M16.88 16.88l1.7 1.7M7.12 16.88l-1.7 1.7M16.88 7.12l1.7-1.7';
const TABS = {
  build: `<path d="${T_HOUSE}" ${LIGHT}/><path d="M2.6 10.6h18.8" ${LINE} stroke-width="2"/><path d="${T_MUMTY}${T_DOOR}" fill="currentColor"/>`,
  solar: `<path d="${T_MOD}" ${LIGHT} ${LINE} stroke-width="1.8"/><path d="${T_CELLS}" ${LINE} stroke-width="1.4" fill="none"/>`,
  sun: `<circle cx="12" cy="12" r="4.4" ${LIGHT} stroke="currentColor" stroke-width="1.8"/><path d="${T_RAYS}" ${LINE} stroke-width="1.9" fill="none"/>`,
  elec: `<path d="M13.4 2.9L5.6 13.3h5.5l-1 7.8 8.3-11.2h-5.9z" ${LIGHT} ${LINE} stroke-width="1.8"/>`,
  share: `<path d="M8.7 10.7l6.6-3.8M8.7 13.3l6.6 3.8" ${LINE} stroke-width="1.8" fill="none"/>` + [[17.6, 5.6], [6.4, 12], [17.6, 18.4]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.7" ${LIGHT} stroke="currentColor" stroke-width="1.8"/>`).join(''),
};

const q = (s) => "'" + s + "'";
const out = `// SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved.
/* The icons of the app. Made by tools/icons.mjs: not edited by hand.
   ms: Material Symbols Rounded, weight 500, by Google, from version ${version} of the package
   @material-symbols/svg-500. Licensed under the Apache License, Version 2.0 (www/licences/apache-2.0.txt; App
   settings, Open-source licences). Each: the outline path, then the filled path where the app uses it; drawn in a
   box of 0 -960 960 960.
   tr: the trade icons the family does not have, drawn for this app on the same grid (24 by 24, 2 px stroke).
   tt: the icons of the tabs, two-tone (an outline with a light fill of the same colour), drawn for this app on that
   grid: the inner markup of each (6.18.0).
   as: names from before 6.17.1 that point to one of these. */
(function (root) {
  const RP = (root.RP = root.RP || {});
  RP.icons = {
    ms: {
${Object.entries(ms).map(([k, v]) => '      ' + k + ': [' + v.map(q).join(', ') + '],').join('\n')}
    },
    tr: {
${Object.entries(TRADE).map(([k, v]) => '      ' + k + ': { ' + [v.s ? 's: ' + q(v.s) : '', v.c ? 'c: ' + JSON.stringify(v.c) : ''].filter(Boolean).join(', ') + ' },').join('\n')}
    },
    tt: {
${Object.entries(TABS).map(([k, v]) => '      ' + k + ': ' + q(v) + ',').join('\n')}
    },
    as: { ${Object.entries(ALIAS).map(([a, b]) => a + ': ' + q(b)).join(', ')} },
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
`;
writeFileSync(join(root, 'www', 'js', 'icons.js'), out);
console.log(Object.keys(ms).length + ' symbols (' + Object.values(ms).filter((v) => v.length > 1).length + ' with a filled form), ' + Object.keys(TRADE).length + ' trade icons, ' + Object.keys(TABS).length + ' tab icons, ' + Object.keys(ALIAS).length + ' old names; ' + Math.round(out.length / 1024) + ' KB');

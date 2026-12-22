/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved. */
/* The ninth paper: every icon of build 143 on one sheet, at the size the app draws it (22 px) and enlarged.
   NODE_PATH=/opt/node-tools/node_modules node docs/prototypes/solar-library/icons-now.cjs [out.png] */
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const src = fs.readFileSync(path.join(__dirname, '../../../www/js/ui.js'), 'utf8');
const body = src.slice(src.indexOf('const ICONS = {') + 14, src.indexOf('function icon(name'));
const ICONS = new Function('return ' + body.slice(0, body.lastIndexOf('}') + 1))();
const names = Object.keys(ICONS);
const cell = (n) => `<div class="c"><svg class="s" viewBox="0 0 24 24"><path d="${ICONS[n]}"/></svg><svg class="b" viewBox="0 0 24 24"><path d="${ICONS[n]}"/></svg><i>${n}</i></div>`;
const html = `<meta charset="utf-8"><style>
@font-face{font-family:Inter;src:url(file://${path.join(__dirname, '../../../www/fonts/Inter-Regular.woff2')})}
body{margin:0;padding:18px;font:11px Inter,sans-serif;background:#fff;color:#1c2024;width:1180px}
.g{display:grid;grid-template-columns:repeat(14,1fr);gap:10px 6px}
.c{display:flex;flex-direction:column;align-items:center;gap:4px;padding:8px 0;border:1px solid #eceef0;border-radius:6px}
svg{fill:none;stroke:#1c2024;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.s{width:22px;height:22px}.b{width:52px;height:52px}i{font-style:normal;color:#687076}
</style><div class="g">${names.map(cell).join('')}</div>`;
(async () => {
  const out = process.argv[2] || '/tmp/u2/ic/now.png';
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1216, height: 800 }, deviceScaleFactor: 1 });
  await p.setContent(html); await p.waitForTimeout(300);
  await p.screenshot({ path: out, fullPage: true }); await b.close();
  console.log(names.length + ' icons', out);
})();

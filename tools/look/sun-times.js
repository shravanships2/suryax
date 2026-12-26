/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved.
   Developed by Shravan Chaudhary for ST Green Energy, Agra. Proprietary software:
   not for copying or redistribution without his written permission. */
/* The sun of the app's engine as JSON, for tools/look/sun-check.py: the days and hours of the report, and a whole year at
   steps of 20 minutes. node tools/look/sun-times.js > sun.json */
const SUN = require('../../www/js/engine/sun.js');
const loc = { lat: 27.18, lon: 78.01, tz: 5.5 }, out = { loc, rows: [], year: [] };
for (const [m, d, name] of [[6, 21, 'summer'], [12, 21, 'winter'], [3, 21, 'spring']]) for (const h of [7.5, 9, 12, 15, 17]) { const p = SUN.at(loc, 2026, m, d, h); out.rows.push({ name, m, d, h, az: p.az, el: p.el }); }
for (let k = 0; k < 365; k++) { const t = new Date(Date.UTC(2026, 0, 1 + k)), m = t.getUTCMonth() + 1, d = t.getUTCDate(); for (let q = 0; q < 72; q++) { const p = SUN.at(loc, 2026, m, d, q / 3); if (p.el > 0) out.year.push([m, d, q / 3, p.az, p.el]); } }
process.stdout.write(JSON.stringify(out));

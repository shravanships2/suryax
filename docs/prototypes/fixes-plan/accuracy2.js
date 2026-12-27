/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved.
   Developed by Shravan Chaudhary for ST Green Energy, Agra. Proprietary software:
   not for copying or redistribution without his written permission. */
/* Accuracy checked again (16 Dec 2026), on top of the checks of 11 Dec (../look-accuracy/). Reads the engine from the
   repository and changes nothing. node accuracy2.js
   1. The sun's place: the engine (NOAA's equations) against a second method written here on its own (the Astronomical
      Almanac's low precision formulas), every 10 minutes of 2026 at Agra with the sun 5 degrees up or more.
   2. The shade test: a point behind a wall, the engine's edge of the shadow against height over the tangent of the
      sun's elevation.
   3. What an error in each number typed on site does to a shadow's edge (mm), at 9:30 am on 21 December. */
const ROOT = require('path').join(__dirname, '../../../www/js/engine/');
for (const f of ['units', 'geo', 'sun', 'kit', 'profiles', 'types', 'looks', 'cities', 'plan', 'solar', 'la', 'equip', 'shade']) require(ROOT + f + '.js');
const RP = globalThis.RP, SUN = RP.sun, SH = RP.shade, G = RP.geo;
const rad = (d) => (d * Math.PI) / 180, deg = (r) => (r * 180) / Math.PI;
const loc = { lat: 27.18, lon: 78.01, tz: 5.5 };

// 1. a second method: the Astronomical Almanac's formulas (good to about 0.01 degree, 1950 to 2050)
function almanac(utcMs, lat, lon) {
  const n = utcMs / 86400000 + 2440587.5 - 2451545.0;
  const L = rad(280.460 + 0.9856474 * n), g = rad(357.528 + 0.9856003 * n);
  const lam = L + rad(1.915) * Math.sin(g) + rad(0.020) * Math.sin(2 * g), eps = rad(23.439 - 0.0000004 * n);
  const ra = Math.atan2(Math.cos(eps) * Math.sin(lam), Math.cos(lam)), dec = Math.asin(Math.sin(eps) * Math.sin(lam));
  const gmst = (18.697374558 + 24.06570982441908 * n) % 24, ha = rad(((gmst * 15 + lon) % 360)) - ra, ph = rad(lat);
  const el = Math.asin(Math.sin(ph) * Math.sin(dec) + Math.cos(ph) * Math.cos(dec) * Math.cos(ha));
  const az = Math.atan2(-Math.sin(ha), Math.tan(dec) * Math.cos(ph) - Math.sin(ph) * Math.cos(ha));
  return { el: deg(el), az: (deg(az) + 360) % 360 };
}
let mEl = 0, mAz = 0, sEl = 0, sAz = 0, cnt = 0, worst = null;
for (let t = Date.UTC(2026, 0, 1); t < Date.UTC(2027, 0, 1); t += 600000) {
  const a = SUN.position(t, loc.lat, loc.lon), b = almanac(t, loc.lat, loc.lon);
  if (a.el < 5) continue;
  const dEl = Math.abs(a.el - b.el), dAz = Math.abs(((a.az - b.az + 540) % 360) - 180) * Math.cos(rad(a.el));
  if (dEl > mEl) { mEl = dEl; worst = new Date(t).toISOString(); }
  mAz = Math.max(mAz, dAz); sEl += dEl; sAz += dAz; cnt++;
}
console.log('1. sun, engine against the Almanac method,', cnt, 'times: elevation differs at most', mEl.toFixed(3), 'deg (mean', (sEl / cnt).toFixed(3) + '), direction on the sky at most', mAz.toFixed(3), 'deg (mean', (sAz / cnt).toFixed(3) + '); worst at', worst);

// 2. the shade test against trigonometry: a wall 150 thick, 20 m long, H high; the sun square to it
const wall = (H) => { const poly = [[-10000, 0], [10000, 0], [10000, 150], [-10000, 150]]; return { poly, z0: 0, z1: H, bb: G.bbox(poly), id: 'w' }; };
let worstEdge = 0;
for (const H of [900, 3200, 6400]) for (const el of [15, 25, 39.4, 60]) {
  const s = [0, -Math.cos(rad(el)), Math.sin(rad(el))];       // the sun in the south, the point north of the wall
  const cs = [wall(H)], want = H / Math.tan(rad(el));
  let lo = 0, hi = want * 2 + 1000;
  for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (SH.blocked([0, 150 + m, 0], s, cs)) lo = m; else hi = m; }
  worstEdge = Math.max(worstEdge, Math.abs(lo - want));
}
console.log('2. shade test: the edge of a wall\'s shadow differs from height / tan(elevation) by at most', worstEdge.toFixed(2), 'mm (walls of 900, 3,200 and 6,400; the sun 15 to 60 degrees up)');

// 3. what an error on site does to the edge of a shadow, 21 December 9:30 am at Agra
const p = SUN.at(loc, 2026, 12, 21, 9.5), t = Math.tan(rad(p.el));
const H = 3200, L = H / t;
console.log('3. 21 Dec 9:30: the sun', p.el.toFixed(1), 'deg up at', p.az.toFixed(0), 'deg; a building 3,200 over the roof throws', Math.round(L), 'mm');
console.log('   its height 100 wrong:', Math.round(100 / t), 'mm; a floor counted as 3,200 that is 2,900 or 3,500:', Math.round(300 / t), 'mm');
console.log('   the facing 1 degree wrong:', Math.round(L * rad(1)), 'mm sideways; 5 degrees:', Math.round(L * rad(5)), 'mm');
console.log('   the sun\'s place', mEl.toFixed(3), 'deg wrong:', Math.round(H / (Math.sin(rad(p.el)) ** 2) * rad(mEl)), 'mm; the clock 1 minute wrong:', Math.round(L * rad(0.25) * Math.cos(rad(loc.lat))), 'mm sideways');
console.log('   a distance by tape, 10 wrong: 10 mm; from a map picture, 500 wrong: 500 mm');

/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved.
   Developed by Shravan Chaudhary for ST Green Energy, Agra. Proprietary software:
   not for copying or redistribution without his written permission (see LICENSE.txt). */
/* Where the sun stands. 6.21.0 (Bharat, 26 Dec 2026: "see how much more accurate you can get the sun thing accuracy"): the
   way of NREL's Solar Position Algorithm (Reda and Andreas, 2003): the earth's course from the theory VSOP87 (its largest
   terms), the nodding of the earth's axis, the light's own time, the place on the earth, and the bending of the light by the
   air. Within 0.0005 degrees of NREL's own at every moment from 2020 to 2055 with the sun up (tools/look/sun-check.py); to 6.20.0
   it was 0.015. Azimuth in degrees clockwise from true north. */
(function (root) {
  const RP = root.RP || (root.RP = {});
  const rad = (d) => (d * Math.PI) / 180;
  const deg = (r) => (r * 180) / Math.PI;

  /* the earth's longitude and distance on its course: each term a cos(b + c t), t in thousands of years from 2000, 1e-8 radians
     and 1e-8 of the mean distance */
  const L0 = [
    [175347046, 0, 0], [3341656, 4.6692568, 6283.07585], [34894, 4.6261, 12566.1517], [3497, 2.7441, 5753.3849], [3418, 2.8289, 3.5231], [3136, 3.6277, 77713.7715],
    [2676, 4.4181, 7860.4194], [2343, 6.1352, 3930.2097], [1324, 0.7425, 11506.7698], [1273, 2.0371, 529.691], [1199, 1.1096, 1577.3435], [990, 5.233, 5884.927],
    [902, 2.045, 26.298], [857, 3.508, 398.149], [780, 1.179, 5223.694], [753, 2.533, 5507.553], [505, 4.583, 18849.228], [492, 4.205, 775.523],
    [357, 2.92, 0.067], [317, 5.849, 11790.629], [284, 1.899, 796.298], [271, 0.315, 10977.079], [243, 0.345, 5486.778], [206, 4.806, 2544.314],
    [205, 1.869, 5573.143], [202, 2.458, 6069.777], [156, 0.833, 213.299], [132, 3.411, 2942.463], [126, 1.083, 20.775], [115, 0.645, 0.98]],
    L1 = [[628331966747, 0, 0], [206059, 2.678235, 6283.07585], [4303, 2.6351, 12566.1517], [425, 1.59, 3.523], [119, 5.796, 26.298], [109, 2.966, 1577.344]],
    L2 = [[52919, 0, 0], [8720, 1.0721, 6283.0758], [309, 0.867, 12566.152]], L3 = [[289, 5.844, 6283.076]],
    R0 = [[100013989, 0, 0], [1670700, 3.0984635, 6283.07585], [13956, 3.05525, 12566.1517]], R1 = [[103019, 1.10749, 6283.07585]];
  /* the nodding of the axis: in longitude (a + b t) sin, in the tilt (c + d t) cos, 0.0001 seconds of arc; by the multiples of five
     angles: moon from sun, sun's anomaly, moon's anomaly, moon's latitude, moon's node */
  const NOD = [
    [-171996, -174.2, 92025, 8.9, 0, 0, 0, 0, 1], [-13187, -1.6, 5736, -3.1, -2, 0, 0, 2, 2], [-2274, -0.2, 977, -0.5, 0, 0, 0, 2, 2],
    [2062, 0.2, -895, 0.5, 0, 0, 0, 0, 2], [1426, -3.4, 54, -0.1, 0, 1, 0, 0, 0], [712, 0.1, -7, 0, 0, 0, 1, 0, 0],
    [-517, 1.2, 224, -0.6, -2, 1, 0, 2, 2], [-386, -0.4, 200, 0, 0, 0, 0, 2, 1], [-301, 0, 129, -0.1, 0, 0, 1, 2, 2]];
  const DT = 69.2;            // seconds the even time of the theory is ahead of the clocks (2026; it changes by a second in years)
  const AIR = (993 / 1010) * (283 / 298);   // Agra: 170 m up, 25 degrees through the year

  const sum = (T, t) => { let v = 0; for (const [a, b, c] of T) v += a * Math.cos(b + c * t); return v; };
  /* what changes slowly, at midnight (UT) of day k: [the sun's longitude as seen, the tilt of the axis, the nodding, the distance] */
  const kept = new Map();
  function slow(k) {
    let q = kept.get(k); if (q) return q;
    const c = (k - 2451545) / 36525, t = c / 10, u = t / 10;
    const L = (sum(L0, t) + (sum(L1, t) + (sum(L2, t) + sum(L3, t) * t) * t) * t) / 1e8, R = (sum(R0, t) + sum(R1, t) * t) / 1e8;
    const X = [297.85036 + c * (445267.11148 - c * 0.0019142), 357.52772 + c * (35999.05034 - c * 0.0001603), 134.96298 + c * (477198.867398 + c * 0.0086972), 93.27191 + c * (483202.017538 - c * 0.0036825), 125.04452 - c * (1934.136261 - c * 0.0020708)];
    let dp = 0, de = 0;
    for (const n of NOD) { const a = rad(n[4] * X[0] + n[5] * X[1] + n[6] * X[2] + n[7] * X[3] + n[8] * X[4]); dp += (n[0] + n[1] * c) * Math.sin(a); de += (n[2] + n[3] * c) * Math.cos(a); }
    dp /= 36e6; de /= 36e6;
    q = [deg(L) + 180 + dp - 20.4898 / (3600 * R), (84381.448 + u * (-4680.93 + u * (-1.55 + u * 1999.25))) / 3600 + de, dp, R, 280.4664567 + t * (360007.6982779 + t * 0.03032028)];
    if (kept.size > 3000) kept.clear();
    kept.set(k, q); return q;
  }
  /* utcMs: milliseconds since epoch (UTC). { az, el (as the light arrives, bent by the air: what a shadow follows), el0 (without
     the air), half (half the width of its disc: 0.262 in July to 0.271 in January), decl, eqTime (minutes) }, degrees */
  function position(utcMs, lat, lon) {
    const jd = utcMs / 86400000 + 2440587.5, je = jd + DT / 86400, k = Math.floor(je), f = je - k, A = slow(k), B = slow(k + 1), at = (i) => A[i] + (B[i] - A[i]) * f;
    const lam = rad(at(0) % 360), eps = rad(at(1)), dp = at(2), R = at(3), T = (jd - 2451545) / 36525;
    const turn = 280.46061837 + 360.98564736629 * (jd - 2451545) + 0.000387933 * T * T + dp * Math.cos(eps);
    const alpha = deg(Math.atan2(Math.sin(lam) * Math.cos(eps), Math.cos(lam))), dec = Math.asin(Math.sin(eps) * Math.sin(lam)), H = rad((turn + lon - alpha) % 360), p = rad(lat);
    const e0 = deg(Math.asin(Math.max(-1, Math.min(1, Math.sin(p) * Math.sin(dec) + Math.cos(p) * Math.cos(dec) * Math.cos(H)))));
    // seen from the ground and not from the middle of the earth; then the bending by the air, for a sun of which something is up. NREL's
    // drops it at once where the last of the disc is gone; here it fades over the next two degrees, so that a day that plays has no jump
    const el0 = e0 - (8.794 / (3600 * R)) * Math.cos(rad(e0)), e1 = Math.max(el0, -0.8333), el = el0 + ((AIR * 1.02) / (60 * Math.tan(rad(e1 + 10.3 / (e1 + 5.11))))) * Math.max(0, 1 - (e1 - el0) / 2);
    const az = (deg(Math.atan2(Math.sin(H), Math.cos(H) * Math.sin(p) - Math.tan(dec) * Math.cos(p))) + 540) % 360;
    let eq = (at(4) - 0.0057183 - alpha + dp * Math.cos(eps)) % 360; if (eq > 180) eq -= 360; if (eq < -180) eq += 360;
    return { az, el, el0, half: 0.26656 / R, decl: deg(dec), eqTime: 4 * eq };
  }

  /* Local clock time (hours, e.g. 9.5 = 9:30) on a calendar day, in a fixed UTC offset (IST = 5.5). */
  function utcMs(year, month, day, hours, tz) {
    return Date.UTC(year, month - 1, day, 0, 0, 0) + (hours - tz) * 3600000;
  }

  function at(loc, year, month, day, hours) {
    return position(utcMs(year, month, day, hours, loc.tz == null ? 5.5 : loc.tz), loc.lat, loc.lon);
  }

  /* 6.18.1 (Home, Sun today): a day at a place, in local clock hours: { rise, noon, set, up } (up: false in a polar
     night, never at our latitudes). Sunrise and sunset are the upper edge of the sun on the horizon with the usual
     refraction (the centre 0.833° below it). 6.21.0: with the sun's place of that very moment, not of the noon: within
     a second or two of NREL's own (tools/look/sun-check.py); it was up to half a minute. */
  function day(loc, year, month, dd) {
    const tz = loc.tz == null ? 5.5 : loc.tz, at0 = (h) => position(utcMs(year, month, dd, h, tz), loc.lat, loc.lon);
    // from the sun's place at the hour h: the noon and how far sunrise and sunset stand from it
    const from = (h) => { const q = at0(h), c = (Math.sin(rad(-0.8333)) - Math.sin(rad(loc.lat)) * Math.sin(rad(q.decl))) / (Math.cos(rad(loc.lat)) * Math.cos(rad(q.decl))); return { noon: 12 - (4 * loc.lon + q.eqTime) / 60 + tz, c, w: c <= -1 ? 12 : c >= 1 ? 0 : deg(Math.acos(c)) / 15 }; };
    const q = from(12), noon = from(q.noon).noon;
    if (q.c >= 1) return { rise: noon, noon, set: noon, up: false };
    if (q.c <= -1) return { rise: noon - 12, noon, set: noon + 12, up: true };
    const edge = (side) => { let h = noon + side * q.w; for (let i = 0; i < 3; i++) { const p = from(h); h = p.noon + side * p.w; } return h; };
    return { rise: edge(-1), noon, set: edge(1), up: true };
  }

  /* Clear-sky direct normal irradiance (W/m2), Meinel model with Kasten-Young air mass. */
  function dni(el) {
    if (el <= 0) return 0;
    const z = 90 - el;
    const am = 1 / (Math.cos(rad(z)) + 0.50572 * Math.pow(96.07995 - z, -1.6364));
    return 1353 * Math.pow(0.7, Math.pow(am, 0.678));
  }

  const POINTS = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
  const compass = (b) => POINTS[Math.round((((b % 360) + 360) % 360) / 22.5) % 16];

  RP.sun = { position, utcMs, at, day, dni, compass, rad, deg };
  if (typeof module !== 'undefined' && module.exports) module.exports = RP.sun;
})(typeof globalThis !== 'undefined' ? globalThis : this);

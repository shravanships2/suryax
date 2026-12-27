/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved.
   Developed by Shravan Chaudhary for ST Green Energy, Agra. Proprietary software:
   not for copying or redistribution without his written permission. */
/* 6.19.1, the greeting of Home (Bharat, 25 Dec 2026, 01:26: "more work on the opening animation and greeting text
   preimum font and should feel like better greeting"): the words, and the sky they stand in. Plain functions, no
   screen: www/js/home.js draws them, test/greet191.test.js checks them.
   The sky is the one over the city of Phone settings at this hour: its colours go by the sun's altitude, the morning's
   apart from the evening's. The words are read on it, so their colour turns with it: white on a dark sky, dark on a
   light one, never under the contrast of 4.5 to 1. */
(function (root) {
  const RP = (root.RP = root.RP || {});
  const G = (RP.greet = {});

  /* ---------- the sky ---------- */
  /* [altitude in degrees, the top, the middle (58% down), the horizon]; between two rows the colours are mixed. The
     words stand in the upper two thirds: there a dark sky stays dark until the sun is up */
  const AM = [
    [-16, '#0A1430', '#14234B', '#263A68'], [-9, '#16244F', '#2F3569', '#7D5F8C'], [-4, '#2B3D78', '#57508B', '#E29A8C'], [-0.6, '#3C5394', '#675C95', '#F6B391'],
    [-0.5, '#9FBDE8', '#E2D3DC', '#FBC79B'], [6, '#A2C5EE', '#E3DDE1', '#FCD5A8'], [14, '#A0CAF2', '#DAE6F1', '#FBE6C6'], [27, '#9ACAF5', '#CDE4F8', '#F8F0DC'], [45, '#8CC4F7', '#C2E0FA', '#E9F4FC'],
  ];
  const PM = [
    [-16, '#0A1430', '#14234B', '#263A68'], [-9, '#152149', '#33305F', '#8C5A78'], [-4, '#26346B', '#5B4A80', '#E58A68'], [-0.6, '#364A88', '#6D5688', '#F5A56C'],
    [-0.5, '#A3B9DF', '#EDD3C4', '#FAB37C'], [6, '#A6C2E8', '#EFDCCB', '#FBC38A'], [14, '#A2C9EF', '#E6E4E2', '#FBDDB2'], [27, '#9ACAF5', '#CDE4F8', '#F8F0DC'], [45, '#8CC4F7', '#C2E0FA', '#E9F4FC'],
  ];
  const rgb = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
  const hex = (a) => '#' + a.map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('').toUpperCase();
  const mix = (a, b, t) => { const x = rgb(a), y = rgb(b); return hex(x.map((v, i) => v + (y[i] - v) * t)); };
  G.MID = 0.58;
  /* { top, mid, low: the three colours; ink: the colour of the words; line: of the sun's path; dark; stars: 0 to 1 }
     el: the sun's altitude, degrees; pm: after solar noon */
  G.sky = function (el, pm) {
    const K = pm ? PM : AM, e = Math.max(K[0][0], Math.min(K[K.length - 1][0], Number.isFinite(el) ? el : 27));
    let i = 0;
    while (i < K.length - 2 && e >= K[i + 1][0]) i++;
    const t = (e - K[i][0]) / (K[i + 1][0] - K[i][0]), c = [1, 2, 3].map((k) => mix(K[i][k], K[i + 1][k], t)), dark = e < -0.55;
    return { top: c[0], mid: c[1], low: c[2], ink: dark ? '#FFFFFF' : '#10273A', line: dark ? 'rgba(255,255,255,.46)' : 'rgba(16,39,58,.32)', dark, stars: Math.max(0, Math.min(1, (-e - 6) / 8)) };
  };
  G.css = (s) => 'linear-gradient(180deg,' + s.top + ' 0,' + s.mid + ' ' + Math.round(G.MID * 100) + '%,' + s.low + ' 100%)';

  /* ---------- the rooftops under it (skyline.js) ---------- */
  /* [altitude, far, mid, near, edge (what the light touches), the panels, their lines, how much the windows are lit].
     The times of the day stand on the near one in white: it stays dark enough for them at every hour */
  const LAND_AM = [
    [-16, '#3A4C87', '#1D2C5A', '#0B1534', '#3D59A0', '#101E4A', '#486AB4', 1], [-9, '#4B4C88', '#2C2F64', '#14173C', '#5B5C98', '#12183C', '#4F5A98', 1], [-4, '#7D6B9E', '#4B4581', '#242451', '#B78AA8', '#181D48', '#8478A8', 0.9],
    [-0.6, '#B48DA6', '#7A6594', '#3F3868', '#EBA98C', '#22275A', '#D79C92', 0.62], [3, '#D3B4C2', '#A78CA8', '#544C7C', '#F3BE97', '#2A2F66', '#F0B98C', 0.36], [10, '#C3C2D4', '#8F99B4', '#465C78', '#C9C3B4', '#22356C', '#BCB4C0', 0.1],
    [22, '#AFCBE2', '#82ADC3', '#33676A', '#94C6B8', '#1C3A72', '#93B4E4', 0], [45, '#B4D3E8', '#86B6C6', '#2D6B60', '#9BD2BB', '#1B3A73', '#A4C2EE', 0],
  ];
  const LAND_PM = [
    [-16, '#3A4C87', '#1D2C5A', '#0B1534', '#3D59A0', '#101E4A', '#486AB4', 1], [-9, '#574984', '#342D62', '#16153A', '#6E5490', '#12163A', '#574F92', 1], [-4, '#8A5F86', '#4F3F73', '#241F4A', '#B9718A', '#171A40', '#8A6D9E', 0.95],
    [-0.6, '#C38B90', '#7E5E86', '#3A3160', '#F0A47C', '#1F2350', '#D9958A', 0.7], [3, '#E0B49C', '#AC8296', '#493F6C', '#F7B677', '#252A5C', '#F2AE72', 0.42], [10, '#CFC4C8', '#9C9CAC', '#475A74', '#DCC2A2', '#23346A', '#CDB6AC', 0.12],
    [22, '#B2CAE0', '#85ACC0', '#34666A', '#A3C4B2', '#1C3A72', '#98B4E0', 0], [45, '#B4D3E8', '#86B6C6', '#2D6B60', '#9BD2BB', '#1B3A73', '#A4C2EE', 0],
  ];
  G.land = function (el, pm) {
    const K = pm ? LAND_PM : LAND_AM, e = Math.max(K[0][0], Math.min(K[K.length - 1][0], Number.isFinite(el) ? el : 45));
    let i = 0;
    while (i < K.length - 2 && e >= K[i + 1][0]) i++;
    const t = (e - K[i][0]) / (K[i + 1][0] - K[i][0]), c = (k) => mix(K[i][k], K[i + 1][k], t);
    return { far: c(1), mid: c(2), near: c(3), edge: c(4), pv: c(5), pvl: c(6), lit: K[i][7] + (K[i + 1][7] - K[i][7]) * t };
  };
  /* the same as CSS variables, for the layers of skyline.js. A window by day is glass, a lamp as soon as it is lit */
  G.landVars = function (l) {
    const g = Math.min(1, l.lit / 0.3), w = rgb('#FFC861').map((v, k) => Math.round(v * g + [214, 232, 240][k] * (1 - g)));
    return { '--far': l.far, '--mid': l.mid, '--near': l.near, '--edge': l.edge, '--pv': l.pv, '--pvl': l.pvl, '--win': 'rgba(' + w.join(',') + ',' + (0.2 + 0.8 * l.lit).toFixed(2) + ')' };
  };

  /* ---------- the moon ---------- */
  /* where the moon stands and how much of it is lit, seen from loc { lat, lon } at the moment t (ms): { el: its altitude,
     degrees; lit: 0 new to 1 full; waxing }. The short series of the Astronomical Almanac: right to about half a degree,
     enough for whether it is up and for its shape */
  G.moon = function (loc, t) {
    const D = Math.PI / 180, d = t / 86400000 + 2440587.5 - 2451545, T = d / 36525, sn = (x) => Math.sin(x * D), cs = (x) => Math.cos(x * D);
    const lon = 218.32 + 481267.881 * T + 6.29 * sn(135 + 477198.87 * T) - 1.27 * sn(259.3 - 413335.36 * T) + 0.66 * sn(235.7 + 890534.22 * T) + 0.21 * sn(269.9 + 954397.74 * T) - 0.19 * sn(357.5 + 35999.05 * T) - 0.11 * sn(186.5 + 966404.03 * T);
    const lat = 5.13 * sn(93.3 + 483202.02 * T) + 0.28 * sn(228.2 + 960400.89 * T) - 0.28 * sn(318.3 + 6003.15 * T) - 0.17 * sn(217.6 - 407332.21 * T);
    const eps = 23.439 - 0.013 * T, l = cs(lat) * cs(lon), m = cs(eps) * cs(lat) * sn(lon) - sn(eps) * sn(lat), n = sn(eps) * cs(lat) * sn(lon) + cs(eps) * sn(lat);
    const ra = Math.atan2(m, l) / D, dec = Math.asin(n) / D, gmst = 280.46062 + 360.98564737 * d, H = gmst + loc.lon - ra;
    const el = Math.asin(sn(loc.lat) * sn(dec) + cs(loc.lat) * cs(dec) * cs(H)) / D;
    // the sun's longitude, for the phase: the angle between the two along the ecliptic
    const g = 357.528 + 0.9856003 * d, sun = 280.46 + 0.9856474 * d + 1.915 * sn(g) + 0.02 * sn(2 * g), k = (((lon - sun) % 360) + 360) % 360;
    return { el, lit: (1 - cs(k)) / 2, waxing: k < 180, age: (k / 360) * 29.53 };
  };
  /* the lit part of its disc, radius r round 0 0, as an SVG path: the lit edge a half circle, the other a half ellipse */
  G.moonPath = function (m, r) {
    const f = (v) => v.toFixed(2), x = r * Math.abs(1 - 2 * m.lit), big = m.lit > 0.5 ? 1 : 0, right = m.waxing ? 1 : 0;
    return 'M0 ' + f(-r) + 'A' + f(r) + ' ' + f(r) + ' 0 0 ' + right + ' 0 ' + f(r) + 'A' + f(x) + ' ' + f(r) + ' 0 0 ' + (big ? right : 1 - right) + ' 0 ' + f(-r) + 'Z';
  };
  /* the colour of a sky at a share of its height, and the contrast of two colours (WCAG): for the test */
  G.skyAt = (s, y) => (y <= G.MID ? mix(s.top, s.mid, y / G.MID) : mix(s.mid, s.low, (y - G.MID) / (1 - G.MID)));
  G.contrast = function (a, b) {
    const L = (c) => { const v = rgb(c).map((x) => { x /= 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); }); return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]; };
    const x = L(a), y = L(b);
    return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
  };

  /* ---------- the words ---------- */
  /* the days that have a greeting of their own. Diwali by year (Lakshmi Puja, as drikpanchang.com and other calendars
     give it alike); Holi is left out: for 2027 the calendars name two different days (open point 547) */
  const DAYS = { '1-1': ['Happy New Year', 'ny'], '1-26': ['Happy Republic Day', 'rd'], '8-15': ['Happy Independence Day', 'id'], '12-25': ['Merry Christmas', 'xmas'] };
  const DIWALI = { 2027: '10-29', 2028: '10-17', 2029: '11-5', 2030: '10-26' };
  /* d: a date of the phone's own clock. From four in the morning to noon, to five, and the evening to the next four */
  G.hello = function (d) {
    const k = d.getMonth() + 1 + '-' + d.getDate(), hr = d.getHours();
    if (DIWALI[d.getFullYear()] === k) return 'Happy Diwali';
    if (DAYS[k]) return DAYS[k][0];
    return hr < 4 ? 'Good evening' : hr < 12 ? 'Good morning' : hr < 17 ? 'Good afternoon' : 'Good evening';
  };
  /* the key of such a day, for what the roofs carry on it: ny, rd, id, diwali, xmas; '' on any other */
  G.special = (d) => { const k = d.getMonth() + 1 + '-' + d.getDate(); return DIWALI[d.getFullYear()] === k ? 'diwali' : DAYS[k] ? DAYS[k][1] : ''; };
  G.clock = (d) => { const hh = d.getHours(), mm = d.getMinutes(); return (hh % 12 || 12) + (mm ? ':' + String(mm).padStart(2, '0') : '') + (hh < 12 ? ' am' : ' pm'); };
  /* the line under the greeting: what this day asks for, one thing. o: { visits: the times of today's site visits
     (dates), null while they are not known; now; arka: there is a login; ready: designs ready and not shared; drafts:
     plans with measurements required }. null: not known yet */
  G.day = function (o) {
    const n = (k, one, more) => (k === 1 ? '1 ' + one : k + ' ' + more);
    if (o.arka) {
      if (!o.visits) return null;
      const v = o.visits.slice().sort((a, b) => a - b), left = v.filter((t) => t >= o.now);
      if (left.length) return (left.length < v.length ? 'Next site visit' : v.length > 1 ? 'First site visit' : 'Site visit') + ' at ' + G.clock(left[0]);
      if (v.length) return 'No more site visits today';
    }
    if (o.ready) return n(o.ready, 'design', 'designs') + ' ready to share';
    if (o.drafts) return n(o.drafts, 'draft', 'drafts') + ' with measurements required';
    return o.arka ? 'No site visits today' : '';
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
if (typeof module !== 'undefined') module.exports = globalThis.RP;

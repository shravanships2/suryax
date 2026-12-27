/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved. */
/* 6.19.1: the greeting of Home and the sky it stands in (www/js/engine/greet.js).
   node --test test/greet191.test.js */
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
require('../www/js/engine/greet.js');
const { greet: G } = globalThis.RP;
const at = (s) => new Date(s);
const file = (f) => path.join(__dirname, '..', f);

test('the words are read on every sky: 4.5 to 1 or more where they stand, at any height of the sun, morning and evening', () => {
  let least = 99;
  for (const pm of [false, true]) for (let el = -40; el <= 88; el += 0.1) {
    const s = G.sky(Math.round(el * 10) / 10, pm);
    // the words stand from 8 to 66 hundredths of the sky's height
    for (let y = 0.08; y <= 0.665; y += 0.02) { const c = G.contrast(s.ink, G.skyAt(s, y)); if (c < least) least = c; assert.ok(c >= 4.5, 'altitude ' + el.toFixed(1) + (pm ? ' pm' : ' am') + ' at ' + y.toFixed(2) + ': ' + c.toFixed(2)); }
    for (const c of [s.top, s.mid, s.low]) assert.match(c, /^#[0-9A-F]{6}$/);
  }
  assert.ok(least < 12, 'the check reads real colours: ' + least);
});

test('the sky goes with the sun: dark with stars at night, light by day, the evening warmer than the morning', () => {
  const night = G.sky(-30), noon = G.sky(39), low = [G.sky(3, false), G.sky(3, true)];
  assert.ok(night.dark && night.stars === 1 && night.ink === '#FFFFFF');
  assert.ok(!noon.dark && noon.stars === 0 && noon.ink === '#10273A');
  assert.notStrictEqual(low[0].low, low[1].low);
  assert.deepStrictEqual(G.sky(27, false), G.sky(27, true), 'high up, morning and evening are one sky');
  assert.ok(!G.sky(NaN).dark, 'a number gone wrong is a day');
  assert.match(G.css(noon), /^linear-gradient\(180deg,#[0-9A-F]{6} 0,#[0-9A-F]{6} 58%,#[0-9A-F]{6} 100%\)$/);
});

test('the times of the day are read on the ground under the roofs, white, 4.5 to 1 or more; the windows are lit in the dark alone', () => {
  let least = 99;
  for (const pm of [false, true]) for (let el = -40; el <= 88; el += 0.25) {
    const l = G.land(el, pm), c = G.contrast('#FFFFFF', l.near);
    if (c < least) least = c;
    assert.ok(c >= 4.5, 'altitude ' + el + (pm ? ' pm' : ' am') + ': ' + c.toFixed(2));
    for (const k of ['far', 'mid', 'near', 'edge', 'pv', 'pvl']) assert.match(l[k], /^#[0-9A-F]{6}$/);
  }
  assert.ok(least < 9);
  assert.ok(G.land(-20).lit === 1 && G.land(30).lit === 0 && G.land(3, true).lit > 0.3);
  assert.deepStrictEqual(Object.keys(G.landVars(G.land(10))), ['--far', '--mid', '--near', '--edge', '--pv', '--pvl', '--win']);
});

test('the moon: its phase by the known new and full moons of 2026 and 2027, its altitude by its rise and set', () => {
  const agra = { lat: 27.18, lon: 78.01 }, m = (t) => G.moon(agra, Date.parse(t));
  // new: 9 Dec 2026 00:52 UT, 7 Jan 2027 20:24 UT; full: 24 Dec 2026 01:28 UT, 22 Jan 2027 12:17 UT (the times of the published tables, to the minute; the short series here is right to a few hours)
  for (const t of ['2026-12-09T00:52:00Z', '2027-01-07T20:24:00Z']) assert.ok(m(t).lit < 0.003, t + ' ' + m(t).lit);
  for (const t of ['2026-12-24T01:28:00Z', '2027-01-22T12:17:00Z']) assert.ok(m(t).lit > 0.997, t + ' ' + m(t).lit);
  assert.ok(m('2026-12-16T12:00:00Z').waxing && !m('2026-12-28T12:00:00Z').waxing);
  // a full moon stands opposite the sun: up at midnight, down at noon
  assert.ok(m('2026-12-23T18:30:00Z').el > 60 && m('2026-12-24T06:30:00Z').el < 0);
  // its drawing: a full one is the whole disc, a new one nothing, a half one is straight on one side
  assert.match(G.moonPath({ lit: 0.5, waxing: true }, 10), /^M0 -10\.00A10\.00 10\.00 0 0 1 0 10\.00A0\.00 /);
});

test('the greeting by the clock, the small hours still the evening, and the days with one of their own', () => {
  const day = (t) => G.hello(at('2026-12-24T' + t + ':00'));
  assert.deepStrictEqual(['00:10', '03:59', '04:00', '11:59', '12:00', '16:59', '17:00', '23:50'].map(day), ['Good evening', 'Good evening', 'Good morning', 'Good morning', 'Good afternoon', 'Good afternoon', 'Good evening', 'Good evening']);
  const of = (d) => G.hello(at(d + 'T10:00:00'));
  assert.deepStrictEqual(['2026-12-25', '2027-01-01', '2027-01-26', '2027-08-15', '2027-10-29', '2028-10-17', '2029-11-05', '2030-10-26'].map(of), ['Merry Christmas', 'Happy New Year', 'Happy Republic Day', 'Happy Independence Day', 'Happy Diwali', 'Happy Diwali', 'Happy Diwali', 'Happy Diwali']);
  assert.strictEqual(of('2027-10-28'), 'Good morning');
  assert.deepStrictEqual(['2026-12-25', '2027-01-01', '2027-01-26', '2027-08-15', '2027-10-29', '2027-10-28'].map((d) => G.special(at(d + 'T10:00:00'))), ['xmas', 'ny', 'rd', 'id', 'diwali', '']);
});

test('the line of the day: the next site visit, else the designs to share, else the drafts', () => {
  const now = at('2026-12-28T10:00:00'), v = (...t) => t.map((x) => at('2026-12-28T' + x + ':00'));
  const line = (o) => G.day(Object.assign({ now, arka: true, visits: [], ready: 0, drafts: 0 }, o));
  assert.strictEqual(line({ visits: null }), null, 'not known yet: nothing is said');
  assert.strictEqual(line({ visits: v('11:30') }), 'Site visit at 11:30 am');
  assert.strictEqual(line({ visits: v('14:00', '11:30') }), 'First site visit at 11:30 am');
  assert.strictEqual(line({ visits: v('09:00', '14:00') }), 'Next site visit at 2 pm');
  assert.strictEqual(line({ visits: v('08:00', '09:30') }), 'No more site visits today');
  assert.strictEqual(line({ ready: 1, drafts: 4 }), '1 design ready to share');
  assert.strictEqual(line({ ready: 3 }), '3 designs ready to share');
  assert.strictEqual(line({ drafts: 1 }), '1 draft with measurements required');
  assert.strictEqual(line({}), 'No site visits today');
  assert.strictEqual(line({ arka: false, visits: null, ready: 2 }), '2 designs ready to share', 'without a login: the plans of this phone');
  assert.strictEqual(line({ arka: false, visits: null }), '');
});

test('6.19.1: the sun is one: the logo, the phone\'s start screen, the opening and the greeting have its numbers', () => {
  const svg = fs.readFileSync(file('www/img/stg-logo.svg'), 'utf8'), css = fs.readFileSync(file('www/css/motion.css'), 'utf8'), xml = fs.readFileSync(file('android/app/src/main/res/drawable/splash_sun.xml'), 'utf8');
  const c = [...svg.matchAll(/<circle cx="([\d.-]+)" cy="([\d.-]+)" r="([\d.]+)"/g)].map((m) => m.slice(1).map(Number)), e = /<ellipse cx="([\d.-]+)" cy="([\d.-]+)" rx="([\d.]+)" ry="([\d.]+)"/.exec(svg).slice(1).map(Number);
  const [cx, cy, halo] = c[0], r = c[1][2], near = (a, b, t) => assert.ok(Math.abs(a - b) <= (t || 0.02), a + ' for ' + b);
  // the start screen: 84 dp wide in the middle of 288
  const p = [...xml.matchAll(/pathData="M([\d.]+),([\d.]+) a([\d.]+),([\d.]+)/g)].map((m) => m.slice(1).map(Number)), k = 42 / r;
  near(p[0][2], halo * k); near(p[1][2], 42); near(p[0][0], 144 - halo * k); near(p[1][0], 102);
  near(p[2][2], e[2] * k); near(p[2][3], e[3] * k); near(p[2][0] + p[2][2], 144 + (e[0] - cx) * k); near(p[2][1], 144 + (e[1] - cy) * k);
  assert.deepEqual([...xml.matchAll(/android:color="#FF([0-9A-F]{6})" android:offset="([\d.]+)"/g)].map((m) => m[1] + '@' + Number(m[2])).join(), [...svg.slice(svg.indexOf('id="s7r2"')).matchAll(/offset="([\d.]+)" stop-color="#([0-9A-Fa-f]{6})"/g)].map((m) => m[2].toUpperCase() + '@' + Number(m[1])).join());
  // the page's: the same ball, its highlight, its glow, and 84 px in the opening (how small it gets in the name: js/open.js, --ss)
  const ball = /\.sunb\{[^}]*radial-gradient\((\d+)% \1% at (\d+)% (\d+)%,#FFE89A 0,#F9B233 (\d+)%,#E98A0C 100%\)/.exec(css).slice(1).map(Number);
  assert.deepEqual(ball, [85, 35, 30, 55]);
  const hl = /\.sunb::after\{[^}]*left:([\d.]+)%;top:([\d.]+)%;width:([\d.]+)%;height:([\d.]+)%/.exec(css).slice(1).map(Number);
  near(hl[2], (e[2] / r) * 100, 0.1); near(hl[3], (e[3] / r) * 100, 0.1); near(hl[0], 50 + ((e[0] - cx) / r) * 50 - hl[2] / 2, 0.1); near(hl[1], 50 + ((e[1] - cy) / r) * 50 - hl[3] / 2, 0.1);
  near(Number(/\.op-sun::before\{[^}]*inset:-(\d+)%/.exec(css)[1]), (halo / r - 1) * 50, 0.3);
  assert.ok(/\.op-sun\{[^}]*width:84px;height:84px/.test(css));
  assert.ok(/@keyframes op-s\{to\{transform:scale\(var\(--ss\)\)/.test(css));
});

test('6.19.1: the phone shows that sun from the tap on the icon on: every version of Android', () => {
  const res = (f) => fs.readFileSync(file('android/app/src/main/res/' + f), 'utf8');
  for (const v of ['values', 'values-v27', 'values-v31', 'values-v33']) assert.ok(/<item name="android:windowBackground">@drawable\/start<\/item>/.test(res(v + '/styles.xml')), v);
  for (const v of ['values-v31', 'values-v33']) assert.ok(/windowSplashScreenAnimatedIcon">@drawable\/splash_sun</.test(res(v + '/styles.xml')) && /windowSplashScreenBackground">@color\/ground</.test(res(v + '/styles.xml')), v);
  assert.ok(/splash_sun/.test(res('drawable/start.xml')) && /android:gravity="center"/.test(res('drawable/start.xml')));
  // the ground is the page's own
  assert.equal(/name="ground">(#[0-9A-F]{6})</.exec(res('values/colors.xml'))[1], /--bg:(#[0-9A-Fa-f]{6})/.exec(fs.readFileSync(file('www/css/base.css'), 'utf8'))[1].toUpperCase());
  // what the page asks of the phone is there
  const j = fs.readFileSync(file('android/app/src/main/java/in/stgreenenergy/roofplanner/MainActivity.java'), 'utf8');
  for (const f of ['public void painted()', 'public double centre()', 'public void bars(final String top, final String foot, final int ms)', 'public void barsAt(final String top, final String foot, final int wait, final int ms)']) assert.ok(j.includes(f), f);
});

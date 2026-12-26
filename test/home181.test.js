/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved. */
/* 6.18.1: what Home's Sun today card reads from the engine (sunrise, solar noon and sunset of a day at a place), and
   the parts of the logo the opening moves (www/js/logo.js is made from the logo's file and must follow it).
   node --test test/home181.test.js */
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
require('../www/js/engine/sun.js');
const SUN = globalThis.RP.sun;
const at = (f) => path.join(__dirname, '..', f);
const AGRA = { lat: 27.18, lon: 78.01, tz: 5.5 };
const near = (v, hh, mm, tol, what) => assert.ok(Math.abs(v - (hh + mm / 60)) <= (tol || 3) / 60, what + ': ' + Math.floor(v) + ':' + String(Math.round((v % 1) * 60)).padStart(2, '0'));

test('6.18.1: sunrise, solar noon and sunset over Agra through the year, to three minutes', () => {
  // 23 December: about 7:04, 12:17 and 5:30 pm
  const d = SUN.day(AGRA, 2026, 12, 23);
  near(d.rise, 7, 4, 3, 'sunrise, 23 Dec'); near(d.noon, 12, 17, 2, 'solar noon, 23 Dec'); near(d.set, 17, 30, 3, 'sunset, 23 Dec');
  assert.ok(d.up);
  // 21 June: the longest day, 13 h 51 min
  const j = SUN.day(AGRA, 2026, 6, 21);
  near(j.rise, 5, 24, 3, 'sunrise, 21 Jun'); near(j.set, 19, 15, 3, 'sunset, 21 Jun');
  assert.ok(Math.abs(j.set - j.rise - 13.85) < 0.06, 'day length ' + (j.set - j.rise));
  // the equinoxes: twelve hours and a few minutes (the sun's upper edge, with refraction)
  for (const m of [3, 9]) { const e = SUN.day(AGRA, 2026, m, m === 3 ? 21 : 23); assert.ok(e.set - e.rise > 12.05 && e.set - e.rise < 12.2, 'equinox day ' + (e.set - e.rise)); }
  // at sunrise and sunset the sun's centre is 0.83° under the horizon, and at solar noon it is highest
  for (const [m, dd] of [[12, 23], [6, 21], [3, 21]]) {
    const x = SUN.day(AGRA, 2026, m, dd);
    assert.ok(Math.abs(SUN.at(AGRA, 2026, m, dd, x.rise).el0 + 0.833) < 0.01, 'at sunrise ' + SUN.at(AGRA, 2026, m, dd, x.rise).el0);   // 6.21.0: el0, without the bending by the air
    assert.ok(Math.abs(SUN.at(AGRA, 2026, m, dd, x.set).el0 + 0.833) < 0.01, 'at sunset ' + SUN.at(AGRA, 2026, m, dd, x.set).el0);
    const top = SUN.at(AGRA, 2026, m, dd, x.noon).el;
    assert.ok(top >= SUN.at(AGRA, 2026, m, dd, x.noon - 0.25).el && top >= SUN.at(AGRA, 2026, m, dd, x.noon + 0.25).el);
  }
  // 21 December at solar noon: 90 - 27.18 - 23.44, the height the shade is counted for
  assert.ok(Math.abs(SUN.at(AGRA, 2026, 12, 21, SUN.day(AGRA, 2026, 12, 21).noon).el - 39.4) < 0.2);
});

test('6.18.1: a place where the sun does not rise or does not set is said so, not made up', () => {
  const north = { lat: 78, lon: 15, tz: 1 };
  assert.equal(SUN.day(north, 2026, 12, 21).up, false);
  const mid = SUN.day(north, 2026, 6, 21);
  assert.ok(mid.up && Math.abs(mid.set - mid.rise - 24) < 1e-6);
});

test('6.18.1: the parts of the logo the opening moves are those of the logo file', async () => {
  const { file, parts } = await import('../tools/logo.mjs');
  const svg = fs.readFileSync(at('www/img/stg-logo.svg'), 'utf8');
  assert.equal(fs.readFileSync(at('www/js/logo.js'), 'utf8'), file(svg), 'run node tools/logo.mjs');
  const p = parts(svg);
  assert.equal(p.ids.length, 2); assert.ok(/^<path d="M/.test(p.st) && /^<path d="M/.test(p.green) && /<circle/.test(p.sun));
  // the page loads them before the code that uses them. 6.19.1: logo.js, skyline.js and open.js draw the first frame and run by
  // themselves, right after the cover; every other script waits in the template, in its order
  const html = fs.readFileSync(at('www/index.html'), 'utf8'), tpl = html.slice(html.indexOf('<template id="later">'), html.indexOf('</template>')), rest = html.replace(tpl, '');
  const order = ['js/engine/greet.js', 'js/ui.js', 'js/mini.js', 'js/motion.js', 'js/app.js', 'js/home.js', 'js/main.js'].map((f) => tpl.indexOf('src="' + f + '"'));
  assert.ok(order.every((x, i) => x > 0 && (!i || x > order[i - 1])), order.join());
  assert.deepEqual([...rest.matchAll(/<script src="([^"]+)"/g)].map((x) => x[1]), ['js/logo.js', 'js/skyline.js', 'js/open.js']);
  assert.ok(rest.indexOf('js/open.js') > rest.indexOf('id="splash"') && [...tpl.matchAll(/src="([^"]+)"/g)].every((x) => fs.existsSync(at('www/' + x[1]))));
  assert.ok(html.indexOf('id="splash"') > 0 && html.indexOf('id="splash"') < html.indexOf('id="home"'));
});

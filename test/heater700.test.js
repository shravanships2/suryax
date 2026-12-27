'use strict';
/* 7.0.0: what the customer already has from the sun stays in the sun: his solar water heater and his existing panels. The layout puts no table over a heater and keeps its shade off it where the
   roof allows; where a table does it all the same (by hand, or on a roof with no other place) the checks say so in a line. */
const test = require('node:test'), assert = require('node:assert');
require('./sites700.js');
const RP = globalThis.RP, PL = RP.plan, SO = RP.solar, L = RP.layout, R = RP.report, G = RP.geo;
const S = () => JSON.parse(JSON.stringify(PL.SETTINGS));
const put = (p, kind, c, o) => { const b = PL.makeBlock(p, kind, c, Object.assign({ on: p.blocks[0].id }, o)); p.blocks.push(b); return b; };
const roof = (st, o) => { const p = PL.newPlan(st, Object.assign({ l: 11280, w: 14630, floors: 3, faces: 78, measured: true }, o)); p.site.open = true; return p; };
const lay = async (p, st, kw) => { p.solar.target = { kw }; await L.place(p, st, {}); const res = R.evaluate(p, st); R.shadeOf(p, st, res); return res; };

test('a solar water heater: no table over it, and none that shades it where the roof has another place', async () => {
  const st = S(), p = roof(st);
  put(p, 'heater', [1900, 1900], { l: 2000, w: 1400, h: 1500 });
  const res = await lay(p, st, 5), h = SO.heaters(res.W, st)[0];
  assert.equal(res.count, 9);
  for (const g of res.ours) { assert.deepEqual(g.fit.sunless, []); assert.ok(!G.overlap(h.w.poly, g.steelFoot)); }
  const share = res.ours.reduce((a, g) => a + SO.darkOf(h, g.panels).share, 0);
  assert.ok(share < 0.1, 'share of its hours in our shade: ' + share);
  assert.ok(!res.issues.some((i) => /heater/i.test(i.text)));
});

test('a table put over a heater by hand, and one that stands in its sun: each is said', () => {
  const st = S(), p = roof(st, { faces: 180 }), c = [5640, 7000];
  put(p, 'heater', c, { l: 2000, w: 1400, h: 1500 });
  const W = PL.world(p, st), az = L.directions(p, W.house, W)[0], t = SO.makeTable(p, p.blocks[0].id, c, az, 2, 3, '3kw');
  t.id = 't1'; p.tables = [t];
  let res = R.evaluate(p, st); R.shadeOf(p, st, res);
  const g = res.ours[0];
  if (g.fit.ok) {
    assert.equal(g.fit.sunless.length, 1);
    assert.ok(res.issues.some((i) => i.level === 'warn' && /heater is under .* needs direct sun/.test(i.text)), JSON.stringify(res.issues));
    assert.match(SO.fitText(g), /Over the solar water heater/);
  }
  // south of it, 1.2 m clear of it: over it no more, in its sun on 21 December
  const s = PL.vecOf(W, 180); t.cx = Math.round(c[0] + s[0] * 3400); t.cy = Math.round(c[1] + s[1] * 3400);
  res = R.evaluate(p, st); R.shadeOf(p, st, res);
  assert.deepEqual(res.ours[0].fit.sunless || [], []);
  assert.ok(res.dark.length === 1 && res.dark[0].share > 0.1, JSON.stringify(res.dark));
  assert.ok(res.issues.some((i) => / shades the solar water heater on 21 December, .* to .*needs direct sun/.test(i.text)), JSON.stringify(res.issues.map((i) => i.text)));
  // north of it: nothing to say
  t.cx = Math.round(c[0] - s[0] * 4200); t.cy = Math.round(c[1] - s[1] * 4200);
  res = R.evaluate(p, st); R.shadeOf(p, st, res);
  assert.equal(res.dark.length, 0);
});

test('existing panels shaded by a new table are counted and said; shaded by a building already, they are not laid to us', () => {
  const st = S(), p = roof(st, { faces: 180 }), c = [5640, 9000];
  const W = PL.world(p, st), az = L.directions(p, W.house, W)[0], s = PL.vecOf(W, 180);
  p.tables = [{ id: 'old', ours: false, on: p.blocks[0].id, cx: c[0], cy: c[1], az, rows: 1, cols: 4, portrait: true, skip: [], front: 600, back: 1000, kind: 'raised' }];
  const t = SO.makeTable(p, p.blocks[0].id, [Math.round(c[0] + s[0] * 3300), Math.round(c[1] + s[1] * 3300)], az, 2, 3, '3kw'); t.id = 't1';
  p.tables.push(t);
  let res = R.evaluate(p, st); R.shadeOf(p, st, res);
  assert.ok(res.oldDark && res.oldDark.n > 0, JSON.stringify(res.oldDark));
  assert.ok(res.issues.some((i) => / shades \d existing panels? on 21 December/.test(i.text)), JSON.stringify(res.issues.map((i) => i.text)));
  t.cx = Math.round(c[0] - s[0] * 4000); t.cy = Math.round(c[1] - s[1] * 4000);
  res = R.evaluate(p, st); R.shadeOf(p, st, res);
  assert.ok(!res.oldDark || res.oldDark.n === 0);
  assert.ok(!res.issues.some((i) => /existing panel/.test(i.text)));
});

test('a plan without a heater is laid out as before', async () => {
  const st = S(), a = roof(st), b = roof(st);
  put(a, 'ac', [2000, 2000]); put(b, 'ac', [2000, 2000]);
  const ra = await lay(a, st, 5), was = SO.heaters; SO.heaters = () => [];
  let rb; try { rb = await lay(b, st, 5); } finally { SO.heaters = was; }
  assert.deepEqual(ra.ours.map((g) => [g.t.cx, g.t.cy, g.t.az]), rb.ours.map((g) => [g.t.cx, g.t.cy, g.t.az]));
});

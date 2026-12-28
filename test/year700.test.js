/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved. */
/* 7.0.0: the main result over the whole year: the fast check against the annual analysis on random houses in all eighteen cities, and both against a count by brute force that
   leaves nothing out; the words of the main line; what the scenario and the checks say. node --test test/year700.test.js */
const test = require('node:test');
const assert = require('node:assert');
const { RP, site } = require('./sites700.js');
const { cities: C, plan: PL, report: R, shade: SH, sun: SUN } = RP, S0 = PL.SETTINGS;
const mk = (seed, id, o) => { const { p, S } = site(seed, Object.assign({ city: id, hand: true }, o)); const res = R.evaluate(p, S); return { p, S, Q: C.settings(p, S), res }; };

test('7.0.0: the fast check of the year is the annual analysis: the same days, periods, panels, on 72 houses in 18 cities', async () => {
  let n = 0, shaded = 0, only = 0, worse = 0;
  for (const [k, c] of C.list(S0).entries()) for (let i = 0; i < 4; i++) {
    const { p, S, Q, res } = mk(k * 4 + i + 1, c.id);
    if (!res.count) continue;
    const fast = SH.yearCheck(res.W, res.tables, Q), slow = await SH.yearShade(res.W, res.tables, Q, {}), dec = SH.panelsShade(res.W, res.tables, p, Q, { decOnly: true }).decPanels, name = c.id + ' ' + i;
    n++; assert.equal(fast.n, res.count, name); assert.equal(fast.days, slow.days, name); assert.equal(fast.panels, slow.panels, name); assert.deepEqual(fast.periods, slow.periods, name);
    if (fast.days) { shaded++; assert.equal(slow.dayPanels[fast.worst], fast.panels, name); assert.ok([...fast.by.values()].every((d) => d > 0 && d <= fast.days)); if (!dec) only++; if (fast.panels > dec) worse++; }
  }
  // (the houses are hard on purpose: tall buildings on the sides, tables at a random place)
  assert.ok(n >= 60, 'houses ' + n); assert.ok(shaded > 15 && shaded < n, 'shaded ' + shaded); assert.ok(only >= 2, 'shaded on other days only ' + only); assert.ok(worse >= 5, 'a day worse than 21 December ' + worse);
});
test('7.0.0: the check of the year against brute force: every ray against every solid, nothing asked first', () => {
  for (const [seed, id] of [[5, 'agra'], [9, 'chennai'], [23, 'bengaluru'], [40, 'mumbai'], [57, 'delhi'], [66, 'kolkata']]) {
    const { S, Q, res } = mk(seed, id), all = SH.casters(res.W, res.tables, {}), loc = Q.location, days = new Map();
    // every fifth day, every 10 minutes from 9 to 3
    for (let d = 0; d < 365; d += 5) for (let i = 0; i <= 36; i++) {
      const D = new Date(Date.UTC(2026, 0, 1 + d)), q = SUN.at(loc, 2026, D.getUTCMonth() + 1, D.getUTCDate(), 9 + i / 6), s = SH.vec(q.az, q.el, res.W.faces);
      for (const g of res.ours) for (const p of g.panels) {
        if (p.skip || p.n[0] * s[0] + p.n[1] * s[1] + p.n[2] * s[2] <= 0.02) continue;
        const cs = all.filter((c) => !(c.quad && c.id === g.id));
        if ((id === 'agra' ? SH.edgePoints(p) : [].concat(...SH.cellGroups(p))).some((P) => SH.blocked(P, s, cs))) {   // (every half cell of it; in Agra the fifteen points, as in build 180)
          if (!days.has(d)) days.set(d, new Set()); days.get(d).add(g.id + ':' + p.i); }
      }
    }
    const fast = SH.yearCheck(res.W, res.tables, Q), name = seed + ' ' + id;
    for (let d = 0; d < 365; d += 5) { const on = fast.periods.some((r) => (r.all ? true : r.wrap ? d >= r.a || d <= r.b : d >= r.a && d <= r.b)); if (days.has(d)) assert.ok(on, name + ' day ' + d); }
    const most = Math.max(0, ...[...days.values()].map((x) => x.size)); assert.ok(fast.panels >= most, name); assert.ok(days.size <= fast.days, name); if (!fast.days) assert.equal(days.size, 0, name);
  }
});
test('7.0.0: in slices as at once; a count that is cancelled gives nothing', async () => {
  const { Q, res } = mk(9, 'chennai'), a = SH.yearCheck(res.W, res.tables, Q); let n = 0;
  const b = await SH.yearCheckLater(res.W, res.tables, Q, { pause: () => { n++; return new Promise((ok) => setTimeout(ok, 0)); } });
  assert.deepEqual([b.days, b.panels, b.worst, b.minutes, b.periods], [a.days, a.panels, a.worst, a.minutes, a.periods]);
  const slow = mk(13, 'agra'); const orig = Date.now; let t = 0; Date.now = () => (t += 20); try { assert.equal(await SH.yearCheckLater(slow.res.W, slow.res.tables, slow.Q, { pause: async () => { n++; }, cancelled: () => true }), undefined); } finally { Date.now = orig; }
});
test('7.0.0: the main line: shadow-free all year; the most panels on one day and the days with any', () => {
  const { p, S, res } = mk(3, 'agra', { measured: true });
  assert.equal(R.mainLine(p, S, res), null);   // before the shade is counted
  R.shadeOf(p, S, res); assert.equal(R.mainLine(p, S, res).state, 'wait');
  const put = (y) => { res.year = y; return R.mainLine(p, S, res); };
  assert.equal(put({ days: 0, panels: 0, periods: [] }).text, 'Shadow-free all year, 9 am to 3 pm');
  // what it says of the shade: how many at the most and what it takes of the year; its days are for where they are read (when)
  const n = res.count, loss = R.lossOf(res), pc = loss < 0.01 ? 'below 1%' : Math.round(loss * 100) + '%', say = (y) => { const L = put(y); return [L.text, L.when]; };
  assert.deepEqual(say({ days: 80, panels: 3, periods: [{ a: 315, b: 29, wrap: true }] }), ['Up to 3 of ' + n + ' panels shaded, shading loss ' + pc, '12 Nov to 30 Jan']);
  assert.equal(put({ days: 1, panels: 1, periods: [{ a: 354, b: 354 }] }).when, '21 Dec');
  assert.equal(put({ days: 135, panels: 11, periods: [{ a: 72, b: 138 }, { a: 204, b: 271 }] }).when, '14 Mar to 19 May and 24 Jul to 29 Sep');
  assert.equal(put({ days: 61, panels: 2, periods: [{ a: 10, b: 20 }, { a: 90, b: 120 }, { a: 200, b: 220 }] }).when, 'on 61 days a year');
  assert.equal(put({ days: 365, panels: 6, periods: [{ a: 0, b: 364, all: true }] }).when, 'all year');
  // in two levels where the most stands on a part of the days only ("5 panels shaded, all year" was five in winter and one for the rest)
  const two = { days: 365, panels: 5, periods: [{ a: 0, b: 364, all: true }], parts: [{ n: 5, days: 231, periods: [{ a: 238, b: 103, wrap: true }] }, { n: 1, days: 134, periods: [{ a: 104, b: 237 }], rest: true }] };
  assert.equal(put(two).when, '27 Aug to 14 Apr; 1 of ' + n + ', the rest of the year');
  assert.equal(put(Object.assign({}, two, { days: 300, parts: [two.parts[0], { n: 1, days: 69, periods: [{ a: 104, b: 172 }] }] })).when, '27 Aug to 14 Apr; 1 of ' + n + ', 15 Apr to 22 Jun');
  assert.equal(put({ days: 365, panels: 6, periods: [{ a: 0, b: 364, all: true }] }).n, 6);
});
test('7.0.0: the year reaches the checks and the scenario; it goes with a new result', () => {
  // a mobile tower on the east: clear on 21 December, in shade in spring and autumn (the sample plan A1, in Agra)
  const p = RP.training.build('a1', S0); PL.normalise(p, S0); const res = R.evaluate(p, S0); R.shadeOf(p, S0, res);
  assert.equal(res.shade.decPanels, 0); assert.ok(!res.issues.some((i) => i.ref && i.ref.shade));
  const y = R.yearOf(p, S0, res); assert.equal(y.panels, 11); assert.equal(y.days, 135); assert.equal(R.yearOf(p, S0, res), y);
  // the levels are of the same days: together all of them, the first with more than half of the most
  assert.equal(y.parts.reduce((k, x) => k + x.days, 0), y.days); assert.equal(y.parts[0].n, 11); assert.ok(y.parts.length === 1 || y.parts[1].n <= 5);
  const L = R.mainLine(p, S0, res); assert.match(L.text, /^Up to 11 of 11 panels shaded, shading loss \d+%$/); assert.match(L.when, /^\d+ Mar to \d+ (Apr|May) and \d+ (Jul|Aug) to \d+ Sep/);
  const i = res.issues.find((x) => x.ref && x.ref.shade === 'year'); assert.ok(i && i.text.indexOf('Up to 11 of 11 panels shaded, ' + L.when) === 0, i && i.text);
  const w = R.whatIf(p, S0, res); assert.equal(w.now.year.days, 135);
  R.shadeOf(p, S0, res); assert.equal(res.year, undefined);
});

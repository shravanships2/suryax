/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved. */
/* 7.0.0: plans made by build 180 are worked out as build 180 did, to the last digit: every solid of the site, every table, panel and month, the shade of 21 December, the
   days of the year, the layout the app makes, the pending measurements, and the mark of the design a link holds (a changed mark would send a customer "Design 2" of a design
   nobody changed). The fixture is of build 180 and is never made again: tools/dev/process-old-plans.cjs. node --test test/plans180.test.js */
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs'), path = require('path');
const { FILES, results } = require('../tools/dev/process-old-plans.cjs');
for (const f of FILES) { const p = path.join(__dirname, '../www/js/engine', f + '.js'); if (fs.existsSync(p)) require(p); }
const RP = globalThis.RP, S = RP.plan.SETTINGS, was = JSON.parse(fs.readFileSync(path.join(__dirname, 'fixtures/plans-180.json'), 'utf8'));

const MOVED = ['example tight'];
test('7.0.0: the plans of build 180, worked out as then', async () => {
  assert.equal(was.plans.length, 24);
  const moved = [], ended = [];
  for (const x of was.plans) {
    const now = await results(RP, x.plan, S, x.of);
    const same = (r, k) => assert.deepEqual(JSON.parse(JSON.stringify(r[k] === undefined ? null : r[k])), x.was[k], x.name + ': ' + k);
    // 28 Dec 2026: the walls of a rectangular roof nobody measured are the two numbers that are asked, not four
    if (x.was.todo) x.was.todo = x.was.todo.map((s) => { const [what, id, n, m] = s.split(':'), b = x.plan.blocks.find((y) => y.id === id); return what === 'walls' && n === '4' && b && RP.plan.isRect(b.pts) ? [what, id, 2, m].join(':') : s; });
    for (const k of Object.keys(x.was)) {
      // 28 Dec 2026: the layout keeps the door of a headroom open (RP.solar, doors): one of these plans had a column of its second table in the floor its door sweeps. And a table with a civil block nearer
      // than 50 mm to a wall goes a little aside where that costs nothing (roomOf). As many panels and the same units; without the two rules the layout is that of build 180. Where the size came short
      // along the wall nearest the south the other walls are tried as well: never fewer panels
      if (k === 'layout' && JSON.stringify(now.layout) !== JSON.stringify(x.was.layout)) {
        const [a, b] = [x.was.layout, now.layout], more = b[1] > a[1]; moved.push(x.name + (more ? ': ' + a[1] + ' to ' + b[1] + ' panels' : ''));
        assert.ok(more || (b[1] === a[1] && Math.abs(b[2] - a[2]) < a[2] * 0.001), x.name + ': units ' + a[2] + ', ' + b[2]);
        if (!more) { const { doors, roomOf } = RP.solar; Object.assign(RP.solar, { doors: () => [], roomOf: () => null }); try { same(await results(RP, x.plan, S, x.of), k); } finally { Object.assign(RP.solar, { doors, roomOf }); } }
      } else if (k === 'year' && x.was.year && JSON.stringify(now.year) !== JSON.stringify(x.was.year)) {
        // 28 Dec 2026, the third round: a shade that lasts to the end of the check hours ends there: its last step at 3 pm adds no 10 minutes. With the minutes counted as then all of it is as then
        const { lasts } = RP.shade; ended.push(x.name); assert.ok(x.was.year[2] - now.year[2] === 0 || x.was.year[2] - now.year[2] === 10, x.name + ': minutes ' + x.was.year[2] + ', ' + now.year[2]);
        RP.shade.lasts = (n) => n * 10; try { same(await results(RP, x.plan, S, x.of), k); } finally { RP.shade.lasts = lasts; }
      } else same(now, k);
    }
  }
  assert.deepEqual(moved, MOVED); assert.ok(ended.length >= 1 && ended.length <= 14, ended.join());
});
test('7.0.0: an old plan opened and kept again: nothing of it is lost, a key nobody knows stays', () => {
  for (const x of was.plans) {
    const p = JSON.parse(JSON.stringify(x.plan)); RP.plan.normalise(p, S);
    for (const b of x.plan.blocks) {
      const now = p.blocks.find((y) => y.id === b.id);
      assert.ok(now, x.name + ': block ' + b.id); for (const k of Object.keys(b)) if (k !== 'pts') assert.deepEqual(now[k], b[k], x.name + ': ' + b.kind + ' ' + k);
    }
    assert.equal(p.blocks.length, x.plan.blocks.length); assert.equal(p.tables.length, x.plan.tables.length);
    if (x.plan.unknownKey) assert.deepEqual(p.unknownKey, x.plan.unknownKey);
  }
});

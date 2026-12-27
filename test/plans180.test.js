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

test('7.0.0: the plans of build 180, worked out as then', async () => {
  assert.equal(was.plans.length, 24);
  for (const x of was.plans) {
    const now = await results(RP, x.plan, S, x.of);
    for (const k of Object.keys(x.was)) assert.deepEqual(JSON.parse(JSON.stringify(now[k] === undefined ? null : now[k])), x.was[k], x.name + ': ' + k);
  }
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

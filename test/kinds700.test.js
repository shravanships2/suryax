'use strict';
/* 7.0.0: every object and every roof type has its picture, rendered with Blender from the app's own model (tools/kinds): a kind added without one, or a picture too heavy for a phone, fails here. */
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path');
require('./sites700.js');
const PL = globalThis.RP.plan, DIR = path.join(__dirname, '../www/img/kinds');
test('a picture for every kind of object, every preset and every roof type', () => {
  const want = Object.keys(PL.KINDS).concat(['nmumty', 'gate1', 'gate2', 'palm'], Object.keys(PL.PRESETS), PL.ROOF_KEYS.map((k) => 'roof-' + k)), have = new Set(fs.readdirSync(DIR));
  assert.deepEqual(want.filter((k) => !have.has(k + '.webp')), [], 'make them: tools/kinds/export.cjs, then tools/kinds/render.py');
  let sum = 0;
  for (const k of want) { const n = fs.statSync(path.join(DIR, k + '.webp')).size; sum += n; assert.ok(n > 400 && n < 24000, k + ': ' + n + ' bytes'); }
  assert.ok(sum < 500000, sum + ' bytes in all');
});

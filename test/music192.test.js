/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved. */
/* 6.19.2: First Light, the music of the 3D video: its parts in the file, their bars, and the shots they belong to.
   node --test test/music192.test.js */
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const at = (f) => path.join(__dirname, '..', f);
const js = fs.readFileSync(at('www/js/video.js'), 'utf8');
/* the length of an Ogg Opus file: the granule of its last page, less what its head says to skip, at 48,000 a second */
function secs(file) {
  const b = fs.readFileSync(file), head = b.indexOf('OpusHead'), last = b.lastIndexOf('OggS');
  assert.ok(head > 0 && last > 0, file + ' is Ogg Opus');
  return { secs: (Number(b.readBigInt64LE(last + 6)) - b.readUInt16LE(head + 10)) / 48000, channels: b[head + 9], size: b.length };
}
test('First Light: a part for every shot, whole bars of two seconds and their ringing out, none over the next', () => {
  const m = /const PARTS = (\{.*?\});/.exec(js), parts = Function('return ' + m[1])(), lead = Number(/parts: PARTS, lead: ([\d.]+)/.exec(js)[1]);
  const bars = { round8: 4, round6: 3, structure: 2, sun: 4, wiring: 2, card: 2 }, keys = Object.keys(parts);
  assert.deepStrictEqual(keys.slice().sort(), Object.keys(bars).sort());
  // as they were made (design/music/out.py writes this beside the music)
  const made = JSON.parse(fs.readFileSync(at('design/music/first-light.json'), 'utf8')), name = { round8: 'A4', round6: 'A3', structure: 'B', sun: 'C', wiring: 'D', card: 'E' };
  assert.strictEqual(made.lead, lead);
  let end = 0;
  for (const k of keys) {
    const [from, long] = parts[k], q = made.parts[name[k]];
    assert.ok(Math.abs(q.at - from) < 1e-3 && Math.abs(q.secs - long) < 1e-3 && q.bars === bars[k], k);
    assert.ok(from >= end && long >= lead + 2 * bars[k], k + ' has its bars whole');
    end = from + long;
  }
  for (const f of ['first-light', 'first-light-soft']) { const o = secs(at('www/audio/' + f + '.opus')); assert.ok(o.channels === 2 && Math.abs(o.secs - end) < 0.3 && o.size < 900000, f + ' ' + JSON.stringify(o)); }
});
test('the shots of the video are whole bars', () => {
  const of = (n) => new RegExp("name: '" + n + "'[^\\n]*?secs: ([^,]+?) \\* q").exec(js)[1];
  assert.strictEqual(of('round'), '(arc / 0.4 > 7 ? 8 : 6)');
  assert.deepStrictEqual(['structure', 'sun', 'wiring', 'card'].map(of), ['4', '8', '4', '4']);
});
test('the phone app hands the music out as what it is', () => {
  assert.ok(/endsWith\("\.opus"\)\) return "audio\/ogg"/.test(fs.readFileSync(at('android/app/src/main/java/in/stgreenenergy/roofplanner/MainActivity.java'), 'utf8')));
});

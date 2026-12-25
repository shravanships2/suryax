/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved. */
/* 6.20.0: the QR code of the design link (engine/qr.js), read back by a reader of its own: the format, the mask, the
   blocks and their correction bytes, the text. On 25 Dec 2026 codes of every size were also read by OpenCV and zxing.
   node --test test/qr200.test.js */
const test = require('node:test');
const assert = require('node:assert');
const QR = require('../www/js/engine/qr.js');

// ISO/IEC 18004, level M: correction bytes of a block, then the data bytes of each block, by version
const BLOCKS = [null, [10, [16]], [16, [28]], [26, [44]], [18, [32, 32]], [24, [43, 43]], [16, [27, 27, 27, 27]], [18, [31, 31, 31, 31]], [22, [38, 38, 39, 39]], [22, [36, 36, 36, 37, 37]], [26, [43, 43, 43, 43, 44]]];
const CENTRES = [null, [], [6, 18], [6, 22], [6, 26], [6, 30], [6, 34], [6, 22, 38], [6, 24, 42], [6, 26, 46], [6, 28, 50]];
const MASKS = [(i, j) => (i + j) % 2, (i) => i % 2, (i, j) => j % 3, (i, j) => (i + j) % 3, (i, j) => ((i >> 1) + Math.floor(j / 3)) % 2, (i, j) => ((i * j) % 2) + ((i * j) % 3), (i, j) => (((i * j) % 2) + ((i * j) % 3)) % 2, (i, j) => (((i + j) % 2) + ((i * j) % 3)) % 2];
const times = (a, b) => { let r = 0; for (; b; b >>= 1) { if (b & 1) r ^= a; a <<= 1; if (a & 256) a ^= 0x11d; } return r; };

function read(q) {
  const n = q.n, v = (n - 17) / 4, at = (r, c) => q.bits[r * n + c], own = (r, c) => {
    if ((r < 9 && c < 9) || (r < 9 && c >= n - 8) || (r >= n - 8 && c < 9) || r === 6 || c === 6) return true;
    if (v >= 7 && ((r < 6 && c >= n - 11 && c < n - 8) || (c < 6 && r >= n - 11 && r < n - 8))) return true;
    const eye = (a, b) => (a === 6 && b === 6) || (a === 6 && b === n - 7) || (a === n - 7 && b === 6);
    return CENTRES[v].some((a) => CENTRES[v].some((b) => !eye(a, b) && Math.abs(r - a) < 3 && Math.abs(c - b) < 3));
  };
  // the format, twice in the code: 15 bits, the first two the level (M is 00), the next three the mask
  const one = [[8, 0], [8, 1], [8, 2], [8, 3], [8, 4], [8, 5], [8, 7], [8, 8], [7, 8], [5, 8], [4, 8], [3, 8], [2, 8], [1, 8], [0, 8]], two = [];
  for (let i = 0; i < 7; i++) two.push([n - 1 - i, 8]);
  for (let i = 0; i < 8; i++) two.push([8, n - 8 + i]);
  const f = one.reduce((a, [r, c]) => (a << 1) | at(r, c), 0), f2 = two.reduce((a, [r, c]) => (a << 1) | at(r, c), 0);
  assert.strictEqual(f, f2, 'the format is the same at both places');
  const fmt = f ^ 0x5412;
  assert.strictEqual(fmt >> 13, 0, 'level M');
  const mask = MASKS[(fmt >> 10) & 7], bits = [];
  for (let c = n - 1, up = true; c > 0; c -= 2, up = !up) { if (c === 6) c--; for (let i = 0; i < n; i++) { const r = up ? n - 1 - i : i; for (const cc of [c, c - 1]) if (!own(r, cc)) bits.push(at(r, cc) ^ (mask(r, cc) === 0 ? 1 : 0)); } }
  const [ec, sizes] = BLOCKS[v], bytes = [], all = sizes.reduce((a, b) => a + b + ec, 0);
  for (let i = 0; i < all; i++) bytes.push(parseInt(bits.slice(i * 8, i * 8 + 8).join(''), 2));
  const blocks = sizes.map(() => []);
  let k = 0;
  for (let i = 0; i < Math.max(...sizes); i++) sizes.forEach((s, b) => { if (i < s) blocks[b].push(bytes[k++]); });
  for (let i = 0; i < ec; i++) sizes.forEach((s, b) => blocks[b].push(bytes[k++]));
  // every block with its correction bytes is a multiple of the generator: nothing is left at any of its zeros
  for (const b of blocks) for (let e = 0, x = 1; e < ec; e++, x = times(x, 2)) assert.strictEqual(b.reduce((a, y) => times(a, x) ^ y, 0), 0, 'the correction bytes are right');
  const data = [].concat(...blocks.map((b, i) => b.slice(0, sizes[i]))), s = data.map((x) => x.toString(2).padStart(8, '0')).join('');
  assert.strictEqual(s.slice(0, 4), '0100', 'bytes');
  const len = v < 10 ? 8 : 16, count = parseInt(s.slice(4, 4 + len), 2), out = [];
  for (let i = 0; i < count; i++) out.push(parseInt(s.slice(4 + len + i * 8, 12 + len + i * 8), 2));
  return { v, text: Buffer.from(out).toString('utf8') };
}

test('a code of every size is read back', () => {
  const seen = new Set();
  for (let k = 4; k <= 213; k += 7) {
    const t = ('https://design.stgreenenergy.in/d/' + 'K7M2P9QX4T'.repeat(20)).slice(0, k), r = read(QR.make(t));
    assert.strictEqual(r.text, t); seen.add(r.v);
  }
  assert.deepStrictEqual([...seen], [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
});
test('the link of a design is a small code, and other letters pass too', () => {
  const q = QR.make('https://suryax-design.example.workers.dev/d/STBG5A3WMQ');
  assert.strictEqual(read(q).text, 'https://suryax-design.example.workers.dev/d/STBG5A3WMQ');
  assert.ok(q.n <= 33, 'at most 33 squares a side: ' + q.n);
  assert.strictEqual(read(QR.make('\u0938\u0942\u0930\u094d\u092f 5\u00bd ft')).text, '\u0938\u0942\u0930\u094d\u092f 5\u00bd ft');
});
test('too long a text gives no code', () => { assert.strictEqual(QR.make('x'.repeat(214)), null); assert.strictEqual(QR.path('x'.repeat(214)), ''); });
test('the drawing has every dark square once', () => {
  const q = QR.make('https://design.stgreenenergy.in/d/STBG5A3WMQ'), got = new Set();
  for (const m of QR.path(q).matchAll(/M(\d+) (\d+)h(\d+)v1h-(\d+)z/g)) { assert.strictEqual(m[3], m[4]); for (let i = 0; i < +m[3]; i++) got.add(+m[2] * q.n + +m[1] + i); }
  assert.strictEqual(got.size, q.bits.reduce((a, b) => a + b, 0));
  assert.ok([...got].every((i) => q.bits[i] === 1));
});

/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved.
   Developed by Shravan Chaudhary for ST Green Energy, Agra. Proprietary software:
   not for copying or redistribution without his written permission. */
/* 6.20.0: a QR code of a web address, for page 1 of the design PDF and for the customer's phone at the visit. No network
   and no library: the code of ISO/IEC 18004 for what is needed here, bytes at level M (15% of it may be dirty or torn),
   versions 1 to 10 (213 letters). RP.qr.make(text): { n, bits } (n by n, 1 dark, row by row) or null when it is too
   long; RP.qr.path(text): the dark modules as one SVG path in a box of n by n. */
(function (root) {
  const RP = root.RP || (root.RP = {});
  // the field of 256 with 0x11d, for the correction bytes
  const EXP = new Uint8Array(512), LOG = new Uint8Array(256);
  for (let i = 0, x = 1; i < 255; i++) { EXP[i] = EXP[i + 255] = x; LOG[x] = i; x = (x << 1) ^ (x & 128 ? 0x11d : 0); }
  const mul = (a, b) => (a && b ? EXP[LOG[a] + LOG[b]] : 0);
  function correction(data, n) {
    let g = [1];
    for (let i = 0; i < n; i++) { const h = new Array(g.length + 1).fill(0); g.forEach((c, j) => { h[j] ^= c; h[j + 1] ^= mul(c, EXP[i]); }); g = h; }
    const r = data.concat(new Array(n).fill(0));
    for (let i = 0; i < data.length; i++) { const c = r[i]; if (c) for (let j = 0; j < g.length; j++) r[i + j] ^= mul(g[j], c); }
    return r.slice(data.length);
  }
  // level M by version: correction bytes of a block, then [blocks, data bytes of each], twice where the blocks differ
  const M = [null, [10, [1, 16]], [16, [1, 28]], [26, [1, 44]], [18, [2, 32]], [24, [2, 43]], [16, [4, 27]], [18, [4, 31]], [22, [2, 38], [2, 39]], [22, [3, 36], [2, 37]], [26, [4, 43], [1, 44]]];
  const ALIGN = [null, [], [6, 18], [6, 22], [6, 26], [6, 30], [6, 34], [6, 22, 38], [6, 24, 42], [6, 26, 46], [6, 28, 50]];
  const room = (v) => M[v].slice(1).reduce((a, [k, d]) => a + k * d, 0);
  const utf8 = (t) => { const s = unescape(encodeURIComponent(t)); return Array.from(s, (c) => c.charCodeAt(0)); };

  /* the bytes of the code: the text, its padding, the correction, all blocks woven into one another */
  function codewords(bytes, v) {
    const bits = [], put = (x, n) => { for (let i = n - 1; i >= 0; i--) bits.push((x >> i) & 1); }, all = room(v);
    put(4, 4); put(bytes.length, v < 10 ? 8 : 16);
    for (const b of bytes) put(b, 8);
    put(0, Math.min(4, all * 8 - bits.length));
    while (bits.length % 8) bits.push(0);
    const data = [];
    for (let i = 0; i < bits.length; i += 8) data.push(parseInt(bits.slice(i, i + 8).join(''), 2));
    for (let i = 0; data.length < all; i++) data.push(i % 2 ? 0x11 : 0xec);
    const blocks = [], ec = M[v][0];
    let at = 0;
    for (const [k, d] of M[v].slice(1)) for (let i = 0; i < k; i++) { const b = data.slice(at, at + d); at += d; blocks.push({ b, e: correction(b, ec) }); }
    const out = [], most = Math.max(...blocks.map((x) => x.b.length));
    for (let i = 0; i < most; i++) for (const x of blocks) if (i < x.b.length) out.push(x.b[i]);
    for (let i = 0; i < ec; i++) for (const x of blocks) out.push(x.e[i]);
    return out;
  }
  // the remainder of a number of bits divided by a generator, for the format and the version
  function bch(x, g) { const len = (q) => 32 - Math.clz32(q); let r = x; while (len(r) >= len(g)) r ^= g << (len(r) - len(g)); return r; }
  const MASK = [(r, c) => (r + c) % 2 === 0, (r) => r % 2 === 0, (r, c) => c % 3 === 0, (r, c) => (r + c) % 3 === 0, (r, c) => (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0,
    (r, c) => ((r * c) % 2) + ((r * c) % 3) === 0, (r, c) => (((r * c) % 2) + ((r * c) % 3)) % 2 === 0, (r, c) => (((r + c) % 2) + ((r * c) % 3)) % 2 === 0];

  function make(text) {
    const bytes = utf8(String(text));
    let v = 1;
    while (v <= 10 && bytes.length + (v < 10 ? 2 : 3) > room(v)) v++;
    if (v > 10) return null;
    const n = 17 + 4 * v, bits = new Uint8Array(n * n), used = new Uint8Array(n * n);
    const set = (r, c, on) => { if (r < 0 || c < 0 || r >= n || c >= n) return; bits[r * n + c] = on ? 1 : 0; used[r * n + c] = 1; };
    // the three eyes with their white edge, the lines between them, the small eyes, the one dark module
    for (const [r0, c0] of [[0, 0], [0, n - 7], [n - 7, 0]]) for (let r = -1; r < 8; r++) for (let c = -1; c < 8; c++) { const q = Math.max(Math.abs(r - 3), Math.abs(c - 3)); set(r0 + r, c0 + c, q !== 2 && q < 4); }
    for (let i = 8; i < n - 8; i++) { set(6, i, i % 2 === 0); set(i, 6, i % 2 === 0); }
    const al = ALIGN[v];
    for (const r0 of al) for (const c0 of al) { if (used[r0 * n + c0] && (r0 !== 6 && c0 !== 6 ? true : (r0 === 6 && (c0 === 6 || c0 === al[al.length - 1])) || (c0 === 6 && r0 === al[al.length - 1]))) continue; for (let r = -2; r < 3; r++) for (let c = -2; c < 3; c++) set(r0 + r, c0 + c, Math.max(Math.abs(r), Math.abs(c)) !== 1); }
    set(n - 8, 8, 1);
    // the places of the format and of the version are kept free
    const F1 = [], F2 = [];
    for (let i = 0; i < 15; i++) {
      F1.push(i < 6 ? [8, i] : i < 8 ? [8, i + 1] : i === 8 ? [7, 8] : [14 - i, 8]);
      F2.push(i < 7 ? [n - 1 - i, 8] : [8, n - 15 + i]);
    }
    for (const [r, c] of F1.concat(F2)) used[r * n + c] = 1;
    if (v >= 7) { const x = (v << 12) | bch(v << 12, 0x1f25); for (let i = 0; i < 18; i++) { const on = (x >> i) & 1, a = Math.floor(i / 3), b = n - 11 + (i % 3); set(a, b, on); set(b, a, on); } }
    // the bytes, two columns at a time from the right, up and down
    const cw = codewords(bytes, v);
    let k = 0, up = true;
    for (let c = n - 1; c > 0; c -= 2) {
      if (c === 6) c--;
      for (let i = 0; i < n; i++) { const r = up ? n - 1 - i : i; for (const cc of [c, c - 1]) if (!used[r * n + cc]) { bits[r * n + cc] = k < cw.length * 8 ? (cw[k >> 3] >> (7 - (k & 7))) & 1 : 0; k++; } }
      up = !up;
    }
    // the mask that leaves the calmest picture
    let best = null;
    for (let m = 0; m < 8; m++) {
      const b = bits.slice();
      for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (!used[r * n + c] && MASK[m](r, c)) b[r * n + c] ^= 1;
      const f = ((m << 10) | bch(m << 10, 0x537)) ^ 0x5412;   // level M is 00
      for (let i = 0; i < 15; i++) { const on = (f >> (14 - i)) & 1; b[F1[i][0] * n + F1[i][1]] = on; b[F2[i][0] * n + F2[i][1]] = on; }
      b[(n - 8) * n + 8] = 1;
      const p = penalty(b, n);
      if (!best || p < best.p) best = { p, b, m };
    }
    return { n, v, mask: best.m, bits: best.b };
  }
  function penalty(b, n) {
    let p = 0, dark = 0;
    const EYE = '10111010000', EYE2 = '00001011101';
    for (let i = 0; i < n; i++) {
      for (const at of [(j) => b[i * n + j], (j) => b[j * n + i]]) {
        let run = 1, s = String(at(0));
        for (let j = 1; j <= n; j++) { if (j < n && at(j) === at(j - 1)) run++; else { if (run >= 5) p += run - 2; run = 1; } if (j < n) s += at(j); }
        for (let j = s.indexOf(EYE); j >= 0; j = s.indexOf(EYE, j + 1)) p += 40;
        for (let j = s.indexOf(EYE2); j >= 0; j = s.indexOf(EYE2, j + 1)) p += 40;
      }
      for (let j = 0; j < n; j++) { const x = b[i * n + j]; dark += x; if (i + 1 < n && j + 1 < n && x === b[i * n + j + 1] && x === b[(i + 1) * n + j] && x === b[(i + 1) * n + j + 1]) p += 3; }
    }
    return p + Math.floor(Math.abs((dark * 20) / (n * n) - 10)) * 10;
  }
  /* the dark modules as one path: a run of them in a row is one rectangle */
  function path(text) {
    const q = typeof text === 'string' ? make(text) : text;
    if (!q) return '';
    let d = '';
    for (let r = 0; r < q.n; r++) for (let c = 0; c < q.n; c++) { if (!q.bits[r * q.n + c]) continue; let e = c; while (e < q.n && q.bits[r * q.n + e]) e++; d += 'M' + c + ' ' + r + 'h' + (e - c) + 'v1h-' + (e - c) + 'z'; c = e; }
    return d;
  }
  RP.qr = { make, path };
  if (typeof module !== 'undefined' && module.exports) module.exports = RP.qr;
})(typeof globalThis !== 'undefined' ? globalThis : this);

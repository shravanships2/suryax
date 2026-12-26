/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved.
   Developed by Shravan Chaudhary for ST Green Energy, Agra. Proprietary software:
   not for copying or redistribution without his written permission. */
/* 6.21.0, the look (docs/look/brief.md, the second brief): what is round our house. The ground from its walls to the horizon,
   the road where the plan has one, the paint and the roofs of the buildings that are not ours, and a little that is only for
   the eye: low plants, a parked car, a scooter, a far line of trees. It takes the place of look/ground.js (the slab on deep
   green), with the same functions.
   Sizes and places of the plan are never changed. What is only for the eye has userData.decor, cannot be picked, is at most
   1.5 m high and stands on the ground: no roof can be in its shade. The engine and the shade know nothing of this file. */
(function (root) {
  const RP = root.RP || (root.RP = {}), T = root.THREE;
  RP.look = RP.look || {};
  const AR = (RP.look.around = {});
  AR.SHARP = 2;                 // how often a point of the ground that lies flat to the eye reads its pictures
  /* the numbers: paints linear 0 to 1, lengths in mm unless a line says metres */
  const N = (AR.N = {
    sand: [0.560, 0.478, 0.345], earth: [0.408, 0.343, 0.244], straw: [0.425, 0.378, 0.250], olive: [0.236, 0.250, 0.145], lawn: [0.098, 0.148, 0.056], pale: [0.500, 0.462, 0.392],
    pave: [0.385, 0.366, 0.322], tar: [0.186, 0.190, 0.192], line: [0.55, 0.545, 0.51], concrete: [0.365, 0.357, 0.322], paper: [1.22, 1.20, 1.15],
    // the buildings that are not ours: wall and edges; n: how often. Aged lime wash, pale ochre, faded terracotta pink, light sage, cream,
    // raw cement. calm: how much of their colour they keep beside a house of ours in white, cream or grey
    paints: [
      { name: 'lime', n: 3, like: ['white', 'grey'], wall: [0.450, 0.440, 0.402], trim: [0.50, 0.487, 0.445] },
      { name: 'ochre', n: 2, like: ['yellow'], wall: [0.425, 0.362, 0.268], trim: [0.475, 0.447, 0.385] },
      { name: 'pink', n: 1, like: ['peach'], wall: [0.405, 0.328, 0.286], trim: [0.47, 0.44, 0.40] },
      { name: 'sage', n: 2, like: ['grey'], wall: [0.352, 0.366, 0.318], trim: [0.455, 0.455, 0.415] },
      { name: 'cream', n: 2, like: ['cream', 'yellow'], wall: [0.452, 0.405, 0.315], trim: [0.49, 0.46, 0.395] },
      { name: 'cement', n: 2, like: ['grey'], wall: [0.318, 0.313, 0.295], trim: [0.355, 0.35, 0.33] },
    ],
    calm: { white: 0.8, cream: 0.85, grey: 0.6 },
    land: [0.435, 0.395, 0.310],                                  // the mean of the ground as far as one sees: what lights a wall in the shade (light.js, LT.land)
    screed: [0.405, 0.386, 0.345], clay: [0.315, 0.232, 0.182], dust: [0.40, 0.350, 0.278], brick: [0.27, 0.155, 0.11],
    apron: 900, garden: 2500, near: 9000, plan: 17000,            // the paving round our house, the lawn past it, the ground with the light of bake.js, the drawn plan of the ground
    kerb: 150, high: 150, path: 600,                              // a kerb stone: its width and height; the slabs over the drain behind it
    slab: [1300, 2000], wide: [15000, 45000], apart: 25000,       // the lit ground that throws light back up (as the slab of ground.js); a building farther off than this has none
    end: 1000, haze: 340, belt: [420, 640],                       // metres: where the ground ends, how far one sees, the far trees
    cast: 2600,                                                    // plants farther than this from the houses throw no shadow
    car: 1, scooter: 1, scrub: 0,                                  // scrub: how many wild shrubs far out (from above they were black dots)
  });
  const v3 = (a) => 'vec3( ' + a.map((v) => v.toFixed(4)).join(', ') + ' )', part = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x), ease = (x) => { x = part(x); return x * x * (3 - 2 * x); };
  AR.stats = {};   // for the bench: milliseconds and counts
  let S = null, box = null, last = '', onPaper = false, high = 40, made = null;

  /* ---------- the tone curve of light.js, to know what a light shows on the screen ---------- */
  const by = (m, v) => [0, 1, 2].map((r) => m[r] * v[0] + m[r + 3] * v[1] + m[r + 6] * v[2]);
  // a light as the screen's numbers, 0 to 1
  const shown = (c) => by([19.74512, -1.15604, -1.23424, -3.18387, 16.85053, -2.10015, -1.20229, -0.37902, 18.67712],
    by([2.08359, 0.19407, 0.15134, 0.52171, 2.28941, 0.306, 0.16112, 0.31152, 2.32232], c).map((v) => { const u = part((Math.log2(Math.max(v, 1e-6)) + 10.5) / 14.1); return (((((5.88861 * u - 19.42893) * u + 24.48513) * u - 14.83641) * u + 4.57518) * u - 0.64747) * u + 0.02804; })).map(part);
  // the light that shows as these numbers
  const light = (c) => { let a = [0.5, 0.5, 0.5]; for (let k = 0; k < 300; k++) { const o = shown(a); a = a.map((v, i) => Math.min(40, Math.max(0.001, v * Math.pow((c[i] + 0.004) / (o[i] + 0.004), 0.6)))); } return a; };

  /* ---------- drawn once: the pictures ----------
     All of them repeat, hold plain numbers (no colours), and are read at sizes that never fall on one another */
  /* soft noise: [cells across, cells up, weight] each; the slopes of the net are by chance, so nothing lies along its lines */
  function field(n, list, seed, K) {
    const out = new Float32Array(n * n), I = new Int32Array(n), J = new Int32Array(n), F = new Float32Array(n), S0 = new Float32Array(n);
    for (const [cx, cy, amp] of list) {
      const r = K.seeded(seed * 7919 + cx * 131 + cy), gx = new Float32Array(cx * cy), gy = new Float32Array(cx * cy);
      for (let i = 0; i < 5; i++) r();
      for (let i = 0; i < gx.length; i++) { const a = r() * 6.2832; gx[i] = Math.cos(a) * amp; gy[i] = Math.sin(a) * amp; }
      for (let x = 0; x < n; x++) { const u = (x / n) * cx, i = Math.floor(u), s = u - i; I[x] = i % cx; J[x] = (i + 1) % cx; S0[x] = s; F[x] = s * s * (3 - 2 * s); }
      for (let y = 0; y < n; y++) {
        const v = (y / n) * cy, j = Math.floor(v), t = v - j, k = t * t * (3 - 2 * t), a = (j % cy) * cx, b = ((j + 1) % cy) * cx, o = y * n;
        for (let x = 0; x < n; x++) {
          const s = S0[x], i0 = I[x], i1 = J[x], f = F[x];
          const p0 = gx[a + i0] * s + gy[a + i0] * t, p1 = gx[a + i1] * (s - 1) + gy[a + i1] * t, q0 = gx[b + i0] * s + gy[b + i0] * (t - 1), q1 = gx[b + i1] * (s - 1) + gy[b + i1] * (t - 1);
          const p = p0 + (p1 - p0) * f; out[o + x] += p + (q0 + (q1 - q0) * f - p) * k;
        }
      }
    }
    return out;
  }
  /* the same worked out at half the size and drawn out: for shapes some points wide, in a quarter of the time */
  function wideField(n, list, seed, K) {
    const h = n >> 1, a = field(h, list, seed, K), out = new Float32Array(n * n), I = new Int32Array(n), J = new Int32Array(n);
    for (let x = 0; x < n; x++) { const i = (x + 1) >> 1; I[x] = ((x & 1 ? i - 1 : i) + h) % h; J[x] = ((x & 1 ? i : i - 1) + h) % h; }      // the nearer point (three quarters) and the other
    for (let y = 0; y < n; y++) { const p = I[y] * h, q = J[y] * h, o = y * n; for (let x = 0; x < n; x++) out[o + x] = 0.5625 * a[p + I[x]] + 0.1875 * (a[p + J[x]] + a[q + I[x]]) + 0.0625 * a[q + J[x]]; }
    return out;
  }
  /* every value from 0 to 1 as often as any other: then a share of the ground is a number */
  function even(a) {
    let lo = Infinity, hi = -Infinity; for (let i = 0; i < a.length; i++) { if (a[i] < lo) lo = a[i]; if (a[i] > hi) hi = a[i]; }
    const m = 2048, h = new Float32Array(m + 1), k = (m - 1) / (hi - lo || 1);
    for (let i = 0; i < a.length; i++) h[Math.floor((a[i] - lo) * k) + 1]++;
    for (let i = 1; i <= m; i++) h[i] += h[i - 1];
    for (let i = 0; i < a.length; i++) { const u = (a[i] - lo) * k, j = Math.floor(u); a[i] = (h[j] + (h[Math.min(m, j + 1)] - h[j]) * (u - j)) / a.length; }
    return a;
  }
  function picture(n, K, ch, o) {
    const d = new Uint8Array(n * n * 4);
    ch.forEach((a, c) => { for (let i = 0; i < n * n; i++) d[i * 4 + c] = a ? Math.max(0, Math.min(255, Math.round(a[i] * 255))) : 255; });
    const t = new T.DataTexture(d, n, n, T.RGBAFormat, T.UnsignedByteType);
    t.magFilter = T.LinearFilter; t.anisotropy = 1;
    if (o && o.once) { t.minFilter = T.LinearFilter; t.generateMipmaps = false; } else { t.wrapS = t.wrapT = T.RepeatWrapping; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = Math.min(AR.SHARP, K.aniso()); }
    t.needsUpdate = true;
    return t;
  }
  const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  /* the land. r: clouds, for what changes over metres; g: clods and small stones; b: how early a spot is grown over (tufts); a: the
     light and dark of the blades */
  function land(K) {
    const n = 512, r = K.seeded(5081), cv = canvas(n, n), g = cv.getContext('2d', { willReadFrequently: true });
    const clouds = even(wideField(n, [[3, 3, 1], [7, 7, 0.62], [15, 15, 0.42], [31, 31, 0.27], [67, 67, 0.16]], 3, K)), thick = even(wideField(n, [[5, 5, 1], [11, 11, 0.8], [23, 23, 0.6]], 11, K));
    g.fillStyle = 'rgb(0,118,0)'; g.fillRect(0, 0, n, n); g.lineCap = 'round';
    for (let i = 0; i < 2600; i++) {
      const x = r() * n, y = r() * n; if (thick[(y | 0) * n + (x | 0)] < r() * 0.9) continue;
      const L = 4 + 9 * r() * r(), m = 6 + Math.floor(r() * 7), turn = r() * 6.28;
      for (const ox of x < 14 ? [0, n] : x > n - 14 ? [0, -n] : [0]) for (const oy of y < 14 ? [0, n] : y > n - 14 ? [0, -n] : [0]) for (let k = 0; k < m; k++) {
        const a = turn + (k / m) * 6.28 + Math.sin(k * 7.1 + i) * 0.5, l = L * (0.55 + 0.45 * Math.abs(Math.sin(k * 3.7 + i * 1.3))), q = 0.5 + 0.5 * Math.sin(k * 5.3 + i * 2.1);
        g.strokeStyle = 'rgb(' + Math.round(165 + 90 * q) + ',' + Math.round(70 + 180 * q) + ',0)'; g.lineWidth = 1.1 + 0.5 * q;
        g.beginPath(); g.moveTo(x + ox + Math.cos(a) * 1.2, y + oy + Math.sin(a) * 1.2); g.lineTo(x + ox + Math.cos(a) * l, y + oy + Math.sin(a) * l); g.stroke();
      }
    }
    const px = g.getImageData(0, 0, n, n).data, grain = wideField(n, [[29, 29, 0.6], [61, 61, 0.75], [111, 111, 0.6]], 17, K), tuft = new Float32Array(n * n), blade = new Float32Array(n * n);
    // stones: pale on top, the ground round them a little darker
    for (let i = 0; i < 1900; i++) {
      const x = r() * n, y = r() * n, R = 0.9 + 2.6 * Math.pow(r(), 3), w = 0.35 + 0.5 * r();
      for (let v = -5; v <= 5; v++) for (let u = -5; u <= 5; u++) { const d = Math.hypot(u, v * 1.25) / R; if (d < 1.7) grain[(((y | 0) + v + n) % n) * n + (((x | 0) + u + n) % n)] += d < 1 ? w * (1 - d * d * 0.7) : -0.3 * w * (1.7 - d); }
    }
    for (let i = 0; i < n * n; i++) { grain[i] += 0.26 * (r() - 0.5); tuft[i] = px[i * 4] / 255 + 0.55 * thick[i] + 0.25 * grain[i]; blade[i] = px[i * 4 + 1] / 255; grain[i] = 0.5 + 0.58 * grain[i]; }
    return picture(n, K, [clouds, grain, even(tuft), blade]);
  }
  /* 2.4 m to a picture. r: stone slabs of 600, their tone and their joints; g: clay tiles of 240; b: free; a: the stones in tar and concrete */
  function tiles(K) {
    const n = 512, r = K.seeded(911), soft = wideField(n, [[4, 4, 0.7], [9, 9, 0.6], [21, 21, 0.5], [57, 57, 0.4]], 23, K), speck = wideField(n, [[61, 61, 0.5], [119, 119, 0.8]], 29, K);
    const A = new Float32Array(n * n), B = new Float32Array(n * n), D = new Float32Array(n * n), big = Array.from({ length: 16 }, () => r() - 0.5), small = Array.from({ length: 100 }, () => r() - 0.5);
    const gap = (i, p, w) => { const d = Math.abs((((i + 0.5) / p + 0.5) % 1) - 0.5) * p; return part(w - d + 0.5); };
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const i = y * n + x, j1 = Math.max(gap(x, 128, 1.1), gap(y, 128, 1.1)), j2 = Math.max(gap(x, 51.2, 1.0), gap(y, 51.2, 1.0));
      A[i] = 0.72 + 0.17 * big[(y >> 7) * 4 + (x >> 7)] + 0.10 * soft[i] + 0.03 * (r() - 0.5) - 0.34 * j1;
      B[i] = 0.66 + 0.34 * small[Math.min(9, Math.floor(y / 51.2)) * 10 + Math.min(9, Math.floor(x / 51.2))] + 0.14 * soft[i] + 0.16 * j2;
      D[i] = 0.5 + 0.34 * speck[i] + 0.46 * (r() - 0.5);
    }
    return picture(n, K, [A, B, null, D]);
  }
  /* plaster. r: the marks of the trowel; g: where rain runs down (long upright lines); b: faded and damp patches; a: free */
  function plaster(K) {
    const n = 256, a = field(n, [[7, 7, 0.5], [17, 17, 0.6], [41, 41, 0.5], [97, 97, 0.5]], 31, K);
    for (let i = 0; i < a.length; i++) a[i] = 0.5 + 0.40 * a[i];
    return picture(n, K, [a, even(field(n, [[13, 1, 0.8], [31, 2, 1], [71, 3, 0.8], [128, 5, 0.5]], 37, K)), even(field(n, [[2, 2, 1], [5, 5, 0.7], [11, 11, 0.45], [23, 23, 0.25]], 41, K)), null]);
  }

  /* ---------- the ground ----------
     One paint for all of it, worked out for each point of the screen from six reads. A drawn plan of the site (mask) says
     how far it is to the edge of the paving (r) and of the garden (g), in metres round the middle value, how worn the ground
     is (b) and how dark it is under a plant or a car (a). A road is a strip without an end: its middle and half its width.
     uWay: 1 on paper; 1 while our house is moved; 1 while the light of bake.js is that of another place */
  const U = { aLand: { value: null }, aMask: { value: null }, aTile: { value: null }, uMask: { value: new Float32Array(4) }, uNear: { value: new Float32Array(4) }, uSite: { value: new Float32Array(4) }, uAxis: { value: new Float32Array(4) }, uTrack: { value: new Float32Array(4) }, uRoad: { value: new Float32Array(16) }, uHaze: { value: new Float32Array(3) }, uWay: { value: new Float32Array(3) }, uLeaf: { value: new Float32Array(3) } };
  const SIDE = ((N.kerb + N.path) / 1000).toFixed(2);
  const GROUND = () => `vec2 slope = vec2( 0.0 ); {
    vec2 p = vAt.xz;
    vec4 big = texture2D( aLand, p * 0.0103 ), mid = texture2D( aLand, mat2( 0.829, 0.559, - 0.559, 0.829 ) * p * 0.0527 + 0.37 );
    vec4 d1 = texture2D( aLand, p * 0.189 ), d2 = texture2D( aLand, mat2( 0.309, 0.951, - 0.951, 0.309 ) * p * 0.0823 + 0.71 );
    vec4 mk = texture2D( aMask, ( p - uMask.xy ) * uMask.zw );
    vec2 hp = vec2( dot( p, uAxis.xy ), dot( p, vec2( - uAxis.y, uAxis.x ) ) ) - uAxis.zw;
    vec4 tl = texture2D( aTile, hp / 2.4 );
    // how far inside a road, metres
    vec4 rq = vec4( uRoad[ 0 ].w - abs( dot( p, uRoad[ 0 ].xy ) - uRoad[ 0 ].z ), uRoad[ 1 ].w - abs( dot( p, uRoad[ 1 ].xy ) - uRoad[ 1 ].z ), uRoad[ 2 ].w - abs( dot( p, uRoad[ 2 ].xy ) - uRoad[ 2 ].z ), uRoad[ 3 ].w - abs( dot( p, uRoad[ 3 ].xy ) - uRoad[ 3 ].z ) );
    float rd = max( max( rq.x, rq.y ), max( rq.z, rq.w ) ), outside = length( max( max( uNear.xy - p, p - uNear.zw ), 0.0 ) );
    // a cart track: two ruts with grass between them
    float al = dot( p, vec2( - uTrack.y, uTrack.x ) ), ac = dot( p, uTrack.xy ) - uTrack.z, at = ac - 1.7 * sin( al * 0.041 + 0.6 ) - 0.8 * sin( al * 0.107 );
    float worn = max( mk.b, uTrack.w * max( smoothstep( 0.46, 0.10, abs( abs( at ) - 0.72 ) ), 0.5 * smoothstep( 2.0, 0.9, abs( at ) + 1.2 * ( mid.g - 0.5 ) ) ) );
    // farther off the land lies in plots, each a little other than the next, with taller grass along their edges
    vec2 fq = vec2( al, ac ) / vec2( 43.0, 29.0 ); fq.x += 0.39 * floor( fq.y ); vec2 fr = fract( fq ), id = floor( fq );
    float lot = fract( sin( dot( id, vec2( 12.99, 78.23 ) ) ) * 437.55 ) - 0.5, off = smoothstep( 6.0, 24.0, outside );
    float hem = smoothstep( 1.3, 0.1, min( min( fr.x, 1.0 - fr.x ) * 43.0, min( fr.y, 1.0 - fr.y ) * 29.0 ) + 1.6 * ( mid.r - 0.5 ) );
    float grown = 0.47 + 0.74 * ( big.r - 0.5 ) + 0.50 * ( mid.r - 0.5 ) + 0.30 * ( big.g - 0.5 ) + off * ( 0.44 * lot + 0.36 * hem ) - 0.90 * worn;
    float cov = 0.62 * d1.b + 0.38 * d2.b, k = smoothstep( 0.90 - grown, 1.10 - grown, cov ), rim = smoothstep( 0.68 - grown, 0.93 - grown, cov ) * ( 1.0 - k );
    vec3 earth = mix( ${v3(N.earth)}, ${v3(N.sand)}, clamp( 0.55 + 0.60 * ( mid.r - 0.5 ) + 0.7 * ( big.g - 0.5 ) + 0.30 * worn + 0.35 * off * lot, 0.0, 1.0 ) ) * ( 0.84 + 0.32 * mix( d1.g, d2.g, 0.55 ) );
    vec3 grass = mix( ${v3(N.straw)}, ${v3(N.olive)}, clamp( 0.50 + 1.1 * ( big.r - 0.5 ) + 0.6 * ( mid.g - 0.5 ) + 0.5 * off * lot, 0.0, 1.0 ) ) * ( 0.76 + 0.48 * mix( d1.a, d2.a, 0.45 ) );
    vec3 col = mix( earth * ( 1.0 - 0.10 * rim ), grass, 0.62 * k );
    // the plot and its road are what is shown: past them the land is one pale earth, as dust lies over a field in winter
    float still = smoothstep( 9.0, 52.0, outside ); col = mix( col, ${v3(N.pale)} * ( 0.97 + 0.06 * big.r ), 0.93 * still ); float tall = ( 0.14 * mid.r + 0.016 * d2.g + 0.003 * d1.g + 0.009 * k * ( 0.6 + 0.7 * d2.a ) ) * ( 1.0 - still );
    // the garden: short, watered, its edge ragged
    float dl = ( mk.g - 0.5 ) * 4.0 - 8.0 * uWay.y;
    col = mix( col, ${v3(N.lawn)} * ( 0.76 + 0.34 * d1.a ) * ( 0.76 + 0.38 * d1.g ) * ( 0.84 + 0.32 * mid.r ), smoothstep( - 0.10, 0.10, dl + 0.24 * ( d1.b - 0.5 ) + 0.22 * ( mid.g - 0.5 ) ) ); tall = mix( tall, 0.006 * d1.a + 0.007 * d2.b, smoothstep( - 0.05, 0.2, dl ) );   // mown: hardly any relief
    // the paving round our house, earth blown over its edge
    float dp = ( mk.r - 0.5 ) * 4.0 - 8.0 * uWay.y, wp = max( fwidth( dp ), 0.004 ) * 0.7;
    vec3 pav = ${v3(N.pave)} * ( 0.30 + 0.97 * tl.r ) * ( 0.90 + 0.20 * mid.r );
    pav = mix( pav, earth, 0.6 * smoothstep( 0.30, 0.0, dp ) * smoothstep( 0.40, 0.75, mid.g ) );
    col = mix( col * ( 1.0 - 0.25 * smoothstep( - 0.16, 0.0, dp ) ), pav, smoothstep( - wp, wp, dp ) ); tall = mix( tall, 0.0, smoothstep( - 0.05, 0.10, dp ) );
    // the road: slabs over the drain at its side, tar with its stones, mended places, a white line nearly gone, dust along the kerb
    float wr = max( fwidth( rd ), 0.004 ) * 0.7;
    col = mix( col, ${v3(N.concrete)} * ( 0.62 + 0.76 * tl.a ) * ( 0.92 + 0.16 * mid.r ), smoothstep( - ${SIDE} - wr, - ${SIDE} + wr, rd ) );
    vec2 rn = rq.x >= rd ? uRoad[ 0 ].xy : rq.y >= rd ? uRoad[ 1 ].xy : rq.z >= rd ? uRoad[ 2 ].xy : uRoad[ 3 ].xy;
    float ra = dot( p, vec2( - rn.y, rn.x ) ) / 8.5, cell = floor( ra ), h1 = fract( sin( cell * 91.7 + rn.x * 3.1 ) * 437.5 ), h2 = fract( h1 * 57.3 );
    vec2 mq = abs( vec2( ( fract( ra ) - 0.28 - 0.44 * fract( h1 * 91.3 ) ) * 8.5, rd - 0.9 - 1.5 * h2 ) ) - vec2( 0.40 + 1.0 * h2, 0.30 + 0.35 * h1 );
    float mend = step( 0.56, h1 ) * smoothstep( 0.03 + wr, - 0.03 - wr, max( mq.x, mq.y ) + 0.05 * ( d1.g - 0.5 ) );
    vec3 tar = ${v3(N.tar)} * ( 0.46 + 1.08 * tl.a ) * ( 0.80 + 0.10 * mid.r + 0.12 * big.g + 0.18 * mix( d1.g, d2.g, 0.5 ) ) * ( 1.0 - 0.17 * mend );
    float ln = smoothstep( 0.32 - wr, 0.32 + wr, rd ) * smoothstep( 0.42 + wr, 0.42 - wr, rd );
    tar = mix( tar, ${v3(N.line)}, 0.66 * ln * smoothstep( 0.30, 0.58, 0.5 * mid.g + 0.5 * d1.g ) );
    tar = mix( tar, earth, 0.66 * smoothstep( 0.30, 0.0, rd + 0.30 * ( mid.r - 0.5 ) + 0.16 * ( d2.g - 0.5 ) ) + 0.05 * big.r + 0.12 * smoothstep( 0.55, 1.0, mid.r ) );
    float far = smoothstep( 45.0, 150.0, outside ); col = mix( col, mix( tar, ${v3(N.pale)}, 0.85 * far ), smoothstep( - wr, wr, rd ) ); tall = mix( tall, 0.0, smoothstep( - 0.80, - 0.65, rd ) );
    // which way the ground leans here, from how its height changes between this point of the screen and the next
    vec2 qx = dFdx( p ), qy = dFdy( p ); float hx = dFdx( tall ), hy = dFdy( tall ), dt = qx.x * qy.y - qx.y * qy.x;
    if ( abs( dt ) > 1e-9 ) slope = clamp( vec2( hx * qy.y - hy * qx.y, hy * qx.x - hx * qy.x ) / dt, - 0.34, 0.34 ) * smoothstep( 1.6, 0.05, length( qy ) ) * uSite.w * ( 1.0 - uWay.x );
    col *= mix( 1.0, 0.36 + 0.64 * mk.a, 1.0 - uWay.y );
    diffuseColor.rgb = mix( col, ${v3(N.paper)} * ( 1.0 - 0.30 * smoothstep( - wr, wr, rd ) - 0.10 * smoothstep( - ${SIDE} - wr, - ${SIDE} + wr, rd ) - 0.07 * smoothstep( - wp, wp, dp ) ), uWay.x );
  }`;
  /* what is farther than the site goes over into the light of the horizon. On paper it does so close round the site */
  const HAZE = `{
    float seeAt = max( 0.0, length( vViewPosition ) - 0.6 * distance( cameraPosition, vec3( uSite.x, 0.0, uSite.y ) ) );
    vec3 air = uWay.x > 0.5 ? uHaze : max( skyHaze( vAt - cameraPosition ), vec3( 1e-4 ) );
    float gone = uWay.x > 0.5 ? smoothstep( 1.0, 20.0, length( max( max( uNear.xy - vAt.xz, vAt.xz - uNear.zw ), 0.0 ) ) ) : skyFar( seeAt );
    gl_FragColor.rgb = exp2( mix( log2( max( gl_FragColor.rgb, vec3( 1e-4 ) ) ), log2( air ), gone ) );
  }`;
  /* skyHaze(way): the light just over the horizon that way; skyFar(m): how much of it a point m metres off has. look/sky.js has
     both, with numbers that follow the hour; without it one even light (uHaze) all round */
  const sky = () => { const k = RP.look.sky; return k && k.GLSL && k.GLSL.haze && k.horizonUniforms ? k : null; };
  const air = (s) => { const k = sky(); if (k) Object.assign(s.uniforms, k.horizonUniforms); return k ? k.GLSL.haze + '\n' : `vec3 skyHaze( const in vec3 way ) { return uHaze; } float skyFar( const in float m ) { float x = m / ${N.haze.toFixed(1)}; return 1.0 - exp( - x * x ); }\n`; };
  const share = (s, list) => { for (const k of list) s.uniforms[k] = U[k]; };
  // earth has no shine: the part of the light that a smooth thing throws back is left out
  const MATT = (s) => {
    const ch = T.ShaderChunk.lights_physical_pars_fragment, cut = 'reflectedLight.directSpecular += irradiance * BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );';
    if (ch.indexOf(cut) > 0) s.fragmentShader = s.fragmentShader.replace('#include <lights_physical_pars_fragment>', () => ch.replace(cut, ''));
  };
  function groundMat(K) {
    return K.mat('ar:ground', () => {
      const m = K.std('#FFFFFF', { roughness: 1 });
      m.onBeforeCompile = (s) => {
        share(s, ['aLand', 'aMask', 'aTile', 'uMask', 'uNear', 'uSite', 'uAxis', 'uTrack', 'uRoad', 'uHaze', 'uWay']);
        s.vertexShader = 'varying vec3 vAt;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n\tvAt = position;');
        MATT(s);
        s.fragmentShader = 'varying vec3 vAt; uniform sampler2D aLand; uniform sampler2D aMask; uniform sampler2D aTile; uniform vec4 uMask; uniform vec4 uNear; uniform vec4 uSite; uniform vec4 uAxis; uniform vec4 uTrack; uniform vec4 uRoad[ 4 ]; uniform vec3 uHaze; uniform vec3 uWay;\n' + air(s) + s.fragmentShader
          .replace('#include <map_fragment>', () => GROUND())
          .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n\tnormal = normalize( normal - mat3( viewMatrix ) * vec3( slope.x, 0.0, slope.y ) );')
          // near the house the light of bake.js; past that the open sky, and one runs into the other
          .replace('#include <lights_fragment_maps>', `#include <lights_fragment_maps>
            #if defined( USE_LIGHTMAP ) && NUM_HEMI_LIGHTS > 0
              vec2 inner = min( vAt.xz - uNear.xy, uNear.zw - vAt.xz );
              irradiance = mix( hemisphereLights[ 0 ].skyColor, irradiance, smoothstep( 0.0, 4.0, min( inner.x, inner.y ) ) * ( 1.0 - uWay.z ) );
            #endif`)
          .replace('#include <opaque_fragment>', '#include <opaque_fragment>\n' + HAZE);
      };
      m.customProgramCacheKey = () => 'around-ground' + (sky() ? '-sky' : '');
      return m;
    });
  }

  /* ---------- walls, roofs, concrete ----------
     One program for all that is built and not ours. uv in metres: along a wall and up from the ground, or along and across a
     roof by the lines of its house. aWall: the top of the parapet, the roof, the foot, the height of a floor (metres).
     kind: 0 plaster, 1 a roof of cement, 2 a roof of clay tiles, 3 concrete, 4 a plastered wall on a base of brick, 5 the edges */
  const BUILT = () => `{
    vec4 ga = texture2D( aGrain, vAr * 0.317 ), gb = texture2D( aGrain, kind > 0.5 && kind < 2.5 ? vAr * 0.119 + 0.5 : vec2( vAr.x * 0.171 + 0.29, vAr.y * 0.053 + 0.11 ) );
    vec3 c = diffuseColor.rgb; float y = vAr.y, fy = fwidth( y ) + 0.002, low = y - vWall.z, onEarth = 1.0 - step( 0.05, vWall.z );
    if ( kind < 0.5 || ( kind > 3.5 && kind < 4.5 ) ) {
      float u = y > vWall.y ? vWall.x - y : mod( vWall.y - y, vWall.w ), much = y > vWall.y ? 1.0 : vWall.y - y < vWall.w ? 0.75 : 0.35;
      c *= ( 0.945 + 0.11 * ga.r ) * ( 0.97 + 0.06 * ga.b );
      // rain runs down from the coping and from every ledge, and leaves dark lines that end sooner or later
      float run = much * smoothstep( 0.52, 1.0, gb.g ) * smoothstep( 0.0, 0.08, u ) * exp( - u * ( 1.1 + 2.6 * gb.b ) );
      c = mix( c, c * vec3( 0.52, 0.52, 0.51 ), 0.52 * run );
      if ( kind > 3.5 ) {
        vec2 b = vAr / vec2( 0.24, 0.085 ); b.x += 0.5 * mod( floor( b.y ), 2.0 ); vec2 f = abs( fract( b ) - 0.5 ), w = fwidth( b ) + 0.02;
        float joint = max( smoothstep( 0.47 - w.x, 0.47 + w.x, f.x ), smoothstep( 0.42 - w.y, 0.42 + w.y, f.y ) ), one = fract( sin( dot( floor( b ), vec2( 12.99, 78.2 ) ) ) * 437.5 );
        c = mix( c, mix( ${v3(N.brick)} * ( 0.75 + 0.5 * one ), ${v3(N.concrete)} * 0.8, 0.75 * joint ), 1.0 - smoothstep( 0.52 - fy, 0.52 + fy, low ) );
      } else c *= 1.0 - 0.17 * onEarth * ( 1.0 - smoothstep( 0.45 - fy, 0.45 + fy, low ) );
      // earth splashed up its foot
      c = mix( c, ${v3(N.earth)}, 0.34 * onEarth * smoothstep( 0.30 + 0.6 * gb.b, 0.0, low ) );
    } else if ( kind < 1.5 ) {
      c *= ( 0.955 + 0.09 * gb.b ) * ( 0.965 + 0.07 * ga.r );
      c *= 1.0 - 0.06 * smoothstep( 0.60, 0.67, gb.b ) * ( 1.0 - smoothstep( 0.67, 0.80, gb.b ) );        // the rim of a puddle that dried
      vec2 j = abs( fract( vAr / 2.4 + 0.5 ) - 0.5 ) * 2.4, w = fwidth( vAr ) + 0.004;
      c *= 1.0 - 0.17 * max( smoothstep( 0.008 + w.x, 0.0, j.x ) * min( 1.0, 0.016 / w.x ), smoothstep( 0.008 + w.y, 0.0, j.y ) * min( 1.0, 0.016 / w.y ) );
      c = mix( c, ${v3(N.dust)}, 0.10 * smoothstep( 0.45, 0.95, ga.b ) );
    } else if ( kind < 2.5 ) {
      vec4 t = texture2D( aTile, vAr / 2.4 );
      c *= 0.40 + 0.91 * t.g;
      c = mix( c, ${v3(N.dust)}, 0.24 + 0.18 * smoothstep( 0.20, 1.0, gb.b ) ) * ( 0.94 + 0.12 * ga.r );
    } else if ( kind < 3.5 ) {
      c *= ( 0.84 + 0.32 * ga.r ) * ( 0.88 + 0.24 * ga.b );
      if ( vWall.w < 0.0 ) {
        // kerb stones of 900 and slabs of 600, a joint between any two; grime where the kerb meets the tar
        float l = y < 0.151 ? 0.9 : 0.6, w = fwidth( vAr.x ) + 0.004, j = abs( fract( vAr.x / l ) - 0.5 ) * l;
        c *= 1.0 - 0.42 * smoothstep( 0.5 * l - 0.007 - w, 0.5 * l, j ) * min( 1.0, 0.02 / w ) - 0.35 * smoothstep( 0.012 + fy, 0.0, abs( y - 0.151 ) ) * min( 1.0, 0.02 / fy );
        c *= 0.93 + 0.14 * fract( sin( floor( vAr.x / l + 0.5 ) * 12.9 + floor( y * 6.6 ) ) * 437.5 );
        c = mix( c, ${v3(N.earth)}, 0.45 * smoothstep( 0.35, 0.9, gb.b ) * smoothstep( 0.25, 0.78, y ) );
      } else c = mix( c, c * 0.62, 0.6 * smoothstep( 0.55, 1.0, gb.g ) );
    } else c *= ( 0.94 + 0.12 * ga.r ) * ( 1.0 - 0.14 * smoothstep( 0.45, 1.0, gb.g ) );
    diffuseColor.rgb = c;
  }`;
  function built(key, kind, colour, K) {
    return K.mat('ar:' + key, () => {
      const m = K.std('#FFFFFF', { roughness: 0.92 }), u = { value: kind };
      m.color.setRGB(colour[0], colour[1], colour[2]);
      m.onBeforeCompile = (s) => {
        s.uniforms.kind = u; s.uniforms.aGrain = made.grain; s.uniforms.aTile = U.aTile;
        s.vertexShader = 'attribute vec4 aWall; varying vec2 vAr; varying vec4 vWall;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n\tvAr = uv; vWall = aWall;');
        MATT(s);
        s.fragmentShader = 'varying vec2 vAr; varying vec4 vWall; uniform float kind; uniform sampler2D aGrain; uniform sampler2D aTile;\n' + s.fragmentShader.replace('#include <map_fragment>', () => BUILT());
      };
      m.customProgramCacheKey = () => 'around-built';
      return m;
    });
  }
  /* metres along a wall and up, or along and across a roof, in place of the uv a part came with. d: the way the first wall of
     its house runs; w: [parapet, roof, foot, floor] */
  function lay(g, d, w) {
    const P = g.attributes.position, Q = g.attributes.normal, n = P.count, uv = new Float32Array(n * 2), a = new Float32Array(n * 4);
    for (let i = 0; i < n; i++) {
      const x = P.getX(i), y = P.getY(i), z = P.getZ(i), nx = Q.getX(i), nz = Q.getZ(i), l = Math.hypot(nx, nz);
      if (Math.abs(Q.getY(i)) > 0.7 || l < 1e-4) { uv[i * 2] = x * d[0] - z * d[1]; uv[i * 2 + 1] = -x * d[1] - z * d[0]; } else { uv[i * 2] = (x * nz - z * nx) / l; uv[i * 2 + 1] = y; }
      a.set(w, i * 4);
    }
    g.setAttribute('uv', new T.BufferAttribute(uv, 2)); g.setAttribute('aWall', new T.BufferAttribute(a, 4));
  }

  /* ---------- the buildings that are not ours ---------- */
  const lum = (c) => 0.3 * c[0] + 0.55 * c[1] + 0.15 * c[2], rootOf = (w, W) => { let x = w; for (let i = 0; i < 9 && x.parent && W && W.by.get(x.parent); i++) x = W.by.get(x.parent); return x; };
  const paints = new WeakMap();
  /* which paint a building has: by its id; not the one our house has, and two next to one another not the same while there are
     others. Never lighter than our walls are */
  function paintOf(w, W, K) {
    const house = W && W.house, key = (house && house.b.wall) || 'cream', free = N.paints.filter((p) => !p.like.includes(key)), pots = free.flatMap((p, i) => Array(p.n).fill(i)), pick = (id) => pots[K.hash(id + 'paint') % pots.length];
    let got = W && paints.get(W);
    if (W && !got) {
      paints.set(W, (got = new Map())); const taken = new Set();
      for (const x of W.list) { if (x.own || x.parent || !x.k || !(x.k.room || x.kind === 'wall')) continue; let i = pick(x.id); for (let k = 0; k < free.length && taken.has(i); k++) i = (i + 1) % free.length; taken.add(i); if (taken.size >= free.length) taken.clear(); got.set(x.id, i); }
    }
    const r = rootOf(w, W), i = got && got.has(r.id) ? got.get(r.id) : pick(r.id), p = free[i], C = RP.look.palette && RP.look.palette.C, ours = (C && (C[key === 'cream' ? 'wall' : 'wall-' + key] || C.wall)) || [0.6, 0.58, 0.535], k = Math.min(1, (0.88 * lum(ours)) / lum(p.wall)), q = N.calm[key] || 1, tone = (c) => c.map((v) => (lum(c) + (v - lum(c)) * q) * k);
    return { name: p.name + ':' + key, wall: tone(p.wall), trim: tone(p.trim), roof: 1 };   // one pale cement: clay tiles were louder than our own roof
  }
  /* a block that is not ours, as it was drawn: its own materials stay (a tank is black, a door is wood, a mast is steel);
     walls, roofs, edges and concrete get theirs here */
  AR.finish = function (w, grp, W, m, K) {
    if (w.shape === 'tree' || !pictures(K)) return;
    const r = rootOf(w, W), p = paintOf(w, W, K), poly = r.poly && r.poly.length > 1 ? r.poly : null, e = poly ? K.G.edge(poly, 0).d : [1, 0], alone = w.kind === 'wall';
    const floors = Math.max(1, (w.b && w.b.floors) || Math.round((w.h || 3000) / 3200)), up = w.par ? w.par.h || 0 : 0, at = [((w.z1 || 0) + up) / 1000, (w.z1 || 0) / 1000, (w.z0 || 0) / 1000, Math.max(0.5, (w.h || 3000) / floors / 1000)];
    const swap = (mt) => {
      const k = (mt && mt.userData && mt.userData.key) || '';
      if (/^nWall/.test(k)) return alone ? built('fence:' + p.name, 4, p.wall, K) : built('wall:' + p.name, 0, p.wall, K);
      if (k === 'nSlab') return alone ? built('trim:' + p.name, 5, p.trim, K) : p.roof === 1 ? built('roof:screed', 1, N.screed, K) : built('roof:clay', 2, N.clay, K);
      if (k === 'nCoping' || k === 'nBand') return w.kind === 'ohtank' || w.kind === 'tank' || w.kind === 'stand' ? built('concrete', 3, N.concrete, K) : built('trim:' + p.name, 5, p.trim, K);
      if (k === 'pole') return built('concrete', 3, N.concrete, K);
      if (k === 'white' && w.kind === 'hoarding') return built('board', 5, [0.47, 0.465, 0.445], K);
      return mt;
    };
    grp.traverse((x) => {
      if (!x.isMesh || !x.material || x.userData.look || !x.geometry || !x.geometry.attributes.normal) return;
      const was = x.material, now = Array.isArray(was) ? was.map(swap) : swap(was);
      if (Array.isArray(was) ? was.every((q, i) => q === now[i]) : was === now) return;
      x.material = now; lay(x.geometry, e, at);
    });
  };

  /* ---------- plants ---------- */
  /* leaves and grass in one picture: two sprays of leaves at the left, a tuft of grass at the right */
  function greens(K) {
    const c = canvas(256, 256), g = c.getContext('2d'), r = K.seeded(6007);
    for (const [y0, cols] of [[0, ['#3f5230', '#4a5f38', '#567041', '#63804b']], [128, ['#3a4d2d', '#455a34', '#516a3d', '#6b8050']]]) for (let i = 0; i < 64; i++) {
      const x = 14 + r() * 100, y = y0 + 14 + r() * 100; if (Math.hypot(x - 64, y - y0 - 64) > 52) continue;
      g.save(); g.translate(x, y); g.rotate(r() * 6.28); g.fillStyle = cols[Math.floor(r() * 4)]; g.beginPath(); g.ellipse(0, 0, 7 + r() * 6, 3 + r() * 2.4, 0, 0, 6.29); g.fill(); g.restore();
    }
    for (const [y0, cols] of [[0, ['#8f8b6c', '#9d9779', '#aba486', '#7f7f60']], [128, ['#7a7f5c', '#8a8c69', '#989676', '#6c7351']]]) for (let i = 0; i < 46; i++) {
      const x = 203 + (r() - 0.5) * 40, tip = Math.max(153, Math.min(253, x + (x - 203) * (0.6 + r()) + (r() - 0.5) * 20)), h = 44 + r() * 70;
      g.strokeStyle = cols[Math.floor(r() * 4)]; g.lineWidth = 2.2 + r() * 1.6; g.beginPath(); g.moveTo(x, y0 + 127); g.quadraticCurveTo(x, y0 + 127 - h * 0.6, tip, y0 + 127 - h); g.stroke();
    }
    g.fillStyle = '#2f3d24'; g.fillRect(128, 0, 16, 60);           // a plain dark spot, for the heart of a shrub
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 2;
    return t;
  }
  const cards = () => { const p = [], n = [], u = [], c = []; return { quad(q, no, uv, tone) { for (const k of [0, 1, 2, 0, 2, 3]) { p.push(...q[k]); n.push(...no); u.push(...uv[k]); c.push(tone[k], tone[k], tone[k]); } }, one(q, no, uv, t) { p.push(...q); n.push(...no); u.push(...uv); c.push(t, t, t); }, geo() { const g = new T.BufferGeometry(); for (const [k, a, s] of [['position', p, 3], ['normal', n, 3], ['uv', u, 2], ['color', c, 3]]) g.setAttribute(k, new T.Float32BufferAttribute(a, s)); return g; } }; };
  /* a shrub one high and one across: sprays of leaves on a dome, each lit as the outside of the dome is, dark at its foot */
  function shrubGeo(K) {
    const B = cards(), r = K.seeded(733), n = 40;
    for (let i = 0; i < n; i++) {
      const q = (i + 0.5) / n, h = 0.08 + 0.84 * Math.pow(q, 0.82), a = i * 2.39996 + r() * 0.6, d = 0.40 * Math.sqrt(Math.max(0, 1 - Math.pow((h - 0.38) / 0.64, 2))) * (0.62 + 0.38 * r()), s = 0.17 + 0.07 * r(), c = [Math.cos(a) * d, h, Math.sin(a) * d];
      let no = [c[0] * 2, (h - 0.35) * 1.5 + 0.35, c[2] * 2]; const l = Math.hypot(...no) || 1; no = no.map((v) => v / l);
      // a card leans with the dome and is turned a little by chance
      const f = new T.Vector3(...no).add(new T.Vector3(r() - 0.5, r() - 0.5, r() - 0.5).multiplyScalar(1.5)).normalize(), x = new T.Vector3(r() - 0.5, r() - 0.5, r() - 0.5).cross(f).normalize(), y = f.clone().cross(x), at = (u, v) => [0, 1, 2].map((k) => c[k] + (x.getComponent(k) * u + y.getComponent(k) * v) * s);
      const v0 = i % 2 ? 0 : 0.5, tone = (p) => 0.36 + 0.64 * ease((p[1] - 0.02) / 0.74), Q = [at(-1, -1), at(1, -1), at(1, 1), at(-1, 1)].map((p) => [p[0], Math.max(0.015, p[1]), p[2]]);
      B.quad(Q, no, [[0, v0], [0.5, v0], [0.5, v0 + 0.5], [0, v0 + 0.5]], Q.map(tone));
    }
    const h = new T.IcosahedronGeometry(1, 0), p = h.attributes.position;
    for (let i = 0; i < p.count; i++) { const v = [p.getX(i), p.getY(i), p.getZ(i)]; B.one([v[0] * 0.27, 0.37 + v[1] * 0.32, v[2] * 0.27], v, [0.531, 0.89], 0.40 + 0.12 * v[1]); }
    return B.geo();
  }
  /* a tuft of grass one high and one across: three cards that cross, lit as the ground is */
  function tuftGeo() {
    const B = cards();
    for (let i = 0; i < 3; i++) { const a = (i / 3) * Math.PI + 0.3, x = Math.cos(a) * 0.5, z = Math.sin(a) * 0.5, v0 = i % 2 ? 0 : 0.5, n = [-z * 0.5, 0.94, x * 0.5]; B.quad([[-x, 0, -z], [x, 0, z], [x, 1, z], [-x, 1, -z]], n, [[0.585, v0], [1, v0], [1, v0 + 0.5], [0.585, v0 + 0.5]], [0.66, 0.66, 1, 1]); }
    return B.geo();
  }
  function plants(K) {
    const tex = greens(K), m = K.mat('ar:plant', () => {
      const x = K.std('#FFFFFF', { map: tex, alphaTest: 0.42, alphaToCoverage: !!RP.look.bake, side: T.DoubleSide, roughness: 0.95, vertexColors: true });
      x.onBeforeCompile = (s) => { MATT(s); s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\n\tnormal = normalize( vNormal );'); };
      x.customProgramCacheKey = () => 'around-plant';
      return x;
    }), depth = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, map: tex, alphaTest: 0.42, side: T.DoubleSide });
    const many = (g, n, cast) => { const x = new T.InstancedMesh(g, m, n); x.instanceColor = new T.InstancedBufferAttribute(new Float32Array(n * 3), 3); x.count = 0; x.castShadow = !!cast; x.receiveShadow = true; x.frustumCulled = false; if (cast) x.customDepthMaterial = depth; return x; };
    const sh = shrubGeo(K);
    return { shrubs: many(sh, 110, true), wild: many(sh, 130, false), tufts: many(tuftGeo(), 520, false) };
  }
  /* list: [x, y (mm), how wide, how high (metres), turn, tint] */
  function stand(mesh, list) {
    const M = new T.Matrix4(), q = new T.Quaternion(), up = new T.Vector3(0, 1, 0), at = new T.Vector3(), sc = new T.Vector3(), n = Math.min(list.length, mesh.instanceMatrix.count);
    for (let i = 0; i < n; i++) { const [x, y, w, h, a, c] = list[i]; M.compose(at.set(x / 1000, 0, -y / 1000), q.setFromAxisAngle(up, a), sc.set(w, h, w)); mesh.setMatrixAt(i, M); mesh.instanceColor.setXYZ(i, c[0], c[1], c[2]); }
    mesh.count = n; mesh.instanceMatrix.needsUpdate = true; mesh.instanceColor.needsUpdate = true; mesh.boundingBox = null; mesh.boundingSphere = null;
  }

  /* ---------- a car and a scooter ----------
     No maker's shape. The car is a skin over cross sections from its nose (x = 0) to its tail, metres: the line of its top, of
     its waist, its half width, its sill with the two wheel arches. Colour and roughness (the fourth number) at every corner */
  /* a smooth line through points that never swings past them */
  function curve(p) {
    const n = p.length, d = [], m = []; for (let i = 0; i + 1 < n; i++) d.push((p[i + 1][1] - p[i][1]) / (p[i + 1][0] - p[i][0]));
    for (let i = 0; i < n; i++) m.push(i === 0 ? d[0] : i === n - 1 ? d[n - 2] : d[i - 1] * d[i] <= 0 ? 0 : (2 * d[i - 1] * d[i]) / (d[i - 1] + d[i]));
    return (x) => { let i = 0; while (i < n - 2 && x > p[i + 1][0]) i++; const h = p[i + 1][0] - p[i][0], t = part((x - p[i][0]) / h), a = t * t * (3 - 2 * t), b = t * (1 - t); return p[i][1] * (1 - a) + p[i + 1][1] * a + h * b * ((1 - t) * m[i] - t * m[i + 1]); };
  }
  const body = () => {
    const pos = [], nor = [], col = [];
    const tri = (a, b, c, na, nb, nc, k) => { for (const [p, n] of [[a, na], [b, nb], [c, nc]]) { pos.push(p[0], p[1], p[2]); nor.push(n[0], n[1], n[2]); col.push(k[0], k[1], k[2], k[3]); } };
    return {
      pos, nor, col, tri,
      // a net of points, rows by columns, with soft corners. colour(i, j): of a cell; from(point): a point inside, to know which side is out
      net(P, colour, from) {
        const R = P.length, C = P[0].length, A = P.map((r) => r.map(() => [0, 0, 0])), cells = [];
        for (let i = 0; i + 1 < R; i++) for (let j = 0; j + 1 < C; j++) for (const [p, q, s] of [[[i, j], [i + 1, j], [i + 1, j + 1]], [[i, j], [i + 1, j + 1], [i, j + 1]]]) {
          const a = P[p[0]][p[1]], b = P[q[0]][q[1]], c = P[s[0]][s[1]], u = [0, 1, 2].map((k) => b[k] - a[k]), v = [0, 1, 2].map((k) => c[k] - a[k]); let n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
          if (Math.hypot(...n) < 1e-9) continue;
          const o = from(a), side = n[0] * (a[0] + b[0] + c[0] - 3 * o[0]) + n[1] * (a[1] + b[1] + c[1] - 3 * o[1]) + n[2] * (a[2] + b[2] + c[2] - 3 * o[2]), t = side < 0 ? [p, s, q] : [p, q, s]; if (side < 0) n = n.map((x) => -x);
          for (const [y, x] of t) for (let k = 0; k < 3; k++) A[y][x][k] += n[k];
          cells.push([t, i, j]);
        }
        for (const r of A) for (const n of r) { const l = Math.hypot(...n) || 1; n[0] /= l; n[1] /= l; n[2] /= l; }
        for (const [t, i, j] of cells) { const k = colour(i, j); if (k) tri(...t.map(([y, x]) => P[y][x]), ...t.map(([y, x]) => A[y][x]), k); }
      },
      box(c, s, k) { const v = (x, y, z) => [c[0] + (x * s[0]) / 2, c[1] + (y * s[1]) / 2, c[2] + (z * s[2]) / 2]; for (const [n, f] of [[[0, 0, 1], [[-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]]], [[0, 0, -1], [[-1, 1, -1], [1, 1, -1], [1, -1, -1], [-1, -1, -1]]], [[1, 0, 0], [[1, -1, -1], [1, 1, -1], [1, 1, 1], [1, -1, 1]]], [[-1, 0, 0], [[-1, 1, -1], [-1, -1, -1], [-1, -1, 1], [-1, 1, 1]]], [[0, 1, 0], [[1, 1, -1], [-1, 1, -1], [-1, 1, 1], [1, 1, 1]]], [[0, -1, 0], [[-1, -1, -1], [1, -1, -1], [1, -1, 1], [-1, -1, 1]]]]) { const q = f.map((x) => v(...x)); tri(q[0], q[1], q[2], n, n, n, k); tri(q[0], q[2], q[3], n, n, n, k); } },
      // a wheel on an axle along y, its outer face looks to side: a round tyre, a rim with five spokes
      wheel(c, r, w, side, sides, tyre, rim, dark) {
        const prof = [[0.70, 0.36], [0.93, 0.5], [1, 0.36], [1, -0.36], [0.93, -0.5], [0.70, -0.4]], P = []; for (let i = 0; i <= sides; i++) { const a = (i / sides) * 6.28319; P.push(prof.map(([q, y]) => [c[0] + Math.cos(a) * r * q, c[1] + side * y * w, c[2] + Math.sin(a) * r * q])); }
        this.net(P, () => tyre, (a) => { const l = Math.hypot(a[0] - c[0], a[2] - c[2]) || 1; return [c[0] + ((a[0] - c[0]) / l) * r * 0.8, c[1], c[2] + ((a[2] - c[2]) / l) * r * 0.8]; });
        const n = [0, side, 0], y1 = c[1] + side * w * 0.34, y0 = c[1] + side * w * 0.24, at = (a, q, y) => [c[0] + Math.cos(a) * r * q, y, c[2] + Math.sin(a) * r * q];
        const put = (a, b, d, k) => (side > 0 ? tri(a, d, b, n, n, n, k) : tri(a, b, d, n, n, n, k));
        for (let i = 0; i < 20; i++) { const a = (i / 20) * 6.28319, b = ((i + 1) / 20) * 6.28319; put(at(a, 0, y0), at(a, 0.72, y0), at(b, 0.72, y0), dark); put(at(a, 0.62, y1), at(a, 0.72, y1), at(b, 0.72, y1), rim); put(at(a, 0.62, y1), at(b, 0.72, y1), at(b, 0.62, y1), rim); if (i % 4 < 2) { put(at(a, 0.1, y1), at(a, 0.62, y1), at(b, 0.62, y1), rim); put(at(a, 0.1, y1), at(b, 0.62, y1), at(b, 0.1, y1), rim); } put([c[0], y1, c[2]], at(a, 0.12, y1), at(b, 0.12, y1), rim); }
      },
      rod(a, b, r, k, m) { const A = new T.Vector3(...a), z = new T.Vector3(...b).sub(A).normalize(), x = new T.Vector3(0.31, 0.2, 0.93).cross(z).normalize(), y = z.clone().cross(x), P = []; for (let i = 0; i <= m; i++) { const t = (i / m) * 6.28319, o = x.clone().multiplyScalar(Math.cos(t) * r).addScaledVector(y, Math.sin(t) * r); P.push([[a[0] + o.x, a[1] + o.y, a[2] + o.z], [b[0] + o.x, b[1] + o.y, b[2] + o.z]]); } this.net(P, () => k, () => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]); },
    };
  };
  const GLASS = [0.008, 0.010, 0.013, 0.09], TRIMB = [0.022, 0.022, 0.024, 0.55], TYRE = [0.014, 0.014, 0.015, 0.9], RIM = [0.36, 0.37, 0.38, 0.38], LAMP = [0.50, 0.52, 0.53, 0.12], TAIL = [0.34, 0.012, 0.010, 0.2], PLATE = [0.46, 0.45, 0.42, 0.6];
  function carParts(paint) {
    const B = body(), wx = [0.79, 3.22], wr = 0.292, ra = 0.345, L = 3.84;
    const top = curve([[0, 0.53], [0.03, 0.62], [0.09, 0.705], [0.20, 0.765], [0.45, 0.835], [0.80, 0.905], [1.04, 0.945], [1.12, 0.985], [1.35, 1.155], [1.60, 1.322], [1.80, 1.425], [2.02, 1.482], [2.35, 1.505], [2.80, 1.493], [3.18, 1.455], [3.40, 1.415], [3.47, 1.375], [3.58, 1.215], [3.69, 1.03], [3.755, 0.90], [3.80, 0.74], [3.825, 0.60], [3.84, 0.48]]);
    const waist = curve([[0, 0.60], [1.0, 0.885], [2.0, 0.925], [3.0, 0.968], [3.6, 1.0], [3.84, 1.01]]), half = curve([[0, 0.52], [0.03, 0.64], [0.09, 0.725], [0.22, 0.785], [0.50, 0.822], [1.0, 0.836], [2.2, 0.842], [3.0, 0.836], [3.4, 0.815], [3.62, 0.782], [3.75, 0.735], [3.81, 0.68], [3.84, 0.60]]), sill = curve([[0, 0.30], [0.10, 0.225], [0.40, 0.20], [2.0, 0.195], [3.4, 0.215], [3.74, 0.27], [3.84, 0.34]]);
    const xs = new Set([0, 0.012, 0.03, 0.055, 0.09, 0.14, 0.20, 0.28, 0.36, 1.12, 1.17, 1.24, 1.30, 1.92, 2.02, 2.12, 2.20, 3.34, 3.40, 3.44, 3.47, 3.52, 3.58, 3.64, 3.69, 3.725, 3.755, 3.78, 3.80, 3.815, 3.828, 3.84]), gaps = [1.205, 2.16, 2.93];
    for (let x = 0.44; x < 3.32; x += 0.09) xs.add(+x.toFixed(3));
    for (const c of wx) { for (let i = 0; i <= 10; i++) xs.add(+(c - ra * Math.cos((i / 10) * Math.PI)).toFixed(4)); xs.add(+(c - ra - 0.002).toFixed(4)); xs.add(+(c + ra + 0.002).toFixed(4)); }
    for (const g of gaps) { xs.add(g - 0.005); xs.add(g + 0.005); }
    const X = [...xs].sort((a, b) => a - b).filter((x, i, l) => i === 0 || x - l[i - 1] > 0.0015), P = X.map((x) => {
      const Tt = top(x), S0 = half(x); let z0 = sill(x); for (const c of wx) if (Math.abs(x - c) <= ra + 1e-4) z0 = Math.max(z0, wr + Math.sqrt(Math.max(0, ra * ra - (x - c) * (x - c))));
      const wa = Math.min(waist(x), Tt - 0.05), zs = wa - 0.035, z = (k) => z0 + (zs - z0) * k, z6 = Math.max(wa + 0.004, Tt - 0.075), y6 = S0 - 0.058 - 0.31 * (z6 - wa), round = Math.min(0.09, 0.5 * y6);
      const row = [[S0 - 0.045, z0], [S0 - 0.010, z(0.25)], [S0, z(0.55)], [S0 - 0.010, z(0.85)], [S0 - 0.034, zs], [S0 - 0.052, wa], [y6, z6], [y6 - round, Tt - 0.018], [(y6 - round) * 0.5, Tt - 0.003], [0, Tt]];
      return row.map((q) => [x, q[0], q[1]]).concat(row.slice(0, -1).reverse().map((q) => [x, -q[0], q[1]]));
    });
    B.net(P, (i, j) => {
      const r = Math.min(j, 17 - j), x = (X[i] + X[i + 1]) / 2, tall = P[i][6][2] - P[i][5][2] > 0.045;
      if (r < 5 && gaps.some((g) => Math.abs(x - g) < 0.004)) return TRIMB;
      if (r === 5 && x > 1.2 && x < 3.33 && tall) return x > 2.12 && x < 2.20 ? TRIMB : GLASS;
      if (r > 6 && ((x > 1.12 && x < 1.92) || (x > 3.46 && x < 3.70))) return GLASS;
      if ((r === 3 || r === 4) && x > 0.055 && x < 0.36) return LAMP;
      if ((r === 2 || r === 3) && x > 3.66 && x < 3.80) return TAIL;
      if (r < 2 && (x < 0.055 || x > 3.80)) return TRIMB;
      return paint;
    }, (a) => [Math.max(0.5, Math.min(3.3, a[0])), 0, 0.62]);
    // the nose and the tail are closed, dark between the lamps
    for (const [i, s] of [[0, -1], [X.length - 1, 1]]) { const q = P[i], n = [s, 0, 0]; for (let r = 0; r < 9; r++) { const a = q[r], b = q[r + 1], c = q[18 - r - 1], d = q[18 - r], k = r < 3 ? TRIMB : paint; if (s > 0) { B.tri(a, b, c, n, n, n, k); B.tri(a, c, d, n, n, n, k); } else { B.tri(a, c, b, n, n, n, k); B.tri(a, d, c, n, n, n, k); } } }
    B.box([1.95, 0, 0.44], [2.9, 1.30, 0.46], TRIMB);
    B.box([-0.006, 0, 0.40], [0.012, 0.44, 0.105], PLATE); B.box([L - 0.03, 0, 0.62], [0.05, 0.44, 0.105], PLATE);
    for (const s of [-1, 1]) {
      for (const x of wx) B.wheel([x, s * 0.735, wr], wr, 0.17, s, 22, TYRE, RIM, TRIMB);
      B.box([1.36, s * 0.90, 0.985], [0.085, 0.13, 0.105], paint); B.box([1.40, s * 0.838, 0.945], [0.05, 0.06, 0.03], TRIMB);
      for (const x of [1.98, 2.79]) B.box([x, s * 0.842, 0.80], [0.15, 0.022, 0.026], TRIMB);
    }
    return B;
  }
  function scooterParts(paint) {
    const B = body(), oval = (x, z, hy, hz, n) => Array.from({ length: n + 1 }, (_, i) => { const a = (i / n) * 6.28319; return [x, Math.sign(Math.cos(a)) * Math.pow(Math.abs(Math.cos(a)), 0.75) * hy, z + Math.sign(Math.sin(a)) * Math.pow(Math.abs(Math.sin(a)), 0.75) * hz]; });
    const loft = (list, k) => B.net(list.map((q) => oval(q[0], q[1], q[2], q[3], 12)), () => k, (a) => { let m = list[0]; for (const q of list) if (Math.abs(q[0] - a[0]) < Math.abs(m[0] - a[0])) m = q; return [Math.max(list[0][0] + 0.03, Math.min(list[list.length - 1][0] - 0.03, a[0])), 0, m[1]]; });
    for (const x of [0.225, 1.50]) for (const s of [-1, 1]) B.wheel([x, 0, 0.218], 0.218, 0.095, s, 18, TYRE, RIM, TRIMB);
    // its tail, the seat, the board for the feet, the shield before the knees with the mudguard and the lamp, the bar and mirrors
    loft([[0.88, 0.50, 0.03, 0.12], [0.93, 0.50, 0.125, 0.19], [1.10, 0.53, 0.155, 0.20], [1.35, 0.56, 0.165, 0.19], [1.58, 0.61, 0.145, 0.145], [1.74, 0.66, 0.09, 0.075], [1.78, 0.675, 0.02, 0.02]], paint);
    loft([[0.86, 0.755, 0.05, 0.02], [0.92, 0.765, 0.125, 0.045], [1.20, 0.765, 0.145, 0.05], [1.45, 0.795, 0.13, 0.05], [1.66, 0.80, 0.09, 0.035], [1.70, 0.80, 0.03, 0.01]], TRIMB);
    B.box([0.72, 0, 0.30], [0.50, 0.30, 0.055], TRIMB);
    const sh = []; for (let i = 0; i <= 8; i++) { const q = i / 8, z = 0.30 + 0.62 * q, w = 0.15 + 0.07 * Math.sin(Math.PI * Math.min(1, q * 0.85 + 0.1)); sh.push([-1, -0.6, 0, 0.6, 1].map((u) => [0.52 - 0.13 * q - 0.055 * (1 - u * u) + (q > 0.9 ? 0.02 : 0), u * w, z])); }
    B.net(sh, () => paint, () => [0.75, 0, 0.6]); B.net(sh.map((r) => r.map((p) => [p[0] + 0.03, p[1] * 0.96, p[2]])), () => TRIMB, () => [0.1, 0, 0.6]);
    const mg = []; for (let i = 0; i <= 8; i++) { const a = 0.35 + (i / 8) * 2.1; mg.push([-1, -0.5, 0.5, 1].map((u) => [0.225 + Math.cos(a) * (0.262 - 0.03 * u * u), u * 0.062, 0.218 + Math.sin(a) * (0.262 - 0.03 * u * u)])); }
    B.net(mg, () => paint, () => [0.225, 0, 0.218]);
    loft([[0.30, 0.94, 0.03, 0.03], [0.325, 0.94, 0.085, 0.075], [0.40, 0.955, 0.11, 0.085], [0.48, 0.975, 0.07, 0.05], [0.50, 0.98, 0.02, 0.02]], paint); B.box([0.314, 0, 0.94], [0.03, 0.11, 0.075], LAMP); B.box([1.765, 0, 0.665], [0.03, 0.12, 0.04], TAIL);
    B.rod([0.43, -0.31, 1.0], [0.43, 0.31, 1.0], 0.014, TRIMB, 6); B.rod([0.40, 0, 0.36], [0.27, 0, 0.24], 0.03, TRIMB, 6);
    for (const s of [-1, 1]) { B.rod([0.435, s * 0.21, 1.0], [0.435, s * 0.32, 1.0], 0.021, TYRE, 6); B.rod([0.42, s * 0.20, 1.0], [0.40, s * 0.27, 1.15], 0.006, TRIMB, 4); B.box([0.395, s * 0.28, 1.175], [0.02, 0.10, 0.07], TRIMB); B.rod([0.27, s * 0.055, 0.24], [0.40, s * 0.05, 0.62], 0.014, RIM, 5); }
    return B;
  }
  /* parts to the ground: at (mm) the middle, h the way it looks, long its length, lean in radians (a scooter on its stand) */
  function park(out, B, at, h, long, lean) {
    const l = [-h[1], h[0]], c = Math.cos(lean || 0), s = Math.sin(lean || 0);
    const to = (x, y, z, move) => { const Y = y * c - z * s, Z = y * s + z * c, X = move ? long / 2 - x : -x; return [h[0] * X + l[0] * Y + (move ? at[0] / 1000 : 0), Z, -(h[1] * X + l[1] * Y + (move ? at[1] / 1000 : 0))]; };
    // front to back is turned round: so is the order of the corners
    for (let i = 0; i < B.pos.length; i += 9) for (const k of [0, 2, 1]) { const a = i + k * 3, b = (i / 9) * 12 + k * 4; out.pos.push(...to(B.pos[a], B.pos[a + 1], B.pos[a + 2], true)); out.nor.push(...to(B.nor[a], B.nor[a + 1], B.nor[a + 2], false)); out.col.push(B.col[b], B.col[b + 1], B.col[b + 2], B.col[b + 3]); }
  }
  const kept = new Map(), once = (key, make) => { if (!kept.has(key)) kept.set(key, make()); return kept.get(key); };
  // the car white (one in three a dark blue), the scooter a deep maroon: colours of the street, neither louder than the house
  const PAINTS = [[0.66, 0.655, 0.63, 0.24], [0.66, 0.655, 0.63, 0.24], [0.030, 0.052, 0.092, 0.2]], SCOOT = [0.115, 0.012, 0.018, 0.2];
  function carMat(K) {
    return K.mat('ar:car', () => {
      const m = K.std('#FFFFFF', { roughness: 1, vertexColors: true, envMap: K.env(), envMapIntensity: 1.25 });
      m.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <roughnessmap_fragment>', 'float roughnessFactor = vColor.a; diffuseColor.a = 1.0;')
        // a windscreen lies flat and shows the sky as a bright streak; lacquer shows a little of it
        .replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\n\tmaterial.specularColor = mix( vec3( 0.055 ), vec3( 0.16 ), step( vColor.a, 0.15 ) );'); };
      m.customProgramCacheKey = () => 'around-car';
      return m;
    });
  }

  /* ---------- far trees: a soft line on the horizon ---------- */
  function belt() {
    const c = canvas(512, 64), g = c.getContext('2d'); let s = 77; const r = () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; };
    g.scale(0.5, 1);            // drawn 1,024 wide, kept half as wide: it is soft anyway
    g.fillStyle = '#FFFFFF'; g.fillRect(0, 60, 1024, 4);
    // how high the crowns are along the line: waves that close on themselves after 1,024
    const w = (x, k, at) => Math.sin((x / 1024) * 6.28319 * k + at), tall = (x) => Math.max(0.10, 0.52 + 0.20 * w(x, 3, 1.1) + 0.13 * w(x, 7, 0.4) + 0.12 * w(x, 13, 2.2) + 0.08 * w(x, 29, 0.9)) * 50;
    for (let i = 0; i < 760; i++) {
      const x = r() * 1024, h = tall(x) * (0.80 + 0.26 * r()), q = 3.5 + 4.5 * r();
      for (const o of [0, -1024, 1024]) { g.beginPath(); g.ellipse(x + o, 64 - h + q * 0.8, q * 1.25, q * 0.8, 0, 0, 6.29); g.fill(); g.fillRect(x + o - q * 0.95, 64 - h + q * 0.8, q * 1.9, h); }
    }
    const t = new T.CanvasTexture(c); t.wrapS = T.RepeatWrapping; t.anisotropy = 1;
    const p = [], u = [], k = 56;
    N.belt.forEach((R, j) => { const tall = 13 + 5 * j; for (let i = 0; i < k; i++) { const at = (q, v) => { const a = (q / k) * 6.28319; p.push(Math.cos(a) * R, v * tall - 0.4, Math.sin(a) * R); u.push((q / k) * (6 + j * 3) + j * 0.37, v); }; at(i, 0); at(i + 1, 0); at(i + 1, 1); at(i, 0); at(i + 1, 1); at(i, 1); } });
    const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(p, 3)); geo.setAttribute('uv', new T.Float32BufferAttribute(u, 2));
    const m = new T.ShaderMaterial({ uniforms: { t: { value: t }, uHaze: U.uHaze, uLeaf: U.uLeaf, uSite: U.uSite }, transparent: true, depthWrite: false, side: T.DoubleSide,
      vertexShader: 'varying vec2 vU; varying vec3 vWay; void main() { vU = uv; vec4 w = modelMatrix * vec4( position, 1.0 ); vWay = w.xyz - cameraPosition; gl_Position = projectionMatrix * viewMatrix * w; }',
      fragmentShader: 'uniform sampler2D t; uniform vec3 uHaze; uniform vec3 uLeaf; uniform vec4 uSite; varying vec2 vU; varying vec3 vWay;\nAIR\nvoid main() { float a = texture2D( t, vU ).a; if ( a < 0.02 ) discard; vec3 h = skyHaze( vWay ); float day = smoothstep( 0.22, 0.60, uSite.w ); h = mix( vec3( dot( h, vec3( 0.3, 0.5, 0.2 ) ) ), h, 0.80 ); gl_FragColor = vec4( mix( uLeaf, h, min( 1.0, max( skyFar( 0.50 * length( vWay ) ), 0.80 ) + 0.10 * ( 1.0 - vU.y ) ) ), a );\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' });
    m.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace('AIR', () => air(s)); };
    m.customProgramCacheKey = () => 'around-belt' + (sky() ? '-sky' : '');
    const x = new T.Mesh(geo, m); x.frustumCulled = false; x.renderOrder = 2;
    return x;
  }

  /* ---------- made once ---------- */
  function pictures(K) {
    if (made) return true;
    const t0 = performance.now(); try { made = { grain: { value: plaster(K) } }; U.aLand.value = land(K); U.aTile.value = tiles(K); } catch (e) { console.log('ROOFAPP error look around ' + (e && e.message)); return false; }
    AR.stats.made = Math.round(performance.now() - t0);
    return true;
  }
  AR.make = function (o, K) {
    if (RP.look.light) RP.look.light.land = N.land;
    if (!pictures(K)) return;
    for (const x of [o.dome, o.ground]) if (x) x.visible = false;
    if (o.scene.fog) { o.scene.fog.near = 1e6; o.scene.fog.far = 2e6; }
    U.aMask.value = picture(2, K, [new Float32Array(4), new Float32Array(4), new Float32Array(4), new Float32Array(4).fill(1)], { once: true });
    const g = new T.Group(), m = groundMat(K), mesh = (geo, mt, order) => { const x = new T.Mesh(geo, mt); x.receiveShadow = true; x.castShadow = false; x.renderOrder = order || 0; x.raycast = () => {}; x.visible = false; g.add(x); return x; };
    g.name = 'around';
    // near: with the light of bake.js. under: never drawn; it stands for the lit ground that throws light up at the walls, as wide as the slab was
    S = { scene: o.scene, K, grp: g, back: new T.Color(), near: mesh(new T.BufferGeometry(), m, 1), far: mesh(new T.BufferGeometry(), m, 1), kerb: mesh(new T.BufferGeometry(), built('kerb', 3, N.concrete, K)), cars: mesh(new T.BufferGeometry(), carMat(K)), under: new T.Mesh(new T.BufferGeometry(), m) };
    S.near.userData = { ground: true, noocc: true }; S.kerb.userData = { ground: true, noocc: true }; S.under.userData = { ground: true }; S.far.userData = { nobake: true };
    Object.assign(S, plants(K), { belt: belt() });
    for (const x of [S.shrubs, S.wild, S.tufts, S.belt]) { x.raycast = () => {}; x.visible = false; g.add(x); }
    for (const x of [S.shrubs, S.wild, S.tufts, S.belt, S.cars]) Object.assign(x.userData, { decor: true, nobake: true, noocc: true });
    S.kerb.userData.decor = true;
    S.cars.castShadow = true;
    // the sky is set after the ground is (scene.js, setSun): its horizon is read when the ground is drawn
    S.near.onBeforeRender = S.far.onBeforeRender = horizon;
    o.scene.add(g);
    const tr = K.M ? K.M() : {}; for (const x of [tr.leaves, tr.fronds]) if (x) x.color.setRGB(1.04, 0.97, 0.84);
    AR.sky(high);
  };

  /* ---------- the horizon ----------
     The light that the far ground goes over into, before the tone curve: look/sky.js says it (horizon()), else a pale blue made of
     the light of the hour */
  const PAPER = [246 / 255, 244 / 255, 239 / 255];
  let hz = [0, 0, 0], mine = [0.77, 0.83, 0.96], paperLight = null;
  function horizon() {
    let h = null; const s = RP.look.sky;
    if (onPaper) h = paperLight || (paperLight = light(PAPER));
    else if (sky()) return;                                          // the ground asks the sky by itself
    else if (s && s.horizon) { h = s.horizon(); if (h && h.isColor) h = [h.r, h.g, h.b]; }
    if (!h || !(h[0] >= 0)) h = mine;
    if (h[0] === hz[0] && h[1] === hz[1] && h[2] === hz[2]) return;
    hz = [h[0], h[1], h[2]]; for (let i = 0; i < 3; i++) U.uHaze.value[i] = Math.max(1e-4, hz[i]);
  }
  AR.sky = function (a, b) {
    const el = typeof a === 'number' ? a : a && a.el != null ? a.el : high, LT = RP.look.light, L = (b && b.light) || (a && a.light) || (LT && LT.at ? LT.at(el) : null), k = RP.look.sky;
    high = el;
    if (L) { mine = L.sky.map((v, i) => 2.5 * v + 0.3 * L.sun[i]); const s = Math.max(0, Math.sin((el * Math.PI) / 180)); U.uSite.value[3] = Math.min(1, 0.2 + 1.27 * s); [0.10, 0.125, 0.065].forEach((v, i) => { U.uLeaf.value[i] = v * (0.8 * L.sun[i] * (0.35 + 0.65 * s) + L.sky[i]); }); }
    if (!S) return;
    horizon();
    if (k && k.set && (!onPaper || k.paper)) return;          // the sky has a file of its own
    const c = onPaper ? PAPER : shown(mine); S.scene.background = S.back.setRGB(c[0], c[1], c[2], T.SRGBColorSpace);
  };
  /* on: one pale plain ground that runs out into paper; what is only for the eye goes */
  AR.paper = function (on) { onPaper = !!on; U.uWay.value[0] = onPaper ? 1 : 0; if (S) { shows(); AR.sky(high); } };
  function shows() { const d = S.has || {}, moved = U.uWay.value[1] > 0; for (const k of ['shrubs', 'wild', 'tufts', 'belt', 'cars']) S[k].visible = !onPaper && !!d[k] && !(moved && (k === 'shrubs' || k === 'tufts')); S.kerb.visible = !!d.kerb && !onPaper; }
  AR.lit = () => (S && S.near.visible ? [S.near, S.under].concat(S.kerb.visible ? [S.kerb] : []) : []);
  AR.box = () => box;

  /* ---------- a site was built ---------- */
  /* the strips of the plan's roads as scene.js laid them (its roadGroup), from our house outwards: a corner o, the way it runs d, the way across n */
  function roadsOf(grp, at) {
    const g = grp && grp.children[0] && grp.children[0].geometry, P = g && g.attributes.position, out = [];
    for (let i = 0; P && i + 5 < P.count; i += 6) {
      const c = []; for (let k = i; k < i + 6; k++) { const v = [P.getX(k) * 1000, -P.getZ(k) * 1000]; if (!c.some((q) => Math.hypot(q[0] - v[0], q[1] - v[1]) < 0.5)) c.push(v); }
      if (c.length !== 4) continue;
      const e = c.slice(1).map((v) => ({ v: [v[0] - c[0][0], v[1] - c[0][1]], l: Math.hypot(v[0] - c[0][0], v[1] - c[0][1]) })).sort((a, b) => a.l - b.l), wide = e[0].l, len = e[1].l, mid = [0, 1].map((k) => (c[0][k] + c[1][k] + c[2][k] + c[3][k]) / 4), d = e[1].v.map((x) => x / len);
      const s = (mid[0] - at[0]) * -d[1] + (mid[1] - at[1]) * d[0] < 0 ? -1 : 1, n = [-d[1] * s, d[0] * s];
      out.push({ o: [0, 1].map((k) => mid[k] - (d[k] * len) / 2 - (n[k] * wide) / 2), d, n, len, wide, past: 9000 });
    }
    return out.slice(0, 4);
  }
  const mapOf = (plan) => { const p = plan && plan.picture; return !!(p && p.key && p.show !== false && p.w * p.h * p.mpp > 0); };
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1], grow = (q, b, m) => [Math.min(q[0], b[0] - m), Math.min(q[1], b[1] - m), Math.max(q[2], b[2] + m), Math.max(q[3], b[3] + m)];
  const corners = (q) => [[q[0], q[1]], [q[2], q[1]], [q[2], q[3]], [q[0], q[3]]], midOf = (w) => w.c || [(w.bb[0] + w.bb[2]) / 2, (w.bb[1] + w.bb[3]) / 2];
  /* how far inside an outline a point is (mm; under 0: outside) */
  function inside(P, x, y) {
    let d = Infinity, s = false;
    for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
      const a = P[j], b = P[i], ex = b[0] - a[0], ey = b[1] - a[1], wx = x - a[0], wy = y - a[1], h = part((wx * ex + wy * ey) / (ex * ex + ey * ey || 1)), qx = wx - ex * h, qy = wy - ey * h, q = qx * qx + qy * qy;
      if (q < d) d = q;
      if ((a[1] > y) !== (b[1] > y) && x < (ex * (y - a[1])) / ey + a[0]) s = !s;
    }
    return s ? Math.sqrt(d) : -Math.sqrt(d);
  }
  const rectOf = (o, d, n, s0, s1, t0, t1) => [[s0, t0], [s1, t0], [s1, t1], [s0, t1]].map(([s, t]) => [o[0] + d[0] * s + n[0] * t, o[1] + d[1] * s + n[1] * t]);
  // pieces of the ground, two triangles each, looking up; in metres of the scene
  const quads = (list) => { const p = [], n = []; for (const q of list) for (const k of [0, 1, 2, 0, 2, 3]) { p.push(q[k][0], 0, q[k][1]); n.push(0, 1, 0); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(n, 3)); return g; };

  AR.site = function (res, plan, K) {
    if (!S) return;
    const G = K.G, W = res.W, H = W.house, rg = RP.scene.group ? RP.scene.group('road') : null, map = mapOf(plan), all = W.list.filter((w) => !w.parent && w.shape !== 'zone' && w.shape !== 'hole' && w.bb);
    const roads = map ? [] : roadsOf(rg, H ? midOf(H) : [0, 0]);
    if (rg) rg.visible = false;             // drawn here, with the ground
    // our way in: the front door (look/details.js) and the gates, each { p, n, w }
    const ways = [];
    if (H && RP.look.details && RP.look.details.openings) { const q = RP.look.details.openings(H, W).door; if (q) ways.push({ p: [q.e.a[0] + (q.e.d[0] * (q.s0 + q.s1)) / 2, q.e.a[1] + (q.e.d[1] * (q.s0 + q.s1)) / 2], n: q.e.n, w: q.s1 - q.s0 }); }
    for (const w of W.list) if (w.kind === 'gate' && w.own && w.poly && w.poly.length === 4 && w.z0 < 300) { let e = G.edge(w.poly, 0); const f = G.edge(w.poly, 1); if (f.len > e.len) e = f; const c = midOf(w), hc = H ? midOf(H) : c, k = (c[0] - hc[0]) * e.n[0] + (c[1] - hc[1]) * e.n[1] < 0 ? -1 : 1; ways.push({ p: c, n: [e.n[0] * k, e.n[1] * k], w: e.len }); }
    const sig = JSON.stringify([map, K.quality(), all.map((w) => [w.id, w.kind, w.own, w.shape === 'prism' ? w.poly : [w.bb, w.b && w.b.d], Math.round(w.z0)]), roads.map((r) => [r.o, r.d, r.len, r.wide]), ways]);
    S.near.visible = S.far.visible = true; U.uWay.value[1] = U.uWay.value[2] = 0;
    if (sig !== last) { last = sig; layout({ G, K, W, H, all, roads, ways, map }); }
    shows();
  };
  function layout(o) {
    const t0 = performance.now(), { G, K, W, H, all, roads, ways, map } = o, rooms = all.filter((w) => w.k && w.k.room), mm = (v) => v / 1000, fast = K.quality() === 'fast';
    // our house and all that stand together with it; one far off must not make the lit ground, and the picture of its light, huge
    const rest = (rooms.length ? rooms : all).slice().sort((p, q) => (q === H) - (p === H)); let b = rest.length ? rest.shift().bb.slice() : W.bb.slice();
    for (let i = 0; i < rest.length; i++) { const q = rest[i].bb; if (Math.max(q[0] - b[2], b[0] - q[2], q[1] - b[3], b[1] - q[3]) > N.apart) continue; b = grow(b, q, 0); rest.splice(i, 1); i = -1; }
    const mid = [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2];
    // the lit ground that throws light up, as wide as the slab of ground.js was
    const wide = part((Math.max(b[2] - b[0], b[3] - b[1]) - N.wide[0]) / (N.wide[1] - N.wide[0])), m0 = N.slab[0] + (N.slab[1] - N.slab[0]) * wide; let u = [b[0] - m0, b[1] - m0, b[2] + m0, b[3] + m0];
    for (const r of roads) for (const s of [Math.min(r.past, r.len / 2), Math.max(r.len - r.past, r.len / 2)]) { const q = [0, 1].map((i) => r.o[i] + r.d[i] * s + r.n[i] * (r.wide + 1100)); u = grow(u, [q[0], q[1], q[0], q[1]], 0); }
    box = u.slice(); for (const w of all) if (w.shape !== 'tower' && Math.hypot(midOf(w)[0] - mid[0], midOf(w)[1] - mid[1]) < 40000) box = grow(box, w.bb, 600);
    const rect = (q) => [[mm(q[0]), -mm(q[1])], [mm(q[2]), -mm(q[1])], [mm(q[2]), -mm(q[3])], [mm(q[0]), -mm(q[3])]];
    const swapGeo = (x, g) => { x.geometry.dispose(); x.geometry = g; };
    swapGeo(S.under, quads([rect(u)]));
    const nb = [b[0] - N.near, b[1] - N.near, b[2] + N.near, b[3] + N.near], A = rect(nb), E = N.end, c0 = [mm(mid[0]), -mm(mid[1])], F = [[c0[0] - E, c0[1] + E], [c0[0] + E, c0[1] + E], [c0[0] + E, c0[1] - E], [c0[0] - E, c0[1] - E]];
    swapGeo(S.near, quads([A])); swapGeo(S.far, quads([0, 1, 2, 3].map((i) => [F[i], F[(i + 1) % 4], A[(i + 1) % 4], A[i]])));
    U.uNear.value.set([A[0][0], A[2][1], A[1][0], A[0][1]]); U.uSite.value.set([c0[0], c0[1], N.haze]); S.belt.position.set(c0[0], 0, c0[1]);
    // the lines of our house for its paving
    const e0 = H && H.poly && H.poly.length > 1 ? G.edge(H.poly, 0) : { a: mid, d: [1, 0], n: [0, -1] }, ax = [e0.d[0], -e0.d[1]], cr = [mm(e0.a[0]), -mm(e0.a[1])];
    U.uAxis.value.set([ax[0], ax[1], dot(cr, ax), dot(cr, [-ax[1], ax[0]])]);
    U.uRoad.value.fill(0); for (let i = 0; i < 4; i++) { const r = roads[i]; U.uRoad.value.set(r ? [r.n[0], -r.n[1], mm(dot(r.o, r.n)) + mm(r.wide) / 2, mm(r.wide) / 2] : [0, 0, 0, -1000], i * 4); }
    // the cart track: before the house where the plan has no road, else behind the site; past all that stands on that side
    const tn = roads.length ? roads[0].n.map((v) => -v) : e0.n, reach = Math.max(dot(mid, tn), ...all.map((w) => Math.max(...corners(w.bb).map((q) => dot(q, tn))))), toff = mm(reach) + (roads.length ? 14 : 8.5);
    U.uTrack.value.set([tn[0], -tn[1], toff, map ? 0 : 1]);

    /* the drawn plan of the ground */
    const M = [b[0] - N.plan, b[1] - N.plan, b[2] + N.plan, b[3] + N.plan], n = fast ? 224 : 320, sx = (M[2] - M[0]) / n, sy = (M[3] - M[1]) / n, pave = new Float32Array(n * n).fill(-2000), lawn = new Float32Array(n * n).fill(-2000), worn = new Float32Array(n * n), dark = new Float32Array(n * n).fill(1);
    U.uMask.value.set([mm(M[0]), -mm(M[3]), 1000 / (M[2] - M[0]), 1000 / (M[3] - M[1])]);
    const over = (q, m, f) => { const i0 = Math.max(0, Math.floor((q[0] - m - M[0]) / sx)), i1 = Math.min(n - 1, Math.ceil((q[2] + m - M[0]) / sx)), j0 = Math.max(0, Math.floor((M[3] - q[3] - m) / sy)), j1 = Math.min(n - 1, Math.ceil((M[3] - q[1] + m) / sy)); for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) f(j * n + i, M[0] + (i + 0.5) * sx, M[3] - (j + 0.5) * sy); };
    const put = (a, P) => over(G.bbox(P), 2000, (t, x, y) => { const d = inside(P, x, y); if (d > a[t]) a[t] = d; }), cutOut = (a, P, m) => over(G.bbox(P), 2000 + m, (t, x, y) => { const d = -inside(P, x, y) - m; if (d < a[t]) a[t] = d; });
    const inRoad = (x, y) => { let d = -1e9; for (const r of roads) { const t = (x - r.o[0]) * r.n[0] + (y - r.o[1]) * r.n[1]; d = Math.max(d, Math.min(t, r.wide - t)); } return d; }, side = N.kerb + N.path;
    const ours = rooms.filter((w) => w.own), theirs = rooms.filter((w) => !w.own), front = [];
    if (!map) {
      for (const w of ours) {
        // a side is open where nothing else stands close before most of it. Its strips run on round a corner to the next open side
        const E = w.poly.map((_, i) => G.edge(w.poly, i)), open = E.map((e) => { let k = 0; for (let q = 0; q < 8; q++) { const v = [0, 1].map((c) => e.a[c] + e.d[c] * e.len * (q + 0.5) / 8 + e.n[c] * 700); if (!rooms.some((x) => x !== w && inside(x.poly, v[0], v[1]) > -200)) k++; } return k > 4; });
        E.forEach((e, i) => { if (!open[i]) return; const m = E.length, a = open[(i + m - 1) % m], c = open[(i + 1) % m]; for (const [f, wd] of [[pave, N.apron], [lawn, N.apron + N.garden]]) put(f, rectOf(e.a, e.d, e.n, a ? -wd : 0, e.len + (c ? wd : 0), -2500, wd)); });
        put(pave, w.poly);
      }
      // between our front and a road close to it all is paved; a way in farther off has a path to it
      for (const r of roads) if (H) {
        const s = H.poly.map((q) => (q[0] - r.o[0]) * r.d[0] + (q[1] - r.o[1]) * r.d[1]), t = Math.max(...H.poly.map((q) => (q[0] - r.o[0]) * r.n[0] + (q[1] - r.o[1]) * r.n[1])), f = { r, s0: Math.min(...s), s1: Math.max(...s), t };
        if (t > -4200) { put(pave, rectOf(r.o, r.d, r.n, f.s0, f.s1, t - 200, 0)); front.push(f); }
      }
      for (const w of ways) { const r = roads.find((q) => dot(q.n, w.n) > 0.9), l = r ? -((w.p[0] - r.o[0]) * r.n[0] + (w.p[1] - r.o[1]) * r.n[1]) : N.apron + N.garden + 300; if (l > 0 && l < 15000) put(pave, rectOf(w.p, [-w.n[1], w.n[0]], w.n, -Math.max(700, w.w / 2 + 200), Math.max(700, w.w / 2 + 200), 0, l)); }
      for (const w of all) if (w.shape === 'tower') { const h = (RP.plan.towerOf(w.b, w.h).base || 1500) / 2 + 700; put(pave, corners([w.c[0] - h, w.c[1] - h, w.c[0] + h, w.c[1] + h])); }
      for (const w of theirs) { cutOut(lawn, w.poly, 350); cutOut(pave, w.poly, 0); }
      if (roads.length) for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const t = j * n + i; if (lawn[t] > -2000) lawn[t] = Math.min(lawn[t], -inRoad(M[0] + (i + 0.5) * sx, M[3] - (j + 0.5) * sy) - side - 60); }
      // feet have worn a path: round the site from the road, or from our door, to the track
      let d = [tn[1], -tn[0]]; if (roads.some((r) => dot(r.n, d) > 0.7)) d = d.map((v) => -v);
      const se = Math.max(...[b, ...all.filter((w) => w.shape !== 'tower').map((w) => w.bb)].flatMap(corners).map((q) => dot(q, d))) + 2600, way = [];
      if (roads.length) { const t0 = dot(roads[0].o, tn) + side; for (let k = 0; k <= 9; k++) { const t = t0 + ((toff * 1000 - t0) * k) / 9, s = se + 700 * Math.sin(k * 0.9 + 1) + k * 120; way.push([d[0] * s + tn[0] * t, d[1] * s + tn[1] * t]); } }
      else { const p = ways[0] ? ways[0].p : [mid[0] + tn[0] * (reach - dot(mid, tn)), mid[1] + tn[1] * (reach - dot(mid, tn))]; for (let k = 0; k <= 6; k++) { const t = ((toff * 1000 - dot(p, tn)) * k) / 6, s = 900 * Math.sin(k * 0.8); way.push([p[0] + tn[0] * t + d[0] * s, p[1] + tn[1] * t + d[1] * s]); } }
      for (let k = 0; k + 1 < way.length; k++) { const p = way[k], q = way[k + 1]; over([Math.min(p[0], q[0]), Math.min(p[1], q[1]), Math.max(p[0], q[0]), Math.max(p[1], q[1])], 900, (t, x, y) => { worn[t] = Math.max(worn[t], ease(1 - (G.distSeg([x, y], p, q) - 180) / 480)); }); }
      // bare soil round the trunk of a tree
      for (const w of all) if (w.shape === 'tree') { const c = midOf(w), R = RP.plan.treeOf(w.b, w.h).trunkR || 150; over([c[0], c[1], c[0], c[1]], R + 1300, (t, x, y) => { const q = Math.hypot(x - c[0], y - c[1]) - R; worn[t] = Math.max(worn[t], 0.9 * ease(1.25 - q / 950)); lawn[t] = Math.min(lawn[t], q - 420); dark[t] = Math.min(dark[t], 1 - 0.55 * ease(1.1 - q / 560)); }); }
      // the ground close round every other building is trodden
      for (const w of theirs) over(w.bb, 1500, (t, x, y) => { const q = -inside(w.poly, x, y); if (q > 0) worn[t] = Math.max(worn[t], 0.55 * ease(1 - (q - 200) / 1200)); });
    }

    /* what is only for the eye */
    const rnd = K.seeded(K.hash((H && H.id) || 'site') + 97), low = all.filter((w) => w.z0 < 1400), shrubs = [], wild = [], tufts = [], at = (a, x, y) => { const i = Math.floor((x - M[0]) / sx), j = Math.floor((M[3] - y) / sy); return i < 0 || j < 0 || i >= n || j >= n ? null : a[j * n + i]; };
    // room for a plant of radius r: not on the road, its slabs, our paving, the track, a path, nor on or in a block of the plan
    const free = (x, y, r) => {
      if (inRoad(x, y) > -side - r) return false;
      const p = at(pave, x, y); if ((p != null && p > -r) || Math.abs(dot([x, y], tn) - toff * 1000) < 4600 + r || (at(worn, x, y) || 0) > 0.75) return false;
      for (const w of low) if (w.shape === 'prism' && w.poly ? inside(w.poly, x, y) > -r - 90 : Math.hypot(x - midOf(w)[0], y - midOf(w)[1]) < r + (w.shape === 'tree' ? RP.plan.treeOf(w.b, w.h).trunkR + 250 : w.shape === 'tower' ? 2600 : ((w.b && w.b.d) || 400) / 2 + 150)) return false;
      return true;
    };
    const tint = (k) => { const q = 0.80 + 0.32 * rnd(), dry = rnd() * k; return [q * (1 + 0.13 * dry), q * (1 + 0.03 * dry), q * (1 - 0.04 * dry)]; };
    const past = (x, y) => Math.max(b[0] - x, x - b[2], b[1] - y, y - b[3]);
    const bush = (x, y, wd, h, k) => { const q = past(x, y); (q < N.cast ? shrubs : wild).push([x, y, wd, h, rnd() * 6.28, tint(k)]); if (q < N.plan - 1500) over([x, y, x, y], wd * 700, (t, px, py) => { dark[t] = Math.min(dark[t], 1 - 0.62 * ease(1.25 - Math.hypot(px - x, py - y) / (wd * 520))); }); };
    const tuft = (x, y, k) => tufts.push([x, y, 0.24 + 0.22 * rnd(), 0.13 + 0.17 * rnd() * (0.6 + k), rnd() * 6.28, tint(1)]);
    if (!map) {
      // a low hedge between our paving and the road, open at the way in
      for (const f of front) { const r = f.r, y = -side - 230; if (-side - f.t < 560) continue; for (let s = f.s0 + 330; s < f.s1 - 200; s += 430) { const p = [r.o[0] + r.d[0] * s + r.n[0] * y, r.o[1] + r.d[1] * s + r.n[1] * y]; if (ways.some((w) => Math.abs(dot([p[0] - w.p[0], p[1] - w.p[1]], r.d)) < w.w / 2 + 520) || low.some((w) => w !== H && w.shape === 'prism' && w.poly && inside(w.poly, p[0], p[1]) > -260) || inRoad(p[0], p[1]) > -side - 180) continue; bush(p[0], p[1], 0.50 + 0.07 * rnd(), 0.46 + 0.07 * rnd(), 0.15); } }
      // along the outer edge of the garden
      for (const w of ours) { const Q = G.inset(w.poly, -N.apron - N.garden + 350); if (Q) for (let i = 0; i < Q.length; i++) { const e = G.edge(Q, i); for (let s = 300; s < e.len; s += 620 + 260 * rnd()) { const x = e.a[0] + e.d[0] * s + (rnd() - 0.5) * 160, y = e.a[1] + e.d[1] * s + (rnd() - 0.5) * 160, l = at(lawn, x, y); if (l != null && l > 0 && free(x, y, 300)) bush(x, y, 0.62 + 0.30 * rnd(), 0.50 + 0.34 * rnd(), 0.3); } } }
      // wild ones across the road and along the walls of others
      for (const r of roads) for (let s = 1500; s < r.len - 1500; s += 1900 + 4200 * rnd()) { const t = r.wide + side + 450 + 900 * rnd(), wd = 0.55 + 0.55 * rnd(), x = r.o[0] + r.d[0] * s + r.n[0] * t, y = r.o[1] + r.d[1] * s + r.n[1] * t; if (free(x, y, wd * 480)) bush(x, y, wd, wd * (0.65 + 0.35 * rnd()), 1); }
      for (const w of theirs) for (let i = 0; i < w.poly.length; i++) { const e = G.edge(w.poly, i); for (let s = 500 + 1500 * rnd(); s < e.len - 300; s += 1700 + 3600 * rnd()) { const wd = 0.42 + 0.42 * rnd(), q = 330 + wd * 420, x = e.a[0] + e.d[0] * s + e.n[0] * q, y = e.a[1] + e.d[1] * s + e.n[1] * q; if (free(x, y, wd * 470)) bush(x, y, wd, wd * (0.7 + 0.4 * rnd()), 1); } }
      for (let i = 0; i < N.scrub; i++) { const a = rnd() * 6.28, q = 9000 + 62000 * Math.pow(rnd(), 0.8), x = mid[0] + Math.cos(a) * ((b[2] - b[0]) / 2 + q), y = mid[1] + Math.sin(a) * ((b[3] - b[1]) / 2 + q), wd = 0.7 + 0.7 * rnd(); if (past(x, y) > 6500 && free(x, y, 700)) for (let k = 0; k < 1 + Math.floor(rnd() * 2.6); k++) bush(x + (rnd() - 0.5) * 1700, y + (rnd() - 0.5) * 1700, wd * (0.7 + 0.4 * rnd()), Math.min(1.15, wd * (0.6 + 0.3 * rnd())), 1); }
      // grass: at the back of the slabs along the road, at the foot of walls, round the shrubs, and here and there
      for (const r of roads) for (const t of [-side - 90, r.wide + side + 90]) for (let s = 0; s < r.len; s += 240 + 560 * rnd()) { const q = t + Math.sign(t) * 260 * rnd(), x = r.o[0] + r.d[0] * s + r.n[0] * q, y = r.o[1] + r.d[1] * s + r.n[1] * q; if (free(x, y, 60)) tuft(x, y, 0.4); }
      for (const w of theirs) for (let i = 0; i < w.poly.length; i++) { const e = G.edge(w.poly, i); for (let s = 200; s < e.len; s += 330 + 700 * rnd()) { const q = 120 + 260 * rnd(), x = e.a[0] + e.d[0] * s + e.n[0] * q, y = e.a[1] + e.d[1] * s + e.n[1] * q; if (free(x, y, 20)) tuft(x, y, 0.5); } }
      for (const s of shrubs.concat(wild.slice(0, 40))) for (let k = 0; k < 2; k++) { const a = rnd() * 6.28, q = s[2] * 420 + 160 * rnd(), x = s[0] + Math.cos(a) * q, y = s[1] + Math.sin(a) * q; if (k < s[5][0] * 1.6 && free(x, y, 30)) tuft(x, y, 0.8); }
      for (let i = 0; i < 62; i++) { const x0 = b[0] - 13000 + rnd() * (b[2] - b[0] + 26000), y0 = b[1] - 13000 + rnd() * (b[3] - b[1] + 26000), m = 1 + Math.floor(rnd() * 6), w = 260 + 130 * m; for (let k = 0; k < m; k++) { const x = x0 + (rnd() + rnd() - 1) * w, y = y0 + (rnd() + rnd() - 1) * w, l = at(lawn, x, y); if ((l == null || l < -100) && free(x, y, 60)) tuft(x, y, 0.2 + 0.5 * rnd()); } }
      if (fast) tufts.length = Math.min(tufts.length, 220);
    }

    /* the kerb along both sides of a road: open where another road runs in and at our way in */
    const kp = [], kn = [], ku = [], kw = [], prof = [[0, 0], [12, N.high - 22], [34, N.high], [N.kerb, N.high], [N.kerb + 1, N.high - 8], [side, N.high - 8], [side, 0]];
    const face = (q, nn, uv) => { for (const k of [0, 1, 2, 0, 2, 3]) { kp.push(...q[k]); kn.push(...nn); ku.push(...uv[k]); kw.push(0, 0, 0, -1); } }, back = (l) => [l[3], l[2], l[1], l[0]];
    roads.forEach((r, ri) => { for (const far of [0, 1]) {
      const cuts = [], o = [r.o[0] + (far ? r.n[0] * r.wide : 0), r.o[1] + (far ? r.n[1] * r.wide : 0)], t = far ? r.n : r.n.map((v) => -v), drop = ri * 3, turn = r.d[0] * t[1] - r.d[1] * t[0] > 0;
      for (const q of roads) { const k = dot(r.d, q.n); if (q === r || Math.abs(k) < 0.2) continue; const f = dot([q.o[0] - o[0], q.o[1] - o[1]], q.n) / k, g = f + q.wide / k; cuts.push([Math.min(f, g), Math.max(f, g)]); }
      if (!far) for (const w of ways) if (dot(w.n, r.n) > 0.9 && -((w.p[0] - r.o[0]) * r.n[0] + (w.p[1] - r.o[1]) * r.n[1]) < 15000) { const s = dot([w.p[0] - o[0], w.p[1] - o[1]], r.d), h = w.w / 2 + 420; cuts.push([s - h, s + h]); }
      let runs = [[-26000, r.len + 26000]]; for (const [c, d] of cuts) runs = runs.flatMap(([p, q]) => (d <= p || c >= q ? [[p, q]] : [[p, Math.min(q, c)], [Math.max(p, d), q]].filter((x) => x[1] - x[0] > 300)));
      const P = (s, i) => [mm(o[0] + r.d[0] * s + t[0] * prof[i][0]), mm(Math.max(0, prof[i][1] - drop)), -mm(o[1] + r.d[1] * s + t[1] * prof[i][0])];
      for (const [p, q] of runs) {
        for (let s = p; s < q - 1; s += 6000) { const e = Math.min(q, s + 6000); for (let i = 0; i + 1 < prof.length; i++) { const dt = prof[i + 1][0] - prof[i][0], dz = prof[i + 1][1] - prof[i][1], l = Math.hypot(dt, dz), nn = [(-t[0] * dz) / l, dt / l, (t[1] * dz) / l], f = [P(s, i), P(e, i), P(e, i + 1), P(s, i + 1)], v0 = mm(prof[i][0]), v1 = mm(prof[i + 1][0]), uv = [[mm(s), v0], [mm(e), v0], [mm(e), v1], [mm(s), v1]]; if (turn) face(f, nn, uv); else face(back(f), nn, back(uv)); } }
        for (const [s, sg] of [[p, -1], [q, 1]]) { const f = [P(s, 0), P(s, 6), P(s, 5), P(s, 2)], uv = [[mm(s) + 0.3, 0.3], [mm(s) + 0.3, 0.4], [mm(s) + 0.3, 0.4], [mm(s) + 0.3, 0.3]]; face((sg > 0) === turn ? f : back(f), [r.d[0] * sg, 0, -r.d[1] * sg], uv); }
      }
    } });
    const kg = new T.BufferGeometry(); for (const [k, a, s] of [['position', kp, 3], ['normal', kn, 3], ['uv', ku, 2], ['aWall', kw, 4]]) kg.setAttribute(k, new T.Float32BufferAttribute(a, s));
    swapGeo(S.kerb, kg);

    /* a car at the kerb before the house next door, a scooter nearer to ours; both on the left of the road, as one drives here */
    const out = { pos: [], nor: [], col: [] }, r = roads[0], stood = [];
    if (r && H && r.wide > 3400) {
      const h = [-r.n[1], r.n[0]], hs = H.poly.map((q) => dot([q[0] - r.o[0], q[1] - r.o[1]], r.d)), h0 = Math.min(...hs), h1 = Math.max(...hs), east = dot(r.d, h) > 0;
      // the middle of a free place of l by w at s along the road and t across it, or null
      const ok = (s, t, l, w) => {
        const q = G.ccw(rectOf(r.o, r.d, r.n, s - l / 2, s + l / 2, t - w / 2, t + w / 2)), c = G.centroid(q);
        if (low.some((x) => (x.shape === 'prism' && x.poly ? G.polyDist(q, x.poly) < 250 : inside(q, midOf(x)[0], midOf(x)[1]) > -(x.shape === 'tree' ? RP.plan.treeOf(x.b, x.h).trunkR : ((x.b && x.b.d) || 300) / 2) - 300))) return null;
        if (roads.some((x) => x !== r && Math.abs(dot([c[0] - x.o[0], c[1] - x.o[1]], x.n) - x.wide / 2) < x.wide / 2 + l / 2 + 2500) || stood.some((x) => Math.abs(x.s - s) < (x.l + l) / 2 + 900)) return null;
        return ways.some((x) => dot(x.n, r.n) > 0.9 && Math.abs(dot([x.p[0] - r.o[0], x.p[1] - r.o[1]], r.d) - s) < l / 2 + x.w / 2 + 700) ? null : c;
      };
      const place = (want, l, w, gap, geo, lean) => {
        const t = gap + w / 2;
        for (const e of [0, 700, -700, 1400, -1400, 2100, -2100, 3000, -3000, 4200, -4200, 5600, -5600]) {
          const s = want + e, c = s > 2500 && s < r.len - 2500 ? ok(s, t, l, w) : null; if (!c) continue;
          stood.push({ s, l }); park(out, geo(), c, h, mm(l), lean);
          const q = rectOf(r.o, r.d, r.n, s - l / 2 + 60, s + l / 2 - 60, t - w / 2 + 60, t + w / 2 - 60); over(G.bbox(q), 500, (i, x, y) => { dark[i] = Math.min(dark[i], 1 - 0.92 * ease((inside(q, x, y) + 260) / 420)); });
          return;
        }
      };
      const c = K.hash(H.id + 'car') % 3;
      if (N.car) place(east ? h0 - 3300 : h1 + 3300, 3840, 1690, 260, () => once('car' + c, () => carParts(PAINTS[c])));
      if (N.scooter) place(east ? h1 - 1500 : h0 + 1500, 1780, 640, 230, () => once('scooter', () => scooterParts(SCOOT)), 0.10);
    }
    const cg = new T.BufferGeometry(); for (const [k, a, s] of [['position', out.pos, 3], ['normal', out.nor, 3], ['color', out.col, 4]]) cg.setAttribute(k, new T.Float32BufferAttribute(a, s));
    swapGeo(S.cars, cg);

    stand(S.shrubs, shrubs); stand(S.wild, wild); stand(S.tufts, tufts);
    // in the picture: 0 to 1 for 2 m outside to 2 m inside. Nothing at its rim, or it would be drawn out over the land
    const enc = (a) => { for (let i = 0; i < a.length; i++) a[i] = 0.5 + a[i] / 4000; return a; };
    for (let i = 0; i < n; i++) for (const t of [i, i * n, (n - 1) * n + i, i * n + n - 1]) { pave[t] = lawn[t] = -2000; worn[t] = 0; dark[t] = 1; }
    U.aMask.value.dispose(); U.aMask.value = picture(n, K, [enc(pave), enc(lawn), worn, dark], { once: true });
    S.has = { shrubs: shrubs.length > 0, wild: wild.length > 0, tufts: tufts.length > 0, belt: !map, cars: out.pos.length > 0, kerb: kp.length > 0 };
    AR.stats = { made: AR.stats.made, laid: Math.round(performance.now() - t0), shrubs: shrubs.length, wild: wild.length, tufts: tufts.length, cars: out.pos.length / 9, kerb: kp.length / 9, triangles: (Math.min(110, shrubs.length) + Math.min(130, wild.length)) * 76 + Math.min(520, tufts.length) * 6 + out.pos.length / 9 + kp.length / 9 + 234 };
  }

  /* while our house is dragged or stretched the paving, the garden and the plants round it go, till the next build; the ground
     itself is everywhere. keys: as SC.shift has them (none: let go) */
  AR.move = function (keys) {
    if (!S) return;
    const W = RP.app && RP.app.state && RP.app.state.res && RP.app.state.res.W, list = (keys && W ? keys : []).map((k) => (k.startsWith('b:') ? W.by.get(k.slice(2)) : null)).filter((w) => w && !w.parent && w.k && w.k.room);
    U.uWay.value[2] = list.length ? 1 : 0; U.uWay.value[1] = list.some((w) => w.own) ? 1 : 0; shows();
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);

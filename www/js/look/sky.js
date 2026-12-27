/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved.
   Developed by Shravan Chaudhary for ST Green Energy, Agra. Proprietary software:
   not for copying or redistribution without his written permission. */
/* 6.21.0, the look (docs/look/brief.md, the second brief, 6): the sky. The clear sky of North India with a few soft clouds,
   from the first light to the night, in the light of the scene itself: linear, as bright as the light it gives (light.js), put
   through the same tone curve as the house. For the eye only: the sun comes from the engine and is drawn exactly where it
   stands, as wide as it is; the clouds are decoration and throw no shadow. Nothing here runs by itself: it changes when
   SC.setSun() says so, and then only numbers change. */
(function (root) {
  const RP = root.RP || (root.RP = {}), T = root.THREE;
  RP.look = RP.look || {};
  const SK = (RP.look.sky = {});

  /* ---------- the colours of the day ----------
     Painted by the height of the sun as the screen shall show them (with a script of that time, not kept), turned back through the tone
     curve, and written as few colours. For each height of the sun:
     its degrees; how bright the drawn sky is against the light it gives (1 by day);
     the clear sky: four layers, the whole of it and what thins out with the height z (its sine) as e^-2.5z, e^-9z and e^-32z;
     each has three colours a, b, c and gives a + b s + c s s, s the cosine of the way round from the sun;
     the wide glow round the sun, the narrow one; the sun on the heap clouds, their shade; the sun on the high threads; its disc */
  SK.KEYS = [
    [-9, 0.78,
      [[0.0337, 0.0478, 0.1185, -0.0002, -0.0005, -0.0011, 0.0002, 0.0002, -0.0002],
        [0.0334, 0.0519, 0.0912, 0.0052, 0.0079, 0.0148, 0.0007, 0.0009, 0.0068],
        [0.0217, -0.0139, -0.095, 0.0159, 0.0106, -0.0015, 0.007, 0.0053, -0.0046],
        [-0.0019, 0.0057, 0.0345, -0.0001, -0.0094, -0.0098, -0.0015, -0.0049, -0.0049]],
      [0, 0, 0], [0, 0, 0], [0.034, 0.04, 0.056], [0.04, 0.051, 0.078], [0.046, 0.058, 0.088], [0, 0, 0]],
    [-6.5, 0.88,
      [[0.0409, 0.0539, 0.1336, -0.0007, -0.0033, -0.0033, -0.0003, -0.0014, -0.0037],
        [0.0559, 0.0711, 0.1167, 0.0152, 0.0359, 0.039, 0.012, 0.021, 0.0309],
        [0.052, -0.0129, -0.134, 0.1384, 0.0132, -0.0522, 0.0806, -0.0017, -0.0385],
        [-0.0164, 0.0029, 0.0414, -0.0459, -0.0177, -0.0015, -0.0287, -0.0089, 0.0014]],
      [0.02, 0.008, 0.004], [0, 0, 0], [0.09, 0.052, 0.062], [0.058, 0.064, 0.092], [0.12, 0.082, 0.105], [0, 0, 0]],
    [-5.25, 0.915,
      [[0.0433, 0.0562, 0.1365, -0.0023, -0.0077, -0.0063, -0.0045, -0.0051, -0.0048],
        [0.084, 0.1085, 0.166, 0.0355, 0.084, 0.0811, 0.0535, 0.0611, 0.0591],
        [0.1498, -0.0004, -0.17, 0.2875, 0.0045, -0.1501, 0.1128, -0.045, -0.105],
        [-0.0719, -0.0222, 0.0349, -0.1149, -0.051, 0.0314, -0.0634, -0.0157, 0.0237]],
      [0.049, 0.02, 0.0077], [0, 0, 0], [0.1749, 0.0838, 0.0807], [0.078, 0.078, 0.1072], [0.2498, 0.1312, 0.1336], [0, 0, 0]],
    [-4, 0.95,
      [[0.0463, 0.0584, 0.1418, -0.0028, -0.0145, -0.0102, -0.0085, -0.0107, -0.0061],
        [0.1083, 0.1545, 0.2335, 0.0445, 0.1547, 0.1354, 0.0932, 0.1207, 0.0948],
        [0.3301, 0.0204, -0.2342, 0.7213, -0.0062, -0.2859, 0.3534, -0.1029, -0.1967],
        [-0.1712, -0.0597, 0.0348, -0.3434, -0.1144, 0.083, -0.2258, -0.0409, 0.0596]],
      [0.12, 0.05, 0.015], [0, 0, 0], [0.34, 0.135, 0.105], [0.105, 0.095, 0.125], [0.52, 0.21, 0.17], [0, 0, 0]],
    [-2.5, 0.9688,
      [[0.05, 0.0622, 0.1574, -0.0048, -0.0185, -0.0019, -0.0172, -0.0179, -0.0029],
        [0.1303, 0.1946, 0.2877, 0.0696, 0.2008, 0.092, 0.177, 0.1942, 0.0987],
        [0.5084, 0.051, -0.3157, 1.0583, -0.0705, -0.292, 0.5586, -0.2227, -0.2278],
        [-0.2374, -0.0978, 0.0519, -0.6917, -0.1006, 0.0993, -0.5971, -0.0048, 0.0921]],
      [0.261, 0.073, 0.0091], [0.0923, 0.0341, 0.0005], [0.5831, 0.2295, 0.1485], [0.1316, 0.1161, 0.15], [0.7632, 0.3208, 0.2296], [0.69, 0.2025, 0.012]],
    [-1, 0.9875,
      [[0.052, 0.0624, 0.1627, -0.0054, -0.0225, 0.0172, -0.0246, -0.0261, 0.0099],
        [0.1319, 0.2215, 0.3359, 0.0789, 0.246, -0.0336, 0.2469, 0.2755, 0.0336],
        [0.8028, 0.1374, -0.3675, 1.7593, -0.154, -0.2073, 1.1428, -0.3724, -0.1689],
        [-0.3014, -0.1724, 0.048, -1.3988, -0.0698, 0.0898, -1.439, 0.0503, 0.0985]],
      [0.5676, 0.1065, 0.0055], [0.6153, 0.2273, 0.0034], [1, 0.39, 0.21], [0.165, 0.142, 0.18], [1.12, 0.49, 0.31], [4.6, 1.35, 0.08]],
    [0.5, 1,
      [[0.0536, 0.0653, 0.1711, -0.0108, -0.0261, 0.0136, -0.0232, -0.0293, 0.0089],
        [0.1446, 0.2653, 0.4428, 0.1374, 0.2969, 0.0127, 0.2456, 0.3243, 0.0557],
        [0.925, 0.2154, -0.4709, 1.9088, -0.1666, -0.3257, 1.5256, -0.3984, -0.1922],
        [-0.278, -0.2316, 0.0666, -1.5675, -0.1054, 0.1505, -1.828, 0.0361, 0.1038]],
      [0.4841, 0.1362, 0.0253], [0.9364, 0.28, 0], [1.1576, 0.5299, 0.2825], [0.1969, 0.1747, 0.21], [1.1689, 0.6102, 0.3857], [4.8908, 1.7621, 0.1442]],
    [2, 1,
      [[0.0543, 0.0669, 0.1734, -0.0168, -0.03, 0.0097, -0.0201, -0.0323, 0.0097],
        [0.148, 0.3006, 0.5648, 0.1997, 0.3504, 0.0645, 0.2268, 0.3725, 0.0642],
        [1.0773, 0.3591, -0.5677, 2.0971, -0.1378, -0.4722, 2.0569, -0.3791, -0.186],
        [-0.1993, -0.3263, 0.0704, -1.8101, -0.1853, 0.2315, -2.3163, -0.015, 0.0901]],
      [0, 0, 0.0206], [1.0172, 0.7018, 0], [1.34, 0.72, 0.38], [0.235, 0.215, 0.245], [1.22, 0.76, 0.48], [5.2, 2.3, 0.26]],
    [4.5, 1,
      [[0.0537, 0.0746, 0.1905, -0.0157, -0.0286, -0.0102, -0.0176, -0.0306, -0.0075],
        [0.1718, 0.3442, 0.7339, 0.1871, 0.3362, 0.2353, 0.2031, 0.3539, 0.2081],
        [0.9928, 0.4441, -0.6413, 1.5972, -0.031, -0.6869, 1.5753, -0.23, -0.4198],
        [-0.0609, -0.3356, 0.032, -1.1072, -0.2418, 0.3212, -1.5274, -0.1335, 0.1818]],
      [0.9076, 0, 0], [1.3192, 1.412, 0], [1.3097, 0.8357, 0.5008], [0.2721, 0.2656, 0.3071], [1.1584, 0.8316, 0.5755], [6.8411, 3.7762, 0.6245]],
    [7, 1,
      [[0.0486, 0.0763, 0.1878, -0.0123, -0.0223, -0.0292, -0.0131, -0.0232, -0.0234],
        [0.1644, 0.3388, 0.8408, 0.1481, 0.2679, 0.3892, 0.1559, 0.2743, 0.3338],
        [0.9117, 0.631, -0.454, 1.1338, 0.1693, -0.8278, 1.0985, 0.0688, -0.6485],
        [0.122, -0.3235, -0.1737, -0.3894, -0.2834, 0.3753, -0.5998, -0.3117, 0.2848]],
      [2.718, 0.5566, 0], [0.5123, 2.3883, 0], [1.28, 0.97, 0.66], [0.315, 0.328, 0.385], [1.1, 0.91, 0.69], [9, 6.2, 1.5]],
    [15, 1,
      [[0.0442, 0.0876, 0.2363, -0.0004, -0.0066, -0.0311, -0.0006, -0.0062, -0.0282],
        [0.1992, 0.4178, 0.9286, 0.0253, 0.1028, 0.3543, 0.0281, 0.0984, 0.3262],
        [0.564, 0.4667, 0.0309, 0.2994, 0.1936, -0.4978, 0.2583, 0.134, -0.5755],
        [0.355, 0.0405, -0.5132, 0.0787, -0.1538, 0.1835, 0.0567, -0.1827, 0.2634]],
      [0.8908, 0.7269, 0.0195], [3.9608, 3.7191, 1.7724], [1.2, 1.05, 0.85], [0.345, 0.38, 0.455], [0.96, 0.88, 0.75], [30, 24, 13]],
    [30, 1,
      [[0.0377, 0.0801, 0.2287, -0.0016, -0.0031, -0.0113, -0.0007, -0.0028, -0.0105],
        [0.1883, 0.4042, 0.8583, 0.0334, 0.068, 0.1824, 0.0263, 0.0561, 0.1523],
        [0.4426, 0.3863, 0.2664, 0.0798, 0.0684, -0.2013, 0.0794, 0.0696, -0.209],
        [0.5565, 0.3104, -0.3946, 0.0331, -0.0346, 0.0918, 0.002, -0.064, 0.1005]],
      [0.2723, 0.2492, 0.1555], [3.296, 3.4754, 3.1544], [1.15, 1.06, 0.93], [0.35, 0.394, 0.48], [0.93, 0.89, 0.82], [60, 54, 42]],
    [50, 1,
      [[0.031, 0.0653, 0.1819, -0.0007, -0.002, -0.0032, -0.0005, -0.0018, -0.0028],
        [0.125, 0.2686, 0.5817, 0.0126, 0.0328, 0.0555, 0.0117, 0.024, 0.0349],
        [0.5053, 0.6005, 0.7789, 0.0466, 0.0402, -0.0229, 0.0431, 0.0373, -0.0429],
        [0.5885, 0.2436, -0.5735, 0.0285, -0.0131, 0.017, -0.0102, -0.0416, 0.0274]],
      [0.3102, 0.3909, 0.5252], [2.9905, 3.1835, 3.0244], [1.09, 1.02, 0.91], [0.34, 0.388, 0.48], [0.91, 0.88, 0.82], [60, 56, 46]],
  ];
  const LAYER = [0, 2.5, 9, 32], GLOW = [40, 900];
  SK.DISC = 0.004654;        // half the width of the sun as we see it, radians (0.533 degrees across)
  SK.FAR = [330, 900];       // metres: how far off the ground goes over into the haze (two thirds of the way at this distance): by day, and with the sun on the horizon, when the air near by gives no light of its own
  SK.MIRROR = 0.82;          // the sky in glass and steel against the one that is drawn: as bright as the reference's at 40 degrees
  const STEP = { el: 4, way: 12, wait: 400 };   // the sky in the glass is drawn again when the sun went this far (degrees), and not sooner than this (ms)

  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lum = (r, g, b) => 0.2126 * r + 0.7152 * g + 0.0722 * b, smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const keys = SK.KEYS.map((k) => ({ el: k[0], v: [k[1]].concat(...k[2], ...k.slice(3)) })), now = new Float64Array(55);
  /* the numbers for a sun el degrees high, into now: 0 how bright, 1 the 36 of the clear sky, 37 the glows, 43 the clouds, 52 the disc */
  function read(el) {
    let i = 1; while (i < keys.length - 1 && el > keys[i].el) i++;
    const a = keys[i - 1], b = keys[i], k = clamp((el - a.el) / (b.el - a.el), 0, 1);
    for (let j = 0; j < 55; j++) now[j] = a.v[j] + (b.v[j] - a.v[j]) * k;
  }
  /* what a flat roof under the clear sky gets of it (each part of the sky counts as the sine of its height) */
  const SUMS = LAYER.map((k) => { let p = 0, q = 0; for (let i = 0; i < 400; i++) { const z = (i + 0.5) / 400, e = (2 * z * Math.exp(-k * z)) / 400; p += e; q += (e * (1 - z * z)) / 2; } return [p, q]; });
  function roof(el) {
    const e = (el * Math.PI) / 180, se = Math.sin(e), ce = Math.cos(e); let g = 0;
    for (let i = 0; i < 12; i++) { const z = (i + 0.5) / 12, r = Math.sqrt(1 - z * z); for (let j = 0; j < 12; j++) { const x = 1 / (1 + GLOW[0] * (1 - z * se - r * ce * Math.cos(((j + 0.5) / 12) * Math.PI))); g += (x * Math.sqrt(x) * z) / 72; } }
    const n = (2 / GLOW[1]) * 2 * Math.max(0, se);   // the narrow one: all of it is at the sun
    return [0, 1, 2].map((c) => SUMS.reduce((s, q, l) => s + now[1 + l * 9 + c] * q[0] + now[7 + l * 9 + c] * q[1], 0) + now[37 + c] * g + now[40 + c] * n);
  }

  /* ---------- the drawing ---------- */
  const G = (SK.GLSL = {});
  /* for whoever draws the ground: skyHaze(way) is the colour the sky has just over the horizon in the direction way (from the eye
     to the point, in the scene, any length), in linear scene light: before the tone curve. skyFar(m): how much of it a point
     m metres away has. Its uniforms: SK.horizonUniforms (put these very objects into the material: they follow the hour) */
  G.haze = `
    uniform vec3 skHaze[ 3 ]; uniform vec3 skGlow[ 2 ]; uniform vec3 skSun; uniform vec2 skWay;
    vec2 skyGlow( const in float c ) { vec2 x = 1.0 / ( 1.0 + vec2( ${GLOW[0]}.0, ${GLOW[1]}.0 ) * ( 1.0 - c ) ); return x * sqrt( x ); }
    vec3 skyHaze( const in vec3 way ) {
      vec2 h = way.xz / max( length( way.xz ), 1e-5 ), g = skyGlow( dot( h, skSun.xz ) ); float s = dot( h, skWay );
      return max( skHaze[ 0 ] + s * ( skHaze[ 1 ] + s * skHaze[ 2 ] ), vec3( 0.0 ) ) + g.x * skGlow[ 0 ] + g.y * skGlow[ 1 ];
    }
    uniform float skFar;
    float skyFar( const in float m ) { float x = m * skFar; return 1.0 - exp( - x * x ); }`;
  const AIR = `
    uniform vec3 skAir[ 12 ];
    vec3 skyAir( const in vec3 d ) {
      vec3 e = exp( d.y * vec3( - ${LAYER[1].toFixed(1)}, - ${LAYER[2].toFixed(1)}, - ${LAYER[3].toFixed(1)} ) ); float s = dot( d.xz, skWay ); vec2 g = skyGlow( dot( d, skSun ) );
      vec3 a = skAir[ 0 ] + e.x * skAir[ 3 ] + e.y * skAir[ 6 ] + e.z * skAir[ 9 ], b = skAir[ 1 ] + e.x * skAir[ 4 ] + e.y * skAir[ 7 ] + e.z * skAir[ 10 ], c = skAir[ 2 ] + e.x * skAir[ 5 ] + e.y * skAir[ 8 ] + e.z * skAir[ 11 ];
      return max( a + s * ( b + s * c ), vec3( 0.0 ) ) + g.x * skGlow[ 0 ] + g.y * skGlow[ 1 ];
    }`;
  /* the clouds: two sheets over the site, each cut out of the noise picture: threads high up, a few heaps lower. Both get flatter
     and paler towards the horizon and are gone in the haze. The light on a heap: its large shape here against the same shape a
     step towards the sun, as the eye sees that way (l; up on the screen is nearer in the sheet). A third look at the same noise,
     finer, frays both. Threads are where no heaps are. None stands before the sun (open): the house has the light of a clear sky. Four reads */
  const CLOUDS = `
    uniform sampler2D skNoise; uniform vec3 skCloud[ 3 ]; uniform vec2 skDrift;
    vec3 skyClouds( const in vec3 d, const in vec3 air, const in float much ) {
      float y = d.y, h = max( length( d.xz ), 1e-4 ), c = dot( d, skSun ), near = 1.0 / ( 1.0 + 9.0 * ( 1.0 - c ) ), far = exp( - 7.0 * y ), open = much * ( 1.0 - 1.0 / ( 1.0 + 300.0 * ( 1.0 - c ) ) ); vec2 r = d.xz / h;
      vec2 q = vec2( d.x * 0.92 - d.z * 0.39, d.x * 0.39 + d.z * 0.92 ) * ( 0.125 / ( y + 0.12 ) ), p = d.xz * ( 0.44 / ( y + 0.3 ) ) + skDrift + vec2( 0.37, 0.42 );
      vec2 l = skSun.xz - r * ( dot( r, skSun.xz ) * ( 1.0 - y ) + h * skSun.y );
      vec4 t3 = texture2D( skNoise, q + skDrift * 0.6 + vec2( 0.85, 0.68 ) ), t1 = texture2D( skNoise, p ), t4 = texture2D( skNoise, p * 3.7 + vec2( 0.2, 0.6 ) ); float a2 = texture2D( skNoise, p + l * 0.034 ).a;
      float a = smoothstep( 0.52, 1.07, 0.76 * t3.g + 0.24 * t4.g + 0.55 * ( 0.45 - t3.b ) ) * 0.55 * open * smoothstep( 0.02, 0.22, y );
      vec3 o = mix( air, mix( skCloud[ 2 ] * ( 0.72 + 0.5 * near ) + 0.3 * skCloud[ 1 ], air, 0.5 * far ), a );
      float n = t1.r + 0.3 * ( t4.r - 0.55 ) + 1.05 * ( t3.b - 0.5 ) - 0.87, thick = clamp( n / 0.55, 0.0, 1.0 ), lit = clamp( 0.7 + 1.9 * ( t1.a - a2 ) - 0.3 * thick, 0.0, 1.0 );
      vec3 heap = skCloud[ 1 ] * ( 1.05 - 0.25 * thick ) * ( 1.0 + 0.4 * near ) + skCloud[ 0 ] * ( lit * ( 0.8 - 0.1 * c ) + ( 0.62 - 0.32 * thick ) * near );
      return mix( o, mix( heap, air, 0.75 * far ), smoothstep( 0.0, 0.3, n ) * 0.9 * open * ( 1.0 - 0.35 * near ) * smoothstep( 0.02, 0.1, y ) );
    }`;
  /* the noise both are cut out of, drawn once, on the graphics chip, 512 by 512, the same on every phone (whole numbers only in
     its dice). Red: a heap with all its lumps; alpha: its large shape alone; green: threads; blue: where there are any */
  const NOISE = `
    varying vec2 vAt;
    uvec2 dice( uvec2 v ) { v = v * 1664525u + 1013904223u; v.x += v.y * 1664525u; v.y += v.x * 1664525u; v ^= v >> 16u; v.x += v.y * 1664525u; v.y += v.x * 1664525u; v ^= v >> 16u; return v; }
    vec2 roll( ivec2 c, ivec2 n, int k ) { return vec2( dice( uvec2( ( c + n ) % n + k * ivec2( 57, 131 ) ) ) ) / 4294967295.0; }
    float lean( ivec2 c, ivec2 o, ivec2 n, int k, vec2 f ) { return dot( roll( c + o, n, k ) * 2.0 - 1.0, f - vec2( o ) ); }
    float wave( vec2 x, ivec2 n, int k ) {
      vec2 p = fract( x ) * vec2( n ), i = floor( p ), f = p - i, u = f * f * f * ( f * ( f * 6.0 - 15.0 ) + 10.0 ); ivec2 c = ivec2( i );
      return mix( mix( lean( c, ivec2( 0 ), n, k, f ), lean( c, ivec2( 1, 0 ), n, k, f ), u.x ), mix( lean( c, ivec2( 0, 1 ), n, k, f ), lean( c, ivec2( 1 ), n, k, f ), u.x ), u.y );
    }
    float waves( vec2 x, ivec2 n, int k, int many, float less ) { float s = 0.0, a = 1.0; for ( int i = 0; i < many; i ++ ) { s += a * wave( x, n, k + i ); n *= 2; a *= less; } return s; }
    float lumps( vec2 x, int m, int k ) {
      ivec2 n = ivec2( m ); vec2 p = fract( x ) * float( m ), i = floor( p ), f = p - i; float d = 1.0;
      for ( int a = - 1; a < 2; a ++ ) for ( int b = - 1; b < 2; b ++ ) { vec2 q = vec2( a, b ) + roll( ivec2( i ) + ivec2( a, b ), n, k ) - f; d = min( d, dot( q, q ) ); }
      return 1.0 - sqrt( d );
    }
    void main() {
      vec2 x = vAt, w = x + 0.035 * vec2( waves( x, ivec2( 5 ), 11, 2, 0.5 ), waves( x, ivec2( 5 ), 15, 2, 0.5 ) );
      float big = waves( w, ivec2( 8 ), 1, 2, 0.5 ), l = lumps( w, 14, 21 ) - 0.52;
      float heap = 0.5 + 0.95 * ( big + 0.3 * waves( w, ivec2( 32 ), 3, 4, 0.62 ) ) + 0.55 * l + 0.3 * ( lumps( w, 28, 22 ) - 0.52 ) + 0.19 * ( lumps( w, 56, 23 ) - 0.52 );
      vec2 v = x + vec2( 0.12, 0.06 ) * vec2( waves( x, ivec2( 3 ), 31, 3, 0.5 ), waves( x, ivec2( 3 ), 41, 3, 0.5 ) );
      gl_FragColor = vec4( heap, 0.5 + 1.45 * waves( v, ivec2( 3, 15 ), 51, 5, 0.56 ), 0.5 + 1.3 * waves( x, ivec2( 4 ), 61, 3, 0.5 ), 0.5 + 0.95 * big + 0.72 * l );
    }`;
  const FULL = 'varying vec2 vAt; void main() { vAt = position.xy * 0.5 + 0.5; gl_Position = vec4( position.xy, 0.0, 1.0 ); }';

  /* what the drawings share: every object here is one for all of them */
  const vecs = (n) => Array.from({ length: n }, () => new T.Vector3());
  let U = null, S = null, seen = null, last = -1e9, timer = 0, onPaper = false, sunEl = 40;
  function uniforms() {
    U = { skAir: { value: vecs(12) }, skHaze: { value: vecs(3) }, skGlow: { value: vecs(2) }, skSun: { value: new T.Vector3(0, 0.64, 0.77) }, skWay: { value: new T.Vector2(0, 1) }, skCloud: { value: vecs(3) }, skDisc: { value: new T.Vector3() }, skDrift: { value: new T.Vector2() }, skFar: { value: 1 / SK.FAR[0] }, skGround: { value: new T.Vector3() }, skNoise: { value: null }, skDiv: { value: new T.Vector3(1, 1, 1) } };
    SK.horizonUniforms = { skHaze: U.skHaze, skGlow: U.skGlow, skSun: U.skSun, skWay: U.skWay, skFar: U.skFar };
  }

  SK.make = function (o) {
    if (!U) uniforms();
    const tri = new T.BufferGeometry(); tri.setAttribute('position', new T.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
    const pass = (body, more) => { const x = new T.Mesh(tri, new T.ShaderMaterial(Object.assign({ uniforms: U, vertexShader: FULL, fragmentShader: body, depthTest: false, depthWrite: false, blending: T.NoBlending, toneMapped: false }, more || {}))); x.frustumCulled = false; x.raycast = () => {}; return x; };
    // the sky itself: one triangle over the whole picture, behind everything. Under the horizon it is a few sums: no cloud is looked up there
    const mesh = pass(G.haze + AIR + CLOUDS + `
      uniform vec3 skDisc; uniform vec3 skGround; varying vec3 vWay;
      void main() {
        vec3 d = normalize( vWay ), c; float w = length( d - skSun ), e = max( fwidth( w ), 1e-5 ), r = ${SK.DISC.toFixed(6)};
        if ( d.y > 0.0 ) {
          c = skyClouds( d, skyAir( d ), 1.0 );
          // the disc of the sun: its rim darker than its middle, its edge one point of the screen wide
          if ( w < r + e ) c = mix( c, max( c, skDisc * ( 0.55 + 0.45 * sqrt( max( 0.0, 1.0 - w * w / ( r * r ) ) ) ) ), clamp( ( r - w ) / e + 0.5, 0.0, 1.0 ) );
        } else c = mix( skyHaze( d ), skGround, smoothstep( 0.08, 0.5, - d.y ) );
        gl_FragColor = vec4( c, 1.0 );
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        // half a step of the screen, up or down, in a fixed pattern: no bands
        gl_FragColor.rgb += ( fract( 52.9829189 * fract( dot( gl_FragCoord.xy, vec2( 0.06711056, 0.00583715 ) ) ) ) - 0.5 ) / 255.0;
      }`, { toneMapped: true, vertexShader: `
      varying vec3 vWay;
      void main() {
        vec3 v = isOrthographic ? vec3( 0.0, 0.0, - 1.0 ) : vec3( ( position.x + projectionMatrix[ 2 ][ 0 ] ) / projectionMatrix[ 0 ][ 0 ], ( position.y + projectionMatrix[ 2 ][ 1 ] ) / projectionMatrix[ 1 ][ 1 ], - 1.0 );
        vWay = v * mat3( viewMatrix );
        gl_Position = vec4( position.xy, 1.0, 1.0 );
      }` });
    mesh.renderOrder = -1000; mesh.castShadow = mesh.receiveShadow = false; mesh.matrixAutoUpdate = false; mesh.visible = !onPaper;
    mesh.userData = { decor: true, nobake: true, noocc: true };
    // the sky as glass and steel show it: all round, the sun over +z (light.js turns it to where the sun is), without the sun's disc
    const mirror = pass(G.haze + AIR + CLOUDS + `
      uniform vec3 skGround; uniform vec3 skDiv; varying vec2 vAt;
      void main() {
        float a = ( vAt.x - 0.5 ) * ${(2 * Math.PI).toFixed(6)}, b = ( vAt.y - 0.5 ) * ${Math.PI.toFixed(6)}; vec3 e = vec3( cos( b ) * cos( a ), sin( b ), cos( b ) * sin( a ) );
        vec3 d = vec3( e.x * skWay.y + e.z * skWay.x, e.y, e.z * skWay.y - e.x * skWay.x );
        // a little less blue than the drawn one, as blue as the light it gives; its clouds faint, so that no panel looks stained
        vec3 c = d.y > 0.0 ? skyClouds( d, skyAir( d ), 0.4 ) : skyHaze( d ); c = mix( c, vec3( dot( c, vec3( 0.2126, 0.7152, 0.0722 ) ) ), 0.3 ) * ${SK.MIRROR.toFixed(3)};
        // by day the sky of the website's picture (light.js, SKY): less blue than the drawn one, so that the glass is a clear navy and no lavender
        float z = max( d.y, 0.0 ), w = acos( clamp( dot( d, skSun ), - 1.0, 1.0 ) ), day = smoothstep( 0.20, 0.50, skSun.y );
        vec3 n = vec3( ${(RP.look.light && RP.look.light.SKY ? RP.look.light.SKY : [[0.1, 0, 1, 0, 1, 0, 1, 0, 1], [0.14, 0, 1, 0, 1, 0, 1, 0, 1], [0.2, 0, 1, 0, 1, 0, 1, 0, 1]]).map((p) => `${p[0].toFixed(4)} + ${p[1].toFixed(4)} * exp( ${(-p[2]).toFixed(3)} * z ) + ${p[3].toFixed(4)} * exp( ${(-p[4]).toFixed(3)} * z ) + ${p[5].toFixed(4)} * exp( ${(-p[6]).toFixed(3)} * w ) + ${p[7].toFixed(4)} * exp( ${(-p[8]).toFixed(3)} * w * w )`).join(', ')} );
        c = mix( c * skDiv, n, day );
        gl_FragColor = vec4( mix( skGround * skDiv, c, clamp( 1.0 + d.y / 0.06, 0.0, 1.0 ) ), 1.0 );
      }`);
    S = { scene: o.scene, renderer: o.renderer, request: o.request || (() => {}), glass: o.glass || null, mesh, mirror, noise: pass(NOISE), eye: new T.Camera(), back: new T.Color(), cloth: new T.Color() };
    if (o.dome) o.dome.visible = false;
    // unseen: only glass and steel show it, and the walls take its light; behind the site is what look/ground.js has there
    S.unseen = !!o.unseen; if (!S.unseen) o.scene.add(mesh);
    targets();
    const el = o.renderer.domElement;
    el.addEventListener('webglcontextlost', () => { clearTimeout(timer); timer = 0; S.lost = true; }, false);
    // the phone gave the drawing back: scene.js has put the plain picture of light.js into the glass; ours goes in again
    el.addEventListener('webglcontextrestored', () => { S.lost = false; targets(); if (seen) { seen = null; reflect(); } }, false);
    back();
  };
  const away = (f) => { const R = S.renderer, t = R.getRenderTarget(), a = R.getActiveCubeFace(), b = R.getActiveMipmapLevel(); try { f(R); } finally { R.setRenderTarget(t, a, b); } };
  function targets() {
    S.sheet = new T.WebGLRenderTarget(512, 512, { depthBuffer: false, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter, magFilter: T.LinearFilter, wrapS: T.RepeatWrapping, wrapT: T.RepeatWrapping });
    S.round = new T.WebGLRenderTarget(256, 128, { type: T.HalfFloatType, depthBuffer: false, minFilter: T.LinearFilter, magFilter: T.LinearFilter, wrapS: T.RepeatWrapping });
    S.round.texture.mapping = T.EquirectangularReflectionMapping;
    S.pm = new T.PMREMGenerator(S.renderer); S.kept = null;
    away((R) => { R.setRenderTarget(S.sheet); R.render(S.noise, S.eye); });
    U.skNoise.value = S.sheet.texture;
  }

  /* the sky in glass and steel, for the sun as it stands now. It goes into the same picture every time, so no material needs to
     hear of it; as large as the one of light.js (64 a side of the cube), so none is compiled again */
  function reflect() {
    clearTimeout(timer); timer = 0;
    if (!S || S.lost || !S.glass || S.dull) return;
    const t0 = performance.now(), was = S.kept;
    try {
      away((R) => { R.setRenderTarget(S.round); R.render(S.mirror, S.eye); S.kept = S.pm.fromEquirectangular(S.round.texture, S.kept); });
      if (S.kept !== was) S.glass(S.kept.texture);
    } catch (e) { S.dull = true; console.log('ROOFAPP error look sky ' + (e && e.message)); }
    seen = { el: sunEl, x: U.skWay.value.x, z: U.skWay.value.y }; last = performance.now();
    SK.stats = { drawn: ((SK.stats && SK.stats.drawn) || 0) + 1, ms: Math.round((last - t0) * 10) / 10 };
  }
  /* how far the sun went since: [its height, its way round], degrees */
  const gone = () => { const w = U.skWay.value; return [Math.abs(sunEl - seen.el), (Math.acos(clamp(w.x * seen.x + w.y * seen.z, -1, 1)) * 180) / Math.PI]; };

  /* the hour is another. el: the height of the sun in degrees; dir: towards it, in the scene; light: light.js at(el) */
  SK.set = function (o) {
    if (!S) return;
    const d = o.dir, h = Math.hypot(d.x, d.z), L = o.light, set = (v, i, k) => v.set(now[i] * k, now[i + 1] * k, now[i + 2] * k);
    sunEl = o.el; read(sunEl);
    U.skSun.value.set(d.x, d.y, d.z).normalize(); if (h > 0.02) U.skWay.value.set(d.x / h, d.z / h);
    // as bright as the light it gives, whatever light.js says of the hour
    const m = roof(sunEl), k = (L ? clamp((now[0] * lum(...L.sky)) / lum(...m), 0.5, 3) : 1) / ((L && L.hold) || 1);   // hold: the camera is opened for the house at dusk, the sky held back
    for (let i = 0; i < 12; i++) set(U.skAir.value[i], 1 + i * 3, k);
    for (let i = 0; i < 3; i++) { const v = U.skHaze.value[i].set(0, 0, 0); for (let l = 0; l < 4; l++) v.add(U.skAir.value[l * 3 + i]); set(U.skCloud.value[i], 43 + i * 3, k); }
    set(U.skGlow.value[0], 37, k); set(U.skGlow.value[1], 40, k); set(U.skDisc.value, 52, 1);
    U.skFar.value = 1 / (SK.FAR[1] + (SK.FAR[0] - SK.FAR[1]) * smooth(0, 12, sunEl));
    if (L) U.skGround.value.set(...L.ground); else U.skGround.value.set(0.108, 0.102, 0.093);
    // the clouds go slowly the other way than the sun: a hand's width over the day, and the same place at the same hour
    U.skDrift.value.set(d.x * 0.1, d.z * 0.1);
    // light.js shows the picture in the glass times the sky's light now against that of noon (skyShown): ours is kept divided by that, so that the glass shows this very sky, and goes on with the light between two drawings
    const T0 = RP.look.light && RP.look.light.TABLE, dim = 0.5 + 0.5 * smooth(-0.03, 0.2, U.skSun.value.y);
    if (L && T0) { const noon = RP.look.light.at(T0[11][0]).sky; U.skDiv.value.set(...L.sky.map((v, c) => noon[c] / (v * dim))); }
    SK.scale = k;
    back();
    // while a finger moves the hour: a new picture in the glass every few degrees; the exact one when it rests
    if (!seen) { reflect(); return; }
    const [a, b] = gone();
    if ((a > STEP.el || b > STEP.way) && performance.now() - last > STEP.wait) reflect();
    else if (a > 0.3 || b > 1) { clearTimeout(timer); timer = setTimeout(() => { if (!S.lost) { reflect(); S.request(); } }, STEP.wait); }
  };
  /* for a picture that is kept: the glass shows the sky of exactly this hour */
  SK.finish = function () { if (S && seen) { const [a, b] = gone(); if (a > 0.3 || b > 1) reflect(); } };

  /* what is behind the sky: on paper a light, even ground as look/ground.js has it; else the mean of the haze (always covered) */
  function back() {
    if (S.unseen) return;
    const g = RP.look.ground, p = (g && g.N && g.N.paper) || [246, 244, 239];
    if (onPaper) S.scene.background = S.cloth.setRGB(p[0] / 255, p[1] / 255, p[2] / 255, T.SRGBColorSpace);
    else { const c = SK.horizon(); S.scene.background = S.back.setRGB(c[0], c[1], c[2]); }
  }
  SK.paper = function (on) { onPaper = !!on; if (!S) return; S.mesh.visible = !onPaper; back(); };

  /* the clear sky in a direction of the scene (a unit vector, y up), linear scene light, as the shader has it */
  SK.air = function (x, y, z) {
    if (!U || !now[0]) return [0.5, 0.5, 0.5];   // no hour yet
    const s = x * U.skWay.value.x + z * U.skWay.value.y, w = U.skSun.value, c = x * w.x + y * w.y + z * w.z, e = LAYER.map((k) => Math.exp(-k * Math.max(0, y))), g = GLOW.map((k) => Math.pow(1 / (1 + k * (1 - c)), 1.5)), v = U.skAir.value, q = U.skGlow.value;
    return ['x', 'y', 'z'].map((n) => Math.max(0, e.reduce((t, f, l) => t + f * (v[l * 3][n] + s * (v[l * 3 + 1][n] + s * v[l * 3 + 2][n])), 0)) + g[0] * q[0][n] + g[1] * q[1][n]);
  };
  /* the haze where the ground meets the sky, linear scene light (before the tone curve). way: { x, z } in the scene, or degrees
     from the plan's north towards its east; none: the mean all round */
  SK.horizon = function (way) {
    if (way == null) { const s = [0, 0, 0]; for (let i = 0; i < 16; i++) SK.horizon(i * 22.5).forEach((v, c) => { s[c] += v / 16; }); return s; }
    const a = typeof way === 'number' ? [Math.sin((way * Math.PI) / 180), -Math.cos((way * Math.PI) / 180)] : [way.x, way.z], l = Math.hypot(a[0], a[1]) || 1;
    return SK.air(a[0] / l, 0, a[1] / l);
  };
  if (T && T.Vector2) uniforms();   // there from the start: the ground is made before the sky and may take them at once
})(typeof globalThis !== 'undefined' ? globalThis : this);

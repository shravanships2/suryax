/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved.
   Developed by Shravan Chaudhary for ST Green Energy, Agra. Proprietary software:
   not for copying or redistribution without his written permission. */
/* 6.21.0, the look, second brief (docs/look/brief.md): the doors and the gates. Each stands IN its wall: a real opening
   of the plan's size and place (holes), the sides of the wall round it, a frame with its stop, a leaf with its true
   thickness on true hinges, handle and lock, and behind it a room in the shade: a hall, the stair room as the plan has
   it, the start of the porch behind a gate. Our front door is teak, the stair room's a walnut laminate in a dark bronze
   frame, a gate dark bronze steel with timber slats and bars over them.
   A leaf is a group of its own that turns about its hinge line: moving it is one transform, no geometry is made. All of
   it is drawn with one material (joinery): what it is (wood, paint, steel, glass) is read from one small drawn picture.
   For the eye only: the plan, the engine and the shade do not know any of it. */
(function (root) {
  const RP = root.RP || (root.RP = {}), T = root.THREE;
  RP.look = RP.look || {};
  const DR = (RP.look.doors = {});

  /* ---------- the numbers: mm, degrees, thousandths of a second ----------
     set: how deep the frame stands in the wall, face: how wide it is beside the leaf, stop: what it is wider where the leaf
     shuts against it, deep: its depth, foot: from the floor to the leaf, sill: the stone under it */
  const N = (DR.N = {
    wall: 230, room: 140,                                    // how thick a wall is drawn: a house's, a stair room's
    front: { set: 55, face: 65, stop: 13, deep: 112, leaf: 38, gap: 3, foot: 27, sill: 22, edge: 6 },
    stair: { set: 35, face: 48, stop: 13, deep: 92, leaf: 35, gap: 4, foot: 27, sill: 25, edge: 2.5 },
    gate: { set: 50, post: 60, gap: 12, meet: 8, foot: 45, head: 22, bar: 50, deep: 40, slat: 118, line: 9, rods: 108 },
    step: { out: 600, past: 300, slab: 32, nose: 18 },       // the low step before the front door: as wide and as deep as before
    open: { out: 90, in: 88, gate: 88 }, lever: 25,
    time: { door: 820, gate: 1250, second: 120, latch: 90, lever: 150 },
  });
  /* the colours, linear: what the paint is (as in palette.js) */
  const C = (DR.C = {
    teak: [0.086, 0.054, 0.036], walnut: [0.084, 0.054, 0.038], slat: [0.092, 0.060, 0.041], iron: [0.052, 0.043, 0.037],
    brass: [0.58, 0.45, 0.27], steel: [0.60, 0.605, 0.61], dark: [0.018, 0.017, 0.016], stone: [0.42, 0.405, 0.375], glass: [0.045, 0.060, 0.070],
    plaster: [0.57, 0.55, 0.505], ceiling: [0.66, 0.65, 0.62], tile: [0.47, 0.45, 0.41], paver: [0.36, 0.345, 0.32], skirt: [0.27, 0.25, 0.225], art: [0.30, 0.31, 0.27], inner: [0.43, 0.41, 0.37],
    theirs: [[0.086, 0.086, 0.086], [0.098, 0.079, 0.063], [0.104, 0.086, 0.070]], theirFrame: [0.075, 0.074, 0.072],
  });

  /* ---------- the picture and the material ----------
     512 by 512 points, a metre high: teak in the left half (its grain runs upwards and repeats), a floor tile of 600 beside it, and
     plain white on the right, where paint, steel, plaster and glass are read. The colour comes from the corners of a face; a
     second, tiny picture says how rough each part is and whether it is metal */
  const clock = () => (root.performance && root.performance.now ? root.performance.now() : Date.now());
  const SPOT = { paint: 456 / 512, metal: 472 / 512, matte: 488 / 512, glass: 504 / 512 };
  let made = null;
  function atlas(K) {
    if (made) return made;
    const t0 = clock(), n = 512, d = new Uint8Array(n * n * 4).fill(255), r = K.seeded(4711), enc = (v) => Math.round(255 * (v <= 0 ? 0 : v >= 1 ? 1 : v <= 0.0031308 ? v * 12.92 : 1.055 * Math.pow(v, 1 / 2.4) - 0.055));
    const ENC = new Uint8Array(1025); for (let i = 0; i <= 1024; i++) ENC[i] = enc(i / 1024);
    const put = (i, a, b, c) => { d[i] = ENC[a <= 0 ? 0 : a >= 1 ? 1024 : (a * 1024) | 0]; d[i + 1] = ENC[b <= 0 ? 0 : b >= 1 ? 1024 : (b * 1024) | 0]; d[i + 2] = ENC[c <= 0 ? 0 : c >= 1 ? 1024 : (c * 1024) | 0]; };
    // soft noise over a net of a by b points that closes on itself
    const net = (a, b) => {
      const g = Float32Array.from({ length: a * b }, () => r() * 2 - 1), s = (t) => t * t * (3 - 2 * t);
      const f = (u, v) => { const x = (u - Math.floor(u)) * a, y = (v - Math.floor(v)) * b, i = Math.floor(x) % a, j = Math.floor(y) % b, p = s(x - Math.floor(x)), q = s(y - Math.floor(y)), i1 = (i + 1) % a, j1 = (j + 1) % b; return (g[j * a + i] * (1 - p) + g[j * a + i1] * p) * (1 - q) + (g[j1 * a + i] * (1 - p) + g[j1 * a + i1] * p) * q; };
      f.g = g; return f;
    };
    const bend = net(3, 2), wave = net(6, 4), ring = net(13, 1), fine = net(37, 1), hair = net(120, 8), cloud = net(3, 3), lean = (u, v) => 0.034 * bend(u, v) + 0.008 * wave(u, v);
    // the rings across the board once, and how the grain leans on every eighth point: the rest is between them
    const rings = Float32Array.from({ length: 2048 }, (_, i) => 0.40 * Math.pow(0.5 + 0.5 * (0.68 * ring(i / 2048, 0) + 0.32 * fine(i / 2048, 0)), 1.5));
    const gx = 33, gy = 65, LN = new Float32Array(gx * gy), CL = new Float32Array(gx * gy);
    for (let j = 0; j < gy; j++) for (let i = 0; i < gx; i++) { LN[j * gx + i] = lean(i / 32.001, j / 64); CL[j * gx + i] = 0.05 * cloud(i / 32.001, j / 64) + 0.025; }
    const pore = new Float32Array(256 * n), HR = new Float32Array(121);
    // the open pores of teak: short dark strokes along the grain
    for (let i = 0; i < 1500; i++) { const u = r(), y0 = Math.floor(r() * n), l = 7 + Math.floor(r() * 26), k = 0.05 + 0.13 * r(), q = lean(u, y0 / n), q1 = lean(u, (y0 + l) / n); for (let y = y0; y < y0 + l; y++) { const x = Math.floor((u - q - ((q1 - q) * (y - y0)) / l) * 256); if (x >= 0 && x < 256) pore[(y % n) * 256 + x] = Math.max(pore[(y % n) * 256 + x], k); } }
    for (let y = 0; y < n; y++) {
      const fj = y / 8, j = Math.floor(fj), q = fj - j, hj = y >> 6, ht = (y & 63) / 64, hq = ht * ht * (3 - 2 * ht);
      for (let i = 0; i < 120; i++) HR[i] = 0.025 * (hair.g[hj * 120 + i] * (1 - hq) + hair.g[((hj + 1) & 7) * 120 + i] * hq);
      HR[120] = HR[0];
      for (let x = 0; x < 256; x++) {
        const fi = x / 8, i = Math.floor(fi), p = fi - i, a = j * gx + i, b = a + gx, w0 = (1 - p) * (1 - q), w1 = p * (1 - q), w2 = (1 - p) * q, w3 = p * q;
        const u0 = x / 256 + LN[a] * w0 + LN[a + 1] * w1 + LN[b] * w2 + LN[b + 1] * w3, u = u0 - Math.floor(u0), h = u * 120, hi = Math.floor(h), hp = h - hi;
        const k = Math.max(0, rings[Math.floor(u * 2048) & 2047] + HR[hi] * (1 - hp) + HR[hi + 1] * hp + CL[a] * w0 + CL[a + 1] * w1 + CL[b] * w2 + CL[b + 1] * w3 + pore[y * 256 + x]);
        put((y * n + x) * 4, 1 - 0.50 * k, 1 - 0.62 * k, 1 - 0.72 * k);   // calm: the grain is seen from near, from far it is one brown
      }
      if (y > 127) d.copyWithin((y * n + 256) * 4, ((y - 128) * n + 256) * 4, ((y - 128) * n + 384) * 4);
      else for (let x = 256; x < 384; x++) { const a = x - 256, e = Math.min(a, y, 127 - a, 127 - y), l = (e < 1 ? 0.66 : e < 2 ? 0.90 : 1) * (0.975 + 0.025 * wave(a / 128, y / 128)); put((y * n + x) * 4, l, l, l); }
    }
    const map = new T.DataTexture(d, n, n, T.RGBAFormat, T.UnsignedByteType);
    map.colorSpace = T.SRGBColorSpace; map.wrapT = T.RepeatWrapping; map.minFilter = T.LinearMipmapLinearFilter; map.magFilter = T.LinearFilter; map.generateMipmaps = true; map.anisotropy = K.aniso(); map.needsUpdate = true;
    const f = new Uint8Array(64 * 4), set = (a, b, rough, metal) => { for (let i = a; i < b; i++) f.set([255, Math.round(rough * 255), Math.round(metal * 255), 255], i * 4); };
    set(0, 32, 0.50, 0); set(32, 56, 0.45, 0); set(56, 58, 0.44, 0); set(58, 60, 0.36, 1); set(60, 62, 0.92, 0); set(62, 64, 0.07, 0);
    const fin = new T.DataTexture(f, 64, 1, T.RGBAFormat, T.UnsignedByteType); fin.needsUpdate = true;
    DR.stats = { picture: Math.round(clock() - t0) };
    return (made = { map, fin });
  }
  /* the light of the sky is counted for a leaf that is shut (bake.js). A leaf that turns takes over, with its angle, the light it
     has when it stands open (openLight, worked out where it is made): in a hall it grows dark, on the roof its back grows
     light. The angle is read from the way the leaf stands (shutWay: the way it stands shut): nothing is told to the material.
     A room behind an opening has only that light, all the time (shutWay 9): bake.js counts too few directions that find a door, and
     gives a corner that sees neither sky nor land the light of a point inside a wall */
  function joinery(K) {
    const m = K.mat('door:joinery', () => K.std('#FFFFFF', { vertexColors: true }));
    if (m.userData.doors) return m;
    const t = atlas(K), was = m.onBeforeCompile;
    m.userData.doors = true; m.vertexColors = true; m.color.setRGB(1, 1, 1);
    m.map = t.map; m.roughnessMap = m.metalnessMap = t.fin; m.roughness = m.metalness = 1;
    m.onBeforeCompile = (s, R) => {
      if (was) was.call(m, s, R);
      s.vertexShader = 'attribute vec3 openLight; attribute vec2 shutWay; varying vec4 vOpenLight;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
        { vec2 way = ( modelMatrix * vec4( 1.0, 0.0, 0.0, 0.0 ) ).xz;
          vOpenLight = vec4( openLight, shutWay.x > 4.0 ? 1.0 : dot( shutWay, shutWay ) > 0.5 ? clamp( acos( clamp( dot( normalize( way ), shutWay ), - 1.0, 1.0 ) ) * 0.63662, 0.0, 1.0 ) : 0.0 ); }`);
      s.fragmentShader = 'varying vec4 vOpenLight;\n' + s.fragmentShader.replace('#include <lights_fragment_maps>', `#include <lights_fragment_maps>
        #if defined( RE_IndirectDiffuse ) && NUM_HEMI_LIGHTS > 0
          if ( vOpenLight.w > 0.004 ) {
            irradiance = mix( irradiance, vOpenLight.x * hemisphereLights[ 0 ].skyColor + vOpenLight.y * hemisphereLights[ 0 ].groundColor + vOpenLight.z * ambientLightColor, vOpenLight.w );
            #ifdef USE_LIGHTMAP
              skySeen = mix( skySeen, clamp( vOpenLight.x + 0.35 * vOpenLight.y, 0.0, 1.0 ), vOpenLight.w );
            #endif
          }
        #endif`);
    };
    m.customProgramCacheKey = () => 'joinery';
    if (RP.look.palette && RP.look.palette.lift) RP.look.palette.lift(m, 0.45);
    m.needsUpdate = true;
    return m;
  }

  /* ---------- faces ----------
     A part gathers faces. Corners in mm: x along the wall (seen from outside to the right), y up, z out of the wall. With a wall e they
     are put in their place on the site at once; without (a leaf) they stay round the hinge line. at: moved by so much first */
  // lit: what openLight a corner gets by its place and its direction; room: this part has faces with such a light and faces without
  const part = (e, room) => ({ e: e || null, at: null, lit: null, way: null, room: !!room, pos: [], nor: [], uv: [], col: [], open: [], shut: [] });
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], more = (a, b, k) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = (v) => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
  const OTHER = [[1, 2], [0, 2], [0, 1]], part1 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
  // what a face is made of. plain: paint, metal, matte, glass in one colour; metres: a material of the scene, its texture in metres
  const plain = (k, c, t) => ({ k, c: t ? c.map((v) => v * t) : c }), METRES = { k: 'metres' };
  /* a piece of wood from lo to hi, its grain along axis g: its own place in the picture and its own tone, as boards have */
  function grain(c, g, lo, hi, r) {
    const [a, b] = OTHER[g], span = Math.abs(hi[a] - lo[a]) + Math.abs(hi[b] - lo[b]), s = Math.min(1, 460 / Math.max(1, span)), t = 0.92 + 0.16 * r();
    return { k: 'teak', c: c.map((v) => v * t), g, s, a0: Math.min(lo[a], hi[a]) + Math.min(lo[b], hi[b]), u: 14 + r() * (460 - span * s), v: r() };
  }
  function uvOf(F, p, n) {
    if (F.k === 'teak') { const [a, b] = OTHER[F.g]; return [(F.u + (p[a] + p[b] - F.a0) * F.s) / 1000, p[F.g] / 1000 + F.v]; }
    if (F.k === 'tile') return [0.501 + 0.248 * part1((p[0] - F.x) / F.size), 0.001 + 0.248 * part1((p[2] - F.z) / F.size)];
    if (F.k === 'metres') return Math.abs(n[0]) > 0.7 ? [p[2] / 1000, p[1] / 1000] : Math.abs(n[1]) > 0.7 ? [p[0] / 1000, p[2] / 1000] : [p[0] / 1000, p[1] / 1000];
    return [SPOT[F.k], 0.5];
  }
  function push(B, p, n, F) {
    const q = B.at ? more(p, B.at, 1) : p, e = B.e, t = uvOf(F, p, n);
    if (e) {
      B.pos.push((e.a[0] + e.d[0] * q[0] + e.n[0] * q[2]) / 1000, q[1] / 1000, -(e.a[1] + e.d[1] * q[0] + e.n[1] * q[2]) / 1000);
      B.nor.push(e.d[0] * n[0] + e.n[0] * n[2], n[1], -(e.d[1] * n[0] + e.n[1] * n[2]));
    } else { B.pos.push(q[0] / 1000, q[1] / 1000, q[2] / 1000); B.nor.push(n[0], n[1], n[2]); }
    B.uv.push(t[0], t[1]);
    if (F.c) B.col.push(F.c[0], F.c[1], F.c[2]);
    if (B.lit) { const l = B.lit(q, n); B.open.push(l[0], l[1], l[2]); B.shut.push(B.way[0], B.way[1]); } else if (B.room) { B.open.push(0, 0, 0); B.shut.push(0, 0); }
  }
  /* a flat face that looks to `way`; round: the directions at its corners where it is a piece of something round */
  function poly(B, pts, way, F, round) {
    let n = pts.length > 3 ? cross(sub(pts[2], pts[0]), sub(pts[3], pts[1])) : cross(sub(pts[1], pts[0]), sub(pts[2], pts[0]));
    const l = Math.hypot(n[0], n[1], n[2]); if (l < 0.5) return;
    n = [n[0] / l, n[1] / l, n[2] / l];
    if (dot(n, way) < 0) { pts = pts.slice().reverse(); if (round) round = round.slice().reverse(); n = [-n[0], -n[1], -n[2]]; }
    for (let i = 1; i + 1 < pts.length; i++) for (const k of [0, i, i + 1]) push(B, pts[k], round ? round[k] : n, F);
  }
  // an upright face on a plane z, a level one at the height y, one square to the wall at x
  const up = (B, x0, x1, y0, y1, z, way, F) => poly(B, [[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]], [0, 0, way], F);
  const level = (B, x0, x1, z0, z1, y, way, F) => poly(B, [[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]], [0, way, 0], F);
  const side = (B, x, y0, y1, z0, z1, way, F) => poly(B, [[x, y0, z0], [x, y1, z0], [x, y1, z1], [x, y0, z1]], [way, 0, 0], F);
  /* a bar or a board between two corners, its edges cut on the slant by c. skip: the sides that are never seen ('x-y+'), with sharp edges
     there; open: sides left out for something else, with their slanted edges */
  function box(B, p, q, F, c, skip, open) {
    const L = [0, 1, 2].map((k) => Math.min(p[k], q[k])), H = [0, 1, 2].map((k) => Math.max(p[k], q[k])), nm = (a, s) => 'xyz'[a] + (s < 0 ? '-' : '+');
    const on = (a, s) => !(skip && skip.indexOf(nm(a, s)) >= 0), at = (a, s, k) => (s < 0 ? L[a] + k : H[a] - k), end = (a, s) => at(a, s, on(a, s) ? c : 0);
    c = Math.min(c || 0, (H[0] - L[0]) / 2.1, (H[1] - L[1]) / 2.1, (H[2] - L[2]) / 2.1);
    for (let a = 0; a < 3; a++) {
      const b = (a + 1) % 3, d = (a + 2) % 3;
      for (const s of [-1, 1]) {
        if (!on(a, s)) continue;
        const way = [0, 0, 0]; way[a] = s;
        if (!(open && open.indexOf(nm(a, s)) >= 0)) poly(B, [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => { const v = []; v[a] = at(a, s, 0); v[b] = end(b, i); v[d] = end(d, j); return v; }), way, F);
        if (!(c > 0)) continue;
        for (const t of [-1, 1]) {
          if (!on(b, t)) continue;
          const w2 = [0, 0, 0], v = (k, i) => { const x = []; x[a] = at(a, s, k ? c : 0); x[b] = at(b, t, k ? 0 : c); x[d] = end(d, i); return x; }; w2[a] = s; w2[b] = t;
          poly(B, [v(0, -1), v(0, 1), v(1, 1), v(1, -1)], w2, F);
          if (a === 0) for (const u of [-1, 1]) if (on(d, u)) poly(B, [[at(0, s, 0), at(1, t, c), at(2, u, c)], [at(0, s, c), at(1, t, 0), at(2, u, c)], [at(0, s, c), at(1, t, c), at(2, u, 0)]], [s, t, u], F);
        }
      }
    }
  }
  /* a round bar from a to b; caps: 0 none, 1 at a, 2 at b, else both */
  function rod(B, a, b, r, F, sides, caps) {
    const ax = unit(sub(b, a)), u = unit(cross(Math.abs(ax[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0], ax)), v = cross(ax, u), n = sides || 10, D = [];
    for (let i = 0; i < n; i++) { const t = (i / n) * 2 * Math.PI; D.push(more([u[0] * Math.cos(t), u[1] * Math.cos(t), u[2] * Math.cos(t)], v, Math.sin(t))); }
    for (let i = 0; i < n; i++) { const p = D[i], q = D[(i + 1) % n]; poly(B, [more(a, p, r), more(a, q, r), more(b, q, r), more(b, p, r)], more(p, q, 1), F, [p, q, q, p]); }
    if (caps !== 0 && caps !== 2) poly(B, D.map((p) => more(a, p, r)), [-ax[0], -ax[1], -ax[2]], F);
    if (caps !== 0 && caps !== 1) poly(B, D.map((p) => more(b, p, r)), ax, F);
  }
  /* a panel in its field: rings one inside the other, [how far in from the edge, how far out of the face], the last one is its middle */
  function panel(B, x0, x1, y0, y1, z, way, F, rings, mid) {
    const last = rings[rings.length - 1][0], k = Math.min(1, (Math.min(x1 - x0, y1 - y0) / 2 - 6) / last), at = ([i, d]) => [[x0 + i * k, y0 + i * k, z + way * d], [x1 - i * k, y0 + i * k, z + way * d], [x1 - i * k, y1 - i * k, z + way * d], [x0 + i * k, y1 - i * k, z + way * d]];
    for (let j = 0; j + 1 < rings.length; j++) { const p = at(rings[j]), q = at(rings[j + 1]); for (let i = 0; i < 4; i++) poly(B, [p[i], p[(i + 1) % 4], q[(i + 1) % 4], q[i]], [0, 0, way], F); }
    poly(B, at(rings[rings.length - 1]), [0, 0, way], mid || F);
  }
  function emit(B, K, mt, cast) {
    const g = new T.BufferGeometry(), put = (name, list, n) => g.setAttribute(name, new T.Float32BufferAttribute(list, n));
    put('position', B.pos, 3); put('normal', B.nor, 3); put('uv', B.uv, 2);
    if (B.col.length === B.pos.length) put('color', B.col, 3);
    if (B.open.length) { put('openLight', B.open, 3); put('shutWay', B.shut, 2); }
    return K.mesh(g, mt, cast !== false);
  }

  /* ---------- where they are ---------- */
  const cutInto = (w) => !!w && w.shape === 'prism' && !w.round && !!w.k && !!w.k.room && w.h >= 1800;
  /* every opening of this block that a door or a gate stands in, exactly as the plan has it: { type, key, i: the wall, e, s0, s1, z0, z1, t } */
  function openings(w, W, ours) {
    const PL = RP.plan, DT = RP.look.details, G = RP.geo, out = [];
    if (!cutInto(w) || !W) return out;
    const walls = PL.wallsOf(w), t = w.kind === 'mumty' ? N.room : N.wall;
    if (w.kind === 'mumty') { const D = PL.doorOf(w, W); if (D && D.h > 900) out.push({ type: 'stair', key: w.id, i: D.wall, e: D.e, s0: D.at, s1: D.at + D.w, z0: w.z0, z1: w.z0 + D.h, t, hinge: D.hinge, out: D.out }); }
    else if (DT && DT.openingsOf) {
      // 7.0.0: of a neighbour too, where its appearance has them (look/details.js: none, by rule, or each where a person put it)
      const O = DT.openingsOf(w, W), wall = (e) => { for (let i = 0; i < walls.length; i++) { const a = G.edge(walls, i).a; if (Math.hypot(a[0] - e.a[0], a[1] - e.a[1]) < 1) return i; } return -1; };
      if (O.door) out.push(Object.assign({}, O.door, { type: 'front', key: w.id + ':front', i: wall(O.door.e), t, hinge: 'l' }));
      (O.doors || []).forEach((d, k) => out.push(Object.assign({}, d, { type: d.type || 'balcony', key: d.key || w.id + ':balcony' + (k + 1), i: wall(d.e), t, hinge: 'l' })));
    }
    for (const x of W.list) {
      if (x.kind !== 'gate' || x.parent !== w.id || !x.b || !x.b.pts) continue;
      const at = PL.wallOf(walls, x.poly);
      out.push({ type: 'gate', key: x.id, i: at.i, e: at.e, s0: at.s - at.L / 2, s1: at.s + at.L / 2, z0: x.z0, z1: x.z0 + x.h, t });
    }
    return out.filter((q) => q.i >= 0);
  }
  DR.holes = (w, W) => openings(w, W, w.own).map((q) => ({ i: q.i, s0: q.s0, s1: q.s1, z0: q.z0, z1: q.z1 }));

  /* ---------- the parts of a door ---------- */
  // from the frame inwards: where a leaf hangs. z: the hinge line; z0, z1: the two faces of the leaf from there
  const hang = (n, inward) => (inward ? { z: -n.set - n.deep - 2, z0: 4, z1: 4 + n.leaf } : { z: -n.set + 1, z0: -4 - n.leaf, z1: -4 });
  /* the frame: two posts and a head, each in two steps; the leaf shuts against the wider one */
  function frame(B, q, n, inward, stuff, r) {
    const a = -n.set, b = a - (inward ? n.deep - n.leaf - 3 : n.leaf + 5), c = a - n.deep, y0 = q.z0 + n.sill;
    for (const [z1, z0, wd, seen] of [[a, b, n.face + (inward ? n.stop : 0), true], [b, c, n.face + (inward ? 0 : n.stop), !inward]]) {
      const bar = (p, s, g, skip) => box(B, p, s, stuff(g, p, s, r), n.edge, skip + 'z-' + (seen ? '' : 'z+'));
      bar([q.s0, y0, z0], [q.s0 + wd, q.z1, z1], 1, 'x-y-y+'); bar([q.s1 - wd, y0, z0], [q.s1, q.z1, z1], 1, 'x+y-y+'); bar([q.s0 + wd, q.z1 - wd, z0], [q.s1 - wd, q.z1, z1], 0, 'x-x+y+');
    }
  }
  /* a leaf with stiles, rails and a panel in each field. o: { dir: 1 its hinges are on the left, gap, W, H, y: its foot, z0, z1, st: [hinge stile,
     lock stile], rails: [[from, to], ...] from its foot up, stuff, rings, pane: the field that is glass, both: its back is worked too } */
  function leafBody(B, o, r) {
    const X = (t) => o.dir * (o.gap + t), c = 2.5, W = o.W, H = o.H, p = [X(0), o.y, o.z0], q = [X(W), o.y + H, o.z1];
    box(B, p, q, o.stuff(1, p, q, r), c, '', 'z-z+');
    for (const way of [1, -1]) {
      const z = way > 0 ? o.z1 : o.z0;
      const field = (t0, t1, y0, y1, g, f) => { const a = Math.min(X(t0), X(t1)), b = Math.max(X(t0), X(t1)), lo = [a, o.y + y0, z], hi = [b, o.y + y1, z]; f(a, b, lo[1], hi[1], o.stuff(g, lo, hi, r)); };
      const board = (t0, t1, y0, y1, g) => field(t0, t1, y0, y1, g, (a, b, u, v, F) => up(B, a, b, u, v, z, way, F));
      if (way < 0 && !o.both) { board(c, W - c, c, H - c, 1); continue; }
      const t0 = o.st[0], t1 = W - o.st[1];
      board(c, t0, c, H - c, 1); board(t1, W - c, c, H - c, 1);
      o.rails.forEach(([y0, y1]) => board(t0, t1, Math.max(c, y0), Math.min(H - c, y1), 0));
      for (let i = 0; i + 1 < o.rails.length; i++) {
        const y0 = o.rails[i][1], y1 = o.rails[i + 1][0], pane = o.pane === i;
        field(t0, t1, y0, y1, t1 - t0 > y1 - y0 ? 0 : 1, (a, b, u, v, F) => panel(B, a, b, u, v, z, way, F, pane ? [[0, 0], [7, -5], [14, -12]] : o.rings, pane ? plain('glass', C.glass) : null));
      }
    }
  }
  /* the dark strip at the hinge edge that keeps wind and light out: narrow, beside the hinge line, and lapping behind the frame, so that
     no slit is left beside an open leaf (the sun drew a broken line through it); the rest of the edge and the hinge plates stay seen */
  const strip = (B, o) => box(B, [-o.dir * 8, o.y + 3, o.z1 > 0 ? 2.5 : -11], [o.dir * (o.gap + 0.4), o.y + o.H - 3, o.z1 > 0 ? 10 : -2.5], plain('matte', C.dark), 0, 'y-y+');
  // the knuckles of a butt hinge on the hinge line, and its plates on the edge of the leaf
  const heights = (y, H) => (H < 1200 ? [y + 200, y + H - 200] : [y + 200, y + H * 0.56, y + H - 200]);
  const knuckles = (B, x, z, list, r, h, F) => { for (const y of list) rod(B, [x, y - h / 2, z], [x, y + h / 2, z], r, F, 10); };
  const plates = (B, o, list, F) => { const x = o.dir * (o.gap - 0.6), z = o.z1 > 0 ? [11, o.z1 - 4] : [o.z0 + 4, -12]; for (const y of list) side(B, x, y - 50, y + 50, z[0], z[1], -o.dir, F); };
  // a long pull handle on two feet, z: the face it stands on
  function pull(B, x, y0, y1, z, off, r, F) { rod(B, [x, y0, z + off], [x, y1, z + off], r, F, 12); for (const y of [y0 + 55, y1 - 55]) { rod(B, [x, y, z], [x, y, z + off], r * 0.62, F, 8, 0); rod(B, [x, y, z], [x, y, z + 4], r * 1.5, F, 12, 2); } }
  // a cylinder lock in its rose
  function lock(B, x, y, z, F) { rod(B, [x, y, z], [x, y, z + 7], 27, F, 16, 2); rod(B, [x, y, z + 7], [x, y, z + 13], 14, F, 12, 2); box(B, [x - 1.6, y - 8, z + 13], [x + 1.6, y + 8, z + 13.6], plain('matte', C.dark), 0, 'z-'); }
  // the lever on both faces, round its spindle; it points to the hinges
  function lever(B, dir, z0, z1, F) { for (const [z, w] of [[z1, 1], [z0, -1]]) { rod(B, [0, 0, z + w * 3], [0, 0, z + w * 48], 9, F, 10, 0); box(B, [dir * 10, -10, z + w * 37], [-dir * 122, 10, z + w * 50], F, 3.5); } }
  // the sliding bolt of a roof door or a gate (aldrop), drawn back, with the eye for its padlock
  function aldrop(B, X, W, y, z, L, r, F) {
    box(B, [X(W - L - 4), y - 24, z], [X(W - 12), y + 24, z + 4], F, 1.5, 'z-');
    rod(B, [X(W - 6), y, z + 8 + r], [X(W - L - 26), y, z + 8 + r], r, F, 10);
    for (const t of [30, L * 0.5, L - 14]) box(B, [X(W - t - 9), y - r - 9, z + 4], [X(W - t + 9), y + r + 9, z + 12 + 2 * r], F, 2.5, 'z-');
    box(B, [X(W - L * 0.76 - 15), y - 62, z + 9], [X(W - L * 0.76 + 15), y, z + 15], F, 2);
    rod(B, [X(W - L * 0.76), y - 45, z + 15], [X(W - L * 0.76), y - 45, z + 15.6], 7, plain('matte', C.dark), 10, 2);
  }

  /* ---------- the room behind ---------- */
  /* how much room there is behind an opening, inside the walls: { a, b along the wall, dep from its face } */
  function roomIn(walls, q, want, deep) {
    const G = RP.geo, e = q.e, t = q.t, mid = (q.s0 + q.s1) / 2, at = (s, o) => [e.a[0] + e.d[0] * s + e.n[0] * o, e.a[1] + e.d[1] * s + e.n[1] * o];
    const far = (p, v) => {
      let best = 1e6;
      for (let i = 0; i < walls.length; i++) { const f = G.edge(walls, i), den = v[0] * f.d[1] - v[1] * f.d[0], x = f.a[0] - p[0], y = f.a[1] - p[1]; if (Math.abs(den) < 1e-9) continue; const k = (x * f.d[1] - y * f.d[0]) / den, u = (x * v[1] - y * v[0]) / den; if (k > 1 && u > -1 && u < f.len + 1 && k < best) best = k; }
      return best;
    };
    let dep = deep, a = q.s0 - want, b = q.s1 + want;
    for (const s of [q.s0 + 40, mid, q.s1 - 40]) dep = Math.min(dep, far(at(s, -3), [-e.n[0], -e.n[1]]) - t);
    dep = Math.max(dep, t + 400);
    for (const o of [-t - 30, -dep * 0.6, -dep + 30]) { a = Math.max(a, mid - far(at(mid, o), [-e.d[0], -e.d[1]]) + t); b = Math.min(b, mid + far(at(mid, o), e.d) - t); }
    return { a: Math.min(a, q.s0), b: Math.max(b, q.s1), dep };
  }
  // the same, clear of the rooms behind the other openings of this building (taken): narrower, then less deep, never less than its leaf needs
  function roomFor(walls, q, want, deep, taken) {
    const G = RP.geo, e = q.e, at = (s, o) => [e.a[0] + e.d[0] * s + e.n[0] * o, e.a[1] + e.d[1] * s + e.n[1] * o]; let R;
    for (let k = 0; k < 6; k++) {
      R = roomIn(walls, q, k ? 60 : want, Math.max(1480, deep * Math.pow(0.82, Math.max(0, k - 1))));
      const poly = G.ccw([at(R.a, -q.t), at(R.b, -q.t), at(R.b, -R.dep), at(R.a, -R.dep)]);
      if (k === 5 || !taken.some((x) => x.z0 < q.z1 && x.z1 > q.z0 && G.overlap(x.poly, poly))) { taken.push({ poly, z0: q.z0, z1: q.z1 }); break; }
    }
    return R;
  }
  // how far a leaf W wide on the hinge line z can open into a room (degrees)
  const reach = (R, z, W, want) => { const k = (R.dep + z - 60) / W; return k >= 1 ? want : Math.min(want, (Math.asin(Math.max(0.2, k)) * 180) / Math.PI); };
  /* the light of a room that has one opening: what a point there sees of the sky and of the ground outside through it, and a little that the
     walls throw back. The sky as bake.js has it: brighter towards the horizon. The ground outside is half site, half land */
  function through(q) {
    const nx = 4, ny = 5, z = -q.t * 0.5, A = [], dA = ((q.s1 - q.s0) * (q.z1 - q.z0)) / (nx * ny);
    for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) A.push([q.s0 + ((i + 0.5) / nx) * (q.s1 - q.s0), q.z0 + ((j + 0.5) / ny) * (q.z1 - q.z0), z]);
    return (p, n) => {
      let sky = 0, land = 0;
      for (const a of A) { const v = sub(a, p), l2 = Math.max(dot(v, v), 90000), l = Math.sqrt(l2), c = dot(n, v) / l; if (c <= 0) continue; const f = ((c * Math.abs(v[2])) / l / (Math.PI * l2)) * dA, e = v[1] / l; if (e > 0) sky += f * (0.73 + 1.62 * (1 - e) * (1 - e)); else land += f; }
      return [sky, land * 0.45, DR.DIM + 0.7 * land + 0.3 * sky];
    };
  }
  DR.DIM = 0.23;                // the least light in a room, of what a floor in the sun throws back
  const LIGHT = new Map();      // of the rooms made so far: a change of the plan builds them again, mostly the same
  /* the room behind an opening, with that light. y: its floor, yc: its ceiling */
  function inside(B, q, R, y, yc, kind, r) {
    const key = kind + [q.s1 - q.s0, q.z1 - q.z0, q.t, R.a - q.s0, R.b - q.s0, R.dep, y - q.z0, yc - q.z0].map(Math.round).join(), had = LIGHT.get(key), list = had || [], see = had ? null : through(q); let k = 0;
    B.way = [9, 0]; B.lit = had ? () => had[k++] || [0, 0, DR.DIM] : (p, n) => { const l = see(p, n); list.push(l); return l; };
    room(B, q, R, y, yc, kind, r);
    B.lit = null; if (!had) { if (LIGHT.size > 60) LIGHT.clear(); LIGHT.set(key, list); }
  }
  /* floor, walls and ceiling as they are seen through the opening, in pieces along which the light can change, and the little that says what room it is */
  function room(B, q, R, y, yc, kind, r) {
    const z1 = -q.t, z0 = -R.dep, wall = plain('matte', C.plaster), top = plain('matte', C.ceiling), size = 600, floor = kind === 'porch' ? C.paver : C.tile;
    const cells = (a, b, f) => { const n = Math.max(1, Math.round((b - a) / 650)); for (let i = 0; i < n; i++) f(a + ((b - a) * i) / n, a + ((b - a) * (i + 1)) / n); };
    for (let x = R.a; x < R.b - 1; x += size) for (let z = z0; z < z1 - 1; z += size) level(B, x, Math.min(R.b, x + size), z, Math.min(z1, z + size), y, 1, { k: 'tile', c: floor.map((v) => v * (0.96 + 0.08 * r())), x, z, size });
    cells(y, yc, (u, v) => { cells(R.a, R.b, (a, b) => up(B, a, b, u, v, z0, 1, wall)); cells(z0, z1, (a, b) => { side(B, R.a, u, v, a, b, 1, wall); side(B, R.b, u, v, a, b, -1, wall); }); });
    cells(R.a, R.b, (a, b) => cells(z0, z1, (u, v) => level(B, a, b, u, v, yc, -1, top)));
    const sk = plain('paint', C.skirt); box(B, [R.a, y, z0], [R.b, y + 95, z0 + 12], sk, 0, 'x-x+y-z-'); box(B, [R.a, y, z0], [R.a + 12, y + 95, z1], sk, 0, 'x-y-z-z+'); box(B, [R.b - 12, y, z0], [R.b, y + 95, z1], sk, 0, 'x+y-z-z+');
    if (kind === 'porch' && R.b - R.a > 1900) {
      // the way from the porch into the house: a plain painted door over one step, nearly as light as its wall: seen through the bars of a shut gate it must be quiet
      const x1 = R.b - 380, x0 = x1 - 900, y0 = y + 150, y2 = Math.min(yc - 150, y0 + 2050), trim = plain('paint', C.skirt);
      box(B, [x0 - 180, y, z0], [x1 + 180, y0, z0 + 420], plain('matte', C.stone), 5, 'y-z-');
      for (const u of [x0 - 60, x1]) box(B, [u, y0, z0], [u + 60, y2 + 60, z0 + 28], trim, 3, 'y-z-');
      box(B, [x0, y2, z0], [x1, y2 + 60, z0 + 28], trim, 3, 'x-x+z-');
      panel(B, x0, x1, y0, y2, z0 + 10, 1, plain('paint', C.inner), [[0, 0], [110, 0], [118, -8], [140, -8]]); pull(B, x0 + 60, y0 + 900, y0 + 1120, z0 + 10, 40, 9, plain('metal', C.steel));
    } else if (kind === 'hall' && R.b - R.a > 2000) {
      // a console and a picture over it
      const x = R.a + (R.b - R.a) * 0.58, a = [x - 560, y + 700, z0 + 12], b = [x + 560, y + 760, z0 + 350];
      box(B, a, b, grain(C.teak, 0, a, b, r), 4, 'z-');
      for (const u of [x - 520, x + 460]) box(B, [u, y, z0 + 40], [u + 60, y + 700, z0 + 320], grain(C.teak, 1, [u, y, 0], [u + 60, y + 700, 60], r), 3, 'y-y+z-');
      box(B, [x - 420, y + 1120, z0], [x + 420, y + 1720, z0 + 26], plain('paint', C.iron), 3, 'z-', 'z+');
      up(B, x - 396, x + 396, y + 1144, y + 1696, z0 + 22, 1, plain('matte', C.ceiling)); up(B, x - 300, x + 300, y + 1230, y + 1610, z0 + 24, 1, plain('matte', C.art));
    } else if (kind === 'stair' && R.dep > 1900 && R.b - R.a > 1500) {
      // the low wall of the stair with its teak rail; the flight goes down behind it
      const x = (R.a + R.b) / 2 + (q.s0 + q.s1 > R.a + R.b ? -160 : 160), z = z1 - 1050;
      box(B, [x - 57, y, z0], [x + 57, y + 860, z], wall, 4, 'y-z-');
      box(B, [x - 72, y + 860, z0], [x + 72, y + 905, z + 15], grain(C.teak, 2, [x - 72, 0, z0], [x + 72, 45, z], r), 8, 'z-');
    }
  }

  /* ---------- the leaves that turn ---------- */
  const REG = new Map(), OPEN = new Set();      // by key: what is drawn; what is open
  let busy = false;
  /* the stair room's door that stands open on the roof throws its shadow there, as the real one does (shut, as every plan begins, it throws none).
     false: it never does */
  DR.CAST = true;
  /* a leaf in its own group on its hinge line. o: { q: its opening, s: the hinge line along the wall, z out of it, dir, turn: how far it opens (degrees, its sign
     says which way), B, lever: { B, x, y } }. key: the door it belongs to; solid: a finger finds it, and See-through shows it as glass */
  function hinged(add, K, o, key, w, ours, solid) {
    const e = o.q.e, g = new T.Group(), mt = joinery(K), p = [e.a[0] + e.d[0] * o.s + e.n[0] * o.z, e.a[1] + e.d[1] * o.s + e.n[1] * o.z], base = Math.atan2(e.d[1], e.d[0]);
    const dress = (x) => { x.userData = { kind: 'block', id: w.id, door: key, noocc: true }; if (!ours || !solid) x.userData.look = true; if (!solid) x.raycast = () => {}; return x; };
    g.position.copy(K.V(p[0], p[1], o.q.z0)); g.rotation.y = base;
    g.add(dress(emit(o.B, K, mt, o.cast)));
    const L = { g, base, dir: o.dir, turn: (o.turn * Math.PI) / 180, x: 0, press: 0, go: null, lever: null };
    if (o.lever) { L.lever = dress(emit(o.lever.B, K, mt, o.cast)); L.lever.position.set(o.lever.x / 1000, o.lever.y / 1000, 0); g.add(L.lever); }
    add(g); g.userData.door = key;
    return L;
  }
  const wayOf = (e) => [e.d[0], -e.d[1]];
  /* the light of an open leaf: the sky, the land, what the walls throw back (as bake.js counts them), by the distance from its hinges and the
     way a face of it looks once it stands open. In a room the sky comes through the opening only; on the roof the wall takes a part of it */
  const litIn = (dir, wide) => (p, n) => { const a = Math.abs(p[0]), f = Math.max(0, -dir * n[0]) * 0.55 * Math.exp(-a / 900) + Math.max(0, n[2]) * 0.5 * (1 - a / Math.hypot(a, wide)) + Math.abs(n[1]) * 0.12 + 0.03; return [0.6 * f, 0.5 * f, DR.DIM + 0.45 * f]; };
  const litOut = (p, n) => { const k = Math.exp(-Math.abs(p[0]) / 450); return n[1] > 0.7 ? [0.95, 0, 0.1] : n[1] < -0.7 ? [0, 0.05, 0.6] : [0.58 - 0.26 * k, 0.02, 0.36 + 0.1 * k]; };
  const standing = (r) => { let p = r.leaves[0] && r.leaves[0].g; while (p && p.parent) p = p.parent; return !!p && !!p.isScene; };
  function register(key, r) { const list = (REG.get(key) || []).filter(standing); list.push(Object.assign({ key }, r)); REG.set(key, list); }
  function pose(L) { L.g.rotation.y = L.base + L.turn * L.x; if (L.lever) L.lever.rotation.z = (L.dir * L.press * N.lever * Math.PI) / 180; }
  /* a door has weight: a hand sets it going, then it runs out slowly */
  const ease = (DR.ease = (p) => (p <= 0 ? 0 : p >= 1 ? 1 : 1 - Math.pow(1 - Math.pow(p, 1.5), 2.4)));
  const soft = (p) => { p = part1(p); return p * p * (3 - 2 * p); };
  // the lever: down in the first 150, held while the leaf comes free, then back
  const pressed = (ms) => { const t = N.time.lever; return ms < 0 ? 0 : ms < t ? soft(ms / t) : ms < 1.7 * t ? 1 : ms < 3.2 * t ? 1 - soft((ms - 1.7 * t) / (1.5 * t)) : 0; };
  const keyOf = (id) => (REG.has(id) ? id : REG.has(id + ':front') ? id + ':front' : null);
  /* open or shut the door or the gate `id`: the id of a stair room or a gate, '<id of the house>:front', '<id>:balcony1' */
  DR.set = function (id, on, now) {
    const key = keyOf(id), t = now == null ? clock() : now; if (key == null) return false;
    if (on) OPEN.add(key); else OPEN.delete(key);
    for (const r of REG.get(key)) r.leaves.forEach((L, k) => {
      const to = on ? 1 : 0, way = Math.abs(to - L.x), latch = on && L.lever && L.x < 0.01, turn = on ? r.leaves.length - 1 - k : k;   // the leaf with the bolt goes first and comes last
      L.go = way < 1e-4 ? null : { from: L.x, to, t0: t + turn * N.time.second + (latch ? N.time.latch : 0), ms: r.ms * Math.max(0.45, Math.sqrt(way)), hand: latch ? t : null };
    });
    busy = true;
    if (root.SURYAX_DOORS === 0) DR.rest();   // the finger tests: no motion (a second of drawing without a pause, on a computer without a graphics chip)
    return true;
  };
  /* one frame: true while something still moves */
  DR.tick = function (now) {
    if (!busy) return false;
    let any = false; const t = now == null ? clock() : now;
    for (const list of REG.values()) for (const r of list) for (const L of r.leaves) {
      const q = L.go; if (!q) continue;
      const p = (t - q.t0) / q.ms;
      L.x = q.from + (q.to - q.from) * ease(p); L.press = q.hand == null ? 0 : pressed(t - q.hand);
      if (p >= 1 && !L.press) L.go = null; else any = true;
      pose(L);
    }
    return (busy = any);
  };
  /* everything where it was set, without motion: after the scene is built again and its light counted (a leaf is counted shut) */
  DR.rest = function () {
    busy = false;
    for (const [key, list] of [...REG]) {
      const live = list.filter(standing);
      if (live.length) REG.set(key, live); else { REG.delete(key); continue; }
      for (const r of live) for (const L of r.leaves) { L.go = null; L.press = 0; L.x = OPEN.has(key) ? 1 : 0; pose(L); }
    }
  };
  DR.isOpen = (id) => { const k = keyOf(id); return k != null && OPEN.has(k); };
  // another plan: every door shut
  DR.clear = function () { OPEN.clear(); DR.rest(); };
  /* what can be opened now: [{ key, id: its block, type: front, balcony, stair or gate, open, at: the middle of its opening, mm }] */
  DR.list = () => [...REG.values()].map((l) => l.find(standing)).filter(Boolean).map((r) => { const q = r.q, s = (q.s0 + q.s1) / 2; return { key: r.key, id: r.id, type: q.type, open: OPEN.has(r.key), at: [q.e.a[0] + q.e.d[0] * s, q.e.a[1] + q.e.d[1] * s, (q.z0 + q.z1) / 2] }; });
  // the door of a mesh that was hit, or null
  DR.ids = (x) => { for (let p = x; p; p = p.parent) if (p.userData && p.userData.door) return p.userData.door; return null; };
  /* the door at a point that was picked on block id (SC.pick: { id, p }), or null: in its opening, or on its leaf where it stands open */
  DR.at = function (id, p) {
    for (const list of REG.values()) for (const r of list) {
      if (r.id !== id || !standing(r)) continue;
      const q = r.q, x = p[0] - q.e.a[0], y = p[1] - q.e.a[1], s = x * q.e.d[0] + y * q.e.d[1], o = x * q.e.n[0] + y * q.e.n[1], wide = OPEN.has(r.key) ? (q.s1 - q.s0) / r.leaves.length + 60 : 0;
      if (s > q.s0 - 60 && s < q.s1 + 60 && p[2] > q.z0 - 30 && p[2] < q.z1 + 60 && o > -400 - wide && o < 140 + (r.leaves[0].turn * r.leaves[0].dir < 0 ? wide : 0)) return r.key;
    }
    return null;
  };

  /* ---------- the doors of a building ---------- */
  /* a sheet nobody sees, on the face of the wall over an opening: a finger finds the wall there as before */
  function pane(add, K, m, q, o) { const B = part(q.e); up(B, q.s0, q.s1, q.z0, q.z1, o || 0, 1, METRES); const x = add(emit(B, K, m.pick, false)); x.userData.look = true; x.receiveShadow = false; return x; }
  DR.pane = pane;      // (the windows of details.js can use it: their openings let a finger through the house)
  const wood = (c) => (g, lo, hi, r) => grain(c, g, lo, hi, r), painted = (c) => (g, lo, hi, r) => plain('paint', c, 0.97 + 0.06 * r());
  const RAISED = [[0, 0], [5, -5], [13, -9], [25, -9], [66, -3]], SUNK = [[0, 0], [4, -4], [10, -8], [24, -8], [50, -4]];
  /* the stair room's door: two panels, a lever on its plate, a bolt for the padlock over it; onto the roof or in, hinged as the plan says.
     A neighbour's: shut for good, in one piece with its frame, in a quiet paint of its own */
  function stairDoor(w, q, walls, add, m, ours, K, r, fix, taken) {
    const n = N.stair, inward = !q.out, h = hang(n, inward), dir = q.hinge === 'r' ? -1 : 1, W1 = q.s1 - q.s0 - 2 * (n.face + n.gap), H = q.z1 - q.z0 - n.face - n.gap - n.foot, own = !ours && C.theirs[K.hash(w.id) % C.theirs.length];
    const s = dir > 0 ? q.s0 + n.face : q.s1 - n.face, yl = Math.min(970, H * 0.48), steel = plain('metal', C.steel), X = (t) => dir * (n.gap + t), xl = X(W1 - 58), yk = heights(n.foot, H);
    fix.e = q.e;
    frame(fix, q, n, inward, painted(own ? C.theirFrame : C.iron), r);
    // the drip sill: stone, 25 high, inside the opening
    box(fix, [q.s0, q.z0, -q.t - 2], [q.s1, q.z0 + n.sill, -3], plain('matte', C.stone), 5, 'x-x+y-z-');
    knuckles(fix, s, h.z, yk.map((y) => q.z0 + y), 6.5, 96, own ? plain('paint', C.theirFrame) : steel);
    const B = ours ? part() : fix; if (ours) { B.way = wayOf(q.e); B.lit = inward ? litIn(dir, q.s1 - q.s0) : litOut; } else B.at = [s, q.z0, h.z];
    const o = { dir, gap: n.gap, W: W1, H, y: n.foot, z0: h.z0, z1: h.z1, st: [104, 112], rails: [[0, 190], [yl - 78, yl + 78], [H - 112, H]], stuff: own ? painted(own) : wood(C.walnut), rings: SUNK, both: ours };
    leafBody(B, o, r); if (ours) { plates(B, o, yk, steel); strip(B, o); }
    for (const [z, k] of ours ? [[h.z1, 1], [h.z0, -1]] : [[h.z1, 1]]) box(B, [xl - 21, n.foot + yl - 125, z], [xl + 21, n.foot + yl + 60, z + 4 * k], steel, 1.5, k > 0 ? 'z-' : 'z+');
    const L = ours ? part() : B; if (ours) { const lit = B.lit; L.way = B.way; L.lit = (p, k) => lit([xl, 0, 0], k); } else B.at = [s + xl, q.z0 + n.foot + yl, h.z];
    lever(L, dir, h.z0, h.z1, steel);
    if (!ours) { B.at = null; return; }
    rod(B, [xl, n.foot + yl - 85, h.z1 + 4], [xl, n.foot + yl - 85, h.z1 + 4.6], 5, plain('matte', C.dark), 8, 2);
    aldrop(B, X, W1, n.foot + yl + 285, h.z1, 190, 6.5, steel);
    const R = roomFor(walls, q, 6000, 8000, taken); inside(fix, q, R, q.z0 + 4, w.z1 - 130, 'stair', r);
    const leaf = hinged(add, K, { q, s, z: h.z, dir, turn: inward ? dir * reach(R, h.z, W1, N.open.in) : -dir * N.open.out, B, lever: { B: L, x: xl, y: n.foot + yl }, cast: inward || DR.CAST }, q.key, w, ours, true);
    register(q.key, { id: w.id, q, ms: N.time.door, leaves: [leaf] });
  }
  /* our front door: teak, four panels, a long brass handle and a cylinder lock; the door onto a balcony the same with a pane of glass */
  function houseDoor(w, q, walls, add, m, ours, K, r, fix, stone, taken) {
    // next door in a quiet paint, as the doors of their stair rooms
    const stuff = ours ? wood(C.teak) : painted(C.theirs[K.hash(w.id) % C.theirs.length]);
    const n = N.front, front = q.type === 'front', h = hang(n, true), dir = 1, W1 = q.s1 - q.s0 - 2 * (n.face + n.gap), H = q.z1 - q.z0 - n.face - n.gap - n.foot, s = q.s0 + n.face, brass = plain('metal', C.brass), X = (t) => dir * (n.gap + t), yk = heights(n.foot, H), S = N.step;
    fix.e = q.e; stone.e = q.e;
    frame(fix, q, n, true, ours ? stuff : painted(C.theirFrame), r);
    box(stone, [q.s0, q.z0, -q.t - 2], [q.s1, q.z0 + n.sill, front ? 16 : -3], METRES, 4, 'x-x+y-z-');
    if (q.step) {
      const top = q.z0, foot = q.foot, a = q.s0 - S.past, b = q.s1 + S.past;
      box(stone, [a, top - S.slab, 0], [b, top, S.out], METRES, 6, 'z-'); box(stone, [a + S.nose, foot, 0], [b - S.nose, top - S.slab, S.out - S.nose], METRES, 0, 'y-y+z-');
    }
    knuckles(fix, s, h.z, yk.map((y) => q.z0 + y), 7, 100, brass);
    const B = part(); B.way = wayOf(q.e); B.lit = litIn(dir, q.s1 - q.s0);
    let rails = [[0, 190], [610, 720], [H - 125, H]];
    if (front) { const b = 205, t = 132, k = 90, p = (H - b - t - 3 * k) / 4; rails = [[0, b]]; for (let i = 1; i < 4; i++) rails.push([b + i * p + (i - 1) * k, b + i * p + i * k]); rails.push([H - t, H]); }
    const o = { dir, gap: n.gap, W: W1, H, y: n.foot, z0: h.z0, z1: h.z1, st: [126, 142], rails, stuff, rings: RAISED, pane: front ? -1 : 1 }, x = X(W1 - 74);
    leafBody(B, o, r); plates(B, o, yk, brass); strip(B, o);
    if (front) { pull(B, x, n.foot + 860, n.foot + 1420, h.z1, 52, 11, brass); lock(B, x, n.foot + 775, h.z1, brass); }
    else { pull(B, x, n.foot + 880, n.foot + 1120, h.z1, 44, 9, brass); lock(B, x, n.foot + 800, h.z1, brass); }
    const floors = Math.max(1, w.b.floors || Math.round(w.h / 3200)), fh = w.h / floors, R = roomFor(walls, q, front ? 850 : 700, front ? 3000 : 2400, taken);
    inside(fix, q, R, q.z0 + 4, Math.min(q.z1 + 520, w.z0 + (Math.floor((q.z0 - w.z0 + 300) / fh) + 1) * fh - 140), front ? 'hall' : 'room', r);
    const leaf = hinged(add, K, { q, s, z: h.z, dir, turn: dir * reach(R, h.z, W1, N.open.in), B }, q.key, w, true, false);
    register(q.key, { id: w.id, q, ms: N.time.door, leaves: [leaf] });
  }
  DR.house = function (w, W, add, m, ours, K) {
    const list = openings(w, W, ours); if (!list.length) return;
    const walls = RP.plan.wallsOf(w), r = K.seeded(K.hash(w.id) + 77), skin = part(), fix = part(null, true), stone = part(), taken = [];
    list.sort((a, b) => (a.type === 'gate' ? 0 : 1) - (b.type === 'gate' ? 0 : 1));   // a porch needs its depth: it comes first
    for (const q of list) {
      // the sides of the wall round the opening, in the wall's own finish
      skin.e = q.e; side(skin, q.s0, q.z0, q.z1, -q.t, 0, 1, METRES); side(skin, q.s1, q.z0, q.z1, -q.t, 0, -1, METRES); level(skin, q.s0, q.s1, -q.t, 0, q.z1, -1, METRES);
      if (q.type === 'stair') stairDoor(w, q, walls, add, m, ours, K, r, fix, taken);
      else if (q.type === 'gate') {
        // what a gate opens onto: the start of the porch. The gate itself is a block of its own (DR.gate)
        const y = q.z0 + 12; fix.e = q.e;
        box(fix, [q.s0, q.z0, -q.t], [q.s1, y, 0], plain('matte', C.stone), 3, 'x-x+y-z-');
        inside(fix, q, roomFor(walls, q, 260, 3100, taken), y, Math.min(q.z1 + 600, w.z0 + w.h / Math.max(1, w.b.floors || Math.round(w.h / 3200)) - 150), 'porch', r);
      } else houseDoor(w, q, walls, add, m, ours, K, r, fix, stone, taken);
      pane(add, K, m, q);
    }
    const own = ours ? K.wallsOf(W, m, w).wall : null, eye = (x) => { x.raycast = () => {}; return x; };
    const x = eye(add(emit(skin, K, own || m.nWall))); x.userData.noocc = true;
    if (own) x.userData.look = true;
    else { const wall = x.parent && x.parent.children.find((c) => Array.isArray(c.material) && c.material[1]); if (wall) x.material = wall.material[1]; }   // it is painted with their wall after this (finish)
    const y = eye(add(emit(fix, K, joinery(K)))); y.userData.noocc = true; y.userData.look = true;
    if (stone.pos.length) eye(add(emit(stone, K, K.mat('sill', () => K.std('#B9B2A6', { roughness: 0.7 }))))).userData.look = true;
  };

  /* ---------- a gate ---------- */
  /* one leaf: a frame of square tube, timber slats across it before a dark sheet, bars over them; a tall handle on the meeting stile; on the
     leaf that opens first the sliding bolt, on the other its keeper and the drop bolt */
  function gateLeaf(B, o, r) {
    const g = N.gate, W = o.W, H = o.H, y0 = g.foot, z0 = 2, z1 = z0 + g.deep, b = Math.min(g.bar, W * 0.12), X = (t) => o.dir * (g.gap / 2 + t), iron = () => plain('paint', C.iron, 0.96 + 0.08 * r()), steel = plain('metal', C.steel);
    const bar = (t0, t1, ya, yb, za, zb, F, c, skip) => box(B, [X(t0), ya, za], [X(t1), yb, zb], F, c, skip);
    bar(0, b, y0, H, z0, z1, iron(), 3); bar(W - b, W, y0, H, z0, z1, iron(), 3);
    const airy = H - y0 > 1300 ? Math.max(360, Math.min(620, (H - y0) * 0.26)) : 0, ym = airy ? H - b - airy - 40 : H - b;
    bar(b, W - b, H - b, H, z0, z1, iron(), 3, 'x-x+'); bar(b, W - b, y0, y0 + 60, z0, z1, iron(), 3, 'x-x+'); if (airy) bar(b, W - b, ym, ym + 40, z0, z1, iron(), 3, 'x-x+');
    // the slats, a shadow line between two of them
    const ya = y0 + 60 + g.line, yb = ym - g.line, n = Math.max(1, Math.round((yb - ya + g.line) / (g.slat + g.line))), h = (yb - ya + g.line) / n - g.line;
    for (let i = 0; i < n; i++) { const y = ya + i * (h + g.line), p = [X(b), y, 14], q = [X(W - b), y + h, 34]; box(B, p, q, grain(C.slat, 0, p, q, r), 2.5, 'x-x+z-'); }
    const x0 = Math.min(X(b), X(W - b)), x1 = Math.max(X(b), X(W - b)); up(B, x0, x1, y0 + 60, ym, 13, 1, plain('matte', C.dark)); up(B, x0, x1, y0 + 60, ym, 11, -1, iron());
    if (airy) { const k = Math.max(2, Math.round((W - 2 * b) / g.rods)), pitch = (W - 2 * b) / k; for (let i = 1; i < k; i++) bar(b + pitch * i - 7, b + pitch * i + 7, ym + 40, H - b, 18, 32, iron(), 0, 'y-y+'); }
    const xs = X(W - b / 2), hy = Math.min(880, H * 0.42);
    pull(B, xs, hy, Math.min(H - 200, hy + 460), z1, 44, 12, steel);
    if (o.bolt) aldrop(B, X, W, hy - 130, z1, 250, 8, iron());
    else {
      bar(W - b + 8, W - 6, hy - 155, hy - 105, z1, z1 + 34, iron(), 3, 'z-');
      const yd = Math.max(200, Math.min(470, hy - 190));
      rod(B, [xs, y0 - 8, z1 + 15], [xs, yd, z1 + 15], 8, iron(), 10); rod(B, [xs, yd - 8, z1 + 15], [xs, yd - 8, z1 + 58], 7, iron(), 8, 2);
      for (const y of [110, yd - 70]) box(B, [xs - 20, y - 14, z1], [xs + 20, y + 14, z1 + 28], iron(), 2.5, 'z-');
    }
  }
  DR.gate = function (w, add, m, W, K) {
    const PL = RP.plan, g = N.gate, P = W && w.parent && w.b && w.b.pts ? W.by.get(w.parent) : null, ours = w.own !== false, H = w.h;
    let q;
    if (P && P.poly) { const at = PL.wallOf(PL.wallsOf(P), w.poly); q = { type: 'gate', e: at.e, s0: at.s - at.L / 2, s1: at.s + at.L / 2, z0: w.z0, z1: w.z0 + H }; }
    else { const f = K.G.edge(K.G.ccw(w.poly), 0); q = { type: 'gate', e: { a: f.b, b: f.a, d: [-f.d[0], -f.d[1]], n: [-f.n[0], -f.n[1]], len: f.len }, s0: 0, s1: f.len, z0: w.z0, z1: w.z0 + H }; }
    const L = q.s1 - q.s0, n = w.b && w.b.leaves === 1 ? 1 : 2; if (!(L / n > 420) || !(H > 700)) return false;
    // in its wall; on a wall without an opening (a boundary wall) it stands before it, where the plan has it, and opens away from it
    const cut = cutInto(P), face = cut ? -g.set : 62, post = L < 1500 ? 50 : g.post, z = face - 8 - g.deep - 2, W1 = (L - 2 * post - n * g.gap - (n - 1) * g.meet - (n === 1 ? 6 : 0)) / n, top = H - g.head, r = K.seeded(K.hash(w.id) + 5);
    const deg = cut ? reach(roomIn(PL.wallsOf(P), Object.assign({ t: N.wall }, q), 0, 3100), z, W1, N.open.gate) : N.open.gate;
    const fix = part(q.e), yk = heights(g.foot, top - g.foot), iron = plain('paint', C.iron), leaves = [];
    for (const s of [q.s0, q.s1 - post]) box(fix, [s, w.z0, face - 60], [s + post, w.z0 + H, face], iron, 4, 'y-');
    for (let k = 0; k < n; k++) {
      const dir = k ? -1 : 1, s = k ? q.s1 - post - g.gap / 2 : q.s0 + post + g.gap / 2, B = part();
      knuckles(fix, s, z, yk.map((y) => w.z0 + y), 13, 112, iron);
      B.way = wayOf(q.e); B.lit = cut ? litIn(dir, L) : litOut;
      gateLeaf(B, { dir, W: W1, H: top, bolt: k === n - 1 }, r);
      leaves.push(hinged(add, K, { q, s, z, dir, turn: (cut ? dir : -dir) * deg, B }, w.id, w, ours, true));
    }
    const x = add(emit(fix, K, joinery(K))); x.raycast = () => {}; x.userData.noocc = true; if (!ours) x.userData.look = true;
    pane(add, K, m, q, cut ? 2 : face + 2);
    register(w.id, { id: w.id, q, ms: N.time.gate, leaves });
    return true;
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);

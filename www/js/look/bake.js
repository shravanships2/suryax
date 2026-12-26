/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved.
   Developed by Shravan Chaudhary for ST Green Energy, Agra. Proprietary software:
   not for copying or redistribution without his written permission. */
/* 6.21.0, the look (docs/look/plan.md): the light of the sky and of the ground, worked out once for the whole site and
   kept in one picture (the atlas). What makes the website's pictures soft is that every corner, every wall under a
   ledge and the roof under a table sees less of the sky. That does not change when the camera moves, so it is counted
   once: for each of some directions round the site one small shadow picture is drawn, and every point of every
   surface adds what it sees in that direction. The view then reads one point of the atlas for each pixel.
   A point of the atlas holds: r the sky it sees, g the ground it sees (from below), b the light thrown back by what
   stands in the way, a 1 where it is worked out. The colours of the three come from the lights of the scene (the
   hemisphere light: sky and ground; the ambient light: thrown back), so the time of day changes without counting again.
   For the eye only: the engine and the shade do not read anything here. */
(function (root) {
  const RP = root.RP || (root.RP = {}), T = root.THREE;
  RP.look = RP.look || {};
  const BK = (RP.look.bake = { size: 1024, tall: 1024, dirs: 128, first: 24, batch: 8, map: 1024, ours: 12, others: 6, ground: 6, dim: 0.15, wall: 0.17, sunny: 1.15, done: 0, total: 0, ok: null, stats: {} });
  let R = null, out = null, acc = null, depth = null, sunD = null, cam = null, q = null, C = new T.Vector3(), rad = 30, state = 'none', onMore = null, sig = '', high = 0, sets = [], kept = new Map();

  /* the light of the atlas in every lit material: in place of the even light of the sky and the ground */
  const PATCH = 'irradiance += lightMapIrradiance;';
  function patch() {
    const ch = T.ShaderChunk;
    if (ch.lights_fragment_maps.indexOf('skySeen') >= 0) return;
    // the second light of that kind is no light of its own: it only turns the first (above)
    ch.lights_fragment_begin = ch.lights_fragment_begin.replace(/#pragma unroll_loop_start\s+for \( int i = 0; i < NUM_HEMI_LIGHTS; i \+\+ \) \{\s+irradiance \+= getHemisphereLightIrradiance\( hemisphereLights\[ i \], geometryNormal \);\s+\}\s+#pragma unroll_loop_end/, 'irradiance += getHemisphereLightIrradiance( hemisphereLights[ 0 ], geometryNormal );');
    ch.lights_fragment_maps = ch.lights_fragment_maps.replace(PATCH, `
      float skySeen = 1.0;
      #if NUM_HEMI_LIGHTS > 0
        if ( lightMapTexel.a > 0.5 ) {
          // the sky is not the same all round: light.js says how much more of it a wall gets that looks to where the sun is, and one that looks away
          #if NUM_HEMI_LIGHTS > 1
            vec3 round = mix( getHemisphereLightIrradiance( hemisphereLights[ 1 ], normal ), vec3( 1.0 ), abs( dot( normal, hemisphereLights[ 0 ].direction ) ) );
          #else
            vec3 round = vec3( 1.0 );
          #endif
          // what is neither sky nor ground nor a floor in the sun is a thing in the shade: it sends back a little of the sky's light, as blue as that is
          float up = dot( normal, hemisphereLights[ 0 ].direction ), hid = clamp( 1.0 + 0.19 * ( 1.0 - up * up ) - lightMapTexel.r - lightMapTexel.g - lightMapTexel.b, 0.0, 1.0 );
          // a floor that sees little of the sky sees the lowest of it, and that is paler than what is overhead (by the sky of the website's picture)
          vec3 sky = hemisphereLights[ 0 ].skyColor * mix( vec3( 1.12, 1.02, 0.78 ), vec3( 1.0 ), clamp( max( lightMapTexel.r, 1.0 - max( up, 0.0 ) ), 0.0, 1.0 ) );
          irradiance = ( lightMapTexel.r * round + ( ${BK.dim.toFixed(3)} + 0.2 * smoothstep( 0.75, 1.05, hid ) ) * hid ) * sky + lightMapTexel.g * hemisphereLights[ 0 ].groundColor + lightMapTexel.b * ambientLightColor;
          skySeen = clamp( lightMapTexel.r + 0.35 * lightMapTexel.g, 0.0, 1.0 );
        } else if ( ambientLightColor.g > 0.0 ) irradiance = 0.78 * irradiance - 0.53 * ambientLightColor;
      #endif`) + `
      #if defined( USE_LIGHTMAP ) && defined( RE_IndirectDiffuse )
        #if defined( USE_ENVMAP ) && defined( STANDARD ) && defined( ENVMAP_TYPE_CUBE_UV )
          if ( lightMapTexel.a > 0.5 ) iblIrradiance = vec3( 0.0 );
        #endif
      #endif`;
    ch.lights_fragment_end = `
      #if defined( USE_LIGHTMAP ) && defined( RE_IndirectDiffuse ) && defined( RE_IndirectSpecular )
        radiance *= 0.18 + 0.82 * skySeen;
      #endif
      ` + ch.lights_fragment_end;
  }

  /* The work of the graphics chip, four directions at a time, so that a phone changes the picture it draws into as seldom as
     can be (that costs it more than the drawing):
     1. the site as seen from four directions, a quarter each of one picture of depths, in one drawing;
     2. every chart as a rectangle of its own in the atlas, every small triangle as two by two points: where a point of it lies
        is worked out from its corner and its two sides. So nothing is sent or read but a few numbers a chart (it was a
        picture of 16 MB with the place of every point, made again and sent for every change), nothing is drawn where the
        atlas is empty, and a chart that looks away from all four directions is left out;
     3. when there is something to show: what was counted, divided, and evened over neighbours of the same chart.
     The four directions are written out one after the other: a list read by the number of a loop took the phone of the build machine down with
     the app (its graphics chip is a program, and it read far outside the list; 26 Dec 2026). For the points of a picture no list is read by a number worked out. */
  const SEEN = `precision highp float; precision highp int; precision highp sampler2DShadow;
    uniform sampler2DShadow tDepth; uniform mat4 m[ 4 ]; uniform vec3 d[ 4 ]; uniform vec3 w[ 4 ]; uniform vec4 box[ 4 ]; uniform sampler2DShadow tSun; uniform mat4 ms; uniform float lit; uniform vec4 far4; layout(location = 0) out vec4 o;
    vec4 seen( vec3 at, vec3 n, float foot ) {
      vec4 s = vec4( 0.0 ); vec3 a, p, q; float c, v, back;
      ${[0, 1, 2, 3].map((i) => `c = dot( n, d[ ${i} ] );
      if ( c > 0.0 ) {
        a = at + n * 0.022 + d[ ${i} ] * 0.03; p = ( m[ ${i} ] * vec4( a, 1.0 ) ).xyz; back = d[ ${i} ].y < 0.0 ? w[ ${i} ].z : w[ ${i} ].z * ( 1.0 - 0.8 * max( n.y, 0.0 ) );
        v = textureLod( tDepth, vec3( clamp( p.xy, box[ ${i} ].xy, box[ ${i} ].zw ), p.z ), 0.0 );
        // w: the light of this direction where the sky is seen, where the ground is seen, where something stands in the way
        // looking down: is the floor it meets in the sun? The foot of this wall says how deep the floor lies (3 m away at most)
        if ( d[ ${i} ].y < 0.0 && lit > 0.5 ) { q = a + d[ ${i} ] * min( clamp( at.y - foot, 0.025, 6.4 ) / max( - d[ ${i} ].y, 0.001 ), 3.0 ); back = textureLod( tSun, ( ms * vec4( q.x, q.y + 0.02, q.z, 1.0 ) ).xyz, 0.0 ); }
        // looking up from a floor: still something in the way from 2.9 m higher (over every table and stair room)? Then it is the wall of a tall house next door, and far4
        // says how light it is when it faces the sun. In the sun it is when the air before it is, here or farther on
        else if ( far4[ ${i} ] * n.y * ( 1.0 - v ) > 0.01 ) {
          q = a + vec3( 0.0, 2.9, 0.0 ); p = ( m[ ${i} ] * vec4( q, 1.0 ) ).xyz;
          if ( textureLod( tDepth, vec3( clamp( p.xy, box[ ${i} ].xy, box[ ${i} ].zw ), p.z ), 0.0 ) < 0.5 ) {
            q = a + vec3( 0.0, 2.0, 0.0 ) + d[ ${i} ] * 0.4;
            back += far4[ ${i} ] * n.y * max( textureLod( tSun, ( ms * vec4( q, 1.0 ) ).xyz, 0.0 ), textureLod( tSun, ( ms * vec4( q + d[ ${i} ] * 1.4, 1.0 ) ).xyz, 0.0 ) );
          }
        }
        s += vec4( v * w[ ${i} ].x, v * w[ ${i} ].y, ( 1.0 - v ) * back, 1.0 ) * c;
      }`).join('\n      ')}
      return s;
    }`;
  const VS_CHART = `precision highp float; in vec3 position; in vec4 rect; in vec4 P; in vec3 U; in vec3 V; in vec3 N; uniform vec2 size; uniform vec3 d[ 4 ];
    flat out vec4 vR; flat out vec4 vP; flat out vec3 vU; flat out vec3 vV; flat out vec3 vN;
    void main() {
      vR = rect; vP = P; vU = U; vV = V; vN = N;
      float c = max( max( dot( N, d[ 0 ] ), dot( N, d[ 1 ] ) ), max( dot( N, d[ 2 ] ), dot( N, d[ 3 ] ) ) );
      gl_Position = c > 0.0 ? vec4( ( rect.xy + position.xy * rect.zw ) / size * 2.0 - 1.0, 0.0, 1.0 ) : vec4( 2.0, 2.0, 2.0, 1.0 );
    }`;
  const FS_CHART = SEEN + `
    flat in vec4 vR; flat in vec4 vP; flat in vec3 vU; flat in vec3 vV; flat in vec3 vN;
    void main() { vec2 f = clamp( ( gl_FragCoord.xy - 1.5 - vR.xy ) / ( vR.zw - 3.0 ), 0.0, 1.0 ); o = seen( vP.xyz + vU * f.x + vV * f.y, vN, vP.w ); }`;
  // a small triangle: its corners at three of its four points, the middle of its long side at the fourth, so that the light runs evenly
  const VS_CELL = `precision highp float; precision highp int; in vec3 position; in vec3 A; in vec3 B; in vec3 D; in vec4 nA; in vec4 nB; in vec4 nD; in float foot; uniform vec2 size; uniform float row0;
    flat out vec3 vX; flat out vec3 vA; flat out vec3 vB; flat out vec3 vD; flat out vec3 wA; flat out vec3 wB; flat out vec3 wD;
    void main() {
      int k = int( size.x ) / 2; vX = vec3( float( ( gl_InstanceID % k ) * 2 ), row0 + float( ( gl_InstanceID / k ) * 2 ), foot );
      vA = A; vB = B; vD = D; wA = nA.xyz; wB = nB.xyz; wD = nD.xyz;
      gl_Position = vec4( ( vX.xy + position.xy * 2.0 ) / size * 2.0 - 1.0, 0.0, 1.0 );
    }`;
  const FS_CELL = SEEN + `
    flat in vec3 vX; flat in vec3 vA; flat in vec3 vB; flat in vec3 vD; flat in vec3 wA; flat in vec3 wB; flat in vec3 wD;
    void main() {
      vec2 f = gl_FragCoord.xy - vX.xy; vec3 p, n;
      if ( f.y < 1.0 ) { if ( f.x < 1.0 ) { p = vA; n = wA; } else { p = vB; n = wB; } } else if ( f.x < 1.0 ) { p = vD; n = wD; } else { p = ( vB + vD ) * 0.5; n = wB + wD; }
      o = seen( p, normalize( n + vec3( 1e-6 ) ), vX.z );
    }`;
  const VS_OCC = 'precision highp float; in vec3 position; uniform mat4 m[ 4 ]; void main() { gl_Position = m[ gl_InstanceID ] * vec4( position, 1.0 ); }';
  // what was counted, evened over neighbours of the same chart; a point inside a wall takes the light of points further round it
  const VS_EVEN = 'precision highp float; in vec3 position; in vec4 rect; in vec3 fix; uniform vec2 size; flat out ivec4 vR; flat out vec3 vF; void main() { vF = fix; vR = ivec4( rect.xy, rect.xy + rect.zw - 1.0 ); gl_Position = vec4( ( rect.xy + position.xy * rect.zw ) / size * 2.0 - 1.0, 0.0, 1.0 ); }';
  // least: a point that sees less than this of sky and ground lies inside a wall; under 48 directions that says nothing yet (deep shade stood as bright blocks on a slow phone)
  // the light thrown back comes from few directions: it is evened twice as wide as the rest (it stood on a wall in the shade as stains). far: 2 while few directions
  // are counted, as on a slow phone: the edges of single directions were clouds on a wall, as if it were damp
  const FS_EVEN = `precision highp float; precision highp int; uniform sampler2D tAcc; uniform int far; uniform float least; flat in ivec4 vR; flat in vec3 vF; layout(location = 0) out vec4 o;
    bool good( const in ivec2 q, out vec4 a ) {
      if ( q.x < vR.x || q.y < vR.y || q.x > vR.z || q.y > vR.w ) return false;
      a = texelFetch( tAcc, q, 0 ); if ( a.a <= 0.0 ) return false;
      a /= a.a; return a.r + a.g >= least;
    }
    void main() {
      ivec2 c = ivec2( gl_FragCoord.xy ); vec4 a, t = vec4( 0.0 ); vec2 u = vec2( 0.0 );
      for ( int y = - 2; y <= 2; y ++ ) for ( int x = - 2; x <= 2; x ++ ) {
        float w = exp( - 0.36 * float( x * x + y * y ) );
        if ( good( c + far * ivec2( x, y ), a ) ) t += vec4( a.rgb, 1.0 ) * w;
        if ( good( c + 2 * far * ivec2( x, y ), a ) ) u += vec2( a.b, 1.0 ) * w;
      }
      // none round here sees sky or ground: what was counted for this point itself. Nothing counted yet: the even light
      a = texelFetch( tAcc, c, 0 );
      o = t.a > 0.0 ? vec4( vec3( t.rg / t.a, u.y > 0.0 ? u.x / u.y : t.b / t.a ) * vF, 1.0 ) : a.a > 0.0 ? vec4( a.rgb / a.a * vF, 1.0 ) : vec4( 0.0 );
    }`;
  const VS_BAND = 'precision highp float; in vec3 position; uniform vec2 band; void main() { gl_Position = vec4( position.x * 2.0 - 1.0, mix( band.x, band.y, position.y ) * 2.0 - 1.0, 0.0, 1.0 ); }';
  const FS_BAND = 'precision highp float; uniform sampler2D tAcc; layout(location = 0) out vec4 o; void main() { vec4 a = texelFetch( tAcc, ivec2( gl_FragCoord.xy ), 0 ); o = a.a > 0.0 ? vec4( a.rgb / a.a, 1.0 ) : vec4( 0.0 ); }';

  /* A driver that fails in this work takes the app down with it. So the phone keeps a note from the first count until its graphics chip is through
     with it. The note still there at the next start says that the app ended in the middle of it: this phone goes without this light from then on.
     Nothing is missing (scene.js has an even light for it), the shade is flatter; a crash comes once, not at every start. The number in NOTE goes up
     with every change of the shaders here: each phone then tries again */
  const NOTE = 'suryax.skylight.1';
  const note = (v) => { try { if (v === undefined) return root.localStorage.getItem(NOTE); if (v) root.localStorage.setItem(NOTE, v); else root.localStorage.removeItem(NOTE); } catch (e) { /* storage closed: no note */ } return null; };
  let sure = false, given = false;
  /* the graphics chip is through with a count (pace.js hears it from the chip itself) */
  BK.sure = () => { if (sure) return; sure = true; note(''); };
  BK.unsure = () => BK.ok && !given && !sure && state !== 'none';
  // put away in that moment: a phone may close an app that is not seen, and that is no fault of the chip
  if (root.document && root.document.addEventListener) root.document.addEventListener('visibilitychange', () => { if (root.document.hidden && !sure && note() === 'counting') note(''); });

  BK.init = function (renderer, more) {
    R = renderer; onMore = more || null;
    const ex = R.extensions;
    if (note() === 'counting') note('without');
    BK.ok = !!(R.capabilities.isWebGL2 && (ex.has('EXT_color_buffer_float') || ex.has('EXT_color_buffer_half_float'))) && root.SURYAX_BAKE !== 0 && note() !== 'without';
    if (!BK.ok) console.log('ROOFAPP light: this phone goes without the light of the sky (' + (note() || 'its graphics chip does not draw half floats') + ')');
    if (!BK.ok) return false;
    patch();
    const N = BK.size, half = (f) => new T.WebGLRenderTarget(N, 128, { type: T.HalfFloatType, format: T.RGBAFormat, depthBuffer: false, magFilter: f, minFilter: f, generateMipmaps: false });
    acc = half(T.NearestFilter); out = half(T.LinearFilter); high = 128;
    out.texture.channel = 1;
    BK.tex = out.texture;
    const depths = (n) => { const t = new T.DepthTexture(n, n, T.UnsignedShortType); t.compareFunction = T.LessEqualCompare; t.magFilter = t.minFilter = T.LinearFilter; return new T.WebGLRenderTarget(n, n, { depthTexture: t, depthBuffer: true, format: T.RedFormat, type: T.UnsignedByteType, magFilter: T.NearestFilter, minFilter: T.NearestFilter, generateMipmaps: false }); };
    depth = depths(BK.map * 2); sunD = depths(BK.map);
    cam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 2);
    const u = { m: { value: new Float32Array(64) }, d: { value: new Float32Array(12) }, w: { value: new Float32Array(12) }, box: { value: new Float32Array(16) }, tDepth: { value: depth.depthTexture }, tSun: { value: sunD.depthTexture }, ms: { value: new T.Matrix4() }, lit: { value: 0 }, far4: { value: new T.Vector4() }, size: { value: new T.Vector2(N, 128) }, row0: { value: 0 }, tAcc: { value: acc.texture }, band: { value: new T.Vector2() } };
    const o = { value: new Float32Array(64) };
    const raw = (vertexShader, fragmentShader, uniforms, more) => new T.RawShaderMaterial(Object.assign({ glslVersion: T.GLSL3, vertexShader, fragmentShader, uniforms, depthTest: false, depthWrite: false, blending: T.NoBlending, toneMapped: false }, more || {}));
    const sum = { transparent: true, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneFactor, blendSrcAlpha: T.OneFactor, blendDstAlpha: T.OneFactor, blendEquation: T.AddEquation };
    const part = (scene, m) => { const x = new T.Mesh(new T.BufferGeometry(), m); x.frustumCulled = false; x.matrixAutoUpdate = false; scene.add(x); return x; };
    q = { u, o, far: { value: 1 }, least: { value: 0.006 }, sOcc: new T.Scene(), sAdd: new T.Scene(), sEven: new T.Scene(), cam: new T.OrthographicCamera(-1, 1, 1, -1, 0, 1) };
    q.occ = part(q.sOcc, raw(VS_OCC, 'precision mediump float; layout(location = 0) out vec4 o; void main() { o = vec4( 1.0 ); }', { m: o }, { depthTest: true, depthWrite: true, colorWrite: false, side: T.DoubleSide }));
    q.chart = part(q.sAdd, raw(VS_CHART, FS_CHART, { m: u.m, d: u.d, w: u.w, box: u.box, tDepth: u.tDepth, tSun: u.tSun, ms: u.ms, lit: u.lit, far4: u.far4, size: u.size }, sum));
    q.cell = part(q.sAdd, raw(VS_CELL, FS_CELL, { m: u.m, d: u.d, w: u.w, box: u.box, tDepth: u.tDepth, tSun: u.tSun, ms: u.ms, lit: u.lit, far4: u.far4, size: u.size, row0: u.row0 }, sum));
    q.even = part(q.sEven, raw(VS_EVEN, FS_EVEN, { tAcc: u.tAcc, size: u.size, far: q.far, least: q.least }));
    q.band = part(q.sEven, raw(VS_BAND, FS_BAND, { tAcc: u.tAcc, band: u.band }));
    q.band.geometry = quad(new T.BufferGeometry());
    clearOut();
    return true;
  };
  const quad = (g) => { g.setAttribute('position', new T.BufferAttribute(new Float32Array([0, 0, 0, 1, 0, 0, 0, 1, 0, 1, 1, 0]), 3)); g.setIndex([0, 1, 2, 2, 1, 3]); return g; };
  function clearOut() { const c = R.getClearColor(new T.Color()), a = R.getClearAlpha(), t = R.getRenderTarget(); R.setClearColor(0x000000, 0); R.setRenderTarget(out); R.clear(true, false, false); R.setRenderTarget(t); R.setClearColor(c, a); }

  /* ---------- the surfaces laid out in the atlas ---------- */
  const skip = (x) => {
    const u = x.userData || {}, mt = Array.isArray(x.material) ? x.material[0] : x.material;
    return !x.isMesh || x.isInstancedMesh || !mt || !mt.isMeshStandardMaterial || mt.visible === false || u.nobake || !x.geometry || !x.geometry.attributes.position || !x.geometry.attributes.normal;
  };
  /* A change of one number builds the whole site again, but most of its meshes come back point for point the same. Each is
     known by a mark of all its numbers (points, normals, colours, its place); what was worked out for it the last time is taken again */
  const bits = new Float32Array(16), bitsI = new Int32Array(bits.buffer);
  let h1 = 0, h2 = 0;
  const mixInts = (a) => { let h = h1, k = h2; for (let i = 0; i < a.length; i++) { const v = a[i]; h = Math.imul(h ^ v, 16777619); h ^= h >>> 15; k = (Math.imul(k, 31) + v) | 0; } h1 = h; h2 = k; };
  const mixIndex = (a) => { let h = h1; for (let i = 0; i < a.length; i++) h = Math.imul(h ^ a[i], 16777619); h1 = h; };
  function markOf(x) {
    const g = x.geometry;
    h1 = 0x811c9dc5 | 0; h2 = 17;
    for (const k in g.attributes) { if (k === 'uv1') continue; const a = g.attributes[k]; if (!(a.array instanceof Float32Array) || a.isInterleavedBufferAttribute) return ''; mixInts(new Int32Array(a.array.buffer, a.array.byteOffset, a.array.length)); }
    if (g.index) mixIndex(g.index.array);
    for (const q of g.groups) { h2 = (Math.imul(h2, 31) + q.start * 7 + q.count * 3 + q.materialIndex) | 0; }
    bits.set(x.matrixWorld.elements); mixInts(bitsI);
    return g.attributes.position.count + ':' + h1 + ':' + h2;
  }
  /* one mesh: its triangles in the world, those of one plane together when they make a surface worth a picture of its own (a
     chart), the small ones each with four points */
  function cut(x, g) {
    const P = g.attributes.position, Q = g.attributes.normal, n = P.count, m = x.matrixWorld.elements, wp = new Float32Array(n * 3), wn = new Float32Array(n * 3);
    let x0 = 1e9, y0 = 1e9, z0 = 1e9, x1 = -1e9, y1 = -1e9, z1 = -1e9;
    for (let i = 0; i < n; i++) {
      const a = P.getX(i), b = P.getY(i), c = P.getZ(i), d = Q.getX(i), e = Q.getY(i), f = Q.getZ(i);
      const X = (wp[i * 3] = m[0] * a + m[4] * b + m[8] * c + m[12]), Y = (wp[i * 3 + 1] = m[1] * a + m[5] * b + m[9] * c + m[13]), Z = (wp[i * 3 + 2] = m[2] * a + m[6] * b + m[10] * c + m[14]);
      wn[i * 3] = m[0] * d + m[4] * e + m[8] * f; wn[i * 3 + 1] = m[1] * d + m[5] * e + m[9] * f; wn[i * 3 + 2] = m[2] * d + m[6] * e + m[10] * f;
      if (X < x0) x0 = X; if (X > x1) x1 = X; if (Y < y0) y0 = Y; if (Y > y1) y1 = Y; if (Z < z0) z0 = Z; if (Z > z1) z1 = Z;
    }
    const planes = new Map(), charts = [], small = [];
    for (let t = 0; t < n; t += 3) {
      const i = t * 3, ax = wp[i], ay = wp[i + 1], az = wp[i + 2], ux = wp[i + 3] - ax, uy = wp[i + 4] - ay, uz = wp[i + 5] - az, vx = wp[i + 6] - ax, vy = wp[i + 7] - ay, vz = wp[i + 8] - az;
      let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const l = Math.hypot(nx, ny, nz);
      if (l < 1e-9) { small.push(t); continue; }
      nx /= l; ny /= l; nz /= l;
      // a rounded surface keeps the soft normals of its corners: its triangles stay small ones
      const flat = Math.abs(wn[i] * nx + wn[i + 1] * ny + wn[i + 2] * nz) > 0.999 && Math.abs(wn[i + 3] * nx + wn[i + 4] * ny + wn[i + 5] * nz) > 0.999 && Math.abs(wn[i + 6] * nx + wn[i + 7] * ny + wn[i + 8] * nz) > 0.999;
      if (!flat || l < 0.004) { small.push(t); continue; }
      // the side that is lit is the one the normals look to
      if (wn[i] * nx + wn[i + 1] * ny + wn[i + 2] * nz < 0) { nx = -nx; ny = -ny; nz = -nz; }
      const face = ((Math.round(nx * 120) + 120) * 241 + Math.round(ny * 120) + 120) * 241 + Math.round(nz * 120) + 120, key = face * 2000001 + Math.round((nx * ax + ny * ay + nz * az) * 250) + 1000000;
      let p = planes.get(key); if (!p) planes.set(key, (p = { n: [nx, ny, nz], key: face, tris: [], area: 0 }));
      p.tris.push(t); p.area += l / 2;
    }
    for (const p of planes.values()) {
      // the plane's own axes: level and upright for a wall; along the longest edge for a floor
      const [nx, ny, nz] = p.n; let ux, uy, uz;
      if (Math.abs(ny) < 0.9) { const h = Math.hypot(nx, nz); ux = nz / h; uy = 0; uz = -nx / h; }
      else { let best = 0; ux = 1; uy = 0; uz = 0; for (const t of p.tris) for (let k = 0; k < 3; k++) { const i = (t + k) * 3, j = (t + ((k + 1) % 3)) * 3, dx = wp[j] - wp[i], dy = wp[j + 1] - wp[i + 1], dz = wp[j + 2] - wp[i + 2], L = Math.hypot(dx, dy, dz); if (L > best) { best = L; ux = dx / L; uy = dy / L; uz = dz / L; } } }
      const vx = ny * uz - nz * uy, vy = nz * ux - nx * uz, vz = nx * uy - ny * ux;
      let u0 = 1e9, u1 = -1e9, v0 = 1e9, v1 = -1e9;
      for (const t of p.tris) for (let k = 0; k < 3; k++) { const i = (t + k) * 3, a = wp[i] * ux + wp[i + 1] * uy + wp[i + 2] * uz, b = wp[i] * vx + wp[i + 1] * vy + wp[i + 2] * vz; if (a < u0) u0 = a; if (a > u1) u1 = a; if (b < v0) v0 = b; if (b > v1) v1 = b; }
      const w = u1 - u0, h = v1 - v0;
      // a long narrow face (a side of a post, a purlin, a brace) has one of its own too: three corners told nothing of the dark at its foot
      const narrow = Math.max(w, h) >= 0.5 && Math.min(w, h) >= 0.012;
      if ((!narrow && (w * h < 0.05 || Math.min(w, h) < 0.05)) || p.area < 0.25 * w * h * 0.2) { for (const t of p.tris) small.push(t); continue; }
      p.u = [ux, uy, uz]; p.v = [vx, vy, vz]; p.box = [u0, v0, w, h]; p.d = nx * wp[p.tris[0] * 3] + ny * wp[p.tris[0] * 3 + 1] + nz * wp[p.tris[0] * 3 + 2]; p.at = -1;
      // the foot of a wall: how deep the floor lies before it (null: the foot of the whole thing)
      p.foot = null; if (Math.abs(ny) < 0.5) { p.foot = 1e9; for (const t of p.tris) for (let k = 0; k < 3; k++) p.foot = Math.min(p.foot, wp[(t + k) * 3 + 1]); }
      charts.push(p);
    }
    const sp = new Float32Array(small.length * 9), sn = new Int8Array(small.length * 12);
    for (let i = 0; i < small.length; i++) { const t = small[i] * 3; for (let k = 0; k < 9; k++) sp[i * 9 + k] = wp[t + k]; for (let k = 0; k < 3; k++) for (let j = 0; j < 3; j++) sn[i * 12 + k * 4 + j] = Math.round(Math.max(-1, Math.min(1, wn[t + k * 3 + j])) * 127); }
    const uv = new T.BufferAttribute(new Float32Array(n * 2), 2); g.setAttribute('uv1', uv);
    return { g, n, wp, charts, small, sp, sn, uv, box: [x0, y0, z0, x1, y1, z1], cell: -1, tall: 0 };
  }
  function layout(list, oursOf) {
    const L = { all: [], charts: [], cells: 0, occN: 0, fresh: 0, sig: '' }, next = new Map(), used = new Set(), low = new Map(), sig = [];
    for (const x of list) {
      x.updateWorldMatrix(true, false);
      const key = markOf(x); let r = key && !next.has(key) ? kept.get(key) : null;
      if (r) { if (x.geometry !== r.g) { x.geometry.dispose(); x.geometry = r.g; } }
      else {
        let g = x.geometry;
        if (g.index || used.has(g)) { const k = g.index ? g.toNonIndexed() : g.clone(); k.userData = g.userData; x.geometry = k; g.dispose(); g = k; }
        r = cut(x, g); L.fresh++;
      }
      used.add(r.g); if (key) next.set(key, r);
      // what throws no shadow of the sun (bolts, ribs, the wires over a fan) throws none of the sky: too thin for a picture of depths
      r.occ = !x.userData.noocc && (x.castShadow || x.userData.ground === true || BK.all === true);
      const rho = (x.userData.ground ? BK.ground : oursOf(x) ? BK.ours : BK.others);
      for (const p of r.charts) { p.rho = rho; p.of = r; L.charts.push(p); }
      // the lowest point of each thing (a table with its columns, a tank): for what hangs and for the small parts
      const up = x.parent || x; r.up = up; low.set(up, Math.min(low.has(up) ? low.get(up) : 1e9, r.box[1]));
      L.all.push(r); L.cells += r.small.length; if (r.occ) L.occN += r.n;
      sig.push(key || Math.random(), r.occ ? 1 : 0, rho);
    }
    for (const r of L.all) { r.foot = low.get(r.up); r.up = null; }
    kept = next; L.sig = [BK.size, BK.tall, BK.thick || 1, BK.back || 0].concat(sig).join();
    return L;
  }
  /* the charts on shelves, the highest first, the small triangles in the rows after them. When all of it does not fit the
     others and the ground become coarser first, then our house a little; a site too big for that gets an atlas twice as high */
  function pack(L) { return fit(L, BK.tall, 0.6) || ((BK.thick || 1) >= 1 && fit(L, BK.tall * 2, 0.4)) || fit(L, BK.tall, 0.1); }
  function fit(L, M, least) {
    const N = BK.size, rowsSmall = Math.ceil(L.cells / (N / 2)) * 2, fine = BK.thick || 1;
    if (rowsSmall + 3 > M) return false;
    for (let step = 0, k = fine, far = fine; k > least * fine; step++) {
      const list = L.charts.map((p) => { const r = p.rho * (p.rho >= BK.ours ? k : far); p.W = Math.max(2, Math.ceil(p.box[2] * r)) + 3; p.H = Math.max(2, Math.ceil(p.box[3] * r)) + 3; if (p.W > N - 2) p.W = N - 2; if (p.H > N - 2) p.H = N - 2; p.turn = p.H > p.W; if (p.turn) { const t = p.W; p.W = p.H; p.H = t; } return p; }).sort((a, b) => b.H - a.H);
      let x = 0, y = 2, shelf = 0, ok = true;
      for (const p of list) { if (x + p.W > N) { x = 0; y += shelf; shelf = 0; } if (!shelf) shelf = p.H; p.X = x; p.Y = y; x += p.W; if (y + p.H + 1 + rowsSmall > M) { ok = false; break; } }
      if (ok) { L.row0 = y + shelf + ((y + shelf) & 1); L.k = k; L.far = far; L.rowsSmall = rowsSmall; return true; }
      far *= 0.82; if (step > 2) k *= 0.82;
    }
    return false;
  }
  /* where each corner of each triangle reads the atlas; only for what has another place there than the last time */
  function place(L) {
    const N = BK.size, H = high; let c0 = 0;
    for (const r of L.all) {
      const uv = r.uv.array, wp = r.wp, all = r.tall !== H; let any = all;
      for (const p of r.charts) {
        const [u0, v0, w, h] = p.box, a = p.turn ? h : w, b = p.turn ? w : h, U = p.turn ? p.v : p.u, V = p.turn ? p.u : p.v, a0 = p.turn ? v0 : u0, b0 = p.turn ? u0 : v0, sa = (p.W - 3) / a, sb = (p.H - 3) / b;
        p.side = [a, b, U, V, a0, b0];
        const at = ((p.X * 2048 + p.Y) * 2048 + p.W) * 4096 + p.H * 2 + (p.turn ? 1 : 0);
        if (p.at === at && !all) continue;
        p.at = at; any = true;
        for (const t of p.tris) for (let k = 0; k < 3; k++) { const c = t + k, i = c * 3, s = wp[i] * U[0] + wp[i + 1] * U[1] + wp[i + 2] * U[2], e = wp[i] * V[0] + wp[i + 1] * V[1] + wp[i + 2] * V[2]; uv[c * 2] = (p.X + 1.5 + (s - a0) * sa) / N; uv[c * 2 + 1] = (p.Y + 1.5 + (e - b0) * sb) / H; }
      }
      const cell = L.row0 * 4194304 + c0;
      if (r.cell !== cell || all) {
        r.cell = cell; if (r.small.length) any = true;
        for (let i = 0; i < r.small.length; i++) { const c = c0 + i, X = (c % (N / 2)) * 2, Y = L.row0 + Math.floor(c / (N / 2)) * 2, t = r.small[i] * 2; uv[t] = (X + 0.5) / N; uv[t + 1] = (Y + 0.5) / H; uv[t + 2] = (X + 1.5) / N; uv[t + 3] = (Y + 0.5) / H; uv[t + 4] = (X + 0.5) / N; uv[t + 5] = (Y + 1.5) / H; }
      }
      c0 += r.small.length; r.tall = H; if (any) r.uv.needsUpdate = true;
    }
  }
  /* the numbers for the graphics chip: 16 a chart, three corners a small triangle, and what stands in the way in one piece */
  function send(L) {
    const f = new Float32Array(L.charts.length * 17); let i = 0;
    for (const p of L.charts) {
      const [a, b, U, V, a0, b0] = p.side, n = p.n;
      f[i] = p.X; f[i + 1] = p.Y; f[i + 2] = p.W; f[i + 3] = p.H;
      for (let k = 0; k < 3; k++) { f[i + 4 + k] = n[k] * p.d + U[k] * a0 + V[k] * b0; f[i + 8 + k] = U[k] * a; f[i + 11 + k] = V[k] * b; f[i + 14 + k] = n[k]; }
      f[i + 7] = p.foot == null ? p.of.foot : p.foot; i += 17;
    }
    const sp = new Float32Array(L.cells * 9), sn = new Int8Array(L.cells * 12), ft = new Float32Array(L.cells), arr = new Float32Array(L.occN * 3), lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; let c = 0, k = 0;
    for (const r of L.all) {
      sp.set(r.sp, c * 9); sn.set(r.sn, c * 12); ft.fill(r.foot, c, c + r.small.length); c += r.small.length;
      if (r.occ) { arr.set(r.wp, k); k += r.wp.length; for (let j = 0; j < 3; j++) { lo[j] = Math.min(lo[j], r.box[j]); hi[j] = Math.max(hi[j], r.box[j + 3]); } }
    }
    const many = (data, stride, list, norm) => (g) => { const ib = new T.InstancedInterleavedBuffer(data, stride, 1); let at = 0; for (const [name, n] of list) { g.setAttribute(name, new T.InterleavedBufferAttribute(ib, n, at, !!norm)); at += n; } return g; };
    const put = (x, n, ...f2) => { x.geometry.dispose(); const g = quad(new T.InstancedBufferGeometry()); for (const y of f2) y(g); g.instanceCount = n; x.geometry = g; x.visible = n > 0; };
    q.fix = new T.InstancedBufferAttribute(new Float32Array(L.charts.length * 3), 3); q.faces = L.charts;
    put(q.chart, L.charts.length, many(f, 17, [['rect', 4], ['P', 4], ['U', 3], ['V', 3], ['N', 3]])); put(q.even, L.charts.length, many(f, 17, [['rect', 4]]), (g) => g.setAttribute('fix', q.fix));
    put(q.cell, L.cells, many(sp, 9, [['A', 3], ['B', 3], ['D', 3]]), many(sn, 12, [['nA', 4], ['nB', 4], ['nD', 4]], true), (g) => g.setAttribute('foot', new T.InstancedBufferAttribute(ft, 1)));
    q.band.visible = L.cells > 0;
    q.occ.geometry.dispose(); q.occ.geometry = new T.InstancedBufferGeometry(); q.occ.geometry.setAttribute('position', new T.BufferAttribute(arr, 3)); q.occ.visible = L.occN > 0;
    if (L.occN) { C.set((lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2); rad = Math.max(4, Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2 + 0.5); }
  }

  /* a site was built: lay it out and count the first directions at once, the rest a few at a time */
  BK.start = function (world, o) {
    if (!BK.ok || given) return;
    const t0 = performance.now(), list = [];
    world.updateMatrixWorld(true);
    world.traverse((x) => { if (skip(x)) return; let v = true; for (let p = x; p; p = p.parent) if (p.visible === false) v = false; if (v) list.push(x); });
    for (const x of (o && o.extra) || []) if (!skip(x)) list.push(x);
    const L = layout(list, (o && o.ours) || (() => true));
    for (const x of list) for (const m of Array.isArray(x.material) ? x.material : [x.material]) if (m.lightMap !== BK.tex) { m.lightMap = BK.tex; m.needsUpdate = true; }
    // the same site as before (only its colours changed): the light is there already, or goes on being counted
    if (L.sig === sig && state !== 'none') { BK.stats.same = (BK.stats.same || 0) + 1; BK.stats.lay = Math.round(performance.now() - t0); return; }
    if (!pack(L)) { state = 'none'; sig = ''; kept.clear(); clearOut(); return; }
    sig = L.sig;
    const rows = L.row0 + L.rowsSmall, need = Math.ceil(rows / 128) * 128;
    if (need > high || need < high - 256) { high = need; acc.setSize(BK.size, high); out.setSize(BK.size, high); }
    place(L); send(L);
    cam.left = -rad; cam.right = rad; cam.top = rad; cam.bottom = -rad; cam.near = 0; cam.far = rad * 2 + 1; cam.updateProjectionMatrix();
    const u = q.u; u.size.value.set(BK.size, high); u.row0.value = L.row0; u.band.value.set(L.row0 / high, rows / high);
    if (!sure) note('counting');
    begin(BK.dirs, BK.map);
    BK.stats = { meshes: list.length, fresh: L.fresh, charts: L.charts.length, small: L.cells, k: Math.round(L.k * 100) / 100, far: Math.round(L.far * 100) / 100, rows, high, occ: L.occN / 3, rad: Math.round(rad), lay: Math.round(performance.now() - t0) };
    BK.count(Math.min(BK.first, BK.total));
    BK.stats.first = Math.round(performance.now() - t0);
  };
  let wipe = true, turn = 0;
  /* over so many directions, each seen at map by map points */
  function begin(dirs, map) {
    if (depth.width !== map * 2) { depth.setSize(map * 2, map * 2); sunD.setSize(map, map); }
    BK.at = { dirs, map, sun: sunNow() }; sets = fours(dirs); BK.done = 0; BK.total = dirs; state = 'open'; wipe = true; turn = 0;
    q.u.lit.value = BK.at.sun ? 1 : 0;
    // the site as the sun sees it: it tells the floors in the sun from those in the shade
    if (BK.at.sun) { look(BK.at.sun); M0.toArray(q.o.value, 0); q.u.ms.value.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5 - 0.002, 0, 0, 0, 1).multiply(M0); q.occ.geometry.instanceCount = 1; away(() => { R.autoClear = true; R.setRenderTarget(sunD); R.render(q.sOcc, q.cam); }); }
  }
  const NOON = new T.Vector3(0.06, 0.63, 0.77).normalize();
  // where the sun stands (light.js); null: the floors count all alike, as before light.js knew it
  const sunNow = () => { const l = RP.look.light; if (BK.lit === false || !l || !l.dir) return null; const d = l.dir(); return d.y < 0.12 ? NOON : d; };
  /* the sun has gone on by more than 4 degrees since the light was counted (a quarter of an hour) */
  BK.stale = () => { if (!BK.ok || state === 'none' || !BK.at || !BK.at.sun) return false; const d = sunNow(); return !!d && d.dot(BK.at.sun) < 0.9976; };
  /* counted once more for the same site; what is shown stays until all of it is there */
  BK.again = function () { if (BK.ok && state !== 'none') begin(BK.dirs, BK.map); };
  // the directions: evenly over the whole ball for any count (Roberts' sequence); above: the sky, brighter towards the
  // horizon as the sky of the references is (measured: a wall facing away from the sun gets 0.69 of what a roof gets)
  const A1 = 0.7548776662466927, A2 = 0.5698402909980532, SKY = (z) => 0.73 + 1.62 * (1 - z) * (1 - z);
  function dirOf(i) { const z = 1 - 2 * ((0.5 + A1 * (i + 1)) % 1), a = 2 * Math.PI * ((0.5 + A2 * (i + 1)) % 1), s = Math.sqrt(1 - z * z); return new T.Vector3(s * Math.cos(a), z, s * Math.sin(a)); }
  // four at a time, four from above and four from below by turns: a floor has nothing to do for those from below, a ceiling for the others
  function fours(n) {
    const up = [], low = [], list = [];
    for (let i = 0; i < n; i++) { const d = dirOf(i); (d.y >= 0 ? up : low).push(d); }
    while (up.length >= 4 || low.length >= 4) { if (up.length >= 4) list.push(up.splice(0, 4)); if (low.length >= 4) list.push(low.splice(0, 4)); }
    const rest = up.concat(low); while (rest.length) list.push(rest.splice(0, 4));
    return list;
  }
  const M0 = new T.Matrix4(), M1 = new T.Matrix4();
  function look(d) { cam.up.set(Math.abs(d.y) > 0.9 ? 1 : 0, Math.abs(d.y) > 0.9 ? 0 : 1, 0); cam.position.copy(C).addScaledVector(d, rad); cam.lookAt(C); cam.updateMatrixWorld(true); M0.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); }
  function aim(set) {
    const u = q.u, e = 0.5 / BK.at.map, w = u.w.value, d3 = u.d.value, up = back();
    for (let i = 0; i < 4; i++) {
      const d = set[i], x = i & 1, y = i >> 1;
      u.far4.value.setComponent(i, d ? sunny(d) : 0);
      if (!d) { for (let k = 0; k < 3; k++) d3[i * 3 + k] = w[i * 3 + k] = 0; continue; }
      look(d);
      // into its quarter of the picture, and from there to where that quarter is read (0.0004 of the depth nearer, against stripes)
      M1.set(0.5, 0, 0, x - 0.5, 0, 0.5, 0, y - 0.5, 0, 0, 1, 0, 0, 0, 0, 1).multiply(M0).toArray(q.o.value, i * 16);
      M1.set(0.25, 0, 0, 0.25 + x * 0.5, 0, 0.25, 0, 0.25 + y * 0.5, 0, 0, 0.5, 0.5 - 0.0004, 0, 0, 0, 1).multiply(M0).toArray(u.m.value, i * 16);
      u.box.value.set([x * 0.5 + e, y * 0.5 + e, x * 0.5 + 0.5 - e, y * 0.5 + 0.5 - e], i * 4);
      d3[i * 3] = d.x; d3[i * 3 + 1] = d.y; d3[i * 3 + 2] = d.z;
      if (d.y >= 0) { w[i * 3] = SKY(d.y); w[i * 3 + 1] = 0; w[i * 3 + 2] = up; } else { w[i * 3] = 0; w[i * 3 + 1] = 1; w[i * 3 + 2] = 1; }
    }
    q.occ.geometry.instanceCount = set.length;
  }
  /* the wall of a tall house next door that faces the sun: how light it is against a floor in the sun, for one who looks at it along d. It faces the one who looks,
     so it has the sun when the sun is behind him. Between tall houses this is most of the light in the shade of a table (by Blender's pictures of the
     sample site; on an open roof there is no such wall and nothing changes) */
  function sunny(d) {
    const s = BK.at.sun, h = Math.hypot(d.x, d.z); if (!s || d.y <= 0 || h < 0.05) return 0;
    const t = Math.max(0, Math.min(1, (d.y - 0.55) / 0.3)), low = 1 - t * t * (3 - 2 * t);
    return BK.sunny * low * Math.min(2, Math.max(0, -(d.x * s.x + d.z * s.z) / h) / Math.max(0.25, s.y));
  }
  function away(f) {
    const keep = { t: R.getRenderTarget(), auto: R.autoClear, c: R.getClearColor(new T.Color()), a: R.getClearAlpha(), su: R.shadowMap.autoUpdate };
    R.shadowMap.autoUpdate = false; R.setClearColor(0x000000, 0);
    f();
    R.setRenderTarget(keep.t); R.autoClear = keep.auto; R.setClearColor(keep.c, keep.a); R.shadowMap.autoUpdate = keep.su;
  }
  /* n more directions (in fours); quiet: counted, not shown yet (BK.show) */
  BK.count = function (n, quiet) {
    if (!BK.ok || (state !== 'open' && state !== 'enough') || R.getContext().isContextLost()) return;
    away(() => {
      if (wipe) { R.setRenderTarget(acc); R.clear(true, false, false); wipe = false; }
      for (let i = 0; i < n && turn < sets.length; turn++) {
        const set = sets[turn]; aim(set); i += set.length; BK.done += set.length;
        R.autoClear = true; R.setRenderTarget(depth); R.render(q.sOcc, q.cam);
        R.autoClear = false; R.setRenderTarget(acc); R.render(q.sAdd, q.cam);
      }
    });
    if (turn >= sets.length) state = 'done';
    if (!quiet) BK.show();
  };
  /* what an open surface gets from the first k of the directions, by its normal. The first few directions light a wall a little
     lighter or darker than all of them do, and every change of a number would show it for a moment. So each chart is put right
     by what an open surface of its normal gets from all of them: an open wall has its last colour from the first picture on */
  const back = () => BK.back || (BK.at.sun ? BK.wall : 0.45), SK = (d) => (d.y >= 0 ? [SKY(d.y), 0, back()] : [0, 1, 1]);
  function open(n, list) { let c = 0, r = 0, g = 0, b = 0; for (const [d, w] of list) { const x = n[0] * d.x + n[1] * d.y + n[2] * d.z; if (x > 0) { c += x; r += x * w[0]; g += x * w[1]; b += x * w[2]; } } return c ? [r / c, g / c, b / c] : [0, 0, 0]; }
  function putRight() {
    const all = (BK.full || BK).dirs, a = q.fix.array, whole = BK.done >= all, seen = new Map();
    const some = [], every = [];
    if (!whole) { for (let i = 0; i < turn; i++) for (const d of sets[i]) some.push([d, SK(d)]); for (let i = 0; i < all; i++) { const d = dirOf(i); every.push([d, SK(d)]); } }
    q.faces.forEach((p, i) => {
      let k = whole ? [1, 1, 1] : seen.get(p.key);
      if (!k) { const x = open(p.n, some), y = open(p.n, every); seen.set(p.key, (k = x.map((v, j) => (v > 1e-3 ? Math.max(0.25, Math.min(4, y[j] / v)) : 1)))); }
      a[i * 3] = k[0]; a[i * 3 + 1] = k[1]; a[i * 3 + 2] = k[2];
    });
    q.fix.needsUpdate = true;
  }
  BK.show = function () { if (!BK.ok || wipe) return; q.far.value = BK.done < 100 ? 2 : 1; q.least.value = BK.done < 48 ? -1 : 0.006; putRight(); away(() => { R.autoClear = true; R.setRenderTarget(out); R.render(q.sEven, q.cam); }); };
  /* a few more directions; true while there are more to count */
  BK.step = function (n) { if (!BK.ok || state !== 'open') return false; BK.count(n || BK.batch); if (state === 'open' && onMore) onMore(); return state === 'open'; };
  /* all of them, for a picture that is kept (still: a video, whose sun goes on from picture to picture: its light stays). few: so many are enough, the
     picture is a small one; the rest of them is counted if a large one comes */
  BK.finish = function (still, few) {
    if (!BK.ok || state === 'none') return;
    // a phone that counted less for the view counts all of them now
    const f = BK.full || BK; if (BK.at.dirs < f.dirs || BK.at.map < f.map || (!still && BK.stale())) begin(f.dirs, f.map);
    if (state === 'done') return;
    while (state !== 'done' && !(few && BK.done >= few) && !R.getContext().isContextLost()) BK.count(32, true);
    BK.show();
  };
  /* a slow phone stops here (BK.finish goes on where it stopped) */
  BK.enough = function () { if (state !== 'open') return; BK.show(); state = 'enough'; };
  /* the memory of the counting given back (20 MB): only the atlas stays, until something is built */
  BK.rest = function () { if (!BK.ok || state === 'open' || wipe) return; if (state === 'enough') { state = 'done'; BK.at.dirs = 0; } wipe = true; acc.dispose(); depth.dispose(); sunD.dispose(); for (const x of [q.chart, q.cell, q.even, q.occ]) x.geometry.dispose(); };
  BK.state = () => state;
  /* the drawing was taken away and given back: nothing of the atlas is left */
  BK.lost = function () {
    if (!BK.ok) return;
    // taken away in the middle of the first count (a browser ends its graphics so, not the page): not a second time
    if (!sure && note() === 'counting') { note('without'); given = true; }
    state = 'none'; sig = ''; clearOut();
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);

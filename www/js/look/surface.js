/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved.
   Developed by Shravan Chaudhary for ST Green Energy, Agra. Proprietary software:
   not for copying or redistribution without his written permission. */
/* 6.21.0, the look (docs/look/style-guide.md, 3 and 5): the finish of every material by its name: how rough it is, how much of a
   metal, how much of the sky it shows, and the few drawn textures. Colours are the palette's: a texture here is neutral
   (white with a little less in it) and only multiplies the colour. The front, the back and the frame of a panel are whole here.
   26 Dec 2026 ("real-life architectural render ... PBR textures ... with slight natural variation and wear"): no material is one dead
   colour any more. One small picture of unevenness, laid over the site in metres, gives each its grain, its mottling, the rain marks on
   a wall, the difference from one floor slab to the next, the dust on what lies flat (WEAR below). The mean colour stays the palette's. */
(function (root) {
  const RP = root.RP || (root.RP = {}), T = root.THREE;
  RP.look = RP.look || {};
  const SF = (RP.look.surface = {});

  /* ---------- the finishes ----------
     r how rough, m how much of a metal, e how much of the sky's picture it shows (0: none), roof how much of the lit roof it mirrors
     and hue how much of the colour of both it keeps (onRoof below), tex a drawn finish (none: any older texture is taken off; 'keep':
     the older one stays). A name not here is left as it is made. 'wall-peach' is found as 'wall', 'nWall3' as 'nWall', 'coatTint:hdg'
     as 'coatTint' */
  const f = (r, m, e, roof, tex, hue) => ({ r, m: m || 0, e: e || 0, roof: roof || 0, tex: tex || null, hue: hue || 0.5 }), drawnOn = (r, tex) => f(r, 0, 0, 0, tex), STEEL = f(0.43, 0.88, 1.25, 0.95, null, 0.75);
  SF.F = {
    // plaster and concrete: matte, plain
    wall: f(0.9), band: f(0.85), coping: f(0.85), cop: f(0.85), plinth: f(0.9), nWall: f(0.9), nBand: f(0.85), nCoping: f(0.85), nSlab: f(0.9),
    nextWall: f(0.9), nextTrim: f(0.85), nextCop: f(0.85), nextRoof: f(0.9), nextStone: f(0.9),
    archWhite: f(0.9), archCap: f(0.85), archGrey: f(0.7), civil: f(0.92), pole: f(0.92), road: f(0.95), roadEdge: f(0.9),
    // floors (7.0.0: joints and tiles are worked out by the shader, SF.TILE; only broken china is a picture)
    slab: f(0.92), 'slab-mosaic': drawnOn(0.7, 'mosaic'), 'slab-oxide': f(0.62), 'slab-stone': f(0.8), 'slab-white': f(0.85),
    // wood, window, frames
    door: f(0.6, 0, 1.2, 1.1), doorFrame: f(0.85), winFrame: f(0.85), sill: f(0.75), sash: f(0.42, 0, 1.2, 0.4), winGlass: f(0.08, 0, 1.6, 0.35),
    // plastic, enamel, paint
    tank: f(0.34, 0, 1.6, 1.1), tankBlack: f(0.34, 0, 1.6, 1.1), lid: f(0.34, 0, 1.6, 1.1), pipe: f(0.55), insul: f(0.5), jbox: f(0.5), conduit: f(0.40, 0, 1.3, 0.8), ac: f(0.6), white: f(0.7), dish: f(0.6),
    heaterTank: f(0.42, 0, 1.4, 1), heaterCap: f(0.6), heaterTube: f(0.2, 0, 1.4, 0.6), gate: f(0.65), gateSheet: f(0.65), grille: f(0.8), 'coat:paint': f(0.6),
    // steel: a dull mirror, brushed, and a little matte so that a face in the sun is light from every side; aluminium smoother
    steel: STEEL, zam: STEEL, hdg: STEEL, gal: STEEL, gipipe: STEEL, wire: STEEL, coat: STEEL, coatTint: f(0.55, 0.88, 1.4, 0.95, null, 0.4), copper: STEEL,
    bolt: f(0.4, 0.88, 1.4, 0.95), alu: f(0.4, 0.88, 1.4, 0.95), 'frame:silver': f(0.38, 0.95, 1.7, 0.25, null, 0.85), 'frame:dull': f(0.5, 0.9, 1.2, 0.25, null, 0.5), 'frame:black': f(0.5),
    // sheets, clay, leaves in a pot, a neighbour's panel (it turns to the sky as ours does)
    tinC: f(0.6, 0.3, 1.2, 0, 'ribs'), tin: f(0.6, 0.3, 1.2, 0, 'ribsFlat'), poly: f(0.35, 0, 1.2, 0, 'ribs'), mat: drawnOn(0.95, 'reeds'), grill: drawnOn(0.8, 'bars'),
    pot: f(0.9), leaf: f(0.95), trunk: f(0.95), rebar: f(0.85), moduleLabel: drawnOn(0.85, 'keep'), archModule: f(0.3, 0, 1.3, 0), archModuleSee: f(0.3, 0, 1.3, 0),
  };
  SF.STEEL = [0.16, 1.05, 0.02, 2.0];
  /* what is uneven about a material. broad: cloudy mottling a hand to a metre wide; grain: what a roller, a float or a mould leaves, 2 to
     8 mm; relief: how far the face leans to and fro where a trowel went over it (7.0.0; the light does the rest: none of it is painted on); bump:
     the same for the grain of concrete; dust: on what looks up; shine: how much the gloss changes from place to place. broad, grain: 0.1 is
     from 5 percent darker to 5 percent lighter */
  const w = (broad, grain, o) => Object.assign({ broad, grain, relief: 0, bump: 0, dust: 0, shine: 0 }, o || {});
  /* 26 Dec, 12:42 (Bharat: "for our house make textures a bit less ... more like the website photo ... don't go for too much texture where it
     isn't needed coz it has to be aesthetic like solar wise"): a trace, so that no wall is a dead colour; the panels and the steel are
     the most detailed thing in the picture.
     27 Dec (7.0.0: "it looks too soft from a distance. Add a slight plaster texture that can be seen at the normal distance. Keep it light"): our
     plaster has the lean of the trowel; the walls next door have none of it: the eye goes to ours */
  const PLASTER = { relief: 0.20 }, TANK = { dust: 0.025, shine: 0.06 }, metal = (shine) => ({ shine });
  SF.WEAR = {
    wall: w(0.026, 0.012, PLASTER), band: w(0.026, 0.010), coping: w(0.028, 0.010), cop: w(0.06, 0.03), sill: w(0.03, 0.02), nextWall: w(0.020, 0.004), nextTrim: w(0.02, 0.004), nextCop: w(0.03, 0.01), nextRoof: w(0.030, 0.006), nextStone: w(0.05, 0.02),
    slab: w(0.030, 0.020), 'slab-terracotta': w(0.05, 0.025), 'slab-mosaic': w(0.04, 0.02), 'slab-plain': w(0.036, 0.020), 'slab-stone': w(0.045, 0.02), 'slab-oxide': w(0.05, 0.012, metal(0.10)),
    civil: w(0.07, 0.06, { bump: 0.12 }), pole: w(0.06, 0.04), pot: w(0.07, 0.03),
    tank: w(0.03, 0.01, TANK), tankBlack: w(0.03, 0.01, TANK), lid: w(0.03, 0.01, TANK),
    steel: w(0.07, 0.03, metal(0.10)), zam: w(0.07, 0.03, metal(0.10)), hdg: w(0.10, 0.05, metal(0.12)), gal: w(0.06, 0.03, metal(0.08)), coat: w(0.07, 0.03, metal(0.10)), coatTint: w(0.06, 0.02, metal(0.08)),
  };
  /* a floor of tiles or slabs. pitch: from joint to joint, joint: how wide it is, mm; dark: how much darker the joint is; tone: the difference from one
     tile to the next (0.02: a hundredth lighter to a hundredth darker); least: from far a joint is narrower than a point of the screen; it is
     never drawn fainter than if it covered this much of the point it lies on, as long as a tile is several points wide. What was
     wrong until 6.21 (Bharat, 27 Dec: "they almost disappear at the normal zoomed-out distance"): the smaller copies of the drawn picture took nearly all of a joint away */
  SF.TILE = {
    'slab-tiles': { pitch: 1200, joint: 8, dark: 0.40, tone: 0.030, least: 0.50 },
    'slab-terracotta': { pitch: 300, joint: 6, dark: 0.24, tone: 0.060, least: 0.22 },
    'slab-stone': { pitch: 600, joint: 6, dark: 0.34, tone: 0.075, least: 0.22 },
  };
  /* the picture of unevenness: r clouds, g grain, b and a how the plaster leans along the wall and up it. The same at both edges, so that it repeats */
  let worn = null;
  SF.wornTex = function (K) {
    if (worn) return worn;
    const n = 256, even = (v) => { let m = 0, q = 0; for (const x of v) m += x; m /= v.length; for (const x of v) q += (x - m) * (x - m); q = Math.sqrt(q / v.length); return v.map((x) => Math.max(0, Math.min(1, 0.5 + (x - m) / (6 * q)))); };
    const r = K.seeded(4177), a = even(noise(n, [3, 7, 15, 31, 63], 11, K)), g = even(noise(n, [48, 96, 128], 23, K).map((v) => v + 0.35 * (r() - 0.5))), h = trowel(n, K), d = new Uint8Array(n * n * 4), dx = new Float32Array(n * n), dy = new Float32Array(n * n);
    let q = 0; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const i = y * n + x; dx[i] = h[y * n + ((x + 1) % n)] - h[y * n + ((x + n - 1) % n)]; dy[i] = h[((y + 1) % n) * n + x] - h[((y + n - 1) % n) * n + x]; q += dx[i] * dx[i] + dy[i] * dy[i]; }
    q = 1 / (8 * Math.sqrt(q / (2 * n * n)));      // a quarter of the way to the end of the scale: the lean of a plain place
    const b = (v) => Math.round(255 * Math.max(0, Math.min(1, v)));
    for (let i = 0; i < n * n; i++) { d[i * 4] = b(a[i]); d[i * 4 + 1] = b(g[i]); d[i * 4 + 2] = b(0.5 - dx[i] * q); d[i * 4 + 3] = b(0.5 - dy[i] * q); }
    worn = new T.DataTexture(d, n, n, T.RGBAFormat, T.UnsignedByteType);
    worn.wrapS = worn.wrapT = T.RepeatWrapping; worn.minFilter = T.LinearMipmapLinearFilter; worn.magFilter = T.LinearFilter; worn.generateMipmaps = true; worn.anisotropy = 1;   // soft noise: read once a point, not four times
    worn.needsUpdate = true;
    return worn;
  };
  /* the face of a wall as the trowel left it: long soft strokes, each a little proud of the last on one side, mostly along the wall, as an arm swings */
  function trowel(n, K) {
    const h = new Float32Array(n * n), r = K.seeded(907);
    for (let i = 0; i < 230; i++) {
      const cx = r() * n, cy = r() * n, t = (r() - 0.5) * 1.9 + (r() < 0.22 ? 1.4 : 0), c = Math.cos(t), s = Math.sin(t), L = 20 + 34 * r(), B = 6 + 8 * r(), k = (r() < 0.5 ? -1 : 1) * (0.4 + 0.6 * r()) * B, e = Math.ceil(L + B);
      for (let y = -e; y <= e; y++) for (let x = -e; x <= e; x++) {
        const u = (x * c + y * s) / L, v = (y * c - x * s) / B; if (u * u > 1 || v * v > 1) continue;
        const a = 1 - u * u, b = 1 - v * v; h[((Math.floor(cy + y) % n) + n) % n * n + ((Math.floor(cx + x) % n) + n) % n] += k * a * a * b * b * (1 + 0.7 * v);
      }
    }
    return h;
  }
  SF.DUST = [0.42, 0.355, 0.27];      // the pale dust of Agra
  /* the shader of it, for any material of the site: put in once a material is made (also by the other files of the look). One program for walls, floors and
     concrete: what is no floor has a pitch of 0. The numbers of the paints and of the steel were found while this picture never reached the graphics
     chip (26 Dec, 12:48, to build 180: the line that sends it stood behind a comment; every wall was one dead colour): so what is uneven goes from
     there down, not to both sides (0.5 is the middle of the picture, 1.0 stands here): the mean of every material is the one it was tuned to.
     The place on the floor (tiles) goes with the place in the world and the way a face looks, two rows of numbers in all (app-look.md, On a phone) */
  SF.wear = function (m, q, K, tile) {
    const was = m.onBeforeCompile, key = m.customProgramCacheKey && m.customProgramCacheKey !== T.Material.prototype.customProgramCacheKey ? m.customProgramCacheKey() : '', tex = { value: SF.wornTex(K) };
    const u1 = { value: new T.Vector4(q.broad, q.grain, q.relief, q.bump) }, u2 = { value: new T.Vector2(q.dust, q.shine) }, u3 = { value: new T.Vector3(...SF.DUST) };
    const t1 = { value: tile ? new T.Vector4(1000 / tile.pitch, tile.joint / 2 / tile.pitch, tile.dark, tile.least) : new T.Vector4(0, 0, 0, 0) }, t2 = { value: tile ? tile.tone : 0 };
    m.worn = u1; m.joints = t1;
    m.onBeforeCompile = function (s, r) {
      if (was) was.call(this, s, r);
      Object.assign(s.uniforms, { wornMap: tex, wornA: u1, wornB: u2, wornDust: u3, tileA: t1, tileTone: t2 });
      s.vertexShader = 'varying vec4 vAtU; varying vec4 vFaceV;\n' + s.vertexShader.replace('#include <project_vertex>', `#include <project_vertex>
        {
          vec4 q = vec4( transformed, 1.0 ); vec3 n = normal;
          #ifdef USE_INSTANCING
            q = instanceMatrix * q; n = mat3( instanceMatrix ) * n;
          #endif
          vAtU = vec4( ( modelMatrix * q ).xyz, uv.x ); vFaceV = vec4( mat3( modelMatrix ) * n, uv.y );
        }`);
      s.fragmentShader = `varying vec4 vAtU; varying vec4 vFaceV; uniform sampler2D wornMap; uniform vec4 wornA, tileA; uniform vec2 wornB; uniform vec3 wornDust; uniform float tileTone;
        #define vAt ( vAtU.xyz )
        // how much of a point of the screen lies on one side of a line x points away: seen through a soft window 2.6 points wide, so that a line that moves over the points keeps its light
        vec2 beside( const in vec2 x ) { vec2 q = clamp( x / 1.3, - 1.0, 1.0 ); return 0.5 + q - 0.5 * q * abs( q ); }
      ` + s.fragmentShader
        .replace('#include <map_fragment>', `#include <map_fragment>
          vec3 wf = normalize( vFaceV.xyz ); float wUp = step( 0.6, abs( wf.y ) ), wId = 0.5;
          vec3 w1 = mix( normalize( vec3( - wf.z, 0.0, wf.x ) + 1e-4 ), vec3( 1.0, 0.0, 0.0 ), wUp ), w2 = mix( vec3( 0.0, 1.0, 0.0 ), vec3( 0.0, 0.0, 1.0 ), wUp );
          vec2 wq = vec2( dot( vAt, w1 ), dot( vAt, w2 ) );
          // a floor: a: on which tile, s: tiles to a point of the screen across each joint, h: half a joint, d: how far the next one is, both in points
          float wJoint = 0.0, wTile = 0.0;
          if ( tileA.x > 0.0 ) {
            vec2 a = vec2( vAtU.w, vFaceV.w ) * tileA.x, k = floor( a ); wId = fract( sin( dot( k, vec2( 12.9898, 78.233 ) ) ) * 43758.5453 );
            vec2 s = max( vec2( length( vec2( dFdx( a.x ), dFdy( a.x ) ) ), length( vec2( dFdx( a.y ), dFdy( a.y ) ) ) ), vec2( 1e-6 ) ), h = tileA.y / s, d = abs( fract( a + 0.5 ) - 0.5 ) / s;
            // near: what the joint covers of this point; from far: as if it covered at least tileA.w of the points it lies on; a tile fewer than nine points wide: slowly
            // less of it, down to the even tone of the floor with all its joints
            vec2 on = beside( h + d ) - beside( d - h ), most = 2.0 * beside( h ) - 1.0, seen = smoothstep( vec2( 3.0 ), vec2( 9.0 ), 1.0 / s );
            on = mix( 2.0 * h * s, on * mix( vec2( 1.0 ), max( vec2( 1.0 ), tileA.w / max( most, vec2( 1e-4 ) ) ), seen ), seen );
            wJoint = 1.0 - ( 1.0 - on.x ) * ( 1.0 - on.y ); wTile = tileTone * min( seen.x, seen.y ) * ( wId - 0.5 );
          }
          vec4 wa = texture2D( wornMap, wq * 0.23 + wId * 3.7 ), wb = texture2D( wornMap, wq * ( wornA.z > 0.0 ? 0.83 : 1.9 ) + 0.31 );
          float wTone = wornA.x * ( wa.r - 1.0 ) + wornA.y * ( wb.g - 1.0 ) + wTile;
          // the marks of the trowel, a hand wide and an arm long: a place that leans up sees more of the sky, one that leans down more of the ground. From close by the sand in it
          // (px: metres of wall to a point of the screen: from a few steps off, where each mark is plain to see, half as strong as from where the whole house is seen)
          float px = max( length( dFdx( vAt ) ), length( dFdy( vAt ) ) );
          vec2 wLean = ( wb.ba - 0.5 + 0.7 * ( wa.ba - 0.5 ) ) * wornA.z * mix( 0.5, 1.0, smoothstep( 0.003, 0.018, px ) ); wTone += 0.42 * wLean.y;
          if ( wornA.z > 0.0 ) {
            float near = 1.0 - smoothstep( 0.0015, 0.006, px );
            if ( near > 0.0 ) wTone += 0.09 * near * ( textureLod( wornMap, wq * 3.7, max( 0.0, log2( px * 947.0 ) ) ).g - 0.5 );
          }
          // what is darker is a little warmer, as dust and age are
          diffuseColor.rgb *= 1.0 + wTone * vec3( 0.88, 1.0, 1.14 );
          // no joint is drawn with a ruler: a little fainter here and there
          diffuseColor.rgb *= 1.0 - tileA.z * wJoint * ( 0.72 + 0.56 * wa.r );
          diffuseColor.rgb = mix( diffuseColor.rgb, wornDust, wornB.x * smoothstep( 0.4, 1.0, wf.y ) * ( 0.4 + 1.2 * wa.r ) );`)
        .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
          roughnessFactor = clamp( roughnessFactor + wornB.y * ( wa.r + 0.5 * wb.g - 1.5 ), 0.05, 1.0 );`)
        .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
          if ( wornA.w > 0.0 ) normal = normalize( normal + ( viewMatrix * vec4( ( w1 * ( wb.b - 0.5 ) + w2 * ( wb.a - 0.5 ) ) * wornA.w, 0.0 ) ).xyz );
          // the sun on the marks of the trowel; where it only grazes the wall they would be stripes: less of them there
          #if NUM_DIR_LIGHTS > 0
            if ( wornA.z > 0.0 ) normal = normalize( normal + ( viewMatrix * vec4( w1 * wLean.x + w2 * wLean.y, 0.0 ) ).xyz * smoothstep( 0.02, 0.55, dot( normal, directionalLights[ 0 ].direction ) ) );
          #endif`);
    };
    m.customProgramCacheKey = () => key + ':worn';
    return m;
  };
  const wearOf = (key) => { const W = SF.WEAR; return W[key] || W[key.replace(/\d+$/, '')] || W[key.replace(/[-:].*$/, '')]; };
  // the steel of a table: its meshes bring where the modules over it lie and how deep its floor (tabC, tabU, tabV; scene.js, onFloor)
  SF.stands = (key) => /^(coat:|coatTint:)|^(zam|steel|hdg|gal)$/.test(key) && key !== 'coat:paint';
  SF.dress = function (key, m, K) {
    if (!m || !m.isMeshStandardMaterial) return;
    const F = SF.F, x = F[key] || F[key.replace(/\d+$/, '')] || F[key.replace(/[-:].*$/, '')];
    if (!x) return;
    const sky = x.e ? K.env() : null;
    m.roughness = x.r; m.metalness = x.e && !sky ? Math.min(0.2, x.m) : x.m;
    m.envMap = sky; m.envMapIntensity = x.e || 1;
    if (x.tex !== 'keep') m.map = x.tex ? drawn(x.tex, K) : null;
    if (x.tex === 'bars') m.alphaTest = 0.05;   // it is blended: far away it fades and does not vanish
    if (key === 'moduleLabel') m.color.setScalar(0.5);
    // steel tells the open side from the closed one; the rim of a panel is too thin for that (one light all over); plastic, wood, glass
    if (sky) onRoof(m, x.roof, x.hue, x.m < 0.5 ? [0.42, 0.85, 0, 0] : key.startsWith('frame') ? [0.45, 0.6, 0.30, 0.8] : SF.STEEL, SF.stands(key));
    const q = wearOf(key); if (q && !m.transparent) SF.wear(m, q, K, SF.TILE[key]);
  };
  /* what shines on a roof mirrors the lit floor it stands on as well as the sky: below the horizon the sky's picture has only the even
     ground, a roof in the sun is four times as light. In the references that is what makes a column warm grey and not dark blue, and
     what lifts the tank off black. As light as the sun makes a floor at this hour; k: how much of it (little for a window, which looks
     onto the ground outside). Where the baked light (bake.js: skySeen) finds little sky, as under a table, there is little to mirror.
     And a dull surface spreads what it mirrors: half of the colour goes (hue), so that steel is neither blue under the sky nor brown
     over the floor */
  SF.ROOF = [0.42, 0.40, 0.365];
  /* the steel of a table knows its floor and the modules over it: SF.table(g) gives their middle and the height of the floor, and their two half
     sides, metres. So each point works out what its mirrored ray meets: the backs of the modules, the floor in their shade, or the floor in the
     sun; that is what makes one side of a column dark and the next one light. One ray a point and no picture read, soft by how rough the steel is
     and how far the ray goes. FOOT: near the floor a face mirrors the shade of its own post and block: how light it is there, and from how high
     (metres) it is as light as elsewhere; the third: how much more of the sun a dull zinc sends back than one bounce of light in it does (three.js
     counts one). SHED: what the backs of the modules send down, what the floor under them has of the sky, how wide the mirrored ray spreads a metre.
     SHUT: how much of the sky and of the floor in the sun is left where the member hides them itself (inside a C): by what the baked light finds
     open there. All numbers by a search against Blender's picture of the same steel (tools/look/bench/steelfit.js) */
  SF.FOOT = [0.9, 0.4, 3.0];
  SF.SHED = [0.12, 0.45, 0.45];
  SF.SHUT = [-0.1, 1.3, 1.1];
  SF.table = function (g) {
    const L = (g.panels || []).filter((p) => p.corners && !p.skip); if (!L.length) return null;
    const a = L[0].corners, dir = (p, q) => { const d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], l = Math.hypot(...d) || 1; return d.map((x) => x / l); };
    const u = dir(a[0], a[1]), v = dir(a[0], a[3]), dot = (p, q) => p[0] * q[0] + p[1] * q[1] + p[2] * q[2], E = [1e9, -1e9, 1e9, -1e9];
    for (const p of L) for (const c of p.corners) { const x = dot(c, u), y = dot(c, v); E[0] = Math.min(E[0], x); E[1] = Math.max(E[1], x); E[2] = Math.min(E[2], y); E[3] = Math.max(E[3], y); }
    const mx = (E[0] + E[1]) / 2, my = (E[2] + E[3]) / 2, n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], h = dot(a[0], n), hu = (E[1] - E[0]) / 2, hv = (E[3] - E[2]) / 2;
    const w = (q, k) => [q[0] * k / 1000, q[2] * k / 1000, -q[1] * k / 1000];
    return { c: [...w([0, 1, 2].map((k) => u[k] * mx + v[k] * my + n[k] * h), 1), g.base / 1000], u: w(u, hu), v: w(v, hv) };
  };
  function onRoof(m, k, hue, how, stands) {
    const lit = (m.roofLit = { value: new T.Vector4(SF.ROOF[0] * k, SF.ROOF[1] * k, SF.ROOF[2] * k, hue) }), see = (m.roofSee = { value: new T.Vector4(...how) }), ft = (m.roofFoot = { value: new T.Vector3(...SF.FOOT) });
    if (stands) { m.roofShed = { value: new T.Vector3(...SF.SHED) }; m.roofShut = { value: new T.Vector3(...SF.SHUT) }; }
    m.onBeforeCompile = (s) => {
      s.uniforms.roofLit = lit; s.uniforms.roofSee = see;
      if (stands) {
        s.uniforms.roofFoot = ft; s.uniforms.roofShed = m.roofShed; s.uniforms.roofShut = m.roofShut;
        const V3 = 'varying vec3 vStand; flat varying vec4 vTabC; flat varying vec3 vTabU; flat varying vec3 vTabV;\n';
        s.vertexShader = 'attribute vec4 tabC; attribute vec3 tabU; attribute vec3 tabV;\n' + V3 + s.vertexShader.replace('#include <project_vertex>', `#include <project_vertex>
	vStand = ( modelMatrix * vec4( transformed, 1.0 ) ).xyz; vTabC = dot( tabU, tabU ) > 0.0 ? vec4( ( modelMatrix * vec4( tabC.xyz, 1.0 ) ).xyz, tabC.w ) : vec4( 0.0, 0.0, 0.0, -99.0 ); vTabU = mat3( modelMatrix ) * tabU; vTabV = mat3( modelMatrix ) * tabV;`);
        s.fragmentShader = V3 + `uniform vec3 roofFoot; uniform vec3 roofShed; uniform vec3 roofShut;
          // how much of a ray from p along d ends on the modules: far: metres it has gone already, wide: how much it spreads a metre
          float onModules( vec3 p, vec3 d, float far, float wide ) {
            vec3 n = cross( vTabU, vTabV ); float k = dot( d, n ), s = dot( vTabC.xyz - p, n ) / ( abs( k ) < 1e-5 ? 1e-5 : k ), w = 0.03 + wide * ( far + max( s, 0.0 ) );
            vec3 q = p + d * s - vTabC.xyz; float lu = length( vTabU ), lv = length( vTabV );
            return step( 0.0, s ) * smoothstep( - w, w, lu - abs( dot( q, vTabU ) ) / lu ) * smoothstep( - w, w, lv - abs( dot( q, vTabV ) ) / lv );
          }
        ` + s.fragmentShader;
      }
      s.fragmentShader = 'uniform vec4 roofLit; uniform vec4 roofSee;\n' + s.fragmentShader.replace('#include <lights_fragment_maps>', `#include <lights_fragment_maps>
        #if defined( USE_ENVMAP ) && NUM_DIR_LIGHTS > 0 && NUM_HEMI_LIGHTS > 0
          float rough2 = material.roughness * material.roughness, wide = 0.06 + 1.6 * rough2, open = 1.0, floorSeen = 1.0;
          #ifdef USE_LIGHTMAP
            // how much of the sky and how much of the lit floor lies open to this point: the baked light knows both (r and g; b)
            open = clamp( roofSee.x + roofSee.y * skySeen, 0.12, 1.0 ); floorSeen = open;
            if ( lightMapTexel.a > 0.5 && roofSee.w > 0.0 ) { floorSeen = clamp( roofSee.z + roofSee.w * lightMapTexel.b, 0.0, 1.0 ); skySeen = 1.0; }
          #endif
          vec3 mirrored = inverseTransformDirection( mix( reflect( - geometryViewDir, geometryNormal ), geometryNormal, rough2 ), viewMatrix );
          vec3 floorLight = roofLit.rgb * ( directionalLights[ 0 ].color * max( 0.0, inverseTransformDirection( directionalLights[ 0 ].direction, viewMatrix ).y ) + hemisphereLights[ 0 ].skyColor );
          vec3 plain = radiance;
          radiance = open * radiance + floorSeen * ( 1.0 - smoothstep( - wide, wide, mirrored.y ) ) * envMapIntensity * RECIPROCAL_PI * max( vec3( 0.0 ), floorLight - hemisphereLights[ 0 ].groundColor );
          radiance = mix( vec3( dot( radiance, vec3( 0.3, 0.5, 0.2 ) ) ), radiance, roofLit.a );
          ${stands ? `if ( vTabC.w > - 90.0 ) {
            float over = max( vStand.y - vTabC.w, 0.0 );
            vec3 sunTo = inverseTransformDirection( directionalLights[ 0 ].direction, viewMatrix ), r = normalize( mirrored ), down = normalize( vec3( r.x, min( r.y, - 0.16 ), r.z ) );
            float go = over / - down.y; vec3 at = vStand + down * go;
            float dark = onModules( at, sunTo, go, roofShed.z ), roofed = onModules( vec3( at.x, vTabC.w, at.z ), vec3( 0.0, 1.0, 0.0 ), 2.0, 0.5 );
            float free = 1.0;   // the sky and the floor in the sun may be hidden by the lips and flanges of the member itself: the baked light knows it
            #ifdef USE_LIGHTMAP
              if ( lightMapTexel.a > 0.5 ) free = clamp( roofShut.x + roofShut.y * ( lightMapTexel.r + lightMapTexel.g ) + roofShut.z * lightMapTexel.b, 0.0, 1.2 );
            #endif
            vec3 floorHere = roofLit.rgb * ( free * directionalLights[ 0 ].color * max( 0.0, sunTo.y ) * ( 1.0 - dark ) + hemisphereLights[ 0 ].skyColor * mix( 1.0, roofShed.y, roofed ) );
            vec3 above = mix( free * plain, roofShed.x * floorLight * envMapIntensity * RECIPROCAL_PI, onModules( vStand, r, 0.0, roofShed.z ) * step( 0.0, r.y ) );
            radiance = mix( above, floorHere * envMapIntensity * RECIPROCAL_PI, 1.0 - smoothstep( - wide, wide, mirrored.y ) );
            radiance = mix( vec3( dot( radiance, vec3( 0.3, 0.5, 0.2 ) ) ), radiance, roofLit.a ) * mix( roofFoot.x, 1.0, smoothstep( 0.0, roofFoot.y, over ) );
            #ifdef USE_LIGHTMAP
              skySeen = 1.0;
            #endif
          }
          reflectedLight.directSpecular *= roofFoot.z;` : ''}
        #endif`);
    };
    m.customProgramCacheKey = () => (stands ? 'roofFoot' : 'roof');
  }

  /* ---------- drawing ---------- */
  const enc = (v) => { v = v <= 0 ? 0 : v >= 1 ? 1 : v; return Math.round(255 * (v <= 0.0031308 ? v * 12.92 : 1.055 * Math.pow(v, 1 / 2.4) - 0.055)); };
  const dec = (s) => { s /= 255; return s <= 0.04045 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4); };
  const ENC = new Uint8Array(4097); for (let i = 0; i <= 4096; i++) ENC[i] = enc(i / 4096);
  const DEC = new Float32Array(256); for (let i = 0; i < 256; i++) DEC[i] = dec(i);
  /* the smaller copies of a drawn finish that the graphics chip takes for what is farther away. They are made here, so that thin lines go
     quiet with the distance as they do in the references: from the third on only fade of a line's difference from the even colour is
     left. alpha under 1 (the lip of a panel's frame) stays as it is */
  const LIPFAR = 0.5;   // and a rim that shares its point with glass gives half of that point back: far off it was wider than it is
  function smaller(w, h, data, fade) {
    const list = [{ data, width: w, height: h }]; let a = new Float32Array(w * h * 4), m = [0, 0, 0], n = 0;
    for (let i = 0; i < a.length; i += 4) { a[i] = DEC[data[i]]; a[i + 1] = DEC[data[i + 1]]; a[i + 2] = DEC[data[i + 2]]; a[i + 3] = data[i + 3] / 255; if (data[i + 3] === 255) { m[0] += a[i]; m[1] += a[i + 1]; m[2] += a[i + 2]; n++; } }
    m = m.map((v) => v / Math.max(1, n));
    for (let l = 1; w > 1 || h > 1; l++) {
      const W = Math.max(1, w >> 1), H = Math.max(1, h >> 1), b = new Float32Array(W * H * 4), out = new Uint8Array(W * H * 4), k = l < 2 ? 0 : (1 - fade) * (l === 2 ? 0.6 : 1), dx = w > 1 ? 4 : 0, dy = h > 1 ? w * 4 : 0;
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        const o = (y * W + x) * 4, i = ((h > 1 ? y * 2 : 0) * w + (w > 1 ? x * 2 : 0)) * 4;
        for (let c = 0; c < 4; c++) b[o + c] = (a[i + c] + a[i + dx + c] + a[i + dy + c] + a[i + dx + dy + c]) / 4;
        const q = b[o + 3] > 0.99 ? k : l < 2 ? 0 : LIPFAR * b[o + 3]; for (let c = 0; c < 3; c++) out[o + c] = ENC[Math.max(0, Math.min(4096, Math.round((b[o + c] + (m[c] - b[o + c]) * q) * 4096)))];
        out[o + 3] = Math.round((b[o + 3] + (1 - b[o + 3]) * (b[o + 3] > 0.99 ? 0 : q)) * 255);
      }
      list.push({ data: out, width: W, height: H }); a = b; w = W; h = H;
    }
    return list;
  }
  function texOf(w, h, data, K, fade) {
    const t = new T.DataTexture(data, w, h, T.RGBAFormat, T.UnsignedByteType);
    t.colorSpace = T.SRGBColorSpace;
    t.minFilter = T.LinearMipmapLinearFilter; t.magFilter = T.LinearFilter; t.generateMipmaps = !fade;
    if (fade) t.mipmaps = smaller(w, h, data, fade);
    t.anisotropy = K.aniso(); t.needsUpdate = true;
    return t;
  }
  // how much of the pixel i a line covers that lies on every multiple of p, h to each side (pixels)
  const line = (i, p, h) => { const d = ((i % p) + p) % p; return Math.max(0, Math.min(1, h - d)) + Math.max(0, Math.min(1, h - (p - 1 - d))); };
  /* an evenness that is not dead: soft noise in three sizes, the same at both edges so that it repeats; -1 to 1 */
  function noise(n, cells, seed, K) {
    const out = new Float32Array(n * n); let amp = 1, sum = 0;
    for (const c of cells) {
      const r = K.seeded(seed + c), g = new Float32Array(c * c); for (let i = 0; i < c * c; i++) g[i] = r() * 2 - 1;
      for (let y = 0; y < n; y++) {
        const v = (y / n) * c, j = Math.floor(v), t = v - j, ty = t * t * (3 - 2 * t), a = (j % c) * c, b = ((j + 1) % c) * c;
        for (let x = 0; x < n; x++) { const u = (x / n) * c, i = Math.floor(u), s = u - i, tx = s * s * (3 - 2 * s), k = (i + 1) % c; out[y * n + x] += amp * ((g[a + i] * (1 - tx) + g[a + k] * tx) * (1 - ty) + (g[b + i] * (1 - tx) + g[b + k] * tx) * ty); }
      }
      sum += amp; amp *= 0.6;
    }
    for (let i = 0; i < out.length; i++) out[i] /= sum;
    return out;
  }
  /* a floor of broken china in a thin joint, 1.2 m to a picture, u and v in metres from the corner of the plan. (Tiles and slabs: SF.TILE) */
  const made = {};
  function drawn(kind, K) {
    if (made[kind]) return made[kind];
    if (kind !== 'mosaic') return (made[kind] = sheet(kind, K));
    const n = 512, d = new Uint8Array(n * n * 4), nz = noise(n, [36, 80, 170], 53, K), S = SF.FLOOR, cell = china(n, 26, K);
    for (let i = 0; i < n * n; i++) { const v = ENC[Math.max(0, Math.min(4096, Math.round((1 - S.grain + S.grain * nz[i]) * cell[i] * 4096)))]; d[i * 4] = d[i * 4 + 1] = d[i * 4 + 2] = v; d[i * 4 + 3] = 255; }
    const t = texOf(n, n, d, K, S.far); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(1 / 1.2, 1 / 1.2);
    return (made[kind] = t);
  }
  /* the finishes of a sheet, quiet: 'ribs' the soft light and dark of a corrugated sheet, one rib to a picture (76 mm: u counts ribs);
     'ribsFlat' the same over a duct, where u and v are half metres; 'reeds' a bamboo mat, forty reeds to a metre down the slope and a
     thread every 300; 'bars' the iron grill over a duct, a bar every 250 */
  function sheet(kind, K) {
    const w = kind === 'reeds' ? 64 : kind === 'bars' ? 64 : 32, h = kind === 'reeds' ? 256 : kind === 'bars' ? 64 : 4, d = new Uint8Array(w * h * 4), r = K.seeded(31), reed = Array.from({ length: 41 }, () => 0.93 + 0.07 * r());
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4; let l = 1, a = 255;
      if (kind === 'reeds') { const p = h / 40, q = Math.min(39, Math.floor(y / p)); l = reed[q] * (1 - 0.3 * line(y, p, 0.8)) * (1 - 0.22 * line(x, w, 1.2)); }
      else if (kind === 'bars') a = Math.round(255 * Math.min(1, line(x, 32, 2) + line(y, 32, 2)));
      else l = 0.93 + 0.07 * Math.sin(((x + 0.5) / w) * Math.PI * 2);
      d[i] = d[i + 1] = d[i + 2] = ENC[Math.round(Math.max(0, Math.min(1, l)) * 4096)]; d[i + 3] = a;
    }
    const t = texOf(w, h, d, K); t.wrapS = t.wrapT = T.RepeatWrapping;
    if (kind === 'reeds') t.repeat.set(0.25, 1); else if (kind === 'ribsFlat') t.repeat.set(6.58, 1);
    return t;
  }
  SF.FLOOR = { far: 0.55, grain: 0.024, china: 0.02, chinaJoint: 0.84 };
  /* broken china: each point belongs to the nearest of a loose net of pieces; near the border of two it is joint */
  function china(n, c, K) {
    const r = K.seeded(91), px = [], py = [], tone = [], out = new Float32Array(n * n), s = n / c, S = SF.FLOOR;
    for (let i = 0; i < c * c; i++) { px.push(((i % c) + 0.12 + 0.76 * r()) * s); py.push((Math.floor(i / c) + 0.12 + 0.76 * r()) * s); tone.push(1 - S.china + (r() - 0.5) * 2 * S.china); }
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const ci = Math.floor(x / s), cj = Math.floor(y / s); let a = 1e9, b = 1e9, k = 0;
      for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) {
        const gi = (ci + i + c) % c, gj = (cj + j + c) % c, q = gj * c + gi, dx = px[q] + (ci + i - gi) * s - x - 0.5, dy = py[q] + (cj + j - gj) * s - y - 0.5, e = Math.sqrt(dx * dx + dy * dy);
        if (e < a) { b = a; a = e; k = q; } else if (e < b) b = e;
      }
      const w = Math.max(0, Math.min(1, (b - a) / 2 - 0.1)); out[y * n + x] = tone[k] * (S.chinaJoint + (1 - S.chinaJoint) * w);
    }
    return out;
  }

  /* ---------- a panel ----------
     The front in one picture, 512 by 1,024, over the whole module: the frame's lip 10 mm wide, the cells (6 across, 22 or 24 half
     cells along in two halves with the clear gap between them), one quiet line between two cells, as wide as it needs to be to
     stay a line from 20 m (the references draw theirs 3.4 mm wide for that reason). The silver wires along the cells (16 on a
     TOPCon or an HJT cell, 5 on an older one, a quarter of a millimetre wide) are drawn by the shader, sharp from near and gone from
     where they would be noise (pane below). Colours in sRGB, as the references have them. alpha 0 marks the lip: there the surface is
     metal. */
  SF.CELL = { topcon: [4, 13, 27], hjt: [4, 9, 18], poly: [24, 36, 56] };
  SF.LINE = { glass: [70, 87, 107], white: [138, 148, 164], black: [26, 31, 42], poly: [112, 122, 138] };
  SF.MID = { glass: [84, 99, 124], white: [150, 160, 175], black: [30, 35, 47] };   // the clear gap across the middle
  SF.LIP = { silver: [186, 197, 212], dull: [104, 110, 118], black: [30, 32, 36] };
  SF.GLASS = { r: 0.16, e: 1.7, jitter: 2.5, far: 0.85 };
  const LIPMM = 10, grids = {};
  SF.WIRE = { topcon: 16, hjt: 16, poly: 5, wide: 0.28, light: [0.20, 0.205, 0.215] };   // how many to a cell, mm, what they send back under the glass
  function front(L, K, key) {
    const W = 512, H = 1024, d = new Uint8Array(W * H * 4), poly = L.cells === 'poly', cols = 6, rows = poly ? 12 : L.rows || 24;
    const c = SF.CELL[L.cells] || SF.CELL.topcon, g = poly ? SF.LINE.poly : SF.LINE[L.rear] || SF.LINE.glass, gm = poly ? g : SF.MID[L.rear] || SF.MID.glass, lip = SF.LIP[L.frame] || SF.LIP.silver;
    const lx = (LIPMM / 1134) * W, ly = (LIPMM / 2330) * H, gap = poly ? 2 : 1.5, mid = poly ? gap : 6;
    // the pitch of the cells in half pixels, so that every line falls on the picture's points in the same way
    const pu = Math.floor(((W - 2 * lx - 1.5) / cols) * 2) / 2, pv = Math.floor(((H - 2 * ly - 2 - (mid - gap)) / rows) * 2) / 2;
    const u0 = Math.round((W - cols * pu + gap) / 2), v0 = Math.round((H - rows * pv - (mid - gap) + gap) / 2);
    // for the wires: where the first cell begins, cells to a whole picture, wires to a cell, half a wire as a share of what lies between two
    const wires = SF.WIRE[L.cells] || SF.WIRE.topcon; grids[key] = [u0 / W, W / pu, wires, ((SF.WIRE.wide / 2) * wires) / ((pu / W) * 1134)];
    const cover = (n, p, k0, count, half) => {   // how much of each pixel is cell, and which cell
      const a = new Float32Array(n), id = new Int16Array(n);
      for (let i = 0; i < count; i++) { const s = k0 + i * p + (i >= half ? mid - gap : 0), e = s + p - gap; for (let q = Math.floor(s); q < Math.ceil(e); q++) if (q >= 0 && q < n) { a[q] += Math.max(0, Math.min(e, q + 1) - Math.max(s, q)); id[q] = i; } }
      return [a, id];
    };
    const [cu, iu] = cover(W, pu, u0, cols, 99), [cv, iv] = cover(H, pv, v0, rows, poly ? 99 : rows / 2);
    const lipAt = (i, n, w) => Math.max(0, Math.min(1, w - i)) + Math.max(0, Math.min(1, w - (n - 1 - i)));
    const lu = Float32Array.from({ length: W }, (_, i) => lipAt(i, W, lx)), lv = Float32Array.from({ length: H }, (_, i) => lipAt(i, H, ly));
    const r = K.seeded(7), J = SF.GLASS.jitter, jit = Float32Array.from({ length: cols * rows }, () => (r() * 2 - 1) * J), gl = g.map(dec), ml = gm.map(dec), pl = lip.map(dec), cells = [];
    for (let i = 0; i < cols * rows; i++) cells.push(c.map((v) => dec(v + jit[i])));
    // an HJT cell keeps its cut corners: on the side that was the edge of the whole cell
    const cut = L.cells === 'hjt' ? 0.03 * pu : 0, yMid = poly ? H : v0 + (rows / 2) * pv - gap - 1;
    let last = '';
    for (let y = 0; y < H; y++) {
      const j = iv[y], t = v0 + j * pv + (j >= rows / 2 ? mid - gap : 0), dy = !cut ? 99 : j % 2 === 0 ? y + 0.5 - t : t + pv - gap - y - 0.5, ln = y > yMid && y < yMid + mid ? ml : gl;
      // most rows of a cell are the row before again
      const key = [j, cv[y], lv[y], Math.min(dy, cut + 1), ln === ml].join(); if (key === last) { d.copyWithin(y * W * 4, (y - 1) * W * 4, y * W * 4); continue; } last = key;
      for (let x = 0; x < W; x++) {
        const at = (y * W + x) * 4, e = 1 - (1 - lu[x]) * (1 - lv[y]); let k = cu[x] * cv[y];
        if (cut && k > 0) { const s = u0 + iu[x] * pu, dx = Math.min(x + 0.5 - s, s + pu - gap - x - 0.5); k *= Math.max(0, Math.min(1, dx + dy - cut + 0.5)); }
        const q = cells[j * cols + iu[x]];
        for (let n = 0; n < 3; n++) d[at + n] = enc((q[n] * k + ln[n] * (1 - k)) * (1 - e) + pl[n] * e);
        d[at + 3] = Math.round(255 * (1 - e));
      }
    }
    return texOf(W, H, d, K, SF.GLASS.far);
  }
  /* the glass. The lip of the frame is metal, duller than the glass (alpha 0 in the picture: no second picture needed). Seen nearly
     flat, less light comes out of the cells and more of the sky is thrown back: the lines fade and the pane is one pale sheet of sky;
     and there the sky is held back a little, since three.js mirrors more than there is. With that a plain MeshStandardMaterial is the
     glass of the references (a clear coat over satin glass) to 2 of 255 at every angle of the 60 pictures: no MeshPhysicalMaterial */
  const pane = (o, grid, K) => {
    const m = new T.MeshStandardMaterial(o), g4 = { value: new T.Vector4(...(grid || [0, 1, 0, 0])) }, lit = { value: new T.Vector3(...SF.WIRE.light) }, dirt = { value: new T.Vector3(...SF.DUST) }, tex = { value: SF.wornTex(K) };
    m.onBeforeCompile = (s) => {
      s.uniforms.wires = g4; s.uniforms.wireLit = lit; s.uniforms.dirt = dirt; s.uniforms.wornMap = tex;
      s.vertexShader = 'attribute vec2 low; varying vec2 vLow; varying vec3 vAt;\n' + s.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n vLow = low; vAt = ( modelMatrix * vec4( transformed, 1.0 ) ).xyz;');
      s.fragmentShader = 'uniform vec4 wires; uniform vec3 wireLit, dirt; uniform sampler2D wornMap; varying vec2 vLow; varying vec3 vAt;\n' + s.fragmentShader
        .replace('#include <map_fragment>', `#include <map_fragment>
          {
            float u = ( vMapUv.x - wires.x ) * wires.y, wide = max( 1e-4, fwidth( u ) * wires.z ), glassy = sampledDiffuseColor.a;
            // the wires: what part of this point of the screen one covers; from about 10 mm a point on they are gone
            float off = abs( fract( u * wires.z ) - 0.5 ), cover = clamp( wires.w + 0.5 * wide - off, 0.0, min( wide, 2.0 * wires.w ) ) / wide;
            float cell = step( 0.0, u ) * step( u, wires.y * ( 1.0 - 2.0 * wires.x ) + 0.02 ) * step( fract( u ), 0.985 );
            diffuseColor.rgb += wireLit * cover * cell * glassy * ( 1.0 - smoothstep( 0.3, 0.85, wide ) );
            // no two panels are quite alike; a breath of dust, more of it along the lower edge where the rain leaves it
            float cloud = texture2D( wornMap, vAt.xz * 0.37 + vLow.y ).r;
            diffuseColor.rgb *= 1.0 + vLow.y;
            diffuseColor.rgb = mix( diffuseColor.rgb, dirt, glassy * ( 0.0015 + 0.006 * cloud * cloud + 0.03 * smoothstep( 0.965, 1.0, vLow.x ) * ( 0.1 + 0.6 * cloud ) ) );
          }`)
        .replace('#include <metalnessmap_fragment>', 'float metalnessFactor = 1.0 - sampledDiffuseColor.a; roughnessFactor = mix( roughnessFactor, 0.36, metalnessFactor ); diffuseColor.a = opacity;')
        .replace('#include <lights_physical_fragment>', `float lying = 1.0 - saturate( isOrthographic ? normal.z : dot( normal, normalize( vViewPosition ) ) ); lying *= lying;
          diffuseColor.rgb *= 1.0 - 0.95 * lying * lying * ( 1.0 - metalnessFactor );
          #include <lights_physical_fragment>`)
        .replace('#include <lights_fragment_maps>', `#include <lights_fragment_maps>
          radiance *= mix( 0.66, 1.0, smoothstep( 0.03, 0.26, saturate( dot( geometryNormal, geometryViewDir ) ) ) ) * ( 1.0 - 0.42 * metalnessFactor );`);
    };
    m.customProgramCacheKey = () => 'pane';
    return m;
  };
  /* the back of a module with glass on both sides: the backs of the cells, dark and neutral, and the sky's light through the
     clear glass between them. The same picture says where the light comes through (the cells are nearly black in it) */
  SF.BACK = { cell: [44, 48, 56], gap: [150, 156, 162], r: 0.35, glow: [0.40, 0.47, 0.56] };
  function back(L, K) {
    const W = 512, H = 1024, d = new Uint8Array(W * H * 4), B = { w: 1112, h: 2256, ex: 5, ey: 7, gap: 3.2, mid: 14 }, cols = 6, rows = L.rows || 24, mx = W / B.w, my = H / B.h;
    const cw = (B.w - 2 * B.ex - (cols - 1) * B.gap) / cols, ch = (B.h - 2 * B.ey - (rows - 2) * B.gap - B.mid) / rows, S = SF.BACK, a = S.gap.map(dec), r = K.seeded(77);
    const cu = new Float32Array(W), iu = new Int16Array(W), cv = new Float32Array(H), iv = new Int16Array(H);
    const put = (arr, id, s, e, i) => { for (let q = Math.floor(s); q < Math.ceil(e); q++) if (q >= 0 && q < arr.length) { arr[q] += Math.max(0, Math.min(e, q + 1) - Math.max(s, q)); id[q] = i; } };
    for (let i = 0; i < cols; i++) put(cu, iu, (B.ex + i * (cw + B.gap)) * mx, (B.ex + i * (cw + B.gap) + cw) * mx, i);
    for (let j = 0; j < rows; j++) { const s = B.ey + j * (ch + B.gap) + (j >= rows / 2 ? B.mid - B.gap : 0); put(cv, iv, s * my, (s + ch) * my, j); }
    const cells = Array.from({ length: cols * rows }, () => { const k = (r() * 2 - 1) * 2; return S.cell.map((v) => dec(v + k)); });
    for (let y = 0; y < H; y++) {
      if (y && iv[y] === iv[y - 1] && cv[y] === cv[y - 1]) { d.copyWithin(y * W * 4, (y - 1) * W * 4, y * W * 4); continue; }
      for (let x = 0; x < W; x++) { const at = (y * W + x) * 4, k = Math.min(1, cu[x] * cv[y]), q = cells[iv[y] * cols + iu[x]]; for (let n = 0; n < 3; n++) d[at + n] = enc(q[n] * k + a[n] * (1 - k)); d[at + 3] = 255; }
    }
    return texOf(W, H, d, K);
  }
  const fronts = {}, backs = {};
  /* one panel's own: which of its edges is the low one (where dust stays), a tone of its own, and a lie of a fraction of a degree off
     the others, as every real row of panels has: seen in what each mirrors, not in its place, which is the plan's to the millimetre.
     geo: its glass, two triangles over the corners 0 1 2, 0 2 3; hash: a number of its own */
  SF.one = function (geo, corners, hash, K) {
    const r = K.seeded(hash), z = corners.map((c) => c[2]), lo = Math.min(...z), up = Math.max(...z) - lo, tone = (r() - 0.5) * 0.12, N = geo.attributes.normal, a = (r() - 0.5) * 0.022, b = (r() - 0.5) * 0.022, low = [];
    for (const k of [0, 1, 2, 0, 2, 3]) low.push(up > 5 ? 1 - (z[k] - lo) / up : 0, tone);
    geo.setAttribute('low', new T.Float32BufferAttribute(low, 2));
    for (let i = 0; i < N.count; i++) { const v = new T.Vector3(N.getX(i) + a, N.getY(i), N.getZ(i) + b).normalize(); N.setXYZ(i, v.x, v.y, v.z); }
  };
  SF.panel = function (L, key, K) {
    const G = SF.GLASS, all = (o) => Object.assign({ color: 0xffffff, map: fronts[key] || (fronts[key] = front(L, K, key)), roughness: G.r, metalness: 0, envMap: K.env(), envMapIntensity: G.e }, o || {});
    return {
      glass: K.mat('glass:' + key, () => { const o = all(); return pane(o, grids[key], K); }),
      see: K.mat('glassSee:' + key, () => { const o = all({ transparent: true, opacity: 0.28, depthWrite: false }); return pane(o, grids[key], K); }),
      frame: K.mat('frame:' + L.frame, () => K.std(L.frame === 'black' ? '#303236' : '#E6E7E8', { side: T.DoubleSide })),
      back: L.rear === 'glass' ? K.mat('backCells:' + key, () => {
        const t = backs[L.rows] || (backs[L.rows] = back(L, K)), B = SF.BACK;
        return new T.MeshStandardMaterial({ color: 0xffffff, map: t, roughness: B.r, metalness: 0, emissive: new T.Color().setRGB(B.glow[0], B.glow[1], B.glow[2]), emissiveMap: t, emissiveIntensity: 0.85 });
      }) : K.mat('back:' + L.rear, () => K.std(L.rear === 'black' ? '#1B1D21' : '#D8D9D8', { roughness: 0.8 })),
    };
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);

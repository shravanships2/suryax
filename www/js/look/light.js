/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved.
   Developed by Shravan Chaudhary for ST Green Energy, Agra. Proprietary software:
   not for copying or redistribution without his written permission. */
/* 6.21.0, the look (docs/look/style-guide.md, 6 and 7): the sun, the sky, their shadow and their picture in glass and steel,
   and the tone curve, as numbers taken from Blender (docs/look/plan.md). For the eye only: the engine has its own sun. */
(function (root) {
  const RP = root.RP || (root.RP = {}), T = root.THREE;
  RP.look = RP.look || {};
  const LT = (RP.look.light = {});

  /* ---------- the light of every hour ----------
     What a white matt surface sends back (irradiance / pi), linear, by the height of the sun, measured in Blender with the
     sky of the references: straight at the sun with the sky left out; a roof under the open sky */
  LT.TABLE = [
    [-0.9, [0, 0, 0], [0.0745, 0.0746, 0.0792]],
    [0, [0.0619, 0.0121, 0], [0.0786, 0.0792, 0.0848]],
    [1, [0.1699, 0.0453, 0.0005], [0.0832, 0.0854, 0.0926]],
    [2, [0.3094, 0.1025, 0.0039], [0.0875, 0.0921, 0.1016]],
    [3.5, [0.5050, 0.2172, 0.0303], [0.0932, 0.1022, 0.1168]],
    [5, [0.6645, 0.3393, 0.0793], [0.0980, 0.1114, 0.1325]],
    [7.5, [0.8621, 0.5220, 0.1877], [0.1045, 0.1246, 0.1572]],
    [10, [0.9998, 0.6669, 0.3002], [0.1097, 0.1351, 0.1779]],
    [15, [1.1719, 0.8659, 0.4900], [0.1174, 0.1501, 0.2074]],
    [20.7, [1.2835, 1.0045, 0.6451], [0.1236, 0.1621, 0.2301]],
    [29.7, [1.3801, 1.1305, 0.8023], [0.1309, 0.1757, 0.2559]],
    [39.2, [1.4357, 1.2052, 0.9029], [0.1368, 0.1867, 0.2767]],
    [50, [1.4722, 1.2553, 0.9733], [0.1420, 0.1965, 0.2953]],
    [60, [1.4925, 1.2835, 1.0139], [0.1457, 0.2034, 0.3085]],
    [70, [1.5049, 1.3006, 1.0392], [0.1484, 0.2084, 0.3180]],
    [87, [1.5132, 1.3125, 1.0567], [0.1506, 0.2124, 0.3257]],
  ];
  const NOON = LT.TABLE[11];                // 21 December, twelve o'clock: the hour of the references
  LT.GROUND = [0.1080, 0.1020, 0.0931];     // a surface looking down: the land round the house of the references
  LT.CALM = [0.27, 0.42];                   // with the sun high, with it low (under 20 degrees: the shade was a blue paint beside a golden wall)
  LT.LOW = { grey: 0.05, gold: [1, 1.18, 0.67], shut: 0.10 };      // a low sun: how much of its loud colour goes, the tint that makes it gold and not salmon, how much the opening closes at 4 to 25 degrees
  LT.OPENING = 1;                           // the camera: 1 as in the references
  /* the light thrown back by what stands in the way of the sky, at noon. plain: one level for everything; lit: for a baked light
     that tells a floor in the sun from one in the shade (BK.lit): the floor in the sun */
  LT.BACK = { plain: [0.189, 0.181, 0.165], lit: [0.440, 0.380, 0.302] };
  LT.NIGHT = { sky: [0.095, 0.112, 0.150], ground: [0.034, 0.036, 0.040], back: [0.050, 0.056, 0.068] };
  const mix = (x, y, k) => x.map((v, i) => v + (y[i] - v) * k), part = (k) => Math.max(0, Math.min(1, k)), ease = (k) => { k = part(k); return k * k * (3 - 2 * k); };
  /* el: the height of the sun in degrees, from under the horizon to 87. sun: straight at the sun; sky: a roof; ground: from below;
     back: thrown back. All irradiance / pi, with the opening of the camera for that hour in them */
  LT.at = function (el) {
    const t = LT.TABLE; let i = 1; while (i < t.length - 1 && el > t[i][0]) i++;
    const a = t[i - 1], b = t[i], k = part((el - a[0]) / (b[0] - a[0])), h = (Math.max(0, el) * Math.PI) / 180;
    let sun = mix(a[1], b[1], k), sky = mix(a[2], b[2], k);
    // what a floor and a wall get, against noon: they send back as much more or less
    const floor = [0, 1, 2].map((c) => (sun[c] * Math.sin(h) + sky[c]) / (NOON[1][c] * 0.632 + NOON[2][c])), wall = [0, 1, 2].map((c) => (sun[c] * Math.cos(h)) / (NOON[1][c] * 0.775));
    const level = RP.look.bake && RP.look.bake.lit ? LT.BACK.lit : LT.BACK.plain;
    let back = level.map((v, c) => v * (0.72 * floor[c] + 0.28 * wall[c]));
    // the references keep the land the same from 9 to 3; lower it goes down with the sun, higher it comes up with it
    let ground = LT.GROUND.map((v, c) => v * (0.12 + 0.88 * ease((el + 4) / 24.7)) * Math.pow(Math.max(1, floor[c]), 0.7));
    // near the horizon the true colours are loud: the sun is held back to a warm peach, the sky goes a trace to blue
    const l = 0.3 * sun[0] + 0.5 * sun[1] + 0.2 * sun[2]; sun = mix(sun, [l, l, l], LT.LOW.grey * (1 - ease(el / 12))).map((v, c) => v * (1 + (LT.LOW.gold[c] - 1) * (1 - ease(el / 14))));
    sky = sky.map((v, c) => v * (1 + ([0.95, 0.985, 1.06][c] - 1) * (1 - ease(el / 15))));
    // the opening of the camera: wider for a low sun, as the references of the day have it (house.py); a little closed for a high one
    // the shade is a quarter less blue than that sky makes it: a cool grey beside the warm plaster, not a blue patch (glass and steel mirror the sky as it is)
    { const m = 0.2126 * sky[0] + 0.7152 * sky[1] + 0.0722 * sky[2]; const c = LT.CALM[1] + (LT.CALM[0] - LT.CALM[1]) * ease((el - 20) / 18); sky = sky.map((v) => v + (m - v) * (el < 0 ? c * (1 - 0.5 * ease(-el / 4)) : c)); }
    const up = LT.OPENING * (el < 39.2 ? Math.pow(2, 0.45 * ((39.3 - Math.max(el, 0)) / 18.6)) : Math.pow(floor[0], -0.5));
    // at sunrise and sunset a photographer opens the camera for the house and holds the sky back (hold: look/sky.js)
    const dusk = 1 + 1.45 * (1 - ease(el / 12)) * (el < 0 ? 1 - ease((-el - 3) / 9) : 1);
    // with the sun gone the sky's light turns blue (the air takes the orange out of what comes from far): the blue hour
    { const k = ease((1.5 - el) / 5); sky = sky.map((v, c) => v * (1 + ([0.84, 0.99, 1.24][c] - 1) * k)); }
    // the sun gone, the picture goes darker at once, so that the lamps are what is bright
    const gone = 1 - 0.38 * ease(-el / 4);
    // from 4 to 25 degrees a wall faces the sun: the opening a little closed, or two lit faces of a house have one tone and its corner is gone
    const shut = 1 - LT.LOW.shut * ease((el - 3) / 5) * (1 - ease((el - 14) / 14));
    [sun, sky, ground, back] = [sun, sky, ground, back].map((q) => q.map((v) => v * up * dusk * gone * shut));
    // after sunset the light holds for three degrees, as an eye gets used to it, then goes over to a quiet blue night within nine more
    if (el < 0) { const n = ease((-el - 3) / 9); sky = mix(sky, LT.NIGHT.sky, n); ground = mix(ground, LT.NIGHT.ground, n); back = mix(back, LT.NIGHT.back, n); }
    return { sun, sky, ground, back, hold: Math.pow(dusk, 0.25) };
  };

  /* what a wall gets of the sky by the way it looks: [towards the sun, away from it], against the mean of all ways (1). Counted from the
     sky that is drawn (look/sky.js, air): at sunrise a wall that looks to the glow is warm and half as bright again as one that looks away */
  const RAYS = []; for (let i = 0; i < 6; i++) for (let j = 0; j < 16; j++) { const y = (i + 0.5) / 6, r = Math.sqrt(1 - y * y), a = ((j + 0.5 * (i % 2)) / 16) * Math.PI * 2; RAYS.push([r * Math.cos(a), y, r * Math.sin(a)]); }
  LT.TURN = 0.55;                           // how much of it is taken: the land round the house evens a part of it out
  LT.round = function (dir) {
    const k = RP.look.sky, h = Math.hypot(dir.x, dir.z); if (!k || !k.air || h < 0.05) return null;
    const x = dir.x / h, z = dir.z / h, to = [0, 0, 0], off = [0, 0, 0], side = [0, 0, 0];
    for (const [a, y, b] of RAYS) { const c = k.air(a, y, b), t = a * x + b * z, s = Math.abs(a * z - b * x); for (let i = 0; i < 3; i++) { if (t > 0) to[i] += c[i] * t; else off[i] -= c[i] * t; side[i] += 0.5 * c[i] * s; } }
    return [to, off].map((v) => v.map((q, i) => { const m = (to[i] + off[i] + 2 * side[i]) / 4 || 1; return 1 + (q / m - 1) * LT.TURN; }));
  };

  const n4 = (v) => (v < 0 ? '- ' : '') + Math.abs(v).toFixed(4);   // a number for the graphics chip's own language

  /* ---------- the tone curve ----------
     Blender's AgX with the look "Medium High Contrast", written as a short formula fitted to Blender's own output on 6,400
     colours (with a script of that time, not kept): 1 of 255 off in the mean, 2 for 95 of 100 colours.
     After it the colour grade (26 Dec, 12:42, Bharat: "also work on color grade and only what is needed"), a few small steps on what
     the screen shows: what the sun lights is LIFT brighter and the shade SOFT lighter (not the darkest tones: the navy of the cells stays
     navy), the lights lean to WARM, the shade is less blue by SHADE, and colours are RICH stronger.
     Nothing in it depends on the place in the picture (no dark corners, no haze), and no edge of a shadow moves */
  LT.GRADE = { LIFT: 0.03, SOFT: 0.10, WARM: [0.002, 0, -0.002], SHADE: [0, 0, 0], RICH: 0.03 };
  LT.tone = function (renderer) {
    const ch = T.ShaderChunk;
    if (ch.tonemapping_pars_fragment.indexOf('agxStG') < 0) {
      ch.tonemapping_pars_fragment = ch.tonemapping_pars_fragment.replace('vec3 CustomToneMapping( vec3 color ) { return color; }', `
        vec3 grade( vec3 s ) {
          const vec3 eye = vec3( 0.2126, 0.7152, 0.0722 );
          s *= 1.0 + ${n4(LT.GRADE.LIFT)} * smoothstep( 0.35, 0.85, dot( s, eye ) );
          float l = dot( s, eye ), shade = smoothstep( 0.08, 0.17, l ) * ( 1.0 - smoothstep( 0.28, 0.58, l ) );
          s *= 1.0 + ${n4(LT.GRADE.SOFT)} * shade;
          l = dot( s, eye );
          s = l + ( s - l ) * ${n4(1 + LT.GRADE.RICH)};
          return clamp( s + vec3( ${LT.GRADE.WARM.map(n4).join(', ')} ) * smoothstep( 0.45, 0.90, l ) + vec3( ${LT.GRADE.SHADE.map(n4).join(', ')} ) * shade, 0.0, 1.0 );
        }
        vec3 agxStG( vec3 color ) {
          const mat3 inset = mat3( 2.08359, 0.19407, 0.15134, 0.52171, 2.28941, 0.30600, 0.16112, 0.31152, 2.32232 );
          const mat3 outset = mat3( 19.74512, - 1.15604, - 1.23424, - 3.18387, 16.85053, - 2.10015, - 1.20229, - 0.37902, 18.67712 );
          vec3 u = clamp( ( log2( max( inset * ( color * toneMappingExposure ), vec3( 1e-6 ) ) ) + 10.5 ) / 14.1, 0.0, 1.0 );
          vec3 s = ( ( ( ( ( 5.88861 * u - 19.42893 ) * u + 24.48513 ) * u - 14.83641 ) * u + 4.57518 ) * u - 0.64747 ) * u + 0.02804;
          s = grade( clamp( outset * s, 0.0, 1.0 ) );
          return mix( s / 12.92, pow( ( s + 0.055 ) / 1.055, vec3( 2.4 ) ), step( vec3( 0.04045 ), s ) );
        }
        vec3 CustomToneMapping( vec3 color ) { return agxStG( color ); }`);
    }
    renderer.toneMapping = T.CustomToneMapping; renderer.toneMappingExposure = 1;
  };

  /* ---------- what glass and steel show ----------
     The sky of the references at noon, without the sun itself (its light has a shine of its own): blue overhead, paler and
     brighter towards the horizon and round the sun; under the horizon the soft colour of the land. For each colour
     a + b e^(-c z) + d e^(-e z) + f e^(-g w) + h e^(-i w w), z the height (0 to 1), w the angle from the sun: 4 of 100 off in the mean.
     The sun stands over +z in it: the drawing turns it to where the sun is and dims it with the sky (glass() below) */
  LT.SKY = [[0.0331, 0.1286, 1.12, 0.3259, 8.67, 0.1635, 2.21, 0.2071, 26.0], [0.0977, 0.4314, 3.98, 0, 1, 0.2245, 2.27, 0.1949, 28.4], [0.1146, 0.4977, 2.62, -0.2751, 29.5, 0.2993, 2.07, 0.1653, 35.8]];
  LT.env = function (renderer) {
    try {
      const W = 256, H = 128, d = new Uint16Array(W * H * 4), half = T.DataUtils.toHalfFloat, one = half(1), e0 = (NOON[0] * Math.PI) / 180;
      for (let j = 0; j < H; j++) {
        const la = ((j + 0.5) / H - 0.5) * Math.PI, y = Math.sin(la), r = Math.cos(la), z = Math.max(0, y), k = part(1 + y / 0.06);
        for (let i = 0; i < W; i++) {
          const w = Math.acos(Math.max(-1, Math.min(1, y * Math.sin(e0) + r * Math.sin(((i + 0.5) / W - 0.5) * 2 * Math.PI) * Math.cos(e0)))), o = (j * W + i) * 4;
          for (let c = 0; c < 3; c++) { const p = LT.SKY[c]; d[o + c] = half(LT.GROUND[c] + (p[0] + p[1] * Math.exp(-p[2] * z) + p[3] * Math.exp(-p[4] * z) + p[5] * Math.exp(-p[6] * w) + p[7] * Math.exp(-p[8] * w * w) - LT.GROUND[c]) * k); }
          d[o + 3] = one;
        }
      }
      const t = new T.DataTexture(d, W, H, T.RGBAFormat, T.HalfFloatType);
      t.mapping = T.EquirectangularReflectionMapping; t.magFilter = t.minFilter = T.LinearFilter; t.wrapS = T.RepeatWrapping; t.needsUpdate = true;
      const pm = new T.PMREMGenerator(renderer), out = pm.fromEquirectangular(t).texture;
      pm.dispose(); t.dispose();
      return out;
    } catch (e) { console.log('ROOFAPP error look sky ' + (e && e.message)); return null; }
  };
  /* the sky's picture as it is now: only where the lights of the look are there (the small pictures of the Add sheet have none) */
  function glass() {
    const ch = T.ShaderChunk;
    if (ch.lights_physical_pars_fragment.indexOf('skyShown') >= 0) return;
    ch.lights_physical_pars_fragment += `
      #if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_CUBE_UV )
        vec3 skyShown( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
          vec3 r = inverseTransformDirection( normalize( mix( reflect( - viewDir, normal ), normal, roughness * roughness ) ), viewMatrix ), k = vec3( 1.0 );
          #if NUM_DIR_LIGHTS > 0 && NUM_HEMI_LIGHTS > 0
            if ( ambientLightColor.g > 0.0 ) {
              vec3 s = inverseTransformDirection( directionalLights[ 0 ].direction, viewMatrix ); float l = length( s.xz );
              if ( l > 0.02 ) r.xz = vec2( r.x * s.z - r.z * s.x, dot( r.xz, s.xz ) ) / l;
              // as bright as the sky's light is now; near the horizon the glow round the sun goes with it
              k = hemisphereLights[ 0 ].skyColor * vec3( ${LT.at(NOON[0]).sky.map((v) => (1 / (v * Math.PI)).toFixed(4)).join(', ')} ) * mix( 0.5, 1.0, smoothstep( - 0.03, 0.2, s.y ) );
            }
          #endif
          return textureCubeUV( envMap, r, roughness ).rgb * envMapIntensity * k;
        }
      #endif`;
    ch.lights_fragment_maps = ch.lights_fragment_maps.replace(/getIBLRadiance\( geometryViewDir, (geometryNormal|geometryClearcoatNormal), (material\.roughness|material\.clearcoatRoughness) \)/g, `
      #ifdef ENVMAP_TYPE_CUBE_UV
        skyShown( geometryViewDir, $1, $2 )
      #else
        vec3( 0.0 )
      #endif
      `);
  }

  /* ---------- the sun's shadow ----------
     The true sun is half a degree wide: an edge is sharp where the thing that throws it is near, and 9 mm softer
     for every metre between the two. One picture of the site from the sun (2,048 points; 1,024 on Fast), and:
     1. it lies close round what throws a shadow, slanted so that the lines of the house run along its rows and columns: a point of
        it is 5 to 7 mm on a house (it was 10), and the shadow of a straight edge is straight;
     2. a small picture beside it (one point for 8 by 8) tells how far the nearest edge stands that can throw a shadow round
        here. Where there is none one read says sun or shade; close to what throws it four; along a soft edge ten;
     3. every read is held against the surface's own plane, so a wall that the sun only grazes throws no stripes on itself. There,
        close to what shades it, nine points are read one by one, each against that plane exactly;
     4. both sides of every sheet throw a shadow. three.js takes only the far sides: the sun came in through the millimetre between
        a panel's glass and its frame (the light dots at the foot of the parapet);
     5. it is drawn again only when something in it is another: not while the view turns.
     Two reads for most of the picture, twelve at the most (it was 16 everywhere). */
  // half the sun's width as its light makes it: the true sun is 0.533 degrees wide, its rim darker. 0.0131 was that of the references (1.6 degrees)
  LT.WIDE = 0.0044;
  /* half: half the sun's width that day in degrees (engine/sun.js): 0.262 in July, 0.271 in January */
  LT.wide = (half) => LT.WIDE * ((half || 0.26656) / 0.26656);
  const CELL = 8, REACH = 2;    // points of the sun's picture to one of the small one; how many of those it looks round
  // where a soft edge is read: ten points of the sun's disc, even for an edge and for a thin strip of light in every direction
  const TAPS = [[0.142, 0.134], [-0.349, -0.044], [0.403, -0.562], [-0.070, -0.691], [0.688, -0.179], [-0.352, 0.627], [0.178, 0.724], [0.652, 0.372], [-0.565, -0.511], [-0.774, 0.197]];
  const v2 = (q) => `vec2( ${n4(q[0])}, ${n4(q[1])} )`;
  function shadow() {
    const ch = T.ShaderChunk;
    if (ch.shadowmap_pars_fragment.indexOf('sunSeen') >= 0) return;
    const VARY = 'varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];', MORE = VARY + '\n\t\tvarying vec3 vSunN; varying vec4 vSunBox;';
    ch.shadowmap_pars_vertex = ch.shadowmap_pars_vertex.replace(VARY, MORE);
    ch.shadowmap_pars_fragment = ch.shadowmap_pars_fragment.replace(VARY, MORE);
    // the surface as the sun sees it: its normal in three axes of the light (along the rows, square to them, away from the sun),
    // and what a metre along the first two is in the picture; the last: how many metres deep the picture is
    ch.shadowmap_vertex += `
      #if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
        {
          mat4 m = directionalShadowMatrix[ 0 ];
          vec3 a = vec3( m[ 0 ][ 0 ], m[ 1 ][ 0 ], m[ 2 ][ 0 ] ), b = vec3( m[ 0 ][ 1 ], m[ 1 ][ 1 ], m[ 2 ][ 1 ] ), c = vec3( m[ 0 ][ 2 ], m[ 1 ][ 2 ], m[ 2 ][ 2 ] );
          vec3 e1 = normalize( a ), e3 = normalize( c ), e2 = cross( e3, e1 );
          if ( dot( b, e2 ) < 0.0 ) e2 = - e2;
          vSunBox = vec4( length( a ), dot( b, e1 ), dot( b, e2 ), 1.0 / length( c ) );
          vSunN = vec3( dot( shadowWorldNormal, e1 ), dot( shadowWorldNormal, e2 ), dot( shadowWorldNormal, e3 ) );
        }
      #endif`;
    const nine = []; for (const j of [-1, 0, 1]) for (const i of [-1, 0, 1]) nine.push(`seen += wx[ ${i + 1} ] * wy[ ${j + 1} ] * step( g + min( dot( lay, vec2( ${i}.0, ${j}.0 ) - f ), 0.0 ), sunAt( b + ivec2( ${i}, ${j} ), top ) );`);
    const four = [[0.32, 0.92], [0.92, -0.32], [-0.32, -0.92], [-0.92, 0.32]].map((q) => `seen += textureLod( sunDepth, vec3( p.xy + ${v2(q)} / map, ( g + min( dot( lay, ${v2(q)} ), 0.0 ) ) / far ), 0.0 );`);
    const ten = TAPS.map((q) => `t = turn * ${v2(q)}; seen += textureLod( sunDepth, vec3( p.xy + vec2( vSunBox.x * t.x, vSunBox.y * t.x + vSunBox.z * t.y ), ( g + min( dot( lean, t ), 0.0 ) - min( min( 4.0 * length( t ), 0.2 * h ), 0.12 ) ) / far ), 0.0 );`);
    ch.shadowmap_pars_fragment += `
      #if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0 && defined( STANDARD )
        uniform highp sampler2DShadow sunDepth;
        uniform sampler2D sunNear[ 1 ];
        // (not by texelFetch: on one element of a list of pictures it ends the translator of shaders in some browsers)
        float sunAt( const in ivec2 q, const in ivec2 top ) { return unpackRGBAToDepth( textureLod( directionalShadowMap[ 0 ], ( vec2( clamp( q, ivec2( 0 ), top ) ) + 0.5 ) / vec2( top + 1 ), 0.0 ) ) * vSunBox.w; }
        float sunSeen( const in vec3 p, const in float map, const in float width ) {
          if ( p.x <= 0.0 || p.x >= 1.0 || p.y <= 0.0 || p.y >= 1.0 ) return 1.0;
          // everything in metres. tu, tv: a step of one point of the picture; lean: how much deeper this surface is a metre aside; lay: a step aside
          float far = vSunBox.w, z = p.z * far, wide = abs( width );
          vec2 tu = vec2( 1.0, - vSunBox.y / vSunBox.z ) / ( vSunBox.x * map ), tv = vec2( 0.0, 1.0 / ( vSunBox.z * map ) );
          // seen from close by a point of the picture is wider than one of the screen: its edges are read with ten points there, or they show steps
          vec2 on = fwidth( p.xy ) * map; bool close = max( on.x, on.y ) < 0.7;
          vec2 lean = - vSunN.xy / ( abs( vSunN.z ) < 0.03 ? ( vSunN.z < 0.0 ? - 0.03 : 0.03 ) : vSunN.z );
          vec2 lay = vec2( dot( lean, tu ), dot( lean, tv ) );
          float fat = max( length( tu ), tv.y ), own = abs( lay.x ) + abs( lay.y ) + 0.004;
          float edge = textureLod( sunNear[ 0 ], p.xy, 0.0 ).r;
          if ( edge > 0.9999 ) return textureLod( sunDepth, vec3( p.xy, ( z - 1.5 * own - 4.0 * fat ) / far ), 0.0 );
          // h: how far the thing stands that throws the edge: what is in this point's own way, else the nearest edge round here
          vec2 u = p.xy * map, f = fract( u ) - 0.5; ivec2 b = ivec2( u ), top = ivec2( int( map ) - 1 );
          float h = max( 0.0, z - edge * far ), mine = z + min( - dot( lay, f ), 0.0 ) - sunAt( b, top );
          if ( mine > 0.012 ) h = min( h, mine );
          float r = h * wide, seen = 0.0, g;
          if ( close && width > 0.0 ) r = max( r, 1.3 * fat );
          if ( r < 1.15 * fat ) {
            // where the sun only grazes, and in each frame of a view that stands still (look/still.js): the nine points round this one, weighed by how
            // near they are, each against this surface's own plane at its place; at rest exact to 2 mm and half a point of the picture
            if ( width < 0.0 || dot( lean, lean ) > 16.0 ) {
              vec3 wx = vec3( 0.5 * ( 0.5 - f.x ) * ( 0.5 - f.x ), 0.75 - f.x * f.x, 0.5 * ( 0.5 + f.x ) * ( 0.5 + f.x ) ), wy = vec3( 0.5 * ( 0.5 - f.y ) * ( 0.5 - f.y ), 0.75 - f.y * f.y, 0.5 * ( 0.5 + f.y ) * ( 0.5 + f.y ) );
              g = z - ( width < 0.0 ? 0.002 + 0.5 * fat : 0.012 );
              ${nine.join('\n              ')}
              return seen;
            }
            g = z - own - 1.2 * fat;
            ${four.join('\n            ')}
            return seen * 0.25;
          }
          // the disc of the sun, no wider than ten points of the picture; four neighbours on the screen each turn it a little
          r = min( r, 10.0 / ( map * max( vSunBox.x, length( vSunBox.yz ) ) ) );
          vec2 q = mod( floor( gl_FragCoord.xy ), 2.0 ), t;
          float a = ( q.x + 2.0 * q.y ) * 0.157, ca = cos( a ) * r, sa = sin( a ) * r;
          mat2 turn = mat2( ca, sa, - sa, ca );
          g = z - own - 1.2 * fat;
          ${ten.join('\n          ')}
          return seen * 0.1;
        }
      #endif`;
    const CALL = 'directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;';
    if (ch.lights_fragment_begin.indexOf(CALL) < 0) console.log('ROOFAPP error look: no place for the shadow of the sun in this three.js');
    // a surface that looks away from the sun, and a sun under the horizon, read nothing
    ch.lights_fragment_begin = ch.lights_fragment_begin.replace(CALL, `
        #if defined( STANDARD ) && UNROLLED_LOOP_INDEX == 0
          if ( receiveShadow && directLight.color.r > 0.0 && dot( geometryNormal, directLight.direction ) > 0.0 ) directLight.color *= sunSeen( vDirectionalShadowCoord[ i ].xyz, directionalLightShadow.shadowMapSize.x, directionalLightShadow.shadowRadius );
        #else
          ${CALL}
        #endif`);
  }

  /* what must be set once: the sun's picture with a depth that the graphics chip compares by itself, and the small picture */
  LT.setup = function (o) {
    const R = o.renderer, sun = o.sun, sh = sun.shadow, cam = sh.camera, sharp = { minFilter: T.NearestFilter, magFilter: T.NearestFilter, generateMipmaps: false }, soft = { minFilter: T.LinearFilter, magFilter: T.LinearFilter, generateMipmaps: false, depthBuffer: false };
    shadow(); glass();
    // three.js asks each material which of its sides throw a shadow
    if (T.Material.prototype.shadowSide === undefined) Object.defineProperty(T.Material.prototype, 'shadowSide', { configurable: true, get() { return T.DoubleSide; }, set() {} });
    // does the baked light tell a floor in the sun from one in the shade (bake.js with stale())? If not: what hangs overhead throws back a quarter of what a floor does
    const bk = RP.look.bake; if (bk && bk.lit === undefined && bk.stale) bk.lit = true; if (bk && !bk.lit && !bk.back) bk.back = 0.27;
    LT.dir = () => sun.position.clone().sub(sun.target.position).normalize();   // towards the sun
    const dt = new T.DepthTexture(sh.mapSize.x, sh.mapSize.y, T.UnsignedIntType), k0 = sh.mapSize.x / CELL;
    dt.compareFunction = T.LessEqualCompare; dt.minFilter = dt.magFilter = T.LinearFilter;
    dt.clone = function () { return this; };   // every material reads this one
    const pic = new T.WebGLRenderTarget(sh.mapSize.x, sh.mapSize.y, Object.assign({ depthTexture: dt }, sharp)), A = new T.WebGLRenderTarget(k0, k0, soft), B = new T.WebGLRenderTarget(k0, k0, soft);
    const u = T.ShaderLib.physical.uniforms; u.sunDepth = { value: dt }; u.sunNear = { value: [A.texture] };
    let fresh = true, last = 0;
    // its size is set in scene.js (Fast, the document) and it follows; the bias of three.js is not needed any more
    Object.defineProperty(sh, 'map', { configurable: true, get() { const n = sh.mapSize.x; if (pic.width !== n) { pic.setSize(n, n); A.setSize(n / CELL, n / CELL); B.setSize(n / CELL, n / CELL); fresh = true; } return pic; }, set() { fresh = true; } });
    for (const k of ['bias', 'normalBias']) Object.defineProperty(sh, k, { configurable: true, get: () => 0, set() {} });
    sh.radius = LT.WIDE;

    const pass = (uniforms, body) => new T.ShaderMaterial({ uniforms, vertexShader: 'void main() { gl_Position = vec4( position, 1.0 ); }', fragmentShader: '#include <packing>\nuniform highp sampler2D tex; ' + body, depthTest: false, depthWrite: false, blending: T.NoBlending, toneMapped: false });
    // along two rows and two columns of each cell: where the depth jumps (more than the surfaces on both sides lean) the near side of the jump
    const jump = pass({ tex: { value: pic.texture }, most: { value: 0.001 } }, `uniform float most; ivec2 top;
      float at( ivec2 p ) { return unpackRGBAToDepth( texelFetch( tex, clamp( p, ivec2( 0 ), top ), 0 ) ); }
      float row( ivec2 p, ivec2 d ) {
        float a = at( p - d ), b = at( p ), c = at( p + d ), e, near = 1.0;
        for ( int i = 0; i < ${CELL}; i ++ ) {
          e = at( p + d * ( i + 2 ) );
          float s = abs( c - b ), l = abs( e - c );
          if ( s > most + 1.5 * max( abs( b - a ), l ) || ( ( c - b ) * ( e - c ) < 0.0 && min( s, l ) > most ) ) near = min( near, min( b, min( c, e ) ) );
          a = b; b = c; c = e;
        }
        return near;
      }
      void main() {
        top = textureSize( tex, 0 ) - 1; ivec2 p = ivec2( gl_FragCoord.xy ) * ${CELL};
        float near = min( min( row( p + ivec2( 0, 2 ), ivec2( 1, 0 ) ), row( p + ivec2( 0, 6 ), ivec2( 1, 0 ) ) ), min( row( p + ivec2( 2, 0 ), ivec2( 0, 1 ) ), row( p + ivec2( 6, 0 ), ivec2( 0, 1 ) ) ) );
        gl_FragColor = vec4( floor( near * 255.0 ) / 255.0, 0.0, 0.0, 1.0 );
      }`);
    // the nearest of the cells round it, along the row and then along the column
    const round = pass({ tex: { value: null }, d: { value: new T.Vector2() } }, `uniform vec2 d;
      void main() {
        ivec2 p = ivec2( gl_FragCoord.xy ), top = textureSize( tex, 0 ) - 1; float near = 1.0;
        for ( int i = - ${REACH}; i <= ${REACH}; i ++ ) near = min( near, texelFetch( tex, clamp( p + ivec2( d ) * i, ivec2( 0 ), top ), 0 ).r );
        gl_FragColor = vec4( near, 0.0, 0.0, 1.0 );
      }`);
    const tri = new T.BufferGeometry(); tri.setAttribute('position', new T.BufferAttribute(new Float32Array([-1, -1, 0.5, 3, -1, 0.5, -1, 3, 0.5]), 3));
    const sheet = new T.Mesh(tri, jump), board = new T.Scene(), eye = new T.Camera(); sheet.frustumCulled = false; board.add(sheet);
    const draw = (m, to) => { sheet.material = m; R.setRenderTarget(to); R.render(board, eye); };

    /* what throws a shadow. mark: a number that is another one as soon as any of it is; reach: how far it goes along five
       directions: the light's own two, those of the house's lines, and away from the sun */
    const D = [0, 1, 2, 3, 4].map(() => new T.Vector3()), lo = new Float64Array(5), hi = new Float64Array(5), c = new T.Vector3(), L = new T.Vector3(), P = new T.Vector3(), Q = new T.Vector3(), UP = new T.Vector3(0, 1, 0), NORTH = new T.Vector3(0, 0, -1), EAST = new T.Vector3(1, 0, 0), look = new T.Matrix4(), clip = new T.Matrix4(), known = new WeakMap();
    let sum = 0; const put = (v) => { sum = Math.imul(sum ^ v, 16777619); }, edition = (x) => (x.isInstancedMesh ? x.instanceMatrix.version * 65536 + x.count : 0) + x.geometry.attributes.position.version * 1e6 + x.geometry.id * 1e9;
    const walk = (x, f) => { if (x.visible === false) return; if (x.isMesh && x.castShadow && x.geometry && x.geometry.attributes.position) f(x); for (const y of x.children) walk(y, f); };
    const paint = (m) => { put(m.id); put(m.visible ? 1 : 2); if (m.alphaTest > 0) put(m.map ? m.map.version : 3); };
    function mark(x) {
      const g = x.geometry, e = x.matrixWorld.elements;
      put(x.id); put(g.id); put(g.attributes.position.version); put(g.drawRange.start); put(Math.min(1e9, g.drawRange.count)); put(x.layers.mask);
      if (x.isInstancedMesh) { put(x.count); put(x.instanceMatrix.version); }
      if (Array.isArray(x.material)) x.material.forEach(paint); else paint(x.material);
      for (let i = 0; i < 15; i++) put(Math.round(e[i] * 4096));
    }
    function reach(x) {
      const e = x.matrixWorld.elements, of = x.isInstancedMesh ? x : x.geometry, v = edition(x);
      if (!of.boundingBox || known.get(of) !== v) { of.computeBoundingBox(); known.set(of, v); }
      const q = of.boundingBox; if (!(q.max.x >= q.min.x)) return;
      q.getCenter(c).applyMatrix4(x.matrixWorld);
      const sx = (q.max.x - q.min.x) / 2, sy = (q.max.y - q.min.y) / 2, sz = (q.max.z - q.min.z) / 2;
      for (let i = 0; i < 5; i++) {
        const d = D[i], m = d.dot(c), w = Math.abs(d.x * e[0] + d.y * e[1] + d.z * e[2]) * sx + Math.abs(d.x * e[4] + d.y * e[5] + d.z * e[6]) * sy + Math.abs(d.x * e[8] + d.y * e[9] + d.z * e[10]) * sz;
        if (m - w < lo[i]) lo[i] = m - w; if (m + w > hi[i]) hi[i] = m + w;
      }
    }
    /* the box round it, as the matrix that takes the site to the picture (clip) */
    function fit(N, scene) {
      D[0].crossVectors(UP, L); if (D[0].lengthSq() < 1e-8) D[0].copy(EAST); D[0].normalize(); D[1].crossVectors(L, D[0]);
      D[2].crossVectors(NORTH, L).normalize(); D[3].crossVectors(L, EAST).normalize(); D[4].copy(L).negate();
      lo.fill(1e9); hi.fill(-1e9); walk(scene, reach); if (lo[0] > hi[0]) { lo.fill(-1); hi.fill(1); }
      // scene.js asks for a smaller box where the picture is one of a part of the site
      const wide = (i) => hi[i] - lo[i], whole = wide(0) * wide(1), px = D[0].dot(P), py = D[1].dot(P), g = [Math.max(lo[0], cam.left + px), Math.min(hi[0], cam.right + px), Math.max(lo[1], cam.bottom + py), Math.min(hi[1], cam.top + py)], some = Math.max(0, g[1] - g[0]) * Math.max(0, g[3] - g[2]);
      // along the house's lines (2, 3), but upright (0, 1) under a low sun, where the slant would make its points bigger
      const slant = Math.abs(L.y) / (Math.hypot(L.x, L.y) * Math.hypot(L.y, L.z) || 1), part = some > 0 && some < 0.6 * whole, i = part || wide(2) * wide(3) >= 1.1 * slant * whole ? 0 : 2;
      // room for the softest edge, and whole quarter metres, so that a thing being moved does not make every edge shiver
      const f = part ? g : [lo[i], hi[i], lo[i + 1], hi[i + 1]], pad = (16 / N) * Math.max(f[1] - f[0], f[3] - f[2]);
      for (const j of [0, 2]) { f[j] = Math.floor((f[j] - pad) * 4) / 4; f[j + 1] = Math.ceil((f[j + 1] + pad) * 4) / 4; }
      // a view at rest (look/still.js) lays the points of each of its frames a part of a point aside: no edge keeps the steps of one picture
      if (LT.aside) for (const j of [0, 2]) { const s = ((f[j + 1] - f[j]) / N) * LT.aside[j / 2]; f[j] += s; f[j + 1] += s; }
      f.push(Math.floor(lo[4] * 4) / 4 - 0.5, Math.ceil(hi[4] * 4) / 4 + 0.5);
      const row = (d, a, b) => [(2 * d.x) / (b - a), (2 * d.y) / (b - a), (2 * d.z) / (b - a), -(b + a) / (b - a)];
      clip.set(...row(D[i], f[0], f[1]), ...row(D[i + 1], f[2], f[3]), ...row(D[4], f[4], f[5]), 0, 0, 0, 1);
      return { fat: Math.max(f[1] - f[0], f[3] - f[2]) / N / (i ? slant : 1), deep: f[5] - f[4], along: i ? 'house' : 'upright' };
    }
    let map0 = null, drawn = 0;
    function render(lights, scene, camera) {
      if (lights.indexOf(sun) < 0 || !this.enabled || !(this.autoUpdate || this.needsUpdate) || !(sh.autoUpdate || sh.needsUpdate)) return map0.call(this, lights, scene, camera);
      const N = sh.map.width, auto = sh.autoUpdate;
      P.setFromMatrixPosition(sun.matrixWorld); Q.setFromMatrixPosition(sun.target.matrixWorld); L.subVectors(P, Q).normalize();
      sum = N; for (const v of [L.x, L.y, L.z]) put(Math.round(v * 65536)); for (const v of [cam.left, cam.right, cam.bottom, cam.top]) put(Math.round(v * 256));
      walk(scene, mark);
      if (!fresh && sum === last && !sh.needsUpdate && R.properties.get(pic).__webglFramebuffer) { sh.autoUpdate = false; map0.call(this, lights, scene, camera); sh.autoUpdate = auto; return; }
      const q = fit(N, scene);
      // three.js puts the light's camera before this one: together they are clip
      cam.projectionMatrix.copy(clip).multiply(look.lookAt(P, Q, cam.up).setPosition(P));
      map0.call(this, lights, scene, camera);
      cam.updateProjectionMatrix();
      const to = R.getRenderTarget(), face = R.getActiveCubeFace(), level = R.getActiveMipmapLevel(), w = round.uniforms;
      jump.uniforms.most.value = Math.max(0.015, 3 * q.fat) / q.deep;
      draw(jump, A); w.tex.value = A.texture; w.d.value.set(1, 0); draw(round, B); w.tex.value = B.texture; w.d.value.set(0, 1); draw(round, A);
      R.setRenderTarget(to, face, level);
      fresh = false; last = sum; LT.stats = { drawn: ++drawn, map: N, mm: Math.round(q.fat * 10000) / 10, deep: q.deep, along: q.along };
    }
    LT.small = A;
    // a phone may take the drawing away and give it back: three.js then makes its shadow drawing anew
    const hook = () => { if (R.shadowMap.render !== render) { map0 = R.shadowMap.render; R.shadowMap.render = render; } fresh = true; };
    hook(); R.domElement.addEventListener('webglcontextrestored', hook, false);
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);

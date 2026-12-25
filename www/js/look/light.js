/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved.
   Developed by Shravan Chaudhary for ST Green Energy, Agra. Proprietary software:
   not for copying or redistribution without his written permission. */
/* 6.21.0, the look (docs/look/style-guide.md): the sun, the sky and the tone curve of the references, as numbers taken
   from Blender (docs/look/plan.md). For the eye only: the engine has its own sun. */
(function (root) {
  const RP = root.RP || (root.RP = {}), T = root.THREE;
  RP.look = RP.look || {};
  const LT = (RP.look.light = {});
  /* what a white matt surface sends back (irradiance / pi), linear, by the height of the sun: sun: straight at the sun, the sky
     left out; sky: a roof under the open sky; ground: a surface looking down */
  LT.TABLE = [
    [20.7, [1.2827, 1.0041, 0.6450], [0.1234, 0.1619, 0.2300]],
    [29.7, [1.3791, 1.1296, 0.8015], [0.1307, 0.1755, 0.2556]],
    [39.2, [1.4354, 1.2050, 0.9028], [0.1367, 0.1866, 0.2766]],
  ];
  LT.GROUND = [0.1080, 0.1020, 0.0931];
  LT.BACK = [0.215, 0.190, 0.160];
  LT.at = function (el) {
    const t = LT.TABLE; let a = t[0], b = t[t.length - 1];
    if (el <= a[0]) b = a; else if (el >= b[0]) a = b; else for (let i = 1; i < t.length; i++) if (el <= t[i][0]) { a = t[i - 1]; b = t[i]; break; }
    const k = a === b ? 0 : (el - a[0]) / (b[0] - a[0]), mix = (x, y) => x.map((v, i) => v + (y[i] - v) * k);
    return { sun: mix(a[1], b[1]), sky: mix(a[2], b[2]), ground: LT.GROUND, back: LT.BACK };
  };
  /* the tone curve of the references: Blender's AgX with the look "Medium High Contrast", written as a short formula fitted
     to Blender's own output on 6,400 colours (docs/look/tools/fit.py): 1 of 255 off in the mean, 2 for 95 of 100 colours */
  LT.tone = function (renderer) {
    const ch = T.ShaderChunk;
    if (ch.tonemapping_pars_fragment.indexOf('agxStG') < 0) {
      ch.tonemapping_pars_fragment = ch.tonemapping_pars_fragment.replace('vec3 CustomToneMapping( vec3 color ) { return color; }', `
        vec3 agxStG( vec3 color ) {
          const mat3 inset = mat3( 2.08359, 0.19407, 0.15134, 0.52171, 2.28941, 0.30600, 0.16112, 0.31152, 2.32232 );
          const mat3 outset = mat3( 19.74512, - 1.15604, - 1.23424, - 3.18387, 16.85053, - 2.10015, - 1.20229, - 0.37902, 18.67712 );
          vec3 u = clamp( ( log2( max( inset * ( color * toneMappingExposure ), vec3( 1e-6 ) ) ) + 10.5 ) / 14.1, 0.0, 1.0 );
          vec3 s = ( ( ( ( ( 5.88861 * u - 19.42893 ) * u + 24.48513 ) * u - 14.83641 ) * u + 4.57518 ) * u - 0.64747 ) * u + 0.02804;
          s = clamp( outset * s, 0.0, 1.0 );
          return mix( s / 12.92, pow( ( s + 0.055 ) / 1.055, vec3( 2.4 ) ), step( vec3( 0.04045 ), s ) );
        }
        vec3 CustomToneMapping( vec3 color ) { return agxStG( color ); }`);
    }
    renderer.toneMapping = T.CustomToneMapping; renderer.toneMappingExposure = 1;
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);

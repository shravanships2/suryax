/* only on the branch of the trials: parts of the look off by the link (off=bake.tab...), and every call to the graphics chip said before it is made (trace=1) */
(function () {
  let S = location.search; try { if (window.parent !== window) S += '&' + window.parent.location.search.slice(1); } catch (e) { /* another place */ }
  const q = new URLSearchParams(S), off = (q.get('off') || '').split('.'), N = window.RoofNative;
  const TRY = (window.TRY = { off: (k) => off.includes(k) });
  if (TRY.off('bake')) window.SURYAX_BAKE = 0;
  if (TRY.off('still')) window.SURYAX_STILL = 0;
  const inner = window.parent !== window; if (TRY.off('pstill') && inner || TRY.off('astill') && !inner) window.SURYAX_STILL = 0; if (TRY.off('pbake') && inner || TRY.off('abake') && !inner) window.SURYAX_BAKE = 0;
  const say = (TRY.say = (t) => { try { if (N && N.say) { N.say(String(t)); return; } } catch (e) { /* said below */ } console.log('GLT ' + t); });
  const fix = (q.get('fix') || '').split('.'); TRY.fix = (k) => fix.includes(k);
  TRY.glsl = (g) => {
    const LOOK = 'back = textureLod( tSun, ( ms * vec4( q.x, q.y + 0.02, q.z, 1.0 ) ).xyz, 0.0 );', put = (a, b) => { if (g.indexOf(a) < 0) console.log('ROOFAPP error try: not found ' + a.slice(0, 40)); g = g.replace(a, b); };
    if (TRY.fix('tex')) { put(LOOK, 'back = texture( tSun, ( ms * vec4( q.x, q.y + 0.02, q.z, 1.0 ) ).xyz );'); put('float v = textureLod( tDepth, vec3( clamp( p.xy, box[ i ].xy, box[ i ].zw ), p.z ), 0.0 );', 'float v = texture( tDepth, vec3( clamp( p.xy, box[ i ].xy, box[ i ].zw ), p.z ) );'); }
    if (TRY.fix('clamp')) put(LOOK, 'back = textureLod( tSun, clamp( ( ms * vec4( q.x, q.y + 0.02, q.z, 1.0 ) ).xyz, vec3( 0.001 ), vec3( 0.999 ) ), 0.0 );');
    if (TRY.fix('nolook')) put(LOOK, 'back = 0.5 * q.x;');
    if (TRY.fix('one')) put(LOOK, 'back = textureLod( tDepth, clamp( ( ms * vec4( q.x, q.y + 0.02, q.z, 1.0 ) ).xyz, vec3( 0.001 ), vec3( 0.999 ) ), 0.0 );');
    if (TRY.fix('cont')) { put('float c = dot( n, d[ i ] ); if ( c <= 0.0 ) continue;', 'float c = dot( n, d[ i ] ); if ( c > 0.0 ) {'); put('( 1.0 - v ) * back, 1.0 ) * c;', '( 1.0 - v ) * back, 1.0 ) * c; }'); }
    if (TRY.fix('always')) { put('if ( d[ i ].y < 0.0 && lit > 0.5 ) { vec3 q', '{ vec3 q'); put(LOOK, 'float b2 = textureLod( tSun, ( ms * vec4( q.x, q.y + 0.02, q.z, 1.0 ) ).xyz, 0.0 ); if ( d[ i ].y < 0.0 && lit > 0.5 ) back = b2;'); }
    if (TRY.fix('split')) { put(LOOK, 'back = 0.0; late[ i ] = vec4( ( ms * vec4( q.x, q.y + 0.02, q.z, 1.0 ) ).xyz, 1.0 ); part[ i ] = ( 1.0 - v ) * c;'); put('vec4 s = vec4( 0.0 );', 'vec4 s = vec4( 0.0 ); vec4 late[ 4 ]; float part[ 4 ]; for ( int i = 0; i < 4; i ++ ) { late[ i ] = vec4( 0.5, 0.5, 0.5, 0.0 ); part[ i ] = 0.0; }'); put('return s;', 'for ( int i = 0; i < 4; i ++ ) if ( late[ i ].w > 0.5 ) s.z += part[ i ] * textureLod( tSun, late[ i ].xyz, 0.0 ); return s;'); }
    return g;
  };
  /* work for the graphics chip that has nothing to do with the app: a canvas of its own, drawn in every frame */
  if (q.get('load')) addEventListener('load', () => {
    const c = document.createElement('canvas'); c.width = c.height = 900; c.style.cssText = 'position:fixed;left:0;bottom:0;width:60px;height:60px;z-index:99999;pointer-events:none'; document.body.appendChild(c);
    const g = c.getContext('webgl2', { antialias: true }), sh = (t, x) => { const s = g.createShader(t); g.shaderSource(s, x); g.compileShader(s); return s; }, p = g.createProgram();
    g.attachShader(p, sh(g.VERTEX_SHADER, '#version 300 es\nvoid main(){ vec2 q = vec2( gl_VertexID == 1 ? 3.0 : -1.0, gl_VertexID == 2 ? 3.0 : -1.0 ); gl_Position = vec4( q, 0.0, 1.0 ); }'));
    g.attachShader(p, sh(g.FRAGMENT_SHADER, '#version 300 es\nprecision highp float; uniform float t; out vec4 o; void main(){ float a = 0.0; for ( int i = 0; i < 120; i ++ ) a += sin( gl_FragCoord.x * 0.01 + a + t ) * 0.01; o = vec4( 0.8 + 0.01 * a, 0.2, 0.1, 1.0 ); }'));
    g.linkProgram(p); console.log('ROOFAPP load ' + g.getProgramParameter(p, g.LINK_STATUS)); g.useProgram(p); const t = g.getUniformLocation(p, 't'); let n = 0;
    const f = () => { requestAnimationFrame(f); n++; g.uniform1f(t, n * 0.01); for (let i = 0; i < 3; i++) g.drawArrays(g.TRIANGLES, 0, 3); }; f();
  });
  /* syncs: the graphics chip is waited for (one point read back: the only sure way) after every frame (sync=frame), or after every drawing call (sync=call) */
  if (q.get('sync')) {
    const how = q.get('sync'), all = [], px = new Uint8Array(4), P2 = WebGL2RenderingContext.prototype, get = HTMLCanvasElement.prototype.getContext, read = P2.readPixels, bind = P2.bindFramebuffer;
    HTMLCanvasElement.prototype.getContext = function (k, ...r) { const g = get.call(this, k, ...r); if (g && k === 'webgl2' && !all.some((x) => x.g === g)) all.push({ g, drawn: 0 }); return g; };
    const wait = (x) => { const g = x.g; if (g.isContextLost()) return; const was = g.getParameter(g.READ_FRAMEBUFFER_BINDING), b = g.getParameter(g.PIXEL_PACK_BUFFER_BINDING); if (b) return; bind.call(g, g.READ_FRAMEBUFFER, null); read.call(g, 0, 0, 1, 1, g.RGBA, g.UNSIGNED_BYTE, px); bind.call(g, g.READ_FRAMEBUFFER, was); };
    for (const n of ['drawArrays', 'drawElements', 'drawArraysInstanced', 'drawElementsInstanced', 'blitFramebuffer', 'clear']) { const f = P2[n]; P2[n] = function (...a) { f.apply(this, a); const x = all.find((y) => y.g === this); if (!x) return; if (how === 'call') wait(x); else x.drawn++; }; }
    if (how === 'frame') { const raf = window.requestAnimationFrame.bind(window); window.requestAnimationFrame = (f) => raf((t) => { f(t); for (const x of all) if (x.drawn) { x.drawn = 0; wait(x); } }); const st = window.setTimeout.bind(window); window.setTimeout = (f, ms, ...a) => st(typeof f === 'function' ? (...b) => { f(...b); for (const x of all) if (x.drawn) { x.drawn = 0; wait(x); } } : f, ms, ...a); }
    console.log('ROOFAPP sync ' + how);
  }
  if (!q.get('trace') || (q.get('trace') === 'inner' && !inner)) return;
  const P = WebGL2RenderingContext.prototype;
  // waits for the graphics chip for certain: one point of a picture of our own (1 by 1) read back, everything given before it is through then
  const small = new Map(), p4 = new Uint8Array(4), rd = P.readPixels, bf = P.bindFramebuffer, fin = { call(g) {
    if (g.isContextLost()) return; let f = small.get(g); const was = g.getParameter(g.READ_FRAMEBUFFER_BINDING), dr = g.getParameter(g.DRAW_FRAMEBUFFER_BINDING);
    if (!f) { const tw = g.getParameter(g.TEXTURE_BINDING_2D), t = g.createTexture(); g.bindTexture(g.TEXTURE_2D, t); g.texStorage2D(g.TEXTURE_2D, 1, g.RGBA8, 1, 1); g.bindTexture(g.TEXTURE_2D, tw); f = g.createFramebuffer(); bf.call(g, g.FRAMEBUFFER, f); g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, t, 0); bf.call(g, g.DRAW_FRAMEBUFFER, dr); small.set(g, f); }
    if (g.getParameter(g.PIXEL_PACK_BUFFER_BINDING)) return;
    bf.call(g, g.READ_FRAMEBUFFER, f); rd.call(g, 0, 0, 1, 1, g.RGBA, g.UNSIGNED_BYTE, p4); bf.call(g, g.READ_FRAMEBUFFER, was);
  } };
 let n = 0, prog = null, fb = null, busy = false; const fbs = new Map(), progs = new Map(), texs = new Map(), names = new Map();
  const id = (m, x) => { if (!x) return 0; if (!m.has(x)) m.set(x, m.size + 1); return m.get(x); };
  const wrap = (name, brief, after) => { const f = P[name]; if (!f) return; P[name] = function (...a) { if (busy) return f.apply(this, a); n++; say(n + ' ' + name + ' ' + (brief ? brief(a, this) : a.filter((v) => typeof v === 'number').join(' '))); const r = f.apply(this, a); busy = true; fin.call(this); if (after) after(r, a, this); busy = false; return r; }; };
  const track = (name, f) => { const g = P[name]; P[name] = function (...a) { f(a, this); return g.apply(this, a); }; };
  track('useProgram', (a) => { prog = a[0]; }); track('bindFramebuffer', (a) => { fb = a[1]; }); track('bindTexture', (a) => { id(texs, a[1]); });
  const marks = ['vStand', 'sunSeen', 'skySeen', 'wornMap', 'vLeaf', 'wires', 'vWin', 'vOpenLight', 'tAcc', 'tDepth', 'skDisc', 'vWay', 'skDiv', 'unpackRGBAToDepth', 'texelFetch', 'packDepthToRGBA', 'CUBEUV_TEXEL', 'USE_INSTANCING', 'USE_ENVMAP', 'USE_LIGHTMAP', 'gl_InstanceID', 'isampler', 'DEPTH_PACKING'];
  wrap('compileShader', (a, g) => { const s = g.getShaderSource(a[0]) || ''; return (g.getShaderParameter(a[0], g.SHADER_TYPE) === g.VERTEX_SHADER ? 'v ' : 'f ') + s.length; });
  wrap('linkProgram', (a, g) => { const L = g.getAttachedShaders(a[0]) || [], s = L.map((x) => g.getShaderSource(x) || ''), t = s.join('\n'), k = 'p' + id(progs, a[0]) + ' ' + s.map((x) => x.length).join('+') + ' [' + marks.filter((m) => new RegExp('^\\s*#define ' + m + '\\b', 'm').test(t) || (!m.startsWith('USE_') && t.includes(m))).join(' ') + ']'; names.set(a[0], k); return k; }, (r, a, g) => { say('   linked ' + g.getProgramParameter(a[0], g.LINK_STATUS) + ' ' + String(g.getProgramInfoLog(a[0]) || '').slice(0, 200)); });
  const where = () => 'p' + id(progs, prog) + ' fb' + id(fbs, fb);
  for (const d of ['drawArrays', 'drawElements', 'drawArraysInstanced', 'drawElementsInstanced']) wrap(d, (a) => where() + ' ' + a.join(' '));
  for (const d of ['clear', 'blitFramebuffer', 'clearBufferfv', 'clearBufferfi']) wrap(d, (a) => 'fb' + id(fbs, fb) + ' ' + a.filter((v) => typeof v === 'number').join(' '));
  for (const d of ['texImage2D', 'texStorage2D', 'texSubImage2D', 'texImage3D', 'texStorage3D', 'texSubImage3D', 'generateMipmap', 'renderbufferStorage', 'renderbufferStorageMultisample', 'framebufferTexture2D', 'framebufferRenderbuffer', 'invalidateFramebuffer', 'readPixels', 'fenceSync', 'copyTexSubImage2D']) wrap(d);
  wrap('bufferData', (a) => a[0] + ' ' + (typeof a[1] === 'number' ? a[1] : (a[1] && a[1].byteLength)));
})();

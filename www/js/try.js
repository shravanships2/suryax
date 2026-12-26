/* only on the branch of the trials: parts of the look off by the link (off=bake.tab...), and every call to the graphics chip said before it is made (trace=1) */
(function () {
  const q = new URLSearchParams(location.search), off = (q.get('off') || '').split('.'), N = window.RoofNative;
  const TRY = (window.TRY = { off: (k) => off.includes(k) });
  if (TRY.off('bake')) window.SURYAX_BAKE = 0;
  if (TRY.off('still')) window.SURYAX_STILL = 0;
  const say = (TRY.say = (t) => { try { if (N && N.say) { N.say(String(t)); return; } } catch (e) { /* said below */ } console.log('GLT ' + t); });
  if (!q.get('trace')) return;
  const P = WebGL2RenderingContext.prototype, fin = P.finish; let n = 0, prog = null, fb = null, busy = false; const fbs = new Map(), progs = new Map(), texs = new Map(), names = new Map();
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

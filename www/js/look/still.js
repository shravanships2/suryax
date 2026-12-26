/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved.
   Developed by Shravan Chaudhary for ST Green Energy, Agra. Proprietary software:
   not for copying or redistribution without his written permission. */
/* 6.21.0, the look: a view that stands still (26 Dec, 12:42, Bharat: "work on the soft shadows and shadow mapping", "see how
   much more accurate you can get the sun"). While the view turns, one frame with the quick soft edge of light.js. A moment
   after it stands, the same view is drawn again and again beside it, and the mean of those frames takes its place:
   1. in each frame the sun shines from another point of its true disc, as wide as it is on that day and with its darker rim.
      The mean is the real half shade: sharp where a thing stands on the floor, softer with every metre from it. Nothing about
      it is guessed, and each frame reads the shadow picture exactly (light.js, sunSeen, wide under zero);
   2. the shadow picture covers only what this view shows, so that close to the panels its points are finer;
   3. each frame is moved by a part of a point of the screen: the thin lines of cells, steel and tiles stand calm and clean.
   The frames are drawn with the very programs of the screen (nothing new to make ready on a phone), so a plain wall, a mark or the
   ground keeps its colour to the last number; they are added as light, not as numbers of the screen.
   A finger, a new hour, anything that asks for a frame ends it at once. Not on Fast, nor where half floats cannot be drawn. */
(function (root) {
  const RP = root.RP || (root.RP = {}), T = root.THREE;
  RP.look = RP.look || {};
  const SL = (RP.look.still = { stats: { frames: 0, ms: 0, runs: 0 } });
  SL.N = 24; SL.LEAST = 8; SL.WAIT = 220; SL.LONG = 1500; SL.TIRED = 1200;      // frames; at least; ms of rest before it begins; ms it may take on this phone; ms for one frame that are too many
  SL.turn = { value: 0 };                 // the number of the frame, for what is drawn another way in each (the air between leaves, scene.js)
  const now = () => performance.now(), clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  /* ---------- the points ----------
     A sequence that covers four numbers at once evenly, for any count of frames (Roberts' R sequence): two for the sun's disc, two for
     the point of the screen. Every second frame takes the point opposite the one before: the middle of all is the middle of the sun and of the
     screen's point to the last digit, and nothing moves when the view comes to rest */
  const G = (() => { let g = 1; for (let i = 0; i < 40; i++) g = Math.pow(1 + g, 1 / 5); return [1, 2, 3, 4].map((k) => Math.pow(1 / g, k)); })();
  const seq = (i, d) => { const x = 0.5 + G[d] * (i + 1); return x - Math.floor(x); };
  /* the sun's disc: how far out (0 to 1) the share q of its light lies. Its rim is darker: 1 - 0.6 (1 - cos), the known curve for the middle of
     the light we see */
  const RIM = 0.6, inside = (r) => ((1 - RIM) * r * r) / 2 + (RIM * (1 - Math.pow(1 - r * r, 1.5))) / 3, ALL = inside(1);
  const out = (q) => { let a = 0, b = 1; for (let i = 0; i < 24; i++) { const m = (a + b) / 2; if (inside(m) < q * ALL) a = m; else b = m; } return (a + b) / 2; };
  SL.HALF = 0.26656;                      // half the width of the sun's disc in degrees, at the mean distance of the earth
  const SOFT = 0.3;                       // each point of the disc is itself a small disc, this much of the whole: no steps in a wide soft edge

  /* ---------- the frames and their mean ----------
     In: what the screen would show (8 bits). It is turned back into about the light behind it (exp), added, and the mean turned
     into what the screen shows again (log): exactly the same number where all frames agree. SL.plain: for the check of the shadows
     (tools/look/shadow.js), which draws without the tone curve: exactly the light */
  const BEND = 4;
  let Q = null, F = null, A = null, idle = 0, O = null, okay = null;
  function quads() {
    if (Q) return Q;
    const vs = 'void main() { gl_Position = vec4( position.xy, 0.0, 1.0 ); }', head = 'uniform highp sampler2D t; void main() { vec4 c = texelFetch( t, ivec2( gl_FragCoord.xy ), 0 ); ';
    const pass = (body, more) => new T.ShaderMaterial(Object.assign({ uniforms: { t: { value: null } }, vertexShader: vs, fragmentShader: head + body + ' }', depthTest: false, depthWrite: false, toneMapped: false, blending: T.NoBlending }, more));
    const light = SL.plain ? 'mix( c.rgb / 12.92, pow( ( c.rgb + 0.055 ) / 1.055, vec3( 2.4 ) ), step( 0.04045, c.rgb ) )' : `exp( ${BEND}.0 * c.rgb ) - 1.0`, back = SL.plain ? 'mix( 12.92 * v, 1.055 * pow( v, vec3( 0.41667 ) ) - 0.055, step( 0.0031308, v ) )' : `log( 1.0 + v ) / ${BEND}.0`;
    const first = pass(`gl_FragColor = vec4( ${light}, 1.0 );`), add = pass(`gl_FragColor = vec4( ${light}, 1.0 );`, { blending: T.CustomBlending, blendEquation: T.AddEquation, blendSrc: T.OneFactor, blendDst: T.OneFactor, blendSrcAlpha: T.OneFactor, blendDstAlpha: T.OneFactor });
    // half a step of the screen, up or down, in a fixed pattern: a soft light on a wall shows no bands (a plain colour keeps its number)
    const show = pass(`vec3 v = c.rgb / c.a; gl_FragColor = vec4( ${back} + ${SL.plain ? '0.0' : '0.98 * ( fract( 52.9829189 * fract( dot( gl_FragCoord.xy, vec2( 0.06711056, 0.00583715 ) ) ) ) - 0.5 ) / 255.0'}, 1.0 );`);
    const tri = new T.BufferGeometry(); tri.setAttribute('position', new T.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
    const sheet = new T.Mesh(tri, first), board = new T.Scene(); sheet.frustumCulled = false; board.add(sheet);
    return (Q = { first, add, show, sheet, board, eye: new T.Camera() });
  }
  function targets(w, h) {
    clearTimeout(idle);
    if (F && F.width === w && F.height === h) return;
    drop();
    const near = { minFilter: T.NearestFilter, magFilter: T.NearestFilter, generateMipmaps: false };
    F = new T.WebGLRenderTarget(w, h, Object.assign({ depthBuffer: true }, near));
    // three.js draws into such a picture as onto the screen: its tone curve, its colours, the same programs
    F.isXRRenderTarget = true; F.texture.colorSpace = T.SRGBColorSpace; F.texture.internalFormat = 'RGBA8';
    A = new T.WebGLRenderTarget(w, h, Object.assign({ type: T.HalfFloatType, depthBuffer: false }, near));
  }
  function drop() { if (F) F.dispose(); if (A) A.dispose(); F = A = null; }
  const later = () => { clearTimeout(idle); idle = setTimeout(() => { if (!run) drop(); }, 12000); };

  /* can this phone add up half floats? */
  SL.can = function () {
    if (okay == null) { const R = O && O.renderer; okay = !!(R && R.capabilities.isWebGL2 && (R.extensions.has('EXT_color_buffer_float') || R.extensions.has('EXT_color_buffer_half_float'))); }
    return okay;
  };

  /* o: renderer, scene, sun; aim(cam): a function that puts the sun over what this camera sees, by its direction (scene.js); calm(): may the view be
     drawn at rest now; view(): the camera of the view; day(): the sun's half width now, degrees */
  SL.init = function (o) { O = o; root.document.addEventListener('visibilitychange', () => { if (root.document.hidden) SL.stop(); }); };

  /* the frames of one picture, w by h points; to: where the mean goes (null: the screen) */
  function open(cam, w, h) {
    const R = O.renderer, S = O.scene, sun = O.sun, sh = sun.shadow, q = quads(), aim = O.aim(cam);
    targets(w, h);
    const lit = sun.intensity > 0 && !!aim, dir = sun.position.clone().sub(sun.target.position).normalize(), ax = new T.Vector3(0, 1, 0).cross(dir), ay = new T.Vector3(), d = new T.Vector3();
    if (ax.lengthSq() < 1e-8) ax.set(1, 0, 0);
    ax.normalize(); ay.copy(dir).cross(ax).normalize();
    const half = (((O.day && O.day()) || SL.HALF) * Math.PI) / 180, wide = half * Math.sqrt(1 - SOFT * SOFT);
    const keep = { p: new T.Vector3(), t: new T.Vector3() }, box = sh.camera;
    let n = 0;
    const draw = (material, target) => { q.sheet.material = material; R.setRenderTarget(target); R.render(q.board, q.eye); };
    return {
      get n() { return n; },
      frame() {
        const to = R.getRenderTarget(), auto = R.autoClear, v = cam.view && cam.view.enabled ? Object.assign({}, cam.view) : null, shape = cam.aspect, fw = shape ? shape * h : w, b0 = [box.left, box.right, box.bottom, box.top, box.near, box.far], rad = sh.radius;
        keep.p.copy(sun.position); keep.t.copy(sun.target.position);
        try {
          if (lit) {
            const r = Math.tan(wide) * out(seq(n >> 1, 0)) * (n & 1 ? -1 : 1), a = seq(n >> 1, 1) * Math.PI * 2;
            aim(d.copy(dir).addScaledVector(ax, Math.cos(a) * r).addScaledVector(ay, Math.sin(a) * r).normalize());
            sh.radius = -half * SOFT;
            if (RP.look.light) RP.look.light.aside = [(0.5 + n * 0.7548777) % 1, (0.5 + n * 0.5698403) % 1];
          }
          SL.turn.value = n;
          // a part of a point of the screen aside
          const sg = n & 1 ? -1 : 1, jx = (seq(n >> 1, 2) - 0.5) * sg, jy = (seq(n >> 1, 3) - 0.5) * sg;
          if (v) cam.setViewOffset(v.fullWidth, v.fullHeight, v.offsetX + (jx * v.width) / w, v.offsetY + (jy * v.height) / h, v.width, v.height); else cam.setViewOffset(fw, h, (jx * fw) / w, jy, fw, h);   // (it sets the camera's shape by these: the window's own, not that of whole points)
          R.autoClear = true; R.setRenderTarget(F); R.render(S, cam);
          R.autoClear = false; const m = n ? q.add : q.first; m.uniforms.t.value = F.texture; draw(m, A);
          n++;
        } finally {
          if (v) cam.setViewOffset(v.fullWidth, v.fullHeight, v.offsetX, v.offsetY, v.width, v.height); else cam.clearViewOffset();
          if (shape) { cam.aspect = shape; cam.updateProjectionMatrix(); }
          sun.position.copy(keep.p); sun.target.position.copy(keep.t); sun.updateMatrixWorld(); sun.target.updateMatrixWorld();
          [box.left, box.right, box.bottom, box.top, box.near, box.far] = b0; box.updateProjectionMatrix();
          sh.radius = rad; if (RP.look.light) RP.look.light.aside = null; SL.turn.value = 0; R.autoClear = auto; R.setRenderTarget(to);
        }
      },
      show(target) {
        const to = R.getRenderTarget(), auto = R.autoClear;
        R.autoClear = false; q.show.uniforms.t.value = A.texture; draw(q.show, target || null); R.autoClear = auto; R.setRenderTarget(to);
      },
      /* the sun's picture made ready for the view as it moves on: else the first frame under the finger waits for it */
      ready() { const to = R.getRenderTarget(); F.scissorTest = true; F.scissor.set(0, 0, 1, 1); R.setRenderTarget(F); R.render(S, cam); F.scissorTest = false; F.scissor.set(0, 0, w, h); R.setRenderTarget(to); },
    };
  }

  /* one picture at once, for the document and the cover of a link: n frames, their mean on the drawing (it has the size w by h) */
  SL.picture = function (cam, w, h, n, ms) {
    if (!SL.can()) return 0;
    SL.stop();
    const t0 = now(), p = open(cam, w, h), px = new Uint16Array(4), R = O.renderer;
    // the only sure way to wait for what was drawn so far: read a point of it
    const wait = () => { try { R.readRenderTargetPixels(A, 0, 0, 1, 1, px); } catch (e) { R.getContext().finish(); } };
    let most = n, t1 = 0;
    for (let i = 0; i < most; i++) {
      p.frame();
      if (ms && i === 0) { wait(); t1 = now(); }
      if (ms && i === 1) { wait(); most = 2 * Math.floor(Math.max(4, Math.min(n, Math.floor(ms / Math.max(1, now() - t1)))) / 2); }
    }
    p.show();
    SL.stats.frames = p.n; SL.stats.ms = Math.round(now() - t0);
    later();
    return p.n;
  };

  /* ---------- the view at rest ---------- */
  let run = null, timer = 0, raf = 0, tired = false;
  const gl = () => O.renderer.getContext();
  SL.running = () => !!run;
  // where the camera stands and how it looks: a view that was moved without a word is no view at rest
  const seenBy = (cam) => cam.id + '|' + cam.matrixWorld.elements.map((v) => Math.round(v * 1e5)).join() + '|' + cam.projectionMatrix.elements.map((v) => Math.round(v * 1e5)).join();
  /* before anything is drawn: the view is about to be another */
  SL.stop = function () { clearTimeout(timer); timer = 0; if (!run) return; root.cancelAnimationFrame(raf); if (run.sync) gl().deleteSync(run.sync); run = null; later(); };
  /* after a frame of the view was drawn: it may be the last one for a while */
  SL.rest = function () { clearTimeout(timer); timer = O && SL.on !== false && O.calm() ? setTimeout(begin, SL.WAIT) : 0; };
  const busy = () => !!(RP.look.pace && RP.look.pace.busy && RP.look.pace.busy());   // a tap or a scroll on a screen: it goes first (pace.js)
  function begin() {
    timer = 0;
    if (tired || !O.calm() || root.document.hidden || !SL.can()) return;
    if (busy()) { timer = setTimeout(begin, 80); return; }
    // the light of the sky first (pace.js): it asks for a frame when it is there
    const b = RP.look.bake; if (b && b.ok && (b.state() === 'open' || b.stale())) { timer = setTimeout(begin, 150); return; }
    const s = O.renderer.getDrawingBufferSize(new T.Vector2());
    if (!(s.x > 8 && s.y > 8)) return;
    run = { p: null, w: s.x, h: s.y, most: SL.N, t0: now(), t: 0, sync: null, by: seenBy(O.view()) };
    step();
  }
  function step() {
    raf = 0;
    if (!run) return;
    const g = gl();
    try {
      // one frame at a time: the next is given to the graphics chip when it is through with the last
      if (run.sync) {
        const f = now() - run.t;
        if (g.getSyncParameter(run.sync, g.SYNC_STATUS) !== g.SIGNALED) {
          // more than a second for one frame (the first may make things ready): frames given on top of it would only pile up. This phone goes without a view at rest
          if (f > (run.p.n < 2 ? 5000 : SL.TIRED)) { console.log('ROOFAPP look: no view at rest, one frame of it takes this phone more than ' + SL.TIRED + ' ms'); SL.stop(); tired = true; return; }
          raf = root.requestAnimationFrame(step); return;
        }
        g.deleteSync(run.sync); run.sync = null;
        if (run.p.n === 2) run.most = 2 * Math.round(clamp(Math.floor(SL.LONG / Math.max(16, f)), SL.LEAST, SL.N) / 2);
      }
      if (!O.calm() || seenBy(O.view()) !== run.by) { SL.stop(); return; }
      if (busy()) { raf = root.requestAnimationFrame(step); return; }
      if (!run.p) run.p = open(O.view(), run.w, run.h);
      if (run.p.n >= run.most) {
        SL.stats.frames = run.p.n; SL.stats.ms = Math.round(now() - run.t0); SL.stats.runs++;
        const p = run.p; run = null; later();
        timer = setTimeout(() => { timer = 0; try { p.ready(); } catch (e) { /* the next frame makes it */ } }, 60);
        return;
      }
      run.t = now();
      run.p.frame();
      // from the frame on where the mean is as smooth as the screen's own frame
      if (run.p.n >= 6 || run.p.n >= run.most) run.p.show();
      run.sync = g.fenceSync(g.SYNC_GPU_COMMANDS_COMPLETE, 0); g.flush();
      raf = root.requestAnimationFrame(step);
    } catch (e) { console.log('ROOFAPP error still ' + (e && e.message)); SL.stop(); okay = false; O.request(); }
  }
  SL.lost = function () { SL.stop(); F = A = null; clearTimeout(idle); };
})(typeof globalThis !== 'undefined' ? globalThis : this);

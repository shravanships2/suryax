/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved.
   Developed by Shravan Chaudhary for ST Green Energy, Agra. Proprietary software:
   not for copying or redistribution without his written permission. */
/* 6.21.0, the look (docs/look/plan.md): smooth on a phone. What is drawn when, and how much of it on which phone, by what
   was measured there and not by the names of phones. Four things:
   1. the sun's shadow picture is drawn again only when something in it is another (nobody has to ask for it);
   2. the light of the sky (bake.js) is counted beside the view, never in front of it: a first count with a build, the rest
      while the view stands still, and what fits into 4 ms of a frame while it turns;
   3. a phone that counts slowly gets fewer directions and a smaller picture of depths; a picture that is kept (the
      document, the video, the cover of a link) always gets all of them;
   4. the drawing taken away by the phone and given back: everything is made again.
   And the screens go first: for a moment after a tap, a key or a scroll anywhere nothing is counted and no view at rest is
   drawn, so that a sheet slides in with all of the phone's power. */
(function (root) {
  const RP = root.RP || (root.RP = {}), T = root.THREE;
  RP.look = RP.look || {};
  const PC = (RP.look.pace = { stats: { sun: 0 } });
  const now = () => performance.now(), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), bake = () => { const b = RP.look.bake; return b && b.ok ? b : null; };
  let R = null, ask = () => {}, covered = () => false, off = false;

  /* renderer, scene, sun; el: what the drawing fills; request: asks for one frame; covered: does another screen hide the view? After light.js has set up the sun */
  PC.init = function (o) {
    R = o.renderer; ask = o.request; covered = o.covered || covered; off = false;
    PC.ownSun = watch(o.scene, o.sun);
    turned();
    o.el.addEventListener('pointerdown', (e) => { down.add(e.pointerId); downAt = now(); }, { capture: true, passive: true });
    for (const n of ['pointerup', 'pointercancel']) root.addEventListener(n, (e) => { down.delete(e.pointerId); }, { capture: true, passive: true });
    for (const [n, ms] of [['pointerdown', 400], ['pointerup', 400], ['keydown', 400], ['scroll', 200]]) root.addEventListener(n, () => { free = Math.max(free, now() + ms); }, { capture: true, passive: true });
    numbers();
  };

  /* ---------- 1. the sun's shadow picture ----------
     Whoever draws the scene (the view, a picture, the video, the customer's page), three.js first calls
     scene.onBeforeRender, with everything in its place. There all that the shadow picture is made from is read off, one
     number after the other, and held against the numbers it was made from the last time: the light and its box, the size of
     the picture, and of every thing that throws a shadow its shape, its place and what of its materials counts. One number
     another, and the picture is drawn again. So no place in the app can forget to ask for it: dragging, a wall stretched, the
     hour, layers, the person, a picture or a film, the drawing lost and given back. False: light.js has a rule of its own */
  function watch(scene, sun) {
    const sh = sun.shadow, own = Object.getOwnPropertyDescriptor(sh, 'map'), cam = sh.camera;
    if (own && own.get) return false;
    let was = new Float64Array(8192), n = 0, len = -1, same = true, map = null;
    const put = (v) => { if (n === was.length) { const b = new Float64Array(n * 2); b.set(was); was = b; } if (was[n] !== v) { was[n] = v; same = false; } n++; };
    const mats = (m) => { put(m.id); put(m.visible ? m.side : -1); put(m.shadowSide == null ? -1 : m.shadowSide); put(m.alphaTest); put(m.alphaTest > 0 && m.map ? m.map.version : 0); };
    const each = (x) => {
      if (x.visible === false) return;
      if (x.castShadow && x.geometry && (x.isMesh || x.isLine || x.isPoints)) {
        const g = x.geometry, p = g.attributes.position, e = x.matrixWorld.elements, d = x.customDepthMaterial;
        put(x.id); put(g.id); put(p ? p.version : -1); put(g.index ? g.index.version : -1); put(g.drawRange.start); put(g.drawRange.count);
        for (let i = 0; i < 15; i++) if ((i & 3) !== 3) put(e[i]);
        if (x.isInstancedMesh) { put(x.count); put(x.instanceMatrix.version); }
        if (d) mats(d);
        if (Array.isArray(x.material)) for (const m of x.material) mats(m); else mats(x.material);
      }
      const c = x.children; for (let i = 0; i < c.length; i++) each(c[i]);
    };
    const before = scene.onBeforeRender, after = scene.onAfterRender;
    scene.onBeforeRender = function (r, ...a) {
      before.call(this, r, ...a);
      n = 0; same = true;
      const p = sun.matrixWorld.elements, q = sun.target.matrixWorld.elements;
      for (let i = 12; i < 15; i++) { put(p[i]); put(q[i]); }
      put(cam.left); put(cam.right); put(cam.top); put(cam.bottom); put(cam.near); put(cam.far); put(cam.zoom); put(sh.mapSize.x); put(sh.mapSize.y);
      each(scene);
      if (n !== len) { len = n; same = false; }
      // the picture itself: another one, none yet, or lost with the drawing
      if (!sh.map || sh.map !== map || !r.properties.get(sh.map).__webglFramebuffer) same = false;
      sh.autoUpdate = false;
      if (!same) { sh.needsUpdate = true; PC.stats.sun++; }
    };
    scene.onAfterRender = function (...a) { map = sh.map; after.apply(this, a); };
    return true;
  }
  /* a surface that looks away from the sun is in its own shade: nothing is looked up for it (it was 16 reads for each of its
     points, and the answer counted for nothing). Harmless where light.js has its own shadow, which does the same */
  function turned() {
    const ch = T.ShaderChunk, a = '( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ]';
    ch.lights_fragment_begin = ch.lights_fragment_begin.replace(a, '( directLight.visible && receiveShadow && dot( geometryNormal, directLight.direction ) > 0.0 ) ? getShadow( directionalShadowMap[ i ]');
  }

  /* ---------- 2. and 3. the light of the sky, beside the view ----------
     cost: what one direction costs on this phone (ms), measured with the graphics chip's own signal that it is ready, on
     counts made while nothing else was drawn */
  const FULL = { dirs: 512, map: 1024, thick: 1 }, FAST = { dirs: 64, map: 512, thick: 0.7 };   // the setting 3D quality: Fast
  const FIRST = 30, REST = 12, MOVE = 4, TOTAL = 450, SLOW = 3.5;   // ms: with a build; at a time while it stands; a frame while it moves; in all; a direction on a slow phone
  /* GOOD directions are enough to be shown; the rest of them only while the view stands still, EXTRA ms at the most: with 128 a wall in the
     shade of a table had clouds on it, as if it were damp */
  const GOOD = 128, EXTRA = 900;
  let level = FULL, cost = 0, timer = 0, idle = 0, wait = null, moved = -1e9, held = 0, half = false, did = 0, sunX = 0, sunMoved = -1e9, shown = false;
  const down = new Set(), eye = new Float64Array(24);
  let downAt = 0, free = 0;
  /* the screens have the phone to themselves until then */
  PC.busy = () => now() < free;
  function numbers() {
    const b = bake(); if (!b) return;
    const slow = cost > SLOW, dirs = root.SURYAX_GATHER === 1 ? Math.min(GOOD, level.dirs) : level.dirs;   // (1: the tests, which draw one frame a picture)
    b.thick = level.thick; b.full = { dirs, map: level.map, thick: level.thick };
    b.dirs = slow ? Math.min(256, dirs) : dirs; b.map = slow ? 512 : level.map;   // (how many of them it counts, its time says: TOTAL and EXTRA)
    b.first = cost ? 4 * clamp(Math.round(FIRST / cost / 4), 3, 12) : 24;
  }
  PC.quality = function (q) { const l = q === 'fast' ? FAST : FULL; if (l !== level) { level = l; cost = 0; } numbers(); };
  PC.cost = () => cost;
  /* for whoever judges the phone by its frames (page/stage.js): was something counted beside one of the last two? */
  PC.counted = () => { if (did > 0) { did--; return true; } return false; };

  // the graphics chip says when it is through with what it was given
  function give(n, learn) { const g = R.getContext(); if (wait && wait.s) g.deleteSync(wait.s); wait = { s: g.fenceSync(g.SYNC_GPU_COMMANDS_COMPLETE, 0), n, t: now(), learn }; g.flush(); }
  function through() {
    if (!wait) return true;
    const g = R.getContext(), t = now() - wait.t;
    if (wait.s && g.getSyncParameter(wait.s, g.SYNC_STATUS) !== g.SIGNALED && t < 5000) return false;   // (nothing is given on top of what it is still at)
    if (wait.learn) { const c = clamp(t / wait.n, 0.05, 60); cost = cost ? cost * 0.6 + c * 0.4 : c; numbers(); }
    if (wait.s) g.deleteSync(wait.s);
    wait = null;
    return true;
  }
  const later = (ms) => { if (!timer) timer = setTimeout(work, ms); };
  /* the note the phone keeps during its first count (bake.js, NOTE) goes when the chip itself says that it is through, however long that takes */
  let proof = null, proofT = 0;
  function prove() {
    clearTimeout(proofT);
    const b = bake(), g = R.getContext();
    if (!b || off || !b.unsure()) { proof = null; return; }
    if (!proof) { proof = g.fenceSync(g.SYNC_GPU_COMMANDS_COMPLETE, 0); g.flush(); }
    else if (g.getSyncParameter(proof, g.SYNC_STATUS) === g.SIGNALED) { g.deleteSync(proof); proof = null; b.sure(); return; }
    proofT = setTimeout(prove, 60);
  }
  const good = (b) => b.done >= GOOD || (b.done >= 48 && b.done * cost > TOTAL);
  function more(b, n, learn) {
    b.count(n, true); did = 2;
    const spent = b.done * cost;
    if (b.state() === 'done' || (spent > TOTAL + EXTRA && b.done >= 48)) { if (b.state() === 'done') b.show(); else b.enough(); ask(); settle(); }
    else if (!shown && good(b)) { half = shown = true; b.show(); ask(); }
    else if (!half && spent > TOTAL / 2 && b.done >= Math.min(GOOD, b.total) / 2) { half = true; b.show(); ask(); }
    give(n, learn);
  }
  /* while the view stands still: one count after the other, each no longer than a finger notices */
  function work() {
    timer = 0;
    const b = bake();
    if (!b || off || b.state() === 'none') return;
    if (root.document.hidden || covered()) { later(400); return; }
    if (!through()) { later(3); return; }
    if (PC.busy()) { later(60); return; }
    // the hour is another: floors in the sun throw back another light. Counted again once the sun stands still, shown when all is there
    if (b.stale()) { if (now() - sunMoved < 300) { later(120); return; } clearTimeout(idle); b.again(); half = shown = true; }
    if (b.state() !== 'open') return;
    // a finger rests on the view (it may be about to lift a block): nothing is counted beside it. Eight seconds without a frame: its end was missed
    if (down.size) { if (now() - Math.max(downAt, moved) < 8000) { later(120); return; } down.clear(); }
    if (now() - moved < 140) { later(50); return; }
    more(b, 4 * clamp(Math.round(REST / (cost || 2) / 4), 1, 8), true);
    later(0);
  }
  /* before every drawing of the view. While it turns by itself (a glide, the customer's page) as much of the count as fits into
     4 ms of a frame, on a slow phone every few frames; while a finger is on it only what a quick phone does in that time */
  PC.frame = function (cam) {
    const p = cam.position, q = cam.quaternion, m = cam.projectionMatrix.elements, v = [p.x, p.y, p.z, q.x, q.y, q.z, q.w];
    let on = down.size > 0;
    for (let i = 0; i < 7; i++) if (eye[i] !== v[i]) { eye[i] = v[i]; on = true; }
    for (let i = 0; i < 16; i++) if (eye[i + 7] !== m[i]) { eye[i + 7] = m[i]; on = true; }
    if (on) moved = now();
    const l = RP.look.light, d = l && l.dir ? l.dir() : null, k = d ? d.x * 3 + d.y * 5 + d.z * 7 : 0;
    if (k !== sunX) { sunX = k; sunMoved = now(); }
    const b = bake();
    if (!b || off || b.state() === 'none') return;
    if (b.state() !== 'open') { if (b.stale()) later(320); return; }
    if (!on) { later(0); return; }
    later(150);
    if (good(b)) return;   // the fine part waits for a view that stands still
    const four = 4 * (cost || 2);
    if (four > MOVE && (down.size || ++held * MOVE < four)) return;
    held = 0;
    if (through()) more(b, 4, false);
  };
  /* a site was built and its first directions counted */
  PC.built = function () { const b = bake(); if (!b || off) return; half = shown = false; did = 3; clearTimeout(idle); prove(); if (b.state() === 'open') { give(b.done, false); later(16); } else settle(); };
  /* all of the light, for a picture that is kept; still: for a video, whose sun goes on from picture to picture; points: how many the picture has. The three
     hours of the design document are 353 points wide and each has another sun, so another count: a quarter of the directions is as good at that size */
  const SMALL = 200000;
  PC.finish = function (still, points) { const b = bake(); if (!b || off) return; b.finish(still, points && points < SMALL ? GOOD : 0); settle(); };
  // some time after the last change the memory of the counting goes back (20 MB)
  function settle() { clearTimeout(idle); idle = setTimeout(() => { const b = bake(); if (b && !off && b.state() !== 'open') b.rest(); }, 15000); }

  /* ---------- 4. the drawing taken away, and given back ---------- */
  PC.lost = function () { off = true; clearTimeout(timer); timer = 0; clearTimeout(idle); wait = null; };
  PC.restored = function () { off = false; const b = bake(); if (b) b.lost(); };
})(typeof globalThis !== 'undefined' ? globalThis : this);

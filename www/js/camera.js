/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved.
   Developed by Shravan Chaudhary for ST Green Energy, Agra. Proprietary software:
   not for copying or redistribution without his written permission. */
/* The camera, like a map or a photo: no fixed middle. One finger slides the view (the spot under
   the finger stays under it); a pinch zooms on the spot between the fingers; a twist turns the
   view round that spot; two fingers moved up or down together tilt it; a double tap comes closer.
   The Turn pad turns and tilts round the middle of the screen with one thumb. The camera never
   moves by itself, and never goes inside a block or under the ground.
   Looking straight down (the Top button, or tilted right up) the view is a flat plan: no
   perspective, so a high thing is drawn where it stands and the plan matches the drawings. The
   first tilt away from straight down brings the 3D view back.
   6.3: a twist turns the view only once the fingers have turned a little (a pinch no longer wobbles
   it); a quick flick of one finger glides on for a moment and any touch stops it; zooming in stops a
   metre from what is under the fingers and zooming out stops a few times the size of the site away;
   a finger above the horizon still slides the view; a tap on the Turn pad turns the view a quarter.
   6.12 (Bharat, 10 Dec, with a video: "if i wanan zoom in and change the axis to look like looking from side view that
   view can't do that although i can change the zoom position"): a tilt swings the camera round the point under the
   fingers down to eye height over what it is above (our roof, a mumty, a neighbour's roof, the ground), and from there
   turns where it is: to a side view, level, and on up, to look up at a tower. Tilting back it turns where it is until it
   looks down again, then swings up. Two fingers moved up or down together are taken as a tilt more readily (the
   fingers side by side, their spread kept roughly); a pinch, a twist or a two finger slide as before. Over the sky or
   the far ground a twist and the Turn pad turn the camera where it is, not round a point on the horizon. */
(function (root) {
  const RP = root.RP, T = root.THREE, SC = RP.scene;
  const CAM = (RP.cam = {});
  if (!T) return;
  const G = RP.geo;
  let cam = null, W = null, anim = null;
  const st = { yaw: 0.55, pitch: 0.62, pos: new T.Vector3(10, 18, 22) };
  const ptr = new Map();
  let g = null; // the gesture going on
  const PMIN = 0.09, PMAX = Math.PI / 2 - 0.0015;
  // 6.12: looking up as far as PLOOK; a tilt swings the camera down to EYE metres over what it is above, and never past
  // LEVEL round a point, then turns it where it is
  const PLOOK = -1.0, EYE = 1.5, LEVEL = 0.03;
  const finite = (s) => Number.isFinite(s.yaw) && Number.isFinite(s.pitch) && Number.isFinite(s.pos.x) && Number.isFinite(s.pos.y) && Number.isFinite(s.pos.z);

  function apply() {
    if (!cam) return;
    // never a camera nowhere (a number gone wrong somewhere): back to the whole site
    if (!finite(st)) { const to = (lastFit.make && lastFit.make()) || fitPose(lastFit.bb, lastFit.o || {}); st.yaw = to.yaw; st.pitch = to.pitch; st.pos.copy(to.pos); }
    cam.position.copy(st.pos);
    cam.rotation.set(-st.pitch, st.yaw, 0, 'YXZ');
    // near plane from how far the camera is from what it looks at: close up stays sharp, far away keeps depth
    const d = st.pos.y;
    cam.near = Math.max(0.03, Math.min(1.2, d * 0.01));
    cam.far = 3000;
    cam.updateProjectionMatrix();
    cam.updateMatrixWorld();
    // straight down: the flat plan, as big at the roof as the 3D view would show it there
    const isFlat = st.pitch >= PMAX - 1e-6;
    SC.setFlat(isFlat, isFlat ? Math.max(0.4, st.pos.y - refY()) * Math.tan((cam.fov * Math.PI) / 360) : 0, W ? W.zmax / 1000 + 3 : 50);
    SC.request();
    if (CAM.onMove) CAM.onMove();
  }
  CAM.state = () => ({ yaw: st.yaw, pitch: st.pitch, pos: st.pos.toArray() });
  CAM.setState = (s) => { if (!s) return; stopAnim(); st.yaw = s.yaw; st.pitch = s.pitch; st.pos.fromArray(s.pos); apply(); };
  // how close and how far the zoom goes, metres: a metre from what is under the fingers; a few times the
  // size of the site, so the site is never lost to a dot
  const MIN_D = 0.9;
  const maxD = () => (W ? Math.max(150, (Math.hypot(W.bb[2] - W.bb[0], W.bb[3] - W.bb[1]) / 1000) * 4) : 400);
  // a twist turns the view after the fingers have turned this much (radians), so a pinch does not
  const TWIST0 = 0.12;
  CAM.setWorld = (w) => { W = w; };

  /* keep out of the blocks and above the ground */
  function keepOut() {
    const p = st.pos;
    if (p.y < 0.25) p.y = 0.25;
    if (!W) return;
    for (let k = 0; k < 3; k++) {
      let moved = false;
      for (const w of W.list) {
        if (w.shape === 'zone' || w.shape === 'hole') continue;
        const x = p.x * 1000, y = -p.z * 1000, z = p.y * 1000;
        const top = w.z1 + (w.par ? w.par.h : 0);
        if (z < w.z0 - 150 || z > top + 250) continue;
        if (!G.bbOverlap(w.bb, [x, y, x, y], 250)) continue;
        const inside = G.inPoly(w.poly, x, y);
        const dEdge = G.distToPoly(w.poly, [x, y]);
        if (!inside && dEdge > 250) continue;
        if (inside && w.par && z > w.z1 && G.inPoly(w.inner, x, y) && G.distToPoly(w.inner, [x, y]) > 250) continue; // on the roof inside the parapet
        // out the shorter way: up over it, or out through the nearest wall
        const up = top + 300 - z;
        if (!inside || dEdge + 300 < up) {
          let best = null;
          for (let i = 0; i < w.poly.length; i++) { const e = G.edge(w.poly, i), d = G.distSeg([x, y], e.a, e.b); if (!best || d < best.d) best = { d, e }; }
          const s = (x - best.e.a[0]) * best.e.n[0] + (y - best.e.a[1]) * best.e.n[1];
          const push = 300 - s;
          if (push > 0) { p.x += (best.e.n[0] * push) / 1000; p.z -= (best.e.n[1] * push) / 1000; moved = true; }
        } else { p.y = (top + 300) / 1000; moved = true; }
      }
      if (!moved) break;
    }
  }

  /* 6.12: metres: the top of the building under a point (our house, a floor on it, the mumty, a neighbour), else the
     ground: what the camera stands above when it tilts to a side view */
  function floorAt(q) {
    if (!W) return 0;
    const x = q.x * 1000, y = -q.z * 1000, z = q.y * 1000;
    let f = 0;
    for (const w of W.list) {
      if (w.shape !== 'prism' || !w.k || !w.k.room || w.z1 > z + 50 || w.z1 <= f) continue;
      if (!G.bbOverlap(w.bb, [x, y, x, y], 0) || !G.inPoly(w.poly, x, y)) continue;
      f = w.z1;
    }
    return f / 1000;
  }
  /* the level of our roof, metres: the flat plan is sized there */
  const refY = () => (W && W.house ? W.house.top : 0) / 1000;
  const fwd = () => new T.Vector3(-Math.sin(st.yaw) * Math.cos(st.pitch), -Math.sin(st.pitch), -Math.cos(st.yaw) * Math.cos(st.pitch));
  const rightV = () => new T.Vector3(Math.cos(st.yaw), 0, -Math.sin(st.yaw));
  /* the 3D point under a screen point (view pixels): what is there, else the ground, else a point
     straight ahead */
  function pivotAt(x, y) {
    apply();
    const h = SC.pick(x, y);
    if (h && h.p) { const v = SC.V(h.p[0], h.p[1], h.p[2]); v.hit = true; v.kind = h.kind; return v; }
    // 6.12: nothing there (the sky): looking about level, a point ahead at the camera's own height (a pinch walks on)
    if (st.pitch < 0.15) return st.pos.clone().add(new T.Vector3(-Math.sin(st.yaw), 0, -Math.cos(st.yaw)).multiplyScalar(30));
    return st.pos.clone().addScaledVector(fwd(), 30);
  }
  /* 6.12: a point to turn round that is not there (the sky) or far out on the ground (the horizon): turn in place */
  const farOf = (P) => !P || !P.hit || (P.kind === 'ground' && Math.hypot(P.x - st.pos.x, P.z - st.pos.z) > 80);
  /* 6.12: a tilt of dp radians (more: looking further down). While P, the point under the fingers, is below the
     camera, the camera swings round it (P stays under the fingers), down to eye height over what it is above and never
     past level; from there it turns where it is, to a side view and on up, as far as PLOOK. Tilting back it turns where
     it is until it looks down again, then swings up round P. */
  function tiltBy(dp, P) {
    const np = Math.max(PLOOK, Math.min(PMAX, st.pitch + dp));
    let rest = np - st.pitch;
    if (Math.abs(rest) < 1e-9) return;
    const below = !!P && P.y < st.pos.y - 0.05;
    const swing = (a) => P.clone().add(new T.Vector3().subVectors(st.pos, P).applyAxisAngle(rightV(), -a));
    const ok = (q) => q.y >= floorAt(q) + EYE - 1e-6;
    if (rest < 0) {
      let a = 0;
      if (below && st.pitch > LEVEL && ok(st.pos)) {
        const aMax = Math.min(0, Math.max(rest, LEVEL - st.pitch));
        if (ok(swing(aMax))) a = aMax;
        else { let lo = 0, hi = aMax; for (let k = 0; k < 24; k++) { const m = (lo + hi) / 2; if (ok(swing(m))) lo = m; else hi = m; } a = lo; }
      }
      if (a) { st.pos.copy(swing(a)); st.pitch += a; rest -= a; }
      st.pitch += rest;
    } else {
      const b = st.pitch < LEVEL ? Math.min(rest, LEVEL - st.pitch) : 0;
      st.pitch += b; rest -= b;
      if (rest > 0) { if (below) st.pos.copy(swing(rest)); st.pitch += rest; }
    }
  }
  function rayHitY(x, y, yPlane) {
    const r = SC.size();
    const v = new T.Vector2((x / r[0]) * 2 - 1, -(y / r[1]) * 2 + 1);
    const rc = new T.Raycaster(), vc = SC.view ? SC.view() : cam;
    vc.updateMatrixWorld();
    rc.setFromCamera(v, vc);
    const t = (yPlane - rc.ray.origin.y) / rc.ray.direction.y;
    if (!isFinite(t) || t <= 0 || t > 2500) return null;
    return rc.ray.origin.clone().addScaledVector(rc.ray.direction, t);
  }

  /* ---------- gestures: the editor hands camera fingers over here ---------- */
  CAM.down = function (id, x, y) {
    fitNow = false;
    stopAnim();
    ptr.set(id, { x, y });
    begin();
  };
  /* t: the time of the touch (the event's own, ms), so a busy page still measures a flick right */
  CAM.move = function (id, x, y, t) {
    const p = ptr.get(id);
    if (!p) return;
    p.x = x; p.y = y;
    if (g && g.n === 1 && !g.orbit) { const tt = t > 0 ? t : performance.now(); g.trail.push([tt, x, y]); while (g.trail.length > 2 && tt - g.trail[0][0] > 100) g.trail.shift(); }
    step();
  };
  CAM.up = function (id, t) {
    if (!ptr.has(id)) return;
    const one = g && g.n === 1 && !g.orbit && ptr.size === 1 ? g : null;
    ptr.delete(id);
    begin();
    // a quick flick of one finger: the view glides on the way it went, slowing, for a moment
    if (one && !ptr.size) flingSlide(one, t > 0 ? t : performance.now());
  };
  CAM.cancel = () => { ptr.clear(); g = null; };
  /* a finger put on the view stops a glide (after a flick, Fit, a turn) where it is, as on a map */
  CAM.stop = () => stopAnim();
  CAM.busy = () => ptr.size > 0;
  // 6.18.2: the view is moving by itself (a glide after a flick, a move to a new place): nothing else is drawn meanwhile
  CAM.gliding = () => !!anim;

  function cen() { let x = 0, y = 0; for (const p of ptr.values()) { x += p.x; y += p.y; } return [x / ptr.size, y / ptr.size]; }
  function begin() {
    if (!ptr.size) { g = null; return; }
    const [a, b] = [...ptr.values()];
    if (ptr.size === 1) {
      const P = pivotAt(a.x, a.y);
      g = { n: 1, grab: P, last: [a.x, a.y], trail: [] };
    } else {
      const c = cen(), P = pivotAt(c[0], c[1]), an = Math.atan2(b.y - a.y, b.x - a.x);
      g = { n: 2, pivot: P, far: farOf(P), c, c0: c.slice(), d: Math.hypot(b.x - a.x, b.y - a.y), d0: Math.hypot(b.x - a.x, b.y - a.y), a: an, a0: an, moved: 0, mode: null, s0: [a.y, b.y], twist: 0, turning: false };
    }
  }
  function step() {
    if (!g) return;
    if (g.n === 1) {
      const p = [...ptr.values()][0];
      if (g.orbit) { orbitBy(p.x - g.last[0], p.y - g.last[1], g.grab); g.last = [p.x, p.y]; return; }
      slideTo(g, p.x, p.y);
      return;
    }
    const [a, b] = [...ptr.values()];
    const c = cen(), d = Math.hypot(b.x - a.x, b.y - a.y), an = Math.atan2(b.y - a.y, b.x - a.x);
    const dy = c[1] - g.c[1];
    g.moved += Math.abs(c[0] - g.c[0]) + Math.abs(dy) + Math.abs(d - g.d);
    if (!g.mode) {
      // 6.12: decided from how far each finger has gone since they came down, not from the first few pixels: both up or
      // down together, the fingers side by side, their spread and their angle kept roughly, is a tilt; a spread, a turn,
      // a slide across or the fingers going apart up and down is a pinch, a twist or a slide. Nothing moves until then.
      const ay = a.y - g.s0[0], by = b.y - g.s0[1], ty = c[1] - g.c0[1], tx = c[0] - g.c0[0], dd = d - g.d0;
      let tw = an - g.a0;
      if (tw > Math.PI) tw -= 2 * Math.PI;
      if (tw < -Math.PI) tw += 2 * Math.PI;
      const side = Math.abs(Math.cos(g.a0)) > 0.64, together = Math.sign(ay) === Math.sign(by) && Math.min(Math.abs(ay), Math.abs(by)) > 10;
      if (side && together && Math.abs(ty) > 1.3 * Math.abs(tx) && Math.abs(dd) < Math.abs(ty) * 0.5 + 12 && Math.abs(tw) < TWIST0) g.mode = 'tilt';
      else if (Math.abs(dd) > 22 || Math.abs(tx) > 26 || Math.abs(tw) > TWIST0 || Math.abs(ty) > 40 || (Math.sign(ay) !== Math.sign(by) && Math.min(Math.abs(ay), Math.abs(by)) > 10)) { g.mode = 'move'; g.twist = tw; }
    }
    if (g.mode === 'tilt') {
      tiltBy(dy * 0.006, g.pivot);
    } else if (g.mode === 'move') {
      // zoom on the pivot
      const k = g.d / Math.max(10, d);
      const off = new T.Vector3().subVectors(st.pos, g.pivot);
      let dist = off.length() * k;
      dist = Math.max(Math.min(MIN_D, off.length()), Math.min(maxD(), dist));
      off.setLength(dist);
      // twist: the view turns with the fingers round the pivot, once they have turned a little
      let da = an - g.a;
      if (da > Math.PI) da -= 2 * Math.PI;
      if (da < -Math.PI) da += 2 * Math.PI;
      if (!g.turning) {
        g.twist += da;
        if (Math.abs(g.twist) > TWIST0) { g.turning = true; da = g.twist - Math.sign(g.twist) * TWIST0; } else da = 0;
      }
      // 6.12: round the point under the fingers; over the sky or the far ground, where the camera is
      if (!g.far) off.applyAxisAngle(new T.Vector3(0, 1, 0), da);
      st.yaw += da;
      st.pos.copy(g.pivot).add(off);
      apply();
      // slide: the pivot back under the middle of the fingers
      const hit = rayHitY(c[0], c[1], g.pivot.y);
      if (hit) { const m = new T.Vector3().subVectors(g.pivot, hit); m.y = 0; if (m.length() < 60) st.pos.add(m); }
    }
    g.c = c; g.d = d; g.a = an;
    keepOut(); apply();
  }
  /* one finger: the point it took hold of stays under it. Above the horizon (nothing under the finger at
     that height) the view slides by the screen distance, and takes hold again once the finger is back. */
  function slideTo(gs, x, y) {
    const hit = gs.regrab ? null : rayHitY(x, y, gs.grab.y);
    if (!hit) {
      const dx = x - gs.last[0], dy = y - gs.last[1], s = SC.size();
      const mPx = (2 * Math.max(2, st.pos.distanceTo(gs.grab)) * Math.tan(((cam ? cam.fov : 45) * Math.PI) / 360)) / Math.max(1, s[1]);
      st.pos.addScaledVector(rightV(), -dx * mPx).addScaledVector(new T.Vector3(-Math.sin(st.yaw), 0, -Math.cos(st.yaw)), dy * mPx);
      gs.last = [x, y];
      keepOut(); apply();
      const back = rayHitY(x, y, gs.grab.y);
      if (back) { gs.regrab = false; gs.grab = pivotAt(x, y); } else gs.regrab = true;
      return;
    }
    gs.last = [x, y];
    const d = new T.Vector3().subVectors(gs.grab, hit);
    d.y = 0;
    // a point near the horizon moves the view a long way for a small move of the finger: not more than
    // a third of the way to it at a time
    const lim = Math.max(3, st.pos.distanceTo(gs.grab) * 0.35);
    if (d.length() > lim) d.setLength(lim);
    st.pos.add(d);
    keepOut(); apply();
  }
  /* the glide after a flick: the finger's speed over its last tenth of a second, slowing by half in about
     a seventh of a second; slower than about a third of a pixel a millisecond, no glide */
  function flingSlide(gs, upAt) {
    const tr = gs.trail, now = performance.now();
    if (!tr || tr.length < 2 || upAt - tr[tr.length - 1][0] > 60) return;
    const a = tr[0], b = tr[tr.length - 1], dt = Math.max(16, b[0] - a[0]);
    let vx = (b[1] - a[1]) / dt, vy = (b[2] - a[2]) / dt;
    if (Math.hypot(vx, vy) < 0.35) return;
    const k = Math.min(1, 2.4 / Math.hypot(vx, vy));
    vx *= k; vy *= k;
    let x = b[1], y = b[2], last = now;
    const tick = (t) => {
      const dt2 = Math.min(40, t - last);
      last = t;
      const f = Math.exp(-dt2 / 200);
      vx *= f; vy *= f;
      if (Math.hypot(vx, vy) < 0.03 || t - now > 1100) { anim = null; return; }
      x += vx * dt2; y += vy * dt2;
      slideTo(gs, x, y);
      anim.raf = requestAnimationFrame(tick);
    };
    stopAnim();
    anim = { raf: requestAnimationFrame(tick) };
  }
  function orbitBy(dx, dy, pivot) {
    const da = -dx * 0.008;
    // 6.12: round the point; over the sky or the far ground, where the camera is; the tilt as two fingers tilt
    if (!farOf(pivot)) { const off = new T.Vector3().subVectors(st.pos, pivot).applyAxisAngle(new T.Vector3(0, 1, 0), da); st.pos.copy(pivot).add(off); }
    st.yaw += da;
    tiltBy(dy * 0.006, pivot);
    keepOut(); apply();
  }

  /* the Turn pad: a thumb held on it turns the view round the middle of the screen */
  CAM.bindPad = function (pad) {
    let id = null, last = null, pivot = null, start = null, trail = [], told = false;
    pad.addEventListener('pointerdown', (e) => {
      e.preventDefault(); e.stopPropagation();
      fitNow = false;
      stopAnim();
      id = e.pointerId; last = [e.clientX, e.clientY]; start = [e.clientX, e.clientY, e.timeStamp]; trail = [[e.timeStamp, e.clientX]];
      const s = SC.size();
      pivot = pivotAt(s[0] / 2, s[1] / 2);
      try { pad.setPointerCapture(id); } catch (x) { /* old WebView */ }
      pad.classList.add('on');
    });
    pad.addEventListener('pointermove', (e) => {
      if (e.pointerId !== id) return;
      e.preventDefault();
      orbitBy(e.clientX - last[0], e.clientY - last[1], pivot);
      last = [e.clientX, e.clientY];
      const t = e.timeStamp;
      trail.push([t, e.clientX]);
      while (trail.length > 2 && t - trail[0][0] > 100) trail.shift();
    });
    const end = (e) => {
      if (e.pointerId !== id) return;
      id = null; pad.classList.remove('on');
      if (e.type === 'pointercancel' || !start) return;
      const moved = Math.hypot(e.clientX - start[0], e.clientY - start[1]), upAt = e.timeStamp, now = performance.now();
      if (moved < 8 && upAt - start[2] < 450) {
        // a tap: a quarter turn round the middle of the screen (6.12: where the camera is, over the sky)
        turnAnim(farOf(pivot) ? st.pos.clone() : pivot, Math.PI / 2, 460);
        if (!told) { told = true; if (RP.ui && RP.ui.toast) RP.ui.toast('Tap to rotate the view by 90°. Drag on the button to rotate and tilt freely.', 3800); }
        return;
      }
      // a flick sideways: the turn goes on for a moment
      const a = trail[0], b = trail[trail.length - 1];
      if (trail.length > 1 && upAt - b[0] < 60) {
        let v = (b[1] - a[1]) / Math.max(16, b[0] - a[0]);
        if (Math.abs(v) > 0.3) {
          v = Math.max(-2.4, Math.min(2.4, v));
          let lt = now;
          const tick = (t) => {
            const dt = Math.min(40, t - lt);
            lt = t;
            v *= Math.exp(-dt / 220);
            if (Math.abs(v) < 0.03 || t - now > 1200) { anim = null; return; }
            orbitBy(v * dt, 0, pivot);
            anim.raf = requestAnimationFrame(tick);
          };
          stopAnim();
          anim = { raf: requestAnimationFrame(tick) };
        }
      }
    };
    pad.addEventListener('pointerup', end);
    pad.addEventListener('pointercancel', end);
  };
  /* a turn of da (radians) round the upright through P, gliding along the circle */
  function turnAnim(P, da, ms) {
    stopAnim();
    if (!P || !finite(st)) return;
    const off0 = new T.Vector3().subVectors(st.pos, P), yaw0 = st.yaw, t0 = performance.now(), dur = ms || 420;
    const tick = () => {
      const t = Math.min(1, (performance.now() - t0) / dur), e = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
      st.yaw = yaw0 + da * e;
      st.pos.copy(P).add(off0.clone().applyAxisAngle(new T.Vector3(0, 1, 0), da * e));
      keepOut(); apply();
      if (t < 1) anim.raf = requestAnimationFrame(tick); else anim = null;
    };
    anim = { raf: requestAnimationFrame(tick) };
  }

  /* mouse on a computer: the wheel zooms where the pointer is, the right button turns */
  CAM.wheel = function (x, y, dy) {
    fitNow = false;
    stopAnim();
    const P = pivotAt(x, y);
    const off = new T.Vector3().subVectors(st.pos, P);
    off.setLength(Math.max(Math.min(MIN_D, off.length()), Math.min(maxD(), off.length() * Math.exp(dy * 0.0015))));
    st.pos.copy(P).add(off);
    keepOut(); apply();
  };
  CAM.mouseOrbit = function (x, y, dx, dy, start) {
    fitNow = false;
    if (start) g = { n: 1, orbit: true, grab: pivotAt(x, y), last: [x, y] };
    else if (g && g.orbit) orbitBy(dx, dy, g.grab);
  };

  /* ---------- moves the person asks for ---------- */
  function stopAnim() { if (anim) { cancelAnimationFrame(anim.raf); anim = null; } }
  function animate(to, ms) {
    stopAnim();
    // from a broken place there is nothing to glide from: go straight there
    if (!finite(st)) { st.yaw = to.yaw; st.pitch = to.pitch; st.pos.copy(to.pos); keepOut(); apply(); return; }
    const from = { yaw: st.yaw, pitch: st.pitch, pos: st.pos.clone() };
    let dy = to.yaw - from.yaw;
    while (dy > Math.PI) dy -= 2 * Math.PI;
    while (dy < -Math.PI) dy += 2 * Math.PI;
    const t0 = performance.now(), dur = ms || 380;
    const tick = () => {
      const t = Math.min(1, (performance.now() - t0) / dur), e = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
      st.yaw = from.yaw + dy * e;
      st.pitch = from.pitch + (to.pitch - from.pitch) * e;
      st.pos.lerpVectors(from.pos, to.pos, e);
      apply();
      if (t < 1) anim.raf = requestAnimationFrame(tick); else { anim = null; keepOut(); apply(); }
    };
    // to: where it is going (6.17.4: a window that changes while the view glides keeps that direction)
    anim = { raf: requestAnimationFrame(tick), to };
  }
  /* the whole site (or a box, mm) at an easy three-quarter view */
  let lastFit = { bb: null, o: {} };
  // 6.17.4: the view stands where a fit put it (3D, Plan, a plan opened): no finger has moved it since
  let fitNow = false;
  function fitPose(bb, o) {
    const b = bb || (W ? W.bb : [0, 0, 10000, 10000]);
    // o.z: a close look at one thing at that height (Draw), not at the whole site with its tall neighbours
    const near = o.z != null, zTop = near ? o.z : W ? Math.min(W.zmax, 30000) : 6000;
    const c = SC.V((b[0] + b[2]) / 2, (b[1] + b[3]) / 2, near ? o.z : zTop * 0.4);
    const R = Math.max(near ? 1.2 : 4, Math.hypot(b[2] - b[0], b[3] - b[1], near ? 0 : zTop) / 2000);
    // a view with no size yet (the phone has not laid out the screen): a square view for now, and the
    // fit done again as soon as the view has its size
    const s = SC.size(), sized = s[0] > 1 && s[1] > 1, aspect = sized ? s[0] / s[1] : 1;
    CAM.blind = !sized;
    const vf = ((cam ? cam.fov : 45) * Math.PI) / 180, hf = 2 * Math.atan(Math.tan(vf / 2) * aspect);
    if (o.top) {
      // the flat plan: the box fills the screen at the level of our roof, the front of the house at the foot
      const half = (Math.max((b[3] - b[1]) / 2, (b[2] - b[0]) / 2 / aspect) / 1000) * 1.06;
      return { yaw: 0, pitch: PMAX, pos: SC.V((b[0] + b[2]) / 2, (b[1] + b[3]) / 2, (refY() + half / Math.tan(vf / 2)) * 1000) };
    }
    const dist = (R / Math.sin(Math.min(vf, hf) / 2)) * 0.8;
    const yaw = o.top ? 0 : o.yaw != null ? o.yaw : 0.55, pitch = o.top ? PMAX : o.pitch != null ? o.pitch : 0.62;
    const f = new T.Vector3(-Math.sin(yaw) * Math.cos(pitch), -Math.sin(pitch), -Math.cos(yaw) * Math.cos(pitch));
    return { yaw, pitch, pos: c.clone().addScaledVector(f, -dist) };
  }
  CAM.fit = function (bb, opts) {
    const o = opts || {};
    lastFit = { bb, o };
    fitNow = true;
    const to = fitPose(bb, o);
    if (o.now) { st.yaw = to.yaw; st.pitch = to.pitch; st.pos.copy(to.pos); keepOut(); apply(); }
    else animate(to);
  };
  /* The camera that shows a box (mm: [x0, y0, z0, x1, y1, z1]) as big as the screen allows, looking
     the way yaw and pitch say. Every corner of the box (or every one of o.points) is inside the view
     with margin (a share of the half width) to spare, and it sits in the middle of the room left. */
  CAM.frame = function (box, o) {
    o = o || {};
    const yaw = o.yaw != null ? o.yaw : 0.55, pitch = Math.max(PMIN, Math.min(PMAX, o.pitch != null ? o.pitch : 0.62));
    const s = SC.size(), aspect = o.aspect || (s[0] > 1 && s[1] > 1 ? s[0] / s[1] : 1);
    const vf = ((cam ? cam.fov : 45) * Math.PI) / 180, k = 1 - (o.margin != null ? o.margin : 0.08);
    const ty = Math.tan(vf / 2) * k, tx = Math.tan(vf / 2) * aspect * k;
    const f = new T.Vector3(-Math.sin(yaw) * Math.cos(pitch), -Math.sin(pitch), -Math.cos(yaw) * Math.cos(pitch));
    const r = new T.Vector3(Math.cos(yaw), 0, -Math.sin(yaw)), u = new T.Vector3().crossVectors(r, f);
    // o.points: the points (mm, [x, y, z]) to show, in place of the corners of the box
    const corners = o.points || [];
    if (!o.points) for (const x of [box[0], box[3]]) for (const y of [box[1], box[4]]) for (const z of [box[2], box[5]]) corners.push([x, y, z]);
    const lo = [0, 1, 2].map((k) => Math.min(...corners.map((q) => q[k]))), hi = [0, 1, 2].map((k) => Math.max(...corners.map((q) => q[k])));
    const c = SC.V((lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2);
    const pts = corners.map((p) => { const q = SC.V(p[0], p[1], p[2]).sub(c); return [q.dot(r), q.dot(u), q.dot(f)]; });
    // the distance back from the middle that lets every pair of corners fit across and up
    let D = 0.5;
    for (const a of pts) for (const b of pts) {
      D = Math.max(D, (a[0] - b[0] - tx * (a[2] + b[2])) / (2 * tx), (a[1] - b[1] - ty * (a[2] + b[2])) / (2 * ty));
    }
    // then the camera slides across and up to the middle of what it may
    const mid = (j, t) => { let lo = -Infinity, hi = Infinity; for (const q of pts) { lo = Math.max(lo, q[j] - t * (q[2] + D)); hi = Math.min(hi, q[j] + t * (q[2] + D)); } return (lo + hi) / 2; };
    const a = mid(0, tx), b = mid(1, ty);
    return { yaw, pitch, pos: c.clone().addScaledVector(f, -D).addScaledVector(r, a).addScaledVector(u, b), dist: D };
  };
  /* go to a pose (from CAM.frame), gliding unless o.now. make: the function that gives the pose,
     kept to give it again when the view gets its size */
  CAM.go = function (to, o) {
    o = o || {};
    if (!to) return;
    if (o.make) lastFit = { make: o.make };
    fitNow = !!o.make;
    const s = SC.size();
    CAM.blind = !(s[0] > 1 && s[1] > 1);
    if (o.now) { stopAnim(); st.yaw = to.yaw; st.pitch = to.pitch; st.pos.copy(to.pos); if (o.keepOut !== false) keepOut(); apply(); }
    else animate(to, o.ms || 520);
  };
  /* the view got its size after a fit was made without one: that fit again, now right */
  SC.onSize = () => {
    if (!CAM.blind) return;
    const to = lastFit.make ? lastFit.make() : fitPose(lastFit.bb, lastFit.o);
    const s = SC.size();
    CAM.blind = !(s[0] > 1 && s[1] > 1);
    if (CAM.blind || !to) return;
    stopAnim();
    st.yaw = to.yaw; st.pitch = to.pitch; st.pos.copy(to.pos); keepOut(); apply();
  };
  CAM.top = function (bb) { CAM.fit(bb, { top: true }); };
  /* 6.17.4 (the eighth paper, 5 C): the window of the view changed its height: the tray was lowered or raised. a0: the
     window's width by its height before; h0: its height before, px. The view never turns. In the instant the window
     changes, the camera stands where the picture stays as it was: what it looks at keeps its size and its place from
     the top of the window, and the new part of the window shows more of the site. From there it eases: a view that
     stands where a fit put it (3D, Plan, a plan opened) to that fit in the new window, in the direction it has; a view
     the person set to the middle of the new window, the same width of the site across. Never while a finger is on
     the view. */
  CAM.atFit = () => fitNow;
  CAM.window = function (a0, h0) {
    const s = SC.size();
    if (!(s[0] > 1 && s[1] > 1) || !(a0 > 0) || ptr.size || !finite(st)) return;
    const a1 = s[0] / s[1];
    if (Math.abs(a1 - a0) < 0.01) return;
    const was = fitNow;
    // the direction the view has, or is gliding to
    const keep = anim && anim.to ? { yaw: anim.to.yaw, pitch: anim.to.pitch } : { yaw: st.yaw, pitch: st.pitch };
    stopAnim();
    const P = pivotAt(s[0] / 2, s[1] / 2), off = new T.Vector3().subVectors(st.pos, P), d = off.length();
    let same = null;
    if (d > 0.01) {
      const d1 = Math.max(MIN_D, Math.min(maxD(), d * (a0 / a1)));
      same = P.clone().add(off.multiplyScalar(d1 / d));
      if (h0 > 1) {
        const vf = ((cam ? cam.fov : 45) * Math.PI) / 180, up = new T.Vector3().crossVectors(rightV(), fwd());
        st.pos.copy(same).addScaledVector(up, -((s[1] - h0) / 2) * ((2 * d1 * Math.tan(vf / 2)) / s[1]));
        apply();
      }
    }
    let to = null;
    if (was) to = lastFit.make ? lastFit.make(keep) : fitPose(lastFit.bb, lastFit.o && lastFit.o.top ? lastFit.o : Object.assign({}, lastFit.o, keep));
    else if (same) to = { yaw: st.yaw, pitch: st.pitch, pos: same };
    if (to) animate(to, 420);
    fitNow = was;
  };
  /* a double tap: halfway closer to that spot, the view kept */
  CAM.closer = function (x, y) {
    fitNow = false;
    const P = pivotAt(x, y);
    const off = new T.Vector3().subVectors(st.pos, P);
    const pos = P.clone().add(off.multiplyScalar(0.45));
    if (pos.distanceTo(P) < 0.6) return;
    animate({ yaw: st.yaw, pitch: st.pitch, pos }, 320);
  };
  /* which way is north on the screen: degrees to turn an arrow drawn pointing up */
  CAM.northAngle = function (faces) {
    // the screen's up is the plan direction 90 + yaw degrees; north is the plan direction faces + 270
    return (st.yaw * 180) / Math.PI - faces - 180;
  };

  CAM.PMAX = PMAX;
  CAM.PLOOK = PLOOK;
  CAM.EYE = EYE;
  CAM.floorAt = (x, y, z) => floorAt(SC.V(x, y, z == null ? 1e9 : z));
  CAM.init = function () { cam = SC.camera; apply(); };
})(typeof globalThis !== 'undefined' ? globalThis : this);

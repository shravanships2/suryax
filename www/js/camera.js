/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved.
   Developed by Shravan Chaudhary for ST Green Energy, Agra. Proprietary software:
   not for copying or redistribution without his written permission. */
/* The camera, like a map or a photo: no fixed middle. The camera never moves by itself, and never goes inside a block
   or under the ground.

   6.19.0, one rule for every tilt (Bharat, 24 Dec, 22:08: "when it's titled like the angle is low ... when i use my one
   finger to move camera it zooms in and out instead of behaving like before from the default angle ... find proper
   solution for like tilting angle too and moving and all like gestures"):
     one finger             moves the view: the spot under it stays under it. From the standard tilt that is a slide
                            along the ground, as on a map; the lower the view, the more the slide stands up, until near
                            level it runs square to the view: the picture moves with the finger and nothing in it grows
                            or shrinks (`slidePlane`). A quick flick glides on, any touch stops it.
     two fingers together   look round the house, or the part of it zoomed in on: up and down tilts, left and right
                            turns (`focus`, `look`); the house keeps its place in the picture. The tilt goes down to a
                            side view, level; zoomed in, a longer drag, or a second one, looks up from there.
     a pinch, a twist       zoom on the spot between the fingers, and turn the view round it
     a double tap           comes closer to that spot
     the Turn pad           looks round with one thumb; a tap turns the view a quarter
   What a finger holds is never taken much farther off than our house is (`hold`): from a low view the ground behind the
   house is hundreds of metres away, and a slide or a pinch that held it threw the house off the screen.
   Before (5.0 to 6.18.2) one finger slid along the ground at every tilt: measured at 15 degrees, 110 px of a finger made
   the house 1.8 times as big or a sixth of its size.

   Looking straight down (the Plan button, or tilted right up) the view is a flat plan: no perspective, so a high thing
   is drawn where it stands and the plan matches the drawings. The first tilt away from straight down brings the 3D
   view back.
   6.3: a twist turns the view only once the fingers have turned a little; zooming in stops a metre from what is under the
   fingers and zooming out stops a few times the size of the site away.
   6.12 (Bharat, 10 Dec, with a video: "if i wanan zoom in and change the axis to look like looking from side view that
   view can't do that although i can change the zoom position"): the tilt goes down to a side view, level, and on up, to
   look up at a tower. */
(function (root) {
  const RP = root.RP, T = root.THREE, SC = RP.scene, FR = RP.look.frame;
  const CAM = (RP.cam = {});
  if (!T) return;
  const G = RP.geo;
  let cam = null, W = null, anim = null;
  const st = { yaw: 0.55, pitch: 0.62, pos: new T.Vector3(10, 18, 22) };
  // 6.21.0: the upright angle for a window of this shape (look/frame.js), and how much farther off the camera stands with it
  // than with the 45 degrees of before: what is in metres from the camera goes by it, so the gestures feel as they did
  const lensOf = (aspect) => FR.lens(aspect), far = () => (cam ? FR.far(cam.fov) : 1);
  const ptr = new Map();
  let g = null; // the gesture going on
  const PMIN = 0.09, PMAX = Math.PI / 2 - 0.0015;
  // 6.12: looking up as far as PLOOK; a tilt keeps the camera EYE metres over what it is above, and goes no lower than
  // LEVEL round a point; past it the camera turns where it is
  const PLOOK = -1.0, EYE = 1.5, LEVEL = 0.03;
  // 6.19.0: REF the tilt of the standard view (views.js), from which a slide runs along the ground; LOW the tilt from
  // which it runs square to the view; HOLD how much more of a tilt (radians, about 60 px of the fingers) is asked for at
  // level before the view looks up; DEAD how far (px) two fingers go across a tilt before it also turns, or along a turn
  // before it also tilts
  const REF = 0.8, LOW = 0.2, HOLD = 0.36, DEAD = 34;
  const TURN = 0.008, TILT = 0.006;   // radians a pixel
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
  const minD = () => 0.9 * far();
  const maxD = () => (W ? Math.max(150, (Math.hypot(W.bb[2] - W.bb[0], W.bb[3] - W.bb[1]) / 1000) * 4) : 400) * far();
  // a twist turns the view after the fingers have turned this much (radians), so a pinch does not
  const TWIST0 = 0.12;
  CAM.setWorld = (w) => { W = w; };

  /* keep out of the blocks and above the ground. true: the camera was moved */
  function keepOut() {
    const p = st.pos;
    let any = false;
    if (p.y < 0.25) { p.y = 0.25; any = true; }
    if (!W) return any;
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
        // out the shorter way: up over it, or out through the nearest wall (6.19.0: from just under the floor of a roof,
        // inside its parapet, up onto that floor, not over the parapet)
        const onFloor = inside && w.par && w.z1 - z < 600 && z <= w.z1 && G.inPoly(w.inner, x, y) && G.distToPoly(w.inner, [x, y]) > 250;
        if (onFloor) { p.y = (w.z1 + 300) / 1000; moved = true; continue; }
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
      any = true;
    }
    return any;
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
  const smooth = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));
  const isFlat = () => !!(SC.isFlat && SC.isFlat());
  /* the way ahead on the level */
  const ahead = () => new T.Vector3(-Math.sin(st.yaw), 0, -Math.cos(st.yaw));
  /* metres along the view to a point */
  const depthOf = (P) => new T.Vector3().subVectors(P, st.pos).dot(fwd());
  const caster = new T.Raycaster();
  /* the line of sight at a screen point (view pixels) */
  function rayAt(x, y) {
    const r = SC.size(), vc = SC.view ? SC.view() : cam;
    vc.updateMatrixWorld();
    caster.setFromCamera(new T.Vector2((x / r[0]) * 2 - 1, -(y / r[1]) * 2 + 1), vc);
    return caster.ray;
  }
  /* where the line of sight at (x, y) meets the plane through P square to n; from: the place the camera is taken to stand
     at (a gesture's own), else where it stands */
  function meet(x, y, P, n, from) {
    const r = rayAt(x, y), o = from || r.origin, dn = r.direction.dot(n);
    if (Math.abs(dn) < 1e-4) return null;
    const t = (P.dot(n) - o.dot(n)) / dn;
    return t > 0 && t < 2500 ? o.clone().addScaledVector(r.direction, t) : null;
  }

  /* 6.19.0: the plane a slide runs on, by its normal. At the standard tilt and steeper it is the level one, as on a map.
     Below that it leans back towards the camera, so that the view never meets it at a flatter angle than at the
     standard tilt, and from LOW on it is square to the view. (Along the level plane a finger near the horizon stood for
     tens of metres, straight ahead: that is the zoom he met.) */
  function leanOf(ref, low) {
    const p = st.pitch;
    return p >= ref ? 0 : ref + (Math.PI / 2 - ref) * smooth((ref - p) / (ref - low)) - p;
  }
  const leaning = (b) => new T.Vector3(Math.sin(st.yaw) * Math.sin(b), Math.cos(b), Math.cos(st.yaw) * Math.sin(b));
  const slidePlane = () => leaning(leanOf(REF, LOW));

  /* how far off our house is, metres along the view, where some of it is in the picture; else null */
  function houseDepth() {
    const H = W && W.house;
    if (!H || !cam) return null;
    const at = (q, z) => {
      const P = SC.V(q[0], q[1], z), d = depthOf(P);
      if (d < 0.3) return null;
      P.project(cam);
      return Math.abs(P.x) <= 1 && Math.abs(P.y) <= 1 ? d : null;
    };
    const c = at(H.c, H.top);
    if (c != null) return c;
    const ds = [].concat(...H.poly.map((q) => [at(q, H.top), at(q, H.z0 || 0)])).filter((d) => d != null);
    return ds.length ? ds.reduce((a, d) => a + d, 0) / ds.length : null;
  }
  const farGround = (h, v) => h.kind === 'ground' && Math.hypot(v.x - st.pos.x, v.z - st.pos.z) > 80 * far();
  const picked = (x, y) => { const h = SC.pick(x, y); if (!h || !h.p) return null; const v = SC.V(h.p[0], h.p[1], h.p[2]); v.kind = h.kind; v.far = farGround(h, v); return v; };
  /* how far off what the view is of stands: our house, or a thing nearer than it in the middle of the screen; null when
     neither is there (the sky, the far ground) */
  function subject() {
    const s = SC.size(), m = picked(s[0] / 2, s[1] / 2), hd = houseDepth(), md = m && !m.far ? depthOf(m) : null;
    return hd == null ? md : md == null ? hd : Math.min(hd, md);
  }
  /* 6.19.0: the point a finger takes hold of: what is under it; the sky, the far ground and a thing far behind our house
     are held at about the distance of the house, on the same line of sight, so the house never runs ahead of the finger.
     none: nothing near at all */
  function hold(x, y) {
    apply();
    const v = picked(x, y);
    if (isFlat()) return v || meet(x, y, new T.Vector3(0, refY(), 0), new T.Vector3(0, 1, 0)) || st.pos.clone().setY(0);
    const s = subject(), k = 2 - 0.9 * smooth((REF - st.pitch) / (REF - LOW)), lim = s == null ? 80 * far() : s * k;
    if (v && depthOf(v) <= lim) return v;
    const P = under(x, y, s == null ? (v ? 60 : 30) * far() : v ? lim : s);
    P.none = s == null;
    return P;
  }
  /* the point on the line of sight at (x, y), d metres along the view */
  function under(x, y, d) { const r = rayAt(x, y).direction; return st.pos.clone().addScaledVector(r, d / Math.max(0.2, r.dot(fwd()))); }
  /* 6.19.0: the point a turn or a tilt goes round. A view of the whole house: the house, the middle of its roof, wherever
     it stands in the picture: it keeps its place there, however far the view is turned. A view of a part of it (zoomed
     in on a table): what stands in the middle of the view. Where the middle looks past the house (low, the view runs over
     the roof to what is behind it, or into the sky): straight ahead, as far as the house is, at the level of its roof.
     null: nothing near: the camera turns where it stands */
  function focus() {
    apply();
    const s = SC.size(), H = W && W.house, v = picked(s[0] / 2, s[1] / 2), hd = isFlat() ? null : houseDepth();
    if (hd != null) {
      const C = SC.V(H.c[0], H.c[1], H.top), d = depthOf(C), q = C.clone().project(cam);
      const wide = 2 * d * Math.tan((cam.fov * Math.PI) / 360) * cam.aspect, size = Math.hypot(H.bb[2] - H.bb[0], H.bb[3] - H.bb[1]) / 1000;
      if (d > 0.3 && Math.abs(q.x) < 0.95 && Math.abs(q.y) < 0.95 && wide > size * 0.7) { C.whole = true; return C; }
      if (v && !v.far && depthOf(v) <= hd * 1.3) return v;
      const f = ahead();
      let a = new T.Vector3().subVectors(C, st.pos).dot(f);
      if (a < 1) a = hd;
      return st.pos.clone().addScaledVector(f, a).setY(refY());
    }
    return v && !v.far ? v : null;
  }
  /* 6.19.0: the least height for the camera at q (metres) while it slides or looks round: eye height over the ground or
     the roof it is above, rising on the last metres to a building it would run into, so that it goes over it and down
     again behind it, never by a jump */
  function need(q) {
    let n = Math.max(q.y, EYE);
    if (!W) return n;
    const x = q.x * 1000, y = -q.z * 1000, z = q.y * 1000;
    for (const w of W.list) {
      if (w.shape !== 'prism' || !w.k || !w.k.room) continue;
      const top = w.z1 + EYE * 1000, ramp = w.own ? 800 : 3500;
      if (z >= top || !G.bbOverlap(w.bb, [x, y, x, y], ramp)) continue;
      const s = G.inPoly(w.poly, x, y) ? 0 : G.distToPoly(w.poly, [x, y]);
      if (s < ramp) n = Math.max(n, (z + (top - z) * (1 - smooth(s / ramp))) / 1000);
    }
    return n;
  }

  /* 6.19.0: a look round P (focus()), from where the camera stands now. The camera keeps its distance from P and P its
     place in the picture; the tilt goes down to level. There it ends when the whole house is in view; on a part of it, it
     holds for HOLD of the fingers' way, then the camera looks up where it stands. Over a neighbour's building it is
     raised (need) and the tilt gives way, so P stays in sight. What the fingers asked for is kept apart from what is
     shown (L.yaw, L.v), so the way back is the way there. */
  let looked = null;   // the last look, and the camera as it left it
  function lookFrom() {
    // on from the last look, when nothing moved the camera since: the tilt and the distance it was asked for, not the
    // ones a neighbour's roof had it raised to, so the view comes down again behind a tall building
    if (looked && looked.L.P && Math.abs(st.yaw - looked.yaw) < 1e-6 && Math.abs(st.pitch - looked.pitch) < 1e-6 && st.pos.distanceTo(looked.pos) < 1e-4) {
      const L = looked.L;
      if (L.v < LEVEL && L.hold) { L.v = Math.min(LEVEL, L.v + L.hold); L.hold = 0; }
      else if (L.v > LEVEL + 0.02) L.hold = HOLD;
      L.told = L.v <= LEVEL;
      return L;
    }
    const P = focus();
    // (the whole house in view: the tilt ends at level, a side view; past it the house would leave the picture)
    const L = { P, yaw: st.yaw, v: st.pitch, hold: st.pitch > LEVEL + 0.02 ? HOLD : 0, told: st.pitch <= LEVEL, low: P && P.whole && st.pitch >= LEVEL - 1e-6 ? LEVEL : null };
    if (!P) return L;
    const o = new T.Vector3().subVectors(st.pos, P);
    L.R = Math.max(0.05, o.length());
    L.d = Math.max(st.pitch, LEVEL) - Math.asin(Math.max(-1, Math.min(1, o.y / L.R)));
    // (straight above P it stands on no side of it: it goes down on the side the view looks from)
    L.az = Math.hypot(o.x, o.z) < 0.01 * L.R ? 0 : Math.atan2(o.x, o.z) - st.yaw;
    L.lift = Math.max(0, need(st.pos) - st.pos.y);
    return L;
  }
  function look(L, da, dp) {
    // (looking up it turns where it stands, and a longer lens moves the picture faster: slower by as much)
    const k = far();
    L.yaw += da;
    L.v = Math.max(L.low != null ? L.low : PLOOK * k - L.hold, Math.min(PMAX, L.v + dp));
    const base = Math.max(LEVEL, L.v), up = L.v < LEVEL ? Math.min(0, L.v - LEVEL + L.hold) / k : 0;
    st.yaw = L.yaw;
    if (!L.P) st.pitch = base + up;
    else {
      const el = Math.min(Math.PI / 2 - 1e-3, base - L.d), a = L.yaw + L.az, c = Math.cos(el) * L.R;
      st.pos.set(L.P.x + Math.sin(a) * c, L.P.y + Math.sin(el) * L.R, L.P.z + Math.cos(a) * c);
      st.pos.y += Math.max(0, need(st.pos) - st.pos.y - L.lift);
      const o = new T.Vector3().subVectors(st.pos, L.P), e2 = Math.asin(Math.max(-1, Math.min(1, o.y / Math.max(0.05, o.length()))));
      st.pitch = Math.min(PMAX, Math.max(base, e2 + L.d - 0.3 * ((cam ? cam.fov : 45) * Math.PI) / 180)) + up;
    }
    // level: a short buzz, once a gesture
    if (L.hold && !L.told && L.v <= LEVEL) { L.told = true; if (RP.edit && RP.edit.buzz) RP.edit.buzz(8); }
    keepOut(); apply();
    looked = { L, yaw: st.yaw, pitch: st.pitch, pos: st.pos.clone() };
  }

  /* ---------- gestures: the editor hands camera fingers over here ---------- */
  CAM.down = function (id, x, y) {
    fitNow = false;
    stopAnim();
    if (CAM.onTouch) CAM.onTouch();
    ptr.set(id, { x, y });
    begin();
  };
  /* t: the time of the touch (the event's own, ms), so a busy page still measures a flick right */
  CAM.move = function (id, x, y, t) {
    const p = ptr.get(id);
    if (!p) return;
    p.x = x; p.y = y;
    if (g && g.n === 1 && g.trail && !g.wait) { const tt = t > 0 ? t : performance.now(); g.trail.push([tt, x, y]); while (g.trail.length > 2 && tt - g.trail[0][0] > 100) g.trail.shift(); }
    step();
  };
  CAM.up = function (id, t) {
    if (!ptr.has(id)) return;
    const one = g && g.n === 1 && g.trail && !g.wait && ptr.size === 1 ? g : null, was = ptr.size;
    ptr.delete(id);
    begin(was);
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
  /* a slide takes hold: the point, and where the camera stands (I: the slide's own; the screen may show it raised over a
     building it passes) */
  function take(x, y) { g.grab = hold(x, y); g.I = st.pos.clone(); g.lift = Math.max(0, need(st.pos) - st.pos.y); g.last = [x, y]; g.trail = []; }
  /* was: how many fingers were down before this one came or went */
  function begin(was) {
    if (!ptr.size) { g = null; return; }
    const [a, b] = [...ptr.values()];
    if (ptr.size === 1) {
      g = { n: 1, trail: [] };
      // 6.19.0: two fingers never leave the screen together: the one that stays moves nothing until it has gone 10 px
      if (was > 1) g.wait = [a.x, a.y]; else take(a.x, a.y);
    } else {
      const c = cen(), d = Math.hypot(b.x - a.x, b.y - a.y), an = Math.atan2(b.y - a.y, b.x - a.x);
      g = { n: 2, c, c0: c.slice(), d, d0: d, a: an, a0: an, mode: null, s0: [[a.x, a.y], [b.x, b.y]], twist: 0, turning: false };
    }
  }
  const turned = (x) => (x > Math.PI ? x - 2 * Math.PI : x < -Math.PI ? x + 2 * Math.PI : x);
  /* what two fingers are doing, told from how far each has gone since they came down (6.12), not from the first few
     pixels; nothing moves until then. Both the same way, about as far, their spread and their angle kept: a look round.
     The fingers apart or together, or turning, or going opposite ways: a pinch or a twist. On the flat plan two fingers
     across move the plan (a plan is not turned by a slip), up or down they tilt it back to 3D. */
  function decide(a, b, c, d, an) {
    const [A, B] = g.s0, ax = a.x - A[0], ay = a.y - A[1], bx = b.x - B[0], by = b.y - B[1];
    const ma = Math.hypot(ax, ay), mb = Math.hypot(bx, by), tx = c[0] - g.c0[0], ty = c[1] - g.c0[1], t = Math.hypot(tx, ty);
    const dd = Math.abs(d - g.d0), tw = turned(an - g.a0), dot = ax * bx + ay * by;
    const same = Math.min(ma, mb) > 9 && dot > 0.72 * ma * mb && Math.min(ma, mb) > 0.45 * Math.max(ma, mb);
    if (same && t > 11 && dd < t * 0.5 + 12 && Math.abs(tw) < TWIST0 && !(isFlat() && Math.abs(tx) > Math.abs(ty))) {
      g.mode = 'look';
      g.axis = Math.abs(ty) >= Math.abs(tx) ? 'y' : 'x';
      g.L = lookFrom();
      g.X = g.axis === 'x' ? tx : 0; g.Y = g.axis === 'y' ? ty : 0;
    } else if (dd > 22 || Math.abs(tw) > TWIST0 || t > 40 || (dot < 0 && Math.min(ma, mb) > 10)) pinchFrom(c, tw);
  }
  function pinchFrom(c, tw) { g.mode = 'move'; g.twist = tw; g.pivot = hold(c[0], c[1]); g.I = st.pos.clone(); }
  function step() {
    if (!g) return;
    if (g.n === 1) {
      const p = [...ptr.values()][0];
      if (!p) return;
      if (g.wait) { if (Math.hypot(p.x - g.wait[0], p.y - g.wait[1]) < 10) return; g.wait = null; take(p.x, p.y); return; }
      slideTo(g, p.x, p.y);
      return;
    }
    const [a, b] = [...ptr.values()];
    const c = cen(), d = Math.hypot(b.x - a.x, b.y - a.y), an = Math.atan2(b.y - a.y, b.x - a.x);
    if (!g.mode) decide(a, b, c, d, an);
    if (g.mode === 'look') {
      // the fingers now spread, close or turn: a pinch after all
      if (Math.abs(d - g.d0) > Math.max(44, 0.3 * g.d0) || Math.abs(turned(an - g.a0)) > 0.45) { begin(2); pinchFrom(c, 0); return; }
      // the way the look began counts from its start; the other way only past DEAD, so a tilt does not wobble the heading
      const cut = (v) => (Math.abs(v) <= DEAD ? 0 : v - Math.sign(v) * DEAD), tx = c[0] - g.c0[0], ty = c[1] - g.c0[1];
      const X = isFlat() ? g.X : g.axis === 'x' ? tx : cut(tx), Y = g.axis === 'y' ? ty : cut(ty);
      look(g.L, -(X - g.X) * TURN, (Y - g.Y) * TILT);
      g.X = X; g.Y = Y;
    } else if (g.mode === 'move') {
      const flat = isFlat(), P = g.pivot;
      // zoom on the spot between the fingers
      const off = new T.Vector3().subVectors(g.I, P), len = off.length();
      off.setLength(Math.max(Math.min(minD(), len), Math.min(maxD(), len * (g.d / Math.max(10, d)))));
      // twist: the view turns with the fingers round that spot, once they have turned a little
      let da = turned(an - g.a);
      if (!g.turning) {
        g.twist += da;
        if (Math.abs(g.twist) > TWIST0) { g.turning = true; da = g.twist - Math.sign(g.twist) * TWIST0; } else da = 0;
      }
      // 6.12: over the sky and the far ground, with nothing near, the camera turns where it is
      if (!P.none) off.applyAxisAngle(new T.Vector3(0, 1, 0), da);
      st.yaw += da;
      g.I.copy(P).add(off);
      st.pos.copy(g.I); apply();
      // slide: the spot back under the middle of the fingers
      const hit = meet(c[0], c[1], P, slidePlane(), flat ? null : g.I);
      if (hit) { const m = new T.Vector3().subVectors(P, hit); if (m.length() < 60) g.I.add(m); }
      st.pos.copy(g.I);
      const dp = depthOf(P);
      if (keepOut() && !flat) { g.I.copy(st.pos); apply(); if (dp > 0.3) { const none = P.none; g.pivot = under(c[0], c[1], dp); g.pivot.none = none; } }
      apply();
    }
    g.c = c; g.d = d; g.a = an;
  }
  /* one finger: the point it took hold of stays under it (slidePlane). The camera rises over a building it would run
     into and comes down behind it; kept out of a thing it cannot pass, the finger takes hold again there, so the way
     back answers at once. */
  function slideTo(gs, x, y) {
    const flat = isFlat(), hit = meet(x, y, gs.grab, slidePlane(), flat ? null : gs.I);
    gs.last = [x, y];
    if (!hit) return;
    const d = new T.Vector3().subVectors(gs.grab, hit), lim = Math.max(3, 2 * gs.I.distanceTo(gs.grab));
    if (d.length() > lim) d.setLength(lim);
    gs.I.add(d);
    gs.I.y = Math.min(gs.I.y, Math.max(st.pos.y, maxD()));
    st.pos.copy(gs.I);
    if (!flat) st.pos.y += Math.max(0, need(st.pos) - st.pos.y - gs.lift);
    const dp = depthOf(gs.grab);
    if (keepOut() && !flat) { gs.I.copy(st.pos); apply(); if (dp > 0.3) gs.grab = under(x, y, dp); }
    apply();
  }
  /* 6.19.0: how a thing is moved under a finger from a low view. While the view looks down on the roof the thing stays
     under the finger (SC.planeAt). Lower, a finger's breadth is metres of roof: there it goes along the roof as far as
     the finger went on the screen, on a plane that leans as a slide's does. a, b: the finger's start and now (view
     pixels); R: the point it was held at, mm [x, y, z]. Returns the way on the level, mm [dx, dy]; null: not so low */
  const THING = 0.5, THING_LOW = 0.12;
  CAM.lowMove = function (a, b, R) {
    if (!cam || !R || isFlat() || st.pitch >= THING) return null;
    const n = leaning(leanOf(THING, THING_LOW)), P = SC.V(R[0], R[1], R[2]), A = meet(a[0], a[1], P, n), B = meet(b[0], b[1], P, n);
    if (!A || !B) return [0, 0];
    const d = B.sub(A), r = rightV(), along = d.dot(r), out = d.dot(new T.Vector3().crossVectors(n, r)), f = ahead();
    return [(r.x * along + f.x * out) * 1000, -(r.z * along + f.z * out) * 1000];
  };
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

  /* the Turn pad: a thumb held on it looks round the middle of the view, as two fingers together do */
  CAM.bindPad = function (pad) {
    let id = null, last = null, L = null, start = null, trail = [], told = false;
    pad.addEventListener('pointerdown', (e) => {
      e.preventDefault(); e.stopPropagation();
      fitNow = false;
      stopAnim();
      id = e.pointerId; last = [e.clientX, e.clientY]; start = [e.clientX, e.clientY, e.timeStamp]; trail = [[e.timeStamp, e.clientX]];
      L = lookFrom();
      try { pad.setPointerCapture(id); } catch (x) { /* old WebView */ }
      pad.classList.add('on');
    });
    pad.addEventListener('pointermove', (e) => {
      if (e.pointerId !== id) return;
      e.preventDefault();
      look(L, -(e.clientX - last[0]) * TURN, (e.clientY - last[1]) * TILT);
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
        // a tap: a quarter turn round the middle of the view (6.12: where the camera is, over the sky)
        turnAnim(L, Math.PI / 2, 460);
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
            look(L, -v * dt * TURN, 0);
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
  /* a turn of da (radians) of the look L, gliding along the circle */
  function turnAnim(L, da, ms) {
    stopAnim();
    if (!L || !finite(st)) return;
    const t0 = performance.now(), dur = ms || 420;
    let done = 0;
    const tick = () => {
      const t = Math.min(1, (performance.now() - t0) / dur), e = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
      look(L, da * e - done, 0);
      done = da * e;
      if (t < 1) anim.raf = requestAnimationFrame(tick); else anim = null;
    };
    anim = { raf: requestAnimationFrame(tick) };
  }

  /* mouse on a computer: the wheel zooms where the pointer is, the right button turns */
  CAM.wheel = function (x, y, dy) {
    fitNow = false;
    stopAnim();
    const P = hold(x, y);
    const off = new T.Vector3().subVectors(st.pos, P);
    off.setLength(Math.max(Math.min(minD(), off.length()), Math.min(maxD(), off.length() * Math.exp(dy * 0.0015))));
    st.pos.copy(P).add(off);
    keepOut(); apply();
  };
  CAM.mouseOrbit = function (x, y, dx, dy, start) {
    fitNow = false;
    if (start) g = { n: 1, orbit: lookFrom() };
    else if (g && g.orbit) look(g.orbit, -dx * TURN, dy * TILT);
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
    const vf = (lensOf(aspect) * Math.PI) / 180, hf = 2 * Math.atan(Math.tan(vf / 2) * aspect);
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
     with margin (a share of the half width) to spare, and it sits in the middle of the room left. 6.21.0, o.room: what is
     kept free at the left, the top, the right and the foot instead, as shares of the half width and the half height */
  CAM.frame = function (box, o) {
    o = o || {};
    const yaw = o.yaw != null ? o.yaw : 0.55, pitch = Math.max(PMIN, Math.min(PMAX, o.pitch != null ? o.pitch : 0.62));
    const s = SC.size(), aspect = o.aspect || (s[0] > 1 && s[1] > 1 ? s[0] / s[1] : 1);
    const th = Math.tan((lensOf(aspect) * Math.PI) / 360), m = o.margin != null ? o.margin : 0.08, room = o.room || [m, m, m, m];
    const f = new T.Vector3(-Math.sin(yaw) * Math.cos(pitch), -Math.sin(pitch), -Math.cos(yaw) * Math.cos(pitch));
    const r = new T.Vector3(Math.cos(yaw), 0, -Math.sin(yaw)), u = new T.Vector3().crossVectors(r, f);
    // o.points: the points (mm, [x, y, z]) to show, in place of the corners of the box
    const corners = o.points || [];
    if (!o.points) for (const x of [box[0], box[3]]) for (const y of [box[1], box[4]]) for (const z of [box[2], box[5]]) corners.push([x, y, z]);
    const lo = [0, 1, 2].map((k) => Math.min(...corners.map((q) => q[k]))), hi = [0, 1, 2].map((k) => Math.max(...corners.map((q) => q[k])));
    const c = SC.V((lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2);
    const pts = corners.map((p) => { const q = SC.V(p[0], p[1], p[2]).sub(c); return [q.dot(r), q.dot(u), q.dot(f)]; });
    // the distance back from the middle that lets all of them fit, and how far across and up it stands (look/frame.js)
    const s1 = FR.stand(pts, th * aspect * (1 - room[0]), th * (1 - room[1]), th * aspect * (1 - room[2]), th * (1 - room[3]));
    return { yaw, pitch, pos: c.clone().addScaledVector(f, -s1.D).addScaledVector(r, s1.a).addScaledVector(u, s1.b), dist: s1.D };
  };
  /* 7.0.0: where a point (mm, [x, y, z]) would stand in the window of the view, px from its top left, with a pose of CAM.frame; null behind the eye */
  CAM.seen = function (to, p) {
    const s = SC.size(), aspect = s[0] / s[1], th = Math.tan((lensOf(aspect) * Math.PI) / 360), cp = Math.cos(to.pitch);
    const f = new T.Vector3(-Math.sin(to.yaw) * cp, -Math.sin(to.pitch), -Math.cos(to.yaw) * cp), r = new T.Vector3(Math.cos(to.yaw), 0, -Math.sin(to.yaw)), u = new T.Vector3().crossVectors(r, f), q = SC.V(p[0], p[1], p[2]).sub(to.pos), d = q.dot(f);
    return d > 0.05 ? [((1 + q.dot(r) / (d * th * aspect)) / 2) * s[0], ((1 - q.dot(u) / (d * th)) / 2) * s[1]] : null;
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
    const P = hold(s[0] / 2, s[1] / 2), off = new T.Vector3().subVectors(st.pos, P), d = off.length();
    let same = null;
    if (d > 0.01) {
      // (6.21.0: the lens may have changed with the shape of the window: the same width of the site across)
      const d1 = Math.max(minD(), Math.min(maxD(), (d * a0 * Math.tan((lensOf(a0) * Math.PI) / 360)) / (a1 * Math.tan((lensOf(a1) * Math.PI) / 360))));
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
    const P = hold(x, y);
    const off = new T.Vector3().subVectors(st.pos, P);
    const pos = P.clone().add(off.multiplyScalar(0.45));
    if (pos.distanceTo(P) < 0.6 * far()) return;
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

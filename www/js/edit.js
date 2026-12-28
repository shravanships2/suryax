/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved.
   Developed by Shravan Chaudhary for ST Green Energy, Agra. Proprietary software:
   not for copying or redistribution without his written permission. */
/* Fingers on the 3D view. A tap picks a block or a table; a drag that starts on the picked one
   moves it; a finger held still on any block for a moment lifts it and moves it without picking
   first; every other finger moves the camera. While a thing moves only the picture moves, so it
   stays under the finger; the numbers are worked out when it is let go. It clicks to walls, to the
   edges of other blocks and to the wall gap, on a grid that follows the zoom. Dots stretch a
   block, the arrow raises it, the round knob turns it.
   6.19.0: from a low view a thing goes along the roof as far as the finger went on the screen (`under`, CAM.lowMove): the
   roof is seen so flat there that the spot under a finger is metres away a few pixels higher. A finger that comes down on
   a button of the view and then moves, or is one of two, is a finger on the view (a look round with two fingers near the
   foot of the view had one of them on the shade line, and slid the view instead). */
(function (root) {
  const RP = root.RP, A = RP.app, SC = RP.scene, CAM = RP.cam, PL = RP.plan, G = RP.geo, SO = RP.solar, U = RP.units;
  const { h, icon, toast } = RP.ui;
  const E = (RP.edit = {});
  let view, layer;
  const fingers = new Map();
  let drag = null, lpTimer = 0, lastTap = null, corner = null;
  // a handle a finger is on: the handles are not drawn again until it lifts (a redraw in between, as when
  // the shade is counted again, took the handle away from under a finger and its tap was lost)
  let held = null;
  // 6.19.0: until when a click on the view is not one (the finger that made it moved the view)
  let noClick = 0;
  // 6.5: the house is locked in place (Phone settings, House position locked): said once a session
  let lockTold = false;
  const locked = (w) => !!(w && A.S.lockHouse !== false && A.state.res && A.state.res.W.house && w.id === A.state.res.W.house.id);
  E.locked = locked;
  const SLOP = 9, LONG = 360;
  const rel = (e) => { const r = view.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  const buzz = (ms) => { try { if (root.RoofNative && RoofNative.vibrate) RoofNative.vibrate(ms || 12); else if (navigator.vibrate) navigator.vibrate(ms || 12); } catch (e) { /* no motor */ } };
  E.buzz = buzz;
  E.dragging = () => !!drag;
  // 7.0.0: a finger is on the view (what is worked out behind it waits)
  E.touching = () => fingers.size > 0;
  E._drag = () => drag && { type: drag.type, dx: drag.dx, dy: drag.dy, parent: drag.parent, on: drag.on, tag: drag.tag, gz: drag.gz, ok: drag.fit && drag.fit.ok };
  E.corner = () => corner;

  E.init = function (el) {
    // 6.14.1: the wall numbers show while a sheet is open over the view: drawn again when one opens or closes
    RP.ui.onStack = () => setTimeout(() => { if (view && A.state.plan && !drag) place(); }, 0);
    view = el;
    layer = document.getElementById('overlay');
    el.addEventListener('pointerdown', down, { passive: false });
    el.addEventListener('pointermove', move, { passive: false });
    el.addEventListener('pointerup', up);
    el.addEventListener('pointercancel', cancel);
    el.addEventListener('wheel', (e) => { e.preventDefault(); const p = rel(e); CAM.wheel(p[0], p[1], e.deltaY); }, { passive: false });
    el.addEventListener('contextmenu', (e) => e.preventDefault());
    el.addEventListener('click', (e) => { if (performance.now() < noClick) { e.stopPropagation(); e.preventDefault(); } }, true);
    SC.onDraw(place);
  };

  /* ---------- fingers on the view ---------- */
  /* a finger that came down on a button of the view is a finger on the view from here on: the button is not pressed */
  function fromButton(f) {
    noClick = performance.now() + 1500;
    try { view.setPointerCapture(f.id); } catch (x) { /* old WebView */ }
  }
  function down(e) {
    if (e.target.closest && e.target.closest('.hd, .ad-q')) return;
    // (7.0.0: a number on the model too: the four sides of Around stand where a finger lies to turn the view)
    if (e.target.closest && e.target.closest('button, .north, .wl')) {
      if (e.pointerType === 'mouse') return;
      const q = rel(e), f = { id: e.pointerId, x0: q[0], y0: q[1], x: q[0], y: q[1], t0: performance.now(), role: 'button' };
      fingers.set(e.pointerId, f);
      noClick = 0;
      if (fingers.size > 1) { if (drag) abortDrag(); modeOff(); clearTimeout(lpTimer); for (const g of fingers.values()) if (g.role !== 'cam') { if (g.role === 'button') fromButton(g); g.role = 'cam'; CAM.down(g.id, g.x, g.y); } }
      return;
    }
    e.preventDefault();
    // the view gliding on (a flick, Fit, a turn) stops under the finger, even one that stays still
    CAM.stop();
    try { view.setPointerCapture(e.pointerId); } catch (x) { /* old WebView */ }
    const p = rel(e);
    const f = { id: e.pointerId, x0: p[0], y0: p[1], x: p[0], y: p[1], t0: performance.now(), role: 'pending', mouse: e.pointerType === 'mouse' };
    fingers.set(e.pointerId, f);
    if (f.mouse && (e.button === 2 || e.button === 1)) { f.role = 'orbit'; CAM.mouseOrbit(p[0], p[1], 0, 0, true); return; }
    if (fingers.size > 1) {
      if (drag) abortDrag();
      modeOff();
      clearTimeout(lpTimer);
      for (const g of fingers.values()) if (g.role !== 'cam') { if (g.role === 'button') fromButton(g); g.role = 'cam'; CAM.down(g.id, g.x, g.y); }
      return;
    }
    if (A.state.mode === 'trace') { f.role = 'trace'; return; }
    const hit = SC.pick(p[0], p[1]);
    f.hit = hit;
    // 7.0.0: a mode of a file of its own (RP.modes, app.js) may take hold of something with this finger
    const M = RP.modes[A.state.mode];
    if (M) { if (M.grab && M.grab(hit, f)) f.role = 'mode'; return; }
    const sel = A.state.sel;
    f.onSel = !!(hit && sel && hit.kind === sel.kind && hit.id === sel.id);
    if (hit && (hit.kind === 'block' || hit.kind === 'table' || hit.kind === 'la') && !f.onSel && A.state.mode !== 'panels' && A.state.mode !== 'shape' && A.state.mode !== 'la' && A.state.mode !== 'elec') {
      lpTimer = setTimeout(() => {
        // A phone busy for a moment (the shade counted again after a change) hands this timer over late,
        // with the finger's moves still waiting behind it: that is not a hold the person saw answered,
        // so nothing is lifted (they hold again). On time, the lift still waits for the next frame, which
        // brings the finger's first moves, so a quick slide is never taken for a hold.
        if (performance.now() - f.t0 > LONG + 200) return;
        requestAnimationFrame(() => {
          if (f.role !== 'pending' || fingers.size !== 1 || fingers.get(f.id) !== f) return;
          buzz(22);
          A.select({ kind: hit.kind, id: hit.id }, { view: true });
          startMove(f, hit);
        });
      }, LONG);
    }
  }
  function move(e) {
    const f = fingers.get(e.pointerId);
    if (!f) return;
    e.preventDefault();
    const p = rel(e);
    const mx = e.movementX, my = e.movementY;
    f.x = p[0]; f.y = p[1];
    if (f.role === 'button') {
      // (a little more than a finger's wobble on a button)
      if (Math.hypot(p[0] - f.x0, p[1] - f.y0) <= SLOP + 7) return;
      CAM.stop(); fromButton(f);
      f.role = 'cam'; CAM.down(f.id, f.x0, f.y0); CAM.move(f.id, p[0], p[1], e.timeStamp);
      return;
    }
    if (f.role === 'orbit') { CAM.mouseOrbit(p[0], p[1], mx, my); return; }
    if (f.role === 'cam') { CAM.move(f.id, p[0], p[1], e.timeStamp); return; }
    if (f.role === 'drag') { dragMove(f); return; }
    if (f.role === 'mode') { const M = RP.modes[A.state.mode]; if (M && M.drag) M.drag(f); return; }
    if ((f.role === 'pending' || f.role === 'trace') && Math.hypot(p[0] - f.x0, p[1] - f.y0) > SLOP) {
      clearTimeout(lpTimer);
      if (f.role === 'pending' && f.onSel && f.hit && (f.hit.kind === 'block' || f.hit.kind === 'table' || f.hit.kind === 'la') && A.state.mode !== 'panels' && A.state.mode !== 'la' && A.state.mode !== 'elec') { startMove(f, f.hit); dragMove(f); }
      else { f.role = 'cam'; CAM.down(f.id, f.x0, f.y0); CAM.move(f.id, p[0], p[1], e.timeStamp); }
    }
  }
  function up(e) {
    const f = fingers.get(e.pointerId);
    if (!f) return;
    fingers.delete(e.pointerId);
    clearTimeout(lpTimer);
    if (noClick) noClick = performance.now() + 350;
    if (f.role === 'button') return;
    if (f.role === 'cam') { CAM.up(f.id, e.timeStamp); return; }
    if (f.role === 'orbit') { CAM.cancel(); return; }
    if (f.role === 'drag') { endDrag(); return; }
    if (f.role === 'mode') { const M = RP.modes[A.state.mode]; if (M && M.drop) M.drop(f); return; }
    if (f.role === 'trace') { RP.picture.traceTap(f.x, f.y); return; }
    if (f.role === 'pending') tap(f, e.timeStamp);
  }
  function cancel(e) {
    const f = fingers.get(e.pointerId);
    fingers.delete(e.pointerId);
    clearTimeout(lpTimer);
    if (!f) return;
    if (f.role === 'cam') CAM.up(f.id);
    if (f.role === 'drag') abortDrag();
    if (f.role === 'mode') { const M = RP.modes[A.state.mode]; if (M && M.abort) M.abort(f); }
  }
  /* when: the time the finger left the screen (the event's own time). A double tap is told by the
     fingers' times, not by when a busy page got round to them: the first tap picks a block and draws
     its card, which on a slow phone can take longer than the gap between the taps. */
  function tap(f, when) {
    const now = when > 0 ? when : performance.now();
    if (lastTap && now - lastTap.t < 330 && Math.hypot(f.x - lastTap.x, f.y - lastTap.y) < 32) { lastTap = null; CAM.closer(f.x, f.y); return; }
    lastTap = { t: now, x: f.x, y: f.y };
    const hit = f.hit, st = A.state;
    if (st.mode === 'panels' && st.sel && st.sel.kind === 'table') {
      // 6.5: on our tables a panel goes from any of them to any other: all our tables take the taps
      if (hit && hit.kind === 'table' && hit.panel != null && E.panelTables().includes(hit.id)) { togglePanel(hit.id, hit.panel); return; }
      return;
    }
    if (st.mode === 'draw') { RP.draw.tap(f); return; }
    if (RP.modes[st.mode]) { RP.modes[st.mode].tap(hit, f); return; }
    // 6.8: placing a part or laying a cable of the Electrical layout
    if (st.mode === 'elec') { RP.elecui.tap(hit, f); return; }
    // 6.11: the air vent pipe of a tank, placed by a tap anywhere on the roof
    if (st.mode === 'pipe') { RP.build.pipeTap(f); return; }
    if (st.mode === 'shape' || st.mode === 'la') return;
    if (!hit || hit.kind === 'ground' || hit.kind === 'picture') { A.select(null); return; }
    // 6.17.4: selected on the model: a lowered tray stays lowered (a table is moved with the whole roof in view)
    A.select({ kind: hit.kind, id: hit.id }, { view: true });
  }
  /* 6.5: the tables Add or remove panels works on: all our tables when one of ours is picked, else the
     existing panels picked */
  E.panelTables = function () {
    const st = A.state, g = st.sel && st.sel.kind === 'table' && st.res ? st.res.tables.find((x) => x.id === st.sel.id) : null;
    if (!g) return [];
    return g.ours ? st.res.ours.map((x) => x.id) : [g.id];
  };
  function togglePanel(tid, i) {
    // 6.15.1: the last panel of a table stays; said in the table's card (checked before the change, so the note holds)
    const t0 = A.state.plan.tables.find((x) => x.id === tid), tg0 = A.state.res.tables.find((x) => x.id === tid);
    if (t0) { const s0 = new Set(t0.skip || []); if (!s0.has(i) && s0.size + 1 >= (tg0 ? tg0.panels.length : t0.rows * t0.cols)) { RP.build.say({ id: tid }, 'A table has at least one panel. Use Delete to remove the table.'); return; } }
    A.change((p) => {
      const t = p.tables.find((x) => x.id === tid);
      if (!t) return;
      const s = new Set(t.skip || []);
      if (s.has(i)) s.delete(i); else s.add(i);
      const tg = A.state.res.tables.find((x) => x.id === tid);
      if (s.size >= (tg ? tg.panels.length : t.rows * t.cols)) return;
      t.skip = [...s].sort((a, b) => a - b);
      // 6.17.0: the panels a table carries are the person's choice: it is kept as built, and the system size follows
      if (t.ours !== false) { RP.solar.lock(p, t, 'set'); RP.solar.sizeFromTables(p); }
    }, { keepPanels: true });
    buzz(10);
  }

  /* ---------- snapping ---------- */
  const edgesOf = (poly) => poly.map((_, i) => G.edge(poly, i));
  /* how far to shift an outline so its edges meet the target edges that are close and parallel:
     up to two directions (into a corner). Returns [dx, dy, snapped] */
  function snap(poly, targets, thr) {
    const cands = [];
    for (const e of edgesOf(poly)) for (const t of targets) {
      if (Math.abs(e.d[0] * t.d[1] - e.d[1] * t.d[0]) > 0.04) continue;
      const dist = (t.a[0] - e.a[0]) * e.n[0] + (t.a[1] - e.a[1]) * e.n[1];
      if (Math.abs(dist) > thr) continue;
      const s0 = (t.a[0] - e.a[0]) * e.d[0] + (t.a[1] - e.a[1]) * e.d[1], s1 = (t.b[0] - e.a[0]) * e.d[0] + (t.b[1] - e.a[1]) * e.d[1];
      if (Math.max(s0, s1) < -1500 || Math.min(s0, s1) > e.len + 1500) continue;
      cands.push({ n: e.n, d: dist });
    }
    if (!cands.length) return [0, 0, 0];
    cands.sort((a, b) => Math.abs(a.d) - Math.abs(b.d));
    const a = cands[0];
    let x = a.n[0] * a.d, y = a.n[1] * a.d;
    const b = cands.find((c) => Math.abs(c.n[0] * a.n[0] + c.n[1] * a.n[1]) < 0.3);
    if (b) {
      // along the first edge, so the first snap stays
      const m = [-a.n[1], a.n[0]], k = m[0] * b.n[0] + m[1] * b.n[1];
      const left = b.d - (x * b.n[0] + y * b.n[1]);
      if (Math.abs(k) > 0.2) { x += (m[0] * left) / k; y += (m[1] * left) / k; return [x, y, 2]; }
    }
    return [x, y, 1];
  }
  // a finer grid when zoomed in; never coarser than 100 mm, so a thing goes where the finger takes it
  const gridStep = (k) => [5, 10, 25, 50, 100].find((s) => s * k >= 4) || 100;
  function gridShift(ref, axis, step) {
    const n = [-axis[1], axis[0]];
    const s = ref[0] * axis[0] + ref[1] * axis[1], t = ref[0] * n[0] + ref[1] * n[1];
    const ds = Math.round(s / step) * step - s, dt = Math.round(t / step) * step - t;
    return [axis[0] * ds + n[0] * dt, axis[1] * ds + n[1] * dt];
  }
  /* the edges a block may snap to: the inside face of what it stands on, the blocks beside it;
     a building on the ground: our house and the other buildings */
  function targetsFor(W, P, w, skip) {
    const out = [];
    if (P) { for (const e of edgesOf(P.inner)) out.push(e); if (P.par) for (const e of edgesOf(P.poly)) out.push(e); }
    for (const b of W.list) {
      if (skip.includes(b.id) || b.parent !== (P ? P.id : null) || b.round) continue;
      for (const e of edgesOf(b.poly)) out.push(e);
    }
    return out;
  }
  /* what a block lands on when its middle is at c: the highest bigger block under it */
  function landOn(W, w, c, skip) {
    const k = w.k;
    if (!w.parent && (k.group === 'around' || w.kind === 'house' || w.kind === 'neighbour')) return null;
    let best = null;
    for (const b of W.list) {
      if (skip.includes(b.id) || (b.shape !== 'prism' && b.shape !== 'sheet') || b.k.item && b.kind !== 'heater' && b.shape !== 'sheet') continue;
      if (b.id !== w.parent && b.area < w.area * 1.05) continue;
      // 6.14.1: a thing of ours is not slid onto a neighbour's roof, nor theirs onto ours (the AC became "theirs")
      if (!!b.own !== !!w.own) continue;
      if (!G.inPoly(b.poly, c[0], c[1])) continue;
      if (!best || b.top > best.top) best = b;
    }
    return best ? best.id : null;
  }

  /* ---------- moving a block or a table ---------- */
  /* 6.19.0: the point of the level at height z (mm) a finger at (x, y) has taken a thing to. R: where the finger took hold,
     on the screen (s) and on the thing (p, mm) */
  function under(x, y, z, R) {
    const m = R && CAM.lowMove(R.s, [x, y], R.p);
    return m ? [R.p[0] + m[0], R.p[1] + m[1]] : SC.planeAt(x, y, z);
  }
  function startMove(f, hit, asHandle) {
    f.role = 'drag';
    const st = A.state, plan = st.plan, res = st.res;
    if (hit.kind === 'la') { laStart(f, hit, asHandle); return; }
    if (hit.kind === 'block') {
      const w = res.W.by.get(hit.id);
      if (!w) { f.role = 'cam'; return; }
      // 6.5: the house stays where it is: the finger moves the view instead
      if (locked(w)) {
        f.role = 'cam';
        if (!asHandle) CAM.down(f.id, f.x, f.y);
        if (!lockTold) { lockTold = true; toast('House position is locked: Phone settings.'); }
        return;
      }
      // 6.3: a balcony or a chajja keeps to the walls of its building: it slides along them, round the corners
      if (w.b.att && w.parent && w.b.pts) {
        const host = res.W.by.get(w.parent), wo = PL.wallOf(host.poly, w.b.pts), p0 = G.ccw(w.b.pts), e0 = G.edge(p0, 0);
        const mid = [wo.e.a[0] + wo.e.d[0] * wo.s, wo.e.a[1] + wo.e.d[1] * wo.s];
        const R = { s: [f.x0, f.y0], p: hit.p || [mid[0], mid[1], w.z1] }, q0 = under(f.x0, f.y0, w.z1, R);
        drag = { type: 'wall', R, w, host, host0: host, wo, keys: ['b:' + w.id], m0: [(e0.a[0] + e0.b[0]) / 2, (e0.a[1] + e0.b[1]) / 2], a0: Math.atan2(e0.d[1], e0.d[0]), along: q0 ? (q0[0] - mid[0]) * wo.e.d[0] + (q0[1] - mid[1]) * wo.e.d[1] : 0, dx: 0, dy: 0, handle: !!asHandle };
        buzz(8);
        place();
        return;
      }
      const ids = [w.id].concat(PL.descendants(plan, w.id));
      const keys = ids.map((id) => 'b:' + id).concat(plan.tables.filter((t) => ids.includes(t.on)).map((t) => 't:' + t.id));
      const at = hit.p ? hit.p : [w.c[0], w.c[1], w.top];
      drag = { type: 'block', R: { s: [f.x0, f.y0], p: at }, w, ids, keys, z: w.base, gz: at[2], grab: [at[0], at[1]], off: [at[0] - w.c[0], at[1] - w.c[1]], dx: 0, dy: 0, parent: w.parent, rooted: !w.parent && (w.k.group === 'around' || w.kind === 'house' || w.kind === 'neighbour') };
      // 6.5: the last place it could stand during this slide (none when it starts in another's space: an
      // old plan, a typed distance; then it moves freely until it is clear)
      if ((!PL.soft(w) || PL.walled(w)) && !PL.clash(res.W, PL.wallsOf(w), w.parent, ids, { room: !!w.k.room, wallsOnly: PL.soft(w) })) drag.ok = { dx: 0, dy: 0, on: w.parent };
    } else {
      const g = res.tables.find((x) => x.id === hit.id);
      if (!g) { f.role = 'cam'; return; }
      const list = st.moveAll && g.ours ? res.tables.filter((x) => x.ours) : [g];
      const z = hit.p ? hit.p[2] : g.base, R = hit.p ? { s: [f.x0, f.y0], p: hit.p } : null;
      drag = { type: 'table', R, g, list, keys: list.map((x) => 't:' + x.id), z, grab: under(f.x0, f.y0, z, R), dx: 0, dy: 0, on: g.on, fit: g.fit };
    }
    if (!drag.grab) { drag = null; f.role = 'cam'; if (!asHandle) CAM.down(f.id, f.x0, f.y0); return; }
    // started from a handle: the handles stay on the screen while it moves (the one under the finger keeps it)
    if (asHandle) drag.handle = true;
    buzz(8);
    place();
  }
  function dragMove(f) {
    if (!drag) return;
    if (drag.type === 'la') { drag.move(f); return; }
    const st = A.state, W = st.res.W;
    if (drag.type === 'wall') { wallMove(f); return; }
    if (drag.type === 'block' || drag.type === 'table') {
      let q = null, on = drag.parent;
      let upAt = null;
      if (drag.type === 'block') {
        // what it stands on: the top the finger points at (an opening or a keep free area stays
        // in its roof; a building stays on the ground)
        const w = drag.w;
        if (!drag.rooted && w.shape !== 'hole' && w.shape !== 'zone') {
          // 6.14.1: only a surface of the same owner holds it (our AC, slid far, stood on a neighbour's roof as theirs)
          const holds = (B) => B && !!B.own === !!w.own && (B.shape === 'prism' || B.shape === 'sheet') && !(B.k.item && B.shape !== 'sheet' && B.kind !== 'heater') && (B.id === w.parent || B.area >= w.area * 1.05) && !drag.ids.includes(B.id);
          const cur = on ? W.by.get(on).top : 0;
          // up onto something taller: by pointing at its top
          const hit = SC.pick(f.x, f.y, { skip: (u) => u.kind === 'table' || drag.ids.includes(u.id) });
          let up = null;
          if (hit && hit.kind === 'block' && hit.up && hit.p[2] > cur + 100) { let B = W.by.get(hit.id); while (B && !holds(B)) B = B.parent ? W.by.get(B.parent) : null; if (B && B.top > cur + 100) { up = B; upAt = hit.p; } }
          if (up) on = up.id;
          else {
            // along or down: what is under the block where the finger has taken it at this height
            const q0 = under(f.x, f.y, cur + (drag.gz - w.base), drag.R);
            if (q0) {
              const c0 = [q0[0] - drag.off[0], q0[1] - drag.off[1]];
              let best = null;
              for (const B of W.list) if (holds(B) && B.top <= cur + 300 && G.inPoly(B.poly, c0[0], c0[1]) && (!best || B.top > best.top)) best = B;
              on = best ? best.id : null;
            }
          }
        }
        // the finger keeps hold of the same point of the block, at the height it would have there
        const base = on ? W.by.get(on).top : 0;
        q = under(f.x, f.y, base + (drag.gz - w.base), drag.R);
        if (!q) return;
        // 6.5: taken up onto a top, it goes where the finger points on that top (held at the height it was
        // grabbed at, it first went past the top and then dropped to the roof beside it)
        if (upAt && on !== drag.on0) { drag.offWas = drag.off; drag.off = [q[0] - upAt[0], q[1] - upAt[1]]; }
        drag.on0 = on;
      } else {
        // 6.3.2: existing panels stand on the roof under the finger (a neighbour's roof, its mumty, our
        // roof): pointing at the top of another roof takes them onto it, at its height
        if (!drag.g.ours) {
          const hit = SC.pick(f.x, f.y, { skip: (u) => u.kind === 'table' });
          if (hit && hit.kind === 'block' && hit.up) {
            let B = W.by.get(hit.id);
            while (B && !(B.shape === 'prism' && !B.k.item && !B.b.att)) B = B.parent ? W.by.get(B.parent) : null;
            if (B && B.id !== drag.on) { drag.on = B.id; buzz(15); }
          }
        }
        const S0 = W.by.get(drag.g.on), S1 = W.by.get(drag.on);
        q = under(f.x, f.y, drag.z + (S0 && S1 ? S1.top - S0.top : 0), drag.R);
        if (!q) return;
      }
      let dx = drag.type === 'block' ? q[0] - drag.off[0] - drag.w.c[0] : q[0] - drag.grab[0], dy = drag.type === 'block' ? q[1] - drag.off[1] - drag.w.c[1] : q[1] - drag.grab[1];
      const k = SC.pxPerMm(q[0], q[1], drag.type === 'block' ? (on ? W.by.get(on).top : 0) : drag.z), thr = Math.min(600, 10 / Math.max(1e-4, k));
      if (drag.type === 'block') {
        const w = drag.w;
        const c = [w.c[0] + dx, w.c[1] + dy];
        const P = on ? W.by.get(on) : null;
        const moved = w.poly.map((v) => [v[0] + dx, v[1] + dy]);
        let s = snap(moved, targetsFor(W, P, w, drag.ids).concat(!P && W.house && W.house.id !== w.id ? edgesOf(W.house.poly) : []), thr);
        dx += s[0]; dy += s[1];
        if (!s[2]) {
          const axis = P ? G.edge(P.inner, 0).d : [1, 0];
          const gsh = gridShift([w.poly[0][0] + dx, w.poly[0][1] + dy], axis, gridStep(k));
          dx += gsh[0]; dy += gsh[1];
        }
        // 6.5: two solid things never share the same space. Against a wall or a thing it stops, flush;
        // taken onto a top it is kept inside that top; where it cannot stand, it stays at the last place
        // it could
        let stop = null;
        if (!PL.soft(w) || PL.walled(w)) {
          const room = !!w.k.room, wallsOnly = PL.soft(w);
          // 6.14: a tank's air vent pipe moves with it: it may not go into a wall or into a thing either
          const pipe = PL.pipeOf(w), pipePoly = pipe ? G.circle(pipe.c[0], pipe.c[1], pipe.d / 2, 12) : null;
          const test = (ddx, ddy, onId) => PL.clash(W, PL.wallsOf(w).map((v) => [v[0] + ddx, v[1] + ddy]), onId, drag.ids, { room, wallsOnly }) || (pipePoly && onId === w.parent ? PL.clash(W, pipePoly.map((v) => [v[0] + ddx, v[1] + ddy]), onId, drag.ids, {}) : null);
          let hc = test(dx, dy, on);
          if (hc && upAt && on && on !== (drag.ok && drag.ok.on)) {
            const T0 = W.by.get(on);
            for (let i = 0; i < 24 && hc; i++) { const cc = [w.c[0] + dx, w.c[1] + dy]; dx += (T0.c[0] - cc[0]) * 0.15; dy += (T0.c[1] - cc[1]) * 0.15; hc = test(dx, dy, on); }
            if (!hc) drag.off = [q[0] - (w.c[0] + dx), q[1] - (w.c[1] + dy)];
          }
          if (hc) {
            const L = drag.ok;
            if (L && (L.on || null) === (on || null)) {
              // as far toward the finger as it goes: straight, or along the wall it is against
              const reach = (tx, ty) => { let lo = 0, hi = 1; for (let i = 0; i < 10; i++) { const m = (lo + hi) / 2; if (test(L.dx + (tx - L.dx) * m, L.dy + (ty - L.dy) * m, on)) hi = m; else lo = m; } return [L.dx + (tx - L.dx) * lo, L.dy + (ty - L.dy) * lo]; };
              let best = null;
              for (const c of [reach(dx, dy), reach(dx, L.dy), reach(L.dx, dy)]) if (!best || Math.hypot(dx - c[0], dy - c[1]) < Math.hypot(dx - best[0], dy - best[1])) best = c;
              dx = best[0]; dy = best[1];
              drag.ok = { dx, dy, on };
            } else if (L) {
              // it cannot stand up there: back where it was, held as before
              dx = L.dx; dy = L.dy; on = L.on;
              if (drag.offWas) drag.off = drag.offWas;
              drag.offWas = null; drag.on0 = on;
            }
            else if (hc.wall && on === w.parent) {
              // 6.14.1: it started past a wall (a plan made before): it moves only toward where it fits
              const lim = room ? hc.wall.poly : hc.wall.inner;
              const by = (ddx, ddy) => { const r = PL.pastWall(lim, PL.wallsOf(w).map((v) => [v[0] + ddx, v[1] + ddy])); return r ? r.by : 0; };
              if (drag.out == null) drag.out = { by: by(0, 0), dx: 0, dy: 0 };
              const now = by(dx, dy);
              if (now > drag.out.by + 1) { dx = drag.out.dx; dy = drag.out.dy; } else drag.out = { by: now, dx, dy };
            }
            if (L) stop = hc.block || null;
          } else { drag.ok = { dx, dy, on }; drag.offWas = null; }
          if (stop && stop !== drag.stop) buzz(10);
        }
        drag.stop = stop;
        const P2 = on ? W.by.get(on) : null;
        if (on !== drag.parent) buzz(15);
        else if (s[2] && !drag.snapped) buzz(6);
        drag.snapped = !!s[2];
        drag.dx = dx; drag.dy = dy; drag.parent = on;
        const base = P2 ? P2.top : 0;
        SC.shift(drag.keys, dx, dy, base + (w.b.lift || 0) - w.z0);
        const pts = w.poly.map((v) => [v[0] + dx, v[1] + dy]);
        // 6.5: a thing around the house by its distance from our house, in metres, and its direction (6.6: the
        // gap to its nearest side, as measured on site)
        if (!P2 && w.k.group === 'around' && w.kind !== 'neighbour' && W.house) {
          const fh = PL.fromHouse(W, Object.assign({}, w, { c: [w.c[0] + dx, w.c[1] + dy], poly: pts }));
          drag.tag = [U.m(fh.d, 1) + ' from the house', Math.round(fh.bearing) + '° ' + RP.sun.compass(fh.bearing)];
        } else {
          const ds = P2 ? PL.fromWalls(pts, P2) : W.home && W.home.id !== w.id ? PL.distsFrom(pts, W.home.poly, false) : [];
          drag.tag = [(P2 ? 'On ' + PL.theName(P2.label) : 'On the ground')].concat(ds.map((d) => U.mm(Math.max(0, d.d)) + (P2 ? ' from ' : ' gap to ') + PL.sideName(d, P2 || W.home)));
        }
        if (stop) drag.tag.push('Against ' + PL.theName(stop.label));
        drag.at = [w.c[0] + dx, w.c[1] + dy, base + w.h];
      } else {
        const g = drag.g;
        // over another of our roofs the table goes onto it
        let on = drag.on;
        const hit = SC.pick(f.x, f.y, { skip: (u) => u.kind === 'table' || (u.kind === 'block' && !(W.by.get(u.id) || {}).own) });
        if (g.ours && hit && hit.kind === 'block' && hit.up) {
          const b = W.by.get(hit.id);
          if (b && b.shape === 'prism' && !b.k.item && b.id !== on && G.inPoly(b.inner, hit.p[0], hit.p[1])) { on = b.id; buzz(15); }
        }
        const surf = W.by.get(on);
        const gapW = st.plan.solar.wallGap != null ? st.plan.solar.wallGap : A.PS().wallGap;
        const usable = surf ? G.inset(surf.inner, gapW) : null;
        const others = st.res.tables.filter((x) => !drag.list.includes(x) && x.on === on && (x.ours || !g.ours));
        const tg = (usable ? edgesOf(usable) : []).concat(...others.map((o) => edgesOf(G.inset(o.foot, -100) || o.foot)));
        const moved = g.foot.map((v) => [v[0] + dx, v[1] + dy]);
        // a kit table: its civil blocks catch the inside of the walls first, then its glass the wall
        // gap line and the outside of the house
        let s = g.blockFoot && surf ? snap(g.blockFoot.map((v) => [v[0] + dx, v[1] + dy]), edgesOf(surf.inner), thr) : [0, 0, false];
        if (!s[2]) s = snap(moved, g.kg && surf ? tg.concat(edgesOf(surf.poly)) : tg, thr);
        dx += s[0]; dy += s[1];
        if (!s[2]) { const gsh = gridShift([g.t.cx + dx, g.t.cy + dy], g.u, gridStep(k)); dx += gsh[0]; dy += gsh[1]; }
        if (s[2] && !drag.snapped) buzz(6);
        drag.snapped = !!s[2];
        drag.dx = dx; drag.dy = dy; drag.on = on;
        // is it fit where it is now
        const marks = [];
        let fit = null, first = null;
        for (const x of drag.list) {
          const t2 = Object.assign({}, x.t, { cx: x.t.cx + dx, cy: x.t.cy + dy, on: x === g ? on : x.t.on });
          const g2 = SO.shape(st.plan, t2, W);
          const f2 = x.ours ? SO.fits(st.plan, g2, W, A.S, st.res.tables.filter((o) => !drag.list.includes(o))) : { ok: true, dz: 0 };
          g2.fit = f2;
          if (!fit || (fit.ok && !f2.ok)) fit = f2;
          if (x === g) first = { g2, f2 };
          marks.push({ poly: g2.foot, z: g2.base, color: !f2.ok ? 'bad' : f2.out && f2.out.length ? 'warn' : 'ok', fill: true });
        }
        drag.fit = fit;
        SC.mark(marks);
        const g2 = first.g2;
        SC.shift(drag.keys, dx, dy, g2.base - g.base + ((first.f2.dz || 0) - (g.dz || 0)));
        const ds = g2.surf ? PL.fromWalls(g2.blockFoot || g2.foot, g2.surf) : [];
        drag.tag = !g.ours ? [RP.solarui.where(g2)].concat(ds.map((d) => U.mm(Math.max(0, d.d)) + ' from ' + PL.sideName(d, g2.surf)))
          : fit.ok ? [g2.kg ? SO.fitText(g2) : 'Fits'].concat(ds.map((d) => (g2.kg ? 'Blocks ' : '') + U.mm(d.d) + ' from ' + PL.sideName(d, g2.surf))) : [fit.why];
        drag.bad = !fit.ok;
        drag.at = [g.t.cx + dx, g.t.cy + dy, g2.base + g2.back0 + (first.f2.dz || 0)];
      }
      place();
      return;
    }
  }
  /* a balcony or a chajja under the finger: on the wall nearest to it, clicking flush with a corner or to
     the middle of the wall; round a corner it turns to the next wall */
  function wallMove(f) {
    const { w, wo } = drag;
    const q = under(f.x, f.y, w.z1, drag.R);
    if (!q) return;
    // 6.3.1: slid near the wall of another building that stands at this height (a neighbour, a floor on
    // the house), it goes onto that wall; the nearer wall wins by 400, so it does not flicker between two
    let host = drag.host, at = PL.onWall(host.poly, q);
    for (const o of A.state.res.W.list) {
      if (o === host || o.id === w.id || o.shape !== 'prism' || !o.k.room || !o.b.pts || o.b.att || o.parent === w.id) continue;
      if (o.z0 > w.z1 + 1 || o.z1 < w.z1 - 1) continue;
      const a2 = PL.onWall(o.poly, q);
      if (a2.d + 400 < at.d) { host = o; at = a2; }
    }
    if (host !== drag.host) { drag.host = host; buzz(14); }
    const e = at.e;
    const k = SC.pxPerMm(q[0], q[1], w.z1), thr = Math.min(600, 14 / Math.max(1e-4, k)), step = gridStep(k);
    let s = at.s - (host === drag.host0 && at.i === wo.i ? drag.along : 0);
    const lo = wo.L / 2, hi = e.len - wo.L / 2;
    if (hi < lo) s = e.len / 2;
    else {
      s = Math.round(s / step) * step;
      if (Math.abs(s - lo) < thr) s = lo; else if (Math.abs(s - hi) < thr) s = hi; else if (Math.abs(s - e.len / 2) < thr) s = e.len / 2;
      s = Math.max(lo, Math.min(hi, s));
    }
    const pts = PL.wallPts(host.poly, at.i, s, wo.L, wo.P), e0 = G.edge(G.ccw(pts), 0);
    const m1 = [(e0.a[0] + e0.b[0]) / 2, (e0.a[1] + e0.b[1]) / 2];
    SC.shift(drag.keys, m1[0] - drag.m0[0], m1[1] - drag.m0[1], 0, Math.atan2(e0.d[1], e0.d[0]) - drag.a0, drag.m0);
    if (drag.wall != null && drag.wall !== at.i) buzz(14);
    else if ((s === lo || s === hi) && drag.s !== s) buzz(6);
    drag.wall = at.i; drag.s = s;
    drag.next = pts; drag.dx = m1[0] - drag.m0[0]; drag.dy = m1[1] - drag.m0[1];
    const gap = Math.max(0, Math.round(Math.min(s - wo.L / 2, e.len - s - wo.L / 2)));
    drag.tag = [PL.wallName(host, at.i).replace(/^./, (c) => c.toUpperCase()) + ' of ' + PL.theName(host.label), U.mm(gap) + ' from the corner'];
    drag.at = [m1[0] + e.n[0] * wo.P, m1[1] + e.n[1] * wo.P, w.z1];
    place();
  }
  function endDrag() {
    const d = drag;
    drag = null;
    if (!d) return;
    SC.unshift();
    const st = A.state;
    if (d.type === 'wall') {
      if (!d.next) { A.rebuild(); A.redraw(); return; }
      A.change((p) => {
        const b = p.blocks.find((x) => x.id === d.w.id);
        if (!b) return;
        b.pts = d.next;
        if (b.m) for (const k of ['pos', 'at', 'fd', 'fb']) delete b.m[k];
        // onto another building: the same height above the ground, counted from that building's foot
        if (d.host !== d.host0) { b.on = d.host.id; b.lift = Math.max(0, Math.round(d.w.z0 - d.host.base)); }
      });
      return;
    }
    if (d.type === 'block') {
      if (Math.abs(d.dx) < 1 && Math.abs(d.dy) < 1 && d.parent === d.w.parent) { A.redraw(); return; }
      A.change((p) => {
        PL.moveBy(p, d.ids, d.dx, d.dy);
        const b = p.blocks.find((x) => x.id === d.w.id);
        if (d.parent !== d.w.parent) b.on = d.parent;
        if (b.m) for (const k of ['pos', 'at', 'fd', 'fb']) delete b.m[k];
      });
      return;
    }
    if (d.type === 'table') {
      if (Math.abs(d.dx) < 1 && Math.abs(d.dy) < 1 && d.on === d.g.on) { A.rebuild(); A.redraw(); return; }
      // a table that fitted stays where it was when dropped where it does not fit
      if (!d.fit.ok && d.g.fit.ok) { A.rebuild(); RP.build.say({ id: d.g.id }, d.fit.why + '. Position unchanged.'); return; }
      A.change((p) => {
        for (const x of d.list) {
          const t = p.tables.find((y) => y.id === x.id);
          t.cx = Math.round(t.cx + d.dx); t.cy = Math.round(t.cy + d.dy);
          if (x === d.g) t.on = d.on;
          // 6.17.0 (A1): a table moved by hand is locked where it was put; the others stay automatic
          if (t.ours !== false) RP.solar.lock(p, t, 'pos');
        }
      });
      return;
    }
    if (d.type === 'stretch' || d.type === 'corner' || d.type === 'raise' || d.type === 'turn' || d.type === 'tturn' || d.type === 'la') d.commit();
  }

  /* ---------- 6.7: the lightning arrester under a finger ----------
     On a purlin it goes to the purlin end nearest the finger, on any of our tables; on a pillar it slides on the
     roof it stands on, inside the parapet and clear of the things there. */
  const laEnds = () => [].concat(...A.state.res.ours.map((g) => RP.la.ends(g)));
  const laEndWord = (e) => { const res = A.state.res, g = res.tables.find((x) => x.id === e.t); return (g ? g.name : 'Table') + ', ' + RP.la.lineWord(e.k, e.n) + ', ' + (RP.la.dirWord(res.W, [g.u[0] * e.side, g.u[1] * e.side]) || (e.side < 0 ? 'left' : 'right')) + ' end'; };
  function laStart(f, hit, asHandle) {
    const st = A.state, L = A.la(hit.id);
    if (!L) { f.role = 'cam'; return; }
    const keys = ['la:' + L.id];
    if (L.on === 'purlin') {
      const ends = laEnds();
      const d = { type: 'la', handle: !!asHandle, keys, dx: 0, dy: 0, to: null };
      d.move = (ff) => {
        let best = null;
        for (const e of ends) { const s2 = scr(e.p[0], e.p[1], e.p[2] + RP.la.FOOT); if (!s2) continue; const dd = Math.hypot(s2[0] - ff.x, s2[1] - ff.y); if (!best || dd < best.dd) best = { dd, e }; }
        if (!best) return;
        if (!d.to || d.to.t !== best.e.t || d.to.k !== best.e.k || d.to.side !== best.e.side) buzz(6);
        d.to = best.e;
        SC.shift(keys, best.e.p[0] - L.foot[0], best.e.p[1] - L.foot[1], best.e.p[2] - L.foot[2]);
        d.at = [best.e.p[0], best.e.p[1], best.e.p[2] + L.h];
        d.tag = [laEndWord(best.e)];
        showTag();
      };
      d.commit = () => {
        const e = d.to;
        if (!e || (e.t === L.t && e.k === L.k && e.side === L.side)) { A.rebuild(); A.redraw(); return; }
        RP.solarui.setLA(L.id, (x) => { RP.la.placed(x); x.on = 'purlin'; x.t = e.t; x.k = e.k; x.side = e.side; });
      };
      drag = d;
    } else {
      const W = st.res.W, S = W.by.get(L.s), z = L.base, R = { s: [f.x0, f.y0], p: [L.at[0], L.at[1], z] }, g0 = under(f.x0, f.y0, z, R);
      if (!g0) { f.role = 'cam'; if (!asHandle) CAM.down(f.id, f.x0, f.y0); return; }
      const inn = S ? G.inset(S.inner, RP.la.PLATE / 2 + 10) || S.inner : null;
      const d = { type: 'la', handle: !!asHandle, keys, dx: 0, dy: 0, ok: L.at.slice() };
      d.move = (ff) => {
        const q = under(ff.x, ff.y, z, R);
        if (!q) return;
        const nx = L.at[0] + q[0] - g0[0], ny = L.at[1] + q[1] - g0[1], plate = G.rect(nx, ny, RP.la.PLATE, RP.la.PLATE, 0);
        // where it cannot stand (past the parapet, on a thing) it stays at the last place it could
        if ((!inn || G.inPoly(inn, nx, ny)) && !(S && PL.clash(W, plate, S.id, [], {}))) d.ok = [nx, ny];
        SC.shift(keys, d.ok[0] - L.at[0], d.ok[1] - L.at[1], 0);
        const ds = S ? PL.fromWalls([d.ok], S) : [];
        d.at = [d.ok[0], d.ok[1], L.tip[2]];
        d.tag = ds.slice(0, 2).map((x) => U.mm(x.d) + ' from ' + PL.sideName(x, S));
        showTag();
      };
      d.commit = () => {
        if (Math.hypot(d.ok[0] - L.at[0], d.ok[1] - L.at[1]) < 1) { A.rebuild(); A.redraw(); return; }
        RP.solarui.setLA(L.id, (x) => { x.at = [Math.round(d.ok[0]), Math.round(d.ok[1])]; });
      };
      drag = d;
    }
    buzz(8);
    place();
  }
  /* the handles of the LA: in its move mode a gold mark at every purlin end of our tables (a tap moves it there);
     else a move handle beside it, as it is thin */
  function laHandles(L) {
    if (!L) return;
    if (A.state.mode === 'la') {
      for (const e of laEnds()) {
        if (e.t === L.t && e.k === L.k && e.side === L.side) continue;
        const s2 = scr(e.p[0], e.p[1], e.p[2] + RP.la.FOOT);
        if (!s2) continue;
        const n = handle('slot la', s2, icon('bolt', 16, 2.4), () => ({ tap: () => { RP.solarui.setLA(L.id, (x) => { RP.la.placed(x); x.on = 'purlin'; x.t = e.t; x.k = e.k; x.side = e.side; }); A.setMode(null); buzz(10); } }), { inside: true });
        if (n) { n.dataset.t = e.t; n.dataset.k = e.k; n.dataset.side = e.side; }
      }
      return;
    }
    const top = scr(L.tip[0], L.tip[1], L.tip[2]), foot = scr(L.foot[0], L.foot[1], L.on === 'pillar' ? L.base : L.foot[2]);
    if (!top || !foot) return;
    const mid = [(top[0] + foot[0]) / 2, (top[1] + foot[1]) / 2], left = mid[0] - 70 > 40;
    handle('move', [left ? mid[0] - 70 : mid[0] + 70, mid[1]], icon('move', 18, 2.4), (start) => {
      const f = { id: 'handle', x0: foot[0], y0: foot[1], x: foot[0], y: foot[1], role: 'pending' };
      const off = [start[0] - foot[0], start[1] - foot[1]];
      let on = false;
      return {
        move: (p) => {
          if (!on) { on = true; startMove(f, { kind: 'la', id: L.id }, true); }
          if (!drag) return;
          f.x = p[0] - off[0]; f.y = p[1] - off[1];
          dragMove(f);
        },
        tap: () => toast(L.on === 'pillar' ? 'Drag this handle to move the pillar.' : 'Drag this handle to the end of another purlin.'),
      };
    }, { follow: true });
  }
  /* 7.0.0: a second finger moves the view: what a mode of RP.modes was dragging is put back */
  function modeOff() { const M = RP.modes[A.state.mode]; for (const g of fingers.values()) if (g.role === 'mode' && M && M.abort) M.abort(g); }
  function abortDrag() {
    drag = null;
    SC.unshift();
    A.rebuild();
    A.redraw();
  }

  /* ---------- the handles on the picked block or table ---------- */
  let nodes = [];
  function clear() { for (const n of nodes) n.remove(); nodes = []; if (layer) layer.classList.remove('foot'); }
  const scr = (x, y, z) => SC.toScreen(x, y, z);
  /* o.inside: shown only where it is on the screen (else none); otherwise a handle past the edge of the
     view is brought in, so it can be touched (a big block filling the view put its arrow and dots past
     the edges). o.follow: it goes with the finger. */
  // where a handle stands: inside the view, clear of the buttons on it (the compass and the time at the top, Add, the message
  // and the Turn pad at the foot)
  function handleAt(xy) {
    const vw = view.clientWidth, vh = view.clientHeight;
    if (!(vw > 200 && vh > 200)) return xy;
    xy = [Math.max(26, Math.min(vw - 74, xy[0])), Math.max(66, Math.min(vh - 80, xy[1]))];
    // 6.17.1: the view's tools are one bar at the top right, wider than the round buttons were: a handle goes
    // beside the bar, never under it (a handle under it could not be touched)
    const bar = document.getElementById('viewBar');
    if (bar && bar.offsetWidth) {
      const r = bar.getBoundingClientRect(), v = view.getBoundingClientRect();
      if (xy[1] < r.bottom - v.top + 26 && xy[0] > r.left - v.left - 26) xy[0] = r.left - v.left - 26;
    }
    return xy;
  }
  /* 6.21.0: through the longer lens the dots of a small thing stand closer together: the knob goes where none lies under it. list: the
     places it may have, the one it likes most first; the first that is clear of every handle there, else the one farthest from them */
  function clearPlace(list, cs) {
    const there = nodes.filter((n) => n.classList.contains('hd')).map((n) => [parseFloat(n.style.left), parseFloat(n.style.top)]).concat(cs ? [cs] : []);
    let best = null, most = -1;
    for (const q of list) {
      const p = handleAt(q.xy), d = there.reduce((m, s) => Math.min(m, Math.hypot(s[0] - p[0], s[1] - p[1])), 999);
      if (d >= 46) return q;
      if (d > most) { most = d; best = q; }
    }
    return best;
  }
  /* 7.0.0: a round knob lies neither on the thing it belongs to (one whose usual place is past the edge of the view was brought back onto a tank at the head of the view, and a
     finger put on the tank raised it) nor on another knob: the first of its places that is clear, else the one with the most room. cs: the middle of the thing, R its size on
     the screen */
  function knobPlace(cs, R, list) {
    const there = nodes.filter((n) => /\b(up|move|turn)\b/.test(n.className)).map((n) => [parseFloat(n.style.left), parseFloat(n.style.top)]);
    let best = list[0], most = -Infinity;
    for (const v of list) {
      const q = [cs[0] + v[0], cs[1] + v[1]], p = handleAt(q), own = Math.hypot(p[0] - cs[0], p[1] - cs[1]) - Math.max(46, Math.min(R, 60) + 22), room = there.reduce((m, s) => Math.min(m, Math.hypot(s[0] - p[0], s[1] - p[1]) - 46), own);
      if (room >= 0) return q;
      if (room > most) { most = room; best = q; }
    }
    return best;
  }
  function handle(cls, xy, html, onDown, o) {
    o = o || {};
    if (o.inside) { if (xy[0] < 8 || xy[1] < 8 || xy[0] > view.clientWidth - 8 || xy[1] > view.clientHeight - 8) return null; }
    else xy = handleAt(xy);
    const n = h('div', { class: 'hd ' + cls, html: html || '<i></i>', style: { left: xy[0] + 'px', top: xy[1] + 'px' } });
    n.addEventListener('pointerdown', (e) => {
      e.preventDefault(); e.stopPropagation();
      try { n.setPointerCapture(e.pointerId); } catch (x) { /* old WebView */ }
      held = n;
      const r = view.getBoundingClientRect();
      const start = [e.clientX - r.left, e.clientY - r.top];
      let moved = false;
      const ctl = onDown(start) || {};
      const mv = (ev) => {
        const p = [ev.clientX - r.left, ev.clientY - r.top];
        if (!moved && Math.hypot(p[0] - start[0], p[1] - start[1]) < 4) return;
        moved = true;
        if (o.follow) { n.style.left = p[0] + 'px'; n.style.top = p[1] + 'px'; }
        if (ctl.move) ctl.move(p);
      };
      const end = () => {
        n.removeEventListener('pointermove', mv); n.removeEventListener('pointerup', end); n.removeEventListener('pointercancel', end);
        held = null;
        if (!moved) { drag = null; SC.unshift(); if (ctl.tap) ctl.tap(); else A.redraw(); return; }
        endDrag();
      };
      n.addEventListener('pointermove', mv); n.addEventListener('pointerup', end); n.addEventListener('pointercancel', end);
    });
    layer.appendChild(n);
    nodes.push(n);
    return n;
  }
  /* 7.0.0: a tap on what lies over the view. A label that came up under the finger while it was still down on the model (a thing just placed has its distances there) is not pressed
     by that same tap: only one that was touched. A click without a finger (a key, a check) is taken */
  /* The labels are drawn again with every change of the plan, also while a finger is on one (the year is worked out, the measurements are counted): the one that was touched is then known by what
     it says and what it is for, not by its node, or the tap was lost */
  let lastDown = null;
  const whoIs = (n) => n.className + JSON.stringify(n.dataset) + n.textContent;
  E.press = function (n, fn) {
    let down = false;
    n.addEventListener('pointerdown', () => { down = true; lastDown = { who: whoIs(n), t: performance.now() }; });
    n.addEventListener('click', (e) => { e.stopPropagation(); const again = lastDown && lastDown.who === whoIs(n) && performance.now() - lastDown.t < 1500; lastDown = null; if (!down && e.detail && !again) return; down = false; fn(e); });
  };
  function label(xy, text, cls, onTap) {
    const n = h('div', { class: 'wl ' + (cls || ''), style: { left: xy[0] + 'px', top: xy[1] + 'px' } });
    n.innerHTML = text;
    if (onTap) E.press(n, onTap);
    else n.style.pointerEvents = 'none';
    layer.appendChild(n);
    nodes.push(n);
    return n;
  }
  function tagAt(xy, lines, bad) {
    const n = h('div', { class: 'tagf' + (bad ? ' bad' : ''), style: { left: xy[0] + 'px', top: xy[1] - 18 + 'px' } });
    for (const l of lines) n.appendChild(h('div', { text: l }));
    layer.appendChild(n);
    nodes.push(n);
    inView(n, xy);
    // over a handle or a button of the view that is in its way
    const w = n.offsetWidth / 2, h2 = n.offsetHeight, x = parseFloat(n.style.left); let y = xy[1] - 18;
    const inWay = handles().concat(busy().filter((q) => !q.pill)), on = (r, v) => x + w > r[0] && x - w < r[2] && v > r[1] && v - h2 < r[3];
    for (const r of inWay.slice().sort((a, b) => b[1] - a[1])) if (on(r, y)) y = r[1] - 6;
    // (7.0.0: no room over it at the head of the view: under it. "Front block 1 is on AC unit 4" lay behind the compass and the clock)
    if (y - h2 <= 4) { y = xy[1] - 18; for (const r of inWay.slice().sort((a, b) => a[1] - b[1])) if (on(r, y)) y = r[3] + h2 + 6; }
    n.style.top = y + 'px';
  }
  /* 7.0.0: a tag stands over its point and inside the view ("Front block 5 is 238 mm on wall 2" began outside the screen) */
  function inView(n, xy) { const w = n.offsetWidth / 2 + 8; n.style.left = Math.max(w, Math.min(layer.clientWidth - w, xy[0])) + 'px'; }
  /* the top outline of a block: where things on it stand, or its kerb */
  const topZ = (w) => (w.shape === 'zone' ? w.base : w.shape === 'hole' ? w.base + w.h : w.z1);

  let tagNode = null;
  function showTag() {
    if (!tagNode) { tagNode = h('div', { class: 'tagf' }); layer.appendChild(tagNode); }
    const s = drag && drag.at && drag.tag ? scr(drag.at[0], drag.at[1], drag.at[2]) : null;
    tagNode.hidden = !s;
    if (!s) return;
    tagNode.className = 'tagf' + (drag.bad ? ' bad' : '');
    tagNode.style.left = s[0] + 'px'; tagNode.style.top = s[1] - 18 + 'px';
    tagNode.innerHTML = '';
    for (const l of drag.tag) tagNode.appendChild(h('div', { text: l }));
    inView(tagNode, s);
  }
  /* ---------- 6.17.4: the dimension being entered, on the model (the eighth paper, 5 D; board 6) ----------
     The number pad says which two points its number lies between (mm, [x, y, z]); a line with a tick at each end is
     drawn between them over the 3D view, the number on it, as long as the pad is open. When an end is out of sight
     the view glides, at the angle it has, to where both ends and the thing measured are in the window. */
  let dimNow = null, dimSvg = null, dimTag = null;
  const typing = () => !!dimNow || RP.ui.padUp();   // 7.0.0: a number is being typed (some have no dimension): what can be done with the thing is offered after it
  E.dim = function (d) {
    const key = (q) => (q ? q.a.join() + '|' + q.b.join() : '');
    const moved = key(d) !== key(dimNow), had = !!dimNow;
    dimNow = d && d.a && d.b ? d : null;
    if (dimNow && moved) dimFrame();
    // the handles of the thing go while its dimension is drawn, and come back with the pad closed
    if (had !== !!dimNow) place(); else dimDraw();
    if (moved) SC.request();
  };
  /* ---------- 6.20.0: the spot a customer showed on the roof with the change he asks for (linkui.js) ----------
     A pin on the model with his words, until it is closed or another plan is opened. d: { p (mm), text }; null: gone */
  let askNow = null, askEl = null;
  E.ask = function (d) {
    askNow = d && Array.isArray(d.p) && d.p.length === 3 ? { p: d.p.map(Number), text: String(d.text || ''), plan: A.state.plan && A.state.plan.id } : null;
    if (askEl) { askEl.remove(); askEl = null; }
    if (askNow) { const q = askNow.p, m = 2600, s = CAM.state(); CAM.go(CAM.frame(null, { points: [[q[0] - m, q[1] - m, q[2]], [q[0] + m, q[1] + m, q[2]], [q[0], q[1], q[2] + 1800]], yaw: s.yaw, pitch: Math.max(0.75, Math.min(1.2, s.pitch)), margin: 0.2 }), { ms: 520 }); }
    place(); SC.request();
  };
  E.asked = () => (askNow ? Object.assign({}, askNow) : null);
  function askDraw() {
    if (!layer) return;
    if (askNow && (!A.state.plan || A.state.plan.id !== askNow.plan || A.state.screen !== 'edit')) askNow = null;
    const s = askNow ? scr(askNow.p[0], askNow.p[1], askNow.p[2]) : null;
    if (!s) { if (askEl) { askEl.remove(); askEl = null; } return; }
    if (!askEl) { askEl = h('div', { class: 'askt', data: { ask: 'spot' } }, h('span', { text: askNow.text }), h('button', { 'aria-label': 'Close', html: RP.ui.icon('x', 16, 2.4), onclick: (e) => { e.stopPropagation(); E.ask(null); } })); layer.appendChild(askEl); }
    // the words over the spot, moved in from the edges; the point of the pin stays on it
    const vw = view.clientWidth, w = askEl.offsetWidth, x = Math.max(8, Math.min(vw - w - 8, s[0] - w / 2));
    askEl.style.left = x + 'px'; askEl.style.top = s[1] + 'px';
    askEl.style.setProperty('--at', Math.max(14, Math.min(w - 14, s[0] - x)) + 'px');
  }
  function dimFrame(again) {
    if (!view || !dimNow) return;
    // the view may be gliding (the tray was raised for the pad, or to the number before this one): looked at again
    // once it stands
    if (!again) setTimeout(() => dimFrame(true), 480);
    if (CAM.busy()) return;
    // in sight: clear of the edges, of the time at the top, of the buttons at the foot (Add, the pill, Rotate view) and
    // of the view's bar at the top right
    const vw = view.clientWidth, vh = view.clientHeight;
    const free = (s) => !!s && s[0] > 26 && s[0] < vw - 26 && s[1] > 62 && s[1] < vh - 74 && !(s[0] > vw - 80 && s[1] < 224), inView = (q) => free(scr(q[0], q[1], q[2]));
    if (inView(dimNow.a) && inView(dimNow.b)) return;
    // 7.0.0: never nearer than the whole roof: the next thing's place is then in sight (build 180 went close to what was typed last)
    const roof = RP.adding.roofPoints(), pts = [dimNow.a, dimNow.b].concat(dimNow.frame || [], roof), s = CAM.state();
    // (28 Dec 2026, a tank behind the part in use of a shared terrace: the whole roof was in the view and the number stood under the button at the top right. So the pose is looked at before the view goes there:
    // more room at the top and the right, then turned by as little as it takes)
    const pose = (turn, room) => CAM.frame(null, { points: pts, yaw: s.yaw + turn, pitch: Math.max(0.5, Math.min(1.15, s.pitch)), margin: roof.length ? 0.16 : 0.36, room }), ROOM = [0.1, 0.36, 0.3, 0.3];
    let to = null;
    for (const [turn, room] of [[0], [0, ROOM], [0.4], [-0.4], [0.4, ROOM], [-0.4, ROOM], [0.9], [-0.9], [0.9, ROOM], [-0.9, ROOM], [1.6, ROOM], [-1.6, ROOM]]) { const q = pose(turn, room); if (free(CAM.seen(q, dimNow.a)) && free(CAM.seen(q, dimNow.b))) { to = q; break; } }
    CAM.go(to || pose(0), { ms: 420 });
  }
  function dimDraw() {
    if (!layer) return;
    const a = dimNow ? scr(dimNow.a[0], dimNow.a[1], dimNow.a[2]) : null, b = dimNow ? scr(dimNow.b[0], dimNow.b[1], dimNow.b[2]) : null;
    if (!a || !b) { if (dimSvg) { dimSvg.remove(); dimSvg = null; } if (dimTag) { dimTag.remove(); dimTag = null; } return; }
    if (!dimSvg) { dimSvg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); dimSvg.setAttribute('class', 'dimv'); layer.appendChild(dimSvg); }
    if (!dimTag) { dimTag = h('div', { class: 'dimt num' }); layer.appendChild(dimTag); }
    const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, nx = (-dy / L) * 7, ny = (dx / L) * 7;
    const f = (v) => Math.round(v * 10) / 10, seg = (p, q) => 'M' + f(p[0]) + ' ' + f(p[1]) + 'L' + f(q[0]) + ' ' + f(q[1]);
    let d = seg(a, b) + seg([a[0] - nx, a[1] - ny], [a[0] + nx, a[1] + ny]) + seg([b[0] - nx, b[1] - ny], [b[0] + nx, b[1] + ny]);
    // the wall a distance is taken from (From wall 3): its line and its number, so the wall is known at a distance of 0 too
    let wall = '', disc = null;
    if (dimNow.wall) {
      const p = scr(dimNow.wall.a[0], dimNow.wall.a[1], dimNow.wall.a[2]), q = scr(dimNow.wall.b[0], dimNow.wall.b[1], dimNow.wall.b[2]);
      if (p && q) {
        // the number at the wall's middle, moved along the wall clear of the dimension's own number
        let t = 0.5;
        const mid = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], at = (k) => [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k];
        if (Math.hypot(at(t)[0] - mid[0], at(t)[1] - mid[1]) < 46) t = Math.hypot(at(0.25)[0] - mid[0], at(0.25)[1] - mid[1]) > Math.hypot(at(0.75)[0] - mid[0], at(0.75)[1] - mid[1]) ? 0.25 : 0.75;
        const m = at(t); if (dimNow.wall.n) disc = m;
        wall = '<path class="w" d="' + seg(p, q) + '"/>' + (dimNow.wall.n ? '<g class="wn" transform="translate(' + f(m[0]) + ' ' + f(m[1]) + ')"><circle r="10.5"/><text y="4" text-anchor="middle">' + dimNow.wall.n + '</text></g>' : '');
      }
    }
    // 7.0.0: a direction (the way the front faces): an arrow from the wall, in the place of a line between two marks
    if (dimNow.arrow) { const u = [dx / L, dy / L], w = (k) => [b[0] - u[0] * 13 - u[1] * 9 * k, b[1] - u[1] * 13 + u[0] * 9 * k]; d = seg(a, b) + seg(w(1), b) + seg(w(-1), b); }
    dimSvg.innerHTML = wall + '<path class="o" d="' + d + '"/><path class="' + (dimNow.bad ? 'bad' : '') + '" d="' + d + '"/>';
    dimTag.textContent = dimNow.text || '';
    dimTag.className = 'dimt num' + (dimNow.bad ? ' bad' : '');
    // the number beside its line, whichever way that runs, clear of every button over the view and of its edges. 7.0.0 (28 Dec, a tank of 1.8 m on a headroom: its number lay over the tank and
    // over half of the line): on the side of the line where the thing is not, the middle first, then towards the ends and past them; where no place is free, the one that covers least.
    // Once chosen it stays there while the view glides, unless another place is clearly better
    const vw = view.clientWidth, vh = view.clientHeight, tw = dimTag.offsetWidth / 2 + 3, th = 14, over = busy(), ux = dx / L, uy = dy / L;
    const off = tw * Math.abs(uy) + th * Math.abs(ux) + 6, past = (tw * Math.abs(ux) + th * Math.abs(uy) + 9) / L, body = dimNow.body ? hullOf(dimNow.body.map((q) => scr(q[0], q[1], q[2])).filter(Boolean)) : null;
    if (disc) over.push([disc[0] - 12, disc[1] - 12, disc[0] + 12, disc[1] + 12]);
    const under = (q) => over.reduce((n, r) => n + Math.max(0, Math.min(r[2], q[0] + tw) - Math.max(r[0], q[0] - tw)) * Math.max(0, Math.min(r[3], q[1] + th) - Math.max(r[1], q[1] - th)), 0);
    const covers = (q) => { let n = 0; if (body && body.length > 2) for (let i = 0; i < 7; i++) for (let j = 0; j < 3; j++) if (G.inPoly(body, q[0] + tw * ((i + 0.5) / 3.5 - 1), q[1] + th * ((j + 0.5) / 1.5 - 1))) n++; return n / 21; };
    let best = null, least = Infinity, way = '';
    for (const [k, s] of [[0.5, 1], [0.5, -1], [0.2, 1], [0.2, -1], [0.8, 1], [0.8, -1], [0, 1], [0, -1], [1, 1], [1, -1], [1 + past, 0], [-past, 0]]) {
      const w = [a[0] + dx * k - uy * off * s, a[1] + dy * k + ux * off * s], q = [Math.max(tw, Math.min(vw - tw, w[0])), Math.max(th, Math.min(vh - th, w[1]))], moved = Math.hypot(w[0] - q[0], w[1] - q[1]);
      const n = under(q) / 60 + covers(q) * 12 + moved * 0.6 + Math.abs(k - 0.5) * 6 + (dimNow.way === k + ',' + s ? -5 : 0);
      if (n < least) { least = n; best = q; way = k + ',' + s; }
    }
    dimNow.way = way;
    dimTag.style.left = best[0] + 'px';
    dimTag.style.top = best[1] + 'px';
  }
  /* the outline of points on the screen: their hull */
  function hullOf(pts) {
    const s = pts.slice().sort((p, q) => p[0] - q[0] || p[1] - q[1]); if (s.length < 3) return s;
    const half = (l) => { const o = []; for (const q of l) { while (o.length > 1 && (o[o.length - 1][0] - o[o.length - 2][0]) * (q[1] - o[o.length - 2][1]) - (o[o.length - 1][1] - o[o.length - 2][1]) * (q[0] - o[o.length - 2][0]) <= 0) o.pop(); o.push(q); } o.pop(); return o; };
    return half(s).concat(half(s.slice().reverse()));
  }
  function place() {
    const st = A.state;
    if (layer) { showTag(); dimDraw(); askDraw(); }
    // the handle under a finger stays where it is until the finger lifts
    if ((drag && drag.handle) || (held && held.isConnected)) return;
    clear();
    if (!view || st.screen !== 'edit' || !st.res) return;
    if (drag) return;
    if (st.mode === 'trace') { RP.picture.placeMarks(layer, nodes); return; }
    if (st.mode === 'draw') { RP.draw.labels(label, scr); return; }
    if (RP.modes[st.mode] && RP.modes[st.mode].labels && RP.modes[st.mode].labels(label, scr)) return;
    // 6.16.0: the best position of the Sun map, the names on the sun's path
    if (RP.sunmap) RP.sunmap.place(label, scr);
    const sel = st.sel;
    // 7.0.0: the sides of the house while they are asked (adding.js)
    if (!sel) { if (!typing()) RP.adding.labels(tools()); return; }
    // 6.11: placing the air vent pipe by a tap: no handles in the way of the tap
    if (st.mode === 'pipe') return;
    if (sel.kind === 'block') blockHandles(A.block(sel.id));
    else if (sel.kind === 'la') laHandles(A.la(sel.id));
    else if (st.mode === 'panels') for (const id of E.panelTables()) tableHandles(A.table(id));
    // 7.0.0: existing panels just placed have their distances and what is done with them on the model, their handles once the card is open
    else { if (st.bare !== sel.id) tableHandles(A.table(sel.id)); if (A.table(sel.id) && !typing()) RP.adding.onTable(A.table(sel.id), tools()); }
  }
  /* 7.0.0: what adding.js draws on the model with: a label, a line between two points of the screen, a bar of buttons; the size of the view */
  let busyNow = null;
  const busy = () => { const size = view.clientWidth + ' ' + view.clientHeight; if (!busyNow || busyNow.size !== size) { const v = view.getBoundingClientRect(); busyNow = [...view.querySelectorAll('.view-tl > *, .view-tr, .bartab, .view-bl > *, .sunlegend, .fullb, .fullu')].filter((n) => n.getClientRects().length && getComputedStyle(n).visibility !== 'hidden').map((n) => { const r = n.getBoundingClientRect(); return Object.assign([r.left - v.left, r.top - v.top, r.right - v.left, r.bottom - v.top], { pill: n.id === 'statePill', turn: n.id === 'turnPad' }); }); busyNow.size = size; } return busyNow; };   // (looked at again when the view has another height: the tray lowered or raised)
  const handles = () => [...layer.querySelectorAll('.hd')].map((n) => { const x = parseFloat(n.style.left), y = parseFloat(n.style.top); return [x - 25, y - 25, x + 25, y + 25]; }).filter((r) => isFinite(r[0]));
  const tools = () => ({ label, scr, busy, handles, size: [view.clientWidth, view.clientHeight],
    line: (a, b, cls) => { const f = (v) => Math.round(v * 10) / 10, d = 'M' + f(a[0]) + ' ' + f(a[1]) + 'L' + f(b[0]) + ' ' + f(b[1]), n = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); n.setAttribute('class', 'ad-ln' + (cls ? ' ' + cls : '')); n.innerHTML = '<path class="o" d="' + d + '"/><path d="' + d + '"/>'; layer.appendChild(n); nodes.push(n); },
    // (the bar of actions in the lower half of the view, so many px from its foot: a result that opens there as a line, for a moment, stands above it: css .overlay.foot)
    put: (el) => { layer.appendChild(el); nodes.push(el); if (Number(el.dataset.foot)) { layer.classList.add('foot'); view.style.setProperty('--bar', el.dataset.foot + 'px'); } } });
  E.tools = () => { if (view) place(); };
  E.refresh = function () {
    const st = A.state;
    busyNow = null;
    const marks = [];
    if (st.mode === 'draw' && RP.draw.on()) { if (!drag) SC.mark(RP.draw.marks()); place(); return; }
    if (RP.modes[st.mode] && RP.modes[st.mode].marks) { SC.mark(RP.modes[st.mode].marks()); place(); return; }
    if (st.res && st.sel) {
      if (st.sel.kind === 'block') {
        const w = A.block(st.sel.id);
        if (w) marks.push({ poly: w.round ? G.circle(w.c[0], w.c[1], (w.b.d || 1000) / 2, 28) : w.cont ? w.part : w.poly, z: topZ(w), w: 80 });
        // 6.10: the floor the mumty's door sweeps as it opens out, green when clear, red when something is in the way
        // 6.11 (Bharat, 10 Dec: "don't show the opening of door thing ... only when we wanna check it ... and give warning
        // if it is colliding otherwise don't show it by default"): while its Door sheet is open, or when it is blocked
        const D = w && w.kind === 'mumty' ? RP.plan.doorOf(w, st.res.W) : null;
        // (7.0.0: not by a table that is not drawn: while a new plan is built up the last layout stands unseen in the plan)
        const shut = D && (st.res.issues || []).some((i) => i.ref && i.ref.door && i.ref.block === w.id && !(RP.adding.hide() && /by Table/.test(i.short || '')));
        if (D && D.swing && (shut || st.doorOpen === w.id)) marks.push({ poly: D.swing, z: D.z, w: 45, fill: true, color: shut ? 'bad' : 'ok', leaf: { a: D.H, b: [D.H[0] + D.e.n[0] * D.w, D.H[1] + D.e.n[1] * D.w], h: D.h } });
      }
      else if (st.sel.kind === 'la') { const L = A.la(st.sel.id); if (L) marks.push({ poly: G.circle(L.foot[0], L.foot[1], 260, 20), z: L.on === 'pillar' ? L.base : L.foot[2] + RP.la.FOOT + 60, w: 50 }); }
      else { const g = A.table(st.sel.id); if (g) marks.push({ poly: g.foot, z: g.base, color: !g.fit.ok ? 'bad' : g.fit.out && g.fit.out.length ? 'warn' : 'ok', fill: true }); }
    }
    if (st.res && RP.sunmap) marks.push(...RP.sunmap.marks());
    marks.push(...RP.adding.marks());
    // 6.5: blocks that share space (a plan from before, a typed distance) are red where they stand
    if (st.res && st.res.clash && st.res.clash.length) for (const id of new Set(st.res.clash)) { const w = A.block(id); if (w) marks.push({ poly: w.poly, z: w.base, color: 'bad', w: 70, fill: true }); }
    if (!drag) SC.mark(marks);
    place();
  };

  /* 7.0.0: the handles first, then its two distances with their lines and what can be done with it (adding.js), which keep clear of them and of the thing itself: a finger put on
     a tank moves the tank. A thing just placed has no handles (the objects are in the tray) */
  function blockHandles(w) {
    if (!w) return;
    handlesOf(w);
    const st = A.state;
    if (st.tab === 'build' && !typing() && !(st.mode === 'shape' && w.b.pts) && !locked(w)) RP.adding.onModel(w, tools());
  }
  function handlesOf(w) {
    const st = A.state, z = topZ(w);
    const shapeMode = st.mode === 'shape' && w.b.pts;
    // 6.14: the corners and the lengths of a roof typed inside its parapet are those of the inside face
    // (7.0.0: of a part of a roof always the part, never the roof as it is drawn past it)
    const poly = w.round ? null : w.cont || (shapeMode && w.ins) ? PL.measured(w).poly : w.poly;
    const cs = scr(w.c[0], w.c[1], z);
    if (!cs) return;
    // how big the block is on the screen: handles go outside it, so a finger on it moves it (a handle that
    // would be past the edge of the view is brought onto it, see handle())
    let R = 0;
    for (const v of (poly || G.circle(w.c[0], w.c[1], (w.b.d || 1000) / 2, 8))) { const s2 = scr(v[0], v[1], z); if (s2) R = Math.max(R, Math.hypot(s2[0] - cs[0], s2[1] - cs[1])); }
    const onWall = !!(w.b.att && w.parent);
    const out = (xy, d) => { const v = [xy[0] - cs[0], xy[1] - cs[1]], l = Math.hypot(v[0], v[1]) || 1; const k = Math.max(l + d, R + 26); return [cs[0] + (v[0] / l) * k, cs[1] + (v[1] / l) * k]; };
    if (shapeMode) {
      // corners to drag, a + on each wall to add a corner, each wall's length to type
      poly.forEach((v, i) => {
        const s = scr(v[0], v[1], z);
        if (!s) return;
        const n = handle('corner' + (corner === i ? ' on' : ''), s, '<i></i>', (start) => cornerDrag(w, i, start));
        n.dataset.i = i;
      });
      const mids = poly.map((v, i) => { const e = G.edge(poly, i), s = scr((e.a[0] + e.b[0]) / 2, (e.a[1] + e.b[1]) / 2, z); if (s) handle('plus', s, icon('plus', 16, 3), () => ({ tap: () => addCorner(w, i) })); return s && { e, s, i }; }).filter(Boolean);
      // 7.0.0: the length of each wall beside its +, whole on the view: not past its edge, nor under a button of the view, a handle or another length (at 360 px the length of a side
      // wall was cut by the edge or lay under Full view)
      const vw = view.clientWidth, vh = view.clientHeight, taken = busy().concat(handles().map((r) => [r[0] + 9, r[1] + 9, r[2] - 9, r[3] - 9]));
      for (const { e, s, i } of mids) {
        const text = U.mm(e.len), hw = text.length * 3.8 + 19, hh = 14, a = scr(e.a[0], e.a[1], z), b = scr(e.b[0], e.b[1], z), L = a && b ? Math.hypot(b[0] - a[0], b[1] - a[1]) || 1 : 1, u = a && b ? [(b[0] - a[0]) / L, (b[1] - a[1]) / L] : [0, 1];
        let best = null;
        for (const d of [30, 42, 56, 72, 90]) for (const t of [0, 26, -26, 52, -52, 78, -78]) {
          if (best) break;
          const o = out(s, d), q = [Math.max(hw + 5, Math.min(vw - hw - 5, o[0] + u[0] * t)), Math.max(hh + 5, Math.min(vh - hh - 5, o[1] + u[1] * t))], r = [q[0] - hw, q[1] - hh, q[0] + hw, q[1] + hh];
          if (!taken.some((k) => r[0] < k[2] + 3 && r[2] > k[0] - 3 && r[1] < k[3] + 3 && r[3] > k[1] - 3)) best = { q, r };
        }
        const q = best ? best.q : [Math.max(hw + 5, Math.min(vw - hw - 5, out(s, 30)[0])), Math.max(hh + 5, Math.min(vh - hh - 5, out(s, 30)[1]))];
        taken.push([q[0] - hw, q[1] - hh, q[0] + hw, q[1] + hh]);
        label(q, '<small>' + (i + 1) + '</small>' + text, w.b.m && w.b.m['e' + i] ? 'm' : '', () => typeEdge(w, i));
      }
      return;
    }
    // 6.14 (Bharat, 11 Dec: "put small marks on walls so that we know which wall is which"): the numbers of the walls,
    // the same as in From wall, the Roof edge and the PDF: on a building that is picked, or on the walls of the roof a
    // picked thing stands on
    // 6.14.1 (Bharat, 15 Dec: "only show 1 2 on the settings where ti's needed"): a round number without the word, and
    // only where it is needed: on the two walls the card of a picked thing names (From wall a, From wall b), and on
    // every wall of the building while a sheet is open over the view (Roof edge, Parapet, Chajja, Door, a side to pick,
    // the pad of a size). A building merely picked shows none.
    const W = st.res.W, host = w.k.room && w.shape === 'prism' ? w : w.parent ? W.by.get(w.parent) : null;
    // 6.14.2 (open point 291): the numbers go on after the handles, so that none lies under a handle
    const numbers = () => {
      if (!(host && host.shape === 'prism' && host.k.room && !onWall)) return;
      const open = RP.ui.sheetOpen && RP.ui.sheetOpen();
      const only = open ? null : host !== w ? PL.wallDists(W, w).map((d) => d.i) : [];
      if (!only || only.length) wallNumbers(host, host === w ? cs : null, only);
    };
    // 6.14 (Bharat, 11 Dec: "lock the house after it's made coz its getting mistapped easily"): the house, locked in
    // place, has no dots and no arrow on it: a finger near its walls moves the view. Its sizes are typed in its card
    // (or set by Edit corners), never stretched by a stray finger
    // 6.17.4: a number of this thing is on the pad and its dimension is drawn on the model: no handle (the pad is over
    // the view, a handle could not be used and would lie over the dimension) and no wall numbers (the dimension names
    // the wall it is taken from itself)
    if (dimNow) return;
    if (locked(w)) { numbers(); return; }
    if (st.bare === w.id) return;
    // stretch dots on the walls (round: one dot for the size)
    if (w.round) {
      const r = (w.b.d || 1000) / 2, s = scr(w.c[0] + r, w.c[1], z);
      if (s) handle('', out(s, 16), null, (start) => stretchDrag(w, -1, start));
    } else if (w.shape !== 'tree') {
      poly.forEach((v, i) => {
        const e = G.edge(poly, i);
        // a balcony's side on the wall stays on the wall; a gate is stretched only along the wall (6.7)
        if (e.len < 50 || (onWall && i === 0) || (w.kind === 'gate' && i === 2)) return;
        const m = [(e.a[0] + e.b[0]) / 2, (e.a[1] + e.b[1]) / 2];
        const s = scr(m[0], m[1], z);
        if (s) handle('', out(s, 22), null, (start) => stretchDrag(w, i, start));
      });
    }
    // raise (a balcony or a chajja: its height on the wall)
    if (w.shape !== 'zone' && w.shape !== 'hole' && w.kind !== 'gate') {
      const D = Math.max(64, R + 40);
      handle('up', knobPlace(cs, R, [[0, -D], [D, -D / 2], [-D, -D / 2], [D, D / 2], [-D, D / 2], [0, D]]), icon('height', 18, 2.6), (start) => raiseDrag(w, start));
    }
    // 6.3: a thin block (a pole, a dish, a single-pole tower) or one that is tiny on the screen gets a
    // handle beside it to move it by
    if (SC.isThin(w.id) || R < 16) {
      const d = Math.max(58, R + 40), left = cs[0] - d > 40;
      handle('move', knobPlace(cs, R, [left ? [-d, 0] : [d, 40], [d, 0], [d, 40], [-d, 40], [0, d + 6], [-d, -40], [d, -40]]), icon('move', 18, 2.4), (start) => moveHandle(w, start), { follow: true });
    }
    // turn: off the corner that is furthest up and right on the screen
    if ((!w.round || w.shape === 'tree') && !onWall && !locked(w)) {
      const at = w.poly.map((v) => ({ v, s: scr(v[0], v[1], z) })).filter((q) => q.s).sort((a, b) => b.s[0] - b.s[1] - (a.s[0] - a.s[1]));
      if (at.length && !w.round) { const q = clearPlace([[0, 38], [0, 56], [1, 38], [0, 74], [1, 56], [2, 38], [3, 38], [2, 56], [3, 56], [1, 74], [0, 96], [2, 74], [3, 74], [1, 96]].filter((k) => at[k[0]]).map((k) => ({ v: at[k[0]].v, xy: out(at[k[0]].s, k[1]) })), cs); handle('turn', q.xy, icon('rotate', 18, 2.4), (start) => turnDrag(w, start, q.v)); }
    }
    numbers();
  }

  /* the number of each wall of the building P, on its top at the middle of the wall, a little in from the edge so the
     dots of a picked block stay clear; only where it is on the screen */
  function wallNumbers(P, cs, only) {
    const poly = P.cont ? P.part : P.inner || P.poly, n = poly.length, E = P.par ? P.par.edges : null;   // (7.0.0: a part of a roof by its own sides)
    const c0 = cs || scr(P.c[0], P.c[1], P.top);
    if (!c0) return;
    const vw = view.clientWidth, vh = view.clientHeight;
    // a building small on the screen (a mumty seen from afar) gets none: they would cover it and its handles
    let span = 0;
    for (const v of poly) { const q = scr(v[0], v[1], P.top); if (q) span = Math.max(span, Math.hypot(q[0] - c0[0], q[1] - c0[1])); }
    if (span < 90) return;
    // the handles on the view now: a number is not put under one (6.14.2, open point 291)
    const hds = [...layer.querySelectorAll('.hd')].map((x) => [parseFloat(x.style.left), parseFloat(x.style.top)]);
    for (let i = 0; i < n; i++) {
      if (only && !only.includes(i)) continue;
      const e = G.edge(poly, i), zt = P.top + ((E && E[i % E.length] && E[i % E.length].h) || 0) + 40;
      // the middle of the wall first, then a little to either side of it
      for (const f of [0.5, 0.36, 0.64, 0.24, 0.76]) {
        const m = [e.a[0] + (e.b[0] - e.a[0]) * f, e.a[1] + (e.b[1] - e.a[1]) * f];
        const s = scr(m[0], m[1], zt);
        // clear of the buttons on the view: the compass and the time at the top, the round buttons down the right
        if (!s || s[0] < 34 || s[1] < 70 || s[0] > vw - 84 || s[1] > vh - 30) continue;
        const v = [c0[0] - s[0], c0[1] - s[1]], l = Math.hypot(v[0], v[1]) || 1, k = Math.min(20, l * 0.3);
        const at = [s[0] + (v[0] / l) * k, s[1] + (v[1] / l) * k];
        if (hds.some((q) => Math.hypot(q[0] - at[0], q[1] - at[1]) < 34)) continue;
        const nd = label(at, String(i + 1), 'wn');
        nd.setAttribute('aria-label', PL.wallBoth(P, i));
        nd.dataset.wall = String(i);
        break;
      }
    }
  }

  function tableHandles(g) {
    if (!g) return;
    // 6.3: adding or taking off panels: a + on every empty place of the set; a tap puts a panel there
    if (A.state.mode === 'panels') {
      for (const q of g.panels) {
        if (!q.skip) continue;
        const s = scr(q.mid[0], q.mid[1], q.mid[2]);
        if (!s) continue;
        const n = handle('slot', s, icon('plus', 18, 3), () => ({ tap: () => togglePanel(g.id, q.i) }), { inside: true });
        if (n) { n.dataset.i = q.i; n.dataset.t = g.id; }
      }
      return;
    }
    const top = g.base + (g.back0 || 0) + (g.dz || 0);
    let best = null, bv = null;
    for (const v of g.foot) { const s = scr(v[0], v[1], top); if (s && (!best || s[0] - s[1] > best[0] - best[1])) { best = s; bv = v; } }
    const cs = scr(g.t.cx, g.t.cy, top);
    if (best && cs) {
      const v = [best[0] - cs[0], best[1] - cs[1]], l = Math.hypot(v[0], v[1]) || 1;
      handle('turn', [best[0] + (v[0] / l) * 34, best[1] + (v[1] / l) * 34], icon('rotate', 18, 2.4), (start) => tableTurn(g, start, bv));
    }
    // 6.3.2: existing panels: an arrow raises or lowers the whole set
    if (!g.ours && cs) {
      let R = 0;
      for (const v of g.foot) { const s2 = scr(v[0], v[1], top); if (s2) R = Math.max(R, Math.hypot(s2[0] - cs[0], s2[1] - cs[1])); }
      const D = Math.max(64, R + 40);
      handle('up', knobPlace(cs, R, [[0, -D], [D, -D / 2], [-D, -D / 2], [D, D / 2], [-D, D / 2], [0, D]]), icon('height', 18, 2.6), (start) => theirRaise(g, start));
    }
    if (!g.fit.ok && cs) tagAt([cs[0], cs[1] - 30], [g.fit.why], true);
  }
  /* existing panels: the arrow moves the low and the high edge together, the tilt stays */
  function theirRaise(g, start) {
    const z = g.base + (g.t.back || 0);
    const a = scr(g.t.cx, g.t.cy, z), b = scr(g.t.cx, g.t.cy, z + 1000);
    if (!a || !b) return {};
    const up = [b[0] - a[0], b[1] - a[1]], per = Math.hypot(up[0], up[1]) / 1000;
    if (per < 1e-4) return {};
    const u = [up[0] / (per * 1000), up[1] / (per * 1000)];
    const f0 = g.t.front || 0, b0 = g.t.back || 0;
    let last = null;
    drag = { type: 'raise', handle: true, commit: () => {
      if (!last) { A.rebuild(); A.redraw(); return; }
      A.change((p) => { const t = p.tables.find((x) => x.id === g.id); if (!t) return; t.front = f0 + last; t.back = b0 + last; t.kind = t.front < 900 ? 'low' : 'raised'; }, { keepPanels: true });
    } };
    return { tap: () => toast('Drag the arrow to set the height of the panels.'), move: (p) => {
      const dpx = (p[0] - start[0]) * u[0] + (p[1] - start[1]) * u[1];
      const step = gridStep(per);
      const d = Math.max(100 - f0, Math.min(8000 - b0, Math.round(dpx / per / step) * step));
      if (last !== d && d === 100 - f0) buzz(8);
      last = d;
      SC.shift(['t:' + g.id], 0, 0, d);
      drag.at = [g.t.cx, g.t.cy, g.base + b0 + d];
      drag.tag = ['Low edge ' + U.mm(f0 + d) + ' · high edge ' + U.mm(b0 + d), 'Above ' + PL.theName((A.block(g.on) || { label: 'Roof' }).label)];
      place();
    } };
  }

  /* ---------- handle drags ---------- */
  function siblingsTargets(w) {
    const W = A.state.res.W, P = w.parent ? W.by.get(w.parent) : null;
    return targetsFor(W, P, w, [w.id].concat(PL.descendants(A.state.plan, w.id)));
  }
  /* a temporary block for drawing while a finger changes it */
  function liveBlock(w, change) {
    const p = PL.clone(A.state.plan);
    const b = p.blocks.find((x) => x.id === w.id);
    change(b, p);
    const W = PL.world(p, A.S);
    return { W, w2: W.by.get(w.id), b };
  }
  function stretchDrag(w, i, start) {
    const z = topZ(w), e = i >= 0 ? G.edge(w.poly, i) : null;
    const R = { s: start, p: e ? [(e.a[0] + e.b[0]) / 2, (e.a[1] + e.b[1]) / 2, z] : [w.c[0] + (w.b.d || 1000) / 2, w.c[1], z] };
    const g0 = under(start[0], start[1], z, R);
    if (!g0) return {};
    const tg = siblingsTargets(w);
    let last = null;
    // 6.14.1: a wall or a size stops where the thing would no longer fit (the walls round the roof, another thing, what
    // stands on it); one that does not fit as it is (a plan made before) moves freely
    const fit0 = !PL.misfit(A.state.res.W, w);
    let lastD = 0, lastR = w.b.d || 0;
    drag = { type: 'stretch', handle: true, at: null, tag: null, commit: () => {
      if (!last) { A.rebuild(); A.redraw(); return; }
      A.change((p) => {
        const b = p.blocks.find((x) => x.id === w.id);
        if (i < 0) { b.d = last.d; if (b.m) delete b.m.d; }
        else {
          const old = b.pts.map((q) => q.slice());
          b.pts = last.pts;
          if (b.m) { const n = b.pts.length; delete b.m['e' + ((i + n - 1) % n)]; delete b.m['e' + ((i + 1) % n)]; }
          // 6.11: what stands on it keeps its distances from its walls
          if (w.k.room) PL.followWalls(p, b.id, old);
        }
      });
    } };
    return { tap: () => toast('Drag a dot to move its wall.'), move: (p) => {
      const q = under(p[0], p[1], z, R);
      if (!q) return;
      const k = SC.pxPerMm(q[0], q[1], z), thr = Math.min(600, 10 / Math.max(1e-4, k)), step = gridStep(k);
      if (i < 0) {
        const r = Math.hypot(q[0] - w.c[0], q[1] - w.c[1]);
        let d = Math.max(100, Math.round((2 * r) / step) * step), stop = null;
        if (fit0) { const rr = PL.settle(lastR, d, (dd) => { const Lq = liveBlock(w, (b) => { b.d = dd; }); return PL.misfit(Lq.W, Lq.w2); }, 10, 2); if (rr.why) { d = rr.x; stop = rr.why; } }
        const L = liveBlock(w, (b) => { b.d = d; });
        SC.rebuildBlock(L.w2);
        last = { d }; lastR = d;
        drag.at = [w.c[0], w.c[1], z]; drag.tag = [stop ? 'Size ' + U.mm(d) + ' · stops at ' + PL.misfitText(stop, { short: true }) : 'Size ' + U.mm(d)];
        place();
        return;
      }
      let d = (q[0] - g0[0]) * e.n[0] + (q[1] - g0[1]) * e.n[1];
      // the moved wall clicks onto a parallel wall near it
      const mv = [[e.a[0] + e.n[0] * d, e.a[1] + e.n[1] * d], [e.b[0] + e.n[0] * d, e.b[1] + e.n[1] * d]];
      let snapped = false;
      for (const t of tg) {
        if (Math.abs(e.d[0] * t.d[1] - e.d[1] * t.d[0]) > 0.04) continue;
        const dist = (t.a[0] - mv[0][0]) * e.n[0] + (t.a[1] - mv[0][1]) * e.n[1];
        if (Math.abs(dist) < thr) { d += dist; snapped = true; break; }
      }
      if (!snapped) d = Math.round(d / step) * step;
      let stop = null;
      if (fit0 && d !== lastD) {
        const rr = PL.settle(lastD, d, (dd) => { const qq = PL.stretchPts(w.b.pts, i, dd); if (Math.abs(G.area(qq)) < 1e4 || G.selfCrosses(qq)) return null; const Lq = liveBlock(w, (b) => { b.pts = qq; }); return PL.misfit(Lq.W, Lq.w2); }, 8);
        if (rr.why) { d = rr.x; stop = rr.why; }
      }
      const pts = PL.stretchPts(w.b.pts, i, d);
      // never thinner than 100 mm or turned inside out
      if (Math.abs(G.area(pts)) < 1e4 || G.selfCrosses(pts) || G.area(G.ccw(w.b.pts)) * G.area(PL.stretchPts(w.b.pts, i, d)) < 0) return;
      const ne = G.edge(G.ccw(pts), (i + 1) % pts.length);
      const L = liveBlock(w, (b) => { b.pts = pts; });
      SC.rebuildBlock(L.w2);
      last = { pts }; lastD = d;
      const m = [(e.a[0] + e.b[0]) / 2 + e.n[0] * d, (e.a[1] + e.b[1]) / 2 + e.n[1] * d];
      drag.at = [m[0], m[1], z];
      drag.tag = [(d >= 0 ? '+' : '') + U.mm(d) + ' · ' + U.mm(ne.len) + ' across' + (stop ? ' · stops at ' + PL.misfitText(stop, { short: true }) : '')];
      if (snapped) buzz(5);
      place();
    } };
  }
  /* the move handle: the block goes with the finger as if it had been held */
  function moveHandle(w, start) {
    const z = topZ(w), cs = scr(w.c[0], w.c[1], z);
    if (!cs) return {};
    const f = { id: 'handle', x0: cs[0], y0: cs[1], x: cs[0], y: cs[1], role: 'pending' };
    const off = [start[0] - cs[0], start[1] - cs[1]];
    let on = false;
    return {
      // the move starts with the finger's first slide: a tap only says what the handle is for
      move: (p) => {
        if (!on) { on = true; startMove(f, { kind: 'block', id: w.id, p: [w.c[0], w.c[1], z] }, true); }
        if (!drag) return;
        f.x = p[0] - off[0]; f.y = p[1] - off[1];
        dragMove(f);
      },
      tap: () => toast('Drag this handle to move the ' + RP.plan.low(w.label) + '.'),
    };
  }
  /* a balcony or a chajja: the arrow sets its height on the wall; a balcony's floor clicks to the floors */
  function levelDrag(w, start) {
    const z = topZ(w);
    const a = scr(w.c[0], w.c[1], z), b = scr(w.c[0], w.c[1], z + 1000);
    if (!a || !b) return {};
    const up = [b[0] - a[0], b[1] - a[1]], per = Math.hypot(up[0], up[1]) / 1000;
    if (per < 1e-4) return {};
    const u = [up[0] / (per * 1000), up[1] / (per * 1000)];
    const host = A.block(w.parent), fh = A.fhOf(host.b), balcony = w.kind === 'balcony', off = balcony ? w.h : 0;
    const storeys = Math.max(1, host.b.floors || Math.round(host.h / fh));
    const lift0 = w.b.lift || 0;
    let last = null;
    drag = { type: 'raise', handle: true, commit: () => {
      if (last == null || last === lift0) { A.rebuild(); A.redraw(); return; }
      A.change((p) => { const bb = p.blocks.find((x) => x.id === w.id); if (bb) bb.lift = last; });
    } };
    return { tap: () => toast('Drag the arrow to set its height on the wall.'), move: (p) => {
      const dpx = (p[0] - start[0]) * u[0] + (p[1] - start[1]) * u[1];
      let lv = Math.max(0, Math.round((lift0 + dpx / per) / gridStep(per)) * gridStep(per));
      const near = Math.max(150, 18 / per);
      let tag;
      if (balcony) {
        // a balcony's floor clicks to the floors
        const n = Math.round((lv + off) / fh), floor = n >= 1 && Math.abs(lv + off - n * fh) < near;
        if (floor) lv = n * fh - off;
        if (floor && last !== lv) buzz(10);
        tag = 'Floor at ' + U.mm(lv + off) + (floor ? ' · G+' + n + ' level' : '');
      } else {
        // 6.3.1: a chajja clicks to 2,100 above the floor of each storey, over its doors and windows
        const i = Math.max(0, Math.min(storeys - 1, Math.round((lv - 2100) / fh))), at = i * fh + 2100, on = Math.abs(lv - at) < near;
        if (on) lv = at;
        if (on && last !== lv) buzz(10);
        const j = Math.max(0, Math.min(storeys - 1, Math.floor((lv + 1) / fh)));
        tag = (j ? 'G+' + j : 'G') + ' · ' + U.mm(lv - j * fh) + ' above the floor';
      }
      last = lv;
      SC.shift(['b:' + w.id], 0, 0, lv - lift0);
      drag.at = [w.c[0], w.c[1], w.base + lv + w.h];
      drag.tag = [tag];
      place();
    } };
  }
  function raiseDrag(w, start) {
    if (w.b.att && w.parent) return levelDrag(w, start);
    const z = topZ(w);
    const a = scr(w.c[0], w.c[1], z), b = scr(w.c[0], w.c[1], z + 1000);
    if (!a || !b) return {};
    const up = [b[0] - a[0], b[1] - a[1]], per = Math.hypot(up[0], up[1]) / 1000;
    if (per < 1e-4) return {};
    const u = [up[0] / (per * 1000), up[1] / (per * 1000)];
    const ids = PL.descendants(A.state.plan, w.id);
    const keys = ids.map((id) => 'b:' + id).concat(A.state.plan.tables.filter((t) => ids.includes(t.on) || t.on === w.id).map((t) => 't:' + t.id));
    const fh = A.fhOf(w.b);
    let last = null;
    drag = { type: 'raise', handle: true, commit: () => {
      if (!last) { A.rebuild(); A.redraw(); return; }
      A.change((p) => {
        const bb = p.blocks.find((x) => x.id === w.id);
        if (last.floors) { bb.floors = last.floors; delete bb.h; } else { delete bb.floors; bb.h = last.h; }
        if (bb.m) delete bb.m.h;
        if (!w.own) bb.how = 'finger';
      });
    } };
    return { tap: () => toast('Drag the arrow to set the height.'), move: (p) => {
      const dpx = (p[0] - start[0]) * u[0] + (p[1] - start[1]) * u[1];
      let hh = w.h + dpx / per;
      const step = gridStep(per);
      hh = Math.max(50, Math.round(hh / step) * step);
      let floors = null;
      if (w.k.floors) { const n = Math.round(hh / fh); if (n >= 1 && Math.abs(hh - n * fh) < Math.max(150, 18 / per)) { hh = n * fh; floors = n; } }
      const L = liveBlock(w, (bb) => { if (floors) { bb.floors = floors; delete bb.h; } else { delete bb.floors; bb.h = hh; } });
      SC.rebuildBlock(L.w2);
      SC.shift(keys, 0, 0, hh - w.h);
      if (!last || last.floors !== floors) buzz(floors ? 12 : 0);
      last = { h: hh, floors };
      drag.at = [w.c[0], w.c[1], w.z0 + hh];
      drag.tag = [U.mm(hh) + ' high' + (floors ? ' · ' + (floors === 1 ? 'G' : 'G+' + (floors - 1)) : '')];
      place();
    } };
  }
  /* angles a block or a table may click to: the walls of what it stands on, square to them, south */
  function angleSnaps(P, extra) {
    const out = [0, 90, 180, 270];
    if (P) for (const e of edgesOf(P.inner || P.poly)) { const a = G.angDeg(e.d); for (let k = 0; k < 4; k++) out.push(a + 90 * k); }
    return out.concat(extra || []);
  }
  // corner: the corner the handle stands off (from a low view the thing turns as that corner goes with the finger)
  function turnDrag(w, start, corner) {
    const z = topZ(w), c = w.c, R = corner ? { s: start, p: [corner[0], corner[1], z] } : null;
    const g0 = under(start[0], start[1], z, R);
    if (!g0) return {};
    const ids = [w.id].concat(PL.descendants(A.state.plan, w.id));
    const keys = ids.map((id) => 'b:' + id).concat(A.state.plan.tables.filter((t) => ids.includes(t.on)).map((t) => 't:' + t.id));
    const a0 = Math.atan2(g0[1] - c[1], g0[0] - c[0]);
    const P = w.parent ? A.block(w.parent) : A.state.res.W.house && A.state.res.W.house.id !== w.id ? A.state.res.W.house : null;
    const base = G.angDeg(G.edge(w.poly, 0).d);
    const snaps = angleSnaps(P);
    let last = 0, stopped = '';
    const fit0 = !PL.misfit(A.state.res.W, w);
    drag = { type: 'turn', handle: true, commit: () => {
      if (last) A.change((p) => PL.turnBy(p, ids, c, (last * Math.PI) / 180));
      else { A.rebuild(); A.redraw(); }
      // 6.14.2: where the knob was held back, the card says so
      if (stopped) RP.build.say(w, stopped, 'turn');
    } };
    return { tap: () => toast('Drag the handle to rotate.'), move: (p) => {
      const q = under(p[0], p[1], z, R);
      if (!q) return;
      let d = ((Math.atan2(q[1] - c[1], q[0] - c[0]) - a0) * 180) / Math.PI;
      d = G.norm180(d);
      let snapped = false;
      for (const s of snaps) { const want = G.norm180(s - base); if (Math.abs(G.norm180(d - want)) < 4) { d = want; snapped = true; break; } }
      if (!snapped) d = Math.round(d);
      // 6.14.1: an angle at which it would no longer fit is not taken: it stays at the last one that fits
      if (fit0 && d !== last) {
        const p2 = PL.clone(A.state.plan);
        PL.turnBy(p2, ids, c, (d * Math.PI) / 180);
        const W2 = PL.world(p2, A.S), bad = PL.misfit(W2, W2.by.get(w.id));
        if (bad) { stopped = (last ? 'Rotated ' + (last > 0 ? '+' : '') + Math.round(last) + '°' : 'Not rotated') + '. Does not fit at ' + (d > 0 ? '+' : '') + Math.round(d) + '°: ' + PL.misfitText(bad, { short: true }) + '.'; drag.at = [c[0], c[1], z]; drag.tag = ['Rotated ' + (last > 0 ? '+' : '') + Math.round(last) + '° · ' + Math.round(d) + '° does not fit: ' + PL.misfitText(bad, { short: true })]; place(); return; }
      }
      if (snapped && d !== last) buzz(6);
      last = d;
      stopped = '';
      SC.shift(keys, 0, 0, 0, (d * Math.PI) / 180, c);
      drag.at = [c[0], c[1], z]; drag.tag = ['Rotated ' + (d > 0 ? '+' : '') + Math.round(d) + '°' + (snapped ? ', square to a wall' : '')];
      place();
    } };
  }
  function tableTurn(g, start, corner) {
    const z = g.base + (g.back0 || 0), c = [g.t.cx, g.t.cy], R = corner ? { s: start, p: [corner[0], corner[1], z] } : null;
    const g0 = under(start[0], start[1], z, R);
    if (!g0) return {};
    const st = A.state, W = st.res.W;
    const a0 = Math.atan2(g0[1] - c[1], g0[0] - c[0]);
    const snaps = angleSnaps(g.surf, [W.faces - 180, W.faces - 90, W.faces, W.faces + 90]);
    let last = 0, fit = g.fit;
    drag = { type: 'tturn', handle: true, commit: () => {
      if (!last) { A.rebuild(); A.redraw(); return; }
      if (!fit.ok && g.fit.ok) { A.rebuild(); RP.build.say({ id: g.id }, fit.why + '. Rotation unchanged.'); return; }
      A.change((p) => { const t = p.tables.find((x) => x.id === g.id); t.az = Math.round(G.norm360((t.az || 0) + last) * 10) / 10; if (t.ours !== false) RP.solar.lock(p, t, 'pos'); });
    } };
    return { tap: () => toast('Drag the handle to rotate the table.'), move: (p) => {
      const q = under(p[0], p[1], z, R);
      if (!q) return;
      let d = G.norm180(((Math.atan2(q[1] - c[1], q[0] - c[0]) - a0) * 180) / Math.PI);
      let snapped = false;
      for (const s of snaps) { const want = G.norm180(s - (g.t.az || 0)); if (Math.abs(G.norm180(d - want)) < 4) { d = want; snapped = true; break; } }
      if (!snapped) d = Math.round(d);
      if (snapped && d !== last) buzz(6);
      last = d;
      const t2 = Object.assign({}, g.t, { az: G.norm360((g.t.az || 0) + d) });
      const g2 = SO.shape(st.plan, t2, W);
      fit = g.ours ? SO.fits(st.plan, g2, W, A.S, st.res.tables.filter((o) => o.ours && o !== g)) : { ok: true };
      SC.mark([{ poly: g2.foot, z: g2.base, color: fit.ok ? 'ok' : 'bad', fill: true }]);
      SC.shift(['t:' + g.id], 0, 0, (fit.dz || 0) - (g.dz || 0), (d * Math.PI) / 180, c);
      drag.at = [c[0], c[1], z]; drag.bad = !fit.ok;
      drag.tag = fit.ok ? ['Azimuth ' + Math.round(g2.facing) + '° ' + RP.sun.compass(g2.facing)] : [fit.why];
      place();
    } };
  }
  function cornerDrag(w, i, start) {
    const z = topZ(w), v0 = G.ccw(w.b.pts)[i], R = v0 ? { s: start, p: [v0[0], v0[1], z] } : null;
    const P = w.parent ? A.block(w.parent) : null;
    const axis = P ? G.edge(P.inner, 0).d : [1, 0];
    let last = null;
    const fit0 = !PL.misfit(A.state.res.W, w);
    corner = i;
    drag = { type: 'corner', handle: true, commit: () => {
      if (!last) { A.redraw(); return; }
      A.change((p) => {
        const b = p.blocks.find((x) => x.id === w.id);
        const n = b.pts.length, old = b.pts.map((q) => q.slice());
        b.pts = last;
        if (b.m) { delete b.m['e' + i]; delete b.m['e' + ((i + n - 1) % n)]; }
        if (w.k.room) PL.followWalls(p, b.id, old);
      });
    } };
    return {
      tap: () => { corner = corner === i ? i : i; A.redraw(); },
      move: (p) => {
        const q = under(p[0], p[1], z, R);
        if (!q) return;
        const k = SC.pxPerMm(q[0], q[1], z), step = gridStep(k);
        const pts = G.ccw(w.b.pts).map((v) => v.slice());
        const n = pts.length, prev = pts[(i + n - 1) % n], next = pts[(i + 1) % n];
        let x = q[0], y = q[1];
        // square to the walls: the corner lines up with its neighbours along the axes of the roof
        const nx = [-axis[1], axis[0]];
        const loc = (v) => [v[0] * axis[0] + v[1] * axis[1], v[0] * nx[0] + v[1] * nx[1]];
        const L = loc([x, y]), done = [false, false];
        const tol = Math.min(600, 14 / Math.max(1e-4, k));
        for (const o of [prev, next]) { const lo = loc(o); for (const j of [0, 1]) if (!done[j] && Math.abs(L[j] - lo[j]) < tol) { L[j] = lo[j]; done[j] = true; } }
        for (const j of [0, 1]) if (!done[j]) L[j] = Math.round(L[j] / step) * step;
        x = axis[0] * L[0] + nx[0] * L[1]; y = axis[1] * L[0] + nx[1] * L[1];
        pts[i] = [Math.round(x), Math.round(y)];
        if (G.selfCrosses(pts) || Math.abs(G.area(pts)) < 1e4) return;
        const Lb = liveBlock(w, (b) => { b.pts = pts; });
        // 6.14.1: a corner is not taken where the thing would no longer fit
        const bad = fit0 ? PL.misfit(Lb.W, Lb.w2) : null;
        if (bad) { drag.tag = ['Stops at ' + PL.misfitText(bad, { short: true })]; place(); return; }
        SC.rebuildBlock(Lb.w2);
        last = pts;
        drag.at = [x, y, z];
        drag.tag = [U.mm(Math.hypot(x - prev[0], y - prev[1])) + ' · ' + U.mm(Math.hypot(x - next[0], y - next[1]))];
        place();
      },
    };
  }
  function addCorner(w, i) {
    A.change((p) => {
      const b = p.blocks.find((x) => x.id === w.id);
      const pts = G.ccw(b.pts), n = pts.length, a = pts[i], c = pts[(i + 1) % n];
      pts.splice(i + 1, 0, [Math.round((a[0] + c[0]) / 2), Math.round((a[1] + c[1]) / 2)]);
      b.pts = pts;
      if (b.m) { const m = {}; for (const k of Object.keys(b.m)) { const mm = /^e(\d+)$/.exec(k); if (!mm) m[k] = b.m[k]; else { const j = +mm[1]; if (j < i) m[k] = 1; else if (j > i) m['e' + (j + 1)] = 1; } } b.m = m; }
      // the two halves of the wall keep its parapet and its chajja
      for (const arr of [b.par && b.par.hs, b.par && b.par.ts, b.par && b.par.ks, b.ch && b.ch.es, b.ch && b.ch.pe]) if (Array.isArray(arr) && arr.length === n) arr.splice(i + 1, 0, arr[i]);
      // 6.11: a section of the roof edge on a wall after the new corner counts one wall on; on the wall split, it stays
      // on the first half (its distance from the corner is kept)
      if (b.par && Array.isArray(b.par.secs)) for (const x of b.par.secs) if (x.i > i) x.i += 1;
    });
    corner = i + 1;
    buzz(10);
  }
  E.removeCorner = function (w, i) {
    if (!w.b.pts || w.b.pts.length <= 3) { toast('A shape requires at least three corners.'); return; }
    A.change((p) => {
      const b = p.blocks.find((x) => x.id === w.id);
      const pts = G.ccw(b.pts), n0 = pts.length;
      pts.splice(i, 1);
      b.pts = pts;
      for (const arr of [b.par && b.par.hs, b.par && b.par.ts, b.par && b.par.ks, b.ch && b.ch.es, b.ch && b.ch.pe]) if (Array.isArray(arr) && arr.length === n0) arr.splice(i, 1);
      // 6.11: the sections of the two walls that meet at the removed corner go; the others keep their wall
      if (b.par && Array.isArray(b.par.secs)) { b.par.secs = b.par.secs.filter((x) => x.i !== i && x.i !== (i + n0 - 1) % n0).map((x) => Object.assign({}, x, { i: x.i > i ? x.i - 1 : x.i })); if (!b.par.secs.length) delete b.par.secs; }
      if (b.m) b.m = Object.fromEntries(Object.entries(b.m).filter(([k]) => !/^e\d+$/.test(k)));
    });
    corner = null;
  };
  function typeEdge(w, i, run) {
    const e = G.edge(G.ccw(w.b.pts), i), z = w.z1 != null ? w.z1 : w.base + (w.h || 0);
    const fits = RP.build.fitCheck(w, Math.round(e.len), (b, p, v) => { const old = b.pts.map((q) => q.slice()); PL.wallTo(b, i, v); if (w.k.room) PL.followWalls(p, b.id, old); });
    RP.ui.pad({ run: run && run.then ? run : null, known: RP.build.known(w, 'e' + i), dim: { a: [e.a[0], e.a[1], z], b: [e.b[0], e.b[1], z] }, title: PL.wallName(w, i).replace(/^./, (c) => c.toUpperCase()) + ' of ' + PL.theName(w.label), sub: (w.ins ? 'Inside the parapet. ' : '') + 'The adjoining wall is adjusted.', value: Math.round(e.len), min: 50, max: 300000,
      // (7.0.0: a slanted roof keeps its other three sides and its diagonal: a length that does not meet them is refused)
      check: (v) => (v != null && isFinite(v) && v !== Math.round(e.len) && PL.wallWhy(w.b, i, v)) || fits(v),
      onDone: (v, how) => {
      A.change((p) => {
        const b = p.blocks.find((x) => x.id === w.id), old = b.pts.map((q) => q.slice());
        if (!PL.wallTo(b, i, v)) return;
        b.m = Object.assign({}, b.m || {}, { ['e' + i]: 1 }, PL.isRect(b.pts) ? { ['e' + ((i + 2) % 4)]: 1 } : {});
        if (w.k.room) PL.followWalls(p, b.id, old);
      });
      if (run && run.then) RP.ui.later(run.then, 120);
    } });
  }
  E.typeEdge = typeEdge;
  E.setCorner = (i) => { corner = i; };
})(typeof globalThis !== 'undefined' ? globalThis : this);

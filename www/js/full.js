/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved.
   Developed by Shravan Chaudhary for ST Green Energy, Agra. Proprietary software:
   not for copying or redistribution without his written permission. */
/* 7.0.0: Full view, and the controls over the 3D view that leave when they are not needed (Bharat, 27 Dec 2026: "One button, in the same place in
   every tab, hides everything except the 3D view and a small button to come back. Objects can still be selected and moved in it. While building,
   controls fold away when not needed. Never make the 3D view smaller than it is today.").
   - The button stands in the top right corner of the view, in every tab, with the tray raised or lowered. In Full view the same corner holds the
     button back; the phone's Back key does the same. On the phone the bars of Android leave too (MainActivity, fullView).
   - In Full view a thing is selected, moved, turned and stretched as before: the handles and the distances are drawn over the model (edit.js). Its card
     is not opened: it stands there when Full view is left. After a change an Undo stands at the foot for 6 s, as the bar with Undo is not there.
     A number tapped on the model opens the number pad, which needs the place of the tray: Full view waits for it and comes back when it closes.
     What asks for a card, a tab or a tool (a line of a list, a mode) ends it.
   - While a finger moves the view or a thing, the controls over the view are clear, but the compass and the Turn pad under that finger. */
(function (root) {
  const RP = root.RP, F = (RP.full = {});
  const $ = (id) => document.getElementById(id);
  let on = false, waits = false, waitT = 0, btn = null, undo = null, undoT = 0, steps = 0;

  F.on = () => on;
  /* the view takes the window it has now: as the tray does when it is lowered or raised (app.js, trayTo) */
  function windowNow(a0, h0) {
    RP.scene.resize();
    RP.cam.window(a0, h0);
    RP.app.edges();
  }
  F.to = function (v, o) {
    v = !!v; o = o || {};
    if (!o.keep) { waits = false; clearTimeout(waitT); }
    if (v === on) return;
    const st = RP.app.state, there = st.screen === 'edit';
    if (v && !there) return;
    const s0 = RP.scene.size(), a0 = s0[1] > 1 ? s0[0] / s0[1] : 0;
    on = st.full = v;
    steps = st.undo.length;
    $('edit').classList.toggle('full', v);
    undoOff(); draw();
    phone(v);
    if (!there) return;
    windowNow(a0, s0[1]);
    if (!o.quiet) RP.edit.refresh();
  };
  // a card, a tab or a tool is asked for: it is in the tray, so Full view ends
  F.leave = () => { if (on || waits) F.to(false, { quiet: true }); };
  /* the number pad stands where the tray and the tabs are */
  F.wait = function () { clearTimeout(waitT); if (!on) return waits; F.to(false, { quiet: true, keep: true }); waits = true; return true; };
  // (a moment later: in a run of numbers the next pad opens at once)
  F.again = function () { clearTimeout(waitT); if (!waits) return; waitT = setTimeout(() => { if (!waits) return; waits = false; if (!RP.ui.sheetOpen() && !RP.app.state.mode) F.to(true); }, 160); };
  /* the bars of the phone. When they have gone the page is higher: a view that stands where 3D or Plan put it is fitted to that window too */
  function phone(v) {
    const n = root.RoofNative;
    if (!n || !n.fullView) return;
    try { n.fullView(v); } catch (e) { return; /* an older shell */ }
    const s = RP.scene.size(), a = s[1] > 1 ? s[0] / s[1] : 0, end = performance.now() + 1200;
    const seen = () => { if (performance.now() > end) { root.removeEventListener('resize', seen); return; } setTimeout(() => { if (RP.app.state.screen === 'edit' && RP.cam.atFit()) windowNow(a, s[1]); }, 60); };
    root.addEventListener('resize', seen);
    setTimeout(() => root.removeEventListener('resize', seen), 1300);
  }

  /* called with every redraw of the screen (app.js): a change made in Full view can be taken back there */
  F.draw = function () {
    if (!on) return;
    const n = RP.app.state.undo.length;
    if (n > steps) { undo.hidden = false; clearTimeout(undoT); undoT = setTimeout(undoOff, 6000); }
    else if (n < steps) undoOff();
    steps = n;
  };
  function undoOff() { clearTimeout(undoT); if (undo) undo.hidden = true; }
  function draw() {
    btn.innerHTML = RP.ui.icon(on ? 'unfull' : 'full', 24);
    btn.setAttribute('aria-label', on ? 'Exit full view' : 'Full view');
  }

  /* ---------- the controls leave while a finger moves something ---------- */
  function hush(view) {
    const edit = $('edit'), down = new Map();
    let t = 0;
    const lift = (e) => { down.delete(e.pointerId); if (!down.size) { clearTimeout(t); t = setTimeout(() => edit.classList.remove('hush'), 320); } };
    view.addEventListener('pointerdown', (e) => { down.set(e.pointerId, [e.clientX, e.clientY]); }, { capture: true, passive: true });
    view.addEventListener('pointermove', (e) => {
      const a = down.get(e.pointerId);
      // (more than a finger's wobble in a tap: edit.js, SLOP)
      if (!a || Math.hypot(e.clientX - a[0], e.clientY - a[1]) < 14) return;
      clearTimeout(t);
      edit.classList.add('hush');
    }, { capture: true, passive: true });
    for (const k of ['pointerup', 'pointercancel']) root.addEventListener(k, lift, { capture: true, passive: true });
  }

  F.init = function () {
    const h = RP.ui.h, view = $('view');
    btn = h('button', { class: 'fullb', id: 'btnFull', onclick: () => F.to(!on) });
    undo = h('button', { class: 'fullu', id: 'fullUndo', hidden: true, onclick: () => RP.app.undo() }, RP.ui.ic('undo', 20), h('span', { text: 'Undo' }));
    view.append(btn, undo);
    draw(); hush(view);
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);

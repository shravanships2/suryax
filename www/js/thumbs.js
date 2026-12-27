// SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved.
/* 6.17.1: each kind of object by a picture of its own 3D model (the ninth paper, section 4; board 11). The Add sheet
   and the tiles of Build showed a kind by an icon typed by hand, and sixteen of those did not read (a water heater as
   an eraser, an AC as a bench). The picture is drawn by the app itself, from the model the 3D view draws: a small plan
   with one object of the kind is made, the scene builds its blocks, and they are drawn alone, off the screen
   (RP.scene.thumbOf). So a model that changes (6.17.2) changes its picture with no file to make again.
   A picture is made when it is first asked for, one in a frame, kept while the app runs and in the phone's storage
   for the version that made it; until it is there, and where the 3D view is not, the kind's icon stands in its place.
   RP.thumbs.el(kind, size) gives the element; RP.thumbs.warm() makes all of them in the background. */
(function (root) {
  const RP = root.RP, PL = RP.plan, G = RP.geo;
  const TH = (RP.thumbs = {});
  const PX = 168;                       // drawn at this size; shown at 64 px or less, on a screen up to 2.6 times as fine
  const STORE = 'suryax.thumbs';
  // the kinds of the Add sheet that are not a kind of block: each named with the blocks it is made of
  const ALSO = ['nmumty', 'gate1', 'gate2', 'palm'].concat(Object.keys(PL.PRESETS));   // 6.18.2: a preset by its own picture; 7.0.0: the coconut palm, a tree by its form
  const ICON = { palm: 'tree', nmumty: 'house', gate1: 'gate', gate2: 'gate', table: 'table', theirs: 'panel' };
  const cache = new Map();              // kind: a data URL, or null where it cannot be drawn
  const asked = new Map();              // kind: the elements waiting for it
  let queue = [], running = false, loaded = false, stamp = '';
  /* 6.18.2: no picture while a finger is on the screen, nor within 1.2 s of a touch. Drawing one holds the app for
     up to a second on a slow phone: begun between a finger's touch and its lift, it turns a tap into a hold (build
     154: a tap on a + of Add or remove panels did nothing while the pictures were still being made). */
  let fingers = 0, touched = 0;
  const QUIET = 1200;
  if (root.addEventListener) {
    const opt = { capture: true, passive: true };
    const count = (e) => { fingers = e.touches ? e.touches.length : 0; touched = Date.now(); };
    for (const ev of ['touchstart', 'touchend', 'touchcancel']) root.addEventListener(ev, count, opt);
    root.addEventListener('pointerdown', () => { touched = Date.now(); }, opt);
    root.addEventListener('pointerup', () => { touched = Date.now(); }, opt);
  }
  TH.quiet = () => fingers > 0 || Date.now() - touched < QUIET;
  const S = () => RP.app.S;

  TH.kinds = () => Object.keys(PL.KINDS).concat(ALSO);
  TH.iconOf = (kind) => ICON[kind] || (PL.KINDS[kind] && PL.KINDS[kind].icon) || 'cube';
  // what is kept belongs to the models that made it: the version of the app, the look and the quality of the 3D view
  // (6.17.2: Fast draws a tree with its plain crown)
  const stampNow = () => { const v = (RP.app.state && RP.app.state.version) || {}; return [v.version || 'dev', v.build || 0, PX, S().quality === 'fast' ? 'fast' : 'leaves'].join('|'); };
  function load() {
    if (loaded) return;
    loaded = true;
    stamp = stampNow();
    try {
      const q = JSON.parse(root.localStorage.getItem(STORE) || 'null');
      if (q && q.stamp === stamp && q.pics) for (const k of Object.keys(q.pics)) cache.set(k, q.pics[k]);
    } catch (e) { /* nothing kept, or storage closed: the pictures are made again */ }
  }
  // 6.17.2: kept every 1.5 s while they are drawn, not only after the last one: the app may be closed in between
  // (the emulator's check closes it after each picture, and drew all of them again on every screen)
  let saveT = null;
  function saveSoon() {
    if (saveT) return;
    saveT = setTimeout(() => {
      saveT = null;
      const pics = {};
      for (const [k, v] of cache) if (v) pics[k] = v;
      try { root.localStorage.setItem(STORE, JSON.stringify({ stamp, pics })); } catch (e) { /* storage full or closed: kept while the app runs */ }
    }, 1500);
  }

  /* the small plan of a kind: a house, the object on its roof, beside it or on its wall. Returns the site and the ids
     of the blocks to draw, with the camera's angle where the usual one hides the object. */
  function sceneOf(kind) {
    const K = PL.KINDS, st = S();
    const pre = PL.PRESETS[kind];
    const k = K[pre ? pre.kind : kind === 'nmumty' ? 'neighbour' : kind === 'palm' ? 'tree' : /^gate[12]$/.test(kind) ? 'gate' : kind];
    if (!k) return null;
    const small = k.wall || kind === 'floor' || kind === 'part';
    const p = PL.newPlan(st, small ? { l: 4200, w: 3600, floors: 1, faces: 180, measured: true } : { l: 14000, w: 14000, floors: 1, faces: 180, measured: true });
    const H = p.blocks[0], c = G.centroid(H.pts);
    p.site.open = true;
    const ids = [];
    const push = (b) => { p.blocks.push(b); ids.push(b.id); return b; };
    let opt = {};
    if (kind === 'house') { H.pts = G.round(G.rect(0, 0, 7000, 9000, 0)); H.floors = 2; H.par = { h: st.parapetH || 900, t: st.parapetT || 150 }; ids.push(H.id); }
    else if (kind === 'floor') { H.par = null; ids.push(H.id); const f = PL.makeBlock(p, 'floor', c, { on: H.id }); f.pts = H.pts.map((v) => v.slice()); f.par = { h: st.parapetH || 900, t: st.parapetT || 150 }; push(f); }
    else if (kind === 'part') { H.par = { h: st.parapetH || 900, t: st.parapetT || 150 }; ids.push(H.id); push(PL.makeBlock(p, 'part', [c[0] - 900, c[1] + 600], { on: H.id, l: 2200, w: 2200 })); }
    else if (k.wall) {
      // on the front wall of a small house; the house is drawn with it, so that a chajja or a balcony reads as one
      const e = G.edge(G.ccw(H.pts), 0), gate = k === K.gate, leaves = kind === 'gate1' ? 1 : 2;
      const b = PL.makeBlock(p, gate ? 'gate' : kind, c, { on: H.id });
      b.att = 1;
      b.pts = PL.wallPts(G.ccw(H.pts), 0, e.len / 2, gate ? (leaves === 1 ? 1000 : 3000) : Math.min(k.l, e.len - 600), k.w);
      if (gate) { b.leaves = leaves; b.lift = 0; b.h = k.h; }
      else if (kind === 'balcony') { H.floors = 2; b.lift = Math.max(0, PL.floorHOf(H, st) - b.h); b.par = { h: k.rail, t: 115, hs: [0, null, null, null] }; }
      else b.lift = k.lift || 2100;
      if (!gate) ids.push(H.id);
      push(b);
      // fitted to the chajja or the balcony, with the wall it hangs on round it
      opt = gate ? { yaw: -24, pitch: 14 } : { yaw: -38, pitch: 16, focus: [b.id], margin: kind === 'balcony' ? 0.22 : 0.3 };
    } else if (k.group === 'around') {
      // beside the house, alone
      const real = kind === 'nmumty' ? 'neighbour' : kind === 'palm' ? 'tree' : kind;
      const b = PL.makeBlock(p, real, [c[0] + 40000, c[1]], real === 'neighbour' ? { l: 7000, w: 9000, floors: 2 } : {});
      if (real === 'neighbour') { b.how = 'floors'; b.par = { h: st.parapetH || 900, t: st.parapetT || 150 }; }
      if (kind === 'palm') { b.form = 'palm'; b.h = 9000; b.trunk = Math.round(9000 * PL.TREES.palm.trunk); b.d = 4000; }
      push(b);
      if (kind === 'nmumty') {
        const bc = G.centroid(b.pts), m = push(PL.makeBlock(p, 'mumty', [bc[0] - 1800, bc[1] + 2600], { on: b.id }));
        push(PL.makeBlock(p, 'tank', G.centroid(m.pts), { on: m.id }));
      }
      if (real === 'tower' || real === 'pole' || real === 'ohtank' || real === 'powerline') opt = { pitch: 12 };
    } else {
      // on the roof, alone
      // (an antenna mast is a thin thing: its picture is of a short, stout one, so that it reads at 36 px)
      push(PL.makeBlock(p, pre ? pre.kind : kind, c, Object.assign({ on: H.id }, pre ? { l: pre.l, w: pre.w, h: pre.h } : kind === 'mast' ? { d: 90, h: 2000 } : {})));
      if (k.shape === 'zone' || k.shape === 'hole' || kind === 'outlet') opt = { pitch: 42 };
    }
    const W = PL.world(p, st);
    return { W, ids: ids.filter((id) => W.by.get(id)), opt };
  }
  function draw(kind) {
    let url = null;
    try {
      const q = sceneOf(kind), cv = q && q.ids.length ? RP.scene.thumbOf(q.W, q.ids, PX, q.opt) : null;
      if (cv) url = cv.toDataURL('image/png');
    } catch (e) { console.log('ROOFAPP error thumb ' + kind + ' ' + (e && e.stack)); }
    return url;
  }
  function fill(el, url) {
    if (!url || !el.isConnected) return;
    const img = document.createElement('img');
    img.alt = '';
    img.src = url;
    img.width = img.height = Number(el.dataset.size) || 48;
    el.textContent = '';
    el.appendChild(img);
    el.classList.add('pic');
  }
  function step() {
    if (!queue.length) { running = false; return; }
    const SC = RP.scene;
    // not while the 3D view is busy with a picture of its own, a film or a layout
    if (!SC.ok || SC.lost || (RP.app.state && RP.app.state.busy) || (RP.video && RP.video.busy && RP.video.busy())) { setTimeout(step, 400); return; }
    // nor while the person is at work on the screen, nor while the view moves by itself
    if (TH.quiet() || (RP.cam && RP.cam.gliding && RP.cam.gliding())) { setTimeout(step, 300); return; }
    const kind = queue.shift();
    if (!cache.has(kind)) { const url = draw(kind); cache.set(kind, url); if (url) saveSoon(); }
    const url = cache.get(kind);
    for (const el of asked.get(kind) || []) fill(el, url);
    asked.delete(kind);
    // 6.17.2: a pause after each picture, so that the screen answers a touch in between on a slow phone
    (root.requestAnimationFrame || setTimeout)(() => setTimeout(step, 120));
  }
  function want(kind, el) {
    if (el) { if (!asked.has(kind)) asked.set(kind, []); asked.get(kind).push(el); }
    if (!queue.includes(kind)) queue.push(kind);
    if (!running) { running = true; setTimeout(step, 60); }
  }
  /* the picture of a kind as an element, size px square: the picture where it is made, else the kind's icon now and the
     picture in its place as soon as it is drawn */
  TH.el = function (kind, size) {
    load();
    const s = size || 48, el = document.createElement('span');
    el.className = 'th';
    el.dataset.kind = kind;
    el.dataset.size = s;
    el.style.width = el.style.height = s + 'px';
    const flat = ICON[kind] && !PL.KINDS[kind] && !ALSO.includes(kind);    // proposed and existing panels: an icon, no picture
    if (!flat && cache.get(kind)) { fill0(el, cache.get(kind), s); return el; }
    el.innerHTML = RP.ui.icon(TH.iconOf(kind), Math.round(s * (flat ? 0.62 : 0.5)));
    if (!flat && !cache.has(kind) && RP.scene && RP.scene.ok) want(kind, el);
    return el;
  };
  function fill0(el, url, s) {
    const img = document.createElement('img');
    img.alt = '';
    img.src = url;
    img.width = img.height = s;
    el.appendChild(img);
    el.classList.add('pic');
  }
  /* every picture, in the background, a little after a plan is open: the Add sheet then opens with all of them */
  TH.warm = function () {
    load();
    if (!RP.scene || !RP.scene.ok) return;
    for (const k of TH.kinds()) if (!cache.has(k) && k !== 'table' && k !== 'theirs') want(k, null);
  };
  TH.has = (kind) => { load(); return !!cache.get(kind); };
  /* 6.18.2, build 158, for the checks (thumbprobe=1 on the link: the emulator's check): two pictures drawn one after
     the other and thrown away, and what is left of the first when the second begins (SC.thumbProbe), said to the log.
     On a browser that empties a picture by a clear: before more than 0, clear 0, plain 0, quad 0. */
  TH.probe = function () {
    const SC = RP.scene;
    if (!SC || !SC.ok || SC.lost) return null;
    draw('cooler');
    SC.thumbProbe = true;
    draw('vent');
    const r = SC.thumbProbe === true ? null : SC.thumbProbe;
    SC.thumbProbe = null;
    console.log('ROOFAPP thumbprobe ' + JSON.stringify(r));
    return r;
  };
  TH.pending = () => queue.length;
  // for the checks: made again from nothing
  TH.reset = function () { cache.clear(); queue = []; asked.clear(); try { root.localStorage.removeItem(STORE); } catch (e) { /* closed */ } };
})(typeof globalThis !== 'undefined' ? globalThis : this);

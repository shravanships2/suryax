/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved.
   Developed by Shravan Chaudhary for ST Green Energy, Agra. Proprietary software:
   not for copying or redistribution without his written permission. */
/* 6.8: the Electrical tab: the Electrical layout, laid by hand (engine/elec.js). Optional on a plan: the plan's
   menu, This plan, Electrical layout, switches it on and off; off, there is no tab and no page in the PDF.
   The person places every part and taps every turn of every cable. Bharat, 9 Dec (18:49): "we decide it according
   to use not by the computer ... we are the one who put this not the app"; (22:46) "first let me try and use this
   electrical tab". The app joins each tap to the one before along the building, measures, and says the way in
   words; where it cannot join two taps simply, it says so and the person adds a point, Through the wall, or a
   typed run.
   6.9 (Bharat, 10 Dec: "what will be better for the cables view"): Inside view (a storey cut open from above),
   Wall view (one wall flat, square on, to scale), a cable picked drawn bold with the others faint and the view on its
   whole route (Show the route), length tags on the view, the duct as a way down. */
(function (root) {
  const RP = root.RP, A = RP.app, U = RP.units, EL = RP.elec;
  const { h, icon, ic, sheet, toast, pick, pad } = RP.ui;
  const X = (RP.elecui = {});
  const cell = (label, value, onclick, cls) => h('button', { class: 'cd' + (cls ? ' ' + cls : ''), onclick }, h('small', { text: label }), typeof value === 'string' ? h('b', { text: value }) : value);
  const ICON = { inverter: 'bolt', meter: 'list', pit: 'target', dc: 'bolt', ac: 'bolt', earth: 'target', la: 'bolt' };
  const m1 = (mm) => (Math.round(mm / 100) / 10).toFixed(1) + ' m';

  /* a change to the layout, with undo; the layout made first when there is none */
  const setElec = (fn) => A.change((p) => { if (!p.elec) p.elec = EL.make(); fn(p.elec, p); }, { keepPanels: true });
  const cableRec = (E, id) => { if (!E.cables) E.cables = []; let c = E.cables.find((x) => x.id === id); if (!c) { c = { id, pts: [], laid: false }; E.cables.push(c); } return c; };
  const partRec = (E, id) => (E.parts || []).find((x) => x.id === id);
  const layout = () => (A.state.res && A.state.res.elec) || null;
  const partOf = (id) => { const E = layout(); return E ? E.parts.find((x) => x.id === id) : null; };
  const cableOf = (id) => { const E = layout(); return E ? E.cables.find((x) => x.id === id) : null; };

  /* names */
  X.partName = (P) => (P.kind === 'inverter' ? 'Inverter' : P.kind === 'meter' ? 'Meter board' : 'Earthing pit ' + P.id.replace('pit', ''));
  const partSub = (P) => (P.kind === 'pit' ? 'For the ' + EL.PITS[P.for].toLowerCase() : P.kind === 'meter' ? 'Where the AC cable ends' : 'With its DCDB and ACDB');
  /* where a part is, short, for its tile: "G+1, wall 1, outside" */
  function shortWhere(P) {
    if (!P.at || P.gone) return 'Not placed';
    if (P.at.on === 'ground') return 'On the ground';
    const E = layout(), w = A.state.res.W.by.get(P.at.on);
    if (!w || P.at.wall == null) return 'On the roof';
    const f = E.J.floorOf(w, P.at.z);
    return (f.n < 0 ? 'Roof' : f.word) + ', wall ' + (P.at.wall + 1) + (w.id === A.state.res.W.house.id ? '' : ' of ' + RP.plan.theName(w.label)) + ', ' + (P.at.side === 'in' ? 'inside' : 'outside');
  }
  function cableState(c) {
    if (c.state === 'wait') return { t: 'Place its ends', cls: 'k' };
    if (c.state === 'open') return { t: 'Not laid', cls: 'gold' };
    if (c.state === 'laying') return { t: 'Laying · ' + m1(c.L), cls: 'gold' };
    if (c.state === 'need') return { t: 'Check this cable', cls: 'r' };
    return { t: m1(c.L) + ' · ' + c.order + ' m to order', cls: 'dark' };
  }

  /* ---------- the switch (the plan's menu, This plan) ---------- */
  X.on = () => !!(A.state.plan && EL.of(A.state.plan));
  X.toggle = function () {
    const was = X.on();
    A.change((p) => { if (!p.elec) p.elec = EL.make(); else p.elec.on = !was; }, { keepPanels: true });
    if (!was) { A.setTab('elec'); toast('Electrical layout on. Place the parts, then lay each cable by taps.'); }
    else { if (A.state.tab === 'elec') A.setTab('share'); toast('Electrical layout off: no tab, no page in the PDF. What was laid is kept.'); }
  };

  /* ---------- the tray ---------- */
  X.tray = function (t) {
    const st = A.state, E = layout();
    if (!E) { t.appendChild(h('p', { class: 'hint', text: 'The Electrical layout is off for this plan. The plan\'s menu, This plan, Electrical layout switches it on.' })); return; }
    if (st.mode === 'elec' && st.el) { modeTray(t, E); return; }
    t.appendChild(h('div', { class: 'tlbl', text: 'Parts' }));
    t.appendChild(h('div', { class: 'row tiles sys el' }, E.parts.map((P) => h('button', { class: 'tile' + (P.at && !P.gone ? '' : ' add'), data: { part: P.id }, onclick: () => (P.at && !P.gone ? A.select({ kind: 'part', id: P.id }) : X.place(P.id)) }, ic(ICON[P.kind], 22), h('span', { text: X.partName(P) }), h('small', { text: shortWhere(P) })))));
    t.appendChild(h('div', { class: 'tlbl', text: 'Cables' }));
    t.appendChild(h('div', { class: 'g' }, E.cables.map((c) => {
      const s = cableState(c);
      return h('button', { class: 'kv', data: { cable: c.id }, onclick: () => cableTap(c) },
        h('span', { class: 'k' }, c.name, h('small', { text: c.words + (c.runs > 1 ? ' · ' + c.runs + ' runs' : '') })),
        h('span', { class: 'vv ' + s.cls, text: s.t }));
    })));
    const T0 = E.totals, row = (k, label) => h('div', { class: 'kv' }, h('span', { class: 'k', text: label }), h('span', { class: 'vv dark', data: { total: k }, text: T0[k].order ? T0[k].order + ' m' : 'Not laid' }));
    t.appendChild(h('div', { class: 'tlbl', text: 'Cable to order' }));
    t.appendChild(h('div', { class: 'g' }, row('dc', 'DC'), row('ac', 'AC'), row('la', 'LA'), row('earth', 'Earthing'), row('conduit', 'Conduit')));
    t.appendChild(h('div', { class: 'tlbl', text: 'View' }));
    t.appendChild(viewRow());
    if (st.inside) t.appendChild(storeyRow());
    t.appendChild(h('div', { class: 'row acts2' },
      h('button', { class: 'chip', data: { act: 'pdf' }, onclick: pdfPick }, ic('file', 16), 'Design PDF: ' + (E.show ? 'Included' : 'Not included'))));
    t.appendChild(h('p', { class: 'hint', html: 'Laid by hand: you place every part and tap every turn of every cable; the app joins the taps along the building and measures. The cable to order is ' + E.ruleText + ', for each run (App settings, Electrical layout). <b>Inside view</b> opens a storey from above; <b>Wall view</b> draws one wall to scale.' }));
  };
  /* 6.9: the ways of seeing the layout */
  function viewRow() {
    const st = A.state;
    return h('div', { class: 'row acts2' },
      h('button', { class: 'chip' + (st.seeHouse ? ' sel' : ''), data: { act: 'see' }, onclick: () => X.see(!st.seeHouse) }, ic('eye', 16), 'See-through'),
      h('button', { class: 'chip' + (st.inside ? ' sel' : ''), data: { act: 'inside' }, onclick: () => X.inside(st.inside ? false : null) }, ic('floors', 16), 'Inside view'),
      h('button', { class: 'chip', data: { act: 'wall' }, onclick: () => X.wallView() }, ic('wall', 16), 'Wall view'));
  }
  function storeyRow() {
    const st = A.state;
    return h('div', { class: 'row acts2' }, X.storeys().map((f) => h('button', { class: 'chip' + (st.inside && st.inside.n === f.n ? ' sel' : ''), data: { storey: f.n }, onclick: () => X.inside(f.n), text: f.word })),
      h('span', { class: 'cut', text: 'Cut ' + U.mm(RP.scene.CUT) + ' above the floor' }));
  }
  function pdfPick() {
    const E = layout();
    pick({ title: 'Electrical layout in the design PDF', options: [
      { label: 'Included', sub: 'A page Electrical layout before Notes and approval; page 2 takes the inverter location and the cable lengths.', value: true, on: E.show },
      { label: 'Not included', sub: 'Laid for the team and the cable order only.', value: false, on: !E.show },
    ], onPick: (v) => setElec((x) => { x.show = v; }) });
  }
  X.see = function (on) { A.state.seeHouse = !!on; A.rebuild(); A.redraw(); };

  /* ---------- 6.9: Inside view ---------- */
  X.storeys = () => (A.state.res && A.state.res.W.house ? RP.scene.storeys(A.state.res, A.fhOf(A.state.res.W.house.b)) : []);
  /* the storey to open first: the inverter's, else the top one */
  function storeyOf() {
    const res = A.state.res, E = layout(), H = res.W.house;
    const inv = E && E.parts.find((P) => P.kind === 'inverter' && P.at && !P.gone && P.at.wall != null);
    const w = inv && res.W.by.get(inv.at.on);
    if (w && w.root === H.id) { const f = E.J.floorOf(w, inv.at.z); if (f.n >= 0) return f.n; }
    const list = X.storeys();
    return list.length ? list[list.length - 1].n : 0;
  }
  /* n: a storey, null: the first to open, false: back to the whole house */
  X.inside = function (n) {
    const st = A.state, res = st.res;
    if (!res || !res.W.house) return;
    if (n === false) { if (st.inside) { st.inside = null; A.rebuild(); A.redraw(); } return; }
    const list = X.storeys();
    if (!list.length) { toast('The house has no storey to open.'); return; }
    const want = typeof n === 'number' ? n : storeyOf(), k = list.some((x) => x.n === want) ? want : list[list.length - 1].n;
    const first = !st.inside;
    st.inside = { root: res.W.house.id, n: k };
    A.rebuild(); A.redraw();
    if (first) {
      const H = res.W.house, L = (H.z0 || 0) + k * A.fhOf(H.b), CAM = RP.cam, s = CAM.state();
      CAM.go(CAM.frame([H.bb[0], H.bb[1], L, H.bb[2], H.bb[3], L + RP.scene.CUT], { yaw: s.yaw, pitch: 1.2, margin: 0.06 }));
      toast('Inside view: ' + list.find((x) => x.n === k).word + ' cut open from above. Tap an inside wall to place a part or lay a cable on it.');
    }
  };

  /* the view of the whole layout (the PDF's page, the video's shot): the house from the ground up with every part and
     every run, from outside the wall of the inverter */
  X.pose = function (res, aspect, pitch) {
    const E = res.elec, VW = RP.views, H = res.W.house;
    if (!E || !H) return null;
    const bx = [H.bb[0], H.bb[1], 0, H.bb[2], H.bb[3], H.top + 1500];
    for (const q of E.parts.filter((P) => P.xyz).map((P) => P.xyz).concat(...E.cables.map((c) => (c.legs || []).map((g) => g.to)))) { bx[0] = Math.min(bx[0], q[0] - 600); bx[1] = Math.min(bx[1], q[1] - 600); bx[3] = Math.max(bx[3], q[0] + 600); bx[4] = Math.max(bx[4], q[1] + 600); }
    const iv = E.parts.find((P) => P.kind === 'inverter' && P.at && P.at.wall != null && !P.gone), iw = iv && res.W.by.get(iv.at.on);
    const y0 = iw ? VW.yawTo((([a, b]) => [-a, -b])(E.J.F.wall(iw, iv.at.wall).out)) : null;
    const pose = VW.best(res, { aspect, margin: 0.05, pitch: pitch || 0.58, box: bx, yaws: y0 == null ? undefined : [y0 + 0.55, y0 - 0.55, y0 + 0.9, y0 - 0.9, y0] });
    return pose ? Object.assign(pose, { box: bx }) : null;
  };

  /* ---------- 6.9: Show the route: the view on the whole of one cable ---------- */
  X.follow = function (id) {
    const c = cableOf(id);
    if (!c || !c.legs || !c.legs.length) return;
    const pts = [c.legs[0].from].concat(c.legs.map((g) => g.to)), CAM = RP.cam, s = CAM.state();
    // a cable that goes inside: the house as glass, so the whole of it shows
    if (c.legs.some((g) => g.kind === 'wall-in' || g.kind === 'ceil' || g.kind === 'duct' || g.kind === 'thru') && !A.state.seeHouse && !A.state.inside) X.see(true);
    CAM.go(CAM.frame(null, { points: pts, yaw: s.yaw, pitch: Math.max(0.45, Math.min(1.1, s.pitch)), margin: 0.2 }));
  };

  /* ---------- 6.9: Wall view: one wall flat, square on, to scale ----------
     The face of a wall as the electrician sees it standing in front of it: its floors, its parapet, the gate, every
     part with its height above the floor and its distance from the corner, every run of every cable on that face
     with its length, where a cable goes through the wall or over the parapet. at: a point on a wall (else the
     inverter's wall, else wall 1 of the house). */
  X.wallView = function (at) {
    const res = A.state.res, E = layout();
    if (!E || !res.W.house) return;
    let cur = null, close = true;
    if (at && at.wall != null) cur = { on: at.on, wall: at.wall, side: at.side || 'out' };
    else { const inv = E.parts.find((P) => P.kind === 'inverter' && P.at && !P.gone && P.at.wall != null); cur = inv ? { on: inv.at.on, wall: inv.at.wall, side: inv.at.side } : { on: res.W.house.id, wall: 0, side: 'out' }; }
    const whose = (w) => (w === A.state.res.W.house ? 'the house' : RP.plan.theName(w.label));
    sheet({ title: 'Wall view', tall: true, sub: () => { const w = A.state.res.W.by.get(cur.on); return w ? 'Wall ' + (cur.wall + 1) + ' of ' + whose(w) + ', ' + (cur.side === 'in' ? 'inside' : 'outside') + ', ' + U.mm(layout().J.F.wall(w, cur.wall).L) + ' mm long. Seen from ' + (cur.side === 'in' ? 'inside the room' : 'outside') + ', square on.' : ''; }, content: (api) => {
      const R = layout(), W = A.state.res.W, w = W.by.get(cur.on);
      if (!R || !w) return [h('p', { class: 'hint', text: 'This wall is no longer in the plan.' })];
      const n = w.poly.length, F = EL.onFace(R, W, w, cur.wall, cur.side);
      const cv = h('canvas', { class: 'wallv', data: { wall: cur.wall, side: cur.side, parts: F.parts.length, runs: F.runs.length } });
      const busy = F.parts.length + F.runs.length + F.marks.length > 0;
      drawWall(cv, R, W, w, cur.wall, cur.side, F, close && busy);
      const go = (d) => { cur.wall = (cur.wall + d + n) % n; api.refresh(); };
      const rows = [];
      for (const q of F.parts) {
        const f = R.J.floorOf(w, q.z);
        rows.push(h('div', { class: 'kv' }, h('span', { class: 'k' }, X.partName(q.P) + (q.P.kind === 'inverter' && R.inv ? ' · ' + R.inv.make + ' ' + R.inv.kw + ' kW' : ''), h('small', { text: (f.n < 0 ? 'Above the roof' : f.word + ', ' + U.mm(f.above) + ' above the floor') + ' · ' + U.mm(q.s) + ' from the end at wall ' + (((cur.wall - 1 + n) % n) + 1) })), h('span', { class: 'vv k', text: q.P.kind === 'inverter' ? 'DCDB, ACDB beside it' : '' })));
      }
      for (const r of F.runs) rows.push(h('div', { class: 'kv' }, h('span', { class: 'k' }, r.c.name, h('small', { text: r.c.words })), h('span', { class: 'vv dark', text: m1(r.L) + ' on this face' })));
      for (const m of F.marks) rows.push(h('div', { class: 'kv' }, h('span', { class: 'k' }, m.c.name, h('small', { text: (m.kind === 'thru' ? 'Through the wall, ' : 'Over the parapet, ') + U.mm(m.s) + ' from the end at wall ' + (((cur.wall - 1 + n) % n) + 1) + ', ' + U.mm(m.z - (w.z0 || 0)) + ' above the foot of the wall' })), h('span', { class: 'vv k', text: m.kind === 'thru' ? 'Through' : 'Over' })));
      return [
        h('div', { class: 'row acts2 wvnav' },
          h('button', { class: 'chip', data: { wv: 'prev' }, onclick: () => go(-1), text: '‹ Wall ' + (((cur.wall - 1 + n) % n) + 1) }),
          h('button', { class: 'chip' + (cur.side === 'out' ? ' sel' : ''), data: { wv: 'out' }, onclick: () => { cur.side = 'out'; api.refresh(); }, text: 'Outside' }),
          h('button', { class: 'chip' + (cur.side === 'in' ? ' sel' : ''), data: { wv: 'in' }, onclick: () => { cur.side = 'in'; api.refresh(); }, text: 'Inside' }),
          h('button', { class: 'chip', data: { wv: 'next' }, onclick: () => go(1), text: 'Wall ' + (((cur.wall + 1) % n) + 1) + ' ›' })),
        cv,
        busy ? h('div', { class: 'row acts2 wvnav' },
          h('button', { class: 'chip' + (close ? ' sel' : ''), data: { wv: 'close' }, onclick: () => { close = true; api.refresh(); }, text: 'Close up' }),
          h('button', { class: 'chip' + (close ? '' : ' sel'), data: { wv: 'whole' }, onclick: () => { close = false; api.refresh(); }, text: 'Whole wall' })) : null,
        rows.length ? h('div', { class: 'g' }, rows) : h('p', { class: 'hint', text: 'Nothing on this face yet. A part or a cable shows here once it is placed or laid on it.' }),
      ];
    } });
  };
  const WV = { wall: '#F4F1EA', par: '#E9E1D0', edge: '#8D9A9F', ink: '#263238', ink2: '#607D8B', part: '#B0BEC5', board: '#FFFFFF' };
  const COL = { dc: '#D32F2F', ac: '#1565C0', earth: '#2E7D32', la: '#B87A4B' }, TAG = { dc: 'DC', ac: 'AC', earth: 'Earth', la: 'LA' };
  /* the face drawn to scale. close: only the part of the wall round what is on it (1 m about it), else the whole
     wall. Every label is put where it lies on no other. */
  function drawWall(cv, R, W, w, i, side, F, close) {
    const dpr = Math.min(3, (root.devicePixelRatio || 1)), cw = Math.max(280, Math.min((root.innerWidth || 360), 560) - 32);
    const e = F.e, L = e.L, n = w.poly.length, rt = W.by.get(w.root) || w, base = rt.z0 || 0, fh = R.J.F.fhOf(w);
    const par = R.J.F.parOf(w, i), z0 = w.z0 || 0, top = w.top, z1 = top + (par ? par.h : 0);
    // the window: the whole wall, or 1 m round everything on this face
    let s0 = 0, s1 = L, zA = z0, zB = z1;
    if (close) {
      const ss = [], zz = [];
      for (const q of F.parts) { ss.push(q.s - q.size[0] / 2 - 400, q.s + q.size[0] / 2 + 400); zz.push(q.z - q.size[1] / 2, q.z + q.size[1] / 2); for (const b of q.boards) ss.push(b.s - 200, b.s + 200); }
      for (const r of F.runs) for (const q of r.segs) { ss.push(q.a[0], q.b[0]); zz.push(q.a[1], q.b[1]); }
      for (const m of F.marks) { ss.push(m.s); zz.push(m.z); }
      if (ss.length) {
        s0 = Math.max(-300, Math.min(...ss) - 1000); s1 = Math.min(L + 300, Math.max(...ss) + 1000);
        zA = Math.max(z0 - 200, Math.min(...zz) - 1000); zB = Math.min(z1 + 200, Math.max(...zz) + 1000);
        if (s1 - s0 < 3000) { const c = (s0 + s1) / 2; s0 = c - 1500; s1 = c + 1500; }
        if (zB - zA < 2500) { const c = (zA + zB) / 2; zA = c - 1250; zB = c + 1250; }
      }
    }
    const PL = 40, PR = 12, PT = 46, PB = 30, sc = Math.min((cw - PL - PR) / (s1 - s0), 400 / (zB - zA));
    const ch = Math.round((zB - zA) * sc + PT + PB);
    cv.width = Math.round(cw * dpr); cv.height = Math.round(ch * dpr);
    cv.style.width = cw + 'px'; cv.style.height = ch + 'px';
    const x = cv.getContext('2d');
    x.setTransform(dpr, 0, 0, dpr, 0, 0);
    const X0 = PL + (cw - PL - PR - (s1 - s0) * sc) / 2;
    const sx = (s) => X0 + (side === 'out' ? s - s0 : s1 - s) * sc, sy = (z) => PT + (zB - z) * sc;
    const font = (wt, px) => wt + ' ' + px + 'px Inter, Roboto, sans-serif';
    const boxes = [];
    const free = (r) => !boxes.some((b) => r[0] < b[2] && r[2] > b[0] && r[1] < b[3] && r[3] > b[1]);
    /* a label at (px, py), moved up or down until it lies on nothing drawn before; o.pill: on a pill of that colour */
    const label = (t, px, py, o) => {
      o = o || {};
      x.font = font(o.w || 600, o.px || 11);
      const tw = x.measureText(t).width + (o.pill ? 10 : 2), th = (o.px || 11) + (o.pill ? 6 : 2), al = o.al || 'left';
      const left = al === 'center' ? px - tw / 2 : al === 'right' ? px - tw : px;
      let yy = py;
      if (!o.fixed) for (const d of [0, 16, -16, 32, -32, 48, -48, 64]) { const r = [left, py + d - th / 2, left + tw, py + d + th / 2]; if (free(r)) { yy = py + d; break; } }
      boxes.push([left, yy - th / 2, left + tw, yy + th / 2]);
      if (o.pill) { x.fillStyle = o.pill; x.beginPath(); if (x.roundRect) x.roundRect(left, yy - th / 2, tw, th, th / 2); else x.rect(left, yy - th / 2, tw, th); x.fill(); }
      x.fillStyle = o.c || WV.ink; x.textAlign = 'left'; x.textBaseline = 'middle';
      x.fillText(t, left + (o.pill ? 5 : 1), yy + 0.5);
      return yy;
    };
    x.save();
    x.beginPath(); x.rect(0, PT - 4, cw, ch - PT + 4); x.clip();
    // the ground (or the roof the wall stands on)
    x.fillStyle = z0 > base + 1 ? '#E0E0E0' : '#E8E2D4';
    x.fillRect(0, sy(z0), cw, ch - sy(z0));
    x.strokeStyle = '#9E9E9E'; x.lineWidth = 1; x.beginPath(); x.moveTo(0, sy(z0)); x.lineTo(cw, sy(z0)); x.stroke();
    // the wall, its parapet
    const xa = Math.min(sx(0), sx(L)), xb = Math.max(sx(0), sx(L));
    x.fillStyle = WV.wall; x.fillRect(xa, sy(top), xb - xa, sy(z0) - sy(top));
    if (par) { x.fillStyle = WV.par; x.fillRect(xa, sy(z1), xb - xa, sy(top) - sy(z1)); }
    x.strokeStyle = WV.edge; x.lineWidth = 1.2; x.strokeRect(xa, sy(z1), xb - xa, sy(z0) - sy(z1));
    // the floors: a dashed line at each floor level
    x.setLineDash([5, 4]); x.strokeStyle = '#B0BEC5'; x.lineWidth = 1;
    const levels = [];
    for (let k = 1; base + k * fh < top - 1; k++) { const z = base + k * fh; if (z > z0 + 1) { x.beginPath(); x.moveTo(xa, sy(z)); x.lineTo(xb, sy(z)); x.stroke(); levels.push(['G+' + k, z]); } }
    x.setLineDash([]);
    // a gate on this wall
    for (const g of F.gates) {
      const ga = Math.min(sx(g.s0), sx(g.s1)), gb = Math.max(sx(g.s0), sx(g.s1));
      x.fillStyle = 'rgba(69,90,100,0.18)'; x.fillRect(ga, sy(g.z1), gb - ga, sy(g.z0) - sy(g.z1));
      x.strokeStyle = '#455A64'; x.lineWidth = 1; x.strokeRect(ga, sy(g.z1), gb - ga, sy(g.z0) - sy(g.z1));
      for (let k = 1; k < 8; k++) { const gx = ga + ((gb - ga) * k) / 8; x.beginPath(); x.moveTo(gx, sy(g.z1)); x.lineTo(gx, sy(g.z0)); x.stroke(); }
    }
    // the parts and their boards
    for (const q of F.parts) {
      const W2 = q.size[0] * sc, H2 = q.size[1] * sc, px = sx(q.s), py = sy(q.z);
      for (const b of q.boards) { const bx = sx(b.s), by = sy(b.z), bw = RP.elec.BOARD[0] * sc, bh = RP.elec.BOARD[1] * sc; x.fillStyle = WV.board; x.fillRect(bx - bw / 2, by - bh / 2, bw, bh); x.strokeStyle = '#546E7A'; x.lineWidth = 1; x.strokeRect(bx - bw / 2, by - bh / 2, bw, bh); boxes.push([bx - bw / 2, by - bh / 2, bx + bw / 2, by + bh / 2]); }
      x.fillStyle = q.P.kind === 'meter' ? '#ECEFF1' : WV.part; x.fillRect(px - W2 / 2, py - H2 / 2, W2, H2);
      x.strokeStyle = '#37474F'; x.lineWidth = 1.2; x.strokeRect(px - W2 / 2, py - H2 / 2, W2, H2);
      boxes.push([px - W2 / 2, py - H2 / 2, px + W2 / 2, py + H2 / 2]);
    }
    // the cables on this face, each run in its colour
    for (const r of F.runs) {
      x.strokeStyle = COL[r.c.kind] || '#455A64'; x.lineWidth = 3; x.lineCap = 'round';
      for (const q of r.segs) { x.beginPath(); x.moveTo(sx(q.a[0]), sy(q.a[1])); x.lineTo(sx(q.b[0]), sy(q.b[1])); x.stroke(); }
    }
    for (const m of F.marks) {
      const col = COL[m.c.kind] || '#455A64', mx = sx(m.s), my = sy(m.z);
      x.strokeStyle = col; x.lineWidth = 2; x.fillStyle = '#FFFFFF';
      x.beginPath(); x.arc(mx, my, 6, 0, Math.PI * 2); x.fill(); x.stroke();
      if (m.kind === 'thru') { x.beginPath(); x.moveTo(mx - 4, my - 4); x.lineTo(mx + 4, my + 4); x.moveTo(mx + 4, my - 4); x.lineTo(mx - 4, my + 4); x.stroke(); }
      else { x.beginPath(); x.moveTo(mx - 3, my + 2); x.lineTo(mx, my - 3); x.lineTo(mx + 3, my + 2); x.stroke(); }
      boxes.push([mx - 7, my - 7, mx + 7, my + 7]);
    }
    // the parts' heights above their floor and distances from the end of the wall
    for (const q of F.parts) {
      const W2 = q.size[0] * sc, H2 = q.size[1] * sc, px = sx(q.s), py = sy(q.z);
      const f = R.J.floorOf(w, q.z), zf = q.z - f.above, dx = px + W2 / 2 + 14 + (q.boards.length ? RP.elec.BOARD[0] * sc + 80 * sc : 0);
      x.strokeStyle = WV.ink2; x.lineWidth = 1;
      x.beginPath(); x.moveTo(dx, sy(zf)); x.lineTo(dx, py); x.moveTo(dx - 3, sy(zf)); x.lineTo(dx + 3, sy(zf)); x.moveTo(dx - 3, py); x.lineTo(dx + 3, py); x.stroke();
      label(U.mm(f.above), dx + 4, (sy(zf) + py) / 2, { px: 10 });
      const dy = sy(zf) - 7;
      x.beginPath(); x.moveTo(sx(0), dy); x.lineTo(px, dy); x.moveTo(sx(0), dy - 3); x.lineTo(sx(0), dy + 3); x.moveTo(px, dy - 3); x.lineTo(px, dy + 3); x.stroke();
      label(U.mm(q.s), (Math.max(Math.min(sx(0), cw), 0) + px) / 2, dy - 8, { al: 'center', px: 10 });
      label(q.P.kind === 'inverter' ? 'Inverter' : 'Meter board', px, py - H2 / 2 - 9, { al: 'center', px: 10, w: 700 });
    }
    // each cable's length on this face, on a pill of its colour beside its longest run
    for (const r of F.runs) {
      let big = r.segs[0];
      for (const q of r.segs) if (q.len > big.len) big = q;
      const vert = Math.abs(big.a[0] - big.b[0]) < 1, mx = (sx(big.a[0]) + sx(big.b[0])) / 2 + (vert ? 8 : 0), my = (sy(big.a[1]) + sy(big.b[1])) / 2 + (vert ? 0 : -12);
      label((TAG[r.c.kind] || '') + ' ' + m1(r.L), mx, my, { al: vert ? 'left' : 'center', px: 10, w: 700, c: '#FFFFFF', pill: COL[r.c.kind] || '#455A64' });
    }
    for (const g of F.gates) label('Gate', (sx(g.s0) + sx(g.s1)) / 2, sy(g.z1) - 9, { al: 'center', px: 10 });
    x.restore();
    // the floor names, the ends of the wall, which way it is seen, a scale
    const lx = Math.max(xa, PL) - 5;
    if (z0 <= base + 1 && zA <= z0 + 1) label('G', lx, sy(z0) - 8, { al: 'right', px: 10, c: WV.ink2, fixed: true });
    for (const [t, z] of levels) if (z > zA && z < zB) label(t, lx, sy(z) - 8, { al: 'right', px: 10, c: WV.ink2, fixed: true });
    if (top > zA && top < zB) label('Roof', lx, sy(top) - 8, { al: 'right', px: 10, c: WV.ink2, fixed: true });
    if (sx(0) >= 0 && sx(0) <= cw) label('Wall ' + (((i - 1 + n) % n) + 1), sx(0), Math.min(ch - 9, sy(z0) + 13), { al: side === 'out' ? 'left' : 'right', px: 10, c: WV.ink2, fixed: true });
    if (sx(L) >= 0 && sx(L) <= cw) label('Wall ' + (((i + 1) % n) + 1), sx(L), Math.min(ch - 9, sy(z0) + 13), { al: side === 'out' ? 'right' : 'left', px: 10, c: WV.ink2, fixed: true });
    label((side === 'in' ? 'Seen from inside' : 'Seen from outside') + (close ? ', close up' : ''), 4, 12, { px: 10, c: WV.ink2, fixed: true });
    const bar = 1000 * sc;
    x.strokeStyle = WV.ink; x.lineWidth = 2; x.beginPath(); x.moveTo(cw - PR - bar, 12); x.lineTo(cw - PR, 12); x.stroke();
    label('1 m', cw - PR - bar - 5, 12, { al: 'right', px: 10, c: WV.ink2, fixed: true });
  }
  function cableTap(c) {
    if (c.state === 'wait') { toast(c.why); return; }
    if (c.state === 'open' || c.state === 'laying') { X.lay(c.id); return; }
    A.select({ kind: 'cable', id: c.id });
  }

  /* ---------- placing a part, laying a cable: the mode 'elec' ---------- */
  X.place = function (id) {
    const st = A.state, P = partOf(id);
    if (!P) return;
    st.el = { place: id, inside: !!(P.at && P.at.side === 'in') };
    st.sel = null;
    A.setMode('elec');
  };
  X.lay = function (id) {
    const st = A.state, c = cableOf(id);
    if (!c) return;
    if (!c.ready) { toast(c.why); return; }
    const last = c.pts && c.pts.length ? c.pts[c.pts.length - 1] : c.a.p;
    st.el = { lay: id, inside: !!(last && last.side === 'in'), typed: null };
    st.sel = null;
    A.setMode('elec');
  };
  X.stop = function () { A.state.el = null; A.setMode(null); };

  function modeTray(t, E) {
    const st = A.state, el = st.el;
    if (el.place) {
      const P = E.parts.find((x) => x.id === el.place), wall = P.kind !== 'pit';
      t.appendChild(h('div', { class: 'selhead' },
        h('span', { class: 'it soft', html: icon(ICON[P.kind], 18) }),
        h('div', { class: 'm' }, h('b', { text: 'Place the ' + X.partName(P).toLowerCase().replace(/^earthing pit/, 'earthing pit') }), h('span', { text: wall ? 'Tap the wall where it hangs.' : 'Tap the ground where the pit is.' })),
        h('button', { class: 'cb gray', 'aria-label': 'Cancel', html: icon('x', 18, 2.4), onclick: X.stop })));
      if (wall) t.appendChild(faceChips(el));
      t.appendChild(h('p', { class: 'hint', html: wall
        ? (el.inside ? '<b>Inside</b>: tap the wall from outside where the part hangs; it goes on the inside face, on the floor you tap. <b>See-through</b> shows it.' : 'It goes on the outside face of the wall you tap, 1,500 above the floor you tap. Change the height on its card.') + ' ' + (P.kind === 'inverter' ? 'The DCDB and the ACDB hang beside it.' : '')
        : 'In soil, clear of the walls: the front or side setback, or the strip by the road.' }));
      t.appendChild(h('div', { class: 'btns' }, h('button', { class: 'bt tn', onclick: X.stop }, 'Cancel')));
      return;
    }
    const c = E.cables.find((x) => x.id === el.lay);
    if (!c) { X.stop(); return; }
    const n = (c.pts || []).length, endName = typeof c.to === 'string' ? (c.kind === 'dc' ? 'the DCDB' : c.kind === 'ac' && c.to === 'meter' ? 'the meter board' : EL.partName(E.parts.find((x) => x.id === c.to))) : 'its end';
    t.appendChild(h('div', { class: 'selhead' },
      h('span', { class: 'it soft', html: icon(ICON[c.kind], 18) }),
      h('div', { class: 'm' }, h('b', { text: c.name + ' · ' + c.words }), h('span', { class: c.need ? 'red' : '', data: { lay: 'status' }, text: c.need ? c.need : n ? n + (n === 1 ? ' point' : ' points') + ' · ' + m1(c.L) + ' so far' : 'Starts ' + (c.a.words || 'at ' + (typeof c.from === 'string' ? 'the ' + (c.from === 'inv' ? (c.kind === 'ac' ? 'ACDB' : 'inverter') : c.from) : 'its start')) })),
      h('button', { class: 'cb gray', 'aria-label': 'Done', html: icon('x', 18, 2.4), onclick: X.stop })));
    t.appendChild(faceChips(el));
    if (st.inside) t.appendChild(storeyRow());
    t.appendChild(h('div', { class: 'row acts2' },
      h('button', { class: 'chip', data: { act: 'thru' }, onclick: through }, ic('wall', 16), 'Through the wall'),
      h('button', { class: 'chip' + (el.typed != null ? ' sel' : ''), data: { act: 'typed' }, onclick: typedRun }, ic('ruler', 16), el.typed != null ? 'Typed run ' + m1(el.typed) : 'Typed run'),
      n ? h('button', { class: 'chip', data: { act: 'flip' }, onclick: flip }, ic('rotate', 16), 'Flip') : null,
      n ? h('button', { class: 'chip', data: { act: 'undo-pt' }, onclick: undoPoint }, ic('undo', 16), 'Undo point') : null));
    t.appendChild(h('p', { class: 'hint', html: el.typed != null ? 'The next tap ends a run the model cannot follow (the stairs, a conduit in the wall), <b>' + m1(el.typed) + '</b> as measured.' : 'Tap where the cable goes next: the roof, a wall, the ground, a duct. Every turn is a tap. A tap on ' + endName + ' finishes it.' }));
    t.appendChild(h('div', { class: 'btns' },
      h('button', { class: 'bt f', data: { act: 'finish' }, onclick: finish }, ic('check', 18), 'Finish at ' + endName),
      h('button', { class: 'bt tn', onclick: X.stop }, 'Later')));
  }
  function faceChips(el) {
    const st = A.state;
    return h('div', { class: 'row acts2' },
      h('button', { class: 'chip' + (el.inside ? '' : ' sel'), data: { face: 'out' }, onclick: () => { el.inside = false; A.redraw(); } }, 'Outside face'),
      h('button', { class: 'chip' + (el.inside ? ' sel' : ''), data: { face: 'in' }, onclick: () => { el.inside = true; if (!st.seeHouse && !st.inside) X.see(true); else A.redraw(); } }, 'Inside face'),
      h('button', { class: 'chip' + (st.inside ? ' sel' : ''), data: { act: 'inside' }, onclick: () => X.inside(st.inside ? false : null) }, ic('floors', 16), 'Inside view'));
  }

  /* a tap on the view in the mode 'elec' */
  X.tap = function (hit) {
    const st = A.state, el = st.el, res = st.res, E = res && res.elec;
    if (!el || !E) return;
    if (el.place) {
      const P = E.parts.find((x) => x.id === el.place);
      let q = null;
      if (P.kind === 'pit') {
        if (!hit || hit.kind !== 'ground') { toast('Tap the ground where the pit is.'); return; }
        q = EL.pointOf(res.W, hit);
      } else {
        q = hit && hit.kind === 'block' ? EL.pointOf(res.W, hit, el.inside ? 'in' : 'out') : null;
        if (!q || q.wall == null) { toast('Tap a wall: the ' + X.partName(P).toLowerCase() + ' hangs on a wall.'); return; }
        q.z = heightOn(res, E, q, P.kind === 'inverter' ? E.size : EL.METER);
      }
      setElec((x) => { const r = partRec(x, P.id); if (r) r.at = q; });
      st.el = null; st.mode = null;
      A.select({ kind: 'part', id: P.id });
      return;
    }
    const c = E.cables.find((x) => x.id === el.lay);
    if (!c) return;
    if (hit && hit.kind === 'part' && hit.id === c.to) { finish(); return; }
    let q = null;
    if (hit && hit.kind === 'table') { const g = res.tables.find((x) => x.id === hit.id); if (g) q = { on: g.on, at: [Math.round(hit.p[0]), Math.round(hit.p[1])] }; }
    else q = EL.pointOf(res.W, hit, el.inside ? 'in' : 'out');
    if (!q) { toast('Tap the roof, a wall or the ground.'); return; }
    if (el.typed != null) { q.typed = el.typed; el.typed = null; }
    setElec((x) => { cableRec(x, c.id).pts.push(q); });
    const now = cableOf(c.id);
    if (now && now.need) toast(now.need);
  };
  /* a part on a wall: 1,500 above the floor tapped, kept inside the wall's height */
  function heightOn(res, E, q, size) {
    const w = res.W.by.get(q.on), f = E.J.floorOf(w, q.z), par = E.J.F.parOf(w, q.wall);
    let z = q.z - f.above + 1500;
    const top = w.top + (par ? par.h : 0) - size[1] / 2 - 40;
    if (f.n >= 0) z = Math.min(z, w.top - size[1] / 2 - 120);
    return Math.round(Math.max(w.z0 + size[1] / 2 + 150, Math.min(z, top)));
  }
  function through() {
    const st = A.state, el = st.el, c = cableOf(el.lay);
    const last = c && c.pts && c.pts.length ? c.pts[c.pts.length - 1] : null;
    if (!last || last.wall == null) { toast('Tap a point on the wall first: the cable goes through the wall there.'); return; }
    const q = { on: last.on, wall: last.wall, side: last.side === 'in' ? 'out' : 'in', s: last.s, z: last.z, thru: true };
    el.inside = q.side === 'in';
    setElec((x) => { cableRec(x, c.id).pts.push(q); });
    if (el.inside && !st.seeHouse) X.see(true);
  }
  function typedRun() {
    const el = A.state.el;
    pad({ title: 'Typed run', sub: 'A stretch the model cannot follow: down the stairs, a conduit already in the wall, above a false ceiling. Measure it with the tape; the next tap is where it ends.', value: el.typed || 3000, min: 100, max: 100000, onDone: (v) => { el.typed = v; A.redraw(); } });
  }
  function flip() {
    const c = cableOf(A.state.el.lay);
    if (!c || !c.pts.length) return;
    setElec((x) => { const r = cableRec(x, c.id), last = r.pts[r.pts.length - 1]; if (last.flip) delete last.flip; else last.flip = true; });
  }
  function undoPoint() {
    const c = cableOf(A.state.el.lay);
    if (!c || !c.pts.length) return;
    setElec((x) => { cableRec(x, c.id).pts.pop(); });
  }
  function finish() {
    const st = A.state, E = layout(), c = cableOf(st.el.lay);
    if (!c || !E) return;
    if (c.need) { toast(c.need); return; }
    const last = c.pts && c.pts.length ? c.pts[c.pts.length - 1] : c.a.p;
    const r = E.J.join(last, c.b.p);
    if (r.need) { toast(r.need); return; }
    setElec((x) => { cableRec(x, c.id).laid = true; });
    st.el = null; st.mode = null;
    A.select({ kind: 'cable', id: c.id });
  }

  /* ---------- the card of a part ---------- */
  X.partCard = function (t, id) {
    const st = A.state, res = st.res, E = layout(), P = partOf(id);
    if (!P) return;
    t.appendChild(h('div', { class: 'selhead' },
      h('span', { class: 'it soft', html: icon(ICON[P.kind], 18) }),
      h('div', { class: 'm' }, h('b', { text: X.partName(P) + (P.kind === 'inverter' && E.inv ? ' · ' + E.inv.make + ' ' + E.inv.model : '') }), h('span', { text: P.where || 'Not placed' })),
      h('button', { class: 'cb gray', 'aria-label': 'Done', html: icon('x', 18, 2.4), onclick: () => A.select(null) })));
    const cells = [];
    if (P.kind === 'inverter') cells.push(cell('Model', h('span', { class: 'ln' }, h('b', { text: E.inv ? E.inv.make + ' ' + E.inv.kw + ' kW' : 'Not chosen' }), h('small', { text: E.inv ? RP.equip.TYPES[E.inv.type] + ' · ' + RP.equip.sizeText(E.inv) : 'App settings, Inverters' })), modelPick, 'wide'));
    if (P.at && P.at.wall != null) {
      const w = res.W.by.get(P.at.on), f = E.J.floorOf(w, P.at.z);
      cells.push(cell('Face', P.at.side === 'in' ? 'Inside' : 'Outside', () => pick({ title: 'Which face of the wall', options: [{ label: 'Outside', value: 'out', on: P.at.side !== 'in' }, { label: 'Inside', sub: 'Inside the room on that floor. See-through shows it.', value: 'in', on: P.at.side === 'in' }], onPick: (v) => { setElec((x) => { const r = partRec(x, id); if (r && r.at) r.at.side = v; }); if (v === 'in' && !st.seeHouse) X.see(true); } })));
      cells.push(cell('Floor', f.n < 0 ? 'Roof' : f.word, () => floorPick(P, w, f)));
      cells.push(cell('Height above the floor', A.len(f.above), () => pad({ title: 'Height above the floor', sub: 'The middle of the ' + X.partName(P).toLowerCase() + ' above the floor it is on.', value: f.above, min: 300, max: 6000, onDone: (v) => setElec((x) => { const r = partRec(x, id); if (r && r.at) r.at.z = Math.round(P.at.z - f.above + v); }) })));
      const L = E.J.F.wall(w, P.at.wall).L;
      cells.push(cell('From the corner', A.len(P.at.s), () => pad({ title: 'From the corner', sub: 'Along wall ' + (P.at.wall + 1) + ' from its first corner to the middle of the part (the wall is ' + U.mm(L) + ' long).', value: P.at.s, min: 0, max: Math.round(L), onDone: (v) => setElec((x) => { const r = partRec(x, id); if (r && r.at) r.at.s = Math.round(v); }) })));
    }
    if (cells.length) t.appendChild(h('div', { class: 'cards' }, cells));
    t.appendChild(h('div', { class: 'row acts2' },
      h('button', { class: 'chip', data: { act: 'move' }, onclick: () => X.place(id) }, ic('move', 16), P.kind === 'pit' ? 'Move' : 'Move to another wall'),
      P.at && P.at.wall != null ? h('button', { class: 'chip', data: { act: 'wall' }, onclick: () => X.wallView(P.at) }, ic('wall', 16), 'Wall view') : null,
      h('button', { class: 'chip', data: { act: 'unplace' }, onclick: () => { setElec((x) => { const r = partRec(x, id); if (r) r.at = null; }); A.select(null); toast(X.partName(P) + ' taken off. Undo brings it back.'); } }, ic('trash', 16), 'Remove')));
    const sub = partSub(P), cab = E.cables.filter((c) => c.from === id || c.to === id || (P.kind === 'inverter' && (c.to === 'inv' || c.from === 'inv')));
    t.appendChild(h('p', { class: 'hint', text: sub + '. Its cables: ' + (cab.map((c) => c.name + ' (' + cableState(c).t.toLowerCase() + ')').join(', ') || 'none') + '.' }));
  };
  function floorPick(P, w, f) {
    const r = A.state.res.W.by.get(w.root) || w, n = Math.max(1, Math.round((r.top - (r.z0 || 0)) / A.state.res.elec.J.F.fhOf(w)));
    const fh = A.state.res.elec.J.F.fhOf(w), base = r.z0 || 0;
    const opts = [];
    for (let i = 0; i < n; i++) opts.push({ label: i ? 'G+' + i : 'G', value: i, on: f.n === i });
    pick({ title: 'Floor', sub: 'The floor the part is on. Its height above that floor stays.', options: opts, onPick: (v) => setElec((x) => { const q = partRec(x, P.id); if (q && q.at) q.at.z = Math.round(base + v * fh + Math.max(300, f.n < 0 ? 1500 : f.above)); }) });
  }
  function modelPick() {
    const EQ = RP.equip, E = layout(), now = E.inv ? E.inv.id : null, opts = [];
    for (const type of Object.keys(EQ.TYPES)) for (const x of EQ.INVERTERS.filter((y) => y.type === type)) opts.push({ label: x.make + ' ' + x.model, sub: EQ.TYPES[type] + ' · ' + x.kw + ' kW · ' + EQ.sizeText(x), value: x.id, on: x.id === now });
    pick({ title: 'Inverter', sub: 'Its size is drawn on the wall. The default comes from App settings, Inverters, for the size of the system.', options: opts, onPick: (v) => setElec((x) => { const md = EQ.byId(v); x.inverter = { type: md ? md.type : 'ongrid', id: v }; }) });
  }

  /* ---------- the card of a cable ---------- */
  X.cableCard = function (t, id) {
    const c = cableOf(id);
    if (!c) return;
    const s = cableState(c);
    t.appendChild(h('div', { class: 'selhead' },
      h('span', { class: 'it soft', html: icon(ICON[c.kind], 18) }),
      h('div', { class: 'm' }, h('b', { text: c.name + ' · ' + c.words }), h('span', { class: c.state === 'need' ? 'red' : '', text: c.state === 'need' ? c.need : s.t })),
      h('button', { class: 'cb gray', 'aria-label': 'Done', html: icon('x', 18, 2.4), onclick: () => A.select(null) })));
    if (c.state === 'laid') {
      t.appendChild(h('div', { class: 'cards' },
        cell('Route', h('span', { class: 'ln' }, h('b', { class: 'num', text: m1(c.L) }), h('small', { text: 'as laid' }))),
        cell('Cable to order', h('span', { class: 'ln' }, h('b', { text: c.order + ' m' }), h('small', { text: c.runs > 1 ? c.runs + ' runs' : 'one run' })))));
      t.appendChild(h('p', { class: 'way', data: { way: c.id }, text: c.way }));
    }
    const onWall = (c.pts || []).concat(c.b && c.b.p ? [c.b.p] : []).find((q) => q && q.wall != null);
    t.appendChild(h('div', { class: 'row acts2' },
      c.legs && c.legs.length ? h('button', { class: 'chip', data: { act: 'follow' }, onclick: () => X.follow(id) }, ic('target', 16), 'Show the route') : null,
      onWall ? h('button', { class: 'chip', data: { act: 'wall' }, onclick: () => X.wallView(onWall) }, ic('wall', 16), 'Wall view') : null,
      h('button', { class: 'chip', data: { act: 'relay' }, onclick: () => { setElec((x) => { const r = cableRec(x, id); r.pts = []; r.laid = false; }); X.lay(id); } }, ic('wand', 16), 'Lay again'),
      c.state !== 'laid' ? h('button', { class: 'chip', data: { act: 'go-on' }, onclick: () => { setElec((x) => { cableRec(x, id).laid = false; }); X.lay(id); } }, ic('move', 16), 'Go on laying') : null,
      h('button', { class: 'chip', data: { act: 'clear' }, onclick: () => { setElec((x) => { const r = cableRec(x, id); r.pts = []; r.laid = false; }); A.select(null); toast(c.name + ': route cleared. Undo brings it back.'); } }, ic('trash', 16), 'Clear the route')));
    t.appendChild(h('p', { class: 'hint', text: 'The cable to order is ' + layout().ruleText + (c.runs > 1 ? ', for each of its ' + c.runs + ' runs' : '') + '. A run behind a wall is dashed on the view; the others are faint while this one is picked.' }));
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);

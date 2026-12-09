/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved.
   Developed by Shravan Chaudhary for ST Green Energy, Agra. Proprietary software:
   not for copying or redistribution without his written permission. */
/* 6.8: the Electrical tab: the Electrical layout, laid by hand (engine/elec.js). Optional on a plan: the plan's
   menu, This plan, Electrical layout, switches it on and off; off, there is no tab and no page in the PDF.
   The person places every part and taps every turn of every cable. Bharat, 9 Dec (18:49): "we decide it according
   to use not by the computer ... we are the one who put this not the app"; (22:46) "first let me try and use this
   electrical tab". The app joins each tap to the one before along the building, measures, and says the way in
   words; where it cannot join two taps simply, it says so and the person adds a point, Through the wall, or a
   typed run. */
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
    t.appendChild(h('div', { class: 'row acts2' },
      h('button', { class: 'chip' + (st.seeHouse ? ' sel' : ''), data: { act: 'see' }, onclick: () => X.see(!st.seeHouse) }, ic('eye', 16), 'See-through'),
      h('button', { class: 'chip', data: { act: 'pdf' }, onclick: pdfPick }, ic('file', 16), 'Design PDF: ' + (E.show ? 'Included' : 'Not included'))));
    t.appendChild(h('p', { class: 'hint', html: 'Laid by hand: you place every part and tap every turn of every cable; the app joins the taps along the building and measures. The cable to order is the route plus 10% and 1 m at each end (an estimate until you set your rule). <b>See-through</b> shows what is inside the house.' }));
  };
  function pdfPick() {
    const E = layout();
    pick({ title: 'Electrical layout in the design PDF', options: [
      { label: 'Included', sub: 'A page Electrical layout before Notes and approval; page 2 takes the inverter location and the cable lengths.', value: true, on: E.show },
      { label: 'Not included', sub: 'Laid for the team and the cable order only.', value: false, on: !E.show },
    ], onPick: (v) => setElec((x) => { x.show = v; }) });
  }
  X.see = function (on) { A.state.seeHouse = !!on; A.rebuild(); A.redraw(); };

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
    t.appendChild(h('div', { class: 'row acts2' },
      h('button', { class: 'chip', data: { act: 'thru' }, onclick: through }, ic('wall', 16), 'Through the wall'),
      h('button', { class: 'chip' + (el.typed != null ? ' sel' : ''), data: { act: 'typed' }, onclick: typedRun }, ic('ruler', 16), el.typed != null ? 'Typed run ' + m1(el.typed) : 'Typed run'),
      n ? h('button', { class: 'chip', data: { act: 'flip' }, onclick: flip }, ic('rotate', 16), 'Flip') : null,
      n ? h('button', { class: 'chip', data: { act: 'undo-pt' }, onclick: undoPoint }, ic('undo', 16), 'Undo point') : null));
    t.appendChild(h('p', { class: 'hint', html: el.typed != null ? 'The next tap ends a run the model cannot follow (the stairs, a conduit in the wall), <b>' + m1(el.typed) + '</b> as measured.' : 'Tap where the cable goes next: the roof, a wall, the ground. Every turn is a tap. A tap on ' + endName + ' finishes it.' }));
    t.appendChild(h('div', { class: 'btns' },
      h('button', { class: 'bt f', data: { act: 'finish' }, onclick: finish }, ic('check', 18), 'Finish at ' + endName),
      h('button', { class: 'bt tn', onclick: X.stop }, 'Later')));
  }
  function faceChips(el) {
    return h('div', { class: 'row acts2' },
      h('button', { class: 'chip' + (el.inside ? '' : ' sel'), data: { face: 'out' }, onclick: () => { el.inside = false; A.redraw(); } }, 'Outside face'),
      h('button', { class: 'chip' + (el.inside ? ' sel' : ''), data: { face: 'in' }, onclick: () => { el.inside = true; if (!A.state.seeHouse) X.see(true); else A.redraw(); } }, 'Inside face'));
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
    t.appendChild(h('div', { class: 'row acts2' },
      h('button', { class: 'chip', data: { act: 'relay' }, onclick: () => { setElec((x) => { const r = cableRec(x, id); r.pts = []; r.laid = false; }); X.lay(id); } }, ic('wand', 16), 'Lay again'),
      c.state !== 'laid' ? h('button', { class: 'chip', data: { act: 'go-on' }, onclick: () => { setElec((x) => { cableRec(x, id).laid = false; }); X.lay(id); } }, ic('move', 16), 'Go on laying') : null,
      h('button', { class: 'chip', data: { act: 'clear' }, onclick: () => { setElec((x) => { const r = cableRec(x, id); r.pts = []; r.laid = false; }); A.select(null); toast(c.name + ': route cleared. Undo brings it back.'); } }, ic('trash', 16), 'Clear the route')));
    t.appendChild(h('p', { class: 'hint', text: 'The route as laid, then 10% and 1 m at each end for the cable to order' + (c.runs > 1 ? ', for each of its ' + c.runs + ' runs' : '') + '. A run behind a wall is dashed on the view.' }));
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);

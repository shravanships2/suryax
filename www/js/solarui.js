/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved.
   Developed by Shravan Chaudhary for ST Green Energy, Agra. Proprietary software:
   not for copying or redistribution without his written permission. */
/* The Solar tab: the size of the system, the panel, the structure, the sets of the kit, the panels
   placed by the app or by hand; and the card of a picked table: columns, rows, legs, facing,
   distances from the walls, panels removed, move all, copy, delete.
   6.5: a system is the sum of its tables. System size, panel model and structure are set once for the
   system; each table has its own structure set, panels and column height. */
(function (root) {
  const RP = root.RP, A = RP.app, SC = RP.scene, PL = RP.plan, SO = RP.solar, G = RP.geo, U = RP.units, R = RP.report, K = RP.kit;
  const { h, icon, ic, sheet, toast, pick, pad, confirm } = RP.ui;
  const P = (RP.solarui = {});
  const WATTS = [540, 545, 550, 580, 590, 600, 610, 620];
  const C = RP.card, cell = C.cell;
  const kitOf = (p) => p.solar.kit || K.KIT;
  const isJoined = (key) => String(key).includes('+');
  /* a table by its sets: "6-panel table (2 × 3)", or "12-panel table (two 6-panel sets joined)" */
  const sizeName = (p, key) => K.setName(key);
  const tableName = (p, key) => K.setName(key);
  // 6.18.0: a plan's structure by its height, as the trade asks for it: "ASK 6 × 8 ft · HDG" (RP.types.kitName)
  const setName = (p) => RP.types.ofPlan(p, A.S).name;
  const panelName = (s) => { const x = K.panelById(A.S.panels, s.panel); return (x ? x.make + ' ' : '') + s.watt + ' W'; };
  /* the tables of a system in short words, for a cell and a list: "12-panel" (one table, joined or not), "20 + 16 + 8
     panels" (three tables) */
  const setsShort = (tables) => { const n = tables.map(K.panelsOfKey).sort((a, b) => b - a); return n.length === 1 ? n[0] + '-panel' : n.length > 4 ? n.length + ' tables' : n.join(' + ') + ' panels'; };
  const structName = (st) => RP.types.siteName(st);

  /* ---------- 6.17.0: the Solar tab (the eighth paper, A; the ninth paper, section 3) ----------
     The result first; the system size as one control; one Layout cell that states what the layout is and offers the one
     command there is; the tables as a table, each with its panels, its panels shaded on 21 December and its units; the
     lightning arrester as a row; four design parameters. No command asks the person to do the app's own work, and
     nothing here is a sentence: a label is a term, a status is a number with its unit. */
  const SIZES = [2, 3, 4, 5, 6, 8, 10];
  const r10 = (v) => U.num(Math.round(v / 10) * 10);
  /* 7.0.0: the tables' units as they are printed add up to the total above them: 4,340 and 2,070 stood under 6,400. What rounding leaves over goes where it cuts most */
  const tens = (list, total) => {
    const f = list.map((v) => Math.floor(v / 10)), left = Math.round(total / 10) - f.reduce((a, v) => a + v, 0), by = list.map((v, i) => i).sort((a, b) => list[b] / 10 - f[b] - (list[a] / 10 - f[a]));
    return left < 0 || left > list.length ? list.map((v) => Math.round(v / 10) * 10) : f.map((v, i) => (v + (by.indexOf(i) < left ? 1 : 0)) * 10);
  };
  const tablesWord = (n) => n + (n === 1 ? ' table' : ' tables');
  const panelsWord = (n) => n + (n === 1 ? ' panel' : ' panels');
  const kwWord = (kwp) => Math.round(kwp * 10) / 10 + ' kW';
  const chev = (s) => h('span', { class: 'sv-go', html: icon('chev', s || 16) });
  const lockIc = (s) => h('span', { class: 'sv-lock', html: icon('lock', s || 15, null, true) });
  const lockedIds = () => A.state.res.ours.filter((g) => g.t.locked).map((g) => g.id);
  /* the panels this roof takes, when the app knows: the size asked did not fit whole (it is laid out as Maximum then),
     or Size comparison has counted Maximum for this roof */
  function roofCap() {
    const st = A.state, res = st.res;
    if (res.want !== Infinity && res.count < res.want && res.ours.length && !res.ours.some((g) => g.t.locked) && !st.busy) return res.count;
    return st.sizes && st.sizes.key === A.siteKey() && st.sizes.max != null ? st.sizes.max : null;
  }
  /* a shadow-free option among those the layout weighed, when the layout itself has panels shaded on 21 December. Only one
     that brings no point to review of its own (7.0.0): Hyderabad was offered one that blocks the door of the headroom */
  function shadowFreeAlt() {
    const st = A.state, sh = st.res.shade, o = st.options;
    if (!(sh && sh.decPanels > 0 && o && o.key === A.sizeKey())) return false;
    const free = o.list.filter((x) => !x.chosen && x.res && x.res.fit && x.res.dec === 0);
    return free.length > 0 && Math.min(...free.map((x) => x.res.points)) <= R.toReview(st.res).length;
  }
  /* what the Layout cell states (A2): { value, note, why, tone '' | 'att' | 'bad', lock, act { label, run }, link } */
  P.layoutState = function () {
    const st = A.state, p = st.plan, res = st.res, ours = res.ours, locked = ours.filter((g) => g.t.locked), bad = ours.filter((g) => !g.fit.ok);
    const want = res.want, gain = A.gainOf(), why = st.layoutNote && st.layoutNote.ver === p.updated ? st.layoutNote.text : '';
    const options = { label: 'Options', run: () => P.layoutOptions() }, optimise = { label: 'Optimise', run: () => P.optimise() };
    if (st.busy && !ours.length) return { key: 'busy', value: 'Calculating' };
    // 7.0.0: the clearances typed for this plan are kept, and what they cost is said here
    const kept = p.solar.structure.kind !== 'prefab' ? '' : [[p.solar.wallGap, 'Parapet clearance'], [p.solar.itemGap, 'Clearance around objects']].filter((x) => x[0]).map(([v, t], i) => (i ? PL.low(t) : t) + ' ' + U.mm(v) + ' mm').join(', ');
    if (!ours.length) return { key: 'none', value: 'No table placed', why: [why, kept && kept + '.'].filter(Boolean).join(' '), tone: 'att', link: options };
    if (bad.length) return { key: 'unfit', value: bad.length === 1 ? bad[0].name + ' does not fit' : bad.length + ' tables do not fit', tone: 'bad', act: gain && gain.fit ? optimise : null, link: gain && gain.fit ? null : options };
    if (want !== Infinity && res.count !== want && !st.busy) return { key: 'short', value: res.count + ' of ' + want + ' panels placed', why: kept && kept + '.', tone: 'att', act: { label: 'Set ' + kwWord(res.kwp), run: () => setTarget({ panels: res.count }) } };
    // 7.0.0: tables that look two ways: the team has to know it, for the inverter
    const two = st.busy ? '' : R.waysText(res), twoWays = two && two + '.';
    if (locked.length) {
      const loss = gain ? (gain.units >= 10 ? '\u2212' + r10(gain.units) + ' units a year*' : gain.dec > 0 ? gain.dec + ' more shaded, 21 Dec' : '') : '';
      return { key: 'manual', value: 'Manual', lock: true, note: loss || tablesWord(locked.length) + ' locked', why: twoWays, tone: loss ? 'att' : '', act: gain ? optimise : null, link: gain ? null : options };
    }
    // an option selected in Layout options, or tables added and deleted by the person: the sets are theirs, the positions the app's
    if (Array.isArray(p.solar.sets) && p.solar.sets.length) return { key: 'selected', value: 'Selected', note: st.busy ? 'calculating' : optionName(p, ours.map((g) => g.size).filter(Boolean)).replace(/^\d+ tables? · /, ''), why: twoWays, link: options };
    // 7.0.0: the size asked needs another wall than the one nearest the south: it is said which way the tables look, and what the other way takes
    const ways = st.busy ? [] : RP.layout.turnedOf(p, res.W, ours), T = st.turned && st.turned.key === A.sizeKey() ? st.turned : null, looks = (d) => d + '\u00b0 ' + RP.sun.compass(d);
    if (ways.length) { const d0 = RP.layout.directions(p, res.W.house, res.W)[0]; return { key: 'auto', value: 'Auto', note: 'faces ' + (ways.length > 1 ? ways.map((d) => RP.sun.compass(d)).join(' and ') : looks(ways[0])), why: T && d0 != null && T.first < res.count ? 'Facing ' + looks(Math.round(G.norm360(res.W.faces - d0))) + ': ' + (T.first ? T.first + ' of ' + (T.want === Infinity ? res.count : T.want) + ' panels fit.' : 'no table fits.') : twoWays, link: options }; }
    if (twoWays) return { key: 'auto', value: 'Auto', note: 'faces ' + RP.layout.waysNow(ours).map((x) => RP.sun.compass(x.deg)).join(' and '), why: twoWays, link: options };
    return { key: 'auto', value: 'Auto', note: st.busy ? 'calculating' : shadowFreeAlt() ? 'shadow-free alternative' : 'optimised', link: options };
  };
  const layoutCell = (o, label) => h('div', { class: 'sv-row' + (o.tone ? ' ' + o.tone : ''), data: { lay: o.key } },
    h(o.link && o.link.label === 'Options' ? 'button' : 'div', { class: 'sv-tx', onclick: o.link && o.link.label === 'Options' ? o.link.run : null }, h('small', { text: label || 'Layout' }), h('b', {}, o.lock ? lockIc() : null, o.value, o.note ? h('em', { text: '· ' + o.note }) : null), o.why ? h('i', { text: o.why }) : null),
    o.act ? h('button', { class: 'sv-act', data: { act: o.act.label === 'Optimise' ? 'optimise' : 'setsize' }, text: o.act.label, onclick: o.act.run }) : o.link ? h('button', { class: 'sv-lk', data: { act: o.link.label.toLowerCase() }, onclick: o.link.run }, o.link.label, chev()) : null);
  /* A6: the Position cell of a table's card: the same statement as the Layout cell, for this table */
  function positionCell(g) {
    const gain = A.gainOf(), mine = !!(gain && gain.tables.some((x) => x.id === g.id)), only = mine && gain.tables.length === 1;
    const optimise = { label: 'Optimise', run: () => P.optimise([g.id]) };
    let o;
    if (!g.fit.ok) o = { key: 'unfit', value: 'Does not fit', tone: 'bad', act: mine ? optimise : null };
    else if (g.t.locked) {
      const loss = only && gain.units >= 10 ? '\u2212' + r10(gain.units) + ' units a year*' : mine ? 'not optimised' : '';
      o = { key: g.t.locked === 'pos' ? 'manual' : 'set', value: g.t.locked === 'pos' ? 'Manual' : 'Locked', lock: true, note: loss || (g.t.locked === 'pos' ? 'placed manually' : 'own settings'), tone: loss ? 'att' : '', act: mine ? optimise : null, link: mine ? null : { label: 'Unlock', run: () => P.unlock([g.id]) } };
    } else o = { key: 'auto', value: 'Auto', note: A.state.busy ? 'calculating' : 'optimised' };
    return layoutCell(o, 'Position');
  }

  /* 6.17.4: the result in one line: panels, kWp, units a year (a tap: the months), solar access; amber only for what
     needs a look. At the head of the Solar tab, and the one line the lowered tray keeps in every tab. */
  const noUnits = P.noUnits = (res) => !!(res && res.shade && res.count && res.units == null);
  P.tens = tens;
  // 7.0.0: whether a panel has shade on any day of the year (the main line); until the year is worked out, on 21 December
  const shadedNow = (res) => { const L = R.mainLine(A.state.plan, A.S, res); return L && L.state !== 'wait' ? L.state === 'shade' : !!(res.shade && res.shade.decPanels); };
  P.strip = function () {
    const res = A.state.res, busy = A.state.busy, sh = busy ? null : res.shade, off = !busy && res.want !== Infinity && res.count !== res.want;
    // (while the layout is worked out, the units and the solar access are not those of the last one: 51% stood there for some seconds before 81%)
    return h('div', { class: 'sv-strip' },
      h('div', { class: off ? 'att' : '', data: { count: off ? 'off' : 'ok' } }, h('b', { class: 'num', text: off ? res.count + ' of ' + res.want : String(res.count) }), h('span', { text: 'panels' })),
      h('div', {}, h('b', { class: 'num', text: (Math.round(res.kwp * 100) / 100).toFixed(2) }), h('span', { text: 'kWp' })),
      // 7.0.0: a city without units per kW has none here, never a 0
      h('button', { data: { gen: 1 }, onclick: () => P.generation() }, noUnits(res) ? h('b', { class: 'txt' }, 'Not set', chev(14)) : h('b', { class: 'num' }, !busy && res.units != null ? r10(res.units) : RP.motion.blank(2.9), chev(14)), h('span', { text: noUnits(res) ? 'units per kW' : 'units a year*' })),
      h('div', { class: !busy && shadedNow(res) ? 'att' : '' }, h('b', { class: 'num' }, sh ? Math.round(sh.score * 100) + '%' : RP.motion.blank(2.2)), h('span', { text: 'solar access' })));
  };
  P.tray = function (t) {
    const st = A.state, p = st.plan, res = st.res, s = p.solar, sh = res.shade, tg = s.target, ours = res.tables.filter((g) => g.ours);
    const off = res.want !== Infinity && res.count !== res.want;
    // the tab's own block in the tray, so that its styles touch no other tab
    const tray = t;
    t = h('div', { class: 'sv' });
    tray.appendChild(t);
    const theirs = res.tables.filter((g) => !g.ours), old = () => { if (!theirs.length) return; t.appendChild(h('div', { class: 'sv-cap' }, h('span', { text: 'Existing panels · shade only' }))); t.appendChild(h('div', { class: 'g ii', data: { list: 'theirs' } }, theirs.map(P.theirRow))); };
    // 7.0.0: a roof the prefabricated structure is not for (stone slabs, metal sheet, clay tiles): one line in the place of an empty layout, and the roof type to correct it
    const none = !ours.length && RP.report.roofText(p, A.S, res);
    if (none) {
      t.appendChild(h('div', { class: 'nt gold ad-n', data: { note: 'roof' }, style: { margin: '4px 12px 0' } }, h('span', { text: none })));
      t.appendChild(h('div', { class: 'sv-row' }, h('button', { class: 'sv-tx', data: { cell: 'rooftype' }, onclick: () => RP.adding.roofType() }, h('small', { text: 'Roof type' }), h('b', { text: PL.ROOFS[PL.roofOf((res.W.house || {}).b || {})].label })), h('button', { class: 'sv-act', data: { act: 'rooftype' }, text: 'Change', onclick: () => RP.adding.roofType() })));
      old(); return;
    }
    // 6.17.4: "*Estimate" stands on the tray's handle, right above the strip (app.js); the strip is P.strip()
    t.appendChild(P.strip());
    // 6.15.1 (the seventh paper, P3): with nothing entered round the house, the units and the shade count an open site
    if (A.aroundOpen() && res.count) t.appendChild(h('div', { class: 'sv-row att', data: { around: 'open' } },
      h('button', { class: 'sv-tx', onclick: () => RP.build.aroundAsk() }, h('small', { text: 'Surroundings' }), h('b', {}, 'Not entered', h('em', { text: '· open site assumed' }))),
      h('button', { class: 'sv-act', text: 'Enter', onclick: () => RP.build.aroundAsk() })));
    // the system size: one control; a size this roof does not take is struck out; any other size in Compare
    const kwOn = tg && tg.kw, custom = tg && (tg.panels || !SIZES.includes(tg.kw)), cap = roofCap();
    const need = (kw) => Math.ceil((kw * 1000) / (s.watt || 580) - 1e-9);
    t.appendChild(h('div', { class: 'sv-cap to' },
      h('span', { data: { size: custom ? 'custom' : 'std' }, text: custom ? 'System size · ' + (tg.panels ? kwWord((tg.panels * s.watt) / 1000) + ' · ' + panelsWord(tg.panels) : tg.kw + ' kW') : 'System size, kW' }),
      h('button', { class: 'sv-lk', data: { act: 'compare' }, onclick: () => P.sizeComparison() }, 'Compare', chev())));
    t.appendChild(h('div', { class: 'sv-seg', data: { sizes: 1 } },
      SIZES.map((kw) => h('button', { class: kwOn === kw ? 'on' : cap != null && need(kw) > cap ? 'no' : '', data: { kw: String(kw) }, 'aria-label': kw + ' kW', text: String(kw), onclick: () => setTarget({ kw }) })),
      h('button', { class: !tg ? 'on' : '', data: { kw: 'max' }, 'aria-label': 'Maximum', text: 'Max', onclick: () => setTarget(null) })));
    // the layout: what it is, and the one command there is
    t.appendChild(layoutCell(P.layoutState()));
    // the tables: each with its panels, how many of them the main line counts as shaded (the day with the most) and its units a year; a row opens its card
    const Y = res.year, bare = noUnits(res), made = !bare && res.units != null && ours.every((g) => g.units != null) ? tens(ours.map((g) => g.units), res.units) : null;
    const rows = ours.map((g, i) => {
      const list = (sh && sh.panels.get(g.id)) || [], d = Y ? (Y.on && Y.on.get(g.id)) || 0 : Y === null && sh ? list.filter((x) => x.dec).length : null, slots = g.panels.length;
      return h('button', { class: 'sv-tr' + (g.fit.ok ? '' : ' bad'), data: { table: g.id, locked: g.t.locked || '' }, onclick: () => A.select({ kind: 'table', id: g.id }) },
        h('b', {}, g.t.locked ? lockIc() : null, g.name),
        h('span', { class: 'num', text: g.count === slots ? String(g.count) : g.count + ' of ' + slots }),
        h('span', { class: 'num' + (d ? ' amb' : '') }, !g.fit.ok ? 'Does not fit' : d == null || A.state.busy ? RP.motion.blank(1.2) : String(d)),
        bare ? null : h('span', { class: 'num' }, made && !A.state.busy ? U.num(made[i]) : RP.motion.blank(2.6)),
        chev());
    });
    t.appendChild(h('div', { class: 'sv-tb' + (bare ? ' nounits' : ''), data: { tables: ours.length } },
      ours.length ? h('div', { class: 'sv-th' }, h('span', { text: 'Table' }), h('span', { text: 'Panels' }), h('span', { text: 'Shaded' }), bare ? null : h('span', { text: 'Generation*' }), h('span')) : null,
      rows,
      h('div', { class: 'sv-add' },
        h('button', { data: { add: 'table' }, onclick: () => P.addTable() }, h('span', { html: icon('plus', 17) }), 'Add table'),
        s.structure.kind === 'prefab' ? h('button', { class: 'sv-lk', data: { act: 'fit' }, onclick: () => P.fitsHere() }, 'Sizes that fit', chev()) : null)));
    // 6.7: the lightning arrester, part of the system
    laRows(t);
    // the design parameters
    const S = s.structure, prefab = S.kind === 'prefab', az = ours[0] ? ours[0].facing : G.norm360(s.facing === 'south' ? 180 : res.W.faces);
    const pcell = (label, value, sub, run, key) => h('button', { class: 'sv-cell', data: { cell: key }, onclick: run }, h('small', { text: label }), h('b', { text: value }), h('i', { text: sub || '\u00a0' }));
    t.appendChild(h('div', { class: 'sv-cap' }, h('span', { text: 'Design parameters' })));
    t.appendChild(h('div', { class: 'sv-cells' },
      pcell('Panel', panelName(s), U.mm(s.L) + ' × ' + U.mm(s.W) + ' mm', panelSheet, 'panel'),
      // 6.20.0: the height it stands at (longer columns: "ASK 9 × 11 ft · HDG"), and the kit it is made of
      pcell('Structure', prefab ? RP.types.nowName(p, A.S) : structName(S), prefab ? RP.types.extText(p) || 'Prefabricated kit' : 'Site-cut · ' + S.rows + (S.rows === 1 ? ' row' : ' rows') + ' · ' + (S.steel === 'hdg' ? 'HDG' : 'GI'), structureSheet, 'structure'),
      pcell('Orientation', s.facing === 'south' ? 'True south' : 'Parallel to walls', 'Azimuth ' + Math.round(az) + '°', orientation, 'orientation'),
      // (7.0.0: a raised structure goes up to the wall and over it unless this plan keeps a width free: "300 mm, Default" stood here and was kept by nobody)
      pcell('Parapet clearance', prefab ? (s.wallGap ? U.mm(s.wallGap) + ' mm' : 'None') : U.mm(s.wallGap != null ? s.wallGap : A.PS().wallGap) + ' mm', (prefab ? s.wallGap : s.wallGap != null) ? 'This plan' : 'Default', () => P.clearancePad(), 'clearance')));
    // 6.3.2: the existing panels on the site, each by its number and the building it stands on
    old();
    t.appendChild(h('div', { style: { height: '6px' } }));
  };
  /* ---------- 6.7: the lightning arrester ----------
     Bharat, 9 Dec (22:46): on a purlin by default, moved to the side of any purlin of any table, or on a pillar
     moved anywhere on the roof; 1 m by default, 2 m or 3 m; its shadow as in the real world. */
  const LAx = RP.la;
  const mWord = (v) => (v % 1000 ? U.mm(v) + ' mm' : v / 1000 + ' m');
  function laRows(t) {
    const res = A.state.res, list = (res.la || []).filter((L) => !L.none);
    if (!res.ours.length && !list.length) return;
    for (const L of list) t.appendChild(h('button', { class: 'sv-kv', data: { la: L.id }, onclick: () => A.select({ kind: 'la', id: L.id }) }, h('span', { text: 'Lightning arrester' }), h('em', { text: mWord(L.h) + ' · ' + (L.on === 'pillar' ? 'on a pillar' : L.table + ', ' + LAx.lineWord(L.k, L.n)) }), chev()));
    if (!list.length) t.appendChild(h('button', { class: 'sv-kv', data: { add: 'la' }, onclick: () => P.addLA() }, h('span', { text: 'Lightning arrester' }), h('em', { class: 'lk', text: 'Add' }), chev()));
  }
  /* a change to an LA of the plan (the default of 6.7 written out first) */
  P.setLA = function (id, fn) {
    A.change((p) => { const x = LAx.stored(p).find((y) => y.id === id); if (x) fn(x, p); }, { keepPanels: true });
  };
  P.addLA = function () {
    const st = A.state, first = st.res.ours[0];
    if (!first) { toast('Add the panels first. The lightning arrester is clamped to a purlin.'); return; }
    let id = null;
    A.change((p) => { const list = LAx.stored(p); id = LAx.newId(p); list.push(list.length ? { id, on: 'purlin', t: first.id, k: -1, side: -1, h: 1000 } : { id, on: 'purlin', t: null, k: -1, side: -1, h: 1000, auto: true }); }, { keepPanels: true });
    if (id) A.select({ kind: 'la', id });
  };
  P.laCard = function (t, L) {
    const st = A.state, res = st.res;
    C.head(t, { pic: h('span', { class: 'it soft', html: icon('arrester', 18) }), name: 'Lightning arrester', line: L.where + ' · ' + mWord(L.h) + (L.moved ? ' · table moved' : '') });
    if (st.mode === 'la') {
      t.appendChild(h('p', { class: 'hint', html: '<b>Tap a gold mark</b> at the end of a purlin. On the top purlin its shadow on the panels is the least.' }));
      t.appendChild(h('div', { class: 'btns' }, h('button', { class: 'bt f', onclick: () => A.setMode(null) }, ic('check', 18), 'Done')));
      return;
    }
    const size = [
      cell('Height', h('span', { class: 'ln' }, h('b', { text: mWord(L.h) }), h('small', { text: 'foot to tip' })), () => pick({ title: 'Height of the lightning arrester', sub: 'Foot to tip.', options: LAx.HEIGHTS.map((v) => ({ label: mWord(v) + (v === 1000 ? ' (standard)' : ''), value: v, on: v === L.h })), onPick: (v) => P.setLA(L.id, (x) => { x.h = v; }) })),
    ];
    const pos = [], up = [cell('Mounting', L.on === 'pillar' ? 'On a pillar' : 'On a purlin end', () => mountPick(L))];
    if (L.on === 'purlin') pos.push(cell('Purlin end', h('span', { class: 'ln' }, h('b', { text: L.table }), h('small', { text: LAx.lineWord(L.k, L.n) + ', ' + L.end + ' end' })), () => A.setMode('la'), 'wide'));
    else {
      const S = res.W.by.get(L.s);
      up.push(cell('Pillar height', h('span', { class: 'ln' }, h('b', { class: 'num', text: U.mm(L.ph) }), h('small', { text: L.autoPh ? 'Level with the panels' : 'From the roof' })), () => pad({ title: 'Height of the pillar', sub: 'Roof surface to the foot of the arrester.', value: L.ph, min: 300, max: 9000, presets: [{ label: 'Level with the panels', value: L.phAuto, on: L.autoPh }].concat([1000, 1500, 2000, 3000].map((v) => ({ label: U.mm(v), value: v, on: !L.autoPh && v === L.ph }))), onDone: (v) => P.setLA(L.id, (x) => { if (v === L.phAuto) delete x.ph; else x.ph = v; }) })));
      if (S) for (const d of PL.onCard(PL.fromWalls([L.at], S).slice(0, 2), res.W.house)) pos.push(cell(PL.sideCell(d, S), A.len(d.d), () => pad({ title: 'From ' + PL.sideName(d, S) + ' to the pillar', sub: d.line ? 'End of the area in use to its middle.' : 'Inside face of the wall to its middle.', value: d.d, min: 100, max: 60000, onDone: (v) => P.setLA(L.id, (x) => { x.at = [Math.round(x.at[0] - d.e.n[0] * (v - d.d)), Math.round(x.at[1] - d.e.n[1] * (v - d.d))]; }) })));
    }
    size.push(h('div', { class: 'cd', data: { tip: 1 } }, h('small', { text: 'Tip above the roof' }), h('span', { class: 'ln' }, h('b', { class: 'num', text: U.mm(L.above) }), A.S.feet !== 'pad' ? h('small', { class: 'num', text: U.ft(L.above) }) : null)));
    C.draw(t, { size: [C.line('size', size)], pos, height: up });
    C.acts(t, [L.on === 'purlin' ? ['move', 'Move', () => A.setMode('la'), 'la-move'] : null,
      ['trash', 'Delete', () => { A.change((p) => { p.la = LAx.stored(p).filter((x) => x.id !== L.id); }, { keepPanels: true }); A.select(null); toast('Lightning arrester deleted. Undo to restore.'); }, 'la-remove']]);
    // its shadow over the year, when the analysis has it
    const y = A.yearNow && A.yearNow(), o = y && y.objects.find((x) => x.id === L.id);
    t.appendChild(h('p', { class: 'hint', data: { lashade: o ? 'yes' : y ? 'no' : 'wait' }, html: o
      ? 'Thin shadow line: ' + (o.panels === 1 ? '1 panel' : 'up to ' + o.panels + ' panels') + ', ' + R.spanText(o, y) + ', ' + R.lengthText(o.days).replace(/^for /, '') + '. Details: Sun tab, Annual shade analysis.'
      : y ? 'No shadow on the panels on any day, ' + R.hourText(A.PS().checkFrom) + ' to ' + R.hourText(A.PS().checkTo) + '.' : 'Its shadow: Sun tab, Annual shade analysis.' }));
    t.appendChild(h('p', { class: 'hint', html: L.on === 'pillar' ? '<b>Press and hold</b> to move the pillar on the roof. Copper, on a GI pipe with a base plate.' : '<b>Press and hold</b> to move it to the end of any purlin. Copper, clamped to the purlin.' }));
  };
  function mountPick(L) {
    pick({ title: 'Mounting', sub: 'Lightning arrester', options: [
      { label: 'On a purlin end', sub: 'Clamped to the end of a purlin. Standard.', value: 'purlin', on: L.on === 'purlin' },
      { label: 'On a pillar', sub: 'On a GI pipe, anywhere on the roof.', value: 'pillar', on: L.on === 'pillar' },
    ], onPick: (v) => {
      if (v === L.on) return;
      const res = A.state.res;
      if (v === 'pillar') {
        // the pillar where the LA was, moved onto the roof inside its parapet
        const g = res.tables.find((x) => x.id === L.t), S = g ? g.surf || res.W.by.get(g.on) : res.W.house;
        let at = L.at.slice();
        if (S) { const inn = G.inset(S.inner, LAx.PLATE / 2 + 60) || S.inner; for (let i = 0; i < 30 && !G.inPoly(inn, at[0], at[1]); i++) at = [at[0] + (S.c[0] - at[0]) * 0.12, at[1] + (S.c[1] - at[1]) * 0.12]; }
        P.setLA(L.id, (x) => { LAx.placed(x); x.on = 'pillar'; x.at = [Math.round(at[0]), Math.round(at[1])]; x.s = S ? S.id : null; delete x.t; delete x.k; delete x.side; delete x.ph; });
      } else {
        // to the purlin end nearest the pillar
        let best = null;
        for (const g of res.ours) for (const e of LAx.ends(g)) { const d = Math.hypot(e.p[0] - L.at[0], e.p[1] - L.at[1]); if (!best || d < best.d) best = { d, e }; }
        if (!best) { toast('Add the panels first. The lightning arrester is clamped to a purlin.'); return; }
        P.setLA(L.id, (x) => { LAx.placed(x); x.on = 'purlin'; x.t = best.e.t; x.k = best.e.k; x.side = best.e.side; delete x.at; delete x.s; delete x.ph; });
      }
    } });
  }

  /* 6.3.2: Generation (a tap on the units): the units of each month as bars, then the year, the units a
     day from the lowest month to the best, the best and the lowest months. As SolarSquare works it out:
     1,310 units per kW a year for Uttar Pradesh spread over the months, then our own tilt and facing
     and the shade found on this roof, month by month. Always in the app; on page 10 of the PDF only
     when Company settings, Design PDF and video says so. */
  P.generation = function () {
    const st = A.state, res = st.res, p = st.plan;
    if (!res || !res.count) { toast('Add the panels first.'); return; }
    // 7.0.0: a city nobody has given units per kW for: said, with the way to enter them
    if (noUnits(res)) {
      const c = RP.cities.of(p, A.S), name = (c && c.name) || p.site.city || 'this city';
      const may = RP.company.may();
      sheet({ title: 'Generation', content: (api) => [h('div', { class: 'g' }, RP.ui.row('Units per kW a year', name, 'Not set', null, { key: 'units', vc: 'gold' })), h('p', { class: 'cap', text: 'No generation estimate for this plan.' + (may ? '' : ' Set by the Owner in Company settings, Cities.') }),
        may ? h('div', { class: 'acts pad' }, h('button', { class: 'bt f bl', data: { act: 'cities' }, onclick: () => { api.close(); RP.settings.part('cities'); } }, 'Open Cities')) : null] });
      return;
    }
    if (!res.unitsMonth) { toast('Shadow analysis in progress.'); return; }
    const month = res.unitsMonth, bm = R.bestMonths(month);
    const r10 = (v) => U.num(Math.round(v / 10) * 10), pct = (v) => (Math.abs(v) < 0.0005 ? 'No change' : Math.abs(v * 100).toFixed(1) + '% ' + (v > 0 ? 'more' : 'less'));
    const where = [R.kwText(res.kwp).replace(' kW', ' kWp'), p.site.address].filter(Boolean).join(' at ');
    sheet({ title: 'Generation', sub: 'Estimate for ' + where, tall: true, content: () => [
      h('div', { class: 'gen' },
        h('div', { class: 'head' }, h('b', { text: 'Units a month*' }), h('span', { text: res.ours.some((g) => g.loss > 0.001) ? 'with the shade on this roof' : 'no shade on this roof' })),
        RP.ui.monthBars(month)),
      // 6.16.0 (Bharat, 22 Dec: "use the solar square generation formula all over everywhere"): the working, a line each:
      // system size x units per kW a year for the state, then what this roof changes
      res.gen ? h('div', { class: 'lbl', text: 'Calculation' }) : null,
      res.gen ? h('div', { class: 'g', data: { gen: 'work' } },
        h('div', { class: 'kv', data: { work: 'base' } }, h('span', { class: 'k' }, R.kwText(res.kwp) + ' \u00d7 ' + U.num(res.gen.per) + ' units', h('small', { text: 'System size \u00d7 units per kW a year (' + ((RP.cities.of(p, A.S) || RP.cities.home(A.S) || {}).name || 'Company settings') + ')' })), h('span', { class: 'vv dark', text: r10(res.gen.base) })),
        h('div', { class: 'kv', data: { work: 'dir' } }, h('span', { class: 'k' }, 'Tilt and azimuth', h('small', { text: res.ours.map((g) => 'Tilt ' + g.tiltDeg.toFixed(1) + '\u00b0, azimuth ' + Math.round(g.facing) + '\u00b0 ' + RP.sun.compass(g.facing)).filter((x, i, a) => a.indexOf(x) === i).join(' \u00b7 ') })), h('span', { class: 'vv dark', text: pct(res.gen.dir / res.gen.base - 1) })),
        h('div', { class: 'kv', data: { work: 'shade' } }, h('span', { class: 'k' }, 'Shading loss', h('small', { text: R.lossParts(res, A.PS()) || 'Shade on this roof, by the cells of each panel' })), h('span', { class: 'vv' + (res.shade && res.shade.loss > 0.05 ? ' gold' : ' dark'), text: pct(res.gen.units / res.gen.dir - 1) })),
        h('div', { class: 'kv ok' }, h('span', { class: 'k' }, 'Generation*', h('small', { text: 'Units a year' })), h('span', { class: 'vv', data: { gen: 'year' }, text: r10(res.units) }))) : null,
      h('div', { class: 'lbl', text: 'This system' }),
      h('div', { class: 'g' },
        res.unitsDay ? h('div', { class: 'kv' }, h('span', { class: 'k', text: 'Generation a day*' }, h('small', { text: 'Monthly generation, minimum to maximum' })), h('span', { class: 'vv', text: Math.round(res.unitsDay[0]) + ' to ' + Math.round(res.unitsDay[1]) })) : null,
        res.units != null && res.kwp > 0 ? h('div', { class: 'kv' }, h('span', { class: 'k', text: 'Specific yield*' }, h('small', { text: 'Units per kW a year' })), h('span', { class: 'vv', data: { gen: 'yield' }, text: U.num(Math.round(res.units / res.kwp)) })) : null,
        bm ? h('div', { class: 'kv' }, h('span', { class: 'k', text: 'Peak months' }), h('span', { class: 'vv dark', text: bm.best.join(', ') })) : null,
        bm ? h('div', { class: 'kv' }, h('span', { class: 'k', text: 'Minimum months' }), h('span', { class: 'vv dark', text: bm.low.join(', ') })) : null),
      h('p', { class: 'hint', style: { padding: '12px 22px 18px' }, text: RP.doc.estimate(A.PS(), 'months') }),
    ] });
  };
  /* 6.3.2: where existing panels stand, in words: "On our roof", "On the roof of Neighbour 2", "On the
     mumty of Neighbour 2" */
  P.where = function (g) {
    const W = A.state.res.W, w = g.surf || W.by.get(g.on);
    if (!w) return 'On the ground';
    if (w === W.house) return 'On the house roof';
    const root = W.by.get(w.root) || w;
    if (w === root) return 'On the roof of ' + PL.theName(w.label);
    return 'On ' + PL.theName(w.label) + ' of ' + (root === W.house ? 'the house' : PL.theName(root.label));
  };
  /* a row of existing panels on the Solar tab: "Existing 1", their number and their building. 7.0.0: a row like every list; to 6.21.0 a tile of 84 px, its building in three lines */
  P.theirRow = function (g) {
    const W = A.state.res.W, w = g.surf || W.by.get(g.on), root = w ? W.by.get(w.root) || w : null;
    const n = g.name.replace('Existing panels ', '');
    return h('button', { class: 'c', data: { theirs: g.id }, onclick: () => P.showTheirs(g.id) }, RP.thumbs.el('theirs', 36),
      h('div', { class: 'm' }, h('div', { class: 't', text: 'Existing ' + n }), h('div', { class: 's', text: g.count + (g.count === 1 ? ' panel · ' : ' panels · ') + (!root ? 'Ground' : root === W.house ? 'House roof' : root.label) })), h('span', { class: 'chv', html: icon('chev', 16) }));
  };
  /* picks existing panels and turns the view to them, with the roof they stand on */
  P.showTheirs = function (id) {
    const st = A.state, g = st.res.tables.find((x) => x.id === id);
    if (!g) return;
    st.tab = 'solar';
    A.select({ kind: 'table', id });
    const top = g.base + (g.t.back || 0), pts = [];
    for (const v of g.foot) pts.push([v[0], v[1], g.base], [v[0], v[1], top]);
    if (g.surf) for (const v of g.surf.poly) pts.push([v[0], v[1], g.surf.top]);
    const c = RP.cam.state();
    RP.cam.go(RP.cam.frame(null, { yaw: c.yaw, pitch: Math.max(0.62, Math.min(1.1, c.pitch)), points: pts, margin: 0.14 }), { keepOut: false });
  };

  /* ---------- 6.17.0: the layout follows the person (the eighth paper, rules A1 to A6) ----------
     A1: a table moved or turned by hand is locked where it was put (t.locked 'pos'); a table with its own column height
     or its own empty places is kept as built ('set'). Only that table: the others stay automatic.
     A4: a change of size, panel, layout option or orientation lays the unlocked tables out again, without a question.
     A locked table stays; only when its panels are more than the new size takes, one question names it. */
  const unitsText = (v) => U.num(Math.round(v / 10) * 10);
  P.unitsWord = (a, b) => (Math.round(a / 10) === Math.round(b / 10) ? unitsText(b) + ' units a year*, unchanged' : 'from ' + unitsText(a) + ' to ' + unitsText(b) + ' units a year*');
  /* a table changed by hand: its position ('pos') or its build ('set') is the person's from now on */
  const lockTable = (p, t, how) => SO.lock(p, t, how);
  /* the size and the sets follow the tables: after Add table, Copy, Delete, a table's size, a panel added or removed */
  const follow = (p) => SO.sizeFromTables(p);
  /* the one question of A4: the locked tables whose panels the new size cannot take. run(release): the change itself,
     told which tables to release first */
  function askLocked(change, run) {
    const p = PL.clone(A.state.plan);
    change(p);
    const { over, want } = RP.layout.lockedOver(p, A.S);
    if (!over.length) { run([]); return; }
    const names = over.map((x) => (A.table(x.id) || {}).name || 'Table'), n = over.reduce((a, x) => a + x.count, 0);
    const list = names.length > 2 ? names.slice(0, -1).join(', ') + ' and ' + names[names.length - 1] : names.join(' and ');
    confirm({ title: 'Release ' + (over.length === 1 ? names[0] : over.length + ' locked tables') + '?', text: (over.length === 1 ? names[0] + ' is locked with ' + panelsWord(n) : list + ' are locked with ' + panelsWord(n)) + '. This size takes ' + panelsWord(want) + '.', yes: 'Release and lay out', no: 'Cancel' })
      .then((y) => { if (y) run(over.map((x) => x.id)); });
  }
  function setTarget(tg) {
    const cur = A.state.plan.solar.target, same = JSON.stringify(cur === undefined ? null : cur) === JSON.stringify(tg === undefined ? null : tg);
    // the same size again: nothing to do where a table is locked and the size is there; else the layout is made anew (7.0.0)
    if (same && !A.state.res.ours.some((g) => g.t.locked)) { if (!A.state.busy) A.placePanels(); return; }
    if (same && A.state.res.count === A.state.res.want) return;
    const change = (p) => { p.solar.target = tg; delete p.solar.sets; };
    askLocked(change, (ids) => A.change((p) => { if (ids.length) SO.unlock(p, ids); change(p); }, { placeAgain: true }));
  }
  P.setTarget = setTarget;
  /* a change to the solar settings: the tables the app placed are laid out again (again: true); a locked table takes the
     change where it stands. again 'swap': a prefabricated kit for a site-cut structure or back takes new tables.
     o.after: run once the change is made (a sheet drawn again) */
  function setSolar(fn, again, o) {
    o = o || {};
    applySolar(fn, again);
    if (o.after) o.after();
  }
  function applySolar(fn, again) {
    const was = A.state.plan.solar.structure.kind;
    let swap = false;
    A.change((p) => {
      fn(p.solar);
      const S = p.solar.structure;
      // from a cut structure to the kit or back: the tables are of another make, so they are laid out again
      swap = (was === 'prefab') !== (S.kind === 'prefab');
      if (swap) { p.tables = p.tables.filter((t) => t.ours === false); delete p.solar.sets; return; }
      const sizes = S.kind === 'prefab' ? SO.sizesOf(p) : [];
      for (const t of p.tables) if (t.ours !== false) {
        if (t.size) { if (sizes.length && !K.partsOf(t.size).every((x) => sizes.includes(x))) t.size = sizes.find((k) => K.slots(kitOf(p), k, p.solar.W) >= K.slots(kitOf(p), t.size, p.solar.W)) || sizes[sizes.length - 1]; continue; }
        t.front = S.front; t.back = S.back; t.kind = S.kind; t.portrait = S.portrait; if (again === 'rows') t.rows = S.rows;
      }
    }, { placeAgain: again === true || swap });
  }
  function orientation() {
    const st = A.state, s = st.plan.solar, W = st.res.W, walls = RP.layout.directions(Object.assign({}, st.plan, { solar: Object.assign({}, s, { facing: 'walls' }) }), W.house, W)[0] || 0;
    const azOf = (how) => Math.round(how === 'south' ? 180 : G.norm360(W.faces - walls));
    pick({ title: 'Orientation', sub: 'Direction of the panels. True south: azimuth 180°.', options: [['walls', 'Parallel to walls'], ['south', 'True south']].map(([v, l]) => ({ label: l, sub: 'Azimuth ' + azOf(v) + '°', value: v, on: (s.facing === 'south') === (v === 'south') })),
      onPick: (v) => { if ((s.facing === 'south') !== (v === 'south')) setSolar((x) => { x.facing = v; }, true); } });
  }

  /* ---------- Optimise (A3) ----------
     The locked tables, and a table that does not fit, moved to their optimised positions (RP.layout.best): the gain is
     worked out in the background (A.gainLater) and the command shows only when there is one. It releases the position
     lock: the table is automatic again. Undo restores. ids: only these tables (a table's card). */
  P.optimise = async function (ids) {
    const st = A.state;
    if (st.busy || !st.res || !st.res.ours.length) return;
    let g = A.gainOf();
    // the positions were found for all those tables together: one of several is searched again by itself
    if (!g || (ids && !(g.ids.length === ids.length && ids.every((id) => g.ids.includes(id))))) {
      const want = ids || st.res.ours.filter((x) => x.t.locked || !x.fit.ok).map((x) => x.id);
      if (!want.length) return;
      const r = await A.job('Optimising position', ({ plan, pause, cancelled }) => RP.layout.best(plan, A.S, { ids: want, pause, cancelled }));
      if (!r) return;
      if (r.why) { st.layoutNote = { ver: st.plan.updated, text: r.why }; A.redraw(); return; }
      g = { ids: want, tables: r.moved ? r.tables : [] };
    }
    const move = g.tables.filter((x) => !ids || ids.includes(x.id)), free = ids || g.ids;
    // A3: the tables stay what they are and move. With no lock left the layout is automatic again: the sets stay the
    // person's unless they are the ones Auto chose for this roof and size (then the Layout cell reads Auto again)
    const o = st.options, autos = o && o.key === A.sizeKey() ? (o.list.find((x) => x.chosen) || {}).sizes : null;
    A.change((p) => {
      for (const x of move) { const t = p.tables.find((y) => y.id === x.id); if (t) Object.assign(t, { on: x.on, cx: x.cx, cy: x.cy, az: x.az, skip: x.skip }, x.size ? { size: x.size } : {}); }
      for (const t of p.tables) if (free.includes(t.id) && t.locked === 'pos') delete t.locked;
      const ours = p.tables.filter((t) => t.ours !== false);
      if (!ours.some((t) => t.locked) && !p.solar.sets && p.solar.structure.kind === 'prefab' && ours.every((t) => t.size) && !(autos && sameKeys(autos, ours.map((t) => t.size)))) p.solar.sets = ours.map((t) => t.size);
    }, { keepPanels: true });
    A.shadeNow();
  };
  P.best = P.optimise;
  /* a table released: the app may move or replace it again */
  P.unlock = function (ids) {
    A.change((p) => SO.unlock(p, ids || null), { keepPanels: true });
  };
  // what the last search could not do, until the plan changes (a table's card)
  function bestNote(t, id) {
    const st = A.state, n = st.bestNote;
    if (!n || n.ver !== st.plan.updated || (id && n.ids && !n.ids.includes(id))) return;
    t.appendChild(h('div', { class: 'nt ' + (n.bad ? 'gold' : 'mint'), data: { best: n.bad ? 'no' : 'ok' } }, h('span', { text: n.text })));
  }

  /* ---------- what a layout gives, counted on a copy ---------- */
  /* the plan with these tables of ours in place of its own (none locked) */
  const withTables = (tables, fn) => { const q = PL.clone(A.state.plan); q.tables = q.tables.filter((t) => t.ours === false).concat((tables || []).map((t) => { const c = PL.clone(t); delete c.locked; return c; })); if (fn) fn(q); SO.syncMode(q); return q; };
  function outcome(q) {
    const r = R.evaluate(q, A.S);
    R.shadeOf(q, A.S, r);
    const pl = SO.partsOf(q, r), dec = new Set();
    r.shade.panels.forEach((list, id) => list.forEach((x) => { if (x.dec) dec.add(id + ':' + x.i); }));
    return { r, decSet: dec, want: r.want, count: r.count, kwp: r.kwp, units: r.units, dec: r.shade.decPanels, access: r.shade.score, columns: r.ours.reduce((a, g) => a + g.legs.length, 0), kg: pl ? Math.round(pl.kg) : null, keys: r.ours.map((g) => g.size || g.rows + 'x' + g.cols), slots: r.ours.reduce((a, g) => a + g.panels.length, 0), fit: r.ours.length > 0 && r.ours.every((g) => g.fit.ok), points: R.toReview(r).length };
  }
  /* the roof from above, small: the tables of a layout, the panels shaded on 21 December in amber */
  function thumb(o, w, hh) {
    const NS = 'http://www.w3.org/2000/svg', el = (tag, at) => { const e = document.createElementNS(NS, tag); for (const k of Object.keys(at)) e.setAttribute(k, at[k]); return e; };
    const W = o.r.W, H = W.house;
    if (!H) return h('span', { class: 'sv-th0' });
    // 7.0.0: of a part of a roof that part with what stands on the roof, not the building as it is drawn past it
    const M = PL.measured(H), own = W.list.filter((k) => k !== H && k.root === H.id && k.poly && k.shape === 'prism' && !(k.k && k.k.wall)), bb = M.part ? G.bbox([].concat(M.poly, ...own.map((k) => k.poly))) : H.bb, pd = 4, sc = Math.min((w - pd * 2) / (bb[2] - bb[0]), (hh - pd * 2) / (bb[3] - bb[1]));
    const ox = (w - (bb[2] - bb[0]) * sc) / 2, oy = (hh - (bb[3] - bb[1]) * sc) / 2;
    const X = (x) => (ox + (x - bb[0]) * sc).toFixed(1), Y = (y) => (hh - oy - (y - bb[1]) * sc).toFixed(1), pts = (poly) => poly.map((q) => X(q[0]) + ',' + Y(q[1])).join(' ');
    const g = el('svg', { viewBox: '0 0 ' + w + ' ' + hh, width: w, height: hh, class: 'sv-thumb', 'aria-hidden': 'true' });
    g.appendChild(el('polygon', { points: pts(M.part ? M.poly : H.poly), fill: '#C9C3B8' }));
    g.appendChild(el('polygon', { points: pts(M.part ? M.poly : H.inner || H.poly), fill: '#F3EFE7' }));
    for (const k of own) g.appendChild(el('polygon', { points: pts(k.poly), fill: k.kind === 'mumty' || k.kind === 'room' || k.kind === 'part' ? '#B4AEA3' : '#CFCAC1' }));
    for (const t of o.r.ours) for (const q of t.panels) if (!q.skip) g.appendChild(el('polygon', { points: pts(q.foot), fill: o.decSet.has(t.id + ':' + q.i) ? '#E8A21C' : '#1F3F78', stroke: '#F3EFE7', 'stroke-width': 0.5 }));
    return g;
  }
  const slotsOfKey = (p, k) => (/^\d+x\d+$/.test(k) && !K.sizeOf(kitOf(p), k) ? k.split('x').reduce((a, b) => a * b, 1) : K.slots(kitOf(p), k, p.solar.W));
  /* "2 tables · 8 + 4 panels": the tables by the panels they take, the biggest first */
  const optionName = (p, keys) => {
    const ks = keys.slice().sort((a, b) => slotsOfKey(p, b) - slotsOfKey(p, a)), n = ks.map((k) => slotsOfKey(p, k));
    // a joined table says the sets it is joined from: "1 table · 12 panels (8 + 4)"
    const made = ks.length <= 2 ? ks.filter(isJoined).map((k) => '(' + K.partsOf(k).map((x) => slotsOfKey(p, x)).join(' + ') + ')') : [];
    return tablesWord(n.length) + ' · ' + (n.length > 4 ? n.reduce((a, b) => a + b, 0) : n.join(' + ')) + ' panels' + (made.length === 1 ? ' ' + made[0] : '');
  };
  const shadeShort = (n) => (n ? panelsWord(n) + ' shaded, 21 Dec' : 'Shadow-free, 21 Dec');
  const sameKeys = (a, b) => a.length === b.length && a.map((k) => K.partsOf(k).slice().sort().join('+')).sort().join('|') === b.map((k) => K.partsOf(k).slice().sort().join('+')).sort().join('|');

  /* the options the last layout weighed, each counted (units, panels shaded, columns, steel): in the background, for the
     Layout cell ("shadow-free alternative") and so that Layout options opens at once */
  P.optionsLater = function () {
    const st = A.state, o = st.options;
    if (!o || o.done || o.busy) return;
    o.busy = true;
    const step = (i) => {
      if (st.options !== o || !st.plan || o.key !== A.sizeKey()) { o.busy = false; return; }
      if (i >= o.list.length) { o.busy = false; o.done = true; A.redraw(); return; }
      try { if (!o.list[i].res) o.list[i].res = outcome(withTables(o.list[i].tables)); } catch (e) { console.log('ROOFAPP error options ' + (e && e.stack)); o.busy = false; return; }
      setTimeout(() => step(i + 1), 0);
    };
    setTimeout(() => step(0), 60);
  };

  /* ---------- Layout options (the eighth paper, B; in place of Sets) ----------
     Each option of this size at its optimised position, with its plan, its panels shaded on 21 December, its units a
     year, the difference to the current layout, its columns and its steel. The current layout first. Auto releases
     every lock and takes the app's own choice. On a house that does not face south, the two orientations first. */
  P.layoutOptions = function () {
    const st = A.state;
    if (st.busy) return;
    if (!st.res.shade) A.shadeNow();
    const p0 = st.plan, prefab = p0.solar.structure.kind === 'prefab', want = SO.panelsWanted(p0);
    const M = { cur: outcome(PL.clone(p0)), list: null, busy: false, api: null, facing: null };
    const manual = st.res.ours.some((g) => g.t.locked), chosenSets = Array.isArray(p0.solar.sets) && p0.solar.sets.length > 0;
    const load = async () => {
      const o = st.options;
      if (o && o.key === A.sizeKey()) { for (const x of o.list) if (!x.res) x.res = outcome(withTables(x.tables)); o.done = true; M.list = o.list; return; }
      if (!prefab || want === Infinity) { M.list = []; return; }
      M.busy = true;
      const key = A.sizeKey();
      const r = await A.job('Calculating layout options', ({ plan, pause, cancelled }) => { plan.tables = plan.tables.filter((t) => t.ours === false); delete plan.solar.sets; return RP.layout.place(plan, A.S, { all: true, weigh: true, pause, cancelled }); });
      M.busy = false;
      if (!r || !M.api || !M.api.isOpen()) return;
      const list = r.options || [];
      for (const x of list) x.res = outcome(withTables(x.tables));
      st.options = { key, list, done: true };
      M.list = list;
    };
    // the two orientations, each as the app would lay it out (only where they differ)
    const loadFacing = async () => {
      const W = st.res.W, walls = RP.layout.directions(Object.assign({}, p0, { solar: Object.assign({}, p0.solar, { facing: 'walls' }) }), W.house, W)[0] || 0;
      if (Math.abs(G.norm180(G.norm360(W.faces - walls) - 180)) < 0.6) return;
      const other = p0.solar.facing === 'south' ? 'walls' : 'south';
      const r = await A.job('Calculating layout options', async ({ plan, pause, cancelled }) => { plan.tables = plan.tables.filter((t) => t.ours === false); delete plan.solar.sets; plan.solar.facing = other; const x = await RP.layout.place(plan, A.S, { all: true, pause, cancelled }); return x ? plan : null; });
      if (!r || !M.api || !M.api.isOpen()) return;
      M.facing = { how: other, res: outcome(r) };
    };
    /* 7.0.0 (the third improvement round: half of a twin house in Ahmedabad: two tables that look east and west, 5,470 units, where one of the same panels towards the road makes 5,900 and stands 265 mm past the
       front wall): the app lays no panel past the outside of the house (Bharat, 5 Dec: "never done on purpose"). Where one such layout makes clearly more than all the others, it stands here with its mm, for a
       person to take. WORTH: 3% more units a year, or a panel more (Claude's number, open points) */
    const auto = !manual && !chosenSets, WORTH = 1.03, gain = (o) => (o.units == null ? o.access * o.count : o.units), open = () => !!M.api && M.api.isOpen();
    const loadPast = async () => {
      if (!prefab || want === Infinity || !open()) return;
      const r = await A.job('Calculating layout options', async ({ plan, pause, cancelled }) => { plan.tables = plan.tables.filter((t) => t.ours === false); delete plan.solar.sets; const x = await RP.layout.place(plan, A.S, { all: true, out: true, pause, cancelled }); return x ? plan : null; });
      if (!r || !open()) return;
      const o = outcome(r), all = [M.cur].concat((M.list || []).map((x) => x.res)), over = [].concat(...o.r.ours.map((g) => (g.fit && g.fit.out) || []));
      if (!over.length || o.r.ours.some((g) => !g.fit.ok) || !(o.count > Math.max(...all.map((x) => x.count)) || gain(o) > Math.max(...all.map(gain)) * WORTH)) return;
      const top = over.slice().sort((a, b) => b.mm - a.mm)[0], free = over.map((x) => x.above).filter((v) => v != null);
      M.past = { res: o, text: U.mm(top.mm) + ' mm past ' + top.wall + (free.length ? ', clearance ' + U.mm(Math.min(...free)) + ' mm' : '') };
    };
    const takePast = () => { const own = M.past.res.r.ours.map((g) => Object.assign(PL.clone(g.t), { locked: 'pos' })); M.api.close(); A.change((p) => { p.tables = p.tables.filter((t) => t.ours === false).concat(own); delete p.solar.sets; SO.syncMode(p); }, { keepPanels: true }); };
    const apply = (fn) => { M.api.close(); A.change((p) => { SO.unlock(p, null); fn(p); }, { placeAgain: true }); };
    // 7.0.0 (the fourth improvement round): what a person would have to live with stands on the option itself, before it is taken
    // (only what the layout itself brings: a lift room before the door is the same in all of them, and stood under each)
    const points = (o) => R.toReview(o.r).filter((i) => i.ref.table || i.ref.by).slice(0, 2).map((i) => i.short);
    const row = (o, name, sub, cur, run, key) => {
      // 7.0.0: without units per kW the options are compared by their solar access
      const none = o.units == null || M.cur.units == null, val = (x) => (none ? Math.round(x.access * 100) : Math.round(x.units / 10) * 10), d = cur ? null : val(o) - val(M.cur);
      return h('button', { class: 'sv-opt' + (cur ? ' cur' : ''), data: { opt: key }, disabled: cur && !run ? true : null, onclick: run || null },
        thumb(o, 76, 76),
        h('span', { class: 'm' }, h('b', { text: name }), h('span', { class: o.dec ? 'amb' : 'ok' }, shadeShort(o.dec), points(o).map((x) => h('em', { data: { point: 1 }, text: x }))), h('small', { text: sub })),
        h('span', { class: 'val' }, h('b', { class: 'num', text: none ? val(o) + '%' : r10(o.units) }), h('small', { text: none ? 'solar access' : 'units a year*' }), cur ? h('i', { class: 'cur', text: 'Current' }) : h('i', { class: d > 0 ? 'up' : d < 0 ? 'dn' : '', text: d ? (d > 0 ? '+' : '\u2212') + U.num(Math.abs(d)) + (none ? '%' : '') : '0' })));
    };
    // the empty slots, the columns and the steel of an option; each stays whole where the line wraps
    // (7.0.0: and the way its tables look, where the options look different ways)
    const looks = (o) => [...new Set(o.r.ours.map((g) => RP.sun.compass(g.facing)))].sort().join(' and ');
    const steel = (o) => { const e = o.slots - o.count, ways = new Set([M.cur].concat((M.list || []).map((x) => x.res), M.past ? [M.past.res] : []).filter((x) => x && x.count).map(looks)); return [ways.size > 1 ? 'Facing ' + looks(o) : '', e > 0 ? e + (e === 1 ? ' empty slot' : ' empty slots') : '', o.columns + ' columns', o.kg != null ? U.num(o.kg) + ' kg steel' : ''].filter(Boolean).map((x) => x.replace(/ /g, '\u00a0')).join(' · '); };
    const content = (api) => {
      M.api = api;
      const out = [], cur = M.cur, p = st.plan;
      // the current layout: the app's own choice, a chosen option, or tables placed manually
      const curName = cur.count ? optionName(p, cur.keys) : 'No table placed';
      out.push(h('div', { class: 'lbl', text: 'Current' }));
      out.push(h('div', { class: 'sv-opts' }, row(cur, curName, (manual ? 'Manual · ' : chosenSets ? 'Selected option · ' : 'Auto · ') + steel(cur), true, null, 'current')));
      if (manual || chosenSets) out.push(h('div', { class: 'sv-opts', style: { marginTop: '8px' } }, h('button', { class: 'sv-auto', data: { opt: 'auto' }, onclick: () => apply((x) => { delete x.solar.sets; }) }, h('span', { class: 'm' }, h('b', { text: 'Auto' }), h('small', { text: manual ? 'Releases ' + (st.res.ours.filter((g) => g.t.locked).length === 1 ? 'the locked table' : 'every locked table') + '. The option with the most units a year*.' : 'The option with the most units a year*, no panel past the outer walls.' })), chev(18))));
      // (what makes clearly more stands first)
      if (M.past && (M.shown || auto)) {
        out.push(h('div', { class: 'lbl', text: 'Panels past the outer wall' }));
        out.push(h('div', { class: 'sv-opts' }, row(M.past.res, optionName(p, M.past.res.keys), M.past.text + ' · ' + steel(M.past.res), false, takePast, 'past')));
      }
      if (M.list == null || !M.shown) out.push(h('div', { class: 'sv-wait', data: { wait: 1 } }, RP.motion.mark('roof', 'Calculating alternatives', 22)));
      else {
        const alts = M.list.filter((x) => !(!manual && sameKeys(x.sizes, cur.keys)));
        if (alts.length) {
          out.push(h('div', { class: 'lbl', text: 'Alternatives' }));
          out.push(h('div', { class: 'sv-opts' }, alts.map((x, i) => row(x.res, optionName(p, x.sizes), steel(x.res), false, () => apply((q) => { q.solar.sets = x.sizes.slice(); }), 'alt' + i))));
        } else if (prefab && want !== Infinity && !M.past) out.push(h('p', { class: 'cap', data: { alts: 0 }, text: 'No other option of this size fits on this roof.' }));
      }
      if (M.facing) {
        const f = M.facing, lab = (how) => (how === 'south' ? 'True south' : 'Parallel to walls');
        out.push(h('div', { class: 'lbl', text: 'Orientation' }));
        out.push(h('div', { class: 'sv-opts' }, row(f.res, lab(f.how), 'Azimuth ' + Math.round(f.res.r.ours[0] ? f.res.r.ours[0].facing : 180) + '° · ' + (f.res.count ? optionName(p, f.res.keys) : 'no table placed'), false, () => apply((x) => { x.solar.facing = f.how; delete x.solar.sets; }), 'facing')));
      }
      if (prefab) out.push(h('div', { class: 'sv-opts', style: { marginTop: '12px' } }, h('button', { class: 'sv-auto', data: { act: 'fit' }, onclick: () => { api.close(); P.fitsHere(null, false); } }, h('span', { class: 'm' }, h('b', { text: 'Table sizes that fit' }), h('small', { text: 'Each table size on this roof, with its margin' })), chev(18))));
      out.push(h('p', { class: 'cap', text: '*Estimate. Each option at its optimised position. Undo restores the previous layout.' }));
      return out;
    };
    sheet({ title: 'Layout options', sub: () => (want === Infinity ? 'Maximum' : panelsWord(want) + ' · ' + R.kwText((want * p0.solar.watt) / 1000)) + ' · ' + panelName(p0.solar), tall: true, content, onClose: () => { if (st.busy === 'Calculating layout options') { st.job++; st.busy = false; A.redraw(); } } });
    // (each stands under what is there already, so that nothing moves under a finger: beside the app's own choice the one past the wall is there in a second, the alternatives after it, the other orientation last)
    (auto ? loadPast().then(() => { if (open() && M.past) M.api.refresh(); return load(); }) : load().then(loadPast)).then(() => { M.shown = true; if (open()) M.api.refresh(); return loadFacing(); }).then(() => { if (open() && M.facing) M.api.refresh(); });
  };

  /* ---------- Size comparison (the eighth paper, B; in place of the chip Other) ----------
     Every size on this roof as the app would lay it out: panels, panels shaded on 21 December, solar access, units a
     year. A size that does not fit whole says how many panels the roof takes. Calculated row after row when the sheet
     opens and kept until the roof or the system changes. Custom size under it. */
  P.sizeComparison = function () {
    const st = A.state;
    if (st.busy) return;
    const p0 = st.plan, key = A.siteKey();
    if (!st.sizes || st.sizes.key !== key) st.sizes = { key, rows: {}, max: null };
    const C = st.sizes, order = SIZES.concat([0]), M = { api: null, stop: false };
    const need = (kw) => Math.ceil((kw * 1000) / (p0.solar.watt || 580) - 1e-9);
    const calc = async () => {
      for (const kw of order) {
        if (M.stop || st.sizes !== C) return;
        if (C.rows[kw]) continue;
        // a size past what the roof takes needs no layout of its own: it is Maximum
        if (kw && C.max != null && need(kw) > C.max) { C.rows[kw] = { short: true, count: C.max, want: need(kw) }; if (M.api && M.api.isOpen()) M.api.refresh(); continue; }
        const r = await A.job('Calculating size comparison', async ({ plan, pause, cancelled }) => { plan.tables = plan.tables.filter((t) => t.ours === false); delete plan.solar.sets; plan.solar.target = kw ? { kw } : null; const x = await RP.layout.place(plan, A.S, { all: true, pause, cancelled }); return x ? plan : null; });
        if (!r) return;
        const o = outcome(r);
        C.rows[kw] = { count: o.count, want: kw ? need(kw) : null, short: !!kw && o.count < need(kw), dec: o.dec, access: o.access, units: o.units, kwp: o.kwp, tables: r.tables.filter((t) => t.ours !== false), sets: o.keys };
        // (7.0.0: Maximum is never under a size of the list that stands whole: one house in twenty takes a panel frame more when its tables are packed for a size. It is that size then)
        const top = kw ? null : SIZES.filter((k) => C.rows[k] && !C.rows[k].short && C.rows[k].count > o.count).sort((x, y) => C.rows[y].count - C.rows[x].count)[0];
        if (top) C.rows[0] = Object.assign({}, C.rows[top], { from: top });
        if (!kw || C.rows[kw].short) C.max = Math.max(C.max || 0, C.rows[kw].count);
        if (M.api && M.api.isOpen()) M.api.refresh(); else return;
      }
    };
    const take = (kw) => {
      M.stop = true; M.api.close();
      setTarget(kw ? { kw } : null);
    };
    const content = (api) => {
      M.api = api;
      const tg = st.plan.solar.target, cur = (kw) => (kw ? tg && tg.kw === kw : !tg);
      const rows = order.map((kw) => {
        const x = C.rows[kw], name = kw ? kw + ' kW' : 'Maximum';
        // 6.19.1: the size being worked out has the loader, the ones after it their places
        if (!x) { const now = order.find((k) => !C.rows[k]) === kw; return h('div', { class: 'sv-sz wait', data: { size: String(kw || 'max'), now: now ? '1' : '' } }, h('b', { text: name }), now ? h('span', { class: 'why' }, RP.motion.mark('roof', 'Calculating', 18)) : [1.3, 0.9, 2, 2.6].map((w) => h('span', { class: 'num' }, RP.motion.blank(w)))); }
        if (x.short) return h('button', { class: 'sv-sz no' + (cur(kw) ? ' cur' : ''), data: { size: String(kw), fits: 'no' }, onclick: () => take(kw) }, h('b', { text: name }), h('span', { class: 'why', text: 'Does not fit · ' + x.count + ' of ' + x.want + ' panels' }));
        return h('button', { class: 'sv-sz' + (cur(kw) ? ' cur' : ''), data: { size: String(kw || 'max'), fits: 'yes' }, onclick: () => take(x.from || kw) },
          h('b', { text: name }), h('span', { class: 'num', text: String(x.count) }), h('span', { class: 'num' + (x.dec ? ' amb' : ''), text: String(x.dec) }), h('span', { class: 'num', text: Math.round(x.access * 100) + '%' }), x.units == null ? null : h('span', { class: 'num', text: r10(x.units) }));
      });
      const none = noUnits(st.res);
      const custom = tg && (tg.panels || !SIZES.includes(tg.kw));
      return [
        h('div', { class: 'sv-szs' + (none ? ' nounits' : '') }, h('div', { class: 'sv-sz head' }, h('span', { text: 'Size' }), h('span', { text: 'Panels' }), h('span', { text: 'Shaded, 21\u00a0Dec' }), h('span', { text: 'Solar access' }), none ? null : h('span', { text: 'Generation*' })), rows),
        h('div', { class: 'lbl', text: 'Custom size' + (custom ? ' · ' + (tg.panels ? panelsWord(tg.panels) : tg.kw + ' kW') : '') }),
        h('div', { class: 'chips' },
          h('button', { class: 'chip' + (custom && tg.kw ? ' on' : ''), data: { custom: 'kw' }, text: 'kW', onclick: () => pad({ back: api, kind: 'num', unit: 'kW', title: 'System size', value: tg && tg.kw, min: 0.5, max: 500, onDone: (v) => { M.stop = true; api.close(); setTarget({ kw: Math.round(v * 100) / 100 }); } }) }),
          h('button', { class: 'chip' + (custom && tg.panels ? ' on' : ''), data: { custom: 'panels' }, text: 'Number of panels', onclick: () => pad({ back: api, kind: 'int', unit: 'panels', title: 'Number of panels', value: tg && tg.panels, min: 1, max: 2000, onDone: (v) => { M.stop = true; api.close(); setTarget({ panels: v }); } }) })),
        h('p', { class: 'cap', text: '*Estimate, units a year. Each size as Auto layout places it on this roof.' }),
      ];
    };
    sheet({ title: 'Size comparison', sub: panelName(p0.solar) + ' · ' + (p0.solar.structure.kind === 'prefab' ? setName(p0) : structName(p0.solar.structure)), tall: true, content, onClose: () => { M.stop = true; if (st.busy === 'Calculating size comparison') { st.job++; st.busy = false; A.redraw(); } } });
    calc();
  };
  /* the panel models, grouped by size: models of one size stand on the kit the same way */
  function panelSheet() {
    const lib = A.S.panels || K.PANELS;
    const pickPanel = (x, w, api) => { api.close(); setSolar((so) => { so.panel = x.id; so.watt = w; so.L = x.L; so.W = x.W; so.T = x.T || 35; delete so.sets; }, true); };
    // 6.3.1: the custom size rows open their pads over this sheet, which comes back with the new value
    sheet({ title: 'Panel', sub: 'Grouped by size. One size, one table layout.', content: (api) => {
      const p = A.state.plan, s = p.solar, kit = kitOf(p);
      const out = [];
      for (const g of K.groups(lib)) {
        const n = K.carried(kit, s.structure.set, g.W);
        out.push(h('div', { class: 'lbl', text: U.mm(g.L) + ' × ' + U.mm(g.W) + ' mm' + (s.structure.kind === 'prefab' ? ' · ' + n.join(', ') + ' panels a table' : '') }));
        for (const x of g.panels) out.push(h('div', { class: 'chips' + ((x.watts || []).length < 5 ? ' models' : '') }, [h('span', { class: 'chipl', text: x.make + ' ' + x.name })].concat((x.watts || [x.watt]).map((w) => h('button', { class: 'chip' + (s.panel === x.id && s.watt === w ? ' on' : ''), text: String(w), onclick: () => pickPanel(x, w, api) })))));
      }
      out.push(h('div', { class: 'lbl', text: 'Custom size' }));
      out.push(h('div', { class: 'g' },
        h('button', { class: 'kv', onclick: () => pad({ back: api, kind: 'int', unit: 'W', title: 'Panel wattage', value: s.watt, min: 50, max: 1000, onDone: (v) => setSolar((x) => { x.watt = v; }) }) }, h('span', { class: 'k', text: 'Wattage' }), h('span', { class: 'vv', text: s.watt + ' W' })),
        h('button', { class: 'kv', onclick: () => pad({ back: api, title: 'Panel length', value: s.L, min: 500, max: 3000, onDone: (v) => setSolar((x) => { x.L = v; x.panel = null; }, true) }) }, h('span', { class: 'k', text: 'Length' }), h('span', { class: 'vv', text: U.mm(s.L) + ' mm' })),
        h('button', { class: 'kv', onclick: () => pad({ back: api, title: 'Panel width', value: s.W, min: 300, max: 2000, onDone: (v) => setSolar((x) => { x.W = v; x.panel = null; delete x.sets; }, true) }) }, h('span', { class: 'k', text: 'Width' }), h('span', { class: 'vv', text: U.mm(s.W) + ' mm' })),
        s.structure.kind === 'prefab' ? null : h('button', { class: 'kv', onclick: () => pad({ back: api, title: 'Gap between panels', value: s.gap, min: 0, max: 200, onDone: (v) => setSolar((x) => { x.gap = v; }) }) }, h('span', { class: 'k', text: 'Gap between panels' }), h('span', { class: 'vv', text: U.mm(s.gap) + ' mm' }))));
      return out;
    } });
  }
  /* 6.3.1: the sheet stays open while its chips and rows are changed (each comes back drawn from the plan
     as it is now); the X or Back closes it */
  function structureSheet() {
    const isPrefab = () => A.state.plan.solar.structure.kind === 'prefab';
    sheet({ title: 'Structure', sub: () => (isPrefab() ? 'Prefabricated kit' : 'Site-cut structure'), content: (api) => {
      const p = A.state.plan, S = p.solar.structure, kit = kitOf(p);
      const prefab = S.kind === 'prefab';
      const keep = (fn, again) => setSolar(fn, again, { after: () => api.refresh() });
      // 6.18.0 (the eleventh paper, section 2): the structures by height, in the groups Elevated, Low and Site-cut. One
      // product in its coatings is one row with the coating as a choice on it; what is In stock is offered, what is To
      // order stands under it with its tag, what is Not offered is not listed (the plan's own always is)
      const TY = RP.types, now = TY.ofPlan(p, A.S);
      const stockPill = (k) => h('span', { class: 'sx-pill ' + (k === 'stock' ? 'ok' : k === 'order' ? 'gold' : 'gy'), data: { stock: k }, text: TY.STOCK[k] });
      const useType = (t) => keep((x) => { x.structure.kind = 'prefab'; x.kit = TY.toKit(t); x.structure.set = t.coat; delete x.sets; }, prefab ? true : 'swap');
      const can = (t) => TY.ready(t, A.S) && (TY.stockOf(t) !== 'none' || (prefab && t.id === now.id));
      const prods = TY.products(A.S, can);
      prods.sort((a, b) => (Math.min(...a.types.map((t) => (TY.stockOf(t) === 'stock' ? 0 : 1))) - Math.min(...b.types.map((t) => (TY.stockOf(t) === 'stock' ? 0 : 1)))));
      const out = [];
      const mine = prefab && !prods.some((x) => x.types.some((t) => t.id === now.id));
      if (mine) out.push(h('div', { class: 'lbl', text: 'Structure of this plan' }), h('div', { class: 'g' }, h('div', { class: 'c st-prod on', data: { product: 'own', type: now.id } }, h('div', { class: 'm' }, h('div', { class: 't', text: now.name }), h('div', { class: 's', text: TY.columnsText(now.front, now.back) }), h('div', { class: 's', text: 'Column ' + (kit.sets[S.set] || Object.values(kit.sets)[0]).column }), h('div', { class: 's', data: { sets: 1 }, text: 'Tables of ' + SO.sizesOf(p).map((k) => K.panelsOfKey(k)).join(', ') + ' panels' }), h('div', { class: 's', text: 'Kept by this plan. Not offered for new plans' })), h('span', { class: 'ck on', html: icon('check', 14, 3.2) }))));
      for (const grp of Object.keys(TY.GROUPS)) {
        const list = prods.filter((x) => x.group === grp);
        if (!list.length) continue;
        out.push(h('div', { class: 'lbl', data: { group: grp }, text: TY.GROUPS[grp] }));
        out.push(h('div', { class: 'g' }, list.map((x) => {
          const cur = prefab ? x.types.find((t) => t.id === now.id) : null, shown = cur || x.types.find((t) => TY.stockOf(t) === 'stock') || x.types[0];
          const col = shown.parts.column, twice = (t) => x.types.filter((y) => y.coat === t.coat).length > 1;
          const pick1 = () => { if (!cur || now.changed || now.old) useType(cur || x.types.find((t) => t.coat === now.coat && TY.stockOf(t) !== 'none') || shown); };
          return h('div', { class: 'c st-prod' + (cur ? ' on' : ''), data: { product: x.name }, onclick: pick1 },
            h('div', { class: 'm' }, h('div', { class: 't', text: x.name }), h('div', { class: 's', text: TY.columnsText(x.front, x.back) }), h('div', { class: 's', text: 'Column ' + RP.prof.code(col.kind, col.d) }), h('div', { class: 's', data: { sets: 1 }, text: TY.setText(shown) })),
            h('div', { class: 'st-side' },
              h('div', { class: 'st-seg', data: { coats: x.types.length } }, x.types.map((t) => h('button', { class: 'st-coat' + (cur && cur.id === t.id ? ' on' : ''), data: { type: t.id }, text: t.named && t.name ? TY.coatAbbr(t.coat) : TY.coatAbbr(t.coat) + (twice(t) ? ' ' + Math.round(TY.depthOf(t.parts.column)) : ''), onclick: (e) => { e.stopPropagation(); if (!cur || cur.id !== t.id || now.changed || now.old) useType(t); } }))),
              stockPill(TY.stockOf(cur || shown))));
        })));
      }
      // the site-cut sizes that are offered, and this plan's own
      const cuts = SO.STRUCTURES.filter((k) => TY.siteStock(A.S, k.key) !== 'none' || (!prefab && k.kind === S.kind && Math.abs(k.front - S.front) < 30 && Math.abs(k.back - S.back) < 30));
      if (cuts.length || !prefab) {
        out.push(h('div', { class: 'lbl', data: { group: 'sitecut' }, text: TY.GROUPS.sitecut }));
        const isCut = (k) => !prefab && k.kind === S.kind && Math.abs(k.front - S.front) < 30 && Math.abs(k.back - S.back) < 30;
        const chips = cuts.map((k) => h('button', { class: 'chip' + (isCut(k) ? ' on' : ''), data: { cut: k.key }, text: k.label + (TY.siteStock(A.S, k.key) === 'order' ? ' · to order' : ''), onclick: () => keep((x) => { x.structure.kind = k.kind; x.structure.front = k.front; x.structure.back = k.back; }, prefab ? 'swap' : undefined) }));
        if (!prefab && !cuts.some(isCut)) chips.unshift(h('button', { class: 'chip on', data: { cut: 'own' }, text: structName(S) }));
        out.push(h('div', { class: 'chips' }, chips));
      }
      if (prefab) {
        const P0 = { L: p.solar.L, W: p.solar.W, T: p.solar.T || 35 }, sizes = SO.sizesOf(p), g0 = K.geom(kit, sizes[0] || Object.keys(kit.sizes)[0], P0, S.civil, S.extra, RP.types.footOf(p));
        const types = TY.list(A.S).filter((t) => TY.ready(t, A.S));
        // 6.15.1 (the seventh paper, P12): the type's own page, to read its parts, frame and tables from the plan; changes
        // stay in Company settings
        if (types.some((t) => t.id === now.id)) out.push(h('div', { class: 'g', style: { marginTop: '8px' } }, h('button', { class: 'kv', data: { act: 'typepage' }, onclick: () => RP.structui.type(now.id, api) }, h('span', { class: 'k' }, now.name, h('small', { text: 'Parts, frame, tables, parts list' })), h('span', { class: 'chv', html: icon('chev', 16) }))));
        if (now.changed) out.push(h('div', { class: 'nt gold', data: { changed: 1 } }, h('span', { html: '<b>' + now.name + '</b> was changed in Company settings after this plan was created. This plan has its earlier values.' })),
          h('div', { class: 'pad' }, h('button', { class: 'bt tn bl', data: { act: 'apply' }, text: 'Apply the current values', onclick: () => useType(now.type) })));
        // 6.13.0 (Bharat, 21:41): the purlins come punched for the panel bolts of one panel width
        const holes = kit.holes;
        if (holes && holes.punched && Math.abs(holes.panelW - p.solar.W) > 8) out.push(h('div', { class: 'nt gold', data: { holes: 1 } }, h('span', { html: 'Purlins of ' + now.name + ': punched for panels <b>' + U.mm(holes.panelW) + '</b> wide. Selected panel: ' + U.mm(p.solar.W) + ' wide. Order matching purlins or drill on site.' })));
        // 6.13.0 (Bharat, 21:41: "anchored on the top of civil ... with correct height"): the foot of the columns
        const foot = TY.footOf(p);
        out.push(h('div', { class: 'lbl', text: 'Foot of the columns' }));
        out.push(h('div', { class: 'chips', data: { foot: foot } }, [['roof', 'Anchored to the roof'], ['pedestal', 'On a pedestal']].map(([k, l]) => h('button', { class: 'chip' + (foot === k ? ' on' : ''), text: l, onclick: () => { if (foot !== k) keep((x) => { x.structure.foot = k; }); } }))));
        out.push(h('div', { class: 'lbl', text: foot === 'pedestal' ? 'Civil pedestal' : 'Civil block' }));
        const cv = (key, title) => h('button', { class: 'kv', onclick: () => { pad({ back: api, title: 'Civil block: ' + title.toLowerCase(), value: S.civil[key], min: key === 'h' ? 0 : 200, max: key === 'h' ? 1200 : 1000, presets: (key === 'h' ? [130, 140, 150, 300, 450] : [200, 240, 250, 300, 400]).map((v) => ({ label: U.mm(v), value: v })), onDone: (v) => setSolar((x) => { x.structure.civil[key] = v; for (const t of A.state.plan.tables) if (t.civil) delete t.civil[key]; }) }); } }, h('span', { class: 'k', text: title }), h('span', { class: 'vv', text: U.mm(S.civil[key]) + ' mm' }));
        out.push(h('div', { class: 'g' }, cv('l', 'Length'), cv('w', 'Width'), cv('h', 'Height')));
        // 6.4: the base plates are anchored on the roof, so the block raises nothing; longer or (6.4.1)
        // shorter columns are the column height adjustment, this plan's own (its default: Company settings,
        // Defaults for new plans)
        const ext = K.adjust(S.extra);
        out.push(h('div', { class: 'lbl', text: 'Columns' }));
        // 6.18.0: longer columns than the kit's are a column extension, with its availability (Company settings, Structure
        // types); where it is Not offered the row shows only on a plan that has one
        const extK = TY.extStock(A.S);
        out.push(h('div', { class: 'g' },
          extK === 'none' && !ext ? null : h('button', { class: 'kv', data: { extra: 1 }, onclick: () => RP.kitui.columnPad({ back: api, value: ext, sub: 'Kit columns: ' + U.mm(kit.frame.colFront) + ' and ' + U.mm(kit.frame.colBack) + ' mm', onDone: (v) => setSolar((x) => { x.structure.extra = v; }) }) },
            h('span', { class: 'k' }, 'Column extension', h('small', { data: { stock: extK }, text: TY.STOCK[extK] })), h('span', { class: 'vv', text: RP.kitui.adjustText(ext) })),
          h('div', { class: 'kv' }, h('span', { class: 'k', text: 'Column lengths' }), h('span', { class: 'vv', text: U.mm(g0.colF) + ' front, ' + U.mm(g0.colB) + ' rear' }))));
        if (foot === 'pedestal') out.push(h('p', { class: 'hint', text: 'Panel height includes the pedestal, ' + U.mm(S.civil.h) + ' mm.' }));
        out.push(h('div', { class: 'lbl', text: 'With the selected panel' }));
        out.push(h('div', { class: 'g' },
          h('div', { class: 'kv' }, h('span', { class: 'k', text: 'Panels a table' }), h('span', { class: 'vv', text: sizes.length ? sizes.map((k) => K.slots(kit, k, P0.W)).join(', ') : 'None' })),
          h('div', { class: 'kv' }, h('span', { class: 'k', text: 'Tilt' }), h('span', { class: 'vv', text: g0.tiltDeg.toFixed(1) + '°' })),
          h('div', { class: 'kv' }, h('span', { class: 'k', text: 'Panel height' }), h('span', { class: 'vv', text: U.mm(Math.round(g0.lowEdge)) + ' to ' + U.mm(Math.round(g0.topEdge)) + ' mm' })),
          h('div', { class: 'kv' }, h('span', { class: 'k', text: 'Panel overhang' }), h('span', { class: 'vv', text: U.mm(Math.round(g0.pastFront)) + ' front, ' + U.mm(Math.round(g0.pastBack)) + ' rear' }))));
        if (g0.bad) out.push(h('p', { class: 'hint red', text: g0.bad + '.' }));
        return out;
      }
      return out.concat([
        h('div', { class: 'lbl', text: 'Rows per table' }),
        h('div', { class: 'chips' }, [1, 2, 3].map((n) => h('button', { class: 'chip' + (S.rows === n ? ' on' : ''), text: n + (n === 1 ? ' row' : ' rows'), onclick: () => keep((x) => { x.structure.rows = n; }, 'rows') }))),
        h('div', { class: 'lbl', text: 'Orientation' }),
        h('div', { class: 'chips' }, [['Portrait', true], ['Landscape', false]].map(([l, v]) => h('button', { class: 'chip' + (S.portrait === v ? ' on' : ''), text: l, onclick: () => keep((x) => { x.structure.portrait = v; }) }))),
        h('div', { class: 'g', style: { marginTop: '12px' } },
          h('button', { class: 'kv', onclick: () => { pad({ back: api, title: 'Low edge above the roof', sub: 'Top of the front columns.', value: S.front, min: 100, max: 6000, onDone: (v) => setSolar((x) => { x.structure.front = v; x.structure.kind = v < 900 ? 'low' : 'raised'; }) }); } }, h('span', { class: 'k', text: 'Low edge, front columns' }), h('span', { class: 'vv', text: A.lenText(S.front) })),
          h('button', { class: 'kv', onclick: () => { pad({ back: api, title: 'High edge above the roof', sub: 'Top of the rear columns.', value: S.back, min: 100, max: 8000, onDone: (v) => setSolar((x) => { x.structure.back = v; }) }); } }, h('span', { class: 'k', text: 'High edge, rear columns' }), h('span', { class: 'vv', text: A.lenText(S.back) }))),
      ]);
    } });
  }
  // this plan's own; the company's value of today and the way back to it: Plan settings
  P.clearancePad = function (back) {
    const s = A.state.plan.solar;
    if (s.structure.kind === 'prefab') return pad({ back, title: 'Parapet clearance', sub: 'Width kept free along the parapet: panels, steel and civil blocks. 0: none.', value: s.wallGap || 0, min: 0, max: 3000, presets: [0, 300, 450, 600, 900].map((v) => ({ label: v ? U.mm(v) : 'None', value: v, on: (s.wallGap || 0) === v })), grid: true, onDone: (v) => setSolar((x) => { x.wallGap = v || null; }) });
    return pad({ back, title: 'Parapet clearance', sub: 'Parapet to the panels. Panels that pass over the parapet need none.', value: s.wallGap != null ? s.wallGap : A.PS().wallGap, min: 0, max: 3000, presets: [200, 300, 450, 600].map((v) => ({ label: U.mm(v), value: v })), onDone: (v) => setSolar((x) => { x.wallGap = v; }) });
  };

  // the building a place of the view belongs to: a tank, a gate or a parapet counts for the roof it stands on
  const roofOf = (W, hit) => { let w = hit && hit.kind === 'block' ? W.by.get(hit.id) : null; while (w && (w.shape !== 'prism' || w.k.item)) w = w.parent ? W.by.get(w.parent) : null; return w; };
  /* 6.21.0: our roof that is looked at: the one that most of nine places round the middle of the view belong to, the middle counted twice (the middle
     alone can lie on a stair room, whose roof takes no table). 7.0.0: only one that takes panels */
  function roofSeen(W) {
    const s = SC.size(), seen = new Map();
    for (const x of [0.34, 0.5, 0.66]) for (const y of [0.34, 0.5, 0.66]) {
      const w = roofOf(W, SC.pick(s[0] * x, s[1] * y, { skip: (u) => u.kind === 'table' }));
      if (w && w.own && PL.takesPanels(w)) seen.set(w, (seen.get(w) || 0) + (x === 0.5 && y === 0.5 ? 2 : 1));
    }
    const top = [...seen].sort((a, b) => b[1] - a[1] || b[0].area - a[0].area)[0];
    return top ? top[0] : null;
  }
  /* a new table on our roof under the middle of the screen. 6.5: a table of the kit that covers the panels still missing
     (else the smallest); 6.16.0: in the best free place of that roof, else of another of ours; when none fits, in the
     middle of the view, red, with the reason */
  P.addTable = function (theirs) {
    const st = A.state, W = st.res.W, s = SC.size();
    const hit = SC.pick(s[0] / 2, s[1] / 2, { skip: (u) => u.kind === 'table' }), surf = theirs ? roofOf(W, hit) : roofSeen(W) || RP.layout.roofs(W)[0] || W.house;
    if (!surf) { toast('No roof in the middle of the view.'); return; }
    let at = hit && hit.p && G.inPoly(surf.inner, hit.p[0], hit.p[1]) ? hit.p.slice(0, 2) : surf.c.slice();
    let id = null;
    if (!theirs && st.plan.solar.structure.kind === 'prefab') { addKitTable(surf, at); return; }
    A.change((p) => {
      const az = RP.layout.directions(p, surf, W)[0] || 0;
      // existing panels (a neighbour's): a plain raised table, whatever our own structure is
      const t = theirs ? SO.theirNew(p, surf.id, at, az, 3)
        : SO.makeTable(p, surf.id, at, az, p.solar.structure.rows, 2);
      p.tables.push(t);
      // 6.17.0: the size follows the tables; a site-cut table stands where the person puts it
      if (!theirs) { t.locked = 'pos'; follow(p); }
      id = t.id;
    }, { keepPanels: true });
    if (id) { A.state.tab = 'solar'; A.select({ kind: 'table', id }); }
  };

  /* 6.16.0: the sizes to try for the next table, the first that covers the panels still missing, then the smaller ones; each
     with the panels it is to hold */
  P.nextSizes = function () {
    const p = A.state.plan, res = A.state.res, kit = kitOf(p), pw = p.solar.W, T = K.tablesOf(kit, p.solar.structure.set, pw);
    if (p.solar.structure.kind !== 'prefab' || !T.length) return [];
    const missing = res.want === Infinity ? 0 : Math.max(0, res.want - res.count);
    // with nothing missing: the smallest set; else one table for all of them, up to 20 panels
    const at = missing > 0 ? T.findIndex((x) => x.slots >= missing) : 0, first = at < 0 ? T.length - 1 : at;
    return T.slice(0, first + 1).reverse().map((x) => ({ key: x.key, count: missing > 0 ? Math.min(x.slots, missing) : x.slots }));
  };
  /* 6.16.0 (Bharat, 22 Dec: "when the structure is spawned it spawns in the best place"): a new table goes to where it makes
     the most units a year, on the roof in view first, then on any other roof of ours; when nothing fits, in the middle of
     the view, red, with the reason (as since 6.5) */
  async function addKitTable(surf, at) {
    const st = A.state, p = st.plan, kit = kitOf(p), pw = p.solar.W;
    if (!SO.sizesOf(p).length) { toast('No table size of this structure takes this panel. Select another panel.'); return; }
    const order = P.nextSizes(), others = RP.layout.roofs(st.res.W).map((w) => w.id).filter((id) => id !== surf.id), mates = st.res.ours.filter((g) => g.on === surf.id);
    const az = mates.length ? mates[0].t.az || 0 : RP.layout.directions(p, surf, st.res.W)[0] || 0;
    const r = await A.job('Optimising position', async ({ plan, pause, cancelled }) => {
      const W = PL.world(plan, A.S), o = { pause, cancelled };
      return (await RP.layout.spot(plan, A.S, W, order, Object.assign({ surfs: [surf.id] }, o))) || (others.length ? await RP.layout.spot(plan, A.S, W, order, Object.assign({ surfs: others }, o)) : null) || { none: true };
    });
    if (!r) return;
    let id = null, why = null;
    const key = r.none ? order[0].key : r.key;
    if (r.none) { const f = RP.layout.fitsHere(p, A.S, st.res.W, surf, key, az, st.res.tables); why = f.ok ? (f.out ? 'only with the panels overhanging the house' : null) : f.why; }
    A.change((pp) => {
      const t = r.none ? SO.makeTable(pp, surf.id, at, az, null, null, key) : Object.assign({}, r.t, { id: PL.newId(pp, 't') });
      const places = K.slots(kit, key, pw), want = order[0].count;
      if (r.none && places > want) t.skip = RP.layout.emptyPlaces(SO.shape(pp, t, st.res.W), places - want, () => 1, () => 0, A.PS().emptyAt);
      // 6.17.0: at its optimised position the table stays automatic; with no free position it stands where the person
      // will move it from. The system size and the sets follow the tables.
      if (r.none) t.locked = 'pos';
      pp.tables.push(t);
      follow(pp);
      id = t.id;
    }, { keepPanels: true });
    if (!id) return;
    A.state.tab = 'solar';
    A.select({ kind: 'table', id });
    const g = A.table(id);
    if (r.none && g) RP.build.say(g, 'No free position on ' + PL.theName(surf.label) + (why ? ': ' + why : '') + '. Move the table, or select a smaller table size.');
    else if (r.none) toast('No free position on ' + PL.theName(surf.label) + (why ? ': ' + why : '') + '.');
  }

  /* ---------- the card of a picked table ---------- */
  /* 6.17.0, how: 'pos' the table's position (a typed distance, its facing): locked where it is put; 'set' its own build
     (column height, civil block, legs): kept as built; 'size' its size or its panels: the system size and the sets
     follow, and a table the app placed that no longer fits is laid out again */
  function setTable(id, fn, how) {
    A.change((p) => {
      const t = p.tables.find((x) => x.id === id);
      if (!t) return;
      fn(t, p);
      if (t.ours === false) return;
      if (how === 'size') follow(p); else lockTable(p, t, how || 'set');
    }, { keepPanels: how !== 'size' });
  }
  P.setTable = setTable;
  P.card = function (t, g) {
    const st = A.state, p = st.plan;
    const status = !g.ours ? P.where(g) + ' · shade only' : g.kg ? SO.fitText(g) : g.fit.ok ? (g.dz ? 'Raised ' + U.mm(g.dz) + ' mm over ' + g.fit.over.map((w) => PL.theName(w.label)).join(' and ') : 'Fits') : g.fit.why;
    const warn = g.fit.ok && g.fit.out && g.fit.out.length;
    C.head(t, { pic: RP.thumbs.el(g.ours ? 'table' : 'theirs', 38), name: g.name + ' · ' + g.count + (g.count === 1 ? ' panel' : ' panels') + (g.ours ? ' · ' + R.kwText(g.kw) : ''), tone: g.fit.ok ? (warn ? 'amb' : '') : 'red', line: status });
    // 6.15.1 (the sixth paper, G7): a refusal is said in the table's card, in red, until the plan changes
    if (g.ours && st.mode !== 'panels') bestNote(t, g.id);
    if (st.note && st.note.id === g.id && st.note.ver === p.updated) t.appendChild(h('div', { class: 'nt red', data: { note: st.note.kind || 1 } }, h('span', { text: st.note.text })));
    if (st.mode === 'panels') {
      // 6.3: a panel taken off one place and put on another: the empty place moved where it is wanted.
      // 6.5: on our tables the count is the system's, and a panel goes from one table to another
      const res = st.res, many = g.ours && res.ours.length > 1;
      const head = g.ours ? res.count + (res.want !== Infinity ? ' of ' + res.want : '') + ' panels placed' : g.count + (g.count === 1 ? ' panel' : ' panels');
      const sub = g.ours ? (many ? 'on ' + res.ours.length + ' tables · ' : 'on ' + g.panels.length + ' slots · ') + R.kwText(res.kwp) : 'on ' + g.panels.length + ' slots';
      t.appendChild(h('div', { class: 'pcount' + (g.ours && res.want !== Infinity && res.count !== res.want ? ' off' : '') }, h('b', { class: 'num', text: head }), h('span', { text: sub })));
      // 6.6.2: how a panel is moved, in the words of the two taps; and with no place empty, what comes first
      const pool = g.ours ? res.ours : [g], free = pool.reduce((n, x) => n + x.panels.filter((q) => q.skip).length, 0);
      t.appendChild(h('p', { class: 'hint', html: free
        ? '<b>Tap a panel</b> to remove it. <b>Tap +</b> on an empty slot' + (many ? ' of any table' : '') + ' to add one.'
        : '<b>Tap a panel</b> to remove it. No empty slot.' }));
      // 6.6.2: fewer or more panels than the size asked for: one tap makes the panels placed the system size
      // (5 panels on a 3 kW set), so the Solar tab, the checks and the design PDF agree with the roof
      const off = g.ours && res.want !== Infinity && res.count !== res.want && res.count > 0;
      t.appendChild(h('div', { class: 'btns' },
        off ? h('button', { class: 'bt tn', data: { fix: 'size' }, onclick: () => { const n = res.count; A.change((x) => { x.solar.target = { panels: n }; delete x.solar.sets; }, { keepPanels: true }); toast('System size: ' + n + (n === 1 ? ' panel' : ' panels') + ', ' + R.kwText(res.kwp) + '.'); } }, 'Set system size: ' + res.count + (res.count === 1 ? ' panel' : ' panels')) : null,
        h('button', { class: 'bt f', onclick: () => A.setMode(null) }, ic('check', 18), 'Done')));
      return;
    }
    if (!g.ours) { theirCard(t, g); return; }
    if (g.kg) { kitCard(t, g); return; }
    const cols = h('div', { class: 'cd stepper' },
      h('small', { text: 'Panels in a row' }),
      h('div', { class: 'stp' },
        h('button', { 'aria-label': 'Panels in a row: decrease', text: '−', onclick: () => { if (g.cols > 1) setTable(g.id, (x) => { x.cols--; x.skip = (x.skip || []).filter((i) => i < x.rows * x.cols); }, 'size'); } }),
        h('b', { class: 'num', text: String(g.cols) }),
        h('button', { 'aria-label': 'Panels in a row: increase', text: '+', onclick: () => setTable(g.id, (x) => { x.cols++; const old = x.cols - 1; x.skip = (x.skip || []).map((i) => Math.floor(i / old) * x.cols + (i % old)); }, 'size') })));
    const rowsCell = h('div', { class: 'cd stepper' }, h('small', { text: 'Rows' }), h('div', { class: 'stp' }, [1, 2, 3].map((n) => h('button', { class: g.rows === n ? 'on' : '', text: String(n), onclick: () => setTable(g.id, (x) => { x.rows = n; x.skip = (x.skip || []).filter((i) => i < x.rows * x.cols); }, 'size') }))));
    const size = [cols, rowsCell, cell('Portrait', g.t.portrait === false ? 'No, landscape' : 'Yes', () => setTable(g.id, (x) => { x.portrait = x.portrait === false; })), panelsCell(g)], pos = [], own = [];
    const up = [cell('Column height', h('span', { class: 'ln' }, h('b', { class: 'num sm', text: U.mm(g.front) + '×' + U.mm(g.back) }), A.S.feet !== 'pad' ? h('small', { class: 'num', text: U.ft(g.front) + ' × ' + U.ft(g.back) }) : null), () => legsSheet(g))];
    if (g.surf) for (const d of PL.onCard(PL.fromWalls(g.foot, g.surf), A.state.res.W.house)) pos.push(cell(PL.sideCell(d, g.surf), A.len(d.d), () => typeDist(g, d)));
    pos.push(azimuthCell(g));
    if (g.legs.length) {
      const onRoom = g.legs.filter((l) => l.on).length;
      own.push(cell('Columns', g.legs.length + (onRoom ? ', ' + onRoom + ' on ' + PL.theName(g.legs.find((l) => l.on).onLabel || 'Room') : ''), () => legsSheet(g)));
    }
    C.draw(t, { size, pos: placed(g).concat(pos), height: up, options: own });
    t.appendChild(h('p', { class: 'hint', text: HOLD }));
  };
  // (the one way to move a table of ours: no button says it)
  const HOLD = 'Press and hold to move. Drag the handle to rotate.';
  // A6: its position in words, when there is something to state: the table is locked, or it does not fit
  const placed = (g) => (g.t.locked || !g.fit.ok ? [positionCell(g)] : []);
  const azimuthCell = (g) => cell('Azimuth', h('span', { class: 'ln' }, h('b', { class: 'num', text: Math.round(g.facing) + '° ' + RP.sun.compass(g.facing) }), h('small', { class: 'num', text: 'tilt ' + g.tiltDeg.toFixed(1) + '°' })), () => facingPad(g));
  function remove(g) {
    A.change((pp) => { pp.tables = pp.tables.filter((x) => x.id !== g.id); if (g.ours) follow(pp); }, { keepPanels: true });
    A.select(null);
    toast(g.name + ' deleted. Undo to restore.');
  }
  /* Existing panels on site (a neighbour's system): a plain table that only casts shade. Columns,
     rows, the two heights and the facing; no structure details. Held and moved like any table. */
  /* 7.0.0 (the third improvement round): a change of the panels that are there (rows, heights, size) keeps the two distances they were measured by: 1,000 mm typed from the rear wall stood as 988 after their
     heights were typed, because the slope makes them shorter from above and the middle had stayed */
  const setTheir = (g, fn) => {
    const walls = g.surf ? PL.fromWalls(g.foot, g.surf).slice(0, 2) : [], W = A.state.res.W;
    setTable(g.id, (x, p) => {
      fn(x);
      for (const d of walls) { const q = PL.fromWalls(SO.shape(p, x, W).foot, g.surf).find((y) => y.i === d.i), m = q ? d.d - q.d : 0; if (m) { x.cx = Math.round(x.cx - d.e.n[0] * m); x.cy = Math.round(x.cy - d.e.n[1] * m); } }
    });
  };
  /* the size of one of them: by its wattage as the data sheets have it (Waaree WS-320 to 350, 440 W with 144 half cells of 166 mm, Vikram Paradea 540 to 565 and Hypersol 555 to 580), or typed */
  const THEIR = [['540 to 580 W', 2278, 1134], ['440 W', 2094, 1038], ['320 to 350 W', 1985, 1003]];
  const sizeKnown = (t) => !!t.L && !t.std;
  function theirSize(g, run) {
    const s = A.state.plan.solar, L = g.t.L || s.L, B = g.t.W || s.W, put = (l, w) => { const now = A.table(g.id); if (now) setTheir(now, (x) => { x.L = l; x.W = w; delete x.std; }); };
    const one = (name, key, v, min, max) => ({ name, short: name, open: (r) => pad({ run: r, title: name, sub: 'One existing panel, over its frame.', value: v, known: sizeKnown(g.t), min, max, onDone: (n) => { const t = (A.table(g.id) || g).t; put(key === 'L' ? n : t.L || s.L, key === 'W' ? n : t.W || s.W); RP.ui.later(r.then, 120); } }) });
    let done = false;
    pick({ title: 'Panel size', sub: ['One existing panel, from its label or measured', run && run.of > 1 ? run.at + ' of ' + run.of : ''].filter(Boolean).join(' · '),
      options: THEIR.map(([label, l, w]) => ({ label, sub: U.mm(l) + ' × ' + U.mm(w) + ' mm', value: [l, w], on: sizeKnown(g.t) && l === L && w === B })).concat([{ label: 'Enter the size', sub: 'Length and width', value: 'type' }], run ? [{ label: 'Not known', sub: 'Standard value ' + U.mm(L) + ' × ' + U.mm(B) + ' mm', value: null }] : []),
      onPick: (v) => {
        done = true;
        if (v == null) return run.skip();
        if (v === 'type') return RP.build.runOf([one('Length of one panel', 'L', L, 500, 3000), one('Width of one panel', 'W', B, 300, 2000)], { end: () => { if (run) run.then(); } });
        put(v[0], v[1]); if (run) RP.ui.later(run.then, 120);
      },
      onClose: () => setTimeout(() => { if (!done && run && run.stop) run.stop(); }, 0) });
  }
  function theirCard(t, g) {
    const resize = (x, cols, rows) => { const old = x.cols; x.skip = (x.skip || []).filter((i) => i % old < cols && Math.floor(i / old) < rows).map((i) => Math.floor(i / old) * cols + (i % old)); x.cols = cols; x.rows = rows; };
    const step = (label, n, max, set) => h('div', { class: 'cd stepper' }, h('small', { text: label }), h('div', { class: 'stp' },
      h('button', { 'aria-label': label + ': decrease', text: '−', onclick: () => { if (n > 1) setTheir(g, (x) => set(x, n - 1)); } }),
      h('b', { class: 'num', text: String(n) }),
      h('button', { 'aria-label': label + ': increase', text: '+', onclick: () => { if (n < max) setTheir(g, (x) => set(x, n + 1)); } })));
    const edge = (label, key, min, max) => cell(label, A.len(g.t[key]), () => pad({ title: label + ' above the roof', sub: 'For shade only.', value: g.t[key], min, max, onDone: (v) => setTheir(g, (x) => { x[key] = v; if (x.back < x.front) x.back = x.front; x.kind = x.front < 900 ? 'low' : 'raised'; }) }));
    C.draw(t, {
      size: [step('Panels in a row', g.cols, 40, (x, n) => resize(x, n, x.rows)), step('Rows', g.rows, 12, (x, n) => resize(x, x.cols, n)), panelsCell(g),
        cell('Panel size', h('span', { class: 'ln' }, h('b', { class: 'num', text: U.mm(Math.max(g.pl, g.pw)) + ' × ' + U.mm(Math.min(g.pl, g.pw)) }), h('small', { text: sizeKnown(g.t) ? 'One panel' : 'Standard value, one panel' })), () => theirSize(g), 'wide')],
      // 7.0.0: from two walls, typed as those of every object (to 6.21.0 they could only be slid by eye)
      pos: [...(g.surf ? PL.onCard(PL.fromWalls(g.foot, g.surf), A.state.res.W.house).map((d) => cell(PL.sideCell(d, g.surf), A.len(d.d), () => typeDist(g, d))) : []), azimuthCell(g)],
      height: [edge('Low edge', 'front', 100, 6000), edge('High edge', 'back', 100, 8000)],
      notes: g.surf ? { pos: 'Panels from the walls' } : {},
    });
  }
  /* 7.0.0: existing panels just placed: rows, columns and the two distances, one pad after the other */
  P.theirRun = function (id, done, moved) {
    const T = () => A.table(id);
    // the row or the depth of the array, as a dimension on it: the count stands beside it
    const along = (key) => () => { const g = T(); if (!g) return null; const f = g.foot, lo = g.base + g.front0, hi = g.base + g.back0; return key === 'cols' ? { a: [f[0][0], f[0][1], lo], b: [f[1][0], f[1][1], lo] } : { a: [f[1][0], f[1][1], lo], b: [f[2][0], f[2][1], hi] }; };
    const num = (key, name, max) => ({ name, short: name, keys: { kind: 'int' }, open: (run) => (T() ? pad({ run, dim: along(key), kind: 'int', title: name, value: T().t[key], min: 1, max, onDone: (v) => { setTheir(T(), (x) => { x[key] = v; x.skip = []; }); RP.ui.later(run.then, 120); } }) : false) });
    const g0 = T(); if (!g0 || !g0.surf) return done && done();
    const dist = ({ i, line }) => ({ name: fromTo(g0, { i, line }), short: 'From ' + PL.sideName({ i, line }, g0.surf), open: (run) => { const g = T(), d = g && PL.fromWalls(g.foot, g.surf).find((x) => x.i === i); if (!d) return false; typeDist(g, d, false, run); } });
    RP.build.runOf((moved ? [] : [num('rows', 'Rows, low to high edge', 12), num('cols', 'Panels in a row', 40), { name: 'Panel size', short: 'Panel size', open: (run) => (T() ? theirSize(T(), run) : false) }]).concat(PL.fromWalls(g0.foot, g0.surf).slice(0, 2).map(dist)), { end: done });
  };
  /* 7.0.0: what is done with a table on the model itself, as with every object (RP.adding.onTable) */
  P.acts = (g) => [['rotate', g.ours ? 'Rotate 180\u00b0' : 'Rotate 90\u00b0', () => setTable(g.id, (x) => { x.az = G.norm360((x.az || 0) + (g.ours ? 180 : 90)); }, 'pos'), 'turn90']].concat(g.ours ? (A.state.res.ours.length > 1 ? [['move', A.state.moveAll ? 'Moving all' : 'Move all', () => { A.state.moveAll = !A.state.moveAll; A.redraw(); }, 'moveall']] : []) : [['move', 'Move', () => RP.adding.choose('theirs', { moving: g.id }), 'move']], [['copy', 'Duplicate', () => copy(g), 'copy'], ['trash', 'Delete', () => remove(g), 'delete']]);
  /* 6.6.2: the places of a table drawn small, as seen from its front: the front (low) row at the foot, a
     panel dark, an empty place a ring. Not for a table too big to draw small. */
  function placeMap(g) {
    if (!g.cols || !g.rows || g.cols > 14 || g.rows > 4) return null;
    const by = new Map(g.panels.map((q) => [q.i, q])), m = h('span', { class: 'pmap', style: 'grid-template-columns:repeat(' + g.cols + ',11px)', 'aria-hidden': 'true' });
    for (let r = g.rows - 1; r >= 0; r--) for (let c = 0; c < g.cols; c++) { const q = by.get(r * g.cols + c); m.appendChild(h('i', { class: q && !q.skip ? 'on' : '' })); }
    return m;
  }
  /* 6.5: the panels of a table: how many on how many places; a tap to add or take off panels.
     6.6.2 (Bharat, 9 Dec: "where is the ... option or adding and removing panels ... in the table we should
     have this na why you removed it"): 6.5 had put it into a small line under the number. Now the cell takes
     the whole width, says Add or remove panels, and shows which places are empty. */
  const panelsCell = (g) => h('button', { class: 'cd wide pan', data: { panels: 1 }, onclick: () => A.setMode('panels') },
    h('span', { class: 'cdh' }, h('small', { text: 'Panels' }), h('span', { class: 'go', text: 'Add or remove panels ›' })),
    h('span', { class: 'prow' }, h('b', { class: 'num', text: g.count + ' of ' + g.panels.length + ' slots' }), placeMap(g)));
  /* the card of a table of the kit (6.5): its structure set, its panels, its column height, where its civil
     blocks stand; a table that does not fit says why, in mm, with what solves it */
  function kitCard(t, g) {
    const st = A.state, p = st.plan, kit = kitOf(p), sizes = SO.sizesOf(p), W = st.res.W;
    if (!g.fit.ok && g.fit.kind !== 'kit') {
      const up = SO.raiseToFit(p, g, W, A.S, SO.othersOf(st.res.tables, g));
      // 6.18.0: offered where a column extension is (Company settings, Structure types)
      if (up && RP.types.extStock(A.S) !== 'none') t.appendChild(h('div', { class: 'btns fix' },
        h('button', { class: 'bt tn', data: { fix: 'raise' }, onclick: () => setTable(g.id, (x) => { x.extra = SO.extraOf(p, g.t) + up; }) }, ic('height', 18), 'Column extension +' + U.mm(up) + ' mm')));
    }
    // 6.16.0 (Bharat, 22 Dec: "we can join or combine this to make upto 20 panels one so yeah also in zam too"): the four
    // sets in one row, the tables made of them joined in the next, each with what it is made of; the link shows the other
    // sets the same table can be made of
    const T = K.tablesOf(kit, p.solar.structure.set, p.solar.W), pn = (k) => K.partsOf(k).map((x) => K.panelsOfKey(x)), here = T.find((x) => x.ways.some((k) => same(k, g.size)));
    const sizeBtn = (x) => { const on = here === x, own = on ? g.size : x.key, joined = isJoined(own); return h('button', { class: on ? 'on' : '', data: { size: x.key }, 'aria-label': K.setName(own) + ', ' + x.slots + ' slots', onclick: () => { if (!on) setSize(g, x.key); } },
      // (the joined tables by their number alone: five names side by side do not fit 360 px)
      h('b', { text: isJoined(x.key) ? String(K.panelsOfKey(x.key)) : K.setName(x.key, { short: true }) }), h('small', { text: x.slots !== K.panelsOfKey(x.key) ? x.slots + ' slots' : joined ? pn(own).join(' + ') : own.replace('x', ' × ') })); };
    const setCell = h('div', { class: 'cd wide' },
      h('div', { class: 'cdh' }, h('small', { text: 'Table size' }), here && here.ways.length > 1 ? h('button', { class: 'lk', data: { ways: 1 }, onclick: () => waysSheet(g, here) }, (isJoined(g.size) ? cap1(K.setsWords(g.size)) : 'One set') + ' ›') : null),
      RP.ui.fitLabels(h('div', { class: 'setpick' }, T.filter((x) => !isJoined(x.key)).map(sizeBtn))),
      T.some((x) => isJoined(x.key)) ? h('small', { class: 'sub2', text: 'Joined sets, panels' }) : null,
      T.some((x) => isJoined(x.key)) ? RP.ui.fitLabels(h('div', { class: 'setpick two' }, T.filter((x) => isJoined(x.key)).map(sizeBtn))) : null);
    const own = g.t.extra != null, sys = K.adjust(p.solar.structure.extra);
    // 6.6: as a setting reads, its scope first: this table's own, the system's, or the kit's standard
    const colWord = own ? 'This table: ' + RP.kitui.adjustText(g.t.extra) : sys ? 'System: ' + RP.kitui.adjustText(sys) : 'Kit columns';
    const blocks = [].concat(...g.legs.map((l) => l.sq));
    const pos = [], opt = [];
    const up = [cell('Column height', h('span', { class: 'ln' }, h('b', { class: 'num', text: U.mm(g.kg.colF) + ' · ' + U.mm(g.kg.colB) }), h('small', { text: colWord })), () => columnPadFor(g), own ? 'own' : ''),
      cell('Panel height', h('span', { class: 'ln' }, h('b', { class: 'num', text: U.mm(Math.round(g.front)) + ' · ' + U.mm(Math.round(g.back)) }), A.S.feet !== 'pad' ? h('small', { class: 'num', text: U.ft(g.front) + ' · ' + U.ft(g.back) }) : h('small', { text: 'low · high edge' })), () => columnPadFor(g))];
    if (g.surf) for (const d of PL.onCard(PL.fromWalls(blocks, g.surf), W.house)) pos.push(cell(PL.sideCell(d, g.surf), A.len(d.d), () => typeDist(g, d, true)));
    pos.push(azimuthCell(g));
    opt.push(cell('Columns and civil blocks', h('span', { class: 'ln' }, h('b', { text: g.legs.length + ' columns · block ' + U.mm(g.kg.civil.h) + ' high' }), h('small', { text: 'Positions for marking' })), () => columnsSheet(g), 'wide'));
    // 6.14.2 (sixth paper, 2.3): the parts of this plan's tables, with the blocks and their concrete
    const pl = P.partsOf(p, st.res);
    if (pl) opt.push(cell('Parts list', h('span', { class: 'ln' }, h('b', { text: pl.steel + ' steel parts · ' + U.num(Math.round(pl.kg)) + ' kg' }), h('small', { text: (st.res.ours.filter((x) => x.kg).length > 1 ? 'Every table of this plan' : 'This table') + ', with bolts and blocks' })), () => P.partsList(), 'wide'));
    // (the panels first: Add or remove panels is in sight without a scroll, 9 Dec)
    C.draw(t, { size: [panelsCell(g), setCell], pos: placed(g).concat(pos), height: up, options: opt, notes: g.surf ? { pos: 'Civil blocks from the walls' } : {} });
    t.appendChild(h('p', { class: 'hint', text: HOLD }));
  }
  /* 6.14.2 (sixth paper, 2.3: "The same parts list on the plan"): what this plan's tables need, from the plan's own copy
     of its type: { rows: [{ k, label, code, coat, n, len, kg }], kg, steel, plates, anchors, bolts, blocks, concrete,
     civil, tables: [name] }; null with no table of a kit */
  // 6.14.3: worked out in the engine (RP.solar.partsOf), so the samples and the tests have it too
  P.partsOf = (p, res) => SO.partsOf(p, res);
  // 6.16.0: joined sets whose end frames would stand almost on each other stand on one frame: the list counts what stands
  const spareWords = (m) => (m.spare ? 'Joined sets share the frame where they meet. If the supplier sends complete sets, ' + m.spare + (m.spare === 1 ? ' frame is' : ' frames are') + ' left over.' : '');
  P.partsList = function () {
    sheet({ title: 'Parts list', sub: () => { const p = A.state.plan; return p ? (p.site.customer || 'This plan') + ' · ' + (p.solar.structure.kind === 'prefab' ? [RP.types.nowName(p, A.S), RP.types.extText(p)].filter(Boolean).join(' · ') : structName(p.solar.structure)) : ''; }, tall: true, content: (api) => {
      const p = A.state.plan, m = p ? P.partsOf(p, A.state.res) : null;
      if (!m) return [h('p', { class: 'cap', text: 'No table of a prefabricated kit on this plan.' })];
      const n0 = (v) => U.num(Math.round(v));
      return [
        h('div', { class: 'nt mint', data: { sum: 'plan' } }, h('span', { text: m.tables.join(' · ') + '. ' + m.steel + ' steel parts, ' + n0(m.kg) + ' kg, ' + m.plates + ' base plates, ' + m.anchors + ' anchors, ' + m.bolts + ' bolts.' })),
        h('div', { class: 'g', style: { marginTop: '10px' } }, m.rows.map((x) => h('div', { class: 'kv', data: { row: x.k } }, h('span', { class: 'k' }, x.label, h('small', { text: [x.code, x.coat].filter(Boolean).join(' · ') })), h('span', { class: 'vv', text: x.len ? x.n + ' × ' + n0(x.len) : String(x.n) })))),
        h('div', { class: 'g', style: { marginTop: '12px' } },
          h('div', { class: 'kv' }, h('span', { class: 'k' }, 'Steel', h('small', { text: 'Calculated from the sizes, with the base plates' })), h('span', { class: 'vv gold', text: 'About ' + n0(m.kg) + ' kg' })),
          h('div', { class: 'kv', data: { row: 'concrete' } }, h('span', { class: 'k' }, 'Concrete for the blocks', h('small', { text: m.blocks + ' blocks of ' + m.civil.l + ' × ' + m.civil.w + ' × ' + m.civil.h })), h('span', { class: 'vv', text: RP.units.m3(m.concrete) + ' m³' }))),
        m.spare ? h('p', { class: 'hint', data: { spare: m.spare }, text: spareWords(m) }) : null,
        h('div', { class: 'acts pad', style: { marginTop: '12px' } }, h('button', { class: 'bt f bl', data: { act: 'sharelist' }, onclick: () => pick({ back: api, title: 'Share the parts list', options: [{ label: 'As a message', sub: 'Text, for WhatsApp', value: 'text' }, { label: 'As a page', sub: 'PDF, one A4 page', value: 'page' }], onPick: (v) => sharePlanList(p, m, v) }) }, ic('share', 18), 'Share')),
      ];
    } });
  };
  async function sharePlanList(p, m, how) {
    const n0 = (v) => U.num(Math.round(v)), name = (p.site.customer || 'Plan').trim();
    const lines = [name + ': parts list', m.tables.join(' · '), ''];
    for (const x of m.rows) lines.push('• ' + x.label + (x.code ? ', ' + x.code : '') + (x.coat ? ', ' + x.coat : '') + ': ' + (x.len ? x.n + ' × ' + n0(x.len) + ' mm' : x.n));
    lines.push('', 'Steel about ' + n0(m.kg) + ' kg, calculated from the sizes. Concrete for the blocks ' + RP.units.m3(m.concrete) + ' m³.');
    if (m.spare) lines.push(spareWords(m));
    if (how === 'text') { RP.share.text(lines.join('\n')); return; }
    const bytes = await RP.doc.listPdf({ title: 'Parts list', name: [name, (p.lead && p.lead.code) || ''].filter(Boolean).join('   ·   '), head: name, sub: m.tables.join(' · '),
      rows: m.rows.map((x) => [x.label, x.code || '', x.coat || '', String(x.n), x.len ? n0(x.len) : '', x.kg ? n0(x.kg) : '']),
      totals: [['Steel, calculated from the sizes', 'About ' + n0(m.kg) + ' kg'], ['Concrete for the blocks', RP.units.m3(m.concrete) + ' m³']], notes: [spareWords(m)].filter(Boolean) });
    RP.share.file(RP.doc.safeName(p, '-parts-list.pdf'), 'application/pdf', 'data:application/pdf;base64,' + RP.doc.base64(bytes), name + ': parts list');
  }
  /* another size for a table, every slot filled. 6.17.0: the system size and the sets follow; a table the app placed that
     does not fit with its new size is laid out again with the others, a locked one stays and the Position cell says so */
  function setSize(g, key) {
    if (A.state.busy) return;
    setTable(g.id, (x) => { x.size = key; x.skip = []; }, 'size');
  }
  const same = (a, b) => K.partsOf(a).sort().join('+') === K.partsOf(b).sort().join('+');
  const cap1 = (t) => t.charAt(0).toUpperCase() + t.slice(1);
  /* 6.16.0: the sets one table can be made of (6.5: two sets of one size): the frames each way takes */
  function waysSheet(g, x) {
    const p = A.state.plan, kit = kitOf(p), frames = (k) => K.framesOf(K.sizeOf(kit, k));
    pick({ title: K.panelsOfKey(x.key) + '-panel table', sub: 'Purlins of the sets lapped ' + U.mm(kit.lap) + ' mm and bolted.', options: x.ways.map((k) => ({ label: isJoined(k) ? cap1(K.setsWords(k)) : 'One ' + K.setName(k, { short: true }) + ' set', sub: frames(k) + ' frames, ' + 2 * frames(k) + ' columns' + (k === x.key ? ' · standard' : ''), value: k, on: same(k, g.size) })), onPick: (k) => { if (!same(k, g.size)) setTable(g.id, (t) => { t.size = k; }, 'size'); } });
  }
  /* 6.5: the column height of one table: its own adjustment, else the system's (Solar, Structure).
     Standard: the kit's own columns, 1,800 and 2,400. */
  function columnPadFor(g) {
    const p = A.state.plan, id = g.id, kit = kitOf(p), sys = K.adjust(p.solar.structure.extra);
    // 6.18.0: where a column extension is Not offered, a table without one keeps the kit's columns
    if (RP.types.extStock(A.S) === 'none' && !SO.extraOf(p, g.t)) { toast('Column extension is not offered.'); return; }
    RP.kitui.columnPad({
      title: 'Column extension, ' + g.name.toLowerCase(),
      sub: 'Kit: ' + U.mm(kit.frame.colFront) + ' and ' + U.mm(kit.frame.colBack) + ' mm. System: ' + RP.kitui.adjustText(sys),
      value: SO.extraOf(p, g.t),
      link: g.t.extra != null ? () => ({ text: 'This table: ' + RP.kitui.adjustText(g.t.extra), label: 'Same as the system', run: (api) => { api.close(); setTable(id, (x) => { delete x.extra; }); } }) : null,
      onDone: (v) => setTable(id, (x) => { if (K.adjust(v) === sys) delete x.extra; else x.extra = K.adjust(v); }),
    });
  }
  /* the columns of a kit table for the mason: every civil block by its name, its middle from two
     walls, and the diagonal that proves the marking square */
  function columnsSheet(g0) {
    const now = () => A.table(g0.id) || g0;
    sheet({ title: 'Columns and civil blocks', sub: g0.name + '. F front, R rear. Numbered from the left, seen from the front.', content: (api) => columnsRows(now(), api) });
  }
  function columnsRows(g, api) {
    const kg = g.kg, S = g.surf, f = kg.kit.frame;
    // every block from the same two walls: the ones nearest the table
    const refs = S ? PL.fromWalls(g.blockFoot, S) : [];
    const from = (l, d) => Math.round(-((l.x - d.e.a[0]) * d.e.n[0] + (l.y - d.e.a[1]) * d.e.n[1]));
    const rows = g.legs.slice().sort((a, b) => (a.front === b.front ? a.su - b.su : a.front ? -1 : 1)).map((l) =>
      h('div', { class: 'kv' }, h('span', { class: 'k', text: l.name + ' · ' + U.mm(l.len) }), h('span', { class: 'vv num', text: refs.map((d) => U.mm(from(l, d))).join(' · ') || 'On the roof' })));
    return [
      // 6.5: the civil block's height of this table, here with its columns
      h('div', { class: 'g' }, h('button', { class: 'kv', data: { civil: 1 }, onclick: () => pad({ back: api, title: 'Civil block height, ' + g.name.toLowerCase(), sub: 'This table only.', value: kg.civil.h, min: 0, max: 1200, presets: [130, 140, 150, 300, 450, 600].map((v) => ({ label: U.mm(v), value: v })), onDone: (v) => setTable(g.id, (x) => { x.civil = { h: v }; }) }) },
        h('span', { class: 'k', text: 'Civil block height' }), h('span', { class: 'vv', text: U.mm(kg.civil.h) + ' mm' }))),
      h('div', { class: 'lbl edgel' }, h('span', { text: refs.length ? 'Block centres' : 'Blocks' }), refs.length ? h('span', { class: 'ev', text: refs.map((d) => PL.wallName(S, d.i, d.line)).join(' · ') }) : null),
      h('div', { class: 'g' }, rows),
      h('div', { class: 'lbl', text: 'Marking checks' }),
      h('div', { class: 'g' },
        h('div', { class: 'kv' }, h('span', { class: 'k', text: 'Frame span, F1 to R1' }), h('span', { class: 'vv num', text: U.mm(f.A) + ' mm' })),
        h('div', { class: 'kv' }, h('span', { class: 'k', text: 'Bay spacing, F1 to F2' }), h('span', { class: 'vv num', text: kg.Js.map((j) => U.mm(Math.round(j))).join(' + ') + ' mm' })),
        h('div', { class: 'kv' }, h('span', { class: 'k', text: 'Diagonal F1 to R2' }), h('span', { class: 'vv num', text: U.mm(Math.round(kg.diagBay)) + ' mm' })),
        h('div', { class: 'kv' }, h('span', { class: 'k', text: 'Civil block' }), h('span', { class: 'vv num', text: U.mm(kg.civil.l) + ' × ' + U.mm(kg.civil.w) + ' × ' + U.mm(kg.civil.h) + ' mm' })),
        h('div', { class: 'kv' }, h('span', { class: 'k', text: 'Panel overhang' }), h('span', { class: 'vv num', text: U.mm(Math.round(kg.pastFront)) + ' front, ' + U.mm(Math.round(kg.pastBack)) + ' rear' }))),
    ];
  }

  // the sets of a joined table in few words, for a narrow row: "two sets of 8 joined", "sets of 8 + 6 joined"
  const joinedWords = (k) => { const n = K.partsOf(k).map(K.panelsOfKey), same = n.every((v) => v === n[0]); return (same ? ['', 'one set', 'two sets', 'three sets', 'four sets', 'five sets'][n.length] + ' of ' + n[0] : 'sets of ' + n.join(' + ')) + ' joined'; };

  /* Fit check: every table of the kit on the roof the person is looking at, the way the tables face now: fits or not, the
     margin in mm, and the one reason when it does not. 6.16.0: on the empty roof (Auto layout has already put its tables
     there, and the question is what this roof takes) or beside the tables that stand on it */
  P.fitsHere = function (azPick, besidePick) {
    const st = A.state, p = st.plan, W = st.res.W, kit = kitOf(p);
    const surf = roofSeen(W) || RP.layout.roofs(W)[0] || W.house;
    if (!surf) { toast('Add the house first.'); return; }
    const dirs = RP.layout.directions(p, surf, W), south = G.norm360(W.faces - 180);
    // the ways the walls allow, exact south, and a quarter turn each way (east and west)
    const azs = [...new Set(dirs.concat([south, G.norm360(dirs[0] + 90), G.norm360(dirs[0] - 90)]).map((a) => Math.round(a * 10) / 10))];
    const az = azPick != null ? azPick : azs[0];
    // existing panels always take their space on our roof (6.3.2); our own tables here only when asked
    const here = st.res.ours.filter((g) => g.surf && g.surf.id === surf.id), beside = here.length ? !!besidePick : false;
    const others = beside ? st.res.tables : st.res.tables.filter((g) => !here.includes(g));
    // every table of the kit, 4 to 20 panels (6.16.0; before, the sets and two of each joined); a table with two different
    // ends either way round
    const list = K.tablesOf(kit, p.solar.structure.set, p.solar.W).map(({ key }) => {
      let k = key, r = RP.layout.fitsHere(p, A.S, W, surf, k, az, others);
      if ((!r.ok || r.out) && K.mixedKey(key)) { const k2 = K.partsOf(key).reverse().join('+'), r2 = RP.layout.fitsHere(p, A.S, W, surf, k2, az, others); if (r2.ok && (!r.ok || !r2.out)) { k = k2; r = r2; } }
      return { k, r };
    });
    sheet({ title: 'Table sizes that fit', sub: surf.label + '. Margin along × across, mm', content: (api) => [
      h('div', { class: 'chips' }, azs.map((a) => { const f = G.norm360(W.faces - a); return h('button', { class: 'chip' + (Math.abs(a - az) < 0.06 ? ' on' : ''), text: 'Azimuth ' + Math.round(f) + '° ' + RP.sun.compass(f), onclick: () => { api.close(); P.fitsHere(a, beside); } }); })),
      here.length ? h('div', { class: 'chips' }, [[false, 'Empty roof'], [true, 'With the ' + (here.length === 1 ? 'table' : 'tables') + ' placed']].map(([v, l]) => h('button', { class: 'chip' + (beside === v ? ' on' : ''), data: { roof: v ? 'beside' : 'empty' }, text: l, onclick: () => { if (v !== beside) { api.close(); P.fitsHere(az, v); } } }))) : null,
      h('div', { class: 'g', data: { list: 'fits' }, style: { marginTop: '10px' } }, list.map(({ k, r }) => h('button', { class: 'kv' + (r.ok ? ' ok' : ' no'), disabled: r.ok ? null : true, onclick: () => {
        api.close();
        P.placeHere(surf, k, az, r, beside ? null : here.map((g) => g.id));
      } }, h('span', { class: 'k' }, K.setName(k, { short: true }) + ' table', h('small', { text: (K.partsOf(k).length < 2 ? k.replace('x', ' × ') : joinedWords(k)) + (K.slots(kit, k, p.solar.W) === K.panelsOfKey(k) ? '' : ' · ' + K.slots(kit, k, p.solar.W) + ' slots') }),
        // 7.0.0: the answer at the right in one line, its reason or its margin under the name (at 360 px both stood at the right in three lines and broke the name)
        h('small', { class: 'why', text: r.ok ? (r.out ? U.mm(r.out) + ' mm overhang past the house' : 'Margin ' + U.mm(r.playU) + ' × ' + U.mm(r.playV)) : r.why.charAt(0).toUpperCase() + r.why.slice(1) })), h('span', { class: 'vv', text: r.ok ? 'Fits' : 'Does not fit' })))),
      h('p', { class: 'cap', text: here.length && !beside ? 'A selected size replaces ' + (here.length === 1 ? here[0].name : 'the tables on this roof') + '.' : 'A selected size is added at its optimised position.' }),
    ] });
  };

  /* a table of Fit check put on this roof facing this way, where it makes the most (6.16.0); in the middle of its space when
     it fits only with its glass past the house */
  P.placeHere = async function (surf, k, az, r, instead) {
    // 6.16.0: in place of our tables on this roof (Fit check on the empty roof)
    const without = (pl) => { if (instead && instead.length) pl.tables = pl.tables.filter((t) => !instead.includes(t.id)); return pl; };
    const spot = r.out ? null : await A.job('Optimising position', ({ plan, pause, cancelled }) => RP.layout.spot(without(plan), A.S, PL.world(plan, A.S), [k], { surfs: [surf.id], azs: () => [az], pause, cancelled }));
    if (!r.out && !spot && A.state.busy) return;
    let id = null;
    // 6.17.0: the roof and the azimuth are the person's choice: the table is locked there; the size and the sets follow
    A.change((pp) => { without(pp); const t = spot ? Object.assign({}, spot.t, { id: PL.newId(pp, 't') }) : SO.makeTable(pp, surf.id, r.at, az, null, null, k); t.locked = 'pos'; pp.tables.push(t); follow(pp); id = t.id; }, { keepPanels: true });
    if (id) { A.state.tab = 'solar'; A.select({ kind: 'table', id }); }
  };

  function legsSheet(g0) {
    const id = g0.id, now = () => A.table(id) || g0;
    const desc = (l) => U.mm(l.len) + (l.on ? ' on ' + PL.theName(l.onLabel) : l.civil ? ' in a civil block' : '');
    sheet({ title: 'Columns', sub: () => { const g = now(); return g0.name + '. ' + g.legs.length + ' columns in ' + g.legs.filter((l) => l.front).length + ' pairs, at most ' + U.mm(SO.MAX_SPAN) + ' apart.'; }, content: (api) => { const g = now(), front = g.legs.filter((l) => l.front), back = g.legs.filter((l) => !l.front); return [
      h('div', { class: 'g' },
        h('div', { class: 'kv' }, h('span', { class: 'k', text: 'Front columns' }), h('span', { class: 'vv', text: [...new Set(front.map(desc))].join(', ') })),
        h('div', { class: 'kv' }, h('span', { class: 'k', text: 'Rear columns' }), h('span', { class: 'vv', text: [...new Set(back.map(desc))].join(', ') }))),
      h('div', { class: 'acts pad', style: { marginTop: '12px' } },
        h('button', { class: 'bt tn bl', onclick: () => pad({ back: api, title: 'Low edge above the roof', value: g.t.front, min: 100, max: 6000, onDone: (v) => setTable(id, (x) => { x.front = v; x.kind = v < 900 ? 'low' : 'raised'; }) }) }, 'Low edge ' + A.lenText(g.t.front)),
        h('button', { class: 'bt tn bl', onclick: () => pad({ back: api, title: 'High edge above the roof', value: g.t.back, min: 100, max: 8000, onDone: (v) => setTable(id, (x) => { x.back = v; }) }) }, 'High edge ' + A.lenText(g.t.back)),
        h('button', { class: 'bt gy bl', onclick: () => { setTable(id, (x) => { x.raise = x.raise === false; }); api.refresh(); } }, g.t.raise === false ? 'Raise over rooms automatically: off' : 'Raise over rooms automatically: on')),
    ]; } });
  }
  function facingPad(g) {
    const W = A.state.res.W;
    const south = G.norm360(W.faces - 180);
    pad({ kind: 'num', unit: '°', title: 'Azimuth', sub: 'Compass bearing. South: 180°.', value: Math.round(g.facing), min: 0, max: 359.9, presets: [
      { label: 'South', value: 's' }, { label: 'Rotate 90°', value: 't' },
      ...RP.layout.directions(A.state.plan, g.surf || W.house, W).map((az) => ({ label: 'Parallel to the walls ' + Math.round(G.norm360(W.faces - az)) + '°', value: 'a' + az })),
    ], onDone: (v) => setTable(g.id, (x) => {
      if (v === 's') x.az = south;
      else if (v === 't') x.az = G.norm360((x.az || 0) + 90);
      else if (typeof v === 'string' && v[0] === 'a') x.az = Math.round(+v.slice(1) * 10) / 10;
      else x.az = G.norm360(W.faces - v);
    }, 'pos') });
  }
  P.typeDist = (g, d) => typeDist(g, d);
  // the same words on Next, on the pad and in the run
  const fromTo = (g, d) => PL.distName(d, g.surf, g.name);
  function typeDist(g, d, block, run) {
    pad({ run, dim: block ? null : () => RP.build.dims.table(A.table(g.id) || g, d), title: block ? 'Civil blocks from ' + PL.sideName(d, g.surf) : fromTo(g, d), sub: block ? 'Inside face of the wall to the nearest edge of the civil blocks.' : 'Inside face of the wall to the panel edge.', value: d.d, min: 0, max: 100000, onDone: (v) => { setTable(g.id, (x) => { const m = v - d.d; x.cx = Math.round(x.cx - d.e.n[0] * m); x.cy = Math.round(x.cy - d.e.n[1] * m); }, 'pos'); if (run && run.then) RP.ui.later(run.then, 120); } });
  }
  /* 6.16.0 (Bharat, 22 Dec: "even when the structure is spawned it spawns in the best place"): the copy of a table of the
     kit goes to the best free place, with the same panels and column height; where there is none it stands beside the
     first, as before */
  async function copy(g) {
    let id = null, spot = null;
    if (g.ours && g.size && g.surf) {
      const r = await A.job('Optimising position', async ({ plan, pause, cancelled }) => (await RP.layout.spot(plan, A.S, PL.world(plan, A.S), [{ key: g.size, count: g.count }], { like: g.t, pause, cancelled })) || { none: true });
      if (!r) return;
      if (!r.none) spot = r.t;
    }
    A.change((p) => {
      const t = p.tables.find((x) => x.id === g.id);
      const c = PL.clone(t);
      c.id = PL.newId(p, 't');
      const shift = (g.kg ? Math.max(g.Wu, g.kg.line) : g.Wu) + 600;
      c.cx = Math.round(t.cx + g.u[0] * shift); c.cy = Math.round(t.cy + g.u[1] * shift);
      if (spot) Object.assign(c, { on: spot.on, cx: spot.cx, cy: spot.cy, az: spot.az, skip: spot.skip || [] }, spot.size ? { size: spot.size } : {});
      // 6.17.0: at its optimised position the copy is automatic (it keeps a lock for its own build); beside the first it
      // stands where it was put. The size and the sets follow.
      if (c.ours !== false) { if (spot) { if (c.locked === 'pos') delete c.locked; } else c.locked = 'pos'; }
      p.tables.push(c);
      if (c.ours !== false) follow(p);
      id = c.id;
    }, { keepPanels: true });
    if (id) A.select({ kind: 'table', id });
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);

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
  const cell = (label, value, onclick, cls) => h('button', { class: 'cd' + (cls ? ' ' + cls : ''), onclick }, h('small', { text: label }), typeof value === 'string' ? h('b', { text: value }) : value);
  const kitOf = (p) => p.solar.kit || K.KIT;
  const isJoined = (key) => String(key).includes('+');
  /* a table by its sets: "6-panel table (2 × 3)", or "12-panel table (two 6-panel sets joined)" */
  const sizeName = (p, key) => K.setName(key);
  const tableName = (p, key) => K.setName(key);
  const setName = (p) => { const x = kitOf(p).sets[p.solar.structure.set]; return x ? x.label : 'Hot dip'; };
  const panelName = (s) => { const x = K.panelById(A.S.panels, s.panel); return (x ? x.make + ' ' : '') + s.watt + ' W'; };
  /* the tables of a system in short words, for a cell and a list: "12-panel" (one table, joined or not), "20 + 16 + 8
     panels" (three tables) */
  const setsShort = (tables) => { const n = tables.map(K.panelsOfKey).sort((a, b) => b - a); return n.length === 1 ? n[0] + '-panel' : n.length > 4 ? n.length + ' tables' : n.join(' + ') + ' panels'; };
  const structName = (st) => { const k = SO.STRUCTURES.find((x) => x.kind === st.kind && Math.abs(x.front - st.front) < 30 && Math.abs(x.back - st.back) < 30); return k ? k.label : (st.kind === 'low' ? 'Low ' : 'Raised ') + U.ft(st.front) + ' × ' + U.ft(st.back); };

  P.tray = function (t) {
    const st = A.state, p = st.plan, res = st.res, s = p.solar;
    const tg = s.target;
    const chips = h('div', { class: 'row sizes' });
    for (const kw of [2, 3, 4, 5, 6, 8, 10]) chips.appendChild(h('button', { class: 'chip' + (tg && tg.kw === kw ? ' on' : ''), text: kw + ' kW', onclick: () => setTarget({ kw }) }));
    const other = tg && tg.panels ? tg.panels + ' panels' : tg && tg.kw && ![2, 3, 4, 5, 6, 8, 10].includes(tg.kw) ? tg.kw + ' kW' : 'Other';
    chips.appendChild(h('button', { class: 'chip' + (other !== 'Other' ? ' on' : ''), text: other, onclick: otherSize }));
    chips.appendChild(h('button', { class: 'chip wide' + (!tg ? ' on' : ''), text: 'Maximum', onclick: () => setTarget(null) }));
    t.appendChild(chips);
    // the numbers; 6.5: the panels in amber when what is placed is not what the size needs
    const sh = res.shade, off = res.want !== Infinity && res.count !== res.want;
    const wg = h('div', { class: 'wg four' },
      h('div', { class: 'w' + (off ? ' gold' : ''), data: { count: off ? 'off' : 'ok' } }, h('b', { class: 'num', text: String(res.count) }), h('span', { text: off ? 'panels of ' + res.want : 'panels' })),
      h('div', { class: 'w' }, h('b', { class: 'num', text: (Math.round(res.kwp * 100) / 100).toString() }), h('span', { text: 'kW' })),
      h('button', { class: 'w tap', data: { gen: 1 }, onclick: () => P.generation() }, h('b', { class: 'num', text: res.units != null ? U.num(Math.round(res.units / 10) * 10) : '…' }), h('span', { text: 'units a year*' })),
      h('div', { class: 'w' + (sh && sh.decPanels ? ' gold' : '') }, h('b', { class: 'num', text: sh ? Math.round(sh.score * 100) + '%' : '…' }), h('span', { text: 'solar access' })));
    t.appendChild(wg);
    // 6.15.1 (the seventh paper, P3): with nothing entered round the house, the units and the shade count nothing round it
    if (A.aroundOpen() && res.count) t.appendChild(h('button', { class: 'nt gold', data: { around: 'open' }, onclick: () => RP.build.aroundAsk() }, h('span', { html: icon('info', 18) }), h('span', { text: 'Surroundings not entered: generation and shading assume an open site. Add the neighbouring buildings, or select No taller structures nearby.' })));
    // 6.5: the tables of the system, right under its numbers: a tap opens a table's card; Add table puts
    // one more in free space on the roof in view
    const ours = res.tables.filter((g) => g.ours);
    t.appendChild(h('div', { class: 'tlbl', text: 'This system: ' + (ours.length ? ours.length + (ours.length === 1 ? ' table · ' : ' tables · ') + (s.mode === 'hand' ? 'manual layout' : 'auto layout') : 'no tables yet') }));
    t.appendChild(h('div', { class: 'row tiles sys' }, ours.map((g) => h('button', { class: 'tile' + (g.fit.ok ? '' : ' bad'), data: { table: g.id }, onclick: () => A.select({ kind: 'table', id: g.id }) }, ic('panel', 22), h('span', { text: g.name }), h('small', { text: (g.size ? K.setName(g.size, { short: true }) + ' table' : g.rows + ' × ' + g.cols) + ' · ' + g.count + (g.count === 1 ? ' panel' : ' panels') })))
      .concat([h('button', { class: 'tile add', data: { add: 'table' }, onclick: () => P.addTable() }, ic('plus', 22), h('span', { text: 'Add table' }), h('small', { text: 'In the best free place' }))])));
    // 6.16.0 (Bharat, 22 Dec: "can we have button to put the panels in the best position where they generate the most"):
    // right under the tables it moves; Auto layout (which also chooses the sets) and Fit check beside it
    const some = ours.length > 0;
    t.appendChild(h('div', { class: 'btns three' },
      some ? h('button', { class: 'bt f', data: { act: 'best' }, onclick: () => P.best() }, ic('best', 18), 'Best position') : null,
      h('button', { class: 'bt ' + (some ? 'tn' : 'f'), data: { act: 'auto' }, onclick: autoLayout }, some ? null : ic('wand', 18), st.busy && !some ? 'Placing panels…' : 'Auto layout'),
      s.structure.kind === 'prefab' ? h('button', { class: 'bt tn', data: { act: 'fit' }, onclick: () => P.fitsHere() }, 'Fit check') : null));
    bestNote(t);
    // 6.7: the lightning arrester, part of the system: on a purlin end by default
    laTiles(t);
    // panel, structure, facing, steel, wall gap
    const S = s.structure;
    t.appendChild(h('div', { class: 'row', style: { marginTop: '8px' } },
      cell('Panel', h('span', { class: 'ln' }, h('b', { text: panelName(s) }), h('small', { class: 'num', text: U.mm(s.L) + ' × ' + U.mm(s.W) })), panelSheet),
      S.kind === 'prefab' ? cell('Structure', 'Prefab kit', structureSheet) : cell('Structure', structName(S) + ', ' + S.rows + (S.rows === 1 ? ' row' : ' rows'), structureSheet),
      S.kind === 'prefab' ? cell('Sets', (() => { const k = p.tables.filter((x) => x.ours !== false && x.size).map((x) => x.size); return k.length ? setsShort(k) : 'Automatic'; })(), setsSheet) : null,
      cell('Facing', s.facing === 'south' ? 'True south' : 'Parallel to walls', () => setSolar((x) => { x.facing = x.facing === 'south' ? 'walls' : 'south'; }, true)),
      S.kind === 'prefab' ? cell('Structure type', setName(p), structureSheet) : cell('Steel', S.steel === 'hdg' ? 'Hot dip' : 'GI', () => setSolar((x) => { x.structure.steel = x.structure.steel === 'hdg' ? 'gi' : 'hdg'; })),
      cell('Wall gap', A.len(s.wallGap != null ? s.wallGap : A.S.wallGap), wallGap)));
    // 6.3.2: the existing panels on the site, each by its number and the building it stands on
    const theirs = res.tables.filter((g) => !g.ours);
    if (theirs.length) {
      t.appendChild(h('div', { class: 'tlbl', text: 'Existing panels · shade only' }));
      t.appendChild(h('div', { class: 'row tiles' }, theirs.map(P.theirTile)));
    }
    t.appendChild(h('p', { class: 'hint', html: '*Estimate. Tap the units for the months. Tap a table for its set, panels and column height; <b>hold</b> it to move it.' }));
  };
  /* ---------- 6.7: the lightning arrester ----------
     Bharat, 9 Dec (22:46): on a purlin by default, moved to the side of any purlin of any table, or on a pillar
     moved anywhere on the roof; 1 m by default, 2 m or 3 m; its shadow as in the real world. */
  const LAx = RP.la;
  const mWord = (v) => (v % 1000 ? U.mm(v) + ' mm' : v / 1000 + ' m');
  function laTiles(t) {
    const res = A.state.res, list = (res.la || []).filter((L) => !L.none);
    if (!res.ours.length && !list.length) return;
    t.appendChild(h('div', { class: 'tlbl', text: 'Lightning arrester' }));
    t.appendChild(h('div', { class: 'row tiles sys la' }, list.map((L) => h('button', { class: 'tile', data: { la: L.id }, onclick: () => A.select({ kind: 'la', id: L.id }) }, ic('bolt', 22), h('span', { text: 'LA · ' + mWord(L.h) }), h('small', { text: L.on === 'pillar' ? 'On a pillar' : L.table + ', ' + LAx.lineWord(L.k, L.n) })))
      .concat(list.length ? [] : [h('button', { class: 'tile add', data: { add: 'la' }, onclick: () => P.addLA() }, ic('plus', 22), h('span', { text: 'Add LA' }), h('small', { text: 'On a purlin end' }))])));
  }
  /* a change to an LA of the plan (the default of 6.7 written out first) */
  P.setLA = function (id, fn) {
    A.change((p) => { const x = LAx.stored(p).find((y) => y.id === id); if (x) fn(x, p); }, { keepPanels: true });
  };
  P.addLA = function () {
    const st = A.state, first = st.res.ours[0];
    if (!first) { toast('Add the panels first: the LA is clamped on a purlin of a table.'); return; }
    let id = null;
    A.change((p) => { const list = LAx.stored(p); id = LAx.newId(p); list.push({ id, on: 'purlin', t: first.id, k: -1, side: -1, h: 1000 }); }, { keepPanels: true });
    if (id) A.select({ kind: 'la', id });
  };
  P.laCard = function (t, L) {
    const st = A.state, res = st.res;
    t.appendChild(h('div', { class: 'selhead' },
      h('span', { class: 'it soft', html: icon('bolt', 18) }),
      h('div', { class: 'm' }, h('b', { text: 'Lightning arrester · ' + mWord(L.h) }), h('span', { text: L.where + (L.moved ? ' (its table was placed again)' : '') })),
      h('button', { class: 'cb gray', 'aria-label': 'Done', html: icon('x', 18, 2.4), onclick: () => A.select(null) })));
    if (st.mode === 'la') {
      t.appendChild(h('p', { class: 'hint', html: 'Tap a <b>gold mark</b> at the end of a purlin, on any table: the LA is clamped there. The top purlin keeps its shadow off the panels best.' }));
      t.appendChild(h('div', { class: 'btns' }, h('button', { class: 'bt f', onclick: () => A.setMode(null) }, ic('check', 18), 'Done')));
      return;
    }
    const cells = [
      cell('Mounting', L.on === 'pillar' ? 'On a pillar' : 'On a purlin end', () => mountPick(L)),
      cell('Height', h('span', { class: 'ln' }, h('b', { text: mWord(L.h) }), h('small', { text: 'of the LA' })), () => pick({ title: 'Height of the lightning arrester', sub: 'The LA itself, from its foot to its tip.', options: LAx.HEIGHTS.map((v) => ({ label: mWord(v) + (v === 1000 ? ' (standard)' : ''), value: v, on: v === L.h })), onPick: (v) => P.setLA(L.id, (x) => { x.h = v; }) })),
    ];
    if (L.on === 'purlin') cells.push(cell('Position', h('span', { class: 'ln' }, h('b', { text: L.table }), h('small', { text: LAx.lineWord(L.k, L.n) + ', ' + L.end + ' end' })), () => A.setMode('la'), 'wide'));
    else {
      const S = res.W.by.get(L.s);
      cells.push(cell('Pillar height', h('span', { class: 'ln' }, h('b', { class: 'num', text: U.mm(L.ph) }), h('small', { text: L.autoPh ? 'Level with the panels' : 'From the roof' })), () => pad({ title: 'Height of the pillar', sub: 'From the roof to the foot of the LA. By default its top is level with the highest edge of the panels on this roof (' + U.mm(L.phAuto) + ').', value: L.ph, min: 300, max: 9000, presets: [{ label: 'Level with the panels', value: L.phAuto, on: L.autoPh }].concat([1000, 1500, 2000, 3000].map((v) => ({ label: U.mm(v), value: v, on: !L.autoPh && v === L.ph }))), onDone: (v) => P.setLA(L.id, (x) => { if (v === L.phAuto) delete x.ph; else x.ph = v; }) })));
      if (S) for (const d of PL.distsFrom([L.at], S.inner, true).slice(0, 2)) cells.push(cell('From wall ' + (d.i + 1), A.len(d.d), () => pad({ title: 'Pillar from wall ' + (d.i + 1), sub: 'From the inside face of the wall to the middle of the pillar.', value: d.d, min: 100, max: 60000, onDone: (v) => P.setLA(L.id, (x) => { x.at = [Math.round(x.at[0] - d.e.n[0] * (v - d.d)), Math.round(x.at[1] - d.e.n[1] * (v - d.d))]; }) })));
    }
    cells.push(h('div', { class: 'cd', data: { tip: 1 } }, h('small', { text: 'Tip above the roof' }), h('span', { class: 'ln' }, h('b', { class: 'num', text: U.mm(L.above) }), A.S.feet !== 'pad' ? h('small', { class: 'num', text: U.ft(L.above) }) : null)));
    t.appendChild(h('div', { class: 'cards' }, cells));
    t.appendChild(h('div', { class: 'row acts2' },
      L.on === 'purlin' ? h('button', { class: 'chip', data: { act: 'la-move' }, onclick: () => A.setMode('la') }, ic('move', 16), 'Move to another purlin end') : null,
      h('button', { class: 'chip', data: { act: 'la-remove' }, onclick: () => { A.change((p) => { p.la = LAx.stored(p).filter((x) => x.id !== L.id); }, { keepPanels: true }); A.select(null); toast('Lightning arrester removed. Undo brings it back.'); } }, ic('trash', 16), 'Remove')));
    // its shadow over the year, when the analysis has it
    const y = A.yearNow && A.yearNow(), o = y && y.objects.find((x) => x.id === L.id);
    t.appendChild(h('p', { class: 'hint', data: { lashade: o ? 'yes' : y ? 'no' : 'wait' }, html: o
      ? 'Its thin shadow line crosses ' + (o.panels === 1 ? 'one panel' : 'up to ' + o.panels + ' panels') + ' between ' + R.hourText(o.from) + ' and ' + R.hourText(o.to) + ', ' + R.lengthText(o.days).replace(/^for /, '') + '. Sun tab, Annual shade analysis.'
      : y ? 'Its shadow does not reach the panels between ' + R.hourText(A.S.checkFrom) + ' and ' + R.hourText(A.S.checkTo) + ' on any day.' : 'Its shadow is in the Sun tab, Annual shade analysis.' }));
    t.appendChild(h('p', { class: 'hint', html: L.on === 'pillar' ? '<b>Hold</b> the LA and slide to move the pillar on the roof. A copper LA on a GI pipe on a base plate.' : '<b>Hold</b> the LA and slide it to the end of any purlin, or tap Position. A copper LA clamped at the end of the purlin.' }));
  };
  function mountPick(L) {
    pick({ title: 'Mounting of the lightning arrester', options: [
      { label: 'On a purlin end', sub: 'Clamped at the end of a purlin of a table. The usual way.', icon: 'panel', value: 'purlin', on: L.on === 'purlin' },
      { label: 'On a pillar', sub: 'On a GI pipe of its own, anywhere on the roof.', icon: 'height', value: 'pillar', on: L.on === 'pillar' },
    ], onPick: (v) => {
      if (v === L.on) return;
      const res = A.state.res;
      if (v === 'pillar') {
        // the pillar where the LA was, moved onto the roof inside its parapet
        const g = res.tables.find((x) => x.id === L.t), S = g ? g.surf || res.W.by.get(g.on) : res.W.house;
        let at = L.at.slice();
        if (S) { const inn = G.inset(S.inner, LAx.PLATE / 2 + 60) || S.inner; for (let i = 0; i < 30 && !G.inPoly(inn, at[0], at[1]); i++) at = [at[0] + (S.c[0] - at[0]) * 0.12, at[1] + (S.c[1] - at[1]) * 0.12]; }
        P.setLA(L.id, (x) => { x.on = 'pillar'; x.at = [Math.round(at[0]), Math.round(at[1])]; x.s = S ? S.id : null; delete x.t; delete x.k; delete x.side; delete x.ph; });
      } else {
        // to the purlin end nearest the pillar
        let best = null;
        for (const g of res.ours) for (const e of LAx.ends(g)) { const d = Math.hypot(e.p[0] - L.at[0], e.p[1] - L.at[1]); if (!best || d < best.d) best = { d, e }; }
        if (!best) { toast('Add the panels first: the LA is clamped on a purlin of a table.'); return; }
        P.setLA(L.id, (x) => { x.on = 'purlin'; x.t = best.e.t; x.k = best.e.k; x.side = best.e.side; delete x.at; delete x.s; delete x.ph; });
      }
    } });
  }

  /* 6.3.2: Generation (a tap on the units): the units of each month as bars, then the year, the units a
     day from the lowest month to the best, the best and the lowest months. As SolarSquare works it out:
     1,310 units per kW a year for Uttar Pradesh spread over the months, then our own tilt and facing
     and the shade found on this roof, month by month. Always in the app; on page 10 of the PDF only
     when App settings, Design PDF says so. */
  P.generation = function () {
    const st = A.state, res = st.res, p = st.plan;
    if (!res || !res.count) { toast('Add the panels first.'); return; }
    if (!res.unitsMonth) { toast('The shade is being counted. Try again in a moment.'); return; }
    const month = res.unitsMonth, mx = Math.max(...month), bm = R.bestMonths(month);
    const r10 = (v) => U.num(Math.round(v / 10) * 10), pct = (v) => (Math.abs(v) < 0.0005 ? 'No change' : Math.abs(v * 100).toFixed(1) + '% ' + (v > 0 ? 'more' : 'less'));
    const M1 = ['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'];
    const where = [R.kwText(res.kwp).replace(' kW', ' kWp'), p.site.address].filter(Boolean).join(' at ');
    sheet({ title: 'Generation', sub: 'Estimate for ' + where, tall: true, content: () => [
      h('div', { class: 'gen' },
        h('div', { class: 'head' }, h('b', { text: 'Units a month*' }), h('span', { text: res.ours.some((g) => g.loss > 0.001) ? 'with the shade on this roof' : 'no shade on this roof' })),
        h('div', { class: 'bars' }, month.map((v, i) => h('div', { class: 'bar' + (v < mx * 0.7 ? ' lo' : ''), data: { m: i } }, h('b', { text: String(Math.round(v)) }), h('i', { style: { height: Math.max(3, Math.round((v / mx) * 130)) + 'px' } })))),
        h('div', { class: 'mon' }, M1.map((m) => h('span', { text: m })))),
      // 6.16.0 (Bharat, 22 Dec: "use the solar square generation formula all over everywhere"): the working, a line each:
      // system size x units per kW a year for the state, then what this roof changes
      res.gen ? h('div', { class: 'lbl', text: 'Calculation' }) : null,
      res.gen ? h('div', { class: 'g', data: { gen: 'work' } },
        h('div', { class: 'kv', data: { work: 'base' } }, h('span', { class: 'k' }, R.kwText(res.kwp) + ' \u00d7 ' + U.num(res.gen.per) + ' units', h('small', { text: 'System size \u00d7 units per kW a year (' + (res.gen.per === 1310 ? 'Uttar Pradesh average' : 'App settings') + ')' })), h('span', { class: 'vv dark', text: r10(res.gen.base) })),
        h('div', { class: 'kv', data: { work: 'dir' } }, h('span', { class: 'k' }, 'Tilt and facing', h('small', { text: res.ours.map((g) => 'Tilt ' + g.tiltDeg.toFixed(1) + '\u00b0, facing ' + Math.round(g.facing) + '\u00b0 ' + RP.sun.compass(g.facing)).filter((x, i, a) => a.indexOf(x) === i).join(' \u00b7 ') })), h('span', { class: 'vv dark', text: pct(res.gen.dir / res.gen.base - 1) })),
        h('div', { class: 'kv', data: { work: 'shade' } }, h('span', { class: 'k' }, 'Shading loss', h('small', { text: 'Found on this roof, by the cells of each panel' })), h('span', { class: 'vv' + (res.shade && res.shade.loss > 0.05 ? ' gold' : ' dark'), text: pct(res.gen.units / res.gen.dir - 1) })),
        h('div', { class: 'kv ok' }, h('span', { class: 'k' }, 'Generation*', h('small', { text: 'Units a year' })), h('span', { class: 'vv', data: { gen: 'year' }, text: r10(res.units) }))) : null,
      h('div', { class: 'lbl', text: 'This system' }),
      h('div', { class: 'g' },
        res.unitsDay ? h('div', { class: 'kv' }, h('span', { class: 'k', text: 'Generation a day*' }, h('small', { text: 'Units, lowest month to best month' })), h('span', { class: 'vv', text: Math.round(res.unitsDay[0]) + ' to ' + Math.round(res.unitsDay[1]) })) : null,
        res.units != null && res.kwp > 0 ? h('div', { class: 'kv' }, h('span', { class: 'k', text: 'Specific yield*' }, h('small', { text: 'Units per kW a year: it compares roofs of any size' })), h('span', { class: 'vv', data: { gen: 'yield' }, text: U.num(Math.round(res.units / res.kwp)) })) : null,
        bm ? h('div', { class: 'kv' }, h('span', { class: 'k', text: 'Best months' }), h('span', { class: 'vv dark', text: bm.best.join(', ') })) : null,
        bm ? h('div', { class: 'kv' }, h('span', { class: 'k', text: 'Lowest months' }), h('span', { class: 'vv dark', text: bm.low.join(', ') })) : null),
      h('p', { class: 'hint', style: { padding: '12px 22px 18px' }, text: RP.doc.estimate(A.S, 'months') }),
    ] });
  };
  /* 6.3.2: where existing panels stand, in words: "On our roof", "On the roof of Neighbour 2", "On the
     mumty of Neighbour 2" */
  P.where = function (g) {
    const W = A.state.res.W, w = g.surf || W.by.get(g.on);
    if (!w) return 'On the ground';
    if (w === W.house) return 'On our roof';
    const root = W.by.get(w.root) || w;
    if (w === root) return 'On the roof of ' + PL.theName(w.label);
    return 'On ' + PL.theName(w.label) + ' of ' + (root === W.house ? 'our house' : PL.theName(root.label));
  };
  /* a tile of existing panels (the Solar tab and Build, Around): "Existing 1", its building, its count */
  P.theirTile = function (g) {
    const W = A.state.res.W, w = g.surf || W.by.get(g.on), root = w ? W.by.get(w.root) || w : null;
    const n = g.name.replace('Existing panels ', '');
    return h('button', { class: 'tile', data: { theirs: g.id }, onclick: () => P.showTheirs(g.id) }, ic('panel', 22), h('span', { text: 'Existing ' + n }),
      h('small', { text: g.count + ' · ' + (!root ? 'Ground' : root === W.house ? 'Our roof' : root.label) }));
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

  /* 6.5: nothing placed by hand is replaced without a question. On a manual layout a new system size, a
     new panel or a set combination asks first: Auto layout, or keep the tables as they are (keep: what
     then still changes; none: nothing) */
  function askRelayout(again, keep) {
    const p = A.state.plan;
    if (p.solar.mode !== 'hand' || !p.tables.some((t) => t.ours !== false)) { again(); return; }
    pick({ title: 'Manual layout', sub: 'The tables on this roof were placed by hand.', options: [
      { label: 'Auto layout', sub: 'The app places the tables again. Undo restores the tables placed by hand.', icon: 'wand', value: 'again' },
      { label: 'Keep the manual layout', sub: keep ? 'The tables stay as they are. The Solar tab shows the panels placed against the panels required.' : 'The tables stay as they are.', icon: 'check', value: 'keep' },
    ], onPick: (v) => { if (v === 'again') again(); else if (keep) keep(); } });
  }
  /* ---------- 6.16.0: Best position ---------- */
  /* Our tables as they are (their sets, panels and column height), moved to where the system makes the most units a year
     (RP.layout.best). ids: only these (a table's card), else all of ours. What it did is said with the units before and
     after, in the tray until the plan changes. */
  const unitsText = (v) => U.num(Math.round(v / 10) * 10);
  P.unitsWord = (a, b) => (Math.round(a / 10) === Math.round(b / 10) ? unitsText(b) + ' units a year*, as before' : 'from ' + unitsText(a) + ' to ' + unitsText(b) + ' units a year*');
  P.best = async function (ids) {
    const st = A.state;
    if (!st.res || !st.res.ours.length) { toast('Add the panels first.'); return; }
    if (st.busy) return;
    if (!st.res.shade) A.shadeNow();
    const before = st.res.units, fit0 = st.res.ours.every((g) => g.fit.ok), out0 = st.res.ours.some((g) => g.fit.ok && g.fit.out && g.fit.out.length), dec0 = st.res.shade ? st.res.shade.decPanels : null, names = (ids || st.res.ours.map((g) => g.id)).map((id) => (A.table(id) || {}).name).filter(Boolean), one = names.length === 1;
    const r = await A.job(one ? 'Finding the best position' : 'Finding the best positions', ({ plan, pause, cancelled }) => RP.layout.best(plan, A.S, { ids: ids || null, pause, cancelled }));
    if (!r) return;
    const say = (text, bad) => { st.bestNote = { ver: st.plan.updated, ids: ids || null, text, bad: !!bad }; A.redraw(); };
    if (r.why) { say(r.why, true); return; }
    const was = new Map(st.res.ours.map((g) => [g.id, { cx: g.t.cx, cy: g.t.cy, on: g.on, az: g.t.az || 0, name: g.name }]));
    if (!r.moved) { say((one ? names[0] + ' is' : 'The tables are') + ' in the best position: ' + unitsText(before) + ' units a year*.'); return; }
    A.change((p) => { for (const x of r.tables) { const t = p.tables.find((y) => y.id === x.id); if (t) Object.assign(t, { on: x.on, cx: x.cx, cy: x.cy, az: x.az, skip: x.skip }, x.size ? { size: x.size } : {}); } }, { keepPanels: true });
    A.shadeNow();
    const how = r.tables.map((x) => { const a = was.get(x.id), W = st.res.W, S = W.by.get(x.on); return a.name + (a.on !== x.on ? ' moved to ' + (S === W.house ? 'the roof of the house' : 'the roof of ' + PL.theName(S.label)) : Math.hypot(a.cx - x.cx, a.cy - x.cy) > 60 ? ' moved ' + U.mm(Math.round(Math.hypot(a.cx - x.cx, a.cy - x.cy) / 10) * 10) + ' mm' : ' turned to face ' + RP.sun.compass(A.table(x.id).facing)); });
    // the panels the customer already has on this house: what they keep of their sun, when it changed
    const pc = (v) => (Math.round(v * 1000) / 10).toFixed(1) + '%', old = r.old && Math.abs(r.old[1] - r.old[0]) > 0.003 ? ' The existing panels keep ' + pc(r.old[1]) + ' of their sun over the year (' + pc(r.old[0]) + ' before).' : '';
    // fewer panels in shade on the shortest day is said too: between places that make about the same it decides
    const dec1 = st.res.shade ? st.res.shade.decPanels : null, dec = dec0 != null && dec1 != null && dec1 < dec0 ? (dec1 ? ' ' + dec1 + (dec1 === 1 ? ' panel' : ' panels') : ' No panel') + ' shaded on 21 December (' + dec0 + ' before).' : '';
    say(how.join('. ') + '. ' + (out0 ? 'No glass past the house now. ' : '') + (fit0 && !out0 ? 'Generation ' + P.unitsWord(before, st.res.units) : 'Generation ' + unitsText(st.res.units) + ' units a year*') + '.' + dec + old);
  };
  // what the last search did, until the plan changes
  function bestNote(t, id) {
    const st = A.state, n = st.bestNote;
    if (!n || n.ver !== st.plan.updated || (id && n.ids && !n.ids.includes(id))) return;
    t.appendChild(h('div', { class: 'nt ' + (n.bad ? 'gold' : 'mint'), data: { best: n.bad ? 'no' : 'ok' } }, h('span', { text: n.text })));
  }
  function autoLayout() {
    const p = A.state.plan;
    if (p.solar.mode !== 'hand' || !p.tables.some((t) => t.ours !== false)) { A.placePanels(); return; }
    confirm({ title: 'Replace the manual layout?', text: 'Auto layout places the tables again. Undo restores the tables placed by hand.', yes: 'Auto layout', no: 'Keep the manual layout' }).then((y) => { if (y) A.placePanels(); });
  }
  P.autoLayout = autoLayout;
  function setTarget(tg) {
    const cur = A.state.plan.solar.target;
    if (JSON.stringify(cur || null) === JSON.stringify(tg || null) && A.state.plan.solar.mode !== 'hand') return;
    askRelayout(() => A.change((p) => { p.solar.target = tg; delete p.solar.sets; }, { placeAgain: true }),
      () => A.change((p) => { p.solar.target = tg; delete p.solar.sets; }, { keepPanels: true }));
  }
  function otherSize() {
    pick({ title: 'System size', options: [{ label: 'In kW', icon: 'sun', value: 'kw' }, { label: 'Number of panels', icon: 'panel', value: 'n' }], onPick: (v) => {
      const s = A.state.plan.solar;
      if (v === 'kw') pad({ kind: 'num', unit: 'kW', title: 'System size', value: s.target && s.target.kw, min: 0.5, max: 500, onDone: (x) => setTarget({ kw: Math.round(x * 100) / 100 }) });
      else pad({ kind: 'int', unit: 'panels', title: 'Number of panels', value: s.target && s.target.panels, min: 1, max: 2000, onDone: (x) => setTarget({ panels: x }) });
    } });
  }
  /* a change to the solar settings: on automatic the panels are placed again; by hand every table
     takes the change where it stands */
  /* o.keep 'none': on a manual layout, keeping it changes nothing (a set combination is only for Auto
     layout); o.after: run once the change is made (a sheet drawn again) */
  function setSolar(fn, again, o) {
    o = o || {};
    const done = () => { if (o.after) o.after(); };
    // 6.5: a change that lays the tables out again, on a manual layout, is asked first ('swap': a prefab
    // kit for a site-cut structure or back always takes new tables, so it can only be Auto layout)
    const p0 = A.state.plan;
    if (p0.solar.mode === 'hand' && p0.tables.some((t) => t.ours !== false) && (again === true || again === 'swap')) {
      askRelayout(() => { applySolar(fn, true); done(); }, o.keep === 'none' || again === 'swap' ? null : () => { applySolar(fn, false); done(); });
      return;
    }
    applySolar(fn, again);
    done();
  }
  function applySolar(fn, again) {
    const hand = A.state.plan.solar.mode === 'hand', was = A.state.plan.solar.structure.kind;
    let swap = false;
    A.change((p) => {
      fn(p.solar);
      const S = p.solar.structure;
      // from a cut structure to the kit or back: the tables are of another make, so they are placed again
      swap = (was === 'prefab') !== (S.kind === 'prefab');
      if (swap) { p.tables = p.tables.filter((t) => t.ours === false); p.solar.mode = 'auto'; return; }
      const sizes = S.kind === 'prefab' ? SO.sizesOf(p) : [];
      for (const t of p.tables) if (t.ours !== false) {
        if (t.size) { if (sizes.length && !K.partsOf(t.size).every((x) => sizes.includes(x))) t.size = sizes.find((k) => K.slots(kitOf(p), k, p.solar.W) >= K.slots(kitOf(p), t.size, p.solar.W)) || sizes[sizes.length - 1]; continue; }
        t.front = S.front; t.back = S.back; t.kind = S.kind; t.portrait = S.portrait; if (again === 'rows') t.rows = S.rows;
      }
    }, { placeAgain: !hand || again === true || swap, keepPanels: hand && !swap });
  }
  /* The sets of the kit for this system: the app's own choice, or a combination picked by hand.
     Sets can be joined by their purlins into one table (12 panels as two 6-panel sets) or stand as separate
     tables. A set is named as the dealer names it; its places depend on the width of the panel. */
  function setsSheet() {
    const p = A.state.plan, s = p.solar, kit = kitOf(p), want = SO.panelsWanted(p);
    const sizes = SO.sizesOf(p), keyOf = (a) => a.slice().sort().join('|'), cur = Array.isArray(s.sets) && s.sets.length ? keyOf(s.sets) : null;
    const mixes = want === Infinity ? [] : K.options(kit, s.structure.set, s.W, want, s.target && s.target.kw, 6).slice(0, 12);
    // what the app has placed, when the layout is its own (6.16.0: not always the first of the list)
    const here = !cur && s.mode !== 'hand' ? A.state.res.ours.filter((g) => g.size).map((g) => g.size) : [];
    // how a way is made: "One table, two 6-panel sets joined"; "3 separate tables, joined from sets of 10 + 10 and 8 + 8"
    const how = (m) => {
      const j = m.tables.filter(isJoined);
      if (m.tables.length === 1) return j.length ? 'One table, ' + K.setsWords(j[0]) + ' joined' : 'One table';
      const w = [...new Set(j.map((k) => K.partsOf(k).map(K.panelsOfKey).join(' + ')))];
      return m.tables.length + ' separate tables' + (w.length ? ', joined from sets of ' + (w.length > 1 ? w.slice(0, -1).join(', ') + ' and ' + w[w.length - 1] : w[0]) : '');
    };
    sheet({ title: 'Sets', sub: want === Infinity ? 'Set a system size in kW or panels to choose the sets.' : want + ' panels of ' + s.watt + ' W. Sets: ' + sizes.map((k) => K.slots(kit, k, s.W) === K.panelsOfKey(k) ? K.setName(k, { short: true }) + '\u00a0(' + k.replace('x', '\u00a0×\u00a0') + ')' : K.setName(k, { short: true }) + ', ' + K.slots(kit, k, s.W) + ' places').join(', ') + '.', content: (api) => [
      h('div', { class: 'g' },
        h('button', { class: 'kv' + (cur ? '' : ' ok'), onclick: () => { api.close(); setSolar((x) => { delete x.sets; }, true, { keep: 'none' }); } }, h('span', { class: 'k' }, 'Automatic' + (cur ? '' : ' ✓'), h('small', { text: 'The fewest empty places, joined or as separate tables, whichever generates more on this roof' })), h('span', { class: 'vv', text: here.length ? setsShort(here) : mixes.length ? setsShort(mixes[0].tables) : '' })),
        mixes.map((m) => { const on = cur === keyOf(m.tables); return h('button', { class: 'kv' + (on ? ' ok' : ''), onclick: () => { api.close(); setSolar((x) => { x.sets = m.tables.slice(); }, true, { keep: 'none' }); } }, h('span', { class: 'k' }, setsShort(m.tables) + (on ? ' ✓' : ''), h('small', { text: how(m) })), h('span', { class: 'vv', text: m.slots + ' places' + (m.spare ? ', ' + m.spare + ' empty' : '') })); })),
      h('p', { class: 'hint', text: 'Joined: the purlins of the sets are lapped ' + U.mm(kit.lap) + ' mm and bolted, so the sets stand as one table. If the chosen sets do not fit on the roof, the app uses another combination and says so.' }),
    ] });
  }
  /* the panel models, grouped by size: models of one size stand on the kit the same way */
  function panelSheet() {
    const lib = A.S.panels || K.PANELS;
    const pickPanel = (x, w, api) => { api.close(); setSolar((so) => { so.panel = x.id; so.watt = w; so.L = x.L; so.W = x.W; so.T = x.T || 35; delete so.sets; }, true); };
    // 6.3.1: the custom size rows open their pads over this sheet, which comes back with the new value
    sheet({ title: 'Panel', sub: 'Grouped by size. Models of the same size use the same table layout.', content: (api) => {
      const p = A.state.plan, s = p.solar, kit = kitOf(p);
      const out = [];
      for (const g of K.groups(lib)) {
        const n = K.carried(kit, s.structure.set, g.W);
        out.push(h('div', { class: 'lbl', text: U.mm(g.L) + ' × ' + U.mm(g.W) + ' mm' + (s.structure.kind === 'prefab' ? ' · ' + n.join(', ') + ' panels a table' : '') }));
        for (const x of g.panels) out.push(h('div', { class: 'chips' }, [h('span', { class: 'chipl', text: x.make + ' ' + x.name })].concat((x.watts || [x.watt]).map((w) => h('button', { class: 'chip' + (s.panel === x.id && s.watt === w ? ' on' : ''), text: String(w), onclick: () => pickPanel(x, w, api) })))));
      }
      out.push(h('div', { class: 'lbl', text: 'Custom size' }));
      out.push(h('div', { class: 'g' },
        h('button', { class: 'kv', onclick: () => pad({ back: api, kind: 'int', unit: 'W', title: 'Panel wattage', value: s.watt, min: 50, max: 1000, onDone: (v) => setSolar((x) => { x.watt = v; }) }) }, h('span', { class: 'k', text: 'Wattage' }), h('span', { class: 'vv', text: s.watt + ' W' })),
        h('button', { class: 'kv', onclick: () => pad({ back: api, title: 'Panel length', value: s.L, min: 500, max: 3000, onDone: (v) => setSolar((x) => { x.L = v; x.panel = null; }, true) }) }, h('span', { class: 'k', text: 'Length' }), h('span', { class: 'vv', text: U.mm(s.L) + ' mm' })),
        h('button', { class: 'kv', onclick: () => pad({ back: api, title: 'Panel width', value: s.W, min: 300, max: 2000, onDone: (v) => setSolar((x) => { x.W = v; x.panel = null; delete x.sets; }, true) }) }, h('span', { class: 'k', text: 'Width' }), h('span', { class: 'vv', text: U.mm(s.W) + ' mm' })),
        s.structure.kind === 'prefab' ? null : h('button', { class: 'kv', onclick: () => pad({ back: api, title: 'Gap between panels', value: s.gap, min: 0, max: 200, onDone: (v) => setSolar((x) => { x.gap = v; }) }) }, h('span', { class: 'k', text: 'Gap between panels' }), h('span', { class: 'vv', text: U.mm(s.gap) + ' mm' }))));
      out.push(h('p', { class: 'hint', text: 'Add or edit models in App settings (on Home), Panel models.' }));
      return out;
    } });
  }
  /* 6.3.1: the sheet stays open while its chips and rows are changed (each comes back drawn from the plan
     as it is now); the X or Back closes it */
  function structureSheet() {
    const isPrefab = () => A.state.plan.solar.structure.kind === 'prefab';
    sheet({ title: 'Structure', sub: () => (isPrefab() ? 'Prefabricated kit with fixed table sizes.' : 'Site-cut structure. Set the height of the low and high edge of the panels above the roof.'), content: (api) => {
      const p = A.state.plan, S = p.solar.structure, kit = kitOf(p);
      const prefab = S.kind === 'prefab';
      const keep = (fn, again) => setSolar(fn, again, { after: () => api.refresh() });
      const out = [h('div', { class: 'chips' },
        [h('button', { class: 'chip' + (prefab ? ' on' : ''), text: 'Prefab kit', onclick: () => keep((x) => { x.structure.kind = 'prefab'; if (!x.kit) { x.kit = RP.types.kitFor(A.S); x.structure.set = x.kit.type.coat; } }, prefab ? undefined : 'swap') })].concat(
          SO.STRUCTURES.map((k) => h('button', { class: 'chip' + (k.kind === S.kind && Math.abs(k.front - S.front) < 30 && Math.abs(k.back - S.back) < 30 ? ' on' : ''), text: k.label, onclick: () => keep((x) => { x.structure.kind = k.kind; x.structure.front = k.front; x.structure.back = k.back; }, prefab ? 'swap' : undefined) }))))];
      if (prefab) {
        const P0 = { L: p.solar.L, W: p.solar.W, T: p.solar.T || 35 }, sizes = SO.sizesOf(p), g0 = K.geom(kit, sizes[0] || Object.keys(kit.sizes)[0], P0, S.civil, S.extra, RP.types.footOf(p));
        // 6.13.0: the structure type (App settings, Structures) in place of the material hot dip or ZAM; a plan keeps a
        // copy of its type, and is told when the type was changed since
        const TY = RP.types, now = TY.ofPlan(p, A.S), types = TY.list(A.S).filter((t) => TY.ready(t, A.S));
        const useType = (t) => keep((x) => { x.kit = TY.toKit(t); x.structure.set = t.coat; delete x.sets; }, true);
        out.push(h('div', { class: 'lbl', text: 'Structure type' }));
        const rows = types.map((t) => h('button', { class: 'c', data: { type: t.id }, onclick: () => { if (t.id !== now.id || now.changed || now.old) useType(t); } },
          h('div', { class: 'm' }, h('div', { class: 't', text: TY.nameOf(t) }), h('div', { class: 's', text: 'Column ' + RP.prof.code(t.parts.column.kind, t.parts.column.d) + ' · ' + TY.setText(t) })),
          t.id === now.id ? h('span', { class: 'ck on', html: icon('check', 14, 3.2) }) : null));
        if (!types.some((t) => t.id === now.id)) rows.unshift(h('div', { class: 'c', data: { type: now.id } }, h('div', { class: 'm' }, h('div', { class: 't', text: now.name }), h('div', { class: 's', text: 'This plan\'s copy. Not in App settings now, or a Draft there' })), h('span', { class: 'ck on', html: icon('check', 14, 3.2) })));
        out.push(h('div', { class: 'g' }, rows));
        // 6.15.1 (the seventh paper, P12): the type's own page, to read its parts, frame and tables from the plan; changes
        // stay in App settings
        if (types.some((t) => t.id === now.id)) out.push(h('div', { class: 'g', style: { marginTop: '8px' } }, h('button', { class: 'kv', data: { act: 'typepage' }, onclick: () => RP.structui.type(now.id, api) }, h('span', { class: 'k' }, 'Structure types', h('small', { text: 'The page of ' + now.name + ': parts, frame, tables. Changes are made in App settings.' })), h('span', { class: 'vv', html: icon('chev', 18) }))));
        if (now.changed) out.push(h('div', { class: 'nt gold', data: { changed: 1 } }, h('span', { html: '<b>' + now.name + '</b> was changed in App settings after this plan was made. This plan keeps its copy until it is applied.' })),
          h('div', { class: 'pad' }, h('button', { class: 'bt tn bl', data: { act: 'apply' }, text: 'Apply the type as it is now', onclick: () => useType(now.type) })));
        const set = kit.sets[S.set] || Object.values(kit.sets)[0];
        // 6.6.2: the sets this steel is sold in, said here (the ZAM kit had no 4 kW set and nothing said so)
        out.push(h('p', { class: 'hint', data: { sets: 1 }, text: 'Tables: ' + sizes.map((k) => K.setName(k)).join(', ') + '. Columns ' + set.column + '. Rafters ' + set.rafter + '. Rear bracing ' + set.rear + '. Purlins ' + set.purlin + '.' }));
        // 6.13.0 (Bharat, 21:41): the purlins come punched for the panel bolts of one panel width
        const holes = kit.holes;
        if (holes && holes.punched && Math.abs(holes.panelW - p.solar.W) > 8) out.push(h('div', { class: 'nt gold', data: { holes: 1 } }, h('span', { html: 'The purlins of ' + now.name + ' are punched for panels <b>' + U.mm(holes.panelW) + '</b> wide. These panels are ' + U.mm(p.solar.W) + ' wide: order purlins punched for them, or drill the holes on site.' })));
        // 6.13.0 (Bharat, 21:41: "anchored on the top of civil ... with correct height"): the foot of the columns
        const foot = TY.footOf(p);
        out.push(h('div', { class: 'lbl', text: 'Foot of the columns' }));
        out.push(h('div', { class: 'chips', data: { foot: foot } }, [['roof', 'Anchored to the roof'], ['pedestal', 'On a pedestal']].map(([k, l]) => h('button', { class: 'chip' + (foot === k ? ' on' : ''), text: l, onclick: () => { if (foot !== k) keep((x) => { x.structure.foot = k; }); } }))));
        out.push(h('div', { class: 'lbl', text: foot === 'pedestal' ? 'Civil pedestal under each column' : 'Civil block round the foot of each column' }));
        const cv = (key, title) => h('button', { class: 'kv', onclick: () => { pad({ back: api, title: 'Civil block: ' + title.toLowerCase(), value: S.civil[key], min: key === 'h' ? 0 : 200, max: key === 'h' ? 1200 : 1000, presets: (key === 'h' ? [130, 140, 150, 300, 450] : [200, 240, 250, 300, 400]).map((v) => ({ label: U.mm(v), value: v })), onDone: (v) => setSolar((x) => { x.structure.civil[key] = v; for (const t of A.state.plan.tables) if (t.civil) delete t.civil[key]; }) }); } }, h('span', { class: 'k', text: title }), h('span', { class: 'vv', text: U.mm(S.civil[key]) + ' mm' }));
        out.push(h('div', { class: 'g' }, cv('l', 'Length'), cv('w', 'Width'), cv('h', 'Height')));
        // 6.4: the base plates are anchored on the roof, so the block raises nothing; longer or (6.4.1)
        // shorter columns are the column height adjustment, this plan's own (its default: App settings,
        // Panels and structure)
        const ext = K.adjust(S.extra);
        out.push(h('div', { class: 'lbl', text: 'Columns' }));
        out.push(h('div', { class: 'g' },
          h('button', { class: 'kv', data: { extra: 1 }, onclick: () => RP.kitui.columnPad({ back: api, value: ext, sub: 'Both columns of every table of this plan without a height of its own, longer or shorter than the kit\'s ' + U.mm(kit.frame.colFront) + ' and ' + U.mm(kit.frame.colBack) + '. None: as the kit.', onDone: (v) => setSolar((x) => { x.structure.extra = v; }) }) },
            h('span', { class: 'k', text: 'Column height adjustment' }), h('span', { class: 'vv', text: RP.kitui.adjustText(ext) })),
          h('div', { class: 'kv' }, h('span', { class: 'k', text: 'Column lengths' }), h('span', { class: 'vv', text: U.mm(g0.colF) + ' front, ' + U.mm(g0.colB) + ' rear' }))));
        out.push(h('p', { class: 'hint', text: (foot === 'pedestal' ? 'The base plates are anchored on top of the pedestals: the columns and the panels stand ' + U.mm(S.civil.h) + ' mm higher.' : 'The base plates are anchored on the roof and the civil block is cast round them: it does not raise the columns.') + ' One table can have its own column height: tap the table, Column height.' }));
        out.push(h('div', { class: 'lbl', text: 'With the selected panel' }));
        out.push(h('div', { class: 'g' },
          h('div', { class: 'kv' }, h('span', { class: 'k', text: 'Panels a table' }), h('span', { class: 'vv', text: sizes.length ? sizes.map((k) => K.slots(kit, k, P0.W)).join(', ') : 'None' })),
          h('div', { class: 'kv' }, h('span', { class: 'k', text: 'Tilt' }), h('span', { class: 'vv', text: g0.tiltDeg.toFixed(1) + '°' })),
          h('div', { class: 'kv' }, h('span', { class: 'k', text: 'Panel height above the roof' }), h('span', { class: 'vv', text: U.mm(Math.round(g0.lowEdge)) + ' to ' + U.mm(Math.round(g0.topEdge)) + ' mm' })),
          h('div', { class: 'kv' }, h('span', { class: 'k', text: 'Panel overhang past the columns' }), h('span', { class: 'vv', text: U.mm(Math.round(g0.pastFront)) + ' front, ' + U.mm(Math.round(g0.pastBack)) + ' rear' }))));
        if (g0.bad) out.push(h('p', { class: 'hint red', text: g0.bad + '.' }));
        out.push(h('p', { class: 'hint', text: 'The types, part by part: App settings (on Home), Structure types.' }));
        return out;
      }
      return out.concat([
        h('div', { class: 'lbl', text: 'Rows per table' }),
        h('div', { class: 'chips' }, [1, 2, 3].map((n) => h('button', { class: 'chip' + (S.rows === n ? ' on' : ''), text: n + (n === 1 ? ' row' : ' rows'), onclick: () => keep((x) => { x.structure.rows = n; }, 'rows') }))),
        h('div', { class: 'lbl', text: 'Orientation' }),
        h('div', { class: 'chips' }, [['Portrait', true], ['Landscape', false]].map(([l, v]) => h('button', { class: 'chip' + (S.portrait === v ? ' on' : ''), text: l, onclick: () => keep((x) => { x.structure.portrait = v; }) }))),
        h('div', { class: 'g', style: { marginTop: '12px' } },
          h('button', { class: 'kv', onclick: () => { pad({ back: api, title: 'Low edge above the roof', sub: 'The front legs.', value: S.front, min: 100, max: 6000, onDone: (v) => setSolar((x) => { x.structure.front = v; x.structure.kind = v < 900 ? 'low' : 'raised'; }) }); } }, h('span', { class: 'k', text: 'Low edge (front legs)' }), h('span', { class: 'vv', text: A.lenText(S.front) })),
          h('button', { class: 'kv', onclick: () => { pad({ back: api, title: 'High edge above the roof', sub: 'The rear legs.', value: S.back, min: 100, max: 8000, onDone: (v) => setSolar((x) => { x.structure.back = v; }) }); } }, h('span', { class: 'k', text: 'High edge (rear legs)' }), h('span', { class: 'vv', text: A.lenText(S.back) }))),
      ]);
    } });
  }
  function wallGap() {
    const s = A.state.plan.solar;
    pad({ title: 'Wall gap', sub: 'Inside face of the parapet to the panel edge. Applies to this plan. Default: App settings, Clearances.', value: s.wallGap != null ? s.wallGap : A.S.wallGap, min: 0, max: 3000, presets: [200, 300, 450, 600].map((v) => ({ label: U.mm(v), value: v })), onDone: (v) => setSolar((x) => { x.wallGap = v; }) });
  }

  /* a new table on our roof under the middle of the screen. 6.5: a table of the kit that covers the panels still missing
     (else the smallest); 6.16.0: in the best free place of that roof, else of another of ours; when none fits, in the
     middle of the view, red, with the reason */
  P.addTable = function (theirs) {
    const st = A.state, W = st.res.W, s = SC.size();
    const hit = SC.pick(s[0] / 2, s[1] / 2, { skip: (u) => u.kind === 'table' });
    let surf = hit && hit.kind === 'block' ? W.by.get(hit.id) : null;
    while (surf && (surf.shape !== 'prism' || surf.k.item)) surf = surf.parent ? W.by.get(surf.parent) : null;
    if (!theirs && (!surf || !surf.own)) surf = W.house;
    if (!surf) { toast('Point the view at a roof, then add the table.'); return; }
    let at = hit && hit.p && G.inPoly(surf.inner, hit.p[0], hit.p[1]) ? hit.p.slice(0, 2) : surf.c.slice();
    let id = null;
    if (!theirs && st.plan.solar.structure.kind === 'prefab') { addKitTable(surf, at); return; }
    A.change((p) => {
      const az = RP.layout.directions(p, surf, W)[0] || 0;
      // existing panels (a neighbour's): a plain raised table, whatever our own structure is
      const t = theirs ? { id: PL.newId(p, 't'), ours: false, on: surf.id, cx: Math.round(at[0]), cy: Math.round(at[1]), az: Math.round(az * 10) / 10, rows: 2, cols: 3, portrait: true, skip: [], front: 900, back: 1500, kind: 'raised' }
        : SO.makeTable(p, surf.id, at, az, p.solar.structure.rows, 2);
      p.tables.push(t);
      if (!theirs) p.solar.mode = 'hand';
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
    if (!SO.sizesOf(p).length) { toast('No set of the kit carries this panel. Choose another panel.'); return; }
    const order = P.nextSizes(), others = RP.layout.roofs(st.res.W).map((w) => w.id).filter((id) => id !== surf.id), mates = st.res.ours.filter((g) => g.on === surf.id);
    const az = mates.length ? mates[0].t.az || 0 : RP.layout.directions(p, surf, st.res.W)[0] || 0;
    const r = await A.job('Finding the best position', async ({ plan, pause, cancelled }) => {
      const W = PL.world(plan, A.S), o = { pause, cancelled };
      return (await RP.layout.spot(plan, A.S, W, order, Object.assign({ surfs: [surf.id] }, o))) || (others.length ? await RP.layout.spot(plan, A.S, W, order, Object.assign({ surfs: others }, o)) : null) || { none: true };
    });
    if (!r) return;
    let id = null, why = null;
    const key = r.none ? order[0].key : r.key;
    if (r.none) { const f = RP.layout.fitsHere(p, A.S, st.res.W, surf, key, az, st.res.tables); why = f.ok ? (f.out ? 'only with the panels past the house' : null) : f.why; }
    A.change((pp) => {
      const t = r.none ? SO.makeTable(pp, surf.id, at, az, null, null, key) : Object.assign({}, r.t, { id: PL.newId(pp, 't') });
      const places = K.slots(kit, key, pw), want = order[0].count;
      if (r.none && places > want) t.skip = RP.layout.emptyPlaces(SO.shape(pp, t, st.res.W), places - want, () => 1, () => 0, A.S.emptyAt);
      pp.tables.push(t);
      pp.solar.mode = 'hand';
      id = t.id;
    }, { keepPanels: true });
    if (!id) return;
    A.state.tab = 'solar';
    A.select({ kind: 'table', id });
    const g = A.table(id);
    if (!r.none && g) toast(g.name + ' placed in the best free position' + (g.surf && g.surf.id !== surf.id ? ', on ' + PL.theName(g.surf.label) : '') + ': ' + tableName(p, key) + ', ' + g.count + (g.count === 1 ? ' panel.' : ' panels.'));
    else if (g) RP.build.say(g, 'No free space for a table on ' + PL.theName(surf.label) + (why ? ': ' + why : '') + '. It is in the middle of the view: move it, or choose a smaller set.');
    else toast('No free space for a table on ' + PL.theName(surf.label) + (why ? ': ' + why : '') + '.');
  }

  /* ---------- the card of a picked table ---------- */
  function setTable(id, fn) {
    A.change((p) => { const t = p.tables.find((x) => x.id === id); if (!t) return; fn(t, p); if (t.ours !== false) p.solar.mode = 'hand'; }, { keepPanels: true });
  }
  P.card = function (t, g) {
    const st = A.state, p = st.plan;
    const status = !g.ours ? P.where(g) + ' · shade only' : g.kg ? SO.fitText(g) : g.fit.ok ? (g.dz ? 'Lifted ' + U.mm(g.dz) + ' to pass over the ' + g.fit.over.map((w) => RP.plan.low(w.label)).join(' and ') : 'Fits') : g.fit.why;
    const warn = g.fit.ok && g.fit.out && g.fit.out.length;
    t.appendChild(h('div', { class: 'selhead' },
      h('span', { class: 'it ' + (g.fit.ok ? (warn ? 'yl' : 'soft') : 'rd'), html: icon(g.fit.ok && !warn ? 'panel' : 'alert', 18) }),
      h('div', { class: 'm' }, h('b', { text: g.name + ' · ' + g.count + (g.count === 1 ? ' panel' : ' panels') + (g.ours ? ' · ' + R.kwText(g.kw) : '') }), h('span', { class: g.fit.ok ? (warn ? 'amb' : '') : 'red', text: (g.size ? tableName(p, g.size) + ' · ' : '') + status })),
      h('button', { class: 'cb gray', 'aria-label': 'Done', html: icon('x', 18, 2.4), onclick: () => A.select(null) })));
    // 6.15.1 (the sixth paper, G7): a refusal is said in the table's card, in red, until the plan changes
    if (g.ours && st.mode !== 'panels') bestNote(t, g.id);
    if (st.note && st.note.id === g.id && st.note.ver === p.updated) t.appendChild(h('div', { class: 'nt red', data: { note: st.note.kind || 1 } }, h('span', { text: st.note.text })));
    if (st.mode === 'panels') {
      // 6.3: a panel taken off one place and put on another: the empty place moved where it is wanted.
      // 6.5: on our tables the count is the system's, and a panel goes from one table to another
      const res = st.res, many = g.ours && res.ours.length > 1;
      const head = g.ours ? res.count + (res.want !== Infinity ? ' of ' + res.want : '') + ' panels placed' : g.count + (g.count === 1 ? ' panel' : ' panels');
      const sub = g.ours ? (many ? 'on ' + res.ours.length + ' tables · ' : 'on ' + g.panels.length + ' places · ') + R.kwText(res.kwp) : 'on ' + g.panels.length + ' places';
      t.appendChild(h('div', { class: 'pcount' + (g.ours && res.want !== Infinity && res.count !== res.want ? ' off' : '') }, h('b', { class: 'num', text: head }), h('span', { text: sub })));
      // 6.6.2: how a panel is moved, in the words of the two taps; and with no place empty, what comes first
      const pool = g.ours ? res.ours : [g], free = pool.reduce((n, x) => n + x.panels.filter((q) => q.skip).length, 0);
      t.appendChild(h('p', { class: 'hint', html: free
        ? '<b>Tap a panel</b> to take it off. <b>Tap +</b> on an empty place' + (many ? ' of any table' : '') + ' to put a panel there. To move a panel, take it off and tap the + where it should go.'
        : '<b>Tap a panel</b> to take it off: its place stays empty with a +, and a tap on the + puts a panel back. Every place has a panel now.' }));
      // 6.6.2: fewer or more panels than the size asked for: one tap makes the panels placed the system size
      // (5 panels on a 3 kW set), so the Solar tab, the checks and the design PDF agree with the roof
      const off = g.ours && res.want !== Infinity && res.count !== res.want && res.count > 0;
      t.appendChild(h('div', { class: 'btns' },
        off ? h('button', { class: 'bt tn', data: { fix: 'size' }, onclick: () => { const n = res.count; A.change((x) => { x.solar.target = { panels: n }; delete x.solar.sets; }, { keepPanels: true }); toast('System size: ' + n + (n === 1 ? ' panel' : ' panels') + ', ' + R.kwText(res.kwp) + '.'); } }, 'Set the system size to ' + res.count + (res.count === 1 ? ' panel' : ' panels')) : null,
        h('button', { class: 'bt f', onclick: () => A.setMode(null) }, ic('check', 18), 'Done')));
      return;
    }
    if (!g.ours) { theirCard(t, g); return; }
    if (g.kg) { kitCard(t, g); return; }
    const cols = h('div', { class: 'cd stepper' },
      h('small', { text: 'Columns' }),
      h('div', { class: 'stp' },
        h('button', { 'aria-label': 'One column less', text: '−', onclick: () => { if (g.cols > 1) setTable(g.id, (x) => { x.cols--; x.skip = (x.skip || []).filter((i) => i < x.rows * x.cols); }); } }),
        h('b', { class: 'num', text: String(g.cols) }),
        h('button', { 'aria-label': 'One column more', text: '+', onclick: () => setTable(g.id, (x) => { x.cols++; const old = x.cols - 1; x.skip = (x.skip || []).map((i) => Math.floor(i / old) * x.cols + (i % old)); }) })));
    const rowsCell = h('div', { class: 'cd stepper' }, h('small', { text: 'Rows' }), h('div', { class: 'stp' }, [1, 2, 3].map((n) => h('button', { class: g.rows === n ? 'on' : '', text: String(n), onclick: () => setTable(g.id, (x) => { x.rows = n; x.skip = (x.skip || []).filter((i) => i < x.rows * x.cols); }) }))));
    const cells = [cols, rowsCell,
      cell('Legs', h('span', { class: 'ln' }, h('b', { class: 'num sm', text: U.mm(g.front) + '×' + U.mm(g.back) }), A.S.feet !== 'pad' ? h('small', { class: 'num', text: U.ft(g.front) + ' × ' + U.ft(g.back) }) : null), () => legsSheet(g)),
      cell('Faces', h('span', { class: 'ln' }, h('b', { class: 'num', text: Math.round(g.facing) + '° ' + RP.sun.compass(g.facing) }), h('small', { class: 'num', text: 'tilt ' + g.tiltDeg.toFixed(1) + '°' })), () => facingPad(g))];
    if (g.surf) for (const d of PL.distsFrom(g.foot, g.surf.inner, true)) cells.push(cell('From wall ' + (d.i + 1), A.len(d.d), () => typeDist(g, d)));
    cells.push(cell('Portrait', g.t.portrait === false ? 'No, landscape' : 'Yes', () => setTable(g.id, (x) => { x.portrait = x.portrait === false; })));
    if (g.legs.length) {
      const onRoom = g.legs.filter((l) => l.on).length;
      cells.push(cell('Leg count', g.legs.length + (onRoom ? ', ' + onRoom + ' on the ' + (g.legs.find((l) => l.on).onLabel || 'room').toLowerCase() : ''), () => legsSheet(g)));
    }
    cells.push(panelsCell(g));
    t.appendChild(h('div', { class: 'cards' }, cells));
    const acts = [
      panelsChip(),
      st.res.ours.length > 1 ? h('button', { class: 'chip' + (st.moveAll ? ' sel' : ''), onclick: () => { st.moveAll = !st.moveAll; A.redraw(); } }, ic('move', 16), st.moveAll ? 'Moving all' : 'Move all') : null,
      h('button', { class: 'chip', onclick: () => copy(g) }, ic('copy', 16), 'Copy'),
      h('button', { class: 'chip', onclick: () => remove(g) }, ic('trash', 16), 'Delete'),
    ];
    t.appendChild(h('div', { class: 'row acts2' }, acts));
    t.appendChild(h('p', { class: 'hint', html: '<b>Hold</b> the table and slide to move it. The round handle turns it.' }));
  };
  function remove(g) {
    A.change((pp) => { pp.tables = pp.tables.filter((x) => x.id !== g.id); if (g.ours) pp.solar.mode = 'hand'; }, { keepPanels: true });
    A.select(null);
    toast(g.name + ' deleted. Use Undo to restore.');
  }
  /* Existing panels on site (a neighbour's system): a plain table that only casts shade. Columns,
     rows, the two heights and the facing; no structure details. Held and moved like any table. */
  function theirCard(t, g) {
    const resize = (x, cols, rows) => { const old = x.cols; x.skip = (x.skip || []).filter((i) => i % old < cols && Math.floor(i / old) < rows).map((i) => Math.floor(i / old) * cols + (i % old)); x.cols = cols; x.rows = rows; };
    const step = (label, n, max, set) => h('div', { class: 'cd stepper' }, h('small', { text: label }), h('div', { class: 'stp' },
      h('button', { 'aria-label': label + ': one less', text: '−', onclick: () => { if (n > 1) setTable(g.id, (x) => set(x, n - 1)); } }),
      h('b', { class: 'num', text: String(n) }),
      h('button', { 'aria-label': label + ': one more', text: '+', onclick: () => { if (n < max) setTable(g.id, (x) => set(x, n + 1)); } })));
    const edge = (label, key, min, max) => cell(label, A.len(g.t[key]), () => pad({ title: label + ' above the roof', sub: 'Approximate is fine. It is used for shade only.', value: g.t[key], min, max, onDone: (v) => setTable(g.id, (x) => { x[key] = v; if (x.back < x.front) x.back = x.front; x.kind = x.front < 900 ? 'low' : 'raised'; }) }));
    t.appendChild(h('div', { class: 'cards' }, [
      step('Columns', g.cols, 40, (x, n) => resize(x, n, x.rows)),
      step('Rows', g.rows, 12, (x, n) => resize(x, x.cols, n)),
      edge('Low edge', 'front', 100, 6000), edge('High edge', 'back', 100, 8000),
      cell('Faces', h('span', { class: 'ln' }, h('b', { class: 'num', text: Math.round(g.facing) + '° ' + RP.sun.compass(g.facing) }), h('small', { class: 'num', text: 'tilt ' + g.tiltDeg.toFixed(1) + '°' })), () => facingPad(g)),
      panelsCell(g)]));
    t.appendChild(h('div', { class: 'row acts2' },
      h('button', { class: 'chip', onclick: () => copy(g) }, ic('copy', 16), 'Copy'),
      h('button', { class: 'chip', onclick: () => remove(g) }, ic('trash', 16), 'Delete')));
    t.appendChild(h('p', { class: 'hint', html: '<b>Hold</b> the table to move it.' }));
  }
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
    h('span', { class: 'prow' }, h('b', { class: 'num', text: g.count + ' on ' + g.panels.length + ' places' }), placeMap(g)));
  const panelsChip = () => h('button', { class: 'chip', data: { act: 'panels' }, onclick: () => A.setMode('panels') }, ic('plus', 16), 'Add or remove panels');
  /* the card of a table of the kit (6.5): its structure set, its panels, its column height, where its civil
     blocks stand; a table that does not fit says why, in mm, with what solves it */
  function kitCard(t, g) {
    const st = A.state, p = st.plan, kit = kitOf(p), sizes = SO.sizesOf(p), W = st.res.W;
    if (!g.fit.ok && g.fit.kind !== 'kit') {
      const up = SO.raiseToFit(p, g, W, A.S, SO.othersOf(st.res.tables, g));
      t.appendChild(h('div', { class: 'btns fix' },
        up ? h('button', { class: 'bt tn', data: { fix: 'raise' }, onclick: () => setTable(g.id, (x) => { x.extra = SO.extraOf(p, g.t) + up; }) }, ic('height', 18), 'Increase column height by ' + U.mm(up) + ' mm') : null,
        g.surf ? h('button', { class: 'bt tn', data: { fix: 'move' }, onclick: () => P.best([g.id]) }, ic('best', 18), 'Move to the best position') : null));
    }
    // 6.16.0 (Bharat, 22 Dec: "we can join or combine this to make upto 20 panels one so yeah also in zam too"): the four
    // sets in one row, the tables made of them joined in the next, each with what it is made of; the link shows the other
    // sets the same table can be made of
    const T = K.tablesOf(kit, p.solar.structure.set, p.solar.W), pn = (k) => K.partsOf(k).map((x) => K.panelsOfKey(x)), here = T.find((x) => x.ways.some((k) => same(k, g.size)));
    const sizeBtn = (x) => { const on = here === x, own = on ? g.size : x.key, joined = isJoined(own); return h('button', { class: on ? 'on' : '', data: { size: x.key }, 'aria-label': K.setName(own) + ', ' + x.slots + ' places', onclick: () => { if (!on) setSize(g, x.key); } },
      h('b', { text: K.setName(x.key, { short: true }) }), h('small', { text: x.slots !== K.panelsOfKey(x.key) ? x.slots + ' places' : joined ? pn(own).join(' + ') : own.replace('x', ' × ') })); };
    const setCell = h('div', { class: 'cd wide' },
      h('div', { class: 'cdh' }, h('small', { text: 'Table size' }), here && here.ways.length > 1 ? h('button', { class: 'lk', data: { ways: 1 }, onclick: () => waysSheet(g, here) }, (isJoined(g.size) ? cap1(K.setsWords(g.size)) : 'One set') + ' ›') : null),
      RP.ui.fitLabels(h('div', { class: 'setpick' }, T.filter((x) => !isJoined(x.key)).map(sizeBtn))),
      T.some((x) => isJoined(x.key)) ? h('small', { class: 'sub2', text: 'Sets joined by their purlins' }) : null,
      T.some((x) => isJoined(x.key)) ? RP.ui.fitLabels(h('div', { class: 'setpick two' }, T.filter((x) => isJoined(x.key)).map(sizeBtn))) : null);
    const own = g.t.extra != null, sys = K.adjust(p.solar.structure.extra);
    // 6.6: as a setting reads, its scope first: this table's own, the system's, or the kit's standard
    const colWord = own ? 'This table: ' + RP.kitui.adjustText(g.t.extra) : sys ? 'System: ' + RP.kitui.adjustText(sys) : 'Standard';
    const blocks = [].concat(...g.legs.map((l) => l.sq));
    const cells = [setCell, panelsCell(g),
      cell('Column height', h('span', { class: 'ln' }, h('b', { class: 'num', text: U.mm(g.kg.colF) + ' · ' + U.mm(g.kg.colB) }), h('small', { text: colWord })), () => columnPadFor(g), own ? 'own' : ''),
      cell('Panel height', h('span', { class: 'ln' }, h('b', { class: 'num', text: U.mm(Math.round(g.front)) + ' · ' + U.mm(Math.round(g.back)) }), A.S.feet !== 'pad' ? h('small', { class: 'num', text: U.ft(g.front) + ' · ' + U.ft(g.back) }) : h('small', { text: 'low · high edge' })), () => columnPadFor(g)),
      cell('Faces', h('span', { class: 'ln' }, h('b', { class: 'num', text: Math.round(g.facing) + '° ' + RP.sun.compass(g.facing) }), h('small', { class: 'num', text: 'tilt ' + g.tiltDeg.toFixed(1) + '°' })), () => facingPad(g))];
    if (g.surf) for (const d of PL.distsFrom(blocks, g.surf.inner, true)) cells.push(cell('Blocks to wall ' + (d.i + 1), A.len(d.d), () => typeDist(g, d, true)));
    cells.push(cell('Columns and civil blocks', h('span', { class: 'ln' }, h('b', { text: g.legs.length + ' columns · block ' + U.mm(g.kg.civil.h) + ' high' }), h('small', { text: 'Positions for marking' })), () => columnsSheet(g), 'wide'));
    // 6.14.2 (sixth paper, 2.3): the parts of this plan's tables, with the blocks and their concrete
    const pl = P.partsOf(p, st.res);
    if (pl) cells.push(cell('Parts list', h('span', { class: 'ln' }, h('b', { text: pl.steel + ' steel parts · ' + U.num(Math.round(pl.kg)) + ' kg' }), h('small', { text: (st.res.ours.filter((x) => x.kg).length > 1 ? 'Every table of this plan' : 'This table') + ', with bolts and blocks' })), () => P.partsList(), 'wide'));
    t.appendChild(h('div', { class: 'cards' }, cells));
    const acts = [
      panelsChip(),
      st.res.ours.length > 1 ? h('button', { class: 'chip' + (st.moveAll ? ' sel' : ''), onclick: () => { st.moveAll = !st.moveAll; A.redraw(); } }, ic('move', 16), st.moveAll ? 'Moving all' : 'Move all') : null,
      h('button', { class: 'chip', data: { act: 'best' }, onclick: () => P.best([g.id]) }, ic('best', 16), 'Best position'),
      h('button', { class: 'chip', onclick: () => setTable(g.id, (x) => { x.az = G.norm360((x.az || 0) + 180); }) }, ic('rotate', 16), 'Rotate 180°'),
      h('button', { class: 'chip', onclick: () => copy(g) }, ic('copy', 16), 'Copy'),
      h('button', { class: 'chip', onclick: () => remove(g) }, ic('trash', 16), 'Delete'),
    ];
    t.appendChild(h('div', { class: 'row acts2' }, acts));
    t.appendChild(h('p', { class: 'hint', html: '<b>Hold</b> the table and slide to move it. The round handle turns it.' }));
  }
  /* 6.14.2 (sixth paper, 2.3: "The same parts list on the plan"): what this plan's tables need, from the plan's own copy
     of its type: { rows: [{ k, label, code, coat, n, len, kg }], kg, steel, plates, anchors, bolts, blocks, concrete,
     civil, tables: [name] }; null with no table of a kit */
  // 6.14.3: worked out in the engine (RP.solar.partsOf), so the samples and the tests have it too
  P.partsOf = (p, res) => SO.partsOf(p, res);
  // 6.16.0: joined sets whose end frames would stand almost on each other stand on one frame: the list counts what stands
  const spareWords = (m) => (m.spare ? 'Joined sets share the frame where they meet. If the supplier sends complete sets, ' + m.spare + (m.spare === 1 ? ' frame is' : ' frames are') + ' left over.' : '');
  P.partsList = function () {
    sheet({ title: 'Parts list', sub: () => { const p = A.state.plan; return p ? (p.site.customer || 'This plan') + ' · ' + ((kitOf(p).type && kitOf(p).type.name) || kitOf(p).label || '') : ''; }, tall: true, content: (api) => {
      const p = A.state.plan, m = p ? P.partsOf(p, A.state.res) : null;
      if (!m) return [h('p', { class: 'cap', text: 'No table of a prefabricated kit on this plan.' })];
      const n0 = (v) => U.num(Math.round(v));
      return [
        h('div', { class: 'nt mint', data: { sum: 'plan' } }, h('span', { text: m.tables.join(' · ') + '. ' + m.steel + ' steel parts, ' + n0(m.kg) + ' kg, ' + m.plates + ' base plates, ' + m.anchors + ' anchors, ' + m.bolts + ' bolts.' })),
        h('div', { class: 'g', style: { marginTop: '10px' } }, m.rows.map((x) => h('div', { class: 'kv', data: { row: x.k } }, h('span', { class: 'k' }, x.label, h('small', { text: [x.code, x.coat].filter(Boolean).join(' · ') })), h('span', { class: 'vv', text: x.len ? x.n + ' × ' + n0(x.len) : String(x.n) })))),
        h('div', { class: 'g', style: { marginTop: '12px' } },
          h('div', { class: 'kv' }, h('span', { class: 'k' }, 'Steel', h('small', { text: 'Worked out from the sizes, with the base plates' })), h('span', { class: 'vv gold', text: 'About ' + n0(m.kg) + ' kg' })),
          h('div', { class: 'kv', data: { row: 'concrete' } }, h('span', { class: 'k' }, 'Concrete for the blocks', h('small', { text: m.blocks + ' blocks of ' + m.civil.l + ' × ' + m.civil.w + ' × ' + m.civil.h })), h('span', { class: 'vv', text: RP.units.m3(m.concrete) + ' m³' }))),
        m.spare ? h('p', { class: 'hint', data: { spare: m.spare }, text: spareWords(m) }) : null,
        h('div', { class: 'acts pad', style: { marginTop: '12px' } }, h('button', { class: 'bt f bl', data: { act: 'sharelist' }, onclick: () => pick({ back: api, title: 'Share the parts list', options: [{ label: 'As a message', sub: 'The parts in lines, for WhatsApp', value: 'text' }, { label: 'As a page', sub: 'One A4 page, a PDF', value: 'page' }], onPick: (v) => sharePlanList(p, m, v) }) }, ic('share', 18), 'Share')),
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
  /* a table takes another size where it stands; every place filled */
  /* another size for a table: where it stands when it fits there, else (6.16.0) at the best position for it, in one step
     that Undo takes back; where there is none it stays, red, with the reason */
  async function setSize(g, key) {
    const id = g.id, set = (x) => { x.size = key; x.skip = []; }, st = A.state, p = st.plan;
    if (st.busy) return;
    const trial = SO.shape(p, Object.assign({}, g.t, { size: key, skip: [] }), st.res.W), fit = trial && trial.kg && !trial.kg.bad ? SO.fits(p, trial, st.res.W, A.S, st.res.tables.filter((x) => x.id !== id)) : null;
    if (!fit || fit.ok) { setTable(id, set); return; }
    const from = [g.t.cx, g.t.cy], was = K.setName(g.size, { short: true });
    const r = await A.job('Finding the best position', ({ plan, pause, cancelled }) => { set(plan.tables.find((x) => x.id === id)); return RP.layout.best(plan, A.S, { ids: [id], pause, cancelled }); });
    if (!r) return;
    const at = r.why ? null : r.tables.find((x) => x.id === id);
    setTable(id, (x) => { set(x); if (at) Object.assign(x, { on: at.on, cx: at.cx, cy: at.cy, az: at.az, skip: at.skip || [] }, at.size ? { size: at.size } : {}); });
    if (at) { st.bestNote = { ver: st.plan.updated, ids: [id], text: g.name + ' moved ' + U.mm(Math.round(Math.hypot(at.cx - from[0], at.cy - from[1]) / 10) * 10) + ' mm to its best position: the ' + K.setName(key, { short: true }) + ' table does not fit where the ' + was + ' table stood.' }; A.redraw(); }
  }
  const same = (a, b) => K.partsOf(a).sort().join('+') === K.partsOf(b).sort().join('+');
  const cap1 = (t) => t.charAt(0).toUpperCase() + t.slice(1);
  /* 6.16.0: the sets one table can be made of (6.5: two sets of one size): the frames each way takes */
  function waysSheet(g, x) {
    const p = A.state.plan, kit = kitOf(p), frames = (k) => K.framesOf(K.sizeOf(kit, k));
    pick({ title: K.panelsOfKey(x.key) + '-panel table', sub: 'The purlins of the sets are lapped ' + U.mm(kit.lap) + ' mm and bolted: they stand as one table.', options: x.ways.map((k) => ({ label: isJoined(k) ? cap1(K.setsWords(k)) : 'One ' + K.setName(k, { short: true }) + ' set', sub: frames(k) + ' frames, ' + 2 * frames(k) + ' columns' + (k === x.key ? ' · standard' : ''), value: k, on: same(k, g.size) })), onPick: (k) => { if (!same(k, g.size)) setTable(g.id, (t) => { t.size = k; }); } });
  }
  /* 6.5: the column height of one table: its own adjustment, else the system's (Solar, Structure).
     Standard: the kit's own columns, 1,800 and 2,400. */
  function columnPadFor(g) {
    const p = A.state.plan, id = g.id, kit = kitOf(p), sys = K.adjust(p.solar.structure.extra);
    RP.kitui.columnPad({
      title: 'Column height, ' + g.name.toLowerCase(),
      sub: 'This table only. Standard columns: ' + U.mm(kit.frame.colFront) + ' and ' + U.mm(kit.frame.colBack) + '. The system: ' + RP.kitui.adjustText(sys) + '.',
      value: SO.extraOf(p, g.t),
      link: g.t.extra != null ? () => ({ text: 'This table: ' + RP.kitui.adjustText(g.t.extra), label: 'Same as the system', run: (api) => { api.close(); setTable(id, (x) => { delete x.extra; }); } }) : null,
      onDone: (v) => setTable(id, (x) => { if (K.adjust(v) === sys) delete x.extra; else x.extra = K.adjust(v); }),
    });
  }
  /* the columns of a kit table for the mason: every civil block by its name, its middle from two
     walls, and the diagonal that proves the marking square */
  function columnsSheet(g0) {
    const now = () => A.table(g0.id) || g0;
    sheet({ title: 'Columns and civil blocks, ' + g0.name.toLowerCase(), sub: 'F: front (low) columns. R: rear columns. Numbered left to right, seen from the front.', content: (api) => columnsRows(now(), api) });
  }
  function columnsRows(g, api) {
    const kg = g.kg, S = g.surf, f = kg.kit.frame;
    // every block from the same two walls: the ones nearest the table
    const refs = S ? PL.distsFrom(g.blockFoot, S.inner, true) : [];
    const from = (l, d) => Math.round(-((l.x - d.e.a[0]) * d.e.n[0] + (l.y - d.e.a[1]) * d.e.n[1]));
    const rows = g.legs.slice().sort((a, b) => (a.front === b.front ? a.su - b.su : a.front ? -1 : 1)).map((l) =>
      h('div', { class: 'kv' }, h('span', { class: 'k', text: l.name + ' · ' + U.mm(l.len) }), h('span', { class: 'vv num', text: refs.map((d) => U.mm(from(l, d))).join(' · ') || 'On the roof' })));
    return [
      // 6.5: the civil block's height of this table, here with its columns
      h('div', { class: 'g' }, h('button', { class: 'kv', data: { civil: 1 }, onclick: () => pad({ back: api, title: 'Civil block height, ' + g.name.toLowerCase(), sub: 'This table only. Default: Solar, Structure. The block is cast round the foot of each column and does not raise it.', value: kg.civil.h, min: 0, max: 1200, presets: [130, 140, 150, 300, 450, 600].map((v) => ({ label: U.mm(v), value: v })), onDone: (v) => setTable(g.id, (x) => { x.civil = { h: v }; }) }) },
        h('span', { class: 'k', text: 'Civil block height' }), h('span', { class: 'vv', text: U.mm(kg.civil.h) + ' mm' }))),
      h('div', { class: 'lbl', text: refs.length ? 'Block centres from ' + refs.map((d) => 'wall ' + (d.i + 1)).join(' · ') + ' (inside face)' : 'Blocks' }),
      h('div', { class: 'g' }, rows),
      h('div', { class: 'lbl', text: 'Marking checks' }),
      h('div', { class: 'g' },
        h('div', { class: 'kv' }, h('span', { class: 'k', text: 'Frame span, front to rear column' }), h('span', { class: 'vv num', text: U.mm(f.A) + ' mm' })),
        h('div', { class: 'kv' }, h('span', { class: 'k', text: 'Bay spacing, frame to frame' }), h('span', { class: 'vv num', text: kg.Js.map((j) => U.mm(Math.round(j))).join(' + ') + ' mm' })),
        h('div', { class: 'kv' }, h('span', { class: 'k', text: 'Diagonal F1 to R2' }), h('span', { class: 'vv num', text: U.mm(Math.round(kg.diagBay)) + ' mm' })),
        h('div', { class: 'kv' }, h('span', { class: 'k', text: 'Civil block' }), h('span', { class: 'vv num', text: U.mm(kg.civil.l) + ' × ' + U.mm(kg.civil.w) + ' × ' + U.mm(kg.civil.h) + ' mm' })),
        h('div', { class: 'kv' }, h('span', { class: 'k', text: 'Panel overhang past the columns' }), h('span', { class: 'vv num', text: U.mm(Math.round(kg.pastFront)) + ' front, ' + U.mm(Math.round(kg.pastBack)) + ' rear' }))),
    ];
  }

  // the sets of a joined table in few words, for a narrow row: "two sets of 8 joined", "sets of 8 + 6 joined"
  const joinedWords = (k) => { const n = K.partsOf(k).map(K.panelsOfKey), same = n.every((v) => v === n[0]); return (same ? ['', 'one set', 'two sets', 'three sets', 'four sets', 'five sets'][n.length] + ' of ' + n[0] : 'sets of ' + n.join(' + ')) + ' joined'; };

  /* Fit check: every table of the kit on the roof the person is looking at, the way the tables face now: fits or not, the
     margin in mm, and the one reason when it does not. 6.16.0: on the empty roof (Auto layout has already put its tables
     there, and the question is what this roof takes) or beside the tables that stand on it */
  P.fitsHere = function (azPick, besidePick) {
    const st = A.state, p = st.plan, W = st.res.W, kit = kitOf(p);
    const sz = SC.size(), hit = SC.pick(sz[0] / 2, sz[1] / 2, { skip: (u) => u.kind === 'table' });
    let surf = hit && hit.kind === 'block' ? W.by.get(hit.id) : null;
    while (surf && (surf.shape !== 'prism' || surf.k.item)) surf = surf.parent ? W.by.get(surf.parent) : null;
    if (!surf || !surf.own) surf = W.house;
    if (!surf) { toast('Add the house first.'); return; }
    const dirs = RP.layout.directions(p, surf, W), south = G.norm360(W.faces - 180);
    // the ways the walls allow, exact south, and a quarter turn each way (east and west)
    const azs = [...new Set(dirs.concat([south, G.norm360(dirs[0] + 90), G.norm360(dirs[0] - 90)]).map((a) => Math.round(a * 10) / 10))];
    const az = azPick != null ? azPick : azs[0];
    // existing panels always take their space on our roof (6.3.2); our own tables here only when asked
    const here = st.res.ours.filter((g) => g.surf && g.surf.id === surf.id), beside = here.length ? (besidePick != null ? besidePick : p.solar.mode === 'hand') : false;
    const others = beside ? st.res.tables : st.res.tables.filter((g) => !here.includes(g));
    // every table of the kit, 4 to 20 panels (6.16.0; before, the sets and two of each joined); a table with two different
    // ends either way round
    const list = K.tablesOf(kit, p.solar.structure.set, p.solar.W).map(({ key }) => {
      let k = key, r = RP.layout.fitsHere(p, A.S, W, surf, k, az, others);
      if ((!r.ok || r.out) && K.mixedKey(key)) { const k2 = K.partsOf(key).reverse().join('+'), r2 = RP.layout.fitsHere(p, A.S, W, surf, k2, az, others); if (r2.ok && (!r.ok || !r2.out)) { k = k2; r = r2; } }
      return { k, r };
    });
    sheet({ title: 'Fit check', sub: 'Roof: ' + surf.label + '. Margin: how far the table can still move, along × across, in mm.', content: (api) => [
      h('div', { class: 'chips' }, azs.map((a) => { const f = G.norm360(W.faces - a); return h('button', { class: 'chip' + (Math.abs(a - az) < 0.06 ? ' on' : ''), text: 'Facing ' + Math.round(f) + '° ' + RP.sun.compass(f), onclick: () => { api.close(); P.fitsHere(a, beside); } }); })),
      here.length ? h('div', { class: 'chips' }, [[false, 'Empty roof'], [true, 'Beside the ' + (here.length === 1 ? 'table' : 'tables') + ' placed']].map(([v, l]) => h('button', { class: 'chip' + (beside === v ? ' on' : ''), data: { roof: v ? 'beside' : 'empty' }, text: l, onclick: () => { if (v !== beside) { api.close(); P.fitsHere(az, v); } } }))) : null,
      h('div', { class: 'g', style: { marginTop: '10px' } }, list.map(({ k, r }) => h('button', { class: 'kv' + (r.ok ? ' ok' : ' no'), disabled: r.ok ? null : true, onclick: () => {
        api.close();
        P.placeHere(surf, k, az, r, beside ? null : here.map((g) => g.id));
      } }, h('span', { class: 'k' }, K.setName(k, { short: true }) + ' table', h('small', { text: (K.partsOf(k).length < 2 ? k.replace('x', ' × ') : joinedWords(k)) + (K.slots(kit, k, p.solar.W) === K.panelsOfKey(k) ? '' : ' · ' + K.slots(kit, k, p.solar.W) + ' places') })), h('span', { class: 'vv', text: r.ok ? (r.out ? 'Fits with ' + U.mm(r.out) + ' mm overhang past the house' : 'Fits, margin ' + U.mm(r.playU) + ' × ' + U.mm(r.playV)) : 'Does not fit: ' + r.why })))),
      h('p', { class: 'hint', text: here.length && !beside ? 'Tap a table that fits to put it in place of ' + (here.length === 1 ? here[0].name : 'the tables on this roof') + '. Undo restores it.' : 'Tap a table that fits to place it.' }),
    ] });
  };

  /* a table of Fit check put on this roof facing this way, where it makes the most (6.16.0); in the middle of its space when
     it fits only with its glass past the house */
  P.placeHere = async function (surf, k, az, r, instead) {
    // 6.16.0: in place of our tables on this roof (Fit check on the empty roof)
    const without = (pl) => { if (instead && instead.length) pl.tables = pl.tables.filter((t) => !instead.includes(t.id)); return pl; };
    const spot = r.out ? null : await A.job('Finding the best position', ({ plan, pause, cancelled }) => RP.layout.spot(without(plan), A.S, PL.world(plan, A.S), [k], { surfs: [surf.id], azs: () => [az], pause, cancelled }));
    if (!r.out && !spot && A.state.busy) return;
    let id = null;
    A.change((pp) => { without(pp); const t = spot ? Object.assign({}, spot.t, { id: PL.newId(pp, 't') }) : SO.makeTable(pp, surf.id, r.at, az, null, null, k); pp.tables.push(t); pp.solar.mode = 'hand'; id = t.id; }, { keepPanels: true });
    if (id) { A.state.tab = 'solar'; A.select({ kind: 'table', id }); toast(tableName(A.state.plan, k) + ' placed. Margin ' + U.mm(r.playU) + ' × ' + U.mm(r.playV) + ' mm.'); }
  };

  function legsSheet(g0) {
    const id = g0.id, now = () => A.table(id) || g0;
    const desc = (l) => U.mm(l.len) + (l.on ? ' on the ' + l.onLabel.toLowerCase() : l.civil ? ' in a civil block' : '');
    sheet({ title: 'Legs of ' + g0.name.toLowerCase(), sub: () => { const g = now(); return g.legs.length + ' legs in ' + g.legs.filter((l) => l.front).length + ' pairs, at most ' + U.mm(SO.MAX_SPAN) + ' apart.'; }, content: (api) => { const g = now(), front = g.legs.filter((l) => l.front), back = g.legs.filter((l) => !l.front); return [
      h('div', { class: 'g' },
        h('div', { class: 'kv' }, h('span', { class: 'k', text: 'Front legs' }), h('span', { class: 'vv', text: [...new Set(front.map(desc))].join(', ') })),
        h('div', { class: 'kv' }, h('span', { class: 'k', text: 'Rear legs' }), h('span', { class: 'vv', text: [...new Set(back.map(desc))].join(', ') }))),
      h('div', { class: 'acts pad', style: { marginTop: '12px' } },
        h('button', { class: 'bt tn bl', onclick: () => pad({ back: api, title: 'Low edge above the roof', value: g.t.front, min: 100, max: 6000, onDone: (v) => setTable(id, (x) => { x.front = v; x.kind = v < 900 ? 'low' : 'raised'; }) }) }, 'Low edge ' + A.lenText(g.t.front)),
        h('button', { class: 'bt tn bl', onclick: () => pad({ back: api, title: 'High edge above the roof', value: g.t.back, min: 100, max: 8000, onDone: (v) => setTable(id, (x) => { x.back = v; }) }) }, 'High edge ' + A.lenText(g.t.back)),
        h('button', { class: 'bt gy bl', onclick: () => { setTable(id, (x) => { x.raise = x.raise === false; }); api.refresh(); } }, g.t.raise === false ? 'Raise over rooms automatically: off' : 'Raise over rooms automatically: on')),
    ]; } });
  }
  function facingPad(g) {
    const W = A.state.res.W;
    const south = G.norm360(W.faces - 180);
    pad({ kind: 'num', unit: '°', title: 'Panel facing', sub: 'Compass bearing in degrees. 180 is south. The round handle on the view does the same.', value: Math.round(g.facing), min: 0, max: 359.9, presets: [
      { label: 'South', value: 's' }, { label: 'Rotate 90°', value: 't' },
      ...RP.layout.directions(A.state.plan, g.surf || W.house, W).map((az) => ({ label: 'Parallel to the walls ' + Math.round(G.norm360(W.faces - az)) + '°', value: 'a' + az })),
    ], onDone: (v) => setTable(g.id, (x) => {
      if (v === 's') x.az = south;
      else if (v === 't') x.az = G.norm360((x.az || 0) + 90);
      else if (typeof v === 'string' && v[0] === 'a') x.az = Math.round(+v.slice(1) * 10) / 10;
      else x.az = G.norm360(W.faces - v);
    }) });
  }
  function typeDist(g, d, block) {
    pad({ title: (block ? 'Civil block from wall ' : 'From wall ') + (d.i + 1), sub: block ? 'Inside face of the wall to the nearest edge of the civil blocks.' : 'Inside face of the wall to the panel edge.', value: d.d, min: 0, max: 100000, onDone: (v) => setTable(g.id, (x) => { const m = v - d.d; x.cx = Math.round(x.cx - d.e.n[0] * m); x.cy = Math.round(x.cy - d.e.n[1] * m); }) });
  }
  /* 6.16.0 (Bharat, 22 Dec: "even when the structure is spawned it spawns in the best place"): the copy of a table of the
     kit goes to the best free place, with the same panels and column height; where there is none it stands beside the
     first, as before */
  async function copy(g) {
    let id = null, spot = null;
    if (g.ours && g.size && g.surf) {
      const r = await A.job('Finding the best position', async ({ plan, pause, cancelled }) => (await RP.layout.spot(plan, A.S, PL.world(plan, A.S), [{ key: g.size, count: g.count }], { like: g.t, pause, cancelled })) || { none: true });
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
      p.tables.push(c);
      if (c.ours !== false) p.solar.mode = 'hand';
      id = c.id;
    }, { keepPanels: true });
    if (id) A.select({ kind: 'table', id });
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);

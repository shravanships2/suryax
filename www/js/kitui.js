/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved.
   Developed by Shravan Chaudhary for ST Green Energy, Agra. Proprietary software:
   not for copying or redistribution without his written permission. */
/* Settings for the equipment: the panel models (sizes from the datasheet) and the dimensions of
   the prefabricated kit (from the supplier's drawing). Both can be edited and added to here, so a
   new panel or a corrected drawing needs no new app. A plan keeps the kit it was made with; "Apply
   to this plan" brings the open plan up to the present values. */
(function (root) {
  const RP = root.RP, A = RP.app, PL = RP.plan, K = RP.kit, U = RP.units;
  const { h, ic, sheet, toast, pick, pad, confirm } = RP.ui;
  const Q = (RP.kitui = {});
  const row = (label, sub, value, fn) => h('button', { class: 'kv', onclick: fn }, h('span', { class: 'k' }, label, sub ? h('small', { text: sub }) : null), h('span', { class: 'vv', text: value }));
  const save = () => A.saveSettings();
  const again = (api, fn, arg) => { if (api) api.close(); setTimeout(() => fn(arg), 220); };

  /* 6.4.1 (Bharat, 8 Dec, 13:37: "let us decrease a little bit height also if we wanna ... by default no
     increase no decrease"): the pad of the column height adjustment, the same in App settings and in a
     plan's Structure sheet. Six chips on one line (300 shorter to 600 longer, None marked when it is the
     value), any number typed from 600 shorter to 3,000 longer, the +/- key for shorter columns. */
  Q.columnPad = function (o) {
    const now = K.adjust(o.value);
    return pad(Object.assign({
      title: 'Column height adjustment', min: K.ADJUST.min, max: K.ADJUST.max, signed: true, grid: true,
      hint: 'For shorter columns, tap +/− and then the number.',
      presets: [-300, -150, 0, 150, 300, 600].map((v) => ({ label: v ? U.mmSigned(v) : 'None', value: v, on: v === now })),
    }, o, { value: now }));
  };
  /* the adjustment as a row shows it: None, +300 mm, −150 mm */
  Q.adjustText = (v) => (K.adjust(v) ? U.mmSigned(K.adjust(v)) + ' mm' : 'None');

  /* 6.6: the 2 kW set (one bay of the 4 kW set, hot dip). Its purlin spans 2,320 with nothing lapped over a
     middle frame, which ASK is to confirm, so it is offered only when App settings say so. Offered, a new
     plan's kit has it: a 2 kW system stands on it, and any table can be changed to it. */
  const hdgSizes = () => { const set = A.S.kit.sets.hdg; return set ? set.sizes || (set.sizes = []) : []; };
  Q.twoOffered = () => hdgSizes().includes('2x2');
  Q.twoSheet = function (done) {
    const S = A.S;
    pick({ title: '2 kW set', sub: 'One bay of the 4 kW set: 2 frames ' + U.mm(2320) + ' apart, one purlin of ' + U.mm(2470) + ' on each purlin line, a single span with no lap. ASK is to confirm this purlin before it is installed.', options: [
      { label: 'Not offered', sub: 'A 2 kW system stands on the 3 kW set, with 4 panels on its 6 places', value: false, on: !Q.twoOffered() },
      { label: 'Offered', sub: 'New plans: a 2 kW system on its own 2 kW set. Any table can be changed to it', value: true, on: Q.twoOffered() },
    ], onPick: (v) => {
      if (!S.kit.sizes['2x2']) S.kit.sizes['2x2'] = PL.clone(K.KIT.sizes['2x2']);
      const list = hdgSizes().filter((k) => k !== '2x2');
      S.kit.sets.hdg.sizes = v ? ['2x2'].concat(list) : list;
      save();
      toast(v ? '2 kW set offered on new plans.' : '2 kW set not offered.');
      if (done) done();
    } });
  };

  /* ---------- panel models ---------- */
  Q.panels = function () {
    const S = A.S, list = S.panels || (S.panels = PL.clone(K.PANELS));
    let api = null;
    api = sheet({ title: 'Panel models', sub: 'Grouped by size. Tap a model to edit it. The ticked model is the default for new plans.', tall: true, content: () => {
      const out = [];
      for (const g of K.groups(list)) {
        out.push(h('div', { class: 'lbl', text: U.mm(g.L) + ' × ' + U.mm(g.W) + ' mm · ' + Object.keys(S.kit.sizes).filter((k) => !S.kit.sizes[k].ask || Q.twoOffered()).map((k) => K.slots(S.kit, k, g.W)).join(', ') + ' panels per set' }));
        out.push(h('div', { class: 'g' }, g.panels.map((x) => row(x.make + ' ' + x.name + (S.panel.id === x.id ? ' ✓' : ''), (x.watts || []).join(', ') + ' W' + (x.check ? ' · size not confirmed' : '') + ' · ' + Q.lookText(x), U.mm(x.T || 35) + ' mm thick', () => again(api, Q.panel, x.id)))));
      }
      out.push(h('div', { class: 'acts pad', style: { marginTop: '12px' } },
        h('button', { class: 'bt tn bl', onclick: () => { const x = { id: 'p' + Date.now().toString(36), make: 'New', name: 'model', watts: [600], L: 2382, W: 1134, T: 35 }; list.push(x); save(); again(api, Q.panel, x.id); } }, ic('plus', 18), 'Add a model'),
        h('button', { class: 'bt gy bl', onclick: () => confirm({ title: 'Reset the panel list?', text: 'Models you added or changed will be removed.', yes: 'Reset' }).then((yes) => { if (yes) { S.panels = PL.clone(K.PANELS); save(); again(api, Q.panels); } }) }, 'Reset to defaults')));
      return out;
    } });
  };
  Q.panel = function (id) {
    const S = A.S, x = (S.panels || []).find((p) => p.id === id);
    if (!x) return Q.panels();
    let api = null;
    const text = (label, key, parse) => h('div', { class: 'field', style: { margin: '10px 12px' } }, h('label', { text: label }), h('input', { class: 'inp', value: key === 'watts' ? (x.watts || []).join(', ') : x[key] || '', oninput: (e) => { x[key] = parse ? parse(e.target.value) : e.target.value; save(); } }));
    const len = (label, key, min, max) => row(label, null, U.mm(x[key] || 0) + ' mm', () => pad({ title: label, sub: 'From the datasheet.', value: x[key], min, max, onDone: (v) => { x[key] = Math.round(v); delete x.check; save(); again(api, Q.panel, id); } }));
    api = sheet({ title: x.make + ' ' + x.name, sub: 'Dimensions from the datasheet. They apply to every wattage listed here. Add a separate model if a wattage has a different size.', tall: true, onClose: () => { if (A.state.plan) A.rebuild(); A.redraw(); }, content: () => [
      h('div', { class: 'g' }, text('Make', 'make'), text('Model', 'name'), text('Wattages, separated by commas', 'watts', (v) => v.split(/[^0-9]+/).map(Number).filter((n) => n > 50 && n < 1500))),
      h('div', { class: 'lbl', text: 'Dimensions' }),
      h('div', { class: 'g' }, len('Length', 'L', 500, 3000), len('Width', 'W', 300, 2000), len('Frame thickness', 'T', 20, 60)),
      // 6.7: how it looks in the 3D view, the PDF and the video
      h('div', { class: 'lbl', text: 'Look, as in the 3D view' }),
      h('div', { class: 'g' }, Object.keys(LOOK).map((key) => { const L = K.lookOf(x); return row(LOOK[key].label, LOOK[key].sub, LOOK[key].opts[L[key]], () => pick({ title: LOOK[key].label, options: Object.keys(LOOK[key].opts).map((v) => ({ label: LOOK[key].opts[v], value: v, on: L[key] === v })), onPick: (v) => { const cur = K.lookOf(x); x.look = { frame: cur.frame, rear: cur.rear, cells: cur.cells }; x.look[key] = v; save(); again(api, Q.panel, id); } })); })),
      h('div', { class: 'acts pad', style: { marginTop: '12px' } },
        h('button', { class: 'bt f bl', onclick: () => { const w = (x.watts || [])[0] || S.panel.watt; S.panel = { id: x.id, watt: w, L: x.L, W: x.W, T: x.T || 35, gap: S.panel.gap || 20 }; save(); toast('Default panel: ' + x.make + ' ' + w + ' W'); again(api, Q.panels); } }, ic('check', 18), 'Set as default'),
        h('button', { class: 'bt tn bl', onclick: () => again(api, Q.panels) }, 'Back'),
        h('button', { class: 'bt gy bl', onclick: () => { S.panels = S.panels.filter((p) => p.id !== id); save(); again(api, Q.panels); } }, ic('trash', 18), 'Delete model')),
    ] });
  };

  /* 6.7: the look of a panel model in words, and its choices */
  const LOOK = {
    frame: { label: 'Frame', sub: 'Anodised aluminium', opts: { silver: 'Silver', black: 'Black' } },
    rear: { label: 'Between the cells', sub: 'Glass on both sides shows the roof through it', opts: { glass: 'Clear glass', white: 'White backsheet', black: 'Black backsheet' } },
    cells: { label: 'Cells', sub: 'HJT cells look a deeper blue-black', opts: { topcon: 'TOPCon', hjt: 'HJT' } },
  };
  Q.lookText = (x) => { const L = K.lookOf(x); return LOOK.frame.opts[L.frame].toLowerCase() + ' frame, ' + LOOK.rear.opts[L.rear].toLowerCase() + ', ' + LOOK.cells.opts[L.cells]; };

  /* ---------- 6.7: inverters ---------- */
  const EQ = () => RP.equip;
  Q.inverterText = () => { const S = A.S, d = Object.assign({}, EQ().DEFAULT, S.inverter || {}); return d.ongrid + ' · ' + d.hybrid; };
  Q.inverters = function (done) {
    const S = A.S;
    let api = null;
    api = sheet({ title: 'Inverters', sub: 'Sizes from the makers\' datasheets and sellers\' pages, read on 9 Dec 2026: width × height × depth as it hangs on a wall. Tap a make to use it by default.', tall: true, onClose: () => { if (done) done(); }, content: () => {
      const d = Object.assign({}, EQ().DEFAULT, S.inverter || {}), out = [];
      for (const type of Object.keys(EQ().TYPES)) {
        out.push(h('div', { class: 'lbl', text: EQ().TYPES[type] + ' · default ' + d[type] }));
        out.push(h('div', { class: 'g' }, EQ().INVERTERS.filter((x) => x.type === type).map((x) => row(x.make + ' ' + x.model + (String(d[type]).toLowerCase() === x.make.toLowerCase() ? ' ✓' : ''), x.kw + ' kW' + (x.kg ? ' · ' + x.kg + ' kg' : '') + (x.ip ? ' · ' + x.ip : '') + ' · ' + x.src, EQ().sizeText(x), () => { S.inverter = Object.assign({}, S.inverter || {}, { [type]: x.make }); save(); toast('Default ' + EQ().TYPES[type].toLowerCase() + ' inverter: ' + x.make); again(api, Q.inverters, done); }))));
      }
      out.push(h('p', { class: 'cap', text: 'A size not found is measured on site. The defaults follow the Quote Maker\'s order until you choose.' }));
      return out;
    } });
  };

  /* ---------- structure kit ---------- */
  Q.kit = function () {
    const S = A.S, kit = S.kit, f = kit.frame;
    let api = null;
    const re = () => again(api, Q.kit);
    const num = (label, sub, get, set, min, max) => row(label, sub, U.mm(get()) + ' mm', () => pad({ title: label, sub, value: get(), min, max, onDone: (v) => { set(Math.round(v)); save(); re(); } }));
    const P0 = { L: S.panel.L, W: S.panel.W, T: S.panel.T || 35 }, g0 = K.geom(kit, Object.keys(kit.sizes)[0], P0, S.structure.civil);
    api = sheet({ title: 'Structure kit', sub: 'Dimensions from the supplier\'s drawing. Edit a value if the drawing changes or a measured kit differs.', tall: true, content: () => [
      h('div', { class: 'nt mint', text: 'With the ' + S.panel.watt + ' W panel: tilt ' + g0.tiltDeg.toFixed(1) + '°, panels ' + U.mm(Math.round(g0.lowEdge)) + ' to ' + U.mm(Math.round(g0.topEdge)) + ' mm above the roof, overhang ' + U.mm(Math.round(g0.pastFront)) + ' mm past the front columns.' + (g0.bad ? ' ' + g0.bad + '.' : '') }),
      h('div', { class: 'lbl', text: 'Frame' }),
      h('div', { class: 'g' },
        num('Front column', null, () => f.colFront, (v) => { f.colFront = v; }, 300, 6000),
        num('Back column', null, () => f.colBack, (v) => { f.colBack = v; }, 300, 8000),
        num('Column spacing, front to back', 'Centre to centre, at the base', () => f.A, (v) => { f.A = v; }, 500, 8000),
        num('Rafter length', null, () => f.rafter, (v) => { f.rafter = v; }, 1000, 9000),
        num('Rafter overhang at the front column', 'Low end of the rafter to the column, along the rafter', () => f.D, (v) => { f.D = v; }, 0, 3000),
        num('Rafter top above the column top', null, () => f.seat, (v) => { f.seat = v; }, 0, 300),
        num('Rafter depth', null, () => f.rafterDeep, (v) => { f.rafterDeep = v; }, 20, 300),
        num('Purlin height', 'Hat section', () => f.hat.h, (v) => { f.hat.h = v; }, 20, 200)),
      h('div', { class: 'lbl', text: 'Purlin positions, from the low end of the rafter' }),
      h('div', { class: 'g' }, f.E.map((_, i) => num('Purlin ' + (i + 1), i === 0 ? 'To the purlin centre. Row 1 sits on purlins 1 and 2, row 2 on purlins 3 and 4.' : null, () => f.E[i], (v) => { f.E[i] = v; }, 0, 9000))),
      h('div', { class: 'lbl', text: 'Sets' }),
      h('div', { class: 'g' }, Object.keys(kit.sizes).map((k) => { const z = kit.sizes[k]; return row((z.label || k) + ' · ' + k, (z.J.length + 1) + ' frames, purlins ' + z.purlin.map((x) => U.mm(x)).join(' + ') + (z.derived ? ' · column spacing calculated, not confirmed' : '') + (z.ask ? ' · purlin to be confirmed by ASK, ' + (Q.twoOffered() ? 'offered' : 'not offered') : ''), z.J.map((x) => U.mm(x)).join(' + '), () => again(api, Q.size, k)); })),
      h('div', { class: 'lbl', text: 'Other' }),
      h('div', { class: 'g' },
        num('Panel gap, side by side', null, () => kit.panelGapX, (v) => { kit.panelGapX = v; }, 0, 200),
        num('Purlin lap at the middle rafter', null, () => kit.lap, (v) => { kit.lap = v; }, 0, 1000),
        num('Rear bracing: top bolt below the column top', 'Calculated. Affects the drawing only.', () => kit.rearTop, (v) => { kit.rearTop = v; }, 0, 2000),
        row('Chemical anchors per base plate', 'Used in the material list', String(kit.anchors), () => pad({ kind: 'int', unit: 'anchors', title: 'Chemical anchors per base plate', value: kit.anchors, min: 0, max: 8, onDone: (v) => { kit.anchors = v; save(); re(); } }))),
      h('div', { class: 'acts pad', style: { marginTop: '12px' } },
        A.state.plan ? h('button', { class: 'bt f bl', onclick: () => { api.close(); A.change((p) => { p.solar.kit = PL.clone(S.kit); }, { placeAgain: A.state.plan.solar.mode !== 'hand', keepPanels: A.state.plan.solar.mode === 'hand' }); toast('Kit values applied to this plan.'); } }, ic('check', 18), 'Apply to this plan') : null,
        h('button', { class: 'bt gy bl', onclick: () => confirm({ title: 'Reset the kit to the drawing values?', text: 'ASK Solar Structures, 5 December 2026. Your changes to the kit will be removed.', yes: 'Reset' }).then((yes) => { if (yes) { S.kit = PL.clone(K.KIT); save(); re(); } }) }, 'Reset to the drawing values')),
      h('p', { class: 'cap', text: 'Source: ' + (kit.source || 'custom values') + '. Existing plans keep their own kit values.' }),
    ] });
  };
  /* one set: its frames, its purlins, its rear bracing */
  Q.size = function (key) {
    const S = A.S, kit = S.kit, z = kit.sizes[key];
    if (!z) return Q.kit();
    let api = null;
    const re = () => again(api, Q.size, key);
    const num = (label, sub, get, set, min, max) => row(label, sub, U.mm(get()) + ' mm', () => pad({ title: label, sub, value: get(), min, max, onDone: (v) => { set(Math.round(v)); delete z.derived; save(); re(); } }));
    const line = K.lineOf(kit, key);
    api = sheet({ title: (z.label || key) + ' set', sub: 'Purlin line ' + U.mm(line) + ' mm. Panels across: ' + [1134, 1303].map((w) => K.across(kit, key, w) + ' at ' + U.mm(w) + ' wide').join(', ') + '.', tall: true, content: () => [
      h('div', { class: 'lbl', text: 'Column spacing along the table, centre to centre' }),
      h('div', { class: 'g' }, z.J.map((_, i) => num('Column ' + (i + 1) + ' to column ' + (i + 2), z.derived ? 'Calculated from the purlin and bracing lengths. Confirm against the drawing.' : null, () => z.J[i], (v) => { z.J[i] = v; }, 300, 9000))),
      h('div', { class: 'acts pad' }, h('button', { class: 'bt tn bl', onclick: () => pick({ title: 'Frames in this set', sub: 'One frame: a front column, a back column and a rafter.', options: [2, 3, 4].map((n) => ({ label: n + ' frames', value: n, on: z.J.length + 1 === n })), onPick: (n) => { const j = z.J[0], p = z.purlin[0]; z.J = new Array(n - 1).fill(j); z.purlin = new Array(Math.max(1, n - 1)).fill(p); save(); re(); } }) }, 'Frames: ' + (z.J.length + 1))),
      h('div', { class: 'lbl', text: 'Purlin pieces per line' }),
      h('div', { class: 'g' }, z.purlin.map((_, i) => num('Piece ' + (i + 1), null, () => z.purlin[i], (v) => { z.purlin[i] = v; }, 500, 9000))),
      h('div', { class: 'lbl', text: 'Rear bracing' }),
      h('div', { class: 'g' }, num('Length', 'One per bay, between the back columns', () => z.rear, (v) => { z.rear = v; }, 500, 9000)),
      h('div', { class: 'acts pad', style: { marginTop: '12px' } }, h('button', { class: 'bt tn bl', onclick: () => again(api, Q.kit) }, 'Back')),
    ] });
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);

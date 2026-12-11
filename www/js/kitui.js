/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved.
   Developed by Shravan Chaudhary for ST Green Energy, Agra. Proprietary software:
   not for copying or redistribution without his written permission. */
/* Settings for the equipment: the panel models (sizes from the datasheet) and the inverters. Both can be
   edited and added to here, so a new panel needs no new app. 6.13.0: the prefabricated kit is now the
   structure types of App settings, Structures (structui.js); a plan keeps a copy of its type. */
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

  /* 6.6: the 4-panel table (one bay of the 8-panel table, hot dip), offered only when App settings say so. 6.13.0:
     a table of the type, with its own switch (Structures, the type, Tables, 4-panel, Offered in plans) */
  Q.twoOffered = () => { const t = RP.types.defaultType(A.S); return RP.types.offered(t).some((k) => t.sets[k].kw === 2); };

  /* ---------- panel models ---------- */
  Q.panels = function () {
    const S = A.S, list = S.panels || (S.panels = PL.clone(K.PANELS));
    let api = null;
    api = sheet({ title: 'Panel models', sub: 'Grouped by size. Tap a model to edit it. The ticked model is the default for new plans.', tall: true, content: () => {
      const out = [];
      for (const g of K.groups(list)) {
        const kit = RP.types.kitFor(S);
        out.push(h('div', { class: 'lbl', text: U.mm(g.L) + ' × ' + U.mm(g.W) + ' mm · ' + K.setSizes(kit, kit.type.coat).map((k) => K.slots(kit, k, g.W)).join(', ') + ' panels a table' }));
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

  /* ---------- the structure: App settings, Structures (6.13.0) ---------- */
  Q.kit = () => RP.structui.list();

})(typeof globalThis !== 'undefined' ? globalThis : this);

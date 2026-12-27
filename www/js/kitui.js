/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved.
   Developed by Shravan Chaudhary for ST Green Energy, Agra. Proprietary software:
   not for copying or redistribution without his written permission. */
/* Settings for the equipment: the panel models (sizes from the datasheet) and the inverters. Both can be
   edited and added to here, so a new panel needs no new app. 6.13.0: the prefabricated kit is now the
   structure types of Company settings (structui.js); a plan keeps a copy of its type.
   7.0.0: parts of Company settings: a login that is not the Owner's reads them (RP.ui.sheet, company: true). The panel of new plans is chosen in one place, Defaults for new plans
   (to 6.21.0 also here); this list marks it. */
(function (root) {
  const RP = root.RP, A = RP.app, PL = RP.plan, K = RP.kit, U = RP.units;
  const { h, ic, sheet, pick, pad, confirm, row } = RP.ui;
  const Q = (RP.kitui = {});
  const save = () => A.saveSettings();

  /* 6.4.1 (Bharat, 8 Dec, 13:37: "let us decrease a little bit height also if we wanna ... by default no
     increase no decrease"): the pad of the column height adjustment, the same in Company settings and in a
     plan's Structure sheet. Six chips on one line (300 shorter to 600 longer, None marked when it is the
     value), any number typed from 600 shorter to 3,000 longer, the +/- key for shorter columns. */
  Q.columnPad = function (o) {
    const now = K.adjust(o.value);
    return pad(Object.assign({
      title: 'Column extension', min: K.ADJUST.min, max: K.ADJUST.max, signed: true, grid: true,
      hint: 'For shorter columns, tap +/− and then the value.',
      presets: [-300, -150, 0, 150, 300, 600].map((v) => ({ label: v ? U.mmSigned(v) : 'None', value: v, on: v === now })),
    }, o, { value: now }));
  };
  /* the adjustment as a row shows it: None, +300 mm, −150 mm */
  Q.adjustText = (v) => (K.adjust(v) ? U.mmSigned(K.adjust(v)) + ' mm' : 'None');

  /* 6.6: the 4-panel table (one bay of the 8-panel table, hot dip), offered only when Company settings say so. 6.13.0:
     a table of the type, with its own switch (Structure types, the type, Tables, 4-panel, Available in plans) */
  Q.twoOffered = () => { const t = RP.types.defaultType(A.S); return RP.types.offered(t).some((k) => t.sets[k].kw === 2); };

  /* ---------- panel models ---------- */
  // Frame, Between the cells, Cells: how the model looks in the 3D view, the PDF and the video (6.7)
  const LOOK = {
    frame: { label: 'Frame', opts: { silver: 'Silver', black: 'Black' } },
    rear: { label: 'Between the cells', opts: { glass: 'Clear glass', white: 'White backsheet', black: 'Black backsheet' } },
    cells: { label: 'Cells', opts: { topcon: 'TOPCon', hjt: 'HJT' } },
  };
  Q.lookText = (x) => { const L = K.lookOf(x); return LOOK.frame.opts[L.frame].toLowerCase() + ' frame, ' + LOOK.rear.opts[L.rear].toLowerCase() + ', ' + LOOK.cells.opts[L.cells]; };
  const list = () => A.S.panels || (A.S.panels = PL.clone(K.PANELS));
  Q.panels = function () {
    return sheet({ title: 'Panel models', sub: 'By size, from the datasheets', tall: true, company: true, cls: 'set', content: (api) => {
      const S = A.S, out = [];
      for (const g of K.groups(list())) {
        const kit = RP.types.kitFor(S);
        out.push(h('div', { class: 'lbl' }, h('span', { text: U.mm(g.L) + ' × ' + U.mm(g.W) + ' mm' }), h('span', { class: 'a', text: K.carried(kit, kit.type.coat, g.W).join(', ') + ' panels a table' })));
        out.push(h('div', { class: 'g' }, g.panels.map((x) => row(x.make + ' ' + x.name, (x.watts || []).join(', ') + ' W · ' + Q.lookText(x) + (x.check ? ' · size not confirmed' : ''), S.panel.id === x.id ? 'New plans' : null, () => Q.panel(x.id, api), { go: true, data: { panel: x.id }, vc: 'gy' }))));
      }
      out.push(h('div', { class: 'acts pad' },
        h('button', { class: 'bt tn bl', data: { act: 'newpanel' }, onclick: () => { const x = { id: 'p' + Date.now().toString(36), make: 'New', name: 'model', watts: [600], L: 2382, W: 1134, T: 35 }; list().push(x); save(); api.refresh(); Q.panel(x.id, api); } }, ic('plus', 18), 'Add a model'),
        h('button', { class: 'bt gy bl', data: { act: 'resetpanels' }, onclick: () => confirm({ title: 'Reset the panel list?', text: 'Added and edited models will be removed.', yes: 'Reset' }).then((yes) => { if (yes) { S.panels = PL.clone(K.PANELS); save(); api.refresh(); } }) }, 'Reset to defaults')));
      return out;
    } });
  };
  Q.panel = function (id, back) {
    const one = () => list().find((p) => p.id === id);
    if (!one()) return Q.panels();
    const text = (x, label, key, parse) => h('div', { class: 'field' }, h('label', { text: label }), h('input', { class: 'inp', data: { f: key }, value: key === 'watts' ? (x.watts || []).join(', ') : x[key] || '', oninput: (e) => { x[key] = parse ? parse(e.target.value) : e.target.value; save(); } }));
    return sheet({ title: one().make + ' ' + one().name, sub: 'Dimensions from the datasheet, for every wattage listed', tall: true, company: true, cls: 'set', onClose: () => { if (back) back.refresh(); if (A.state.plan) A.rebuild(); A.redraw(); }, content: (api) => {
      const x = one();
      if (!x) return [];
      const L = K.lookOf(x), len = (label, key, min, max) => row(label, null, U.mm(x[key] || 0) + ' mm', () => pad({ back: api, title: label, sub: 'From the datasheet.', value: x[key], min, max, onDone: (v) => { x[key] = Math.round(v); delete x.check; save(); } }), { key });
      return [
        h('div', { class: 'g' }, text(x, 'Make', 'make'), text(x, 'Model', 'name'), text(x, 'Wattages, separated by commas', 'watts', (v) => v.split(/[^0-9]+/).map(Number).filter((n) => n > 50 && n < 1500))),
        h('div', { class: 'lbl', text: 'Dimensions' }),
        h('div', { class: 'g' }, len('Length', 'L', 500, 3000), len('Width', 'W', 300, 2000), len('Frame thickness', 'T', 20, 60)),
        h('div', { class: 'lbl', text: 'Appearance' }),
        h('div', { class: 'g' }, Object.keys(LOOK).map((key) => row(LOOK[key].label, null, LOOK[key].opts[L[key]], () => pick({ back: api, title: LOOK[key].label, options: Object.keys(LOOK[key].opts).map((v) => ({ label: LOOK[key].opts[v], value: v, on: L[key] === v })), onPick: (v) => { const cur = K.lookOf(x); x.look = { frame: cur.frame, rear: cur.rear, cells: cur.cells }; x.look[key] = v; save(); } }), { key }))),
        // (the model of new plans is not deleted: Defaults for new plans names another one first)
        A.S.panel.id === id || list().length < 2 ? null : h('div', { class: 'acts pad' }, h('button', { class: 'bt rf bl', data: { act: 'delpanel' }, onclick: async () => { if (!(await confirm({ title: 'Delete ' + x.make + ' ' + x.name + '?', text: 'Existing plans keep their panel.', yes: 'Delete', danger: true }))) return; A.S.panels = list().filter((p) => p.id !== id); save(); api.close(); } }, ic('trash', 18), 'Delete model')),
      ];
    } });
  };

  /* ---------- 6.7: inverters ---------- */
  const EQ = () => RP.equip;
  const makes = (S) => Object.assign({}, EQ().DEFAULT, (S || A.S).inverter || {});
  Q.inverterText = (S) => { const d = makes(S); return d.ongrid + ' · ' + d.hybrid; };
  /* the makes with their sizes; one tap makes a make the default (the ticked one): a part of the Electrical layout with no make of its own takes it */
  Q.inverters = function (done) {
    return sheet({ title: 'Inverters', sub: 'Width × height × depth, wall mounted', tall: true, company: true, cls: 'set', onClose: () => { if (done) done(); }, content: (api) => {
      const S = A.S, d = makes(S), out = [];
      for (const type of Object.keys(EQ().TYPES)) {
        out.push(h('div', { class: 'lbl' }, h('span', { text: EQ().TYPES[type] }), h('span', { class: 'a', data: { def: type }, text: 'Default: ' + d[type] })));
        out.push(h('div', { class: 'g' }, EQ().INVERTERS.filter((x) => x.type === type).map((x) => {
          const on = String(d[type]).toLowerCase() === x.make.toLowerCase(), size = x.W ? EQ().sizeText(x) + (/to confirm|not stated/.test(x.src) ? ', to confirm' : '') : 'size to measure';
          return h('button', { class: 'kv inv', data: { inv: x.make, on: on ? '1' : '0' }, onclick: () => { S.inverter = Object.assign({}, S.inverter || {}, { [type]: x.make }); save(); api.refresh(); } },
            h('span', { class: 'k' }, x.make + ' ' + x.model, h('small', { text: [x.kw + ' kW', size, x.kg ? x.kg + ' kg' : null, x.ip].filter(Boolean).join(' · ') })), h('span', { class: 'ck' + (on ? ' on' : ''), html: on ? RP.ui.icon('check', 14, 3.2) : '' }));
        })));
      }
      out.push(h('p', { class: 'cap', text: 'Datasheets and seller listings of 9 December 2026' }));
      return out;
    } });
  };

  /* ---------- the structure: Company settings, Structure types (6.13.0) ---------- */
  Q.kit = () => RP.structui.list();

})(typeof globalThis !== 'undefined' ? globalThis : this);

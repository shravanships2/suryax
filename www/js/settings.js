/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved.
   Developed by Shravan Chaudhary for ST Green Energy, Agra. Proprietary software:
   not for copying or redistribution without his written permission. */
/* 7.0.0: the settings in three places (Bharat, 27 Dec 2026: "Company settings: only the CEO can change them. Plan settings: for this customer's plan only. Phone settings: for this phone
   only. Put common settings in front and the rest under More."). Every setting with the reason it is where it is: docs/next/settings.md.
     RP.settings.company(part)   Home, Menu. The Owner changes them, everyone else reads them (RP.ui.sheet, company: true); company.js keeps them the same on every phone
     RP.settings.plan()          the plan's menu: what this plan has of its own; where it is not the company's value of today the company's stands under it, one tap goes back to it
     RP.settings.phone()         Home, Menu
     RP.settings.open(name)      by the names of the links and the checks (sheet=settings, settings-company, settings-phone ..)
   To 6.21.0 all of it was App settings: six groups with thirteen parts in one list. */
(function (root) {
  const RP = root.RP, A = RP.app, PL = RP.plan, K = RP.kit, U = RP.units, R = RP.report, SC = RP.scene, CO = RP.company;
  const { h, icon, ic, sheet, pick, pad, toast, confirm, row, swRow, backRow, more } = RP.ui;
  const T = (RP.settings = {});
  const H = RP.share, may = () => CO.may();
  const group = (...rows) => h('div', { class: 'g' }, rows);
  const lbl = (text, right, cls) => h('div', { class: 'lbl' }, h('span', { text }), right ? h('span', { class: cls || 'a', text: right }) : null);
  const save = () => A.saveSettings();
  const about = () => A.about();
  const when = (t) => new Date(t).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });

  /* ---------- 1. Company settings ---------- */
  // key: icon, colour of its tile. In front what is changed or looked up most; the rest under More. The names and what each holds: RP.company.PARTS
  const FRONT = [['company', 'company', 'gn'], ['designpage', 'link', 'tl'], ['pdf', 'file', 'bl'], ['structures', 'structure', 'gn'], ['panels', 'panel', 'yl'], ['cities', 'pin', 'bl'], ['defaults', 'newplan', 'pu']];
  const REST = [['spacing', 'width', 'tl'], ['inverters', 'inverter', 'or'], ['place', 'gap', 'tl'], ['sun', 'sun', 'yl'], ['elec', 'bolt', 'pu']];
  const NAME = Object.assign(Object.fromEntries(CO.PARTS.map((p) => [p[0], p[1]])), { spacing: 'Column spacing' });
  const EMPTY = { front: 'Middle, front row', back: 'Middle, rear row', end: 'End with less sun' };
  const defaultPanel = (S) => { const x = K.panelById(S.panels, S.panel.id); return (x ? x.make + ' ' : '') + S.panel.watt + ' W'; };
  const defaultStructure = (S) => (S.structure.kind === 'prefab' ? RP.types.nameOf(RP.types.defaultType(S)) : RP.types.siteName(S.structure));
  const span = (l) => U.mm(l[0]) + (l.length > 1 ? ' to ' + U.mm(l[l.length - 1]) : '');
  const hours = (a, b) => R.hourText(a) + ' to ' + R.hourText(b);
  /* what a part has set, in one line, of any set of settings (two versions are compared by it) */
  function now(key, S) {
    const TY = RP.types;
    try {
      switch (key) {
        case 'company': return [(S.company && S.company.name) || 'ST Green Energy', (S.company && S.company.phone) || null].filter(Boolean).join(' · ');
        case 'designpage': { const n = RP.link.steps(S).length; return (S === A.S ? (S.designPage || 'Address not set') + ' · ' : '') + (n ? n + (n === 1 ? ' step' : ' steps') : 'no steps'); }
        case 'pdf': return RP.doc.pointsOf(S).length + ' notes · tolerance ' + (S.tolerance ? '±' + U.mm(S.tolerance) : 'not printed') + ' · ' + (RP.video.musicKey(S) === 'none' ? 'no music' : 'music');
        case 'structures': { const n = TY.list(S), on = n.filter((t) => TY.stockOf(t) !== 'none').length; return n.length + (n.length === 1 ? ' type' : ' types') + ' · ' + on + ' offered'; }
        case 'spacing': { const t = TY.defaultType(S), js = [...new Set([].concat(...TY.sortSets(t).map((k) => t.sets[k].J)))].sort((a, b) => a - b); return 'Frame span ' + U.mm(t.frame.A) + ' · bays ' + span(js); }
        case 'panels': return (S.panels || []).length + ' models';
        case 'cities': { const l = RP.cities.list(S), n = l.filter((c) => unitsOf(c, S) == null).length; return l.length + ' cities' + (n ? ' · ' + n + ' without units per kW' : ''); }
        case 'defaults': return defaultStructure(S) + ' · ' + S.panel.watt + ' W';
        case 'inverters': return RP.kitui.inverterText(S);
        case 'place': return 'Parapet ' + U.mm(S.wallGap) + ' · objects ' + U.mm(S.itemGap) + ' · above ' + U.mm(S.clearance);
        case 'sun': return 'Shade check ' + hours(S.checkFrom, S.checkTo);
        case 'elec': return 'Cable to order: ' + RP.elec.ruleText(RP.elec.ruleOf(S));
      }
    } catch (e) { /* a part that is not ready says nothing */ }
    return '';
  }
  T.now = now;

  /* the single settings of a part that differ between two sets of settings, each with both values as the screens say them: [name, the one, the other]. A list (types, panels, cities) by its
     entries that differ. What has no value in words (the text of a note, a drawing) says that it differs, on both sides */
  const DIFF = 'Details differ', NONE = 'Not set', on = (v) => (v !== false && v ? 'On' : 'Off'), mms = (v) => (v == null ? NONE : U.mm(v) + ' mm'), txt = (v) => v || NONE;
  const SAY = {
    'company.name': ['Company name', (S) => txt(RP.doc.company(S).name)], 'company.phone': ['Phone numbers', (S) => txt(RP.doc.company(S).phone)], 'company.web': ['Website', (S) => txt(RP.doc.company(S).web)],
    'company.logo': ['Logo', (S) => ((S.company || {}).logo ? 'Own logo' : 'ST Green logo')], 'company.askName': ['Design queries: contact', (S) => txt((S.company || {}).askName)],
    'company.askRole': ['Design queries: role', (S) => txt((S.company || {}).askRole)], 'company.askPhone': ['Design queries: phone', (S) => txt((S.company || {}).askPhone)],
    linkSteps: ['Next steps', (S) => { const n = RP.link.steps(S).length; return n + (n === 1 ? ' step' : ' steps'); }],
    'company.points': ['Additional notes', (S) => { const n = RP.doc.pointsOf(S).length; return n + (n === 1 ? ' point' : ' points'); }],
    approval: ['Notes and approval page', (S) => RP.doc.APPROVAL[S.approval] || RP.doc.APPROVAL.last], pdfYear: ['Annual shade analysis', (S) => on(S.pdfYear !== false)], pdfGen: ['Monthly generation', (S) => on(S.pdfGen !== false)],
    tolerance: ['Measurement tolerance', (S) => tolText(S.tolerance)], videoTrack: ['Music', (S) => { const k = RP.video.musicKey(S); return k === 'none' ? 'No music' : RP.video.MUSIC[k].name; }], videoPath: ['Sun path', (S) => on(S.videoPath !== false)],
    siteCut: ['Site-cut structures', (S) => RP.solar.STRUCTURES.filter((k) => RP.types.siteStock(S, k.key) !== 'none').map((k) => k.label).join(', ') || 'Not offered'], colExt: ['Column extension', (S) => RP.types.STOCK[RP.types.extStock(S)]],
    spacingOk: ['Column spacing', (S) => (S.spacingOk ? 'Confirmed' : 'Not confirmed')], unitsPerKwp: ['Units per kW a year', (S) => (S.unitsPerKwp == null ? NONE : U.num(S.unitsPerKwp))],
    structure: ['Structure', (S) => defaultStructure(S) + (S.structure.extra ? ' · extension ' + RP.kitui.adjustText(S.structure.extra) : '') + ' · block ' + ['l', 'w', 'h'].map((k) => U.mm(S.structure.civil[k])).join(' × ')], typeId: ['Structure', defaultStructure], panel: ['Panel', defaultPanel],
    floorH: ['Floor height', (S) => mms(S.floorH)], parapetH: ['Parapet height', (S) => mms(S.parapetH)], parapetT: ['Parapet thickness', (S) => mms(S.parapetT)], elecNew: ['Electrical layout on new plans', (S) => on(S.elecNew)],
    inverter: ['Inverters', (S) => RP.kitui.inverterText(S)], wallGap: ['Parapet clearance', (S) => mms(S.wallGap)], itemGap: ['Clearance around objects', (S) => mms(S.itemGap)], clearance: ['Clearance above objects', (S) => mms(S.clearance)],
    steelClear: ['Beside columns and bracing', (S) => mms(S.steelClear)], tankGap: ['Civil block to a tank or pipe', (S) => mms(S.tankGap)], emptyAt: ['Empty slots on a table', (S) => EMPTY[S.emptyAt] || EMPTY.front],
    checkFrom: ['Shade check hours', (S) => hours(S.checkFrom, S.checkTo)], checkTo: ['Shade check hours', (S) => hours(S.checkFrom, S.checkTo)], cableRule: ['Cable to order', (S) => { const r = RP.elec.ruleOf(S); return r.slack + '%, ' + U.num(r.ends * 1000) + ' mm at each end'; }],
  };
  const LISTS = {
    types: [(S) => RP.types.list(S), (t) => RP.types.nameOf(t), (t) => RP.types.STOCK[RP.types.stockOf(t)] + ' · frame span ' + (t.frame && t.frame.A > 0 ? U.mm(t.frame.A) : 'not set')],
    panels: [(S) => S.panels || [], (x) => x.make + ' ' + x.name, (x) => (x.watts || []).join(', ') + ' W · ' + U.mm(x.L) + ' × ' + U.mm(x.W)],
    cities: [(S) => S.cities || [], (c) => (RP.cities.get(c.id, A.S) || c).name || c.id, (c) => (c.units == null ? NONE : U.num(c.units) + ' units per kW'), (id) => { const c = RP.cities.LIST.find((q) => q.id === id); return c ? (c.units == null ? NONE : U.num(c.units) + ' units per kW') : null; }],
  };
  T.lines = function (a, b) {
    const out = [], add = (n, x, y) => { if (!out.some((o) => o[0] === n && o[1] === x && o[2] === y)) out.push([n, x === y ? DIFF : x, x === y ? DIFF : y]); };
    for (const [, , paths] of CO.PARTS) for (const p of paths) {
      const [k, k2] = p.split('.'), val = (S) => (k2 ? (S[k] || {})[k2] : S[k]);
      if (CO.same(val(a) == null ? null : val(a), val(b) == null ? null : val(b))) continue;
      const L = LISTS[p];
      if (!L) { const [name, say] = SAY[p] || [p, () => DIFF]; add(name, say(a), say(b)); continue; }
      const la = L[0](a), lb = L[0](b);
      for (const id of new Set([...la, ...lb].map((x) => x.id))) { const x = la.find((q) => q.id === id), y = lb.find((q) => q.id === id); if (CO.same(x || null, y || null)) continue; const gone = (L[3] && L[3](id)) || 'Not in the list'; add(L[1](x || y), x ? L[2](x) : gone, y ? L[2](y) : gone); }
    }
    return out;
  };

  /* where the company's copy stands, for the Owner in one line under the title; for the others who set it and when */
  function where() {
    const st = CO.status(), at = st.at ? when(st.at) : '';
    if (!RP.arka.configured) return 'This phone only';
    if (!may()) return null;
    return { none: 'Not saved for the company', saving: 'Saving', wait: 'Offline. Saved on this phone, sent when online', error: 'Not saved in Arka', clash: 'Changed on another phone', saved: 'Version ' + st.v + (at ? ' · ' + at : '') + ' · every phone' }[st.state] || '';
  }
  /* what is not set yet: the Owner alone can do something about it */
  T.pending = function () {
    const S = A.S, TY = RP.types, out = [];
    try {
      const t = TY.defaultType(S), d = (TY.DEFAULTS || []).find((x) => x.id === t.id);
      // the default structure type still carries its supplier's column spacing and nobody has confirmed it for the company
      const same = d && d.frame.A === t.frame.A && TY.sortSets(t).every((k) => !d.sets[k] || JSON.stringify([d.sets[k].J, d.sets[k].purlin, d.sets[k].rear]) === JSON.stringify([t.sets[k].J, t.sets[k].purlin, t.sets[k].rear]));
      if (S.structure.kind === 'prefab' && !S.spacingOk && same) out.push(['spacing', 'Supplier values, not confirmed']);
    } catch (e) { /* types not ready */ }
    if (!S.designPage) out.push(['designpage', 'Address not set. Required for the design link']);
    const none = RP.cities.list(S).filter((c) => unitsOf(c, S) == null);
    if (none.length) out.push(['cities', 'Units per kW not set: ' + none.map((c) => c.name).join(', ')]);
    return out;
  };
  const tile = (key) => FRONT.concat(REST).find((q) => q[0] === key);
  const partRow = ([key, ico, col], line, att) => h('button', { class: 'c', data: { part: key, go: 1 }, onclick: () => T.part(key) }, h('span', { class: 'it ' + col, html: icon(ico, 18) }),
    h('div', { class: 'm' }, h('div', { class: 't', text: NAME[key] }), h('div', { class: 's' + (att ? ' att' : ''), text: line })), h('span', { class: 'chv', html: icon('chev', 16) }));
  let api1 = null;
  T.company = function (key) {
    if (key) return T.part(key);
    const st = { more: false };
    api1 = sheet({ title: 'Company settings', sub: where, tall: true, company: true, cls: 'set', onClose: () => { api1 = null; CO.flush(); }, content: (api) => {
      const pend = may() ? T.pending() : [], state = CO.status();
      return [
        RP.arka.configured && may() && state.state === 'none' ? h('div', { class: 'acts pad', data: { list: 'first' } }, h('button', { class: 'bt f bl', data: { act: 'usethis' }, text: 'Use the settings of this phone', onclick: () => T.offer() })) : null,
        may() && state.state === 'clash' ? h('div', { class: 'acts pad' }, h('button', { class: 'bt f bl', data: { act: 'compare' }, text: 'Compare the two versions', onclick: () => T.clash() })) : null,
        pend.length ? [lbl('Pending setup', String(pend.length), 'a att'), h('div', { class: 'g ii', data: { list: 'pending' } }, pend.map(([k, line]) => { const x = partRow([k, tile(k)[1], 'yl'], line, true); x.dataset.pending = k; return x; })), lbl('All settings')] : null,
        h('div', { class: 'g ii', data: { list: 'parts' } }, FRONT.map((x) => partRow(x, now(x[0], A.S))), h('div', { class: 'morew', data: { go: 1 } }, more(st, () => api.refresh(), () => REST.map((x) => partRow(x, now(x[0], A.S)))))),
        h('p', { class: 'cap', text: about() }),
      ];
    } });
    return api1;
  };
  // the state changed (saved, no network, a newer version came): the open sheet says it
  CO.onChange = (news) => {
    if (api1 && api1.isOpen()) api1.refresh();
    if (news) {
      if (A.state.screen === 'home' && !RP.ui.sheetOpen()) A.drawHome(); else if (A.state.screen === 'edit') A.redraw();
    }
    T.ask();
  };
  /* what the Owner has to decide is asked on Home, once, when nothing else is open or on its way in: his phone's settings for the company, or two versions that differ. Company settings
     have both as long as nothing is decided */
  let askT = 0, askedFor = 0;
  T.ask = function () {
    clearTimeout(askT);
    const r = CO.clash(), due = (r && askedFor !== r.version) || CO.offerDue();
    if (!due || A.state.screen !== 'home') return;
    // (the greeting still on its way from the login to its place lies over a sheet)
    if (RP.ui.sheetOpen() || RP.motion.opening.moving() || root.document.querySelector('.hero.over')) { askT = setTimeout(T.ask, 700); return; }
    if (r) { askedFor = r.version; T.clash(); } else T.offer();
  };

  /* the first version, by the Owner's tap */
  T.offer = function () {
    CO.offered();
    return sheet({ title: 'Company settings', sub: 'None saved for the company', tall: true, cls: 'set', content: (api) => [
      h('div', { class: 'acts pad' },
        h('button', { class: 'bt f bl', data: { act: 'usethis' }, text: 'Use the settings of this phone', onclick: async (e) => { const w = RP.motion.btn(e.currentTarget, 'Saving', 'net'); const ok = await CO.first(); w.end(); if (ok) { api.close(); toast('Saved for the company'); } else toast('Not saved. Arka did not answer.', 4500); } }),
        h('button', { class: 'bt gy bl', data: { act: 'later' }, text: 'Not now', onclick: () => api.close() })),
      lbl('On this phone'),
      h('div', { class: 'g', data: { list: 'offer' } }, FRONT.concat(REST).map(([k]) => h('div', { class: 'kv', data: { row: k } }, h('span', { class: 'k' }, NAME[k], h('small', { text: now(k, A.S) })))))] });
  };
  /* another phone's version came in between: the parts that differ, both sides, before anything is written */
  T.clash = function () {
    const r = CO.clash(); if (!r) return null;
    const list = T.lines(A.S, CO.put(JSON.parse(JSON.stringify(A.S)), r.body, A.upgrade));
    return sheet({ title: 'Company settings differ', sub: 'Version ' + r.version + (r.changed_by ? ' by ' + r.changed_by : '') + (r.changed_at ? ', ' + when(r.changed_at) : '') + '.', tall: true, cls: 'set', content: (api) => [
      h('div', { class: 'acts pad' },
        h('button', { class: 'bt f bl', data: { act: 'mine' }, text: 'Save the settings of this phone', onclick: async () => { api.close(); await CO.settle(true); } }),
        h('button', { class: 'bt gy bl', data: { act: 'theirs' }, text: 'Use the company\'s', onclick: async () => { api.close(); await CO.settle(false); } })),
      lbl('Differences', String(list.length)),
      h('div', { class: 'g', data: { list: 'differs' } }, list.map(([name, a, b]) => h('div', { class: 'kv vs', data: { row: name } }, h('span', { class: 'k' }, name, h('small', {}, h('b', { text: 'This phone' }), h('span', { text: a })), h('small', {}, h('b', { text: 'Company' }), h('span', { text: b }))))))] });
  };

  /* ---------- the parts of Company settings ---------- */
  const D = () => RP.doc, V = () => RP.video;
  // a length of the company: its row and its pad
  const len = (api, k, label, sub, min, max) => row(label, sub, U.mm(A.S[k]) + ' mm', () => pad({ back: api, title: label, sub, value: A.S[k], min, max, onDone: (v) => { A.S[k] = v; save(); A.evaluate(); } }), { key: k });
  T.part = function (key) {
    if (key === 'equip') key = 'structures';
    if (key === 'build') key = 'defaults';
    if (key === 'phone') return T.phone();
    if (key === 'plan') return T.plan();
    if (key === 'company') return D().companySheet();
    if (key === 'panels') return RP.kitui.panels();
    if (key === 'structures') return RP.structui.list();
    if (key === 'spacing') return RP.structui.spacing();
    if (key === 'inverters') return RP.kitui.inverters();
    if (!PART[key]) return null;
    return sheet({ title: NAME[key], tall: true, company: true, cls: 'set', content: (api) => PART[key](api) });
  };
  H.settings = (part) => T.open(part); H.settingsPart = (key) => T.part(key);
  T.open = (name) => (!name || typeof name !== 'string' ? T.company() : T.part(name));

  const PART = {
    pdf: (api) => {
      const S = A.S, set = (fn) => { fn(); save(); api.refresh(); };
      return [
        lbl('Design PDF'),
        group(
          row('Additional notes', 'Page 2, numbered', D().pointsOf().length + ' points', () => D().pointsSheet(() => api.refresh()), { key: 'points', go: true, vc: 'dark' }),
          row('Notes and approval page', null, D().APPROVAL[D().approval()], () => approvalPick(api, D().approval(), (v) => { S.approval = v; save(); }), { key: 'approval' }),
          row('Measurement tolerance', 'Under the roof dimensions', tolText(S.tolerance), () => tolerancePick(api, S.tolerance || 0, (v) => { S.tolerance = v; save(); }), { key: 'tolerance' }),
          swRow('Annual shade analysis', 'A page after Sun and shade', S.pdfYear !== false, (v) => set(() => { S.pdfYear = v; }), { key: 'pdfYear' }),
          swRow('Monthly generation', 'Bars for the 12 months', S.pdfGen !== false, (v) => set(() => { S.pdfGen = v; }), { key: 'pdfGen' })),
        lbl('Video'),
        group(
          row('Music', null, V().musicKey() === 'none' ? 'No music' : V().MUSIC[V().musicKey()].name, () => V().musicSheet(() => api.refresh()), { key: 'music' }),
          swRow('Sun path', 'Arc of the sun over the roof', S.videoPath !== false, (v) => set(() => { S.videoPath = v; }), { key: 'videopath' })),
      ];
    },
    defaults: (back) => {
      const S = A.S, TY = RP.types, all = TY.list(S), def = TY.defaultType(S), civ = S.structure.civil, cut = (k) => S.structure.kind !== 'prefab' && Math.abs(k.front - S.structure.front) < 30 && Math.abs(k.back - S.structure.back) < 30;
      return [
        lbl('Structure and panel'),
        group(
          // 6.18.0: the types that are offered (In stock, To order), and the site-cut sizes that are
          row('Structure', null, defaultStructure(S), () => pick({ back, title: 'Structure of new plans', options: all.filter((t) => TY.ready(t, S) && (TY.stockOf(t) !== 'none' || (S.structure.kind === 'prefab' && def.id === t.id))).map((t) => ({ label: TY.nameOf(t), sub: 'Prefabricated kit · ' + TY.setText(t) + (TY.stockOf(t) === 'order' ? ' · to order' : ''), value: t.id, on: S.structure.kind === 'prefab' && def.id === t.id }))
            .concat(RP.solar.STRUCTURES.filter((k) => TY.siteStock(S, k.key) !== 'none' || cut(k)).map((k) => ({ label: k.label, sub: 'Cut on site · ' + TY.columnsText(k.front, k.back).toLowerCase(), value: 'cut:' + k.key, on: cut(k) }))),
          onPick: (v) => { if (String(v).startsWith('cut:')) { const k = RP.solar.STRUCTURES.find((x) => 'cut:' + x.key === v); S.structure.kind = k.kind; S.structure.front = k.front; S.structure.back = k.back; } else { const t = TY.byId(S, v); S.typeId = v; S.structure.kind = 'prefab'; S.structure.set = t.coat; } save(); } }), { key: 'default' }),
          row('Civil block', 'Length × width × height', U.mm(civ.l) + ' × ' + U.mm(civ.w) + ' × ' + U.mm(civ.h), () => pick({ back, title: 'Civil block of new plans', options: [['l', 'Length', 'Along the table'], ['w', 'Width', 'Front to rear, along the frame'], ['h', 'Height', 'On the roof']].map(([k, l, sub]) => ({ label: l + ' ' + U.mm(civ[k]) + ' mm', sub, value: k })),
            onPick: (k) => pad({ back, title: 'Civil block: ' + ({ l: 'length', w: 'width', h: 'height' })[k], value: civ[k], min: k === 'h' ? 0 : 200, max: 1200, presets: (k === 'h' ? [130, 140, 150, 300, 450] : [200, 240, 250, 300, 400]).map((v) => ({ label: U.mm(v), value: v })), onDone: (v) => { civ[k] = v; save(); } }) }), { key: 'civil' }),
          row('Column extension', 'Longer or shorter than the kit', RP.kitui.adjustText(S.structure.extra), () => RP.kitui.columnPad({ back, sub: 'Kit columns: ' + U.mm(def.frame.colFront) + ' and ' + U.mm(def.frame.colBack) + '.', value: S.structure.extra || 0, onDone: (v) => { S.structure.extra = v; save(); } }), { key: 'extra' }),
          row('Panel', null, defaultPanel(S), () => pick({ back, title: 'Panel of new plans', options: [].concat(...(S.panels || K.PANELS).map((x) => (x.watts || []).map((w) => ({ label: x.make + ' ' + x.name + ', ' + w + ' W', sub: U.mm(x.L) + ' × ' + U.mm(x.W) + ' mm', value: x.id + '|' + w, on: S.panel.id === x.id && S.panel.watt === w })))),
            onPick: (v) => { const [pid, w] = v.split('|'), x = (S.panels || K.PANELS).find((q) => q.id === pid); if (!x) return; S.panel = { id: x.id, watt: +w, L: x.L, W: x.W, T: x.T || 35, gap: S.panel.gap || 20 }; save(); } }), { key: 'panel' })),
        lbl('Building'),
        group(len(back, 'floorH', 'Floor height', null, 2000, 6000), len(back, 'parapetH', 'Parapet height', null, 100, 3000), len(back, 'parapetT', 'Parapet thickness', null, 50, 600)),
        lbl('Electrical layout'),
        group(swRow('On new plans', 'A tab and a page of the design PDF', !!S.elecNew, (v) => { S.elecNew = v; save(); back.refresh(); }, { key: 'elec' })),
      ];
    },
    // a plan keeps the clearances it was made with (plan.rules)
    place: (api) => {
      const S = A.S;
      return [
        group(len(api, 'wallGap', 'Parapet clearance', 'To a wall the panels do not pass over', 0, 3000), len(api, 'itemGap', 'Around objects', 'Low structure', 0, 3000), len(api, 'clearance', 'Above objects and walls', 'Steel to the object below it', 0, 2000),
          len(api, 'steelClear', 'Beside columns and bracing', null, 0, 1000), len(api, 'tankGap', 'Civil block to a tank or pipe', 'For casting the block', 0, 600),
          row('Empty slots on a table', 'A slot shaded in winter first', EMPTY[S.emptyAt] || EMPTY.front, () => emptyPick(api, S.emptyAt, (v) => { S.emptyAt = v; save(); }), { key: 'emptyAt' })),
        h('p', { class: 'cap', text: 'Applies to new plans.' }),
      ];
    },
    sun: (api) => [
      group(row('Shade check hours', '21 December', hours(A.S.checkFrom, A.S.checkTo), () => pick({ back: api, title: 'Shade check hours', options: [[9, 15], [9.5, 15], [10, 15], [9, 16], [8.5, 15.5]].map(([a, b]) => ({ label: hours(a, b), value: [a, b], on: A.S.checkFrom === a && A.S.checkTo === b })), onPick: (v) => { A.S.checkFrom = v[0]; A.S.checkTo = v[1]; save(); } }), { key: 'hours' }),
        row('Units per kW a year', null, 'Cities', () => T.part('cities'), { key: 'units', go: true, vc: 'dark' })),
      h('p', { class: 'cap', text: 'Applies to new plans.' }),
    ],
    // the cable to order (the Electrical layout reads it as it is today)
    elec: (api) => {
      const r = RP.elec.ruleOf(A.S), set = (fn) => { A.S.cableRule = Object.assign({}, r); fn(A.S.cableRule); save(); A.evaluate(); };
      return [group(
        row('Extra on the route', 'Bends and sag, each run', r.slack + '%', () => pad({ back: api, kind: 'int', unit: '%', title: 'Extra on the route', value: r.slack, min: 0, max: 50, presets: [5, 10, 15, 20].map((v) => ({ label: v + '%', value: v, on: r.slack === v })), onDone: (v) => set((x) => { x.slack = v; }) }), { key: 'slack' }),
        row('At each end', 'Termination, each run', U.num(r.ends * 1000) + ' mm', () => pad({ back: api, title: 'At each end', value: Math.round(r.ends * 1000), min: 0, max: 5000, presets: [500, 1000, 1500, 2000].map((v) => ({ label: U.num(v), value: v, on: Math.round(r.ends * 1000) === v })), onDone: (v) => set((x) => { x.ends = Math.round(v / 100) / 10; }) }), { key: 'ends' })),
      ];
    },
    /* 6.15.1, 6.20.0: the address of the customer's design page (branch web-static, on Cloudflare): kept in Arka by a way of its own (linkui.js, setHost), and the steps the page lists */
    designpage: (api) => {
      const S = A.S, test = !!(RP.testapp && RP.testapp.on);
      let val = S.designPage || '';
      const note = h('p', { class: 'hint red', data: { note: 'designpage' }, hidden: true, text: 'Not a web address. Format: design.stgreenenergy.in' });
      const keep = async () => { const host = H.designHost(val); if (host === null) { note.hidden = false; return; } await RP.linkui.setHost(host); api.refresh(); };
      return [
        may() && !test ? [group(h('div', { class: 'field' }, h('label', { text: 'Address of the design page' }),
          h('input', { class: 'inp', data: { field: 'designpage' }, value: val, placeholder: 'design.stgreenenergy.in', inputmode: 'url', autocapitalize: 'off', autocomplete: 'off', spellcheck: 'false', oninput: (e) => { val = e.target.value; note.hidden = true; }, onkeydown: (e) => { if (e.key === 'Enter') keep(); } }), note)),
        h('div', { class: 'acts pad' }, h('button', { class: 'bt f bl', data: { act: 'savepage' }, text: RP.arka.on() ? 'Save for the team' : 'Save', onclick: keep }))]
          // SuryaX Test never writes it: its links do not open
          : group(row('Address', test ? 'Set in SuryaX' : null, S.designPage || 'Not set', null, { key: 'teampage', vc: 'dark wrap' })),
        group(row('Next steps', 'On the page, after the equipment', RP.linkui.stepsText(), () => RP.linkui.stepsSheet(() => api.refresh()), { key: 'steps', go: true, vc: 'dark' }),
          S.designPage && may() ? row('Setup check', 'Opens the address in the browser', null, () => H.openLink('https://' + S.designPage + '/setup'), { chev: true, data: { act: 'openpage' } }) : null),
      ];
    },
    // the cities with their units per kW a year; the CEO changes them and adds more
    cities: (api) => [
      h('div', { class: 'g', data: { list: 'cityset' } }, RP.cities.list(A.S).map((c) => { const u = unitsOf(c, A.S); return row(c.name, c.state || null, u == null ? 'Not set' : U.num(u), () => cityEdit(Object.assign({}, c), () => api.refresh()), { data: { city: c.id }, go: true, vc: u == null ? 'gold' : 'dark' }); })),
      h('div', { class: 'acts pad' }, h('button', { class: 'bt tn bl', data: { act: 'newcity' }, onclick: () => cityEdit({ units: null, lat: null, lon: null }, () => api.refresh()) }, ic('plus', 18), 'Add city')),
      h('p', { class: 'cap', text: 'Units per kW a year, before tilt, orientation and shading.' }),
    ],
  };
  const tolText = (v) => (v ? '±' + U.mm(v) + ' mm' : 'Not printed');
  const tolerancePick = (back, v0, done) => pick({ back, title: 'Measurement tolerance', options: [20, 50, 200, 300, 400, 500, 0].map((v) => ({ label: tolText(v), sub: ({ 20: 'Laser', 50: 'Tape' })[v] || null, value: v, on: (v0 || 0) === v })), onPick: done });
  const approvalPick = (back, v0, done) => pick({ back, title: 'Notes and approval page', options: [['last', 'Of the design PDF'], ['separate', 'For printing and signature'], ['none', 'Notes on page 2 only']].map(([v, sub]) => ({ label: D().APPROVAL[v], sub, value: v, on: v0 === v })), onPick: done });
  const emptyPick = (back, v0, done) => pick({ back, title: 'Empty slots on a table', options: Object.keys(EMPTY).map((v) => ({ label: EMPTY[v], value: v, on: (v0 || 'front') === v })), onPick: done });

  /* the units per kW of a city: the company's own place has them in unitsPerKwp, as every plan before 7.0.0 */
  const isHome = (c, S) => { const m = RP.cities.home(S); return !!m && m.id === c.id && !c.own; };
  const unitsOf = (c, S) => (isHome(c, S) ? S.unitsPerKwp : c.units);
  function saveCity(id, patch) {
    const S = A.S, l = Array.isArray(S.cities) ? S.cities.slice() : [], i = l.findIndex((x) => x.id === id);
    if (patch === null) { if (i >= 0) l.splice(i, 1); } else if (i >= 0) l[i] = Object.assign({}, l[i], patch); else l.push(Object.assign({ id }, patch));
    S.cities = l; save();
  }
  function cityEdit(c, done) {
    const listed = RP.cities.LIST.some((x) => x.id === c.id), v = { name: c.name || '', state: c.state || '' }, fresh = !c.id;
    const set = (patch, api) => { Object.assign(c, patch); if (!fresh) { if (isHome(c, A.S) && 'units' in patch && Object.keys(patch).length === 1) { A.S.unitsPerKwp = patch.units; save(); } else saveCity(c.id, listed ? Object.assign({ name: c.name, state: c.state, lat: c.lat, lon: c.lon }, patch) : patch); } api.refresh(); };
    const text = (key, label, ph) => h('div', { class: 'field' }, h('label', { text: label }), h('input', { class: 'inp', type: 'text', value: v[key], placeholder: ph, data: { f: key }, oninput: (e) => { v[key] = e.target.value; } }));
    const deg = (label, key, sub, min, max, api) => row(label, sub, c[key] == null ? 'Not set' : c[key] + '\u00b0', () => pad({ back: api, kind: 'num', unit: '\u00b0', title: label, value: c[key], min, max, onDone: (x) => set({ [key]: Math.round(x * 1e4) / 1e4 }, api) }), { key });
    const s = sheet({ title: fresh ? 'Add city' : c.name, sub: fresh ? null : c.state || null, company: true, cls: 'set', onClose: done, content: (api) => {
      const near = c.lat != null && c.lon != null ? RP.cities.TABLES[RP.cities.tableOf(c.lat, c.lon)].name : null, u = fresh ? c.units : unitsOf(c, A.S);
      return [
        fresh ? group(text('name', 'City', 'Name'), text('state', 'State', 'State')) : null,
        h('div', { class: 'g' },
          row('Units per kW a year', 'State average, or the company\'s own', u == null ? 'Not set' : U.num(u), () => pad({ back: api, kind: 'int', unit: 'units', title: 'Units per kW a year', sub: 'Before tilt, orientation and shading.', value: u, min: 500, max: 2500, allowEmpty: !isHome(c, A.S), onDone: (x) => set({ units: x }, api) }), { key: 'units', vc: u == null ? 'gold' : '' }),
          deg('Latitude', 'lat', 'Degrees north', 6, 37.5, api), deg('Longitude', 'lon', 'Degrees east', 68, 97.5, api),
          near ? row('Monthly distribution', c.months ? null : 'Nearest published table', c.months ? 'Own values' : near, null, { key: 'table', vc: 'dark' }) : null),
        u == null && !fresh ? h('p', { class: 'cap', text: 'Units per kW not set: no generation in this city.' }) : null,
        fresh ? h('div', { class: 'acts pad' }, h('button', { class: 'bt f bl', data: { act: 'addcity' }, text: 'Add', onclick: () => {
          const name = v.name.trim();
          if (!name || c.lat == null || c.lon == null) { toast(!name ? 'Enter the name of the city.' : 'Enter the latitude and longitude.'); return; }
          if (RP.cities.match(name, A.S)) { toast(name + ' is in the list.'); return; }
          saveCity('c-' + name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') + '-' + Date.now().toString(36), { name, state: v.state.trim(), lat: c.lat, lon: c.lon, units: c.units || null }); s.close();
        } })) : c.own ? h('div', { class: 'acts pad' }, h('button', { class: 'bt ' + (listed ? 'gy' : 'rf') + ' bl', data: { act: 'dropcity' }, text: listed ? 'Restore the standard values' : 'Delete this city', onclick: () => { saveCity(c.id, null); s.close(); } })) : null,
      ];
    } });
    return s;
  }

  /* ---------- 2. Plan settings ---------- */
  /* the company's value of today beside the plan's: { key, name, sub, plan, company, text(v), edit(back, now, done), get, more } */
  const planRules = (p) => {
    const P = A.PS(), S = A.S, mm = (v) => U.mm(v) + ' mm', len2 = (title, min, max) => (back, v, done) => pad({ back, title, value: v, min, max, onDone: done });
    const fresh = RP.cities.settings(Object.assign({}, p, { rules: null }), Object.assign({}, S, { before: null }));
    // 7.0.0: what this plan keeps free under a raised structure (none is usual); of a structure cut to size the company's clearances hold
    const kit = p.solar.structure.kind === 'prefab', none = (v) => (v ? mm(v) : 'None');
    return (kit ? [
      { key: 'wallGap', name: 'Parapet clearance', plan: p.solar.wallGap || 0, company: 0, text: none, edit: (back) => RP.solarui.clearancePad(back), solar: true },
      { key: 'itemGap', name: 'Clearance around objects', plan: p.solar.itemGap || 0, company: 0, text: none, solar: true, edit: (back, v, done) => pad({ back, title: 'Clearance around objects', sub: 'Civil blocks and columns to the water tank, the headroom and other objects. 0: none.', value: v, min: 0, max: 3000, presets: [0, 300, 450, 600, 900].map((x) => ({ label: x ? U.mm(x) : 'None', value: x, on: v === x })), grid: true, onDone: done }) },
    ] : [
      { key: 'wallGap', name: 'Parapet clearance', plan: p.solar.wallGap != null ? p.solar.wallGap : P.wallGap, company: S.wallGap, text: mm, edit: (back) => RP.solarui.clearancePad(back) },
      { key: 'itemGap', name: 'Clearance around objects', plan: P.itemGap, company: S.itemGap, text: mm, edit: len2('Clearance around objects', 0, 3000) },
    ]).concat([
      { key: 'emptyAt', name: 'Empty slots on a table', plan: P.emptyAt || 'front', company: S.emptyAt || 'front', text: (v) => EMPTY[v] || EMPTY.front, edit: (back, v, done) => emptyPick(back, v, done) },
      { key: 'tolerance', name: 'Measurement tolerance', sub: 'On the design PDF', plan: RP.link.toleranceOf(p, S), company: S.tolerance || 0, text: tolText, edit: tolerancePick, own: true },
      { key: 'approval', name: 'Notes and approval page', plan: D().approval(p), company: D().approval(), text: (v) => D().APPROVAL[v], edit: approvalPick, own: true },
      { key: 'clearance', name: 'Clearance above objects', plan: P.clearance, company: S.clearance, text: mm, edit: len2('Clearance above objects and walls', 0, 2000), more: true },
      { key: 'steelClear', name: 'Beside columns and bracing', plan: P.steelClear, company: S.steelClear, text: mm, edit: len2('Beside columns and bracing', 0, 1000), more: true },
      { key: 'tankGap', name: 'Civil block to a tank or pipe', plan: P.tankGap, company: S.tankGap, text: mm, edit: len2('Civil block to a tank or pipe', 0, 600), more: true },
      // what a person on site reads and does not change: a roof in shade must not look free of it
      { key: 'hours', name: 'Shade check hours', sub: 'Set by the company', plan: [P.checkFrom, P.checkTo], company: [S.checkFrom, S.checkTo], text: (v) => hours(v[0], v[1]), more: true },
      { key: 'units', name: 'Units per kW a year', sub: 'Set by the company', plan: P.unitsPerKwp, company: fresh.unitsPerKwp, text: (v) => (v == null ? 'Not set' : U.num(v)), more: true },
    ]);
  };
  // a value of the plan's own (v undefined: the company's of today again); the tables that are not locked are laid out again where it decides about them
  function setRule(x, v) {
    A.change((p) => {
      if (x.solar) { p.solar[x.key] = v || null; return; }
      if (x.own) { const o = Object.assign({}, p.own); if (v === undefined) delete o[x.key]; else o[x.key] = v; if (Object.keys(o).length) p.own = o; else delete p.own; return; }
      PL.pin(p, A.S);
      const to = v === undefined ? x.company : v;
      if (x.key === 'hours') { p.rules.checkFrom = to[0]; p.rules.checkTo = to[1]; } else if (x.key === 'units') { if (to == null) { delete p.rules.unitsPerKwp; delete p.rules.city; } else { p.rules.unitsPerKwp = to; p.rules.city = p.site.cityId || ''; } }
      else { p.rules[x.key] = to; if (x.key === 'wallGap') p.solar.wallGap = null; }
    }, x.own ? { keepPanels: true } : { placeAgain: true });
  }
  T.plan = function () {
    if (!A.state.plan) return null;
    const st = { more: false };
    return sheet({ title: 'Plan settings', sub: 'This plan only', tall: true, cls: 'set', content: (api) => {
      const p = A.state.plan, list = planRules(p), same = (x) => JSON.stringify(x.plan) === JSON.stringify(x.company) || (x.plan == null && x.company == null);
      const one = (x) => [x.edit ? row(x.name, x.sub, x.text(x.plan), () => x.edit(api, x.plan, (v) => setRule(x, JSON.stringify(v) === JSON.stringify(x.company) ? undefined : v)), { key: x.key }) : row(x.name, x.sub, x.text(x.plan), null, { key: x.key, vc: 'dark' }),
        same(x) ? null : backRow('Company: ' + x.text(x.company), () => { setRule(x, undefined); api.refresh(); }, x.key)];
      const off = list.filter((x) => !same(x) && x.more);
      if (off.length) st.more = true;
      const elec = RP.elecui.on();
      return [
        group(list.filter((x) => !x.more).map(one), swRow('Electrical layout', 'A tab and a page of the design PDF', elec, () => { api.close(); RP.elecui.toggle(); }, { key: 'elec' }),
          more(st, () => api.refresh(), () => list.filter((x) => x.more).map(one))),
      ];
    } });
  };

  /* ---------- 3. Phone settings ---------- */
  /* the person on this phone: with the Arka login the name comes from Arka and Log out is here; without it, the name as typed */
  function who() {
    const S = A.S, X = RP.arka, me = X.me();
    if (X.configured) return h('div', { class: 'g' }, h('div', { class: 'c', data: { part: 'account' } }, h('span', { class: 'it soft', html: icon('user', 18) }),
      h('div', { class: 'm' }, h('div', { class: 't', text: me ? me.name || me.phone : 'Not logged in' }), me && me.name ? h('div', { class: 's', text: me.phone }) : null),
      me ? h('button', { class: 'bt sm gy', text: 'Log out', onclick: () => T.logout() }) : null));
    return group(h('div', { class: 'field' }, h('label', { text: 'User name' }), h('input', { class: 'inp', value: S.executive || '', placeholder: 'Name', oninput: (e) => { S.executive = e.target.value; save(); } })));
  }
  T.logout = async (then) => { if (await confirm({ title: 'Log out?', text: 'Plans remain on this phone. Unsynced changes sync at the next login.', yes: 'Log out' })) { if (then) then(); RP.arka.logout(); } };
  const QUALITY = { auto: 'Normal', sharp: 'Sharp', fast: 'Fast' };
  T.phone = function () {
    const st = { more: false };
    return sheet({ title: 'Phone settings', sub: 'This phone only', tall: true, cls: 'set', content: (api) => {
      const S = A.S, again = () => { save(); api.refresh(); }, city = T.city();
      return [
        who(),
        group(
          row('City for new plans', 'Without a lead', city ? city.name : 'Select', () => RP.adding.citySheet({ id: city && city.id, onPick: (c) => { S.city = c.id === (RP.cities.home(S) || {}).id ? '' : c.id; again(); if (A.state.screen === 'home') A.drawHome(); } }), { key: 'city' }),
          swRow('Feet beside mm', 'On the cards', S.feet !== 'pad', (v) => { S.feet = v ? 'cards' : 'pad'; again(); A.redraw(); }, { key: 'feet' }),
          H.onPhone() ? swRow('Keep the screen on', 'While a plan is open, up to 10 minutes without a touch', S.awake !== false, (v) => { S.awake = v; again(); A.awake.tick(); }, { key: 'awake' }) : null,
          swRow('High contrast', 'For work in sunlight', !!S.contrast, (v) => { S.contrast = v; again(); T.contrast(); }, { key: 'contrast' }),
          more(st, () => api.refresh(), () => [
            swRow('House position locked', 'A drag on the house moves the view', S.lockHouse !== false, (v) => { S.lockHouse = v; again(); A.redraw(); }, { key: 'house' }),
            row('Eye height', 'Camera measurements', U.mm(S.eyeH || 1520) + ' mm', () => pad({ back: api, title: 'Eye height', sub: 'Floor to the phone at eye level.', value: S.eyeH, min: 1000, max: 2200, onDone: (v) => { S.eyeH = v; save(); } }), { key: 'eyeH' }),
            row('3D quality', 'Fast: for older phones', QUALITY[S.quality] || QUALITY.auto, () => pick({ back: api, title: '3D quality', options: Object.keys(QUALITY).map((v) => ({ label: QUALITY[v], value: v, on: S.quality === v })), onPick: (v) => { S.quality = v; save(); SC.quality(v); if (A.state.res) A.rebuild(); if (RP.thumbs) { RP.thumbs.reset(); if (A.state.res) RP.thumbs.warm(); } if (RP.trainui) RP.trainui.picsReset(); } }), { key: 'quality' }),
            // 6.15.1: for a new executive's first plans; off, the working screen says nothing of done and missing
            swRow('Guide mode', 'The next step under the top bar', !!S.guideMode, (v) => { S.guideMode = v; again(); A.redraw(); }, { key: 'guide' }),
            RP.backup.can() ? row('Backup folder', 'Plans, design PDFs and videos', RP.backup.rowText(), () => { api.close(); RP.backup.sheet(); }, { data: { part: 'backup' } }) : null,
            // build 161: the rendered files on this phone, and one button to delete them all
            H.onPhone() ? row('Videos and design PDFs', 'Rendered files on this phone', null, () => { api.close(); H.rendered(); }, { chev: true, data: { part: 'rendered' } }) : null,
            row('Device check', '3D view, camera, compass', null, () => { location.href = 'selftest.html'; }, { chev: true, data: { part: 'selftest' } }),
            row('Open-source licences', null, null, () => H.licences(), { chev: true, data: { act: 'licences' } }),
          ])),
        h('p', { class: 'cap', text: about() }),
      ];
    } });
  };
  /* the city a plan without a lead begins with, and the sun of the greeting on Home: this phone's, else the company's own place */
  T.city = () => (A.S.city && RP.cities.get(A.S.city, A.S)) || RP.cities.home(A.S);
  T.contrast = () => root.document.documentElement.classList.toggle('hc', !!A.S.contrast);
})(typeof globalThis !== 'undefined' ? globalThis : this);

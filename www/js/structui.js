/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved.
   Developed by Shravan Chaudhary for ST Green Energy, Agra. Proprietary software:
   not for copying or redistribution without his written permission. */
/* 6.13.0: App settings, Structures (Bharat, 10 Dec 2026, 21:03: "in the app settings we gotta have robust form
   and it should be all the things we need to work with the structure for the most accurate results"; 21:36:
   "build this one now and use proper terms in these").
   Structures lists the structure types by supplier; a type opens on its page (Basics, How it is built, Parts,
   Frame, Sets, Fixing and holes, Checks, Parts list); each part has its form with its section drawn to scale,
   every size by its letter, the code as the invoice writes it (typed, the sizes fill in), its coating, its
   weight a metre and a picture of it in 3D. A new type goes through the same forms in seven steps. A type is
   Ready when every check passes; only Ready types are offered in plans. */
(function (root) {
  const RP = root.RP, A = RP.app, TY = RP.types, PF = RP.prof, K = RP.kit, U = RP.units, SA = RP.sart;
  const { h, icon, ic, sheet, pick, pad, toast, confirm } = RP.ui;
  const Q = (RP.structui = {});
  const n0 = (v) => Math.round(v).toLocaleString('en-IN');
  const mm = (v) => n0(v) + ' mm';
  const f1 = PF.f1;
  const save = () => A.saveSettings();
  const typeOf = (id) => TY.byId(A.S, id);
  const nameOf = TY.nameOf;
  const STEPS = ['Start', 'How it is built', 'Parts', 'Frame', 'Sets', 'Fixing and holes', 'Checks'];

  /* ---------- small parts of the forms ---------- */
  const lbl = (t, a) => h('div', { class: 'lbl' }, h('span', { text: t }), a ? h('span', { class: 'a', text: a }) : null);
  const cap = (t) => h('p', { class: 'cap', text: t });
  const hint = (t) => h('p', { class: 'hint', text: t });
  const kv = (name, sub, value, fn, o) => h(fn ? 'button' : 'div', { class: 'kv' + (o && o.cls ? ' ' + o.cls : ''), data: o && o.data, onclick: fn || null },
    h('span', { class: 'k' }, name, sub ? h('small', { text: sub }) : null), h('span', { class: 'vv' + (o && o.vc ? ' ' + o.vc : ''), text: value == null ? '' : String(value) }));
  const lrow = (L, name, sub, value, on, miss, fn) => h('button', { class: 'kv' + (on ? ' sx-on' : '') + (miss ? ' sx-miss' : ''), data: { letter: L }, onclick: fn },
    h('span', { class: 'sx-badge', text: L }), h('span', { class: 'k' }, name, sub ? h('small', { text: sub }) : null), h('span', { class: 'vv' + (miss ? ' gold' : ''), text: value }));
  const swRow = (name, sub, on, fn, data) => h('button', { class: 'kv', data, onclick: fn }, h('span', { class: 'k' }, name, sub ? h('small', { text: sub }) : null), h('span', { class: 'sx-sw' + (on ? ' on' : '') }));
  const tile = (pic, title, sub, on, fn, data) => h('button', { class: 'sx-tile' + (on ? ' on' : ''), data, onclick: fn },
    typeof pic === 'string' && pic.startsWith('data:') ? h('img', { class: 'pic', src: pic }) : h('div', { class: 'pic', html: pic || '' }), h('b', { text: title }), sub ? h('small', { text: sub }) : null, on ? h('span', { class: 'ck', html: icon('check', 13, 3.2) }) : null);
  const art = (svg, pic) => h('div', { class: 'sx-art', html: svg + (pic ? '<img class="pic" src="' + pic + '">' : '') });
  const prog = (step) => h('div', { class: 'sx-prog', html: STEPS.map((_, i) => '<i class="' + (i < step - 1 ? 'dn' : i === step - 1 ? 'cur' : '') + '"></i>').join('') });
  const stepSub = (t, o, part) => (o && o.step ? 'Step ' + o.step + ' of 7 · ' + STEPS[o.step - 1] : nameOf(t) + (part ? ' · ' + part : ''));
  /* a line of text typed on a sheet of its own */
  function textSheet(o) {
    let val = o.value || '';
    return sheet({ title: o.title, sub: o.sub, onClose: o.back ? () => setTimeout(() => o.back.refresh(), 0) : null, content: (api) => {
      const inp = h('input', { class: 'inp', value: val, placeholder: o.placeholder || '', oninput: (e) => { val = e.target.value; } });
      setTimeout(() => { try { inp.focus(); } catch (e) { /* no keyboard */ } }, 260);
      return [h('div', { class: 'field', style: { marginTop: '4px' } }, inp),
        o.alt ? h('div', { class: 'pad' }, h('button', { class: 'bt tn bl', text: o.alt.label, onclick: () => { api.close(); o.alt.run(); } })) : null,
        h('div', { class: 'acts pad', style: { marginTop: '10px' } }, h('button', { class: 'bt f bl', text: o.yes || 'Done', onclick: () => { api.close(); o.onDone(val.trim()); } }))];
    } });
  }
  /* the next step of a new type, or Done on a page opened alone */
  function nextBtn(t, o, api) {
    if (!o || !o.step) return null;
    const step = o.step, last = step >= 7;
    return h('div', { class: 'acts pad', style: { marginTop: '14px' } }, h('button', { class: 'bt f bl', data: { next: step + 1 }, text: last ? 'Done' : 'Next: ' + STEPS[step].toLowerCase(), onclick: () => {
      api.close();
      if (last) { Q.type(t.id, o.list); toast(TY.ready(t, A.S) ? nameOf(t) + ' is Ready and offered in plans.' : nameOf(t) + ' is saved as a Draft: fix its checks to offer it in plans.'); return; }
      const next = [null, null, Q.how, Q.parts, Q.frame, Q.sets, Q.fixing, Q.checks][step + 1];
      setTimeout(() => next(t.id, { step: step + 1, list: o.list }), 200);
    } }));
  }
  /* a part changed by a form: no longer to be checked */
  const touched = (p) => { if (p) delete p.unconfirmed; };

  /* ---------- Structures: the list ---------- */
  Q.list = function () {
    return sheet({ title: 'Structures', sub: 'The structures we fit, part by part. A plan keeps a copy of the type it was made with.', tall: true, content: (api) => {
      const S = A.S, all = TY.list(S), def = TY.defaultType(S), out = [];
      out.push(h('div', { class: 'chips' }, h('button', { class: 'chip on', text: 'Prefabricated kits' }),
        h('button', { class: 'chip gy', text: 'Site-cut', onclick: () => toast('Site-cut structures (raised, low) are cut on site to the roof: set them in a plan, Solar, Structure.') })));
      const bySup = new Map();
      for (const t of all) { const k = t.supplier || 'Supplier not named'; if (!bySup.has(k)) bySup.set(k, []); bySup.get(k).push(t); }
      for (const [sup, list] of bySup) {
        out.push(lbl(sup, list.length + (list.length > 1 ? ' types' : ' type')));
        out.push(h('div', { class: 'g' }, list.map((t) => typeCard(t, def, api))));
      }
      const want = typeOf(S.typeId);
      if (want && !TY.ready(want, S)) out.push(h('div', { class: 'nt gold' }, h('span', { html: '<b>' + nameOf(want) + '</b> has checks to fix. New plans take ' + nameOf(def) + ' until it is Ready.' })));
      out.push(h('div', { class: 'acts pad', style: { marginTop: '12px' } },
        h('button', { class: 'bt f bl', data: { act: 'new' }, onclick: () => Q.start(api) }, ic('plus', 18), 'New structure type'),
        h('button', { class: 'bt tn bl', data: { act: 'file' }, onclick: () => Q.fromFile(api) }, ic('download', 18), 'Add a type from a file')));
      out.push(lbl('For new plans'));
      const civ = S.structure.civil;
      out.push(h('div', { class: 'g' },
        kv('Structure', 'The type a new plan starts with', S.structure.kind === 'prefab' ? nameOf(def) : 'Site-cut, raised', () => pick({ back: api, title: 'Structure of new plans', sub: 'Only Ready types are offered.', options: all.filter((t) => TY.ready(t, S)).map((t) => ({ label: nameOf(t), sub: 'Prefabricated · ' + TY.setText(t), value: t.id, on: S.structure.kind === 'prefab' && def.id === t.id })).concat([{ label: 'Site-cut, raised', sub: 'Cut on site to the roof · front 1,829, back 2,438', value: 'raised', on: S.structure.kind !== 'prefab' }]),
          onPick: (v) => { if (v === 'raised') { S.structure.kind = 'raised'; S.structure.front = 1829; S.structure.back = 2438; } else { const t = typeOf(v); S.typeId = v; S.structure.kind = 'prefab'; S.structure.set = t.coat; } save(); } }), { data: { row: 'default' } }),
        kv('Civil block', 'Cast round the foot of each column, or under its plate on a pedestal', U.mm(civ.l) + ' × ' + U.mm(civ.w) + ' × ' + U.mm(civ.h), () => pick({ back: api, title: 'Civil block of new plans', options: [['l', 'Length', 'Along the table'], ['w', 'Width', 'Front to back, along the frame'], ['h', 'Height', 'On the roof']].map(([k, l, sub]) => ({ label: l + ' ' + U.mm(civ[k]) + ' mm', sub, value: k })), onPick: (k) => pad({ back: api, title: 'Civil block: ' + ({ l: 'length', w: 'width', h: 'height' })[k], sub: ({ l: 'Along the table', w: 'Front to back, along the frame', h: 'Height on the roof' })[k], value: civ[k], min: k === 'h' ? 0 : 200, max: 1200, presets: (k === 'h' ? [130, 150, 300, 450] : [200, 240, 300, 400]).map((v) => ({ label: U.mm(v), value: v })), onDone: (v) => { civ[k] = v; save(); } }) })),
        kv('Column height adjustment', 'Both columns longer or shorter than the type\'s. A plan keeps its own: Solar, Structure', RP.kitui.adjustText(S.structure.extra), () => RP.kitui.columnPad({ back: api, sub: 'For new plans. None: the columns of the type, ' + U.mm(def.frame.colFront) + ' and ' + U.mm(def.frame.colBack) + '.', value: S.structure.extra || 0, onDone: (v) => { S.structure.extra = v; save(); } }))));
      out.push(cap('Site-cut structures (raised, low) are cut on site to the roof and are set in a plan: Solar, Structure.'));
      return out;
    } });
  };
  function typeCard(t, def, api) {
    const S = A.S, ok = TY.ready(t, S), col = t.parts.column, raf = t.parts.rafter;
    const pic = SA.picture(col.kind, col.d, col.coat, { w: 192, h: 132 });
    return h('button', { class: 'sx-type', data: { type: t.id }, onclick: () => Q.type(t.id, api) },
      pic ? h('img', { src: pic }) : h('div', { class: 'ph' }),
      h('div', { class: 'm' }, h('b', { text: nameOf(t) }), h('small', { text: 'Column ' + PF.code(col.kind, col.d) + ' · rafter ' + PF.code(raf.kind, raf.d) }), h('small', { text: TY.setText(t) }),
        h('div', {}, h('span', { class: 'sx-pill ' + (ok ? 'ok' : 'gold'), text: ok ? 'Ready' : 'Draft' }), S.structure.kind === 'prefab' && def.id === t.id ? h('span', { class: 'sx-pill gy', text: 'Default' }) : null)),
      h('span', { class: 'chv', html: icon('chev', 18) }));
  }

  /* ---------- a type's page ---------- */
  const firstKey = (t) => { const on = TY.offered(t); return on.includes('2x4') ? '2x4' : on[0] || TY.sortSets(t)[0]; };
  const panelOf = (t) => { const S = A.S; return { L: S.panel.L, W: S.panel.W, T: S.panel.T || 35 }; };
  Q.type = function (id, back) {
    return sheet({ title: nameOf(typeOf(id) || TY.ASK_HDG), sub: () => { const t = typeOf(id); return t ? (t.supplier || 'Supplier not named') + ' · prefabricated kit' : ''; }, tall: true, onClose: back && back.refresh ? () => back.refresh() : null, content: (api) => {
      const t = typeOf(id);
      if (!t) return [cap('This type is no longer in App settings.')];
      const h2 = api.el.querySelector('.sheet-head h2');
      if (h2) h2.textContent = nameOf(t);
      const S = A.S, cks = TY.checks(t, S), bad = cks.filter((c) => c.state === 'bad'), ok = !bad.length, def = TY.defaultType(S), isDef = S.structure.kind === 'prefab' && def.id === t.id;
      const kit = TY.toKit(t), key = firstKey(t), P = panelOf(t), g = key ? K.geom(kit, key, P, S.structure.civil, 0) : null;
      const out = [h('div', { class: 'sx-pills' },
        h('span', { class: 'sx-pill ' + (ok ? 'ok' : 'gold'), text: ok ? 'Ready' : 'Draft · ' + bad.length + ' to fix' }),
        isDef ? h('span', { class: 'sx-pill gold', text: 'Default for new plans' }) : null,
        h('span', { class: 'sx-pill gy', text: (TY.FROM[t.source && t.source.from] || 'Source not given') + (t.source && t.source.date ? ', ' + t.source.date : '') }))];
      if (g) {
        out.push(art(SA.frame(kit, g, { w: 372, h: 250 })));
        out.push(cap('Tilt ' + g.tiltDeg.toFixed(1) + '°. With ' + (S.panel.watt || '') + ' W panels (' + n0(P.L) + ' long) the glass is ' + n0(g.lowEdge) + ' to ' + n0(g.topEdge) + ' mm above the roof.'));
      }
      const pk = ['column', 'rafter', 'purlin'].concat(t.build.side === 'none' ? [] : ['side'], t.build.rear === 'none' ? [] : ['rear']);
      const partBad = (cks.find((c) => c.id === 'parts') || {}).state === 'bad';
      const pl = key ? TY.partsList(t, key, P) : null;
      out.push(lbl('The type'));
      out.push(h('div', { class: 'g ii' },
        row('info', 'gr', 'Basics', TY.COATS[t.coat].label + ' · ' + (t.supplier || 'supplier not named'), null, () => Q.basics(id), 'basics'),
        row('list', 'gr', 'How it is built', howText(t), null, () => Q.how(id), 'how'),
        row('box3', 'gn', 'Parts', pk.map((k) => PF.code(t.parts[k].kind, t.parts[k].d)).join(' · '), partBad ? 'To fix' : pk.length + 1 + ' parts', () => Q.parts(id), 'parts', partBad),
        row('ruler', 'bl', 'Frame', 'Columns ' + n0(t.frame.colFront) + ' and ' + n0(t.frame.colBack) + ', ' + n0(t.frame.A) + ' apart' + (g ? ' · tilt ' + g.tiltDeg.toFixed(1) + '°' : ''), null, () => Q.frame(id), 'frame'),
        row('cube', 'tl', 'Sets', TY.setText(t), TY.sortSets(t).length + ' sets', () => Q.sets(id), 'sets'),
        row('bolt', 'or', 'Fixing and holes', TY.FIX[t.build.fix] + ' · panels ' + t.gap + ' apart' + (t.holes && t.holes.punched ? ' · punched for ' + n0(t.holes.panelW) + ' wide' : ''), null, () => Q.fixing(id), 'fixing'),
        row('shield', 'gn', 'Checks', ok ? 'Every part, the frame and every set' : bad.map((c) => c.title).slice(0, 2).join(' · '), ok ? 'All pass' : bad.length + ' to fix', () => Q.checks(id), 'checks', !ok),
        pl ? row('list', 'pu', 'Parts list and weight', (kit.sizes[key] || {}).label + ' set: about ' + n0(pl.kg) + ' kg of steel', null, () => Q.partsList(id), 'list') : null));
      out.push(h('div', { class: 'acts pad', style: { marginTop: '14px' } },
        ok && !isDef ? h('button', { class: 'bt f bl', data: { act: 'default' }, text: 'Make it the default for new plans', onclick: () => { S.typeId = t.id; S.structure.kind = 'prefab'; S.structure.set = t.coat; save(); api.refresh(); toast('New plans start with ' + nameOf(t) + '.'); } }) : null,
        h('div', { class: 'sx-two', style: { padding: 0 } },
          h('button', { class: 'bt tn', data: { act: 'copy' }, onclick: () => { const c = copyOf(t); api.close(); setTimeout(() => Q.type(c.id, back), 220); toast('Copied. Change what differs.'); } }, ic('copy', 18), 'Copy as new'),
          h('button', { class: 'bt gy', data: { act: 'share' }, onclick: () => RP.share.file('SuryaX structure ' + nameOf(t).replace(/[^A-Za-z0-9 ._-]/g, '') + '.json', 'application/json', TY.fileOf(t), 'SuryaX structure type: ' + nameOf(t) + '. Open it in SuryaX: App settings, Structures, Add a type from a file.') }, ic('share', 18), 'Share as file')),
        TY.list(S).length > 1 ? h('button', { class: 'bt rf bl', data: { act: 'delete' }, text: 'Delete this type', onclick: async () => {
          if (!(await confirm({ title: 'Delete ' + nameOf(t) + '?', text: 'Plans made with it keep their copy of it. It is no longer offered for new plans.', yes: 'Delete', danger: true }))) return;
          S.types = TY.list(S).filter((x) => x.id !== t.id);
          if (S.typeId === t.id) { const d = TY.defaultType(S); S.typeId = d.id; S.structure.set = d.coat; }
          save(); api.close();
        } }) : null));
      return out;
    } });
  };
  const row = (ico, col, t, s, v, fn, key, warn) => h('button', { class: 'c', data: { sec: key }, onclick: fn },
    h('span', { class: 'it ' + col, html: icon(ico, 18) }), h('div', { class: 'm' }, h('div', { class: 't', text: t }), s ? h('div', { class: 's', text: s }) : null),
    v ? h('span', { class: 'v' + (warn ? ' r' : ''), text: v }) : null, h('span', { class: 'chv', html: icon('chev', 18) }));
  const howText = (t) => [t.parts.column.kind === 'lipc' ? 'lipped C columns' : t.parts.column.kind === 'c' ? 'plain C columns' : PF.KINDS[t.parts.column.kind].label.toLowerCase() + ' columns',
    PF.KINDS[t.parts.purlin.kind].short.toLowerCase() + ' purlins', t.build.fix === 'clamps' ? 'panels clamped' : 'panels bolted', t.build.foot === 'pedestal' ? 'on pedestals' : 'anchored to the roof'].join(' · ');
  function copyOf(t) {
    const S = A.S, c = TY.clone(t);
    c.name = nameOf(t) + ' (copy)'; c.named = true;
    c.id = TY.newId(S, c.name);
    S.types = TY.list(S).concat([c]);
    save();
    return c;
  }

  /* ---------- Basics ---------- */
  Q.basics = function (id) {
    return sheet({ title: 'Basics', sub: () => stepSub(typeOf(id)), tall: true, content: (api) => {
      const t = typeOf(id);
      if (!t) return [];
      const field = (label, value, fn, o) => h('div', { class: 'field' }, h('label', { text: label }), h('input', Object.assign({ class: 'inp', value: value || '', oninput: (e) => { fn(e.target.value); save(); } }, o || {})));
      return [
        lbl('The type'),
        field('Supplier', t.supplier, (v) => { t.supplier = v; }),
        field('Short name of the supplier, in the type\'s name', t.short, (v) => { t.short = v; }),
        h('div', { class: 'g' },
          kv('Category', null, 'Prefabricated kit'),
          kv('Coating of the columns and rafters', null, TY.COATS[t.coat].label, () => pick({ back: api, title: 'Coating of the columns and rafters', options: Object.keys(TY.COATS).map((k) => ({ label: TY.COATS[k].label, value: k, on: t.coat === k })), onPick: (k) => { t.coat = k; t.parts.column.coat = k; t.parts.rafter.coat = k; save(); } })),
          kv('Name', t.named ? 'Typed' : 'Made from the supplier, the column depth and the coating', nameOf(t), () => textSheet({ back: api, title: 'Name of the type', sub: 'As you and the supplier call it. Made by the app: ' + TY.madeName(t) + '.', value: nameOf(t), alt: t.named ? { label: 'Use the made name: ' + TY.madeName(t), run: () => { t.named = false; t.name = TY.madeName(t); save(); api.refresh(); } } : null, onDone: (v) => { if (!v) return; t.name = v; t.named = v !== TY.madeName(t); save(); } }))),
        lbl('Where the numbers come from'),
        h('div', { class: 'g' }, kv('Numbers taken from', null, TY.FROM[t.source && t.source.from] || 'Not given', () => pick({ back: api, title: 'Numbers taken from', options: Object.keys(TY.FROM).map((k) => ({ label: TY.FROM[k], value: k, on: (t.source || {}).from === k })), onPick: (k) => { t.source = Object.assign({}, t.source, { from: k }); save(); } }))),
        field('Date', (t.source || {}).date, (v) => { t.source = Object.assign({}, t.source, { date: v }); }, { type: 'date' }),
        field('Note', (t.source || {}).note, (v) => { t.source = Object.assign({}, t.source, { note: v }); }, { placeholder: 'Drawing number, invoice number' }),
      ];
    } });
  };

  /* ---------- How it is built: the questions first, with pictures ---------- */
  const partPic = (t, key, kind, w, hh) => {
    const p = t.parts[key], d = p && p.kind === kind ? p.d : Object.assign({}, PF.SAMPLE[kind]);
    return SA.picture(kind, d, (p && p.coat) || 'hdg', { w: w || 220, h: hh || 132 });
  };
  const sampleText = (t, key, kind) => { const p = t.parts[key]; return p && p.kind === kind ? PF.code(kind, p.d) : 'Such as ' + PF.code(kind, PF.SAMPLE[kind]); };
  /* a part of another profile: the usual sizes of it, to be checked against the supplier's sheet */
  function setKind(t, key, kind) {
    const p = t.parts[key];
    if (p && p.kind === kind) return;
    const d = Object.assign({}, PF.SAMPLE[kind]);
    if (p && p.d) for (const L of PF.KINDS[kind].dims) if (p.d[L] > 0 && !(kind === 'hat' && L === 'B')) d[L] = p.d[L];
    if (PF.problems(kind, d).length) Object.assign(d, PF.SAMPLE[kind]);
    t.parts[key] = { kind, d, coat: (p && p.coat) || t.coat, unconfirmed: true };
    if (key === 'purlin' && t.lines) t.lines = null;
  }
  Q.how = function (id, o) {
    return sheet({ title: 'How it is built', sub: () => stepSub(typeOf(id), o), tall: true, content: (api) => {
      const t = typeOf(id);
      if (!t) return [];
      const b = t.build, set = (fn) => () => { fn(); save(); api.refresh(); };
      const kindTiles = (key, kinds, three) => h('div', { class: 'sx-tiles' + (three ? ' three' : ''), data: { q: key } }, kinds.map((k) => tile(partPic(t, key, k, three ? 150 : 220, three ? 100 : 132), PF.KINDS[k].label, sampleText(t, key, k), t.parts[key].kind === k, set(() => setKind(t, key, k)), { kind: k })));
      return [
        o && o.step ? prog(o.step) : null,
        lbl('Columns, the legs of a frame'),
        kindTiles('column', ['lipc', 'c', 'shs', 'rhs', 'strut', 'angle']),
        lbl('The rafter on the column'),
        h('div', { class: 'sx-tiles', data: { q: 'seat' } }, Object.keys(TY.SEAT).map((k) => tile(SA.icons[k], k === 'side' ? 'Bolted to the side of the column top' : 'On a cap plate on the column top', k === 'side' ? 'Web to web, two bolts' : 'The rafter centred over the column', b.seat === k, set(() => { b.seat = k; })))),
        lbl('Rafter'),
        kindTiles('rafter', ['lipc', 'c', 'rhs', 'shs', 'strut'], true),
        lbl('Purlins, the panels sit on them'),
        kindTiles('purlin', ['hat', 'lipc', 'c', 'strut', 'z', 'rhs']),
        h('div', { class: 'g', style: { marginTop: '10px' } }, swRow('Each purlin line its own profile', 'Two kinds of purlin on one table, on different lines', b.lines === 'each', set(() => { b.lines = b.lines === 'each' ? 'one' : 'each'; if (b.lines === 'each' && !t.lines) t.lines = t.frame.E.map(() => TY.clone(t.parts.purlin)); }), { sw: 'lines' })),
        lbl('Panels held by'),
        h('div', { class: 'sx-tiles', data: { q: 'fix' } }, Object.keys(TY.FIX).map((k) => tile(SA.icons[k], TY.FIX[k], k === 'bolts' ? 'Panels ' + (b.fix === 'bolts' ? t.gap : 25) + ' apart' : 'Panels a clamp apart, about 20', b.fix === k, set(() => { if (b.fix !== k) { b.fix = k; t.gap = k === 'clamps' ? 20 : 25; } })))),
        lbl('Side bracing, in each frame'),
        h('div', { class: 'sx-tiles three', data: { q: 'side' } }, ['angle', 'lipc', 'c', 'none'].map((k) => tile(k === 'none' ? SA.icons.none : partPic(t, 'side', k, 150, 100), TY.SIDE[k], k === 'none' ? null : sampleText(t, 'side', k), (b.side === 'none' ? 'none' : t.parts.side.kind) === k, set(() => { if (k === 'none') b.side = 'none'; else { b.side = k; setKind(t, 'side', k); } })))),
        lbl('Rear bracing, between the back columns'),
        h('div', { class: 'sx-tiles three', data: { q: 'rear' } }, Object.keys(TY.REAR).map((k) => tile(SA.icons[k], TY.REAR[k], k === 'none' ? null : PF.code(t.parts.rear.kind, t.parts.rear.d), b.rear === k, set(() => { b.rear = k; })))),
        lbl('Foot of a column'),
        h('div', { class: 'sx-tiles', data: { q: 'foot' } }, Object.keys(TY.FOOT).map((k) => tile(SA.icons[k], k === 'roof' ? 'Plate anchored to the roof' : 'Plate on top of a civil pedestal', k === 'roof' ? 'The civil block cast round it; raises nothing' : 'The columns stand higher by the pedestal', b.foot === k, set(() => { b.foot = k; })))),
        cap('A frame stands on a front and a back column, two rows of panels in portrait. Frames on one column, rails on the roof, one or three rows and landscape come later.'),
        nextBtn(t, o, api),
      ];
    } });
  };

  /* ---------- Parts ---------- */
  const partName = (key, line) => (key === 'purlin' && line != null ? 'Purlin, line ' + (line + 1) : TY.PARTS[key].label);
  const partOfType = (t, key, line) => (key === 'purlin' && line != null && t.lines ? t.lines[line] : t.parts[key]);
  Q.parts = function (id, o) {
    return sheet({ title: 'Parts', sub: () => stepSub(typeOf(id), o), tall: true, content: (api) => {
      const t = typeOf(id);
      if (!t) return [];
      const rows = [];
      const one = (key, line) => {
        const p = partOfType(t, key, line), bad = PF.problems(p.kind, p.d), kg = PF.kgm(p.kind, p.d);
        rows.push(kv(partName(key, line), PF.code(p.kind, p.d) + ' · ' + TY.COATS[p.coat].short + (p.unconfirmed ? ' · to check' : ''), bad.length ? 'To fix' : p.unconfirmed ? 'Check' : kg.toFixed(2) + ' kg/m', () => Q.part(id, key, line, api), { data: { part: key + (line != null ? line : '') }, vc: bad.length ? 'r' : p.unconfirmed ? 'gold' : '' }));
      };
      one('column'); one('rafter');
      if (t.build.lines === 'each' && t.lines) t.frame.E.forEach((_, i) => one('purlin', i)); else one('purlin');
      if (t.build.side !== 'none') one('side');
      if (t.build.rear !== 'none') one('rear');
      return [
        o && o.step ? prog(o.step) : null,
        h('div', { class: 'g', style: { marginTop: '4px' } }, rows,
          kv('Base plate and anchors', t.plate.l + ' × ' + t.plate.w + ' × ' + t.plate.t + ' · ' + t.anchors.n + ' ' + (TY.ANCHOR[t.anchors.kind] || 'anchors').toLowerCase() + ' a plate', null, () => Q.plate(id, api), { data: { part: 'plate' } }),
          kv('Bolts', (t.bolts.frame || 'M10') + ' and ' + (t.bolts.panel || 'M8') + ', ' + (t.bolts.grade || ''), null, () => Q.bolts(id, api), { data: { part: 'bolts' } })),
        hint('Each part opens on its form: its section drawn from the sizes typed, the code as the invoice writes it, its coating and its weight.'),
        nextBtn(t, o, api),
      ];
    } });
  };
  /* one part: its section to scale, every size by its letter, the code, the coating, the weight, a picture */
  Q.part = function (id, key, line, back) {
    let active = null;
    return sheet({ title: partName(key, line), sub: () => { const t = typeOf(id); return t ? nameOf(t) + ' · ' + TY.PARTS[key].what : ''; }, tall: true, onClose: back ? () => back.refresh() : null, content: (api) => {
      const t = typeOf(id);
      if (!t) return [];
      const p = partOfType(t, key, line), kind = p.kind, d = p.d, NM = PF.NAMES[kind], bad = PF.problems(kind, d);
      const missing = PF.KINDS[kind].dims.filter((L) => !(d[L] > 0) && !(kind === 'hat' && L === 'L'));
      const pic = bad.length ? '' : SA.picture(kind, d, p.coat, { w: 240, h: 150 });
      const change = (fn) => { fn(); touched(p); save(); };
      const out = [
        art(SA.section(kind, d, { w: 372, h: kind === 'hat' ? 226 : 214, active, fill: p.coat, missing })),
        h('button', { class: 'sx-code', data: { code: 1 }, onclick: () => textSheet({ back: api, title: 'Section code', sub: 'As the invoice or the drawing writes it, such as C 150×60×15×2, 70HAT-40x20x06x0.9 or A-32x32x3mm. The sizes fill in.', value: PF.code(kind, d), yes: 'Read the code', onDone: (text) => {
          const r = PF.parse(text, kind);
          if (!r) { toast('That code does not read. Type the sizes one by one below.'); return; }
          if (!TY.PARTS[key].kinds.includes(r.kind)) { toast('A ' + PF.KINDS[r.kind].label.toLowerCase() + ' is not offered for the ' + TY.PARTS[key].label.toLowerCase() + '.'); return; }
          const nd = Object.assign({}, r.kind === kind ? d : PF.SAMPLE[r.kind], r.d);
          if (r.kind === 'hat' && !(r.d.B > 0) && d.B > 0 && r.kind === kind) nd.B = d.B;
          if (r.kind === 'hat' && !(nd.B >= nd.A)) nd.B = Math.round(nd.A + nd.H * 0.23);
          change(() => { p.kind = r.kind; p.d = nd; });
          toast('Read as ' + PF.KINDS[r.kind].label.toLowerCase() + ' ' + PF.code(r.kind, nd) + (r.kind === 'hat' && !(r.d.B > 0) ? '. Check the width at the foot of the sides (B).' : '.'));
        } }) },
          h('div', { class: 'm' }, h('small', { text: 'Section code, as on the invoice' }), h('b', { text: PF.code(kind, d) }), h('span', { class: 'sx-pill gy', text: PF.KINDS[kind].label })),
          pic ? h('img', { src: pic }) : null),
        h('div', { class: 'g', style: { marginTop: '10px' } }, kv('Profile', null, PF.KINDS[kind].label, () => pick({ back: api, title: 'Profile of the ' + partName(key, line).toLowerCase(), options: TY.PARTS[key].kinds.map((k) => ({ label: PF.KINDS[k].label, sub: 'Such as ' + PF.code(k, PF.SAMPLE[k]), value: k, on: k === kind })), onPick: (k) => {
          if (k === kind) return;
          const tmp = { parts: { x: p } };
          setKind(tmp, 'x', k);
          p.kind = k; p.d = tmp.parts.x.d; p.unconfirmed = true; save();
        } }), { data: { row: 'kind' } })),
        lbl('Sizes', 'mm, outside'),
      ];
      const rows = PF.KINDS[kind].dims.map((L) => {
        const [nm, sub] = NM[L], v = d[L], isT = L === 't';
        const val = v > 0 ? (isT ? f1(v) + ' mm' : mm(v)) : kind === 'hat' && L === 'L' ? 'None' : 'Not filled';
        return lrow(L, nm, sub, val, active === L, missing.includes(L) || bad.some((b) => b.L === L), () => {
          active = L; api.refresh();
          pad({ back: api, kind: 'num', unit: 'mm', title: nm + ' (' + L + ')', sub: partName(key, line) + ', ' + PF.KINDS[kind].label.toLowerCase(), value: v > 0 ? v : null, min: isT ? 0.4 : L === 'L' || L === 'C' ? 0 : 5, max: isT ? 12 : 600,
            art: () => SA.section(kind, d, { w: 330, h: 150, active: L, fill: p.coat }),
            onDone: (x) => { active = null; change(() => { d[L] = Math.round(x * 100) / 100; if (kind === 'hat' && L === 'L' && x > 0 && !d.lip) d.lip = 'up'; }); } });
        });
      });
      out.push(h('div', { class: 'g' }, rows,
        kind === 'hat' ? kv('Lips turned', 'At the ends of the flanges', d.L > 0 ? (d.lip === 'down' ? 'Down' : 'Up') : 'No lips', () => pick({ back: api, title: 'Lips of the hat', options: [['up', 'Up', 'From the ends of the flanges, away from the rafter'], ['down', 'Down', 'Below the flanges'], ['none', 'No lips', 'Plain flanges']].map(([v, l, s]) => ({ label: l, sub: s, value: v, on: v === 'none' ? !(d.L > 0) : d.L > 0 && (d.lip || 'up') === v })), onPick: (v) => change(() => { if (v === 'none') d.L = 0; else { d.lip = v; if (!(d.L > 0)) d.L = 6; } }) }), { data: { row: 'lip' } }) : null,
        kind === 'shs' || kind === 'rhs' ? null : kv('Inside bend radius', d.r != null ? 'Typed' : '1.5 times the thickness, as cold-rolled sections are bent', f1(PF.rIn(d)) + ' mm', () => pad({ back: api, kind: 'num', unit: 'mm', title: 'Inside bend radius (r)', sub: 'Clear gives back 1.5 times the thickness.', value: d.r != null ? d.r : null, min: 0, max: 20, allowEmpty: true, onDone: (x) => change(() => { if (x == null) delete d.r; else d.r = x; }) }), { data: { row: 'r' } })));
      out.push(h('div', { class: 'g', style: { marginTop: '12px' } },
        kv('Coating', null, TY.COATS[p.coat] ? TY.COATS[p.coat].label : 'Not given', () => pick({ back: api, title: 'Coating of the ' + partName(key, line).toLowerCase(), options: Object.keys(TY.COATS).map((k) => ({ label: TY.COATS[k].label, value: k, on: p.coat === k })), onPick: (k) => change(() => { p.coat = k; }) }), { data: { row: 'coat' } }),
        kv('Weight', 'Worked out from the sizes: the centre line times the thickness, 7,850 kg a cubic metre. Check it against the invoice', bad.length ? '' : PF.kgm(kind, d).toFixed(2) + ' kg/m', null, { vc: 'gold' })));
      for (const b of bad) out.push(h('div', { class: 'nt red' }, h('span', { html: '<b>' + b.L + ':</b> ' + b.text })));
      if (p.unconfirmed) out.push(h('div', { class: 'nt gold' }, h('span', { text: 'Usual sizes of a ' + PF.KINDS[kind].label.toLowerCase() + ', not yet checked against the supplier\'s drawing. Type the sizes or the code, or confirm them.' })),
        h('div', { class: 'pad' }, h('button', { class: 'bt tn bl', data: { act: 'confirm' }, text: 'These sizes are right', onclick: () => { change(() => {}); api.refresh(); } })));
      if (p.note) out.push(hint(p.note));
      if (key === 'column') out.push(hint('Its lengths are in the frame: ' + n0(t.frame.colFront) + ' and ' + n0(t.frame.colBack) + '.'));
      return out;
    } });
  };
  Q.plate = function (id, back) {
    let active = null;
    return sheet({ title: 'Base plate and anchors', sub: () => nameOf(typeOf(id)), tall: true, onClose: back ? () => back.refresh() : null, content: (api) => {
      const t = typeOf(id);
      if (!t) return [];
      const pl = t.plate, an = t.anchors;
      const len = (k, name, min, max) => lrow(k, name, null, k === 't' ? f1(pl[k]) + ' mm' : mm(pl[k]), active === k, false, () => { active = k; api.refresh(); pad({ back: api, kind: 'num', unit: 'mm', title: 'Base plate: ' + name.toLowerCase(), value: pl[k], min, max, art: () => SA.plate(pl, an, { w: 300, h: 150, active: k }), onDone: (v) => { active = null; pl[k] = v; save(); } }); });
      return [
        art(SA.plate(pl, an, { w: 320, h: 180, active })),
        h('div', { class: 'g', style: { marginTop: '10px' } }, len('l', 'Length', 50, 1000), len('w', 'Width', 50, 1000), len('t', 'Thickness', 2, 40),
          kv('Coating', null, TY.COATS[pl.coat] ? TY.COATS[pl.coat].label : 'Not given', () => pick({ back: api, title: 'Coating of the base plate', options: Object.keys(TY.COATS).map((k) => ({ label: TY.COATS[k].label, value: k, on: pl.coat === k })), onPick: (k) => { pl.coat = k; save(); } }))),
        lbl('Anchors'),
        h('div', { class: 'g' },
          kv('Anchors a plate', null, String(an.n), () => pick({ back: api, title: 'Anchors a plate', options: [2, 4, 6].map((n) => ({ label: String(n), value: n, on: an.n === n })), onPick: (n) => { an.n = n; save(); } })),
          kv('Kind', null, TY.ANCHOR[an.kind] || 'Not given', () => pick({ back: api, title: 'Anchors', options: Object.keys(TY.ANCHOR).map((k) => ({ label: TY.ANCHOR[k], value: k, on: an.kind === k })), onPick: (k) => { an.kind = k; save(); } }))),
        t.plate.note ? hint(t.plate.note) : null,
        an.note ? hint(an.note) : null,
      ];
    } });
  };
  Q.bolts = function (id, back) {
    return sheet({ title: 'Bolts', sub: () => nameOf(typeOf(id)), tall: true, onClose: back ? () => back.refresh() : null, content: (api) => {
      const t = typeOf(id);
      if (!t) return [];
      const b = t.bolts, m10 = b.m10 || (b.m10 = { colTop: 2, braceEnd: 1, purlinOnRafter: 2 }), m8 = b.m8 || (b.m8 = { panel: 4, purlinJoint: 4 });
      const size = (k, title, list) => kv(title, null, b[k], () => pick({ back: api, title, options: list.map((x) => ({ label: x, value: x, on: b[k] === x })).concat([{ label: 'Another size', value: '' }]), onPick: (v) => { if (v) { b[k] = v; save(); } else textSheet({ back: api, title, value: b[k], onDone: (x) => { if (x) { b[k] = x; save(); } } }); } }));
      const cnt = (obj, k, title, sub) => kv(title, sub, String(obj[k]), () => pad({ back: api, kind: 'int', unit: 'bolts', title, value: obj[k], min: 0, max: 12, onDone: (v) => { obj[k] = v; save(); } }));
      return [
        h('div', { class: 'g', style: { marginTop: '4px' } },
          size('frame', 'Frame bolts', ['M10 × 20', 'M10 × 25', 'M12 × 25', 'M12 × 30']),
          size('panel', 'Panel bolts', ['M8 × 20', 'M8 × 25', 'M6 × 20']),
          size('grade', 'Material', ['SS 304', 'Hot dip galvanised', 'Zinc plated'])),
        lbl('Frame bolts at each joint'),
        h('div', { class: 'g' },
          cnt(m10, 'colTop', 'At a column top', 'Through the rafter and the column'),
          cnt(m10, 'braceEnd', 'At each end of a bracing'),
          cnt(m10, 'purlinOnRafter', 'Where a purlin crosses a rafter', 'One through each flange of a hat')),
        lbl('Panel bolts'),
        h('div', { class: 'g' }, cnt(m8, 'panel', 'A panel', 'Two on each of its purlins'), cnt(m8, 'purlinJoint', 'At each purlin joint', 'Where two pieces lap')),
        hint('These counts make the parts list of a plan. Bolts and nuts are drawn in the 3D at each joint.'),
      ];
    } });
  };

  /* ---------- Frame ---------- */
  Q.frame = function (id, o) {
    let active = null;
    return sheet({ title: 'Frame', sub: () => stepSub(typeOf(id), o, 'one frame from the side'), tall: true, content: (api) => {
      const t = typeOf(id);
      if (!t) return [];
      const f = t.frame, S = A.S, kit = TY.toKit(t), key = firstKey(t), P = panelOf(t), g = key ? K.geom(kit, key, P, S.structure.civil, 0) : null;
      const drawing = (L) => (g ? SA.frame(kit, g, { w: 330, h: 200, active: L }) : '');
      const len = (L, name, sub, get, put, min, max) => lrow(L, name, sub, mm(get()), active === L, false, () => { active = L; api.refresh(); pad({ back: api, title: name, sub, value: get(), min, max, art: () => drawing(L), onDone: (v) => { active = null; put(v); delete f.unconfirmed; save(); } }); });
      return [
        o && o.step ? prog(o.step) : null,
        g ? art(SA.frame(kit, g, { w: 372, h: 262, active })) : null,
        h('div', { class: 'g', style: { marginTop: '10px' } },
          len('a', 'Front column', 'Its length, standing on its plate', () => f.colFront, (v) => { f.colFront = v; }, 300, 6000),
          len('b', 'Back column', 'Its length, standing on its plate', () => f.colBack, (v) => { f.colBack = v; }, 300, 8000),
          len('c', 'Column spacing, front to back', 'Centre to centre, at the base', () => f.A, (v) => { f.A = v; }, 300, 8000),
          len('d', 'Rafter length', null, () => f.rafter, (v) => { f.rafter = v; }, 500, 12000),
          len('e', 'Rafter before the front column', 'Its low end to the front column, along the rafter', () => f.D, (v) => { f.D = v; }, 0, 4000),
          len('f', 'Rafter top above the column top', null, () => f.seat, (v) => { f.seat = v; }, 0, 400),
          lrow('p', 'Purlin lines, from the rafter\'s low end', 'At ' + f.E.map(n0).join(', ') + '. Row 1 on lines 1 and 2, row 2 on 3 and 4', f.E.length + ' lines', active === 'p', false, () => { active = 'p'; api.refresh(); Q.lines(id, api); }),
          t.build.side === 'none' ? null : lrow('h', 'Side bracing', 'Down the back column · along the rafter, back from that column', n0(f.side.colDown) + ' · ' + n0(f.side.rafterBack), active === 'h', false, () => { active = 'h'; api.refresh(); pick({ back: api, title: 'Side bracing', options: [['colDown', 'Down the back column', 'Below its top'], ['rafterBack', 'Along the rafter', 'Back from the back column']].map(([k, l, s]) => ({ label: l + ': ' + mm(f.side[k]), sub: s, value: k })), onPick: (k) => pad({ back: api, title: k === 'colDown' ? 'Side bracing: down the back column' : 'Side bracing: along the rafter', value: f.side[k], min: 50, max: 3000, art: () => drawing('h'), onDone: (v) => { active = null; f.side[k] = v; save(); } }) }); })),
        t.build.rear === 'none' ? null : lbl('Rear bracing'),
        t.build.rear === 'none' ? null : h('div', { class: 'g' },
          kv('Its top bolt below the back column top', null, mm(f.rearTop), () => pad({ back: api, title: 'Rear bracing: top bolt below the column top', value: f.rearTop, min: 0, max: 2000, onDone: (v) => { f.rearTop = v; save(); } })),
          kv('Its bolt holes from its ends', null, mm(f.rearHole), () => pad({ back: api, title: 'Rear bracing: holes from its ends', value: f.rearHole, min: 0, max: 200, onDone: (v) => { f.rearHole = v; save(); } }))),
        g ? h('div', { class: 'nt gold' }, h('span', { html: '<b>Worked out:</b> tilt ' + g.tiltDeg.toFixed(1) + '°. With ' + (S.panel.watt || '') + ' W panels (' + n0(P.L) + ' long) the glass is ' + n0(g.lowEdge) + ' to ' + n0(g.topEdge) + ' mm above the roof, ' + n0(g.pastFront) + ' past the front columns. The two rows ' + n0(g.rowGap) + ' apart.' })) : null,
        f.unconfirmed ? h('div', { class: 'pad', style: { marginTop: '10px' } }, h('button', { class: 'bt tn bl', data: { act: 'confirm' }, text: 'These numbers are right', onclick: () => { delete f.unconfirmed; save(); api.refresh(); } })) : null,
        nextBtn(t, o, api),
      ];
    } });
  };
  Q.lines = function (id, back) {
    return sheet({ title: 'Purlin lines', sub: 'Their middles, from the low end of the rafter, along it', onClose: back ? () => back.refresh() : null, content: (api) => {
      const t = typeOf(id), f = t.frame;
      return [h('div', { class: 'g' }, f.E.map((e, i) => kv('Line ' + (i + 1), i < 2 ? 'Row 1, the low row' : 'Row 2', mm(e), () => pad({ back: api, title: 'Purlin line ' + (i + 1), value: e, min: 0, max: f.rafter, onDone: (v) => { f.E[i] = v; delete f.unconfirmed; save(); } })))),
        hint('The two lines of a row are as far apart as the bolt holes on the long sides of the panel (1,400 on the panels listed).')];
    } });
  };

  /* ---------- Sets ---------- */
  Q.sets = function (id, o) {
    return sheet({ title: 'Sets', sub: () => stepSub(typeOf(id), o, 'the sizes the kit is sold in'), tall: true, content: (api) => {
      const t = typeOf(id);
      if (!t) return [];
      const keys = TY.sortSets(t);
      return [
        o && o.step ? prog(o.step) : null,
        h('div', { class: 'g', style: { marginTop: '4px' } }, keys.map((k) => { const z = t.sets[k]; return kv(z.label + ' set', (z.J.length + 1) + ' frames · bays ' + z.J.map(n0).join(' + ') + ' · purlins ' + z.purlin.map(n0).join(' + ') + (t.build.rear === 'none' ? '' : ' · rear ' + n0(z.rear)), z.offered ? 'Offered' : z.trial ? 'On trial' : 'Not offered', () => Q.set(id, k, api), { data: { set: k }, vc: z.offered ? '' : z.trial ? 'gold' : 'dim' }); })),
        h('div', { class: 'acts pad', style: { marginTop: '12px' } }, h('button', { class: 'bt tn bl', data: { act: 'addset' }, onclick: () => pick({ back: api, title: 'A new set', sub: 'Its numbers start as the nearest set; change what differs.', options: [2, 3, 4, 5, 6, 7, 8, 10].map((kw) => ({ label: kw + ' kW', value: kw })), onPick: (kw) => {
          const near = keys.slice().sort((a, b) => Math.abs((t.sets[a].kw || 0) - kw) - Math.abs((t.sets[b].kw || 0) - kw))[0];
          let k = '2x' + kw, n = 2;
          while (t.sets[k]) k = '2x' + kw + '-' + n++;
          t.sets[k] = Object.assign(TY.clone(t.sets[near] || TY.ASK_HDG.sets['2x4']), { label: kw + ' kW', kw, offered: false, unconfirmed: true });
          delete t.sets[k].note;
          save(); api.refresh(); setTimeout(() => Q.set(id, k, api), 220);
        } }) }, ic('plus', 18), 'Add a set')),
        hint('A set is offered in plans when its switch is on. A set on trial is to be confirmed by the supplier.'),
        nextBtn(t, o, api),
      ];
    } });
  };
  Q.set = function (id, key, back) {
    let active = null;
    return sheet({ title: (typeOf(id).sets[key] || {}).label + ' set', sub: () => nameOf(typeOf(id)) + ' · from above', tall: true, onClose: back ? () => back.refresh() : null, content: (api) => {
      const t = typeOf(id), z = t && t.sets[key];
      if (!z) return [cap('This set was deleted.')];
      if (!t.holes) t.holes = { punched: false, panelW: 1134, from: 15 };
      const S = A.S, kit = TY.toKit(t), P = panelOf(t), g = K.geom(kit, key, P, S.structure.civil, 0);
      const punched = t.holes.punched ? t.holes.panelW : null;
      const hl = TY.holesOf(t, key, punched || P.W);
      // where the panels are bolted in the lap, and on which sides of the middle frame; then the holes as measured, if
      // typed: a panel bolt with no hole under it is counted
      const mid = hl.laps.length ? (hl.laps[0][0] + hl.laps[0][1]) / 2 : 0;
      const lapBolts = hl.laps.length ? hl.panels.filter((u) => u >= hl.laps[0][0] - 0.5 && u <= hl.laps[0][1] + 0.5) : [];
      const sides = new Set(lapBolts.map((u) => (u < mid ? 'l' : 'r'))).size, anyMeasured = hl.pieces.some((pc) => pc.measured);
      const missed = hl.pieces.reduce((a, pc) => a + pc.miss.length, 0);
      const ch = (fn) => { fn(); delete z.unconfirmed; save(); };
      const lenRow = (L, name, sub, get, put, min, max) => lrow(L, name, sub, mm(get()), active === L, false, () => { active = L; api.refresh(); pad({ back: api, title: name, sub, value: get(), min, max, art: () => (g ? SA.set(kit, g, key, { w: 330, h: 230, active: L === 'R' ? 'rear' : L.startsWith('B') ? 'bay' + (Number(L.slice(1)) - 1) : L.startsWith('P') ? 'piece' + (Number(L.slice(1)) - 1) : '' }) : ''), onDone: (v) => { active = null; ch(() => put(v)); } }); });
      const out = [g ? art(SA.set(kit, g, key, { w: 372, h: 300, active: active === 'R' ? 'rear' : active && active.startsWith('B') ? 'bay' + (Number(active.slice(1)) - 1) : active && active.startsWith('P') ? 'piece' + (Number(active.slice(1)) - 1) : '' })) : null,
        g ? cap((z.J.length + 1) + ' frames. ' + K.slots(kit, key, P.W) + ' places for panels ' + n0(P.W) + ' wide.') : null,
        lbl('Purlin pieces and their holes', 'one line'),
        art(SA.pieces(hl, { w: 372 })),
        // 6.13.0 (Bharat, 22:40: "main measurements we gotta take from distributor"): each piece's holes, worked out or as
        // measured, from the end of the piece that laps, as a tape or the supplier's drawing gives them
        h('div', { class: 'g', style: { marginTop: '10px' } }, [...new Map(hl.pieces.map((pc) => [pc.len, pc])).values()].map((pc) => {
          const m = (t.holes.measured || {})[pc.len], single = hl.pieces.length === 1;
          return kv('Holes of the ' + n0(pc.len) + ' purlin', (single ? 'From either end' : 'From its end that laps') + ': ' + (pc.measured ? m.map(n0).join(', ') : pc.worked.map(n0).join(', ')), pc.measured ? (pc.miss.length ? 'Measured, ' + pc.miss.length + ' off' : 'Measured') : 'Worked out', () => textSheet({ back: api, title: 'Holes of the ' + n0(pc.len) + ' purlin', sub: 'Every hole along the purlin, the lap holes too, each from the ' + (single ? 'end' : 'end that laps') + ', in mm, as the supplier\'s drawing gives them or a tape measures them. The app checks that each panel has a hole where it is bolted. Worked out for panels ' + n0(hl.W) + ' wide: ' + pc.worked.map(n0).join(', ') + '.', value: m ? m.join(', ') : '', placeholder: pc.worked.join(', '), yes: 'Save the holes', alt: m ? { label: 'Use the worked-out holes', run: () => { delete t.holes.measured[pc.len]; save(); api.refresh(); } } : null,
            onDone: (text) => { const list = TY.readHoles(text, pc.len); if (!list.length) { toast('No number read. Type the holes, such as 48, 103, 1207.'); return; } t.holes.measured = Object.assign({}, t.holes.measured, { [pc.len]: list }); save(); } }), { data: { holes: pc.len }, vc: pc.measured ? (pc.miss.length ? 'r' : '') : 'dim' });
        })),
        hint((hl.laps.length ? (sides === 2 ? 'Panels are bolted in the lap of the two pieces, on each side of the middle frame.' : sides === 1 ? 'Panels are bolted in the lap of the two pieces, on one side of the middle frame.' : 'No panel is bolted in the lap: each piece carries the panel bolts on its own side of it.') : 'One piece a line, no lap.') +
          (anyMeasured ? (missed ? ' As measured: ' + missed + ' panel bolt' + (missed > 1 ? 's' : '') + ' with no hole under ' + (missed > 1 ? 'them' : 'it') + ', marked red: drill on site, or ask the supplier.' : ' As measured: every panel bolt has its hole.')
            : ' Holes worked out for panels ' + n0(hl.W) + ' wide' + (punched ? ', as the purlins are punched' : '') + ': measure a piece, or take its drawing from the supplier, and type its holes below.')),
        lbl('This set'),
        h('div', { class: 'g' },
          kv('Name', null, z.label, () => textSheet({ back: api, title: 'Name of the set', value: z.label, onDone: (v) => { if (v) ch(() => { z.label = v; }); } })),
          kv('Size', 'kW, to match a system to its sets', (z.kw || 0) + ' kW', () => pad({ back: api, kind: 'num', unit: 'kW', title: 'Size of the set', value: z.kw, min: 0.5, max: 50, onDone: (v) => ch(() => { z.kw = v; }) })),
          kv('Frames', 'Bays between them', String(z.J.length + 1), () => pick({ back: api, title: 'Frames in the set', options: [2, 3, 4, 5].map((n) => ({ label: n + ' frames', sub: (n - 1) + (n === 2 ? ' bay' : ' bays'), value: n, on: z.J.length + 1 === n })), onPick: (n) => ch(() => { while (z.J.length < n - 1) z.J.push(z.J[z.J.length - 1]); z.J.length = n - 1; }) })),
          z.J.map((j, i) => lenRow('B' + (i + 1), z.J.length > 1 ? 'Bay ' + (i + 1) : 'Bay', 'Column to column, centre to centre', () => z.J[i], (v) => { z.J[i] = v; }, 300, 6000)),
          kv('Purlin pieces on a line', 'Lapped over a frame', String(z.purlin.length), () => pick({ back: api, title: 'Purlin pieces on a line', options: [1, 2, 3, 4].map((n) => ({ label: String(n), value: n, on: z.purlin.length === n })), onPick: (n) => ch(() => { while (z.purlin.length < n) z.purlin.push(z.purlin[z.purlin.length - 1]); z.purlin.length = n; }) })),
          z.purlin.map((len, i) => lenRow('P' + (i + 1), z.purlin.length > 1 ? 'Piece ' + (i + 1) : 'Purlin', 'Its length', () => z.purlin[i], (v) => { z.purlin[i] = v; }, 300, 12000)),
          t.build.rear === 'none' ? null : lenRow('R', 'Rear bracing', 'Its length, one a bay', () => z.rear, (v) => { z.rear = v; }, 300, 8000),
          kv('Lap of two purlins', 'Over the middle frame, and at the joint of two sets. For every set', mm(t.lap), () => pad({ back: api, title: 'Lap of two purlins', value: t.lap, min: 0, max: 600, onDone: (v) => { t.lap = v; save(); } }))),
        h('div', { class: 'g', style: { marginTop: '12px' } },
          swRow('Offered in plans', 'Auto layout and the table cards use it', !!z.offered, () => { ch(() => { z.offered = !z.offered; }); api.refresh(); }, { sw: 'offered' }),
          swRow('On trial', 'To be confirmed by the supplier: said in gold', !!z.trial, () => { ch(() => { z.trial = !z.trial; }); api.refresh(); }, { sw: 'trial' }),
          swRow('Used alone only', 'Never joined to another set into one table', !!z.alone, () => { ch(() => { z.alone = !z.alone; }); api.refresh(); }, { sw: 'alone' })),
        h('div', { class: 'nt mint' }, h('span', { html: '<b>Worked out:</b> purlin line ' + n0(hl.line) + ', ' + n0((hl.line - z.J.reduce((a, b) => a + b, 0)) / 2) + ' past each end frame. Places: ' + [...new Set(K.groups(S.panels).map((gr) => gr.W))].map((W) => K.slots(kit, key, W) + ' for panels ' + n0(W) + ' wide').join(', ') + '.' })),
        z.note ? hint(z.note) : null,
        z.unconfirmed ? h('div', { class: 'pad', style: { marginTop: '10px' } }, h('button', { class: 'bt tn bl', data: { act: 'confirm' }, text: 'These numbers are right', onclick: () => { ch(() => {}); api.refresh(); } })) : null,
        TY.sortSets(t).length > 1 ? h('div', { class: 'pad', style: { marginTop: '10px' } }, h('button', { class: 'bt rf bl', text: 'Delete this set', onclick: async () => { if (await confirm({ title: 'Delete the ' + z.label + ' set?', text: 'Plans made with it keep it.', yes: 'Delete', danger: true })) { delete t.sets[key]; save(); api.close(); } } })) : null];
      return out;
    } });
  };

  /* ---------- Fixing and holes ---------- */
  Q.fixing = function (id, o) {
    return sheet({ title: 'Fixing and holes', sub: () => stepSub(typeOf(id), o, 'how the panels are fixed'), tall: true, content: (api) => {
      const t = typeOf(id);
      if (!t) return [];
      const hs = t.holes || (t.holes = { punched: false, panelW: 1134, from: 15 }), key = firstKey(t);
      const hl = key ? TY.holesOf(t, key, hs.punched ? hs.panelW : A.S.panel.W) : null;
      return [
        o && o.step ? prog(o.step) : null,
        h('div', { class: 'g', style: { marginTop: '4px' } },
          kv('Panels held by', null, TY.FIX[t.build.fix], () => pick({ back: api, title: 'Panels held by', options: Object.keys(TY.FIX).map((k) => ({ label: TY.FIX[k], value: k, on: t.build.fix === k })), onPick: (k) => { if (t.build.fix !== k) { t.build.fix = k; t.gap = k === 'clamps' ? 20 : 25; save(); } } })),
          kv(t.build.fix === 'clamps' ? 'Panel gap: the width of a mid clamp' : 'Panel gap side by side', 'Between two panels on the purlins', mm(t.gap), () => pad({ back: api, title: 'Panel gap', value: t.gap, min: 0, max: 200, onDone: (v) => { t.gap = v; save(); } })),
          kv('Lap of two purlins', 'Over the middle frame, and at the joint of two sets', mm(t.lap), () => pad({ back: api, title: 'Lap of two purlins', value: t.lap, min: 0, max: 600, onDone: (v) => { t.lap = v; save(); } }))),
        lbl('Panel holes in the purlins'),
        h('div', { class: 'g' },
          swRow('Punched at the factory', 'For panels of one width. Other widths need holes drilled on site', !!hs.punched, () => { hs.punched = !hs.punched; save(); api.refresh(); }, { sw: 'punched' }),
          hs.punched ? kv('Punched for panels', 'Their width', mm(hs.panelW), () => pad({ back: api, title: 'Panel width the holes are punched for', value: hs.panelW, min: 500, max: 2000, presets: K.groups(A.S.panels).map((gr) => ({ label: n0(gr.W), value: gr.W })), onDone: (v) => { hs.panelW = v; save(); } })) : null,
          hs.punched ? kv('Hole in from the side of a panel', 'Where its frame is bolted', mm(hs.from), () => pad({ back: api, title: 'Hole in from the side of a panel', value: hs.from, min: 0, max: 200, onDone: (v) => { hs.from = v; save(); } })) : null),
        hl ? art(SA.pieces(hl, { w: 372 })) : null,
        hl ? cap(t.sets[key].label + ' set, one purlin line. Holes for panels ' + n0(hl.W) + ' wide.') : null,
        hs.note ? hint(hs.note) : null,
        nextBtn(t, o, api),
      ];
    } });
  };

  /* ---------- Checks and the parts list ---------- */
  Q.checks = function (id, o) {
    return sheet({ title: 'Checks', sub: () => stepSub(typeOf(id), o, 'every part, the frame and every set'), tall: true, content: (api) => {
      const t = typeOf(id);
      if (!t) return [];
      const cks = TY.checks(t, A.S), go = { parts: () => Q.parts(id), frame: () => Q.frame(id), sets: () => Q.sets(id), fixing: () => Q.fixing(id) };
      const ok = cks.every((c) => c.state !== 'bad');
      return [
        o && o.step ? prog(o.step) : null,
        h('div', { class: 'sx-pills' }, h('span', { class: 'sx-pill ' + (ok ? 'ok' : 'gold'), text: ok ? 'Ready: offered in plans' : 'Draft: not offered in plans until these pass' })),
        h('div', { class: 'g' }, cks.map((c) => h('button', { class: 'sx-ck', data: { check: c.id, state: c.state }, onclick: c.go && go[c.go] ? () => go[c.go]() : null },
          h('span', { class: 'dot ' + c.state, html: icon(c.state === 'ok' ? 'check' : c.state === 'warn' ? 'info' : 'x', 13, 3) }),
          h('div', { class: 'm' }, h('b', { text: c.title }), c.sub ? h('small', { text: c.sub }) : null), h('span', { class: 'v', text: c.value })))),
        nextBtn(t, o, api),
      ];
    } });
  };
  Q.partsList = function (id) {
    let key = null;
    return sheet({ title: 'Parts list and weight', sub: () => nameOf(typeOf(id)), tall: true, content: (api) => {
      const t = typeOf(id);
      if (!t) return [];
      const keys = TY.offered(t).length ? TY.offered(t) : TY.sortSets(t);
      if (!key || !t.sets[key]) key = firstKey(t);
      const P = panelOf(t), r = TY.partsList(t, key, P);
      return [
        h('div', { class: 'chips' }, keys.map((k) => h('button', { class: 'chip' + (k === key ? ' on' : ''), text: t.sets[k].label, onclick: () => { key = k; api.refresh(); } }))),
        h('div', { class: 'g', style: { marginTop: '10px' } }, r.rows.map((x) => kv(x.label, [x.code, x.coat].filter(Boolean).join(' · '), x.len ? x.n + ' × ' + n0(x.len) : String(x.n)))),
        h('div', { class: 'g', style: { marginTop: '12px' } }, kv('Steel', 'Worked out from the sizes, without bolts and anchors', 'About ' + n0(r.kg) + ' kg', null, { vc: 'gold' })),
        hint('Panel bolts counted for ' + 2 * K.across(TY.toKit(t), key, P.W) + ' panels ' + n0(P.W) + ' wide.'),
      ];
    } });
  };

  /* ---------- a new type ---------- */
  Q.start = function (list) {
    const S = A.S;
    let from = 'copy', base = TY.defaultType(S).id;
    const draft = { supplier: '', short: '', coat: 'hdg', depth: null, src: 'drawing', date: new Date().toISOString().slice(0, 10) };
    return sheet({ title: 'New structure type', sub: 'Step 1 of 7 · Start', tall: true, content: (api) => {
      const b = typeOf(base) || TY.ASK_HDG;
      if (draft.depth == null) { draft.depth = TY.depthOf(b.parts.column); draft.supplier = b.supplier; draft.short = b.short; draft.coat = b.coat; }
      const made = [draft.short || (draft.supplier || '').split(/\s+/)[0] || 'Kit', Math.round(draft.depth || 0), TY.coatShort(draft.coat)].join(' ');
      return [
        prog(1),
        lbl('Start from'),
        h('div', { class: 'sx-tiles' },
          tile(SA.picture(b.parts.column.kind, b.parts.column.d, b.parts.column.coat, { w: 220, h: 132 }), 'Copy a type', 'Change only what differs. Copying ' + nameOf(b), from === 'copy', () => { from = 'copy'; api.refresh(); }, { from: 'copy' }),
          tile('<svg width="120" height="66" viewBox="0 0 120 66"><rect x="38" y="6" width="44" height="54" rx="6" fill="#fff" stroke="#B9BEC5" stroke-dasharray="4 3"/><path d="M60 22v22M49 33h22" stroke="#2E7D32" stroke-width="3"/></svg>', 'Start from the usual sizes', 'Every part, the frame and the sets to be checked against the supplier\'s sheet', from === 'blank', () => { from = 'blank'; api.refresh(); }, { from: 'blank' })),
        from === 'copy' ? h('div', { class: 'g', style: { marginTop: '10px' } }, kv('Type to copy', null, nameOf(b), () => pick({ back: api, title: 'Type to copy', options: TY.list(S).map((t) => ({ label: nameOf(t), sub: TY.setText(t), value: t.id, on: t.id === base })), onPick: (v) => { base = v; draft.depth = null; } }))) : null,
        lbl('The new type'),
        h('div', { class: 'field' }, h('label', { text: 'Supplier' }), h('input', { class: 'inp', value: draft.supplier, oninput: (e) => { draft.supplier = e.target.value; } })),
        h('div', { class: 'field' }, h('label', { text: 'Short name of the supplier, in the type\'s name' }), h('input', { class: 'inp', value: draft.short, oninput: (e) => { draft.short = e.target.value; } })),
        h('div', { class: 'g' },
          kv('Coating of the columns and rafters', null, TY.COATS[draft.coat].label, () => pick({ back: api, title: 'Coating', options: Object.keys(TY.COATS).map((k) => ({ label: TY.COATS[k].label, value: k, on: draft.coat === k })), onPick: (k) => { draft.coat = k; } })),
          kv('Column depth', 'The size its name carries', mm(draft.depth), () => pad({ back: api, kind: 'num', unit: 'mm', title: 'Column depth', sub: 'The web of the column, outside to outside', value: draft.depth, min: 30, max: 400, onDone: (v) => { draft.depth = v; } }))),
        h('div', { class: 'sx-code', style: { cursor: 'default' } }, h('div', { class: 'm' }, h('small', { text: 'Name, made from the supplier, the column depth and the coating' }), h('b', { text: made }))),
        h('div', { class: 'g', style: { marginTop: '12px' } }, kv('Numbers taken from', null, TY.FROM[draft.src], () => pick({ back: api, title: 'Numbers taken from', options: Object.keys(TY.FROM).map((k) => ({ label: TY.FROM[k], value: k, on: draft.src === k })), onPick: (k) => { draft.src = k; } }))),
        h('div', { class: 'field', style: { marginTop: '10px' } }, h('label', { text: 'Date of the drawing or invoice' }), h('input', { class: 'inp', type: 'date', value: draft.date, oninput: (e) => { draft.date = e.target.value; } })),
        h('div', { class: 'acts pad', style: { marginTop: '12px' } }, h('button', { class: 'bt f bl', data: { next: 2 }, text: 'Next: how it is built', onclick: () => {
          const t = TY.clone(b);
          Object.assign(t, { supplier: draft.supplier.trim(), short: draft.short.trim(), coat: draft.coat, named: false, source: { from: draft.src, date: draft.date, note: '' } });
          t.parts.column.d[t.parts.column.kind === 'rhs' ? 'H' : t.parts.column.kind === 'shs' || t.parts.column.kind === 'angle' ? 'A' : t.parts.column.kind === 'strut' ? 'W' : 'D'] = draft.depth;
          t.parts.column.coat = draft.coat; t.parts.rafter.coat = draft.coat;
          for (const k of Object.keys(t.parts)) if (t.parts[k]) delete t.parts[k].note;
          for (const k of Object.keys(t.sets)) delete t.sets[k].note;
          if (from === 'blank') { for (const k of Object.keys(t.parts)) if (t.parts[k]) t.parts[k].unconfirmed = true; t.frame.unconfirmed = true; for (const k of Object.keys(t.sets)) t.sets[k].unconfirmed = true; }
          t.name = TY.madeName(t);
          if (TY.list(S).some((x) => nameOf(x) === t.name)) { t.name += ' (new)'; t.named = true; }
          t.id = TY.newId(S, t.name);
          S.types = TY.list(S).concat([t]);
          save();
          api.close();
          setTimeout(() => Q.how(t.id, { step: 2, list }), 220);
        } })),
      ];
    } });
  };
  /* a type from a file shared by another phone */
  Q.fromFile = function (list) {
    const inp = h('input', { type: 'file', accept: '.json,application/json' });
    inp.onchange = async () => {
      const f = inp.files && inp.files[0];
      if (!f) return;
      const t = TY.fromFile(await f.text(), A.S);
      if (!t) { toast('That file is not a structure type the app can read.'); return; }
      A.S.types = TY.list(A.S).concat([t]);
      save();
      if (list && list.refresh) list.refresh();
      toast(nameOf(t) + ' added' + (TY.ready(t, A.S) ? '.' : ' as a Draft: open its checks.'));
      Q.type(t.id, list);
    };
    inp.click();
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);

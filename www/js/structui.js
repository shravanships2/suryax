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

  /* ---------- small parts of the forms ---------- */
  const lbl = (t, a) => h('div', { class: 'lbl' }, h('span', { text: t }), a ? h('span', { class: 'a', text: a }) : null);
  const cap = (t) => h('p', { class: 'cap', text: t });
  const hint = (t) => h('p', { class: 'hint', text: t });
  const kv = (name, sub, value, fn, o) => h(fn ? 'button' : 'div', { class: 'kv' + (o && o.cls ? ' ' + o.cls : ''), data: o && o.data, onclick: fn || null },
    h('span', { class: 'k' }, name, sub ? h('small', { text: sub }) : null), h('span', { class: 'vv' + (o && o.vc ? ' ' + o.vc : ''), text: value == null ? '' : String(value) }));
  const lrow = (L, name, sub, value, on, miss, fn) => h('button', { class: 'kv' + (on ? ' sx-on' : '') + (miss ? ' sx-miss' : ''), data: { letter: L }, onclick: fn },
    h('span', { class: 'sx-badge', text: L }), h('span', { class: 'k' }, name, sub ? h('small', { text: sub }) : null), h('span', { class: 'vv' + (miss ? ' gold' : ''), text: value }));
  const swRow = (name, sub, on, fn, data) => h('button', { class: 'kv', data, onclick: fn }, h('span', { class: 'k' }, name, sub ? h('small', { text: sub }) : null), h('span', { class: 'sx-sw' + (on ? ' on' : '') }));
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
      if (want && !TY.ready(want, S)) out.push(h('div', { class: 'nt gold' }, h('span', { html: '<b>' + nameOf(want) + '</b> cannot be used as it is: its page says why. New plans take ' + nameOf(def) + ' until then.' })));
      out.push(h('div', { class: 'acts pad', style: { marginTop: '12px' } },
        h('button', { class: 'bt f bl', data: { act: 'new' }, onclick: () => Q.start(api) }, ic('plus', 18), 'New structure type'),
        h('button', { class: 'bt tn bl', data: { act: 'file' }, onclick: () => Q.fromFile(api) }, ic('download', 18), 'Add a type from a file')));
      out.push(lbl('For new plans'));
      const civ = S.structure.civil;
      out.push(h('div', { class: 'g' },
        kv('Structure', 'The type a new plan starts with', S.structure.kind === 'prefab' ? nameOf(def) : 'Site-cut, raised', () => pick({ back: api, title: 'Structure of new plans', sub: 'Only types that can be used are offered.', options: all.filter((t) => TY.ready(t, S)).map((t) => ({ label: nameOf(t), sub: 'Prefabricated · ' + TY.setText(t), value: t.id, on: S.structure.kind === 'prefab' && def.id === t.id })).concat([{ label: 'Site-cut, raised', sub: 'Cut on site to the roof · front 1,829, back 2,438', value: 'raised', on: S.structure.kind !== 'prefab' }]),
          onPick: (v) => { if (v === 'raised') { S.structure.kind = 'raised'; S.structure.front = 1829; S.structure.back = 2438; } else { const t = typeOf(v); S.typeId = v; S.structure.kind = 'prefab'; S.structure.set = t.coat; } save(); } }), { data: { row: 'default' } }),
        kv('Civil block', 'Cast round the foot of each column, or under its plate on a pedestal', U.mm(civ.l) + ' × ' + U.mm(civ.w) + ' × ' + U.mm(civ.h), () => pick({ back: api, title: 'Civil block of new plans', options: [['l', 'Length', 'Along the table'], ['w', 'Width', 'Front to back, along the frame'], ['h', 'Height', 'On the roof']].map(([k, l, sub]) => ({ label: l + ' ' + U.mm(civ[k]) + ' mm', sub, value: k })), onPick: (k) => pad({ back: api, title: 'Civil block: ' + ({ l: 'length', w: 'width', h: 'height' })[k], sub: ({ l: 'Along the table', w: 'Front to back, along the frame', h: 'Height on the roof' })[k], value: civ[k], min: k === 'h' ? 0 : 200, max: 1200, presets: (k === 'h' ? [130, 140, 150, 300, 450] : [200, 240, 250, 300, 400]).map((v) => ({ label: U.mm(v), value: v })), onDone: (v) => { civ[k] = v; save(); } }) })),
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
        h('div', {}, ok ? null : h('span', { class: 'sx-pill gold', text: 'To put right' }), S.structure.kind === 'prefab' && def.id === t.id ? h('span', { class: 'sx-pill gy', text: 'Default' }) : null)),
      h('span', { class: 'chv', html: icon('chev', 18) }));
  }

  /* ---------- a type's page ---------- */
  /* 6.14 (Bharat, 11 Dec): one simple page a type, as the Structure kit page of 6.12: Frame, Steel, Tables, Other.
     The steps with questions, the drawings of a part, the holes and the checks page of 6.13.0 are gone. */
  const firstKey = (t) => { const on = TY.offered(t); return on.includes('2x4') ? '2x4' : on[0] || TY.sortSets(t)[0]; };
  const panelOf = (t) => { const S = A.S; return { L: S.panel.L, W: S.panel.W, T: S.panel.T || 35 }; };
  /* PM Surya Ghar's list of materials for the mounting structure (MNRE): hot dip galvanised, ZAM and aluminium */
  const PMSG = { hdg: true, zam: true, alu: true };
  const coatNote = (k) => (PMSG[k] ? '' : 'Not on the PM Surya Ghar list of structure materials (hot dip galvanised, ZAM, aluminium). For information.');
  const steelRow = (t, key, api, id) => {
    const p = t.parts[key], c = TY.COATS[p.coat] ? TY.COATS[p.coat].short : 'Coating not given';
    return kv(TY.PARTS[key].label, coatNote(p.coat) || TY.PARTS[key].what, PF.code(p.kind, p.d) + ' · ' + c, () => Q.part(id, key, null, api), { data: { part: key }, cls: PMSG[p.coat] ? '' : 'warn' });
  };
  const jointWord = (t, z) => { const j = K.jointOf(z); return j === 'lap' ? 'lapped ' + n0(t.lap) + ' over a frame' : j === 'splice' ? 'spliced end to end' : 'one piece'; };
  const setSub = (t, k) => { const z = t.sets[k]; return (z.J.length + 1) + ' frames · bays ' + z.J.map(n0).join(' + ') + ' · purlin ' + z.purlin.map(n0).join(' + ') + ', ' + jointWord(t, z) + (t.build.rear === 'none' ? '' : ' · rear bracing ' + n0(z.rear)); };
  Q.type = function (id, back) {
    return sheet({ title: nameOf(typeOf(id) || TY.ASK_HDG), sub: () => { const t = typeOf(id); return t ? (t.supplier || 'Supplier not named') + ' · prefabricated kit' : ''; }, tall: true, onClose: back && back.refresh ? () => back.refresh() : null, content: (api) => {
      const t = typeOf(id);
      if (!t) return [cap('This type is no longer in App settings.')];
      const h2 = api.el.querySelector('.sheet-head h2');
      if (h2) h2.textContent = nameOf(t);
      const S = A.S, f = t.frame, def = TY.defaultType(S), isDef = S.structure.kind === 'prefab' && def.id === t.id;
      const kit = TY.toKit(t), key = firstKey(t), P = panelOf(t), g = key ? K.geom(kit, key, P, S.structure.civil, 0) : null;
      const bad = TY.checks(t, S).filter((c) => c.state === 'bad');
      const num = (name, sub, get, put, min, max, data) => kv(name, sub, mm(get()), () => pad({ back: api, title: name, sub, value: get(), min, max, onDone: (v) => { put(Math.round(v)); delete f.unconfirmed; save(); } }), { data: { f: data } });
      const out = [h('div', { class: 'sx-pills' },
        isDef ? h('span', { class: 'sx-pill gold', text: 'Default for new plans' }) : null,
        h('span', { class: 'sx-pill gy', text: (TY.FROM[t.source && t.source.from] || 'Source not given') + (t.source && t.source.date ? ', ' + t.source.date : '') }))];
      if (g) out.push(h('div', { class: 'nt mint', data: { geo: 1 } }, h('span', { text: 'With the ' + (S.panel.watt || '') + ' W panel: tilt ' + g.tiltDeg.toFixed(1) + '°, the glass ' + n0(g.lowEdge) + ' to ' + n0(g.topEdge) + ' mm above the roof, ' + n0(g.pastFront) + ' mm past the front columns.' + (g.bad ? ' ' + g.bad + '.' : '') })));
      // what keeps the type from being used, in a line each
      for (const c of bad) out.push(h('div', { class: 'nt red', data: { bad: c.id } }, h('span', { html: '<b>' + c.title + ':</b> ' + (c.sub || c.value) })));
      if (bad.length) out.push(cap('New plans take ' + nameOf(def) + ' until this is put right.'));
      out.push(lbl('Frame', 'one frame from the side'));
      out.push(h('div', { class: 'g' },
        num('Front column', 'Its length, standing on its plate', () => f.colFront, (v) => { f.colFront = v; }, 300, 6000, 'colFront'),
        num('Back column', 'Its length, standing on its plate', () => f.colBack, (v) => { f.colBack = v; }, 300, 8000, 'colBack'),
        num('Column spacing, front to back', 'Centre to centre, at the base', () => f.A, (v) => { f.A = v; }, 300, 8000, 'A'),
        num('Rafter length', null, () => f.rafter, (v) => { f.rafter = v; }, 500, 12000, 'rafter'),
        num('Rafter before the front column', 'Its low end to the front column, along the rafter', () => f.D, (v) => { f.D = v; }, 0, 4000, 'D'),
        num('Rafter top above the column top', null, () => f.seat, (v) => { f.seat = v; }, 0, 400, 'seat'),
        f.E.map((e, i) => num('Purlin line ' + (i + 1), i === 0 ? 'From the low end of the rafter, along it. Row 1 on lines 1 and 2, row 2 on 3 and 4' : null, () => f.E[i], (v) => { f.E[i] = v; }, 0, f.rafter, 'E' + i)),
        t.build.side === 'none' ? null : num('Side bracing, down the back column', 'From the column top to its lower bolt', () => f.side.colDown, (v) => { f.side.colDown = v; }, 0, f.colBack, 'colDown'),
        t.build.side === 'none' ? null : num('Side bracing, along the rafter', 'Back from the back column to its upper bolt', () => f.side.rafterBack, (v) => { f.side.rafterBack = v; }, 0, f.rafter, 'rafterBack')));
      out.push(lbl('Steel', 'section · coating'));
      out.push(h('div', { class: 'g' }, ['column', 'rafter', 'purlin'].concat(t.build.side === 'none' ? [] : ['side'], t.build.rear === 'none' ? [] : ['rear']).map((k) => steelRow(t, k, api, id)),
        kv('Base plate', [t.anchors.n + ' ' + (TY.ANCHOR[t.anchors.kind] || 'anchors').toLowerCase() + ' each', coatNote(t.plate.coat)].filter(Boolean).join('. '), n0(t.plate.l) + ' × ' + n0(t.plate.w) + ' × ' + t.plate.t + ' · ' + (TY.COATS[t.plate.coat] || TY.COATS.hdg).short, () => Q.plate(id, api), { data: { part: 'plate' } })));
      out.push(lbl('Tables', 'named by their panels'));
      out.push(h('div', { class: 'g' }, TY.sortSets(t).map((k) => kv(K.setName(k), setSub(t, k), t.sets[k].offered ? (t.sets[k].trial ? 'On trial' : 'Offered') : t.sets[k].trial ? 'On trial, off' : 'Off', () => Q.set(id, k, api), { data: { set: k }, cls: t.sets[k].offered ? '' : 'off' }))),
        h('div', { class: 'acts pad' }, h('button', { class: 'bt tn bl', data: { act: 'addset' }, onclick: () => addSet(t, id, api) }, ic('plus', 18), 'Add a table')));
      out.push(lbl('Other'));
      out.push(h('div', { class: 'g' },
        kv('Panel gap, side by side', null, mm(t.gap), () => pad({ back: api, title: 'Panel gap, side by side', value: t.gap, min: 0, max: 200, onDone: (v) => { t.gap = Math.round(v); save(); } }), { data: { f: 'gap' } }),
        kv('Lap of two purlins', 'Over a frame where a line is lapped, and where two sets are joined into one table', mm(t.lap), () => pad({ back: api, title: 'Lap of two purlins', value: t.lap, min: 0, max: 1200, onDone: (v) => { t.lap = Math.round(v); save(); } }), { data: { f: 'lap' } }),
        kv('Panels fixed by', null, TY.FIX[t.build.fix], () => pick({ back: api, title: 'Panels fixed by', options: Object.keys(TY.FIX).map((k) => ({ label: TY.FIX[k], value: k, on: t.build.fix === k })), onPick: (k) => { t.build.fix = k; save(); } }), { data: { f: 'fix' } }),
        kv('Foot of a column', null, TY.FOOT[t.build.foot], () => pick({ back: api, title: 'Foot of a column', options: Object.keys(TY.FOOT).map((k) => ({ label: TY.FOOT[k], value: k, on: t.build.foot === k })), onPick: (k) => { t.build.foot = k; save(); } }), { data: { f: 'foot' } }),
        kv('Bolts', t.bolts.grade || '', (t.bolts.frame || 'M10') + ' and ' + (t.bolts.panel || 'M8'), () => Q.bolts(id, api), { data: { f: 'bolts' } }),
        kv('Supplier and name', null, (t.supplier || 'Not named') + ' · ' + nameOf(t), () => Q.basics(id), { data: { f: 'basics' } }),
        key ? kv('Parts list and weight', K.setName(key), 'About ' + n0(TY.partsList(t, key, P).kg) + ' kg', () => Q.partsList(id), { data: { f: 'list' } }) : null));
      out.push(h('div', { class: 'acts pad', style: { marginTop: '14px' } },
        !bad.length && !isDef ? h('button', { class: 'bt f bl', data: { act: 'default' }, text: 'Make it the default for new plans', onclick: () => { S.typeId = t.id; S.structure.kind = 'prefab'; S.structure.set = t.coat; save(); api.refresh(); toast('New plans start with ' + nameOf(t) + '.'); } }) : null,
        A.state.plan && A.state.plan.solar.structure.kind === 'prefab' ? h('button', { class: 'bt tn bl', data: { act: 'apply' }, onclick: () => applyToPlan(t, api) }, ic('check', 18), 'Apply to this plan') : null,
        h('div', { class: 'sx-two', style: { padding: 0 } },
          h('button', { class: 'bt tn', data: { act: 'copy' }, onclick: () => { const c = copyOf(t); api.close(); setTimeout(() => Q.type(c.id, back), 220); toast('Copied. Change what differs.'); } }, ic('copy', 18), 'Copy as new'),
          h('button', { class: 'bt gy', data: { act: 'share' }, onclick: () => RP.share.file('SuryaX structure ' + nameOf(t).replace(/[^A-Za-z0-9 ._-]/g, '') + '.json', 'application/json', TY.fileOf(t), 'SuryaX structure type: ' + nameOf(t) + '. Open it in SuryaX: App settings, Structures, Add a type from a file.') }, ic('share', 18), 'Share')),
        TY.list(S).length > 1 ? h('button', { class: 'bt rf bl', data: { act: 'delete' }, text: 'Delete this type', onclick: async () => {
          if (!(await confirm({ title: 'Delete ' + nameOf(t) + '?', text: 'Plans made with it keep their copy of it. It is no longer offered for new plans.', yes: 'Delete', danger: true }))) return;
          S.types = TY.list(S).filter((x) => x.id !== t.id);
          if (S.typeId === t.id) { const d = TY.defaultType(S); S.typeId = d.id; S.structure.set = d.coat; }
          save(); api.close();
        } }) : null));
      out.push(cap('Source: ' + ((t.source && t.source.note) || 'not given') + '. Plans made before keep their own copy of the type.'));
      return out;
    } });
  };
  /* the open plan takes this type's numbers (its tables placed again, or kept where they are by hand) */
  function applyToPlan(t, api) {
    const hand = A.state.plan.solar.mode === 'hand';
    api.close();
    A.change((p) => { p.solar.kit = TY.toKit(t); p.solar.structure.set = t.coat; }, { placeAgain: !hand, keepPanels: hand });
    toast(nameOf(t) + ' applied to this plan.');
  }
  /* a new table: rows x columns of panels; its numbers start as the nearest table's */
  function addSet(t, id, api) {
    pick({ back: api, title: 'A new table', sub: 'Two rows of panels in portrait. Its numbers start as the nearest table\'s: change what differs.', options: [2, 3, 4, 5, 6, 7].map((c) => ({ label: K.setName('2x' + c), value: c, on: !!t.sets['2x' + c] })), onPick: (c) => {
      const k = '2x' + c;
      if (t.sets[k]) { setTimeout(() => Q.set(id, k, api), 220); return; }
      const keys = TY.sortSets(t), near = keys.slice().sort((a, b) => Math.abs(K.panelsOfKey(a) - 2 * c) - Math.abs(K.panelsOfKey(b) - 2 * c))[0];
      t.sets[k] = Object.assign(TY.clone(t.sets[near] || TY.ASK_HDG.sets['2x4']), { label: K.setName(k, { short: true }), kw: c, offered: false, unconfirmed: true });
      delete t.sets[k].note;
      save(); api.refresh(); setTimeout(() => Q.set(id, k, api), 220);
    } });
  }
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
    return sheet({ title: 'Supplier and name', sub: () => nameOf(typeOf(id)), tall: true, content: (api) => {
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

  /* a part changed to another profile: the usual sizes of that profile, to be checked */
  function setKind(t, key, kind) {
    const p = t.parts[key];
    if (p && p.kind === kind) return;
    const d = Object.assign({}, PF.SAMPLE[kind]);
    if (p && p.d) for (const L of PF.KINDS[kind].dims) if (p.d[L] > 0 && !(kind === 'hat' && L === 'B')) d[L] = p.d[L];
    if (PF.problems(kind, d).length) Object.assign(d, PF.SAMPLE[kind]);
    t.parts[key] = { kind, d, coat: (p && p.coat) || t.coat, unconfirmed: true };
    if (key === 'purlin' && t.lines) t.lines = null;
  }
  /* ---------- Parts ---------- */
  const partName = (key, line) => (key === 'purlin' && line != null ? 'Purlin, line ' + (line + 1) : TY.PARTS[key].label);
  const partOfType = (t, key, line) => (key === 'purlin' && line != null && t.lines ? t.lines[line] : t.parts[key]);
  Q.part = function (id, key, line, back) {
    let active = null;
    return sheet({ title: partName(key, line), sub: () => { const t = typeOf(id); return t ? nameOf(t) + ' · ' + TY.PARTS[key].what : ''; }, tall: true, onClose: back ? () => back.refresh() : null, content: (api) => {
      const t = typeOf(id);
      if (!t) return [];
      const p = partOfType(t, key, line), kind = p.kind, d = p.d, NM = PF.NAMES[kind], bad = PF.problems(kind, d);
      const missing = PF.KINDS[kind].dims.filter((L) => !(d[L] > 0) && !(kind === 'hat' && L === 'L'));

      const change = (fn) => { fn(); touched(p); save(); };
      const out = [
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
          h('div', { class: 'm' }, h('small', { text: 'Section code, as on the invoice' }), h('b', { text: PF.code(kind, d) }), h('span', { class: 'sx-pill gy', text: PF.KINDS[kind].label }))),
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
            onDone: (x) => { active = null; change(() => { d[L] = Math.round(x * 100) / 100; if (kind === 'hat' && L === 'L' && x > 0 && !d.lip) d.lip = 'up'; }); } });
        });
      });
      out.push(h('div', { class: 'g' }, rows,
        kind === 'hat' ? kv('Lips turned', 'At the ends of the flanges', d.L > 0 ? (d.lip === 'down' ? 'Down' : 'Up') : 'No lips', () => pick({ back: api, title: 'Lips of the hat', options: [['up', 'Up', 'From the ends of the flanges, away from the rafter'], ['down', 'Down', 'Below the flanges'], ['none', 'No lips', 'Plain flanges']].map(([v, l, s]) => ({ label: l, sub: s, value: v, on: v === 'none' ? !(d.L > 0) : d.L > 0 && (d.lip || 'up') === v })), onPick: (v) => change(() => { if (v === 'none') d.L = 0; else { d.lip = v; if (!(d.L > 0)) d.L = 6; } }) }), { data: { row: 'lip' } }) : null,
        kind === 'shs' || kind === 'rhs' ? null : kv('Inside bend radius', d.r != null ? 'Typed' : '1.5 times the thickness, as cold-rolled sections are bent', f1(PF.rIn(d)) + ' mm', () => pad({ back: api, kind: 'num', unit: 'mm', title: 'Inside bend radius (r)', sub: 'Clear gives back 1.5 times the thickness.', value: d.r != null ? d.r : null, min: 0, max: 20, allowEmpty: true, onDone: (x) => change(() => { if (x == null) delete d.r; else d.r = x; }) }), { data: { row: 'r' } })));
      out.push(h('div', { class: 'g', style: { marginTop: '12px' } },
        kv('Coating', coatNote(p.coat) || null, TY.COATS[p.coat] ? TY.COATS[p.coat].label : 'Not given', () => pick({ back: api, title: 'Coating of the ' + partName(key, line).toLowerCase(), options: Object.keys(TY.COATS).map((k) => ({ label: TY.COATS[k].label, value: k, on: p.coat === k })), onPick: (k) => change(() => { p.coat = k; }) }), { data: { row: 'coat' } }),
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
        h('div', { class: 'g', style: { marginTop: '10px' } }, len('l', 'Length', 50, 1000), len('w', 'Width', 50, 1000), len('t', 'Thickness', 2, 40),
          kv('Coating', coatNote(pl.coat) || null, TY.COATS[pl.coat] ? TY.COATS[pl.coat].label : 'Not given', () => pick({ back: api, title: 'Coating of the base plate', options: Object.keys(TY.COATS).map((k) => ({ label: TY.COATS[k].label, value: k, on: pl.coat === k })), onPick: (k) => { pl.coat = k; save(); } }))),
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

  /* ---------- a table ---------- */
  /* 6.14: a table of the type as the 6.12 kit page had it: its frames and bays, its purlin pieces and how they meet
     (one piece, lapped over a frame, spliced end to end), its rear bracing, offered or not */
  Q.set = function (id, key, back) {
    return sheet({ title: K.setName(key), sub: () => nameOf(typeOf(id)), tall: true, onClose: back ? () => back.refresh() : null, content: (api) => {
      const t = typeOf(id), z = t && t.sets[key];
      if (!z) return [cap('This table was deleted.')];
      const S = A.S, kit = TY.toKit(t), P = panelOf(t), ch = (fn) => { fn(); delete z.unconfirmed; save(); };
      const len = (name, sub, get, put, min, max, data) => kv(name, sub, mm(get()), () => pad({ back: api, title: name, sub, value: get(), min, max, onDone: (v) => ch(() => put(Math.round(v))) }), { data: { f: data } });
      const jt = K.jointOf(z), line = K.lineOf(kit, key), span = z.J.reduce((a, b) => a + b, 0);
      return [
        h('div', { class: 'nt mint', data: { geo: 1 } }, h('span', { text: 'Purlin line ' + n0(line) + ', ' + n0((line - span) / 2) + ' past each end frame. ' + K.slots(kit, key, P.W) + ' places for panels ' + n0(P.W) + ' wide.' })),
        lbl('Frames'),
        h('div', { class: 'g' },
          kv('Frames', 'A front column, a back column and a rafter each', String(z.J.length + 1), () => pick({ back: api, title: 'Frames in the table', options: [2, 3, 4, 5].map((n) => ({ label: n + ' frames', sub: (n - 1) + (n === 2 ? ' bay' : ' bays'), value: n, on: z.J.length + 1 === n })), onPick: (n) => ch(() => { while (z.J.length + 1 < n) z.J.push(z.J[z.J.length - 1]); z.J.length = n - 1; }) }), { data: { f: 'frames' } }),
          z.J.map((j, i) => len(z.J.length > 1 ? 'Bay ' + (i + 1) : 'Bay', 'Column to column, centre to centre', () => z.J[i], (v) => { z.J[i] = v; }, 300, 6000, 'J' + i))),
        lbl('Purlins', 'on each of the four lines'),
        h('div', { class: 'g' },
          kv('Pieces on a line', null, String(z.purlin.length), () => pick({ back: api, title: 'Purlin pieces on a line', options: [1, 2, 3, 4].map((n) => ({ label: n === 1 ? 'One piece' : n + ' pieces', value: n, on: z.purlin.length === n })), onPick: (n) => ch(() => { while (z.purlin.length < n) z.purlin.push(z.purlin[z.purlin.length - 1]); z.purlin.length = n; if (n === 1) z.joint = 'one'; else if (K.jointOf(z) === 'one') z.joint = 'lap'; }) }), { data: { f: 'pieces' } }),
          z.purlin.map((L, i) => len(z.purlin.length > 1 ? 'Piece ' + (i + 1) : 'Purlin', 'Its length', () => z.purlin[i], (v) => { z.purlin[i] = v; }, 300, 12000, 'P' + i)),
          z.purlin.length > 1 ? kv('Where two pieces meet', jt === 'lap' ? 'Lapped ' + n0(t.lap) + ' over a frame and bolted (the lap is in Other, on the type\'s page)' : 'A splice plate bolted over the joint; the pieces meet end to end', K.JOINTS[jt], () => pick({ back: api, title: 'Where two pieces meet', options: [['lap', 'Lapped over a frame and bolted, as ASK\'s 8 and 10-panel tables'], ['splice', 'End to end, a splice plate bolted over the joint']].map(([k, sub]) => ({ label: K.JOINTS[k], sub, value: k, on: jt === k })), onPick: (k) => ch(() => { z.joint = k; }) }), { data: { f: 'joint' } }) : null),
        t.build.rear === 'none' ? null : lbl('Rear bracing'),
        t.build.rear === 'none' ? null : h('div', { class: 'g' }, len('Rear bracing', 'Its length, one a bay', () => z.rear, (v) => { z.rear = v; }, 300, 8000, 'rear')),
        h('div', { class: 'g', style: { marginTop: '12px' } },
          swRow('Offered in plans', 'Auto layout and the table cards use it', !!z.offered, () => { ch(() => { z.offered = !z.offered; }); api.refresh(); }, { sw: 'offered' }),
          swRow('On trial', 'To be confirmed by the supplier', !!z.trial, () => { ch(() => { z.trial = !z.trial; }); api.refresh(); }, { sw: 'trial' })),
        z.note ? hint(z.note) : null,
        TY.sortSets(t).length > 1 ? h('div', { class: 'pad', style: { marginTop: '10px' } }, h('button', { class: 'bt rf bl', text: 'Delete this table', onclick: async () => { if (await confirm({ title: 'Delete the ' + K.setName(key, { short: true }) + ' table?', text: 'Plans made with it keep it.', yes: 'Delete', danger: true })) { delete t.sets[key]; save(); api.close(); } } })) : null,
      ];
    } });
  };

  /* ---------- the parts list ---------- */
  Q.partsList = function (id) {
    let key = null;
    return sheet({ title: 'Parts list and weight', sub: () => nameOf(typeOf(id)), tall: true, content: (api) => {
      const t = typeOf(id);
      if (!t) return [];
      const keys = TY.offered(t).length ? TY.offered(t) : TY.sortSets(t);
      if (!key || !t.sets[key]) key = firstKey(t);
      const P = panelOf(t), r = TY.partsList(t, key, P);
      return [
        h('div', { class: 'chips' }, keys.map((k) => h('button', { class: 'chip' + (k === key ? ' on' : ''), text: K.setName(k, { short: true }), onclick: () => { key = k; api.refresh(); } }))),
        h('div', { class: 'g', style: { marginTop: '10px' } }, r.rows.map((x) => kv(x.label, [x.code, x.coat].filter(Boolean).join(' · '), x.len ? x.n + ' × ' + n0(x.len) : String(x.n)))),
        h('div', { class: 'g', style: { marginTop: '12px' } }, kv('Steel', 'Worked out from the sizes, without bolts and anchors', 'About ' + n0(r.kg) + ' kg', null, { vc: 'gold' })),
        hint('Panel bolts counted for ' + 2 * K.across(TY.toKit(t), key, P.W) + ' panels ' + n0(P.W) + ' wide.'),
      ];
    } });
  };

  /* ---------- a new type ---------- */
  /* 6.14: a new type starts as a copy of a type we have; its page then takes what differs */
  Q.start = function (list) {
    const all = TY.list(A.S);
    pick({ back: list, title: 'New structure type', sub: 'It starts as a copy of a type we have. Change what differs on its page.', options: all.map((t) => ({ label: nameOf(t), sub: (t.supplier || '') + ' · ' + TY.setText(t), value: t.id })), onPick: (v) => {
      const c = copyOf(typeOf(v));
      if (list && list.refresh) list.refresh();
      setTimeout(() => Q.type(c.id, list), 220);
    } });
  };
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
      toast(nameOf(t) + ' added' + (TY.ready(t, A.S) ? '.' : ': its page says what to put right.'));
      Q.type(t.id, list);
    };
    inp.click();
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);

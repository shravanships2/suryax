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
  /* 6.14.2 (sixth paper, 2.3): where a number comes from, a mark under its name: gold when it is only read from a
     photo or assumed */
  const mark = (t, path) => { const k = path ? TY.srcOf(t, path) : null; return path ? h('span', { class: 'sx-mk' + (TY.UNSURE[k] || !k ? ' gold' : ''), data: { src: k || 'none' }, text: k ? TY.SRC_SHORT[k] : 'Source not marked' }) : null; };
  const kv = (name, sub, value, fn, o) => h(fn ? 'button' : 'div', { class: 'kv' + (o && o.cls ? ' ' + o.cls : ''), data: o && o.data, onclick: fn || null },
    h('span', { class: 'k' }, name, sub ? h('small', { text: sub }) : null, o && o.mark ? o.mark : null), h('span', { class: 'vv' + (o && o.vc ? ' ' + o.vc : ''), text: value == null ? '' : String(value) }));
  const lrow = (L, name, sub, value, on, miss, fn, mk) => h('button', { class: 'kv' + (on ? ' sx-on' : '') + (miss ? ' sx-miss' : ''), data: { letter: L }, onclick: fn },
    h('span', { class: 'sx-badge', text: L }), h('span', { class: 'k' }, name, sub ? h('small', { text: sub }) : null, mk || null), h('span', { class: 'vv' + (miss ? ' gold' : ''), text: value }));
  const swRow = (name, sub, on, fn, data) => h('button', { class: 'kv', data, onclick: fn }, h('span', { class: 'k' }, name, sub ? h('small', { text: sub }) : null), h('span', { class: 'sx-sw' + (on ? ' on' : '') }));
  /* a number of a type on the pad, with where it comes from: the pad's last line names the source and Change picks
     another. A number typed is kept as Measured unless another source is picked (6.14.2) */
  function numPad(t, path, o) {
    const was = TY.srcOf(t, path);
    let src = was, chosen = false;
    return pad(Object.assign({}, o, {
      hint: o.hint || 'A value entered here is marked Measured. Change sets another source.',
      link: () => ({ text: 'Source: ' + (TY.SRC[chosen ? src : was] || 'not marked'), label: 'Change', run: (api) => pick({ back: api, title: 'Source of this value', options: Object.keys(TY.SRC).map((k) => ({ label: TY.SRC[k], value: k, on: k === (chosen ? src : was) })), onPick: (k) => { src = k; chosen = true; } }) }),
      onDone: (v, info) => { if (chosen) TY.setSrc(t, path, src); else if (info && info.typed && v != null) TY.setSrc(t, path, 'measured'); o.onDone(v, info); },
    }));
  }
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
  /* 6.18.0 (the eleventh paper, section 2): the availability of a type, of a site-cut size and of the column
     extension: In stock and To order are offered in a plan, Not offered is not listed there */
  const STOCK_SUB = { stock: 'Offered in every plan', order: 'Offered in a plan, marked To order', none: 'Not listed in a plan' };
  const stockPill = (k) => h('span', { class: 'sx-pill ' + (k === 'stock' ? 'ok' : k === 'order' ? 'gold' : 'gy'), data: { stock: k }, text: TY.STOCK[k] });
  const stockPick = (back, title, now, onPick) => pick({ back, title, sub: 'A plan offers what is in stock, and what is to order with its mark.', options: Object.keys(TY.STOCK).map((k) => ({ label: TY.STOCK[k], sub: STOCK_SUB[k], value: k, on: now === k })), onPick });
  /* the list: the types by height in the groups Elevated and Low, each product with its coatings together; then the
     site-cut sizes and the column extension with their availability */
  Q.list = function () {
    return sheet({ title: 'Structure types', sub: 'By column height, front × rear. Each plan keeps a copy of its structure type.', tall: true, content: (api) => {
      const S = A.S, def = TY.defaultType(S), out = [];
      const prods = TY.products(S);
      for (const grp of ['elevated', 'low']) {
        const list = prods.filter((x) => x.group === grp);
        if (!list.length) continue;
        const n = list.reduce((a, x) => a + x.types.length, 0);
        out.push(h('div', { class: 'lbl', data: { group: grp } }, h('span', { text: TY.GROUPS[grp] }), h('span', { class: 'a', text: n + (n > 1 ? ' types' : ' type') })));
        out.push(h('div', { class: 'g' }, [].concat(...list.map((x) => x.types.map((t) => typeCard(t, def, api))))));
      }
      const want = typeOf(S.typeId);
      if (want && !TY.ready(want, S)) out.push(h('div', { class: 'nt gold' }, h('span', { html: '<b>' + nameOf(want) + '</b> is incomplete: see its page. New plans use ' + nameOf(def) + ' until it is complete.' })));
      else if (want && TY.stockOf(want) === 'none' && def.id !== want.id) out.push(h('div', { class: 'nt gold' }, h('span', { html: '<b>' + nameOf(want) + '</b> is not offered. New plans use ' + nameOf(def) + '.' })));
      out.push(h('div', { class: 'acts pad', style: { marginTop: '12px' } },
        h('button', { class: 'bt f bl', data: { act: 'new' }, onclick: () => Q.start(api) }, ic('plus', 18), 'New structure type')));
      // the site-cut sizes: cut on site to suit the roof, each with its availability
      out.push(h('div', { class: 'lbl', data: { group: 'sitecut' } }, h('span', { text: TY.GROUPS.sitecut }), h('span', { class: 'a', text: 'Cut on site' })));
      out.push(h('div', { class: 'g' }, RP.solar.STRUCTURES.map((k) => { const now = TY.siteStock(S, k.key); return kv(k.label, TY.columnsText(k.front, k.back), TY.STOCK[now], () => stockPick(api, k.label, now, (v) => { S.siteCut = Object.assign({}, S.siteCut, { [k.key]: v }); save(); }), { data: { cut: k.key, stock: now }, vc: now === 'none' ? 'gy' : '' }); })));
      out.push(lbl('Columns'));
      const ext = TY.extStock(S);
      out.push(h('div', { class: 'g' }, kv('Column extension', 'Columns longer than the kit\'s, for a plan or for one table', TY.STOCK[ext], () => stockPick(api, 'Column extension', ext, (v) => { S.colExt = v; save(); }), { data: { row: 'colext', stock: ext } })));
      // 6.14.2 (fifth paper, 3.9): the structure of new plans, the civil block and the column extension are on one page
      // with the other defaults
      out.push(h('div', { class: 'g', style: { marginTop: '12px' } }, kv('Defaults for new plans', 'Structure, civil block, column extension and other defaults', S.structure.kind === 'prefab' ? nameOf(def) : TY.siteName(S.structure), () => RP.share.settingsPart('defaults'), { data: { row: 'defaults' } })));
      return out;
    } });
  };
  function typeCard(t, def, api) {
    const S = A.S, ok = TY.ready(t, S), col = t.parts.column, f = t.frame || {}, filled = !TY.missing(t).steel, st = TY.stockOf(t);
    const pic = filled ? SA.picture(col.kind, col.d, col.coat, { w: 192, h: 132 }) : null;
    return h('button', { class: 'sx-type', data: { type: t.id }, onclick: () => Q.type(t.id, api) },
      pic ? h('img', { src: pic }) : h('div', { class: 'ph' }),
      h('div', { class: 'm' }, h('b', { text: nameOf(t) }), f.colFront > 0 && f.colBack > 0 ? h('small', { text: TY.columnsText(f.colFront, f.colBack) }) : null, h('small', { text: filled ? 'Column section ' + PF.code(col.kind, col.d) : TY.sourceLine(t, S).text }), h('small', { text: TY.setText(t) }),
        h('div', {}, stockPill(st), ok ? null : h('span', { class: 'sx-pill gold', text: 'Issues to resolve' }), S.structure.kind === 'prefab' && def.id === t.id ? h('span', { class: 'sx-pill gy', text: 'Default' }) : null)),
      h('span', { class: 'chv', html: icon('chev', 18) }));
  }

  /* ---------- a type's page ---------- */
  /* 6.14 (Bharat, 11 Dec): one simple page a type, as the Structure kit page of 6.12. 6.14.2 (sixth paper, 2.3; fifth
     paper, 3.8): the parts list of each table first, the column distances seen from above, the frame, the steel as a
     table with its sections, the tables, the rest; a mark of where each number comes from, and one line under the
     name: complete, what is still to measure, or what is still to fill */
  const firstKey = (t) => { const on = TY.offered(t); return on.includes('2x4') ? '2x4' : on[0] || TY.sortSets(t)[0]; };
  const panelOf = (t) => { const S = A.S; return { L: S.panel.L, W: S.panel.W, T: S.panel.T || 35 }; };
  /* PM Surya Ghar's list of materials for the mounting structure (MNRE): hot dip galvanised, ZAM and aluminium. 6.14.2
     (Bharat, 11 Dec, 18:53: "galvulume purlins are allowed so yeah don't disable it"): galvalume without a note */
  const PMSG = { hdg: true, zam: true, alu: true, galvalume: true };
  const coatNote = (k) => (PMSG[k] ? '' : 'Not on the PM Surya Ghar list of structure materials (hot dip galvanised, ZAM, aluminium). For information only.');
  const sizesText = (p) => (PF.KINDS[p.kind] ? PF.KINDS[p.kind].dims.filter((L) => p.d && p.d[L] > 0).map((L) => L + ' ' + (L === 't' ? f1(p.d[L]) : n0(p.d[L]))).join(' · ') : '') || 'Sizes not filled';
  /* a row of the Steel table: the section small, its code and coating, its sizes, its weight a metre */
  const steelRow = (t, key, api, id) => {
    const p = t.parts[key], c = TY.COATS[p.coat] ? TY.COATS[p.coat].short : 'Coating not given', full = filledPart(p), bad = full ? PF.problems(p.kind, p.d) : [];
    const unsure = PF.KINDS[p.kind] && PF.KINDS[p.kind].dims.some((L) => TY.UNSURE[TY.srcOf(t, 'parts.' + key + '.d.' + L)]);
    return h('button', { class: 'sx-row' + (full && !bad.length ? '' : ' miss'), data: { part: key }, onclick: () => Q.part(id, key, null, api) },
      h('span', { class: 'sec', html: SA.section(p.kind, p.d, { mini: true, w: 46, h: 46, fill: p.coat }) }),
      h('span', { class: 'm' }, h('b', {}, TY.PARTS[key].label, h('em', { text: ' ' + (full ? PF.code(p.kind, p.d) : PF.KINDS[p.kind] ? PF.KINDS[p.kind].label : '') })), h('small', { text: sizesText(p) }), h('small', { class: unsure ? 'gold' : '', text: c + (coatNote(p.coat) ? ' · not on the PM Surya Ghar list' : '') + (unsure ? ' · size to be measured' : '') })),
      h('span', { class: 'kg num', text: full && !bad.length ? PF.kgm(p.kind, p.d).toFixed(2) : '' }, full && !bad.length ? h('small', { text: 'kg/m' }) : null));
  };
  const plateRow = (t, api, id) => {
    const pl = t.plate, an = t.anchors, full = pl.l > 0 && pl.w > 0 && pl.t > 0, unsure = TY.UNSURE[TY.srcOf(t, 'anchors.n')] || ['l', 'w', 't'].some((k) => TY.UNSURE[TY.srcOf(t, 'plate.' + k)]);
    return h('button', { class: 'sx-row' + (full ? '' : ' miss'), data: { part: 'plate' }, onclick: () => Q.plate(id, api) },
      h('span', { class: 'sec', html: '<svg xmlns="http://www.w3.org/2000/svg" width="46" height="46" viewBox="0 0 46 46"><rect x="5" y="5" width="36" height="36" rx="2" fill="#D8DDE2" stroke="#4E555C"/>' + (an.n >= 4 ? [[12, 12], [34, 12], [34, 34], [12, 34]] : [[12, 23], [34, 23]]).map(([x, y]) => '<circle cx="' + x + '" cy="' + y + '" r="3" fill="#fff" stroke="#4E555C"/>').join('') + '</svg>' }),
      h('span', { class: 'm' }, h('b', {}, 'Base plate', h('em', { text: full ? ' ' + n0(pl.l) + ' × ' + n0(pl.w) + ' × ' + f1(pl.t) : '' })), h('small', { text: an.n + ' ' + (TY.ANCHOR[an.kind] || 'anchors').toLowerCase() + ' a plate' }), h('small', { class: unsure ? 'gold' : '', text: (TY.COATS[pl.coat] || TY.COATS.hdg).short + (unsure ? ' · value to be measured' : '') })),
      h('span', { class: 'kg num', text: full ? f1((pl.l * pl.w * pl.t * PF.STEEL) / 1e9) : '' }, full ? h('small', { text: 'kg each' }) : null));
  };
  const filledPart = (p) => !!(p && PF.KINDS[p.kind] && PF.KINDS[p.kind].dims.every((L) => (p.d && p.d[L] > 0) || (p.kind === 'hat' && L === 'L')));
  const jointWord = (t, z) => { const j = K.jointOf(z); return j === 'lap' ? 'lapped ' + n0(t.lap) + ' over a frame' : j === 'splice' ? 'spliced end to end' : 'one piece'; };
  const setSub = (t, k) => { const z = t.sets[k]; return (z.J.length + 1) + ' frames · bays ' + z.J.map(n0).join(' + ') + ' · purlin ' + z.purlin.map(n0).join(' + ') + ', ' + jointWord(t, z) + (t.build.rear === 'none' ? '' : ' · rear bracing ' + n0(z.rear)); };
  const lenOr = (v) => (v != null && isFinite(v) ? mm(v) : 'Not filled');
  /* what a frame span would make, before it is kept: the tilt and the height of the glass */
  function tiltWith(t, A0) {
    const f = t.frame;
    if (!(A0 > 0) || !(f.colBack > f.colFront)) return '';
    const tilt = (Math.atan2(f.colBack - f.colFront, A0) * 180) / Math.PI;
    let more = '';
    try { const x = TY.clone(t); x.frame.A = A0; const k = firstKey(x), g = k ? K.geom(TY.toKit(x), k, panelOf(x), A.S.structure.civil, 0) : null; if (g) more = ', the glass ' + n0(g.lowEdge) + ' to ' + n0(g.topEdge) + ' mm above the roof'; } catch (e) { /* the tilt alone */ }
    return 'Tilt ' + tilt.toFixed(2) + '°' + more;
  }
  /* ---------- 6.16.0: the column spacing, typed on a drawing ---------- */
  /* Bharat, 22 Dec 2026: "i have to update the measurements of the structure like don't use my terms use proper terms ...
     when there are 6 pillars then we have a pair more so yeah with same distance ... for now keep the ask one ... in
     settings i can change them easily and with picture in settings to pu the values and these tables are for both zam and
     hot dip". The trade's terms: frame span (front column to rear column), bay spacing (frame to frame; the same on the
     front and on the rear columns, the frames stand parallel), diagonal (worked out: it shows the marking is square).
     sp: { show (the table), each (every bay a number of its own), link (the other types with the same numbers change too) } */
  const evenBays = (J) => J.every((j) => Math.abs(j - J[0]) < 0.5);
  const columnsOf = (z) => 2 * (z.J.length + 1);
  const others = (t, key) => TY.list(A.S).filter((x) => x.id !== t.id && x.sets && x.sets[key] && x.sets[key].J.length === t.sets[key].J.length);
  const sameSpacing = (a, b, key) => a.frame.A === b.frame.A && JSON.stringify(a.sets[key].J) === JSON.stringify(b.sets[key].J);
  const pastOf = (t, z) => (z.purlin.reduce((a, b) => a + b, 0) - (K.jointOf(z) === 'lap' ? (z.purlin.length - 1) * t.lap : 0) - z.J.reduce((a, b) => a + b, 0)) / 2;
  function spacing(t, sp, api) {
    const key = sp.show, z = key ? t.sets[key] : null, f = t.frame, keys = TY.sortSets(t), out = [];
    if (keys.length > 1) out.push(h('div', { class: 'chips' }, keys.map((k) => h('button', { class: 'chip' + (k === key ? ' on' : ''), data: { cols: k }, text: K.setName(k, { short: true }), onclick: () => { sp.show = k; api.refresh(); } }))));
    if (!z) return out.concat([cap('This type has no table.')]);
    const c = TY.columns(t, key), many = z.J.length > 1, both = many && !sp.each && evenBays(z.J), twins = others(t, key).filter((x) => sameSpacing(t, x, key));
    // the types that take a change with this one
    const group = () => [t].concat(sp.link ? twins : []);
    const keep = (path) => { for (const x of group()) if (x !== t) TY.setSrc(x, path, TY.srcOf(t, path)); delete f.unconfirmed; delete z.unconfirmed; save(); api.refresh(); };
    const draw = (o) => SA.columns(o && o.c ? o.c : c, Object.assign({ w: 340, h: 262, both }, o || {}));
    const trial = (fn) => { const x = TY.clone(t); fn(x); return TY.columns(x, key); };
    const edit = {
      fb: () => numPad(t, 'frame.A', { back: api, title: 'Frame span', sub: 'Front column to rear column, centre to centre. Every table of the type.', value: f.A, min: 300, max: 8000, live: (v) => tiltWith(t, v), art: (v) => draw({ small: true, h: 196, active: 'fb', c: v >= 300 ? trial((x) => { x.frame.A = v; }) : c }), onDone: (v) => { const g = group(); for (const x of g) x.frame.A = Math.round(v); keep('frame.A'); } }),
    };
    z.J.forEach((j, i) => { edit['ff' + i] = () => numPad(t, 'sets.' + key + '.J.' + i, { back: api, title: both ? 'Bay spacing' : 'Bay spacing, bay ' + (i + 1), sub: 'Frame to frame, centre to centre. ' + K.setName(key, { short: true }) + ' table' + (both ? ', every bay' : '') + '.', value: j, min: 300, max: 8000,
      art: (v) => draw({ small: true, h: 196, active: 'ff' + i, c: v >= 300 ? trial((x) => { x.sets[key].J = x.sets[key].J.map((q, n) => (both || n === i ? v : q)); }) : c }),
      onDone: (v) => { const g = group(); for (const x of g) x.sets[key].J = x.sets[key].J.map((q, n) => (both || n === i ? Math.round(v) : q)); if (both) z.J.forEach((q, n) => TY.setSrc(t, 'sets.' + key + '.J.' + n, TY.srcOf(t, 'sets.' + key + '.J.' + i))); keep('sets.' + key + '.J.' + i); } }); });
    c.bays.forEach((b, i) => { edit['d' + i] = () => pad({ back: api, title: 'Diagonal' + (many ? ', bay ' + (i + 1) : ''), sub: 'F' + (i + 1) + ' to R' + (i + 2) + ', as measured on a built table. Calculated: ' + n0(b.diag) + '.', value: b.meas || b.diag, min: 300, max: 12000, clear: b.meas ? { label: 'No measured diagonal', run: () => { z.diag = (z.diag || []).slice(); z.diag[i] = 0; save(); api.refresh(); } } : null, onDone: (v) => { z.diag = (z.diag || []).slice(); z.diag[i] = Math.round(v); save(); api.refresh(); } }); });
    const art = h('div', { class: 'sx-art', data: { art: 'columns' } }, h('div', { html: draw({ edit: true }) }));
    art.addEventListener('click', (e) => { const q = e.target.closest && e.target.closest('[data-edit]'); if (q && edit[q.dataset.edit]) edit[q.dataset.edit](); });
    out.push(art);
    out.push(h('p', { class: 'hint', style: { marginBottom: '8px' }, text: columnsOf(z) + ' columns in ' + (z.J.length + 1) + ' frames. Tap a value to edit it.' }));
    // what a new bay asks of the purlins and the rear bracing, with the length that keeps the set as it was
    const d0 = TY.DEFAULTS.find((x) => x.id === t.id), r = d0 && d0.sets[key], past = pastOf(t, z), nz = (text, bad, label, fn, k) => h('div', { class: 'nt ' + (bad ? 'red' : 'gold'), data: { note: k } }, h('span', { text }), label ? h('button', { class: 'bt sm tn', data: { fix: k }, text: label, onclick: () => { for (const x of group()) fn(x.sets[key]); save(); api.refresh(); } }) : null);
    if (r) {
      const was = pastOf(d0, r), n = z.purlin.length, L = Math.round((z.J.reduce((a, b) => a + b, 0) + 2 * was + (K.jointOf(z) === 'lap' ? (n - 1) * t.lap : 0)) / n);
      if (Math.abs(past - was) > 10) out.push(nz(past < 40 ? 'The purlins ' + (past < 0 ? 'end ' + n0(-past) + ' mm short of' : 'extend only ' + n0(past) + ' mm over') + ' the end columns with these bays.' : 'The purlins now extend past the end columns by ' + n0(past) + ' mm (' + n0(was) + ' on the supplier\'s set).', past < 40, 'Set the purlins to ' + n0(L) + ' mm', (q) => { q.purlin = q.purlin.map(() => L); }, 'purlin'));
      const hole = 2 * (f.rearHole || 0), fall = Math.sqrt(Math.max(0, (r.rear - hole) ** 2 - r.J[0] ** 2)), wide = Math.max(...z.J), R2 = Math.round(Math.sqrt(wide * wide + fall * fall) + hole);
      if (t.build.rear !== 'none' && Math.abs(R2 - z.rear) > 15) out.push(nz(z.rear - hole < wide ? 'The rear bracing, ' + n0(z.rear) + ' mm, is shorter than the bay.' : 'The rear bracing of ' + n0(z.rear) + ' mm was cut for a bay of ' + n0(r.J[0]) + '.', z.rear - hole < wide, 'Set it to ' + n0(R2) + ' mm', (q) => { q.rear = R2; }, 'rear'));
    }
    const rows = [kv('Frame span', 'Front to rear column, F1 to R1. ' + (c.tilt != null ? 'Tilt ' + c.tilt.toFixed(2) + '\u00b0. ' : '') + 'Every table of the type', lenOr(f.A), edit.fb, { data: { f: 'A' }, mark: mark(t, 'frame.A'), vc: f.A > 0 ? '' : 'gold' })];
    if (both || !many) rows.push(kv('Bay spacing', both ? 'Frame to frame, F1 to F2 and F2 to F3. The same between the rear columns' : 'Frame to frame, F1 to F2. The same between the rear columns', lenOr(z.J[0]), edit.ff0, { data: { f: 'J0' }, mark: mark(t, 'sets.' + key + '.J.0') }));
    else z.J.forEach((j, i) => rows.push(kv('Bay spacing, bay ' + (i + 1), 'F' + (i + 1) + ' to F' + (i + 2) + ', and R' + (i + 1) + ' to R' + (i + 2), lenOr(j), edit['ff' + i], { data: { f: 'J' + i }, mark: mark(t, 'sets.' + key + '.J.' + i) })));
    c.bays.forEach((b, i) => { if (both && i && !b.meas && !c.bays[0].meas) return; rows.push(kv('Diagonal' + (many && !both ? ', bay ' + (i + 1) : ''), 'F' + (i + 1) + ' to R' + (i + 2) + (b.meas ? '. Measured ' + n0(b.meas) + (b.agrees ? ': agrees' : ': ' + n0(Math.abs(b.off)) + (b.off > 0 ? ' longer' : ' shorter') + '. Check the frame span and the bay spacing') : '. Calculated: confirms that the marking is square'), b.diag != null ? mm(b.diag) : 'Not filled', edit['d' + i], { data: { f: 'd' + i }, cls: b.agrees === false ? 'warn' : '', vc: b.agrees === false ? 'gold' : 'k' })); });
    if (many && (evenBays(z.J) || sp.each)) rows.push(swRow('Individual bay spacing', both ? 'All bays have the same spacing' : 'One value per bay', !both, () => { if (sp.each && !evenBays(z.J)) { toast('The bays have different spacings. Set them equal first.'); return; } sp.each = !sp.each; api.refresh(); }, { f: 'each' }));
    out.push(h('div', { class: 'g' }, rows));
    // the other types (hot dip and ZAM) with this table: the same numbers, or a copy
    const rest = others(t, key).filter((x) => !twins.includes(x));
    if (twins.length || rest.length) out.push(h('div', { class: 'g', style: { marginTop: '10px' } },
      twins.length ? swRow('Same in ' + twins.map(nameOf).join(' and '), sp.link ? 'A change here applies to ' + (twins.length > 1 ? 'each of them' : 'both types') : 'A change here applies only to ' + nameOf(t), sp.link, () => { sp.link = !sp.link; api.refresh(); }, { f: 'link' }) : null,
      rest.map((x) => kv('Copy to ' + nameOf(x), 'There: frame span ' + n0(x.frame.A) + ', bays ' + x.sets[key].J.map(n0).join(' + '), 'Copy', () => { x.frame.A = f.A; Object.assign(x.sets[key], { J: z.J.slice(), purlin: z.purlin.slice(), rear: z.rear }); save(); api.refresh(); toast('Copied to ' + nameOf(x) + '.'); }, { data: { copyto: x.id } }))));
    return out;
  }
  /* App settings, Column spacing: the same drawing by itself, for hot dip and ZAM together */
  Q.spacing = function (typeId) {
    let id = typeId || TY.defaultType(A.S).id;
    const sp = { show: null, each: false, link: true };
    return sheet({ title: 'Column spacing', sub: 'Columns of each table, centre to centre, in plan view.', tall: true, content: (api) => {
      const all = TY.list(A.S).filter((x) => TY.sortSets(x).length), t = all.find((x) => x.id === id) || all[0];
      if (!t) return [cap('No structure type has a table.')];
      id = t.id;
      if (!sp.show || !t.sets[sp.show]) sp.show = t.sets['2x4'] ? '2x4' : TY.sortSets(t)[0];
      const bad = TY.checks(t, A.S).filter((q) => q.state === 'bad'), d0 = TY.DEFAULTS.find((x) => x.id === t.id), key = sp.show;
      const changed = d0 && d0.sets[key] && (d0.frame.A !== t.frame.A || JSON.stringify([d0.sets[key].J, d0.sets[key].purlin, d0.sets[key].rear]) !== JSON.stringify([t.sets[key].J, t.sets[key].purlin, t.sets[key].rear]));
      return [
        all.length > 1 ? h('div', { class: 'chips' }, all.map((x) => h('button', { class: 'chip' + (x.id === id ? ' on' : ''), data: { coat: x.id }, text: nameOf(x), onclick: () => { id = x.id; api.refresh(); } }))) : null,
        spacing(t, sp, api),
        bad.map((q) => h('div', { class: 'nt red', data: { bad: q.id } }, h('span', { html: '<b>' + q.title + ':</b> ' + (q.sub || q.value) }))),
        // 6.17.5: the supplier's values, not confirmed for the company yet: Pending setup of App settings lists them
        // until they are changed here or confirmed as they are
        !changed && !A.S.spacingOk && TY.defaultType(A.S).id === t.id && d0 ? h('div', { class: 'pad', style: { marginTop: '10px' } }, h('button', { class: 'bt tn bl', data: { act: 'confirm' }, text: 'Confirm ' + (t.short || 'the supplier') + '\'s values', onclick: () => { A.S.spacingOk = true; A.saveSettings(); toast('Column spacing confirmed.'); api.refresh(); } })) : null,
        changed ? h('div', { class: 'pad', style: { marginTop: '10px' } }, h('button', { class: 'bt gy bl', data: { act: 'supplier' }, text: 'Restore ' + (t.short || 'the supplier') + '\'s values', onclick: async () => {
          if (!(await confirm({ title: 'Restore ' + (t.short || 'the supplier') + '\'s values?', text: 'Frame span, bay spacing, purlins and rear bracing of the ' + K.setName(key, { short: true }) + ' table' + (sp.link ? ', in every type with the same values' : '') + '.', yes: 'Restore defaults' }))) return;
          for (const x of [t].concat(sp.link ? others(t, key).filter((q) => sameSpacing(t, q, key)) : [])) { const d = TY.DEFAULTS.find((q) => q.id === x.id); if (!d || !d.sets[key]) continue; x.frame.A = d.frame.A; Object.assign(x.sets[key], { J: d.sets[key].J.slice(), purlin: d.sets[key].purlin.slice(), rear: d.sets[key].rear }); for (const p of Object.keys(x.src || {})) if (p === 'frame.A' || p.startsWith('sets.' + key + '.J')) delete x.src[p]; Object.assign(x.src, d.src['frame.A'] ? { 'frame.A': d.src['frame.A'] } : {}, d.src['sets.' + key + '.J'] ? { ['sets.' + key + '.J']: d.src['sets.' + key + '.J'] } : {}); }
          save(); api.refresh();
        } })) : null,
        h('div', { class: 'g', style: { marginTop: '12px' } }, kv('Structure type', 'Frame, steel, tables and parts lists', nameOf(t), () => Q.type(t.id, api), { data: { row: 'type' } })),
        cap('New plans use these values. Existing plans keep their settings: Solar, Structure, Apply the current type.'),
      ];
    } });
  };
  Q.type = function (id, back) {
    const sp = { show: null, each: false, link: false };
    return sheet({ title: nameOf(typeOf(id) || TY.ASK_HDG), sub: () => { const t = typeOf(id); return t ? (t.supplier || 'Supplier not named') + ' · prefabricated kit' + (t.frame && t.frame.colFront > 0 ? ' · ' + TY.GROUPS[TY.groupOf(t.frame.colFront)].toLowerCase() : '') : ''; }, tall: true, onClose: back && back.refresh ? () => back.refresh() : null, content: (api) => {
      const t = typeOf(id);
      if (!t) return [cap('This type has been removed from App settings.')];
      const h2 = api.el.querySelector('.sheet-head h2');
      if (h2) h2.textContent = nameOf(t);
      const S = A.S, f = t.frame, def = TY.defaultType(S), isDef = S.structure.kind === 'prefab' && def.id === t.id, ok = TY.ready(t, S);
      const miss = TY.missing(t), filled = !miss.frame && !miss.distances && !miss.steel, line = TY.sourceLine(t, S);
      const key = firstKey(t), P = panelOf(t);
      let g = null;
      try { g = filled && key ? K.geom(TY.toKit(t), key, P, S.structure.civil, 0) : null; } catch (e) { g = null; }
      const done = () => { delete f.unconfirmed; save(); api.refresh(); };
      const num = (name, sub, path, get, put, min, max, data, o) => kv(name, sub, lenOr(get()), () => numPad(t, path, Object.assign({ back: api, title: name, sub, value: get(), min, max, onDone: (v) => { put(Math.round(v)); done(); } }, o || {})), { data: { f: data }, mark: mark(t, path), vc: get() != null && isFinite(get()) ? '' : 'gold' });
      const out = [h('div', { class: 'sx-pills' },
        stockPill(TY.stockOf(t)),
        isDef ? h('span', { class: 'sx-pill gold', text: 'Default for new plans' }) : null,
        ok ? null : h('span', { class: 'sx-pill gold', text: 'Issues to resolve' }),
        h('span', { class: 'sx-pill gy', text: (TY.FROM[t.source && t.source.from] || 'Source not given') + (t.source && t.source.date ? ', ' + t.source.date : '') }))];
      out.push(h('div', { class: 'nt ' + (line.state === 'ok' ? 'mint' : line.state === 'bad' ? 'red' : 'gold'), data: { src: line.state } }, h('span', { text: line.text })));
      if (g) out.push(h('div', { class: 'nt mint', data: { geo: 1 } }, h('span', { text: 'With the ' + (S.panel.watt || '') + ' W panel: tilt ' + g.tiltDeg.toFixed(1) + '°, the glass ' + n0(g.lowEdge) + ' to ' + n0(g.topEdge) + ' mm above the roof, ' + n0(g.pastFront) + ' mm past the front columns.' + (g.bad ? ' ' + g.bad + '.' : '') })));
      // what keeps the type from being used, a line each; what is still to fill is said once, above
      const bad = TY.checks(t, S).filter((c) => c.state === 'bad' && !(line.state === 'bad' && ['frame', 'parts', 'sets'].includes(c.id)));
      for (const c of bad) out.push(h('div', { class: 'nt red', data: { bad: c.id } }, h('span', { html: '<b>' + c.title + ':</b> ' + (c.sub || c.value) })));
      if (!ok) out.push(cap('New plans take ' + nameOf(def) + ' until this is resolved.'));
      // the parts list, a table a row
      if (filled && TY.offered(t).length) {
        out.push(lbl('Parts list', 'a table, with the bolts'));
        out.push(h('div', { class: 'g' }, TY.offered(t).map((k) => { const m = TY.summary(t, k, P); return kv(K.setName(k), m.steel + ' steel parts · ' + m.plates + ' base plates · ' + m.anchors + ' anchors · ' + m.bolts + ' bolts', n0(m.kg) + ' kg', () => Q.partsList(id, k), { data: { list: k } }); })));
      }
      // the column spacing, seen from above, typed on the drawing (6.16.0)
      const keys = TY.sortSets(t);
      if (!sp.show || !t.sets[sp.show]) sp.show = key;
      out.push(lbl('Column spacing', 'plan view'));
      out.push(...spacing(t, sp, api));
      out.push(lbl('Frame', 'one frame, side view'));
      out.push(h('div', { class: 'g' },
        num('Front column', 'Length, from its base plate', 'frame.colFront', () => f.colFront, (v) => { f.colFront = v; }, 300, 6000, 'colFront'),
        num('Rear column', 'Length, from its base plate', 'frame.colBack', () => f.colBack, (v) => { f.colBack = v; }, 300, 8000, 'colBack'),
        num('Rafter length', null, 'frame.rafter', () => f.rafter, (v) => { f.rafter = v; }, 500, 12000, 'rafter'),
        num('Rafter before the front column', 'Low end to the front column, along the rafter', 'frame.D', () => f.D, (v) => { f.D = v; }, 0, 4000, 'D'),
        num('Rafter top above the column top', null, 'frame.seat', () => f.seat, (v) => { f.seat = v; }, 0, 400, 'seat'),
        f.E.map((e, i) => num('Purlin line ' + (i + 1), i === 0 ? 'From the low end of the rafter, along it. Row 1 on lines 1 and 2, row 2 on 3 and 4' : null, 'frame.E.' + i, () => f.E[i], (v) => { f.E[i] = v; }, 0, f.rafter || 12000, 'E' + i)),
        t.build.side === 'none' ? null : num('Side bracing, down the rear column', 'From the column top to its lower bolt', 'frame.side.colDown', () => f.side.colDown, (v) => { f.side.colDown = v; }, 0, f.colBack || 8000, 'colDown'),
        t.build.side === 'none' ? null : num('Side bracing, along the rafter', 'From the rear column to its upper bolt', 'frame.side.rafterBack', () => f.side.rafterBack, (v) => { f.side.rafterBack = v; }, 0, f.rafter || 12000, 'rafterBack')));
      out.push(lbl('Steel', 'section · sizes · coating · kg/m'));
      out.push(h('div', { class: 'g sx-steel' }, ['column', 'rafter', 'purlin'].concat(t.build.side === 'none' ? [] : ['side'], t.build.rear === 'none' ? [] : ['rear']).map((k) => steelRow(t, k, api, id)), plateRow(t, api, id)));
      out.push(lbl('Tables', 'named by their panels'));
      out.push(h('div', { class: 'g' }, keys.map((k) => kv(K.setName(k), setSub(t, k), t.sets[k].offered ? (t.sets[k].trial ? 'On trial' : 'Offered') : t.sets[k].trial ? 'On trial, off' : 'Off', () => Q.set(id, k, api), { data: { set: k }, cls: t.sets[k].offered ? '' : 'off', mark: mark(t, 'sets.' + k) }))),
        h('div', { class: 'acts pad' }, h('button', { class: 'bt tn bl', data: { act: 'addset' }, onclick: () => addSet(t, id, api) }, ic('plus', 18), 'Add a table')));
      out.push(lbl('Other'));
      const stk = TY.stockOf(t);
      out.push(h('div', { class: 'g' },
        kv('Availability', STOCK_SUB[stk], TY.STOCK[stk], () => stockPick(api, 'Availability', stk, (v) => { t.stock = v; save(); }), { data: { f: 'stock', stock: stk } }),
        kv('Panel gap, side by side', null, mm(t.gap), () => numPad(t, 'gap', { back: api, title: 'Panel gap, side by side', value: t.gap, min: 0, max: 200, onDone: (v) => { t.gap = Math.round(v); save(); api.refresh(); } }), { data: { f: 'gap' }, mark: mark(t, 'gap') }),
        kv('Lap of two purlins', 'Over a frame where a line is lapped, and where two sets are joined into one table', mm(t.lap), () => numPad(t, 'lap', { back: api, title: 'Lap of two purlins', value: t.lap, min: 0, max: 1200, onDone: (v) => { t.lap = Math.round(v); save(); api.refresh(); } }), { data: { f: 'lap' }, mark: mark(t, 'lap') }),
        kv('Panels fixed by', null, TY.FIX[t.build.fix], () => pick({ back: api, title: 'Panels fixed by', options: Object.keys(TY.FIX).map((k) => ({ label: TY.FIX[k], value: k, on: t.build.fix === k })), onPick: (k) => { t.build.fix = k; save(); } }), { data: { f: 'fix' } }),
        kv('Foot of a column', null, TY.FOOT[t.build.foot], () => pick({ back: api, title: 'Foot of a column', options: Object.keys(TY.FOOT).map((k) => ({ label: TY.FOOT[k], value: k, on: t.build.foot === k })), onPick: (k) => { t.build.foot = k; save(); } }), { data: { f: 'foot' } }),
        kv('Bolts', t.bolts.grade || '', (t.bolts.frame || 'M10') + ' and ' + (t.bolts.panel || 'M8'), () => Q.bolts(id, api), { data: { f: 'bolts' } }),
        kv('Supplier and name', null, (t.supplier || 'Not named') + ' · ' + nameOf(t), () => Q.basics(id), { data: { f: 'basics' } })));
      out.push(h('div', { class: 'acts pad', style: { marginTop: '14px' } },
        ok && !isDef && stk !== 'none' ? h('button', { class: 'bt f bl', data: { act: 'default' }, text: 'Set as default for new plans', onclick: () => { S.typeId = t.id; S.structure.kind = 'prefab'; S.structure.set = t.coat; save(); api.refresh(); toast('Default for new plans: ' + nameOf(t) + '.'); } }) : null,
        ok && A.state.plan && A.state.plan.solar.structure.kind === 'prefab' ? h('button', { class: 'bt tn bl', data: { act: 'apply' }, onclick: () => applyToPlan(t, api) }, ic('check', 18), 'Apply to this plan') : null,
        h('div', { class: 'sx-two', style: { padding: 0 } },
          h('button', { class: 'bt tn', data: { act: 'copy' }, onclick: () => { const c2 = copyOf(t); api.close(); setTimeout(() => Q.type(c2.id, back), 220); toast('Copied. Edit the values that differ.'); } }, ic('copy', 18), 'Copy as new'),
          h('button', { class: 'bt gy', data: { act: 'share' }, onclick: () => RP.share.file('SuryaX structure ' + nameOf(t).replace(/×/g, 'x').replace(/[^A-Za-z0-9 ._-]/g, '').replace(/\s+/g, ' ').trim() + '.json', 'application/json', TY.fileOf(t), 'SuryaX structure type: ' + nameOf(t) + '. Open it in SuryaX: App settings, Structure types, New structure type, From a file.') }, ic('share', 18), 'Share')),
        TY.list(S).length > 1 ? h('button', { class: 'bt rf bl', data: { act: 'delete' }, text: 'Delete this type', onclick: async () => {
          if (!(await confirm({ title: 'Delete ' + nameOf(t) + '?', text: 'Existing plans keep their copy of it. It is no longer available for new plans.', yes: 'Delete', danger: true }))) return;
          S.types = TY.list(S).filter((x) => x.id !== t.id);
          if (S.typeId === t.id) { const d = TY.defaultType(S); S.typeId = d.id; S.structure.set = d.coat; }
          save(); api.close();
        } }) : null));
      out.push(cap('Source: ' + ((t.source && t.source.note) || 'not given') + '. Existing plans keep their copy of the type.'));
      return out;
    } });
  };
  /* the open plan takes this type's numbers: the tables the app placed are laid out again, a locked table stays */
  function applyToPlan(t, api) {
    api.close();
    A.change((p) => { p.solar.kit = TY.toKit(t); p.solar.structure.set = t.coat; delete p.solar.sets; }, { placeAgain: true });
    toast(nameOf(t) + ' applied to this plan');
  }
  /* a new table: rows x columns of panels; its numbers start as the nearest table's */
  function addSet(t, id, api) {
    pick({ back: api, title: 'A new table', sub: 'Two rows of panels in portrait. Starts with the values of the nearest table: edit those that differ.', options: [2, 3, 4, 5, 6, 7].map((c) => ({ label: K.setName('2x' + c), value: c, on: !!t.sets['2x' + c] })), onPick: (c) => {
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
          kv('Name', t.named ? 'Entered' : 'Generated from the supplier, the column heights and the coating', nameOf(t), () => textSheet({ back: api, title: 'Name of the type', sub: 'As used with the supplier. Generated name: ' + TY.madeName(t) + '.', value: nameOf(t), alt: t.named ? { label: 'Use the generated name: ' + TY.madeName(t), run: () => { t.named = false; t.name = TY.madeName(t); save(); api.refresh(); } } : null, onDone: (v) => { if (!v) return; t.name = v; t.named = v !== TY.madeName(t); save(); } }))),
        lbl('Source of the values'),
        h('div', { class: 'g' }, kv('Values taken from', null, TY.FROM[t.source && t.source.from] || 'Not given', () => pick({ back: api, title: 'Values taken from', options: Object.keys(TY.FROM).map((k) => ({ label: TY.FROM[k], value: k, on: (t.source || {}).from === k })), onPick: (k) => { t.source = Object.assign({}, t.source, { from: k }); save(); } }))),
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
      const p = partOfType(t, key, line), kind = p.kind, d = p.d, NM = PF.NAMES[kind], bad = filledPart(p) ? PF.problems(kind, d) : [];
      const missing = PF.KINDS[kind].dims.filter((L) => !(d[L] > 0) && !(kind === 'hat' && L === 'L'));
      const base = 'parts.' + key + (line != null && t.lines ? '.line' + line : '') + '.d.';
      // 6.14.2 (sixth paper, 2.3): the section to scale with its letters, beside the cells; a size that cannot be in red
      const art = (dd, L) => SA.section(kind, dd, { w: 340, h: 214, active: L, fill: p.coat, missing: PF.KINDS[kind].dims.filter((x) => !(dd[x] > 0) && !(kind === 'hat' && x === 'L')), bad: filledPart({ kind, d: dd }) ? PF.problems(kind, dd).map((b) => b.L) : [] });
      const change = (fn) => { fn(); touched(p); save(); };
      const out = [
        h('button', { class: 'sx-code', data: { code: 1 }, onclick: () => textSheet({ back: api, title: 'Section code', sub: 'As the invoice or the drawing writes it, such as C 150×60×15×2, 70HAT-40x20x06x0.9 or A-32x32x3mm. The sizes are filled in from it.', value: filledPart(p) ? PF.code(kind, d) : '', yes: 'Read the code', onDone: (text) => {
          const r = PF.parse(text, kind);
          if (!r) { toast('Code not recognised. Enter the sizes individually below.'); return; }
          if (!TY.PARTS[key].kinds.includes(r.kind)) { toast('A ' + PF.KINDS[r.kind].label.toLowerCase() + ' is not available for the ' + TY.PARTS[key].label.toLowerCase() + '.'); return; }
          const nd = Object.assign({}, r.kind === kind ? d : PF.SAMPLE[r.kind], r.d);
          if (r.kind === 'hat' && !(r.d.B > 0) && d.B > 0 && r.kind === kind) nd.B = d.B;
          if (r.kind === 'hat' && !(nd.B >= nd.A)) nd.B = Math.round(nd.A + nd.H * 0.23);
          change(() => { p.kind = r.kind; p.d = nd; });
          toast('Read as ' + PF.KINDS[r.kind].label.toLowerCase() + ' ' + PF.code(r.kind, nd) + (r.kind === 'hat' && !(r.d.B > 0) ? '. Check the width at the foot of the sides (B).' : '.'));
        } }) },
          h('div', { class: 'm' }, h('small', { text: 'Section code, as on the invoice' }), h('b', { text: filledPart(p) ? PF.code(kind, d) : 'Enter the code or the sizes' }), h('span', { class: 'sx-pill gy', text: PF.KINDS[kind].label }))),
        h('div', { class: 'sx-art', data: { art: 'section' }, style: { marginTop: '10px' } }, h('div', { html: art(d, active) })),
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
          numPad(t, base + L, { back: api, kind: 'num', unit: 'mm', title: nm + ' (' + L + ')', sub: partName(key, line) + ', ' + PF.KINDS[kind].label.toLowerCase(), value: v > 0 ? v : null, min: isT ? 0.4 : L === 'L' || L === 'C' ? 0 : 5, max: isT ? 12 : 600,
            art: (x) => art(Object.assign({}, d, x != null && isFinite(x) ? { [L]: x } : {}), L),
            onDone: (x) => { active = null; change(() => { d[L] = Math.round(x * 100) / 100; if (kind === 'hat' && L === 'L' && x > 0 && !d.lip) d.lip = 'up'; }); } });
        }, mark(t, base + L));
      });
      out.push(h('div', { class: 'g' }, rows,
        kind === 'hat' ? kv('Lips turned', 'At the ends of the flanges', d.L > 0 ? (d.lip === 'down' ? 'Down' : 'Up') : 'No lips', () => pick({ back: api, title: 'Lips of the hat', options: [['up', 'Up', 'From the ends of the flanges, away from the rafter'], ['down', 'Down', 'Below the flanges'], ['none', 'No lips', 'Plain flanges']].map(([v, l, s2]) => ({ label: l, sub: s2, value: v, on: v === 'none' ? !(d.L > 0) : d.L > 0 && (d.lip || 'up') === v })), onPick: (v) => change(() => { if (v === 'none') d.L = 0; else { d.lip = v; if (!(d.L > 0)) d.L = 6; } }) }), { data: { row: 'lip' }, mark: mark(t, base + 'lip') }) : null,
        kind === 'shs' || kind === 'rhs' ? null : kv('Inside bend radius', d.r != null ? 'Entered' : '1.5 times the thickness, as cold-rolled sections are bent', d.t > 0 ? f1(PF.rIn(d)) + ' mm' : 'Not filled', () => pad({ back: api, kind: 'num', unit: 'mm', title: 'Inside bend radius (r)', sub: 'Clear restores 1.5 times the thickness.', value: d.r != null ? d.r : null, min: 0, max: 20, allowEmpty: true, onDone: (x) => change(() => { if (x == null) delete d.r; else d.r = x; }) }), { data: { row: 'r' } })));
      out.push(h('div', { class: 'g', style: { marginTop: '12px' } },
        kv('Coating', coatNote(p.coat) || null, TY.COATS[p.coat] ? TY.COATS[p.coat].label : 'Not given', () => pick({ back: api, title: 'Coating of the ' + partName(key, line).toLowerCase(), options: Object.keys(TY.COATS).map((k) => ({ label: TY.COATS[k].label, value: k, on: p.coat === k })), onPick: (k) => change(() => { p.coat = k; }) }), { data: { row: 'coat' }, mark: mark(t, 'parts.' + key + '.coat') }),
        kv('Weight', 'Calculated from the sizes: centre line length times thickness, at 7,850 kg per cubic metre. Verify against the invoice', bad.length || !filledPart(p) ? '' : PF.kgm(kind, d).toFixed(2) + ' kg/m', null, { vc: 'gold' })));
      for (const b of bad) out.push(h('div', { class: 'nt red', data: { badL: b.L } }, h('span', { html: '<b>' + b.L + ':</b> ' + b.text })));
      if (p.unconfirmed) out.push(h('div', { class: 'nt gold' }, h('span', { text: 'Usual sizes of a ' + PF.KINDS[kind].label.toLowerCase() + ', not verified against the supplier\'s drawing. Enter the sizes or the code, or confirm them.' })),
        h('div', { class: 'pad' }, h('button', { class: 'bt tn bl', data: { act: 'confirm' }, text: 'Confirm these sizes', onclick: () => { change(() => {}); api.refresh(); } })));
      if (p.note) out.push(hint(p.note));
      if (key === 'column') out.push(hint('Column lengths are set in the frame: ' + lenOr(t.frame.colFront) + ' and ' + lenOr(t.frame.colBack) + '.'));
      return out;
    } });
  };
  Q.plate = function (id, back) {
    let active = null;
    return sheet({ title: 'Base plate and anchors', sub: () => nameOf(typeOf(id)), tall: true, onClose: back ? () => back.refresh() : null, content: (api) => {
      const t = typeOf(id);
      if (!t) return [];
      const pl = t.plate, an = t.anchors;
      const art = (q, k) => SA.plate(q, an, { w: 320, h: 170, active: k });
      const len = (k, name, min, max) => lrow(k, name, null, pl[k] > 0 ? (k === 't' ? f1(pl[k]) + ' mm' : mm(pl[k])) : 'Not filled', active === k, !(pl[k] > 0), () => { active = k; api.refresh(); numPad(t, 'plate.' + k, { back: api, kind: 'num', unit: 'mm', title: 'Base plate: ' + name.toLowerCase(), value: pl[k] > 0 ? pl[k] : null, min, max, art: (v) => art(Object.assign({}, pl, v != null && isFinite(v) ? { [k]: v } : {}), k), onDone: (v) => { active = null; pl[k] = v; save(); api.refresh(); } }); }, mark(t, 'plate.' + k));
      return [
        h('div', { class: 'sx-art', data: { art: 'plate' }, style: { marginTop: '6px' } }, h('div', { html: art(pl, active) })),
        h('div', { class: 'g', style: { marginTop: '10px' } }, len('l', 'Length', 50, 1000), len('w', 'Width', 50, 1000), len('t', 'Thickness', 2, 40),
          kv('Coating', coatNote(pl.coat) || null, TY.COATS[pl.coat] ? TY.COATS[pl.coat].label : 'Not given', () => pick({ back: api, title: 'Coating of the base plate', options: Object.keys(TY.COATS).map((k) => ({ label: TY.COATS[k].label, value: k, on: pl.coat === k })), onPick: (k) => { pl.coat = k; save(); } }), { mark: mark(t, 'plate.coat') })),
        lbl('Anchors'),
        h('div', { class: 'g' },
          kv('Anchors a plate', null, String(an.n), () => pick({ back: api, title: 'Anchors a plate', sub: 'A value selected here is marked Measured.', options: [2, 4, 6].map((n) => ({ label: String(n), value: n, on: an.n === n })), onPick: (n) => { an.n = n; TY.setSrc(t, 'anchors.n', 'measured'); save(); } }), { data: { f: 'anchors' }, mark: mark(t, 'anchors.n') }),
          kv('Kind', null, TY.ANCHOR[an.kind] || 'Not given', () => pick({ back: api, title: 'Anchors', options: Object.keys(TY.ANCHOR).map((k) => ({ label: TY.ANCHOR[k], value: k, on: an.kind === k })), onPick: (k) => { an.kind = k; save(); } }), { mark: mark(t, 'anchors.kind') })),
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
      const size = (k, title, list) => kv(title, null, b[k], () => pick({ back: api, title, options: list.map((x) => ({ label: x, value: x, on: b[k] === x })).concat([{ label: 'Other size', value: '' }]), onPick: (v) => { if (v) { b[k] = v; save(); } else textSheet({ back: api, title, value: b[k], onDone: (x) => { if (x) { b[k] = x; save(); } } }); } }));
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
        hint('These counts form the parts list of a plan. Bolts and nuts are shown in the 3D view at each joint.'),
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
      const len = (name, sub, get, put, min, max, data, path) => kv(name, sub, mm(get()), () => numPad(t, path, { back: api, title: name, sub, value: get(), min, max, onDone: (v) => ch(() => put(Math.round(v))) }), { data: { f: data }, mark: mark(t, path) });
      const jt = K.jointOf(z), line = K.lineOf(kit, key), span = z.J.reduce((a, b) => a + b, 0);
      return [
        h('div', { class: 'nt mint', data: { geo: 1 } }, h('span', { text: 'Purlin line ' + n0(line) + ', ' + n0((line - span) / 2) + ' past each end frame. ' + K.slots(kit, key, P.W) + ' slots for panels ' + n0(P.W) + ' wide.' })),
        lbl('Frames'),
        h('div', { class: 'g' },
          kv('Frames', 'A front column, a rear column and a rafter each', String(z.J.length + 1), () => pick({ back: api, title: 'Frames in the table', options: [2, 3, 4, 5].map((n) => ({ label: n + ' frames', sub: (n - 1) + (n === 2 ? ' bay' : ' bays'), value: n, on: z.J.length + 1 === n })), onPick: (n) => ch(() => { while (z.J.length + 1 < n) z.J.push(z.J[z.J.length - 1]); z.J.length = n - 1; }) }), { data: { f: 'frames' } }),
          z.J.map((j, i) => len(z.J.length > 1 ? 'Bay ' + (i + 1) : 'Bay', 'Bay spacing: frame to frame, centre to centre', () => z.J[i], (v) => { z.J[i] = v; }, 300, 6000, 'J' + i, 'sets.' + key + '.J.' + i))),
        lbl('Purlins', 'on each of the four lines'),
        h('div', { class: 'g' },
          kv('Pieces on a line', null, String(z.purlin.length), () => pick({ back: api, title: 'Purlin pieces on a line', options: [1, 2, 3, 4].map((n) => ({ label: n === 1 ? 'One piece' : n + ' pieces', value: n, on: z.purlin.length === n })), onPick: (n) => ch(() => { while (z.purlin.length < n) z.purlin.push(z.purlin[z.purlin.length - 1]); z.purlin.length = n; if (n === 1) z.joint = 'one'; else if (K.jointOf(z) === 'one') z.joint = 'lap'; }) }), { data: { f: 'pieces' } }),
          z.purlin.map((L, i) => len(z.purlin.length > 1 ? 'Piece ' + (i + 1) : 'Purlin', 'Length', () => z.purlin[i], (v) => { z.purlin[i] = v; }, 300, 12000, 'P' + i, 'sets.' + key + '.purlin.' + i)),
          z.purlin.length > 1 ? kv('Purlin joint', jt === 'lap' ? 'Lapped ' + n0(t.lap) + ' over a frame and bolted (the lap is in Other, on the type\'s page)' : 'Splice plate bolted over the joint; pieces butted end to end', K.JOINTS[jt], () => pick({ back: api, title: 'Purlin joint', options: [['lap', 'Lapped over a frame and bolted, as ASK\'s 8 and 10-panel tables'], ['splice', 'End to end, a splice plate bolted over the joint']].map(([k, sub]) => ({ label: K.JOINTS[k], sub, value: k, on: jt === k })), onPick: (k) => ch(() => { z.joint = k; }) }), { data: { f: 'joint' } }) : null),
        t.build.rear === 'none' ? null : lbl('Rear bracing'),
        t.build.rear === 'none' ? null : h('div', { class: 'g' }, len('Rear bracing', 'Length, one per bay', () => z.rear, (v) => { z.rear = v; }, 300, 8000, 'rear', 'sets.' + key + '.rear')),
        h('div', { class: 'g', style: { marginTop: '12px' } },
          swRow('Available in plans', 'Used by the automatic layout and the table cards', !!z.offered, () => { ch(() => { z.offered = !z.offered; }); api.refresh(); }, { sw: 'offered' }),
          swRow('On trial', 'To be confirmed by the supplier', !!z.trial, () => { ch(() => { z.trial = !z.trial; }); api.refresh(); }, { sw: 'trial' })),
        z.note ? hint(z.note) : null,
        TY.sortSets(t).length > 1 ? h('div', { class: 'pad', style: { marginTop: '10px' } }, h('button', { class: 'bt rf bl', text: 'Delete this table', onclick: async () => { if (await confirm({ title: 'Delete the ' + K.setName(key, { short: true }) + ' table?', text: 'Existing plans keep it.', yes: 'Delete', danger: true })) { delete t.sets[key]; save(); api.close(); } } })) : null,
      ];
    } });
  };

  /* ---------- the parts list ---------- */
  /* 6.14.2 (sixth paper, 2.3): a table's parts, its weight and its bolts; shared as a message or as a page */
  const listRows = (r) => r.rows.map((x) => [x.label, x.code || '', x.coat || '', String(x.n), x.len ? n0(x.len) : '', x.kg ? n0(x.kg) : '']);
  function listText(t, key, P, r, civil) {
    const m = TY.summary(t, key, P), lines = [nameOf(t) + ', ' + K.setName(key) + ': parts list', m.text + '.', ''];
    for (const x of r.rows) lines.push('• ' + x.label + (x.code ? ', ' + x.code : '') + (x.coat ? ', ' + x.coat : '') + ': ' + (x.len ? x.n + ' × ' + n0(x.len) + ' mm' : x.n));
    if (civil) lines.push('• Civil blocks ' + civil.l + ' × ' + civil.w + ' × ' + civil.h + ': ' + m.plates + ', about ' + RP.units.m3((m.plates * civil.l * civil.w * civil.h) / 1e9) + ' m³ of concrete');
    lines.push('', 'Steel about ' + n0(r.kg) + ' kg, calculated from the sizes. Panel bolts for ' + 2 * K.across(TY.toKit(t), key, P.W) + ' panels ' + n0(P.W) + ' wide.');
    return lines.join('\n');
  }
  Q.listText = listText;
  Q.partsList = function (id, key0) {
    let key = key0 || null;
    return sheet({ title: 'Parts list and weight', sub: () => nameOf(typeOf(id)), tall: true, content: (api) => {
      const t = typeOf(id);
      if (!t) return [];
      const keys = TY.offered(t).length ? TY.offered(t) : TY.sortSets(t);
      if (!key || !t.sets[key]) key = firstKey(t);
      if (!key) return [cap('This type has no table.')];
      const P = panelOf(t), r = TY.partsList(t, key, P), m = TY.summary(t, key, P), civil = A.S.structure.civil;
      return [
        h('div', { class: 'chips' }, keys.map((k) => h('button', { class: 'chip' + (k === key ? ' on' : ''), data: { key: k }, text: K.setName(k, { short: true }), onclick: () => { key = k; api.refresh(); } }))),
        h('div', { class: 'nt mint', data: { sum: key } }, h('span', { text: K.setName(key) + ': ' + m.text + '.' })),
        h('div', { class: 'g', style: { marginTop: '10px' } }, r.rows.map((x) => kv(x.label, [x.code, x.coat].filter(Boolean).join(' · '), x.len ? x.n + ' × ' + n0(x.len) : String(x.n), null, { data: { row: x.k } }))),
        h('div', { class: 'g', style: { marginTop: '12px' } }, kv('Steel', 'Calculated from the sizes, without bolts and anchors', 'About ' + n0(r.kg) + ' kg', null, { vc: 'gold' }),
          kv('Civil blocks', 'Of new plans, ' + civil.l + ' × ' + civil.w + ' × ' + civil.h + '. Set per plan', m.plates + ' · ' + RP.units.m3((m.plates * civil.l * civil.w * civil.h) / 1e9) + ' m³', null)),
        hint('Panel bolts counted for ' + 2 * K.across(TY.toKit(t), key, P.W) + ' panels ' + n0(P.W) + ' wide.'),
        h('div', { class: 'acts pad', style: { marginTop: '12px' } }, h('button', { class: 'bt f bl', data: { act: 'sharelist' }, onclick: () => pick({ back: api, title: 'Share the parts list', options: [{ label: 'As a message', sub: 'The parts in lines, for WhatsApp', value: 'text' }, { label: 'As a page', sub: 'One A4 page, a PDF', value: 'page' }], onPick: (v) => shareList(t, key, P, r, civil, v) }) }, ic('share', 18), 'Share')),
      ];
    } });
  };
  async function shareList(t, key, P, r, civil, how) {
    const text = listText(t, key, P, r, civil);
    if (how === 'text') { RP.share.text(text); return; }
    const m = TY.summary(t, key, P);
    const bytes = await RP.doc.listPdf({ title: 'Parts list', name: nameOf(t), head: nameOf(t) + ', ' + K.setName(key), sub: m.text + '. Civil blocks ' + civil.l + ' × ' + civil.w + ' × ' + civil.h + ': ' + m.plates + ', about ' + RP.units.m3((m.plates * civil.l * civil.w * civil.h) / 1e9) + ' m³ of concrete.',
      rows: listRows(r), totals: [['Steel, calculated from the sizes', 'About ' + n0(r.kg) + ' kg']], notes: ['Panel bolts counted for ' + 2 * K.across(TY.toKit(t), key, P.W) + ' panels ' + n0(P.W) + ' wide.', TY.sourceLine(t, A.S).text] });
    RP.share.file(('SuryaX parts list ' + nameOf(t) + ' ' + K.setName(key, { short: true })).replace(/[^A-Za-z0-9 ._-]/g, '') + '.pdf', 'application/pdf', 'data:application/pdf;base64,' + RP.doc.base64(bytes), nameOf(t) + ', ' + K.setName(key) + ': parts list');
  }

  /* ---------- a new type ---------- */
  /* 6.14.2 (Bharat, 11 Dec, 21:40: "option to make new structure from scratch and also to sttart from copy. why would i
     always start from the ask one"): a blank type first, a copy of a type we have, or a type from a file */
  Q.start = function (list) {
    const all = TY.list(A.S);
    pick({ back: list, title: 'New structure type', options: [{ label: 'Blank type', sub: 'All sizes and lengths empty, for another kit. Available in plans once its frame, column spacing, steel and a table are filled', value: 'blank' }]
      .concat(all.map((t) => ({ label: 'Copy of ' + nameOf(t), sub: (t.supplier || '') + ' · ' + TY.setText(t), value: t.id })), [{ label: 'From a file', sub: 'A type shared from another phone', value: 'file' }]), onPick: (v) => {
      if (v === 'file') { setTimeout(() => Q.fromFile(list), 220); return; }
      let c;
      if (v === 'blank') { c = TY.blank(A.S); A.S.types = TY.list(A.S).concat([c]); save(); }
      else c = copyOf(typeOf(v));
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
      if (!t) { toast('Not a valid structure type file.'); return; }
      A.S.types = TY.list(A.S).concat([t]);
      save();
      if (list && list.refresh) list.refresh();
      toast(nameOf(t) + ' added' + (TY.ready(t, A.S) ? '.' : ': see its page for the issues to resolve.'));
      Q.type(t.id, list);
    };
    inp.click();
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);

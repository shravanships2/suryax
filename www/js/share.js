/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved.
   Developed by Shravan Chaudhary for ST Green Energy, Agra. Proprietary software:
   not for copying or redistribution without his written permission. */
/* The Share tab and the sheets around a plan: the customer, the check list for the visit, the
   picture of the view, the numbers as a message, the plan file, the settings, a problem report. */
(function (root) {
  const RP = root.RP, A = RP.app, SC = RP.scene, PL = RP.plan, U = RP.units, R = RP.report, K = RP.kit;
  const { h, icon, ic, sheet, toast, pick, pad, confirm } = RP.ui;
  const H = (RP.share = {});
  const native = () => root.RoofNative;
  const logs = [];
  const orig = console.log.bind(console);
  console.log = function () { try { logs.push(new Date().toISOString().slice(11, 19) + ' ' + Array.from(arguments).join(' ').slice(0, 300)); if (logs.length > 80) logs.shift(); } catch (e) { /* a log that cannot be text */ } orig.apply(null, arguments); };

  /* hand a file to WhatsApp or any app; in a browser it is downloaded */
  function shareFile(name, mime, data, text) {
    const b64 = typeof data === 'string' && data.startsWith('data:') ? data.split(',')[1] : btoa(unescape(encodeURIComponent(data)));
    const N = native();
    if (N && N.shareFile) { try { if (N.shareFile(name, mime, b64, text || '')) return; } catch (e) { /* the browser way below */ } }
    const a = document.createElement('a');
    a.href = 'data:' + mime + ';base64,' + b64; a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
    toast('Saved as ' + name);
  }
  H.file = shareFile;
  /* several files in one message (6.2: the design PDF and the video): [{ name, mime, data (base64) }];
     a file with no data is one the phone app already holds (the video). Only the phone app can. */
  H.files = function (list, text) {
    const N = native();
    try { return !!(N && N.shareFiles && N.shareFiles(JSON.stringify(list), text || '')); } catch (e) { return false; }
  };
  function shareText(text) {
    const N = native();
    if (N && N.shareText) { N.shareText(text); return; }
    sheet({ title: 'The message', sub: 'Copy it and paste it in WhatsApp.', content: () => [h('div', { class: 'card' }, h('pre', { class: 'msg', text: text })), h('div', { class: 'acts pad', style: { marginTop: '12px' } }, h('button', { class: 'bt f bl', text: 'Copy', onclick: () => { try { navigator.clipboard.writeText(text); toast('Copied'); } catch (e) { toast('Select the text and copy it'); } } }))] });
  }
  H.text = shareText;
  const fileName = (p, ext) => ((p.site.customer || 'plan').replace(/[^A-Za-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'plan') + '-roof' + ext;

  H.picture = function () {
    const p = A.state.plan;
    const url = SC.snapshot();
    shareFile(fileName(p, '.png'), 'image/png', url, R.message(p, A.S, A.state.res, A.yearNow()));
  };
  H.message = async function () {
    const st = A.state;
    if (!st.res.shade) R.shadeOf(st.plan, A.S, st.res);
    // 6.6: the shade over the year, worked out first if it is not yet
    let y = A.yearNow();
    if (!y) { toast('Calculating the annual shade…'); y = await A.year(); }
    if (!st.plan || !st.res) return;
    shareText(R.message(st.plan, A.S, st.res, y));
  };
  H.planFile = function (p) {
    const plan = p || A.state.plan;
    shareFile(fileName(plan, '.json'), 'application/json', JSON.stringify(plan), 'Roof plan of ' + (plan.site.customer || 'a customer') + '. Open it in SuryaX.');
  };

  /* 6.15.1 (the seventh paper, 3.1 and P10): the Share tab opens with the plan's state in one card, Before you share:
     green when every number is measured, gold with what is not, red with a fault; nothing is blocked. Then the outputs
     in three groups: Send, This plan, Other. */
  H.tray = function (t) {
    const st = A.state, p = st.plan;
    t.appendChild(beforeShare());
    const tile = (ico, label, sub, fn) => h('button', { class: 'tile wide', onclick: fn }, ic(ico, 24), h('span', { text: label }), h('small', { text: sub }));
    const kv = (label, sub, val, fn, key) => h('button', { class: 'kv', data: key ? { row: key } : {}, onclick: fn }, h('span', { class: 'k' }, label, sub ? h('small', { text: sub }) : null), val == null ? h('span', { class: 'vv', html: icon('chev', 18) }) : h('span', { class: 'vv', text: val }));
    t.appendChild(h('div', { class: 'tlbl', text: 'Send' }));
    t.appendChild(h('div', { class: 'row send' },
      tile('file', 'Design PDF', 'all views', () => RP.doc.open()),
      tile('video', 'Video', 'for the customer', () => RP.video.open()),
      tile('wa', 'Message', 'with the numbers', H.message),
      tile('image', 'Image', 'of this view', H.picture)));
    t.appendChild(h('div', { class: 'tlbl', text: 'This plan' }));
    const nx = A.guideNow();
    t.appendChild(h('div', { class: 'g' },
      kv('Customer', [p.site.mobile, p.site.address].filter(Boolean).join(' · ') || 'Name, mobile, address', p.site.customer || 'Add', H.customer, 'customer'),
      kv('Project details', 'This customer: ST Green ID, inverter, payment, charges, cable lengths, notes', null, () => RP.doc.details(), 'details'),
      kv('Checklist', 'The six steps of the plan, and what each still needs', nx ? nx.steps.filter((x) => x.state === 'ok').length + ' of 6 done' : '', H.checks, 'checks')));
    t.appendChild(h('div', { class: 'tlbl', text: 'Other' }));
    t.appendChild(h('div', { class: 'g' },
      kv('Plan file', 'To keep or send to another phone', null, () => H.planFile(), 'file'),
      kv('Report a problem', 'Sends the plan and what the app did to the office', null, H.report, 'report')));
  };
  /* the card of the plan's state at the head of the Share tab */
  function beforeShare() {
    const st = A.state, p = st.plan, res = st.res, list = A.measureNow(), faults = (res.issues || []).filter((i) => i.level === 'stop' || (i.ref && (i.ref.past || i.ref.clash)));
    const draft = R.draftText(list);
    const state = faults.length ? 'bad' : draft ? 'todo' : 'ok';
    const head = faults.length ? faults.length + (faults.length === 1 ? ' fault to fix' : ' faults to fix') : draft ? draft.replace(/^Draft: /, '').replace(/^./, (c) => c.toUpperCase()) : 'Ready to share';
    const sub = faults.length ? faults[0].text : draft ? 'The design PDF and the message are marked Draft until these are measured. Sharing is not blocked.' : 'Every number is measured. The design PDF and the message carry no Draft line.';
    return h('button', { class: 'bshare ' + state, data: { state }, onclick: () => (faults.length ? H.checks() : draft ? H.toMeasure() : H.checks()) },
      h('span', { class: 'it', html: icon(state === 'ok' ? 'check' : 'alert', 18, state === 'ok' ? 3 : 2) }),
      h('span', { class: 'm' }, h('small', { text: 'Before you share' }), h('b', { text: head }), h('span', { class: 's', text: sub })),
      h('span', { class: 'chv', html: icon('chev', 18) }));
  }
  /* G3: every number not measured, in the order to take it (what can put panels in shade first, with how many);
     a tap opens its card and its number */
  H.toMeasure = function () {
    const st = A.state, p = st.plan, res = st.res;
    if (!res.shade) R.shadeOf(p, A.S, res);
    const list = A.measureNow(), wt = R.weigh(p, A.S, res, list), o = R.measureOrder(list, wt);
    sheet({ title: 'To measure', sub: o.length ? 'Not measured yet, in the order to take them. A tap opens the number.' : 'Every number of this plan is measured.', tall: true, content: (api) => [
      o.length ? h('div', { class: 'g' }, o.map((x) => h('button', { class: 'c', data: { measure: x.key }, onclick: () => { api.close(); A.goTo(x.at); } },
        h('span', { class: 'it ' + (wt[x.key] ? 'yl' : 'soft'), html: icon(x.what === 'facing' ? 'compass' : x.what === 'open' ? 'house' : x.what === 'height' ? 'height' : 'ruler', 18) }),
        h('div', { class: 'm' }, h('div', { class: 't', text: x.label }), h('div', { class: 's', text: x.how + (x.margin ? ' · ±' + (x.what === 'facing' ? x.margin + '°' : U.mm(x.margin) + ' mm') : '') + (x.can ? ' · ' + x.can : '') })),
        h('span', { class: 'chv', html: icon('chev', 16) })))) : null,
      h('p', { class: 'cap', text: 'A number typed from the tape, the laser or the phone is measured. A size picked from the usual sizes counts as measured.' }),
    ] });
  };
  H.tray.before = beforeShare;

  H.customer = function () {
    const p = A.state.plan, f = Object.assign({}, p.site);
    sheet({ title: 'Customer', tall: true, content: (api) => {
      const inp = (key, label, type) => h('div', { class: 'field' }, h('label', { text: label }), h('input', { class: 'inp', type: type || 'text', value: f[key] || '', oninput: (e) => { f[key] = e.target.value; } }));
      // 6.11: Plan name, for a lead with several plans ("Option 2: 5 kW on the main roof")
      return [inp('customer', 'Name'), inp('mobile', 'Mobile', 'tel'), inp('address', 'Address or area'), inp('title', 'Plan name (optional, for several plans of one customer)'), inp('executive', 'Measured by'), inp('notes', 'Notes'),
        h('div', { class: 'acts pad' }, h('button', { class: 'bt f bl', text: 'Save', onclick: () => { api.close(); A.change((pp) => { for (const k of ['customer', 'mobile', 'address', 'title', 'executive', 'notes']) pp.site[k] = (f[k] || '').trim(); if (!pp.site.title) delete pp.site.title; }, { keepPanels: true }); if (f.executive && !A.S.executive) { A.S.executive = f.executive.trim(); A.saveSettings(); } } }))];
    } });
  };

  /* 6.15.1 (G2): the Checklist is the six steps of the plan (Roof, On the roof, Around, Panels, Check, Share), each done,
     to do or with a fault, with what it still needs; a tap goes there. Then the design checks and Mark as verified. */
  H.checks = function () {
    const st = A.state, p = st.plan;
    if (!st.res.shade) R.shadeOf(p, A.S, st.res);
    const nx = A.guideNow(), ready = nx.line.state === 'ok';
    sheet({ title: 'Checklist', sub: ready ? 'Every step is done. Ready to share.' : 'The six steps of the plan. A tap goes to what a step still needs.', tall: true, content: (api) => [
      h('div', { class: 'g' }, nx.steps.map((x) => h('button', { class: 'c step ' + x.state, data: { step: x.key, state: x.state }, onclick: () => { if (!x.go) return; api.close(); A.goTo(x.go); } },
        h('span', { class: 'ck' + (x.state === 'ok' ? ' on' : x.state === 'bad' ? ' bad' : ''), html: x.state === 'ok' ? icon('check', 14, 3.2) : x.state === 'bad' ? icon('x', 12, 3) : '' }),
        h('div', { class: 'm' }, h('div', { class: 't', text: x.name }), x.lines.length ? h('div', { class: 's', text: x.lines.slice(0, 3).join(' · ') + (x.lines.length > 3 ? ' · and ' + (x.lines.length - 3) + ' more' : '') }) : null),
        x.go ? h('span', { class: 'chv', html: icon('chev', 16) }) : null))),
      nx.left ? h('div', { class: 'acts pad', style: { marginTop: '12px' } }, h('button', { class: 'bt tn bl', data: { act: 'tomeasure' }, onclick: () => { api.close(); H.toMeasure(); } }, ic('ruler', 18), 'To measure · ' + nx.left)) : null,
      st.res.issues.length ? h('div', { class: 'lbl', text: 'To review' }) : null,
      st.res.issues.length ? h('div', { class: 'g' }, st.res.issues.map((i) => h('div', { class: 'issue', onclick: () => { if (!i.ref) return; api.close(); if (i.ref.elec) { A.setTab('elec'); A.select(i.ref.part ? { kind: 'part', id: i.ref.part } : i.ref.cable ? { kind: 'cable', id: i.ref.cable } : null); } else if (i.ref.table || i.ref.block) A.select(i.ref.table ? { kind: 'table', id: i.ref.table } : { kind: 'block', id: i.ref.block }); } }, h('span', { class: 'it ' + (i.level === 'stop' ? 'rd' : i.level === 'warn' ? 'yl' : 'gr'), html: icon(i.level === 'note' ? 'info' : 'alert', 16) }), h('p', { text: i.text })))) : null,
      h('div', { class: 'acts pad', style: { marginTop: '14px' } },
        p.verify && p.verify.done ? h('div', { class: 'nt mint' }, 'Verified by ' + (p.verify.by || 'the executive') + ' on ' + new Date(p.verify.at).toLocaleDateString('en-IN')) :
          h('button', { class: 'bt ' + (ready ? 'f' : 'gy') + ' bl', text: ready ? 'Mark as verified' : 'Mark as verified anyway', onclick: () => { api.close(); A.change((pp) => { pp.verify = { done: true, at: new Date().toISOString(), by: pp.site.executive || A.S.executive || '' }; }, { keepPanels: true }); toast('Marked as verified'); } })),
    ] });
  };

  const EMPTY = { front: 'Middle of the front row', back: 'Middle of the rear row', end: 'End with less sun' };
  /* App settings, on Home only: one set for every plan on this phone, never part of a customer's
     plan (Bharat, 7 Dec 2026: "keep the app settings separate from the plan settings"). A plan's own
     details are its Project details. Your name, then the settings in parts, in the order of the work.
     Each part opens on a sheet of its own over the list, so no part is mixed with another.
     6.13.0 (Bharat, 10 Dec: "work on the app settings properly categorized and it's ui/ux"): the parts in four
     groups, each row saying in one line what is set now. Panels and structure is gone: Panel models,
     Structures and Inverters are rows of Equipment. */
  // 6.14.2 (fifth paper, 3.9): App settings in five groups; the defaults of a new plan on one page (they were on five)
  const PARTS = [
    ['structures', 'Structure types', 'Prefabricated kits, part by part, with their parts lists'],
    // 6.16.0 (Bharat, 22 Dec: "in settings i can change them easily and with picture in settings to pu the values")
    ['spacing', 'Column spacing', 'Frame span, bay spacing and diagonal, on a drawing'],
    ['panels', 'Panel models', 'Makes, wattages and sizes'],
    ['inverters', 'Inverters', 'On-grid and hybrid models with their sizes'],
    ['defaults', 'Defaults for new plans', 'Structure, civil block, panel, inverter, floor height, parapet, electrical layout'],
    ['place', 'Clearances', 'Empty places on a set, the wall gap, clearances'],
    ['sun', 'Sun and generation', 'Units per kW per year, the shade check hours'],
    ['elec', 'Electrical layout', 'The cable to order, the inverters'],
    ['company', 'Company', 'Logo, name, phone numbers, website'],
    ['pdf', 'Design PDF and video', 'Additional notes, the approval page, generation, tolerance, video music'],
    // 6.15.1 (Bharat, 17 Dec, 22:46: "just let me put the domain from settings")
    ['designpage', 'Design page address', 'The web address of the customer\'s design page'],
    ['phone', 'Device', 'Your name, feet with mm, eye height, 3D quality, guide mode, backup folder, device check'],
  ];
  const GROUPS = [
    ['Equipment', [['structures', 'box3', 'gn'], ['spacing', 'width', 'tl'], ['panels', 'sun', 'yl'], ['inverters', 'bolt', 'or']]],
    ['Defaults', [['defaults', 'plus', 'bl']]],
    ['Design rules', [['place', 'target', 'tl'], ['sun', 'calendar', 'yl'], ['elec', 'bolt', 'pu']]],
    ['Documents', [['company', 'image', 'gn'], ['pdf', 'file', 'bl'], ['designpage', 'link', 'tl']]],
    ['Device', [['phone', 'phone', 'gr']]],
  ];
  /* what each part has set now, in one line */
  function partNow(key) {
    const S = A.S, D = RP.doc;
    try {
      switch (key) {
        case 'company': return ((S.company && S.company.name) || 'ST Green Energy') + ' · logo, phone numbers, website';
        case 'pdf': return D.pointsOf().length + ' points · ' + (({ last: 'approval page last', separate: 'approval page apart', none: 'no approval page' })[D.approval()] || '') + ' · ' + (RP.video.musicKey() === 'none' ? 'no music' : 'music on');
        case 'panels': return (S.panels || []).length + ' models';
        case 'structures': { const n = RP.types.list(S).length; return 'Prefabricated kits · ' + n + (n > 1 ? ' types' : ' type'); }
        case 'spacing': { const t = RP.types.defaultType(S), js = [...new Set([].concat(...RP.types.sortSets(t).map((k) => t.sets[k].J)))].sort((a, b) => a - b); return 'Frame span ' + U.mm(t.frame.A) + ' · bays ' + U.mm(js[0]) + (js.length > 1 ? ' to ' + U.mm(js[js.length - 1]) : ''); }
        case 'defaults': return (S.structure.kind === 'prefab' ? RP.types.nameOf(RP.types.defaultType(S)) : 'Site-cut, raised') + ' · ' + S.panel.watt + ' W · floor ' + U.mm(S.floorH);
        case 'inverters': return (RP.equip.INVERTERS || []).length + ' models';
        case 'place': return (EMPTY[S.emptyAt] || EMPTY.front) + ' · wall gap ' + U.mm(S.wallGap);
        case 'build': return 'Floor ' + U.mm(S.floorH) + ' · parapet ' + U.mm(S.parapetH) + ' × ' + U.mm(S.parapetT) + ' · house ' + (S.lockHouse !== false ? 'locked' : 'can be moved');
        case 'sun': return U.num(S.unitsPerKwp) + ' units per kW a year · checked ' + R.hourText(S.checkFrom) + ' to ' + R.hourText(S.checkTo);
        case 'elec': { const t = RP.elec.ruleText(RP.elec.ruleOf(S)); return 'Cable to order: ' + t; }
        case 'designpage': return S.designPage || 'Not set';
        case 'phone': return (RP.arka.me() ? RP.arka.me().name || '' : S.executive || 'Your name') + ' · ' + (S.feet === 'pad' ? 'feet on the pad only' : 'feet beside mm') + ' · 3D ' + (({ auto: 'normal', sharp: 'sharp', fast: 'fast' })[S.quality] || 'normal') + (S.guideMode ? ' · guide mode on' : '');
      }
    } catch (e) { /* a part not ready yet says nothing */ }
    return '';
  }
  const aboutText = () => { const v = A.state.version; return 'Version ' + ((v && v.version) || '') + (v && v.build ? ', build ' + v.build : '') + '. Developed by Shravan Chaudhary.'; };
  /* the person on this phone: with the Arka login (6.0) the name comes from Arka and Log out is here;
     without it, Your name as typed */
  function who() {
    const S = A.S, X = RP.arka, me = X.me();
    if (X.configured) return h('div', { class: 'g' }, h('div', { class: 'c', data: { part: 'account' } }, h('span', { class: 'it soft', html: icon('user', 18) }),
      h('div', { class: 'm' }, h('div', { class: 't', text: me ? me.name || me.phone : 'Not logged in' }), h('div', { class: 's', text: me ? 'Logged in as ' + me.phone + '. Shown as Prepared by on new plans.' : '' })),
      me ? h('button', { class: 'bt sm gy', text: 'Log out', onclick: async () => {
        if (await confirm({ title: 'Log out?', text: 'Plans stay on this phone. Unsynced changes sync when you log in again.', yes: 'Log out' })) X.logout();
      } }) : null));
    return h('div', { class: 'g' }, h('div', { class: 'field', style: { margin: '10px 12px' } },
      h('label', { text: 'Your name' }),
      h('input', { class: 'inp', value: S.executive || '', placeholder: 'Name', oninput: (e) => { S.executive = e.target.value; A.saveSettings(); } }),
      h('p', { class: 'hint', text: 'Printed as Prepared by on the design PDF of your new plans.' })));
  }
  H.settings = function (part) {
    if (typeof part === 'string' && part) return settingsPart(part);
    sheet({ title: 'App settings', sub: 'For every plan on this phone. A customer\'s own details are in the plan, under Project details.', tall: true, content: () => [
      GROUPS.map(([name, rows]) => [h('div', { class: 'lbl', text: name }), h('div', { class: 'g ii' }, rows.map(([key, ico, col]) => {
        const part = PARTS.find((q) => q[0] === key);
        return h('button', { class: 'c', data: { part: key }, onclick: () => settingsPart(key) }, h('span', { class: 'it ' + col, html: icon(ico, 18) }),
          h('div', { class: 'm' }, h('div', { class: 't', text: part[1] }), h('div', { class: 's', text: partNow(key) || part[2] })), h('span', { class: 'chv', html: icon('chev', 18) }));
      }))]),
      h('p', { class: 'cap', text: aboutText() }),
    ] });
  };
  function settingsPart(key) {
    // 6.13.0: the old part Panels and structure opens Structures; 6.14.2: Buildings is in Defaults for new plans
    if (key === 'equip') key = 'structures';
    if (key === 'build') key = 'defaults';
    const S = A.S, part = PARTS.find((q) => q[0] === key);
    if (!part) return;
    if (key === 'company') return RP.doc.companySheet();
    if (key === 'panels') return RP.kitui.panels();
    if (key === 'structures') return RP.structui.list();
    if (key === 'spacing') return RP.structui.spacing();
    if (key === 'inverters') return RP.kitui.inverters();
    const row = (label, sub, value, fn, key) => h('button', { class: 'kv', data: key ? { row: key } : {}, onclick: fn }, h('span', { class: 'k' }, label, sub ? h('small', { text: sub }) : null), h('span', { class: 'vv', text: value }));
    const lenRow = (k, label, sub, min, max) => row(label, sub, A.lenText(S[k]), () => pad({ title: label, sub, value: S[k], min, max, onDone: (v) => { S[k] = v; A.saveSettings(); reopen(); A.evaluate(); } }));
    let api = null;
    const reopen = () => { if (api) api.close(); setTimeout(() => settingsPart(key), 220); };
    const D = RP.doc, V = () => RP.video;
    const parts = {
      pdf: () => [
        h('div', { class: 'g' },
          row('Additional notes', 'Numbered points on page 2 of every PDF', D.pointsOf().length + ' points', () => D.pointsSheet(reopen)),
          row('Notes and approval page', 'The notes of the plan and the two boxes to sign', D.APPROVAL[D.approval()], () => pick({ title: 'Notes and approval page', sub: 'The notes of the plan, what the customer will arrange, and the boxes Design done by and Client signature.', options: [
            ['last', 'In the PDF, as its last page'], ['separate', 'Its own PDF, to print and sign'], ['none', 'Not in the PDF. The notes go on page 2.']].map(([v, sub]) => ({ label: D.APPROVAL[v], sub, value: v, on: D.approval() === v })), onPick: (v) => { S.approval = v; A.saveSettings(); reopen(); } })),
          // 6.6: the shade of every day of the year (Bharat, 8 Dec: "on which days it's getting the shade"); 6.6.1: on a
          // page of its own after the shade page ("lets not squeeze the shade photo page")
          row('Annual shade analysis', 'The shade of every day of the year, by month, hour and object', S.pdfYear === false ? 'Not shown' : 'Shown', () => pick({ title: 'Annual shade analysis', sub: 'A page of its own in the design PDF, after Sun and shade. The app shows it either way: Sun, Annual shade analysis.', options: [[true, 'Shown', 'The statement, the chart and the table by object, on the page after Sun and shade'], [false, 'Not shown', 'The shade of 21 December only']].map(([v, l, sub]) => ({ label: l, sub, value: v, on: (S.pdfYear !== false) === v })), onPick: (v) => { S.pdfYear = v; A.saveSettings(); reopen(); } })),
          // 6.3.2: the units month by month (Bharat, 8 Dec: "keep it optional")
          row('Generation month by month', 'Bars of the 12 months in the design PDF, with units a day', S.pdfGen === false ? 'Not shown' : 'Shown', () => pick({ title: 'Generation month by month', sub: 'Units a year are printed either way.', options: [[true, 'Shown', 'Bars of the 12 months, units a day, best and lowest months'], [false, 'Not shown', 'Units a year only, in the sun and shade table']].map(([v, l, sub]) => ({ label: l, sub, value: v, on: (S.pdfGen !== false) === v })), onPick: (v) => { S.pdfGen = v; A.saveSettings(); reopen(); } })),
          // 6.3.2: how near the site measurements are, printed under the roof dimensions on page 5
          row('Measurement tolerance', 'Printed on page 5, under the roof dimensions', S.tolerance ? '±' + U.mm(S.tolerance) + ' mm' : 'Not printed', () => pick({ title: 'Measurement tolerance', sub: 'Page 5: "All dimensions are from the site survey (tolerance ±300 mm) and are verified on site before installation."', options: [200, 300, 400, 500, 0].map((v) => ({ label: v ? '±' + U.mm(v) + ' mm' : 'Not printed', value: v, on: (S.tolerance || 0) === v })), onPick: (v) => { S.tolerance = v; A.saveSettings(); reopen(); } })),
          // 6.4: the music under the video of every plan (Bharat, 8 Dec: "use the audio i've attached in the video")
          row('Video music', 'Under the video of every plan. Its ending falls on the last card', V().musicKey() === 'none' ? 'No music' : V().MUSIC[V().musicKey()].name, () => pick({ title: 'Video music', sub: 'Brand New Beginning by Öman, from Epidemic Sound. Its beat stops as the last card comes in.', options: [['bnb', V().MUSIC.bnb.name, 'Epidemic Sound'], ['none', 'No music', 'A silent video']].map(([v, l, sub]) => ({ label: l, sub, value: v, on: V().musicKey() === v })), onPick: (v) => { S.videoMusic = v; A.saveSettings(); reopen(); } })),
          // 6.16.0 (Bharat, 15 Dec: "put option to show the sun path too while playing the day")
          row('Sun path in the video', 'The arc of the sun over the roof while the day plays', S.videoPath === false ? 'Not shown' : 'Shown', () => pick({ title: 'Sun path in the video', sub: 'The part of the video that plays 21 December.', options: [[true, 'Shown', 'The arc of the day with its hours and the sun on it'], [false, 'Not shown', 'The roof from closer, the shadows alone']].map(([v, l, sub]) => ({ label: l, sub, value: v, on: (S.videoPath !== false) === v })), onPick: (v) => { S.videoPath = v; A.saveSettings(); reopen(); } }), 'videopath')),
      ],
      // 6.9: the Electrical layout of new plans and the rule for the cable to order (Bharat, 10 Dec: "do it by your
      // assumptions you took"; his own rule changes these two numbers)
      elec: () => {
        const r = RP.elec.ruleOf(S), save = (fn) => { S.cableRule = Object.assign({}, r); fn(S.cableRule); A.saveSettings(); reopen(); A.evaluate(); };
        return [
          h('div', { class: 'g' },
            row('Cable to order: extra', 'Added to the route for the bends and the sag of each run', r.slack + '%', () => pad({ kind: 'int', unit: '%', title: 'Extra on the route', sub: 'The cable to order is the route as laid, plus this share, plus a length at each end, for each run.', value: r.slack, min: 0, max: 50, presets: [5, 10, 15, 20].map((v) => ({ label: v + '%', value: v, on: r.slack === v })), onDone: (v) => save((x) => { x.slack = v; }) })),
            row('Cable to order: at each end', 'For the termination in the board, the inverter, the pit', U.num(r.ends * 1000) + ' mm', () => pad({ title: 'At each end', sub: 'Added at both ends of each run.', value: Math.round(r.ends * 1000), min: 0, max: 5000, presets: [500, 1000, 1500, 2000].map((v) => ({ label: U.num(v), value: v, on: Math.round(r.ends * 1000) === v })), onDone: (v) => save((x) => { x.ends = Math.round(v / 100) / 10; }) })),
            row('Inverters', 'On-grid and hybrid models with their sizes. The default of each kind', RP.kitui.inverterText(), () => RP.kitui.inverters(reopen))),
          h('p', { class: 'hint', style: { margin: '10px 16px' }, text: 'Now: ' + RP.elec.ruleText(r) + ', for each run. Conduit: the DC and AC routes off the structure, plus the extra.' }),
        ];
      },
      defaults: (me) => {
        const TY = RP.types, all = TY.list(S), def = TY.defaultType(S), civ = S.structure.civil, back = me;
        const panelNow = K.panelById(S.panels, S.panel.id);
        return [
          h('div', { class: 'lbl', text: 'Structure' }),
          h('div', { class: 'g' },
            row('Structure', 'Default structure type', S.structure.kind === 'prefab' ? TY.nameOf(def) : 'Site-cut, raised', () => pick({ back, title: 'Structure of new plans', sub: 'Only types that can be used are offered.', options: all.filter((t) => TY.ready(t, S)).map((t) => ({ label: TY.nameOf(t), sub: 'Prefabricated · ' + TY.setText(t), value: t.id, on: S.structure.kind === 'prefab' && def.id === t.id })).concat([{ label: 'Site-cut, raised', sub: 'Cut on site to the roof · front 1,829, rear 2,438', value: 'raised', on: S.structure.kind !== 'prefab' }]),
              onPick: (v) => { if (v === 'raised') { S.structure.kind = 'raised'; S.structure.front = 1829; S.structure.back = 2438; } else { const t = TY.byId(S, v); S.typeId = v; S.structure.kind = 'prefab'; S.structure.set = t.coat; } A.saveSettings(); } }), 'default'),
            row('Civil block', 'Cast round the foot of each column, or under its plate on a pedestal', U.mm(civ.l) + ' × ' + U.mm(civ.w) + ' × ' + U.mm(civ.h), () => pick({ back, title: 'Civil block of new plans', options: [['l', 'Length', 'Along the table'], ['w', 'Width', 'Front to rear, along the frame'], ['h', 'Height', 'On the roof']].map(([k, l, sub]) => ({ label: l + ' ' + U.mm(civ[k]) + ' mm', sub, value: k })), onPick: (k) => pad({ back, title: 'Civil block: ' + ({ l: 'length', w: 'width', h: 'height' })[k], sub: ({ l: 'Along the table', w: 'Front to back, along the frame', h: 'Height on the roof' })[k], value: civ[k], min: k === 'h' ? 0 : 200, max: 1200, presets: (k === 'h' ? [130, 140, 150, 300, 450] : [200, 240, 250, 300, 400]).map((v) => ({ label: U.mm(v), value: v })), onDone: (v) => { civ[k] = v; A.saveSettings(); } }) }), 'civil'),
            row('Column height adjustment', 'Both columns longer or shorter than the type\'s. A plan keeps its own: Solar, Structure', RP.kitui.adjustText(S.structure.extra), () => RP.kitui.columnPad({ back, sub: 'For new plans. None: the columns of the type, ' + U.mm(def.frame.colFront) + ' and ' + U.mm(def.frame.colBack) + '.', value: S.structure.extra || 0, onDone: (v) => { S.structure.extra = v; A.saveSettings(); } }), 'extra')),
          h('div', { class: 'lbl', text: 'Panel and inverter' }),
          h('div', { class: 'g' },
            row('Panel', 'Default panel model and wattage', (panelNow ? panelNow.make + ' ' + panelNow.name + ', ' : '') + S.panel.watt + ' W', () => pick({ back, title: 'Panel of new plans', options: [].concat(...(S.panels || K.PANELS).map((x) => (x.watts || []).map((w) => ({ label: x.make + ' ' + x.name + ', ' + w + ' W', sub: U.mm(x.L) + ' × ' + U.mm(x.W) + ' mm', value: x.id + '|' + w, on: S.panel.id === x.id && S.panel.watt === w })))),
              onPick: (v) => { const [pid, w] = v.split('|'), x = (S.panels || K.PANELS).find((q) => q.id === pid); if (!x) return; S.panel = { id: x.id, watt: +w, L: x.L, W: x.W, T: x.T || 35, gap: S.panel.gap || 20 }; A.saveSettings(); } }), 'panel'),
            row('Inverters', 'Default on-grid and hybrid inverters', RP.kitui.inverterText(), () => RP.kitui.inverters(() => back.refresh()), 'inverter')),
          h('div', { class: 'lbl', text: 'Buildings' }),
          h('div', { class: 'g' },
            lenRow('floorH', 'Floor height', 'A plan keeps its own: Build, Floor height', 2000, 6000),
            lenRow('parapetH', 'Parapet height', 'When a parapet is added', 100, 3000),
            lenRow('parapetT', 'Parapet thickness', null, 50, 600),
            row('House position', 'Locked: a finger on the house moves the view, not the house', S.lockHouse !== false ? 'Locked' : 'Can be moved', () => pick({ back, title: 'House position', sub: 'Every distance on the plan is measured from the house.', options: [
              { label: 'Locked', sub: 'A finger on the house moves the view. Its size and height still change.', value: 'locked', on: S.lockHouse !== false },
              { label: 'Can be moved', sub: 'Hold the house to move it.', value: 'free', on: S.lockHouse === false },
            ], onPick: (v) => { S.lockHouse = v === 'locked'; A.saveSettings(); A.redraw(); } }), 'house')),
          h('div', { class: 'lbl', text: 'Electrical layout' }),
          h('div', { class: 'g' },
            row('On new plans', 'The plan\'s menu, This plan, switches it on or off for each plan', S.elecNew ? 'On' : 'Off', () => pick({ back, title: 'Electrical layout on new plans', options: [
              { label: 'Off', sub: 'Switched on in a plan when needed: its menu, This plan, Electrical layout.', value: false, on: !S.elecNew },
              { label: 'On', sub: 'Every new plan has the Electrical tab and its page in the design PDF.', value: true, on: !!S.elecNew },
            ], onPick: (v) => { S.elecNew = v; A.saveSettings(); } }), 'elec')),
          h('p', { class: 'cap', text: 'A plan already made keeps what it was made with.' }),
        ];
      },
      place: () => [
        h('div', { class: 'g' },
          row('Empty places on a set', 'When a set has more places than panels. A place in winter shade stays empty first.', EMPTY[S.emptyAt] || EMPTY.front, () => pick({ title: 'Empty places on a set', options: Object.keys(EMPTY).map((v) => ({ label: EMPTY[v], value: v, on: (S.emptyAt || 'front') === v })), onPick: (v) => { S.emptyAt = v; A.saveSettings(); reopen(); if (A.state.plan && A.state.plan.solar.mode === 'auto') A.placePanels({ quiet: true }); } })),
          lenRow('wallGap', 'Wall gap', 'Inside face of the wall to the panels', 0, 3000),
          lenRow('itemGap', 'Clearance around objects, low structure', null, 0, 3000),
          lenRow('clearance', 'Clearance above objects and walls', 'Minimum gap between the steel and anything below it', 0, 2000),
          lenRow('steelClear', 'Side clearance of the steel', 'Minimum gap beside columns and bracing', 0, 1000),
          // 6.11 (Bharat, 10 Dec: "take it like 15-20mm gap from the tank.(then give warning till 0)")
          lenRow('tankGap', 'Civil block to a tank or pipe', 'Room to cast the block. Auto layout keeps it; placed by hand nearer, a warning', 0, 600)),
      ],
      sun: () => [
        h('div', { class: 'g' },
          row('Units per kW per year', 'Uttar Pradesh average: 1,310. Spread over the months', U.num(S.unitsPerKwp), () => pad({ kind: 'int', unit: 'units', title: 'Units per kW per year', sub: 'Uttar Pradesh average: 1,310 units per kW a year, spread over the months. Then the tilt, the facing and the shade of each roof are counted.', value: S.unitsPerKwp, min: 600, max: 2500, presets: [{ label: 'Uttar Pradesh · 1,310', value: 1310, on: S.unitsPerKwp === 1310 }], onDone: (v) => { S.unitsPerKwp = v; A.saveSettings(); reopen(); A.evaluate(); } })),
          row('Shade check, 21 December', 'Time window', R.hourText(S.checkFrom) + ' to ' + R.hourText(S.checkTo), () => pick({ title: 'Shade check hours', options: [[9, 15], [9.5, 15], [10, 15], [9, 16], [8.5, 15.5]].map(([a, b]) => ({ label: R.hourText(a) + ' to ' + R.hourText(b), value: [a, b], on: S.checkFrom === a && S.checkTo === b })), onPick: (v) => { S.checkFrom = v[0]; S.checkTo = v[1]; A.saveSettings(); reopen(); A.evaluate(); } }))),
      ],
      // 6.15.1: the address of the customer's design page (the Next.js project in web/, on his host). He types it; the
      // app checks it is a web address and opens it to see the setup check. Each design's link is made on it (6.15.2).
      designpage: () => {
        let val = S.designPage || '';
        const note = h('p', { class: 'hint', data: { note: 'designpage' }, text: 'The address your host gives after the deploy, for example suryax-design.netlify.app, or your own domain once it points there.' });
        const save = () => {
          const host = H.designHost(val);
          if (host === null) { note.className = 'hint red'; note.textContent = 'Not a web address. Type it as suryax-design.netlify.app or design.stgreenenergy.in.'; return; }
          S.designPage = host; A.saveSettings(); reopen();
        };
        return [
          h('div', { class: 'g' }, h('div', { class: 'field', style: { margin: '10px 12px' } },
            h('label', { text: 'Address' }),
            h('input', { class: 'inp', data: { field: 'designpage' }, value: val, placeholder: 'design.stgreenenergy.in', inputmode: 'url', autocapitalize: 'off', autocomplete: 'off', spellcheck: 'false', oninput: (e) => { val = e.target.value; }, onkeydown: (e) => { if (e.key === 'Enter') save(); } }),
            note)),
          h('div', { class: 'acts pad' }, h('button', { class: 'bt f bl', data: { act: 'savepage' }, text: 'Save', onclick: save })),
          S.designPage ? h('div', { class: 'g', style: { marginTop: '6px' } },
            h('button', { class: 'kv', data: { act: 'openpage' }, onclick: () => H.openLink('https://' + S.designPage + '/') }, h('span', { class: 'k' }, 'Open the address', h('small', { text: 'The setup check: three green pills when the host is ready' })), h('span', { class: 'vv', html: icon('chev', 18) }))) : null,
          h('p', { class: 'cap', text: S.designPage ? 'Each customer\'s design link is made on this address: https://' + S.designPage + '/d/ and the design\'s code.' : 'Each customer\'s design link is made on this address, with the design\'s code.' }),
        ];
      },
      phone: () => [
        who(),
        h('div', { class: 'g', style: { marginTop: '12px' } },
          RP.backup.can() ? h('button', { class: 'kv', data: { part: 'backup' }, onclick: () => { if (api) api.close(); RP.backup.sheet(); } }, h('span', { class: 'k' }, 'Backup folder', h('small', { text: 'Copies of plans, design PDFs and videos in ' + RP.backup.path() + '. They stay when the app is removed.' })), h('span', { class: 'vv', text: RP.backup.rowText() })) : null,
          row('Show feet with mm', 'On cards and the number pad, or the pad only', S.feet === 'pad' ? 'Pad only' : 'Cards and pad', () => { S.feet = S.feet === 'pad' ? 'cards' : 'pad'; A.saveSettings(); reopen(); A.redraw(); }),
          // 6.15.1 (the seventh paper, 3.1, 4): for a new executive's first plans; off, the working screen says nothing of done and missing
          row('Guide mode', 'For a new executive: the next step under the customer\'s name, the six steps of the plan under the top bar', S.guideMode ? 'On' : 'Off', () => pick({ title: 'Guide mode', sub: 'Before you share and the count on the Share tab stay either way.', options: [
            { label: 'Off', sub: 'Progress is shown in Share and the Checklist only', value: false, on: !S.guideMode },
            { label: 'On', sub: 'The next step and the six steps under the top bar, for training a new executive', value: true, on: !!S.guideMode },
          ], onPick: (v) => { S.guideMode = v; A.saveSettings(); reopen(); A.redraw(); } }), 'guide'),
          lenRow('eyeH', 'Eye height', 'Used when measuring with the phone', 1000, 2200),
          row('3D quality', 'Fast: for older phones', ({ auto: 'Normal', sharp: 'Sharp', fast: 'Fast' })[S.quality] || 'Normal', () => pick({ title: '3D quality', options: [['auto', 'Normal'], ['sharp', 'Sharp'], ['fast', 'Fast']].map(([v, l]) => ({ label: l, value: v, on: S.quality === v })), onPick: (v) => { S.quality = v; A.saveSettings(); SC.quality(v); if (A.state.res) A.rebuild(); reopen(); } })),
          // 6.3.2: moved here from Home's menu
          h('button', { class: 'kv', data: { part: 'selftest' }, onclick: () => { location.href = 'selftest.html'; } }, h('span', { class: 'k' }, 'Device check', h('small', { text: 'The 3D view, the camera and the compass, for a report' })), h('span', { class: 'vv', html: icon('chev', 18) }))),
      ],
    };
    api = sheet({ title: part[1], sub: part[2], tall: true, content: parts[key] });
  }
  H.settingsPart = settingsPart;
  /* 6.15.1: the host of an address as typed ("https://Design.stgreenenergy.in/", "suryax-design.netlify.app"):
     "design.stgreenenergy.in"; '' to clear it; null when it is not a web address */
  H.designHost = function (v) {
    let t = String(v || '').trim().toLowerCase();
    if (!t) return '';
    t = t.replace(/^[a-z]+:\/\//, '').replace(/[/?#].*$/, '').replace(/\.$/, '');
    return /^[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?(\.[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?)+$/.test(t) && /\.[a-z]{2,}$/.test(t) ? t : null;
  };
  /* a web page in the phone's browser (the app's own link opener), or a new tab on a computer */
  H.openLink = function (url) {
    const n = native();
    try { if (n && n.openUrl) n.openUrl(url); else root.open(url, '_blank', 'noopener'); } catch (e) { toast('Could not open ' + url); }
  };

  H.report = function () {
    const st = A.state;
    const data = { app: st.version || null, ua: navigator.userAgent, screen: [innerWidth, innerHeight, devicePixelRatio], when: new Date().toISOString(), camera: RP.cam.state(), log: logs.slice(-60), plan: st.plan };
    shareFile('suryax-problem-' + Date.now() + '.json', 'application/json', JSON.stringify(data), 'SuryaX problem report. Say in a line what went wrong.');
  };

  /* ---------- the menus (6.3.2) ----------
     A row of a menu: an icon, a name, one line saying what it is or where it stands, and its state. */
  const mrow = (ico, t, sub, val, fn, o) => {
    o = o || {};
    return h('button', { class: 'c', data: { m: o.key || t }, onclick: fn },
      h('span', { class: 'it soft' + (o.red ? ' rds' : ''), html: icon(ico, 18) }),
      h('div', { class: 'm' }, h('div', { class: 't' + (o.red ? ' red' : ''), text: t }), sub ? h('div', { class: 's', text: sub }) : null),
      val ? h('span', { class: 'v' + (o.vc ? ' ' + o.vc : ''), text: val }) : null,
      o.chev === false ? null : h('span', { class: 'chv', html: icon('chev', 16) }));
  };
  /* the outputs of a plan in one tap, from any tab */
  const quick = (list) => h('div', { class: 'qa' }, list.filter(Boolean).map(([ico, label, fn]) => h('button', { data: { q: label }, onclick: fn }, h('span', { class: 'it soft', html: icon(ico, 22) }), h('span', { text: label }))));

  /* The plan's menu (the dots in the top bar): the lead and its sync at the top, the outputs as tiles,
     the plan's own rows with where each stands, then Make a copy, How to use, and Delete apart. */
  H.planMenu = async function () {
    const st = A.state, p = st.plan;
    if (!p) return;
    if (st.temp) return tempMenu();
    const on = RP.arka.on(), L = p.lead, sync = on && L ? await RP.arka.state(p.id) : null;
    const res = st.res, nx = res ? A.guideNow() : null, checks = nx ? nx.steps.filter((x) => x.state === 'ok').length : 0, left = RP.doc.detailsLeft(p);
    const line = [p.site.title, res && res.count ? R.kwText(res.kwp) + ' · ' + res.count + ' panels' : null, p.site.address].filter(Boolean).join(' · ');
    sheet({ title: p.site.customer || 'This plan', sub: line || null, content: (api) => {
      const go = (fn) => () => { api.close(); fn(); };
      return [
        on ? h('div', { class: 'mhead' },
          L ? h('span', { class: 'tg mint', text: L.code }) : h('span', { class: 'tg wait', text: 'Not linked' }),
          sync ? h('span', { class: 'tg ' + (sync.kind === 'ok' ? 'ok' : sync.kind === 'err' ? 'late' : 'wait'), text: sync.kind === 'ok' ? 'Synced' : sync.kind === 'err' ? 'Sync failed' : 'Sync pending' }) : null) : h('div', { class: 'gap' }),
        quick([['file', 'Design PDF', go(() => RP.doc.open())], RP.video.can() ? ['video', 'Video', go(() => RP.video.open())] : null, ['image', 'Image', go(H.picture)], ['download', 'Plan file', go(() => H.planFile())]]),
        h('div', { class: 'lbl', text: 'This plan' }),
        h('div', { class: 'g ii' },
          mrow('user', 'Customer', [p.site.mobile, p.site.address].filter(Boolean).join(' · ') || 'Name, mobile, address', null, go(H.customer)),
          mrow('pencil', 'Project details', 'ST Green ID, payment, charges', left ? left + ' to fill' : 'Filled', go(() => RP.doc.details()), { vc: 'k' }),
          on ? mrow('link', L ? 'Linked lead' : 'Link to lead', L ? (sync ? sync.text : '') : 'Saved on this phone only', L ? L.code : null, go(() => RP.arka.leadSheet()), { vc: sync && sync.kind === 'err' ? 'r' : 'gn' }) : null,
          res ? mrow('list', 'Checklist', 'The six steps of the plan', checks + ' of 6 done', go(H.checks), { vc: 'k' }) : null,
          // 6.8: the Electrical layout, laid by hand: optional on a plan, off by default (Bharat, 9 Dec: "keep this optional")
          mrow('bolt', 'Electrical layout', RP.elecui.on() ? 'Inverter, meter board, earthing, cables, laid by hand' : 'Off: no tab, no page in the PDF', RP.elecui.on() ? 'On' : 'Off', go(() => RP.elecui.toggle()), { vc: RP.elecui.on() ? 'gn' : 'k', key: 'elec' })),
        h('div', { class: 'gap' }),
        h('div', { class: 'g ii' },
          mrow('copy', 'Make a copy', 'Another option for the same customer', null, go(H.copyPlan)),
          // 6.11 (Bharat, 10 Dec: "if we wanna start over everything is gone")
          mrow('undo', 'Start over', 'Redraw the house, clear the roof, or clear the whole site', null, go(H.startOver), { key: 'over' }),
          mrow('info', 'How to use', null, null, go(() => RP.guide.open()))),
        h('div', { class: 'gap' }),
        h('div', { class: 'g ii' }, mrow('trash', 'Delete this plan', null, null, go(H.deletePlan), { red: true, chev: false, key: 'delete' })),
        h('div', { class: 'gap' }),
      ];
    } });
  };
  /* a worked example or the sample site (not saved): keep it as a plan, or go back to its steps */
  function tempMenu() {
    const t = A.state.temp, ex = t.kind === 'example', cs = t.kind === 'case';
    sheet({ title: ex ? 'Worked example' : cs ? 'Sample' : 'Sample site', sub: (t.title ? t.title + '. ' : '') + 'Changes to it are not kept.', content: (api) => {
      const go = (fn) => () => { api.close(); fn(); };
      return [
        h('div', { class: 'msave' }, h('button', { class: 'bt f bl', data: { m: 'save' }, onclick: go(() => A.saveTemp()) }, ic('plus', 18), 'Save as a new plan'),
          h('div', { class: 'cap', text: 'Keeps a copy in the plans on this phone, with its own name. The ' + (ex ? 'example' : 'sample') + ' stays as it is.' })),
        ex ? h('div', { class: 'lbl', text: 'This example' }) : null,
        ex ? h('div', { class: 'g ii' },
          mrow('list', 'Site sketch and steps', 'Back to this example in How to use', null, go(() => RP.guide.example(t.id))),
          mrow('info', 'All worked examples', null, null, go(() => RP.guide.open()))) : null,
        // 6.14.3: a sample of How to use: its question and answer again
        cs ? h('div', { class: 'lbl', text: 'This sample' }) : null,
        cs ? h('div', { class: 'g ii' },
          mrow('info', 'Question and result', 'Recalculated for the design as it is now', null, go(() => RP.guide.card(t.id)), { key: 'card' }),
          mrow('list', 'All sample designs', null, null, go(() => RP.guide.open('samples')))) : null,
        h('div', { class: 'lbl', text: 'Outputs' }),
        quick([['file', 'Design PDF', go(() => RP.doc.open())], RP.video.can() ? ['video', 'Video', go(() => RP.video.open())] : null, ['image', 'Image', go(H.picture)], ['wa', 'Message', go(H.message)]]),
        h('div', { class: 'gap' }),
      ];
    } });
  }
  /* 6.11: start over: one change each, so Undo brings it back; the customer, the lead and Project details stay */
  H.startOver = function () {
    const p = A.state.plan;
    if (!p) return;
    const clear = (what) => {
      const W0 = A.state.res && A.state.res.W, H0 = W0 && W0.house, floors = H0 && H0.b.floors ? H0.b.floors : 2;
      let sel = null;
      A.change((pp) => {
        PL.clearPlan(pp, what);
        if (what === 'site') {
          const b = PL.makeBlock(pp, 'house', [4500, 6000], { l: 9000, w: 12000, floors });
          b.pts = [[0, 0], [9000, 0], [9000, 12000], [0, 12000]];
          pp.blocks.push(b);
          sel = b.id;
        }
      });
      if (sel) A.select({ kind: 'block', id: sel });
      toast(what === 'roof' ? 'Roof cleared. The house stays with its floors and roof edge. Undo brings it all back.' : 'Site cleared. Type the house\'s size on its card, or Redraw outline. Undo brings it all back.', 5000);
    };
    sheet({ title: 'Start over', sub: 'Each is one change: Undo brings it back. The customer, the lead and Project details stay.', content: (api) => {
      const go = (fn) => () => { api.close(); fn(); };
      return [
        h('div', { class: 'g ii' },
          mrow('ruler', 'Redraw the house outline', 'Wall by wall, from corner 1. What stands on the roof keeps its distances from its walls', null, go(() => {
            const H0 = A.state.res && A.state.res.W.house;
            if (!H0) { toast('This plan has no house.'); return; }
            A.select({ kind: 'block', id: H0.id });
            RP.draw.start(H0);
          }), { key: 'redraw' }),
          mrow('trash', 'Clear the roof', 'The house stays with its floors and roof edge. The mumty, tanks, ducts, sheds, keep free areas, our panels and the lightning arrester go', null, go(() => clear('roof')), { key: 'roof' }),
          mrow('trash', 'Clear the whole site', 'Every building, object and table is removed. A house of 9,000 × 12,000 to start from', null, go(() => clear('site')), { key: 'site', red: true })),
        h('p', { class: 'hint', style: { margin: '10px 16px' }, text: 'Clear the roof and Clear the whole site also take the parts of the Electrical layout off their walls.' }),
      ];
    } });
  };
  H.copyPlan = async function () {
    const p0 = A.state.plan;
    if (!p0) return;
    await A.save(true);
    const p = JSON.parse(JSON.stringify(p0));
    p.id = PL.newPlan(A.S).id;
    // 6.11: a copy is another plan of the same customer (and lead): the customer's name stays, the copy is named
    const mates = (await RP.store.listPlans()).filter((r) => (p0.lead && p0.lead.id ? r.leadId === p0.lead.id : !r.leadId && r.customer === p0.site.customer));
    p.site.title = 'Option ' + (mates.length + 1);
    p.created = p.updated = new Date().toISOString();
    await RP.store.savePlan(p);
    await RP.arka.saved(p);
    await A.openPlan(p.id);
    toast('Copy made and opened. The first plan is in the list as it was.');
  };
  H.deletePlan = async function () {
    const id = A.state.plan.id;
    await A.save(true);
    const text = (await RP.arka.deleteText(id)) || 'It will be removed from this phone.';
    if (await confirm({ title: 'Delete this plan?', text, yes: 'Delete', danger: true })) { A.state.plan = null; await RP.store.deletePlan(id); await RP.arka.forget(id); await RP.backup.forget(id); await RP.video.forget(id); A.showHome(); }
  };

  /* Home's menu: who is logged in, then Plans, Learn and App settings, each row saying what it does */
  H.homeMenu = function () {
    const me = RP.arka.on() ? RP.arka.me() : null;
    sheet({ title: me ? me.name || me.phone || 'Menu' : 'Menu', sub: me ? 'Logged in with Arka' + (me.phone ? ' · ' + me.phone : '') : null, content: (api) => {
      const go = (fn) => () => { api.close(); fn(); };
      return [
        h('div', { class: 'lbl', text: 'Plans' }),
        h('div', { class: 'g ii' },
          RP.arka.on() ? mrow('cloud', 'Plans in Arka', 'Plans of your leads in Arka', null, go(() => RP.arka.plansSheet())) : null,
          mrow('download', 'Import a plan file', 'A plan file sent from another phone', null, go(H.importPlan))),
        h('div', { class: 'lbl', text: 'Help' }),
        h('div', { class: 'g ii' },
          mrow('info', 'How to use', 'Workflow, guides and sample designs', null, go(() => RP.guide.open())),
          mrow('house', 'Sample site', 'A complete sample design. Not saved.', null, go(H.sample))),
        h('div', { class: 'gap' }),
        h('div', { class: 'g ii' }, mrow('gear', 'App settings', 'Company, documents, equipment, device', null, go(() => H.settings()))),
        h('div', { class: 'gap' }),
      ];
    } });
  };
  /* 6.3.2: the sample site opens without being saved. 6.15.0 (Bharat, 17 Dec: "and the sample house too"): it is the
     plan that shows what the app does (RP.examples, showcase); the first plan of the guide stays the plain one */
  H.sample = function () { const p = RP.examples.build('showcase', A.S); A.openTemp(p, { kind: 'sample', title: p.site.customer }); };
  H.firstPlan = function () { A.openTemp(PL.samplePlan(A.S), { kind: 'sample', title: 'Divesh Gupta' }); };
  H.importPlan = function () {
    const inp = h('input', { type: 'file', accept: '.json,application/json' });
    inp.onchange = async () => {
      const f = inp.files && inp.files[0];
      if (!f) return;
      try {
        let p = JSON.parse(await f.text());
        if (p && p.plan && p.ua) p = p.plan; // a problem report holds a plan
        if (!p || (p.v !== 5 && !p.roof)) throw new Error('Not a plan file');
        if (p.v !== 5) { if (!RP.v4) throw new Error('old'); p = await RP.v4.convert(p, A.S); }
        PL.normalise(p, A.S);
        const have = await RP.store.loadPlan(p.id);
        if (have) p.id = PL.newPlan(A.S).id;
        p.updated = new Date().toISOString();
        await RP.store.savePlan(p);
        await A.openPlan(p.id);
        toast('Plan imported');
      } catch (e) { toast(e.message === 'old' ? 'That is a plan from the old app. It cannot be opened here yet.' : 'That file is not a plan the app can open.'); }
    };
    inp.click();
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);

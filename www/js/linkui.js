/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved.
   Developed by Shravan Chaudhary for ST Green Energy, Agra. Proprietary software:
   not for copying or redistribution without his written permission. */
/* 6.20.0, the design link in the app (docs/archive/design-link-solution.md): one link to the customer in place of files. It
   opens the design page (design.html, on the web at Company settings, Design link): the roof in 3D, the sun, the
   units, and the approval.
   - Send makes the link of the plan as it stands (Arka gives the code) and opens the customer's chat with the message.
     A changed plan makes Design 2; the first link keeps Design 1 and names the new one.
   - What the customer does with it comes back from Arka: opened, for how long and which parts, a change asked for with
     the spot on the roof, the approval. It stands on the Share tab, in the plan's Design link sheet and on Home.
   - Preview opens the same page on this phone, with no network: also for showing it to the family at the visit, where
     the approval can be signed on this phone.
   Arka's side: supabase/SCHEMA.md of the ark repository, "The design link" (request R96). */
(function (root) {
  const RP = root.RP, A = RP.app, R = RP.report, LK = RP.link, SC = RP.scene, U = RP.units;
  const { h, icon, ic, sheet, toast, pick, confirm } = RP.ui;
  const LU = (RP.linkui = {});
  const X = () => RP.arka, HS = () => RP.share;
  const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  /* ---------- the words of a time ---------- */
  const clock = (d) => { const hh = d.getHours(); return (hh % 12 || 12) + ':' + String(d.getMinutes()).padStart(2, '0') + (hh < 12 ? ' am' : ' pm'); };
  const day = (d) => d.getDate() + ' ' + MON[d.getMonth()];
  /* today "4:12 pm", yesterday "yesterday, 4:12 pm", else "26 Dec" (long: with the hour) */
  function when(t, long) {
    const d = new Date(t), now = new Date(), y = new Date(now.getTime() - 86400000);
    if (d.toDateString() === now.toDateString()) return clock(d);
    if (d.toDateString() === y.toDateString()) return 'yesterday, ' + clock(d);
    return day(d) + (long ? ', ' + clock(d) : '');
  }
  LU.when = when;
  const cap = (t) => t.charAt(0).toUpperCase() + t.slice(1);
  const span = (s) => (s < 60 ? Math.max(1, Math.round(s)) + ' s' : Math.round(s / 60) + ' min');
  const PART = { cover: 'Overview', position: 'Position on the roof', structure: 'Structure', sun: 'Sun and shade', access: 'Sunlight on the roof', generation: 'Generation', equipment: 'Equipment', next: 'Next steps', approval: 'Approval', model: 'Full view' };
  const HOW = { link: 'On the design page', visit: 'At the visit, on the phone of the team', paper: 'On paper', whatsapp: 'On WhatsApp' };

  /* ---------- what is known of the links ---------- */
  // { by, at, of: { plan id: the newest link of the plan as Arka last said it }, all: { plan id: every link of it } }
  let kept = { by: '', at: 0, of: {}, all: {} }, seen = {}, mineAt = 0, noArka = false;
  const who = () => (X().me() || {}).staff_id || '';
  LU.init = async function () {
    const k = await RP.store.get('design.links');
    if (k && k.of) kept = Object.assign({ by: '', at: 0, of: {}, all: {} }, k);
    seen = (await RP.store.get('design.seen')) || {};
  };
  const save = () => RP.store.set('design.links', JSON.parse(JSON.stringify(kept)));
  function mine() { if (kept.by !== who()) kept = { by: who(), at: 0, of: {}, all: {} }; return kept; }
  /* the newest link of a plan that is switched on, else the newest; null: none known */
  LU.of = (id) => (X().configured && kept.by === who() && kept.of[id]) || null;
  function put(id, one) {
    const k = mine(), all = (k.all[id] || []).filter((x) => x.code !== one.code).concat([one]).sort((a, b) => b.rev - a.rev);
    k.all[id] = all; k.of[id] = all.find((x) => !x.off) || all[0];
    save();
    return one;
  }
  /* is this the design the plan makes now? By its fingerprint; a link from before one was kept: by the plan's version */
  const fresh = (p, L) => !!L && (L.mark ? L.mark === LK.mark(p, A.S) : L.plan_version === X().versionOf(p.id));
  /* the link of the open plan as it stands: switched on and of the design on the screen; else null */
  LU.current = function (p) { p = p || A.state.plan; const L = p ? LU.of(p.id) : null; return L && !L.off && fresh(p, L) ? L : null; };
  LU.url = function (L) { L = L || LU.current(); return L && A.S.designPage ? LK.url(A.S.designPage, L.code) : ''; };
  const openAsks = (L) => ((L && L.requests) || []).filter((q) => !q.done_at);
  /* what of the link a document shows (its code, the approval): part of the key of the document kept (doc.js) */
  LU.docMark = function (p) { const L = LU.current(p); return L ? [LU.url(L), L.rev, L.approved ? L.approved.at : ''].join('|') : ''; };

  /* ---------- from Arka ---------- */
  const why = (e) => {
    const c = e && e.code;
    if (c === 'network' || c === 'server' || c === 'busy') return 'No connection to Arka. The design link requires the network.';
    if (c === 'no_lead') return 'Link the plan to a lead first.';
    if (c === 'replaced') return 'A newer design of this plan is active.';
    if (c === 'approved_by_client') return 'Approved by the customer on the design page. It cannot be changed here.';
    if (c === 'refused' && e.status === 404) return 'The design link is not set up in Arka. Contact Shravan.';
    if (c === 'nothing') return 'No panels on this plan.';
    return X().errText(e);
  };
  LU.why = why;
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  /* what this phone knows beside Arka's answer stays with a link: the signature (the list for Home has none), the lead's
     name and code (the list of a plan has none), what its page was last made with */
  function keepOwn(was, list) {
    for (const x of list) {
      const o = (was || []).find((q) => q.code === x.code);
      if (!o) continue;
      for (const f of ['packed', 'lead_name', 'lead_code', 'said']) if (o[f] != null && x[f] == null) x[f] = o[f];
      if (x.approved && o.approved && o.approved.sign && !x.approved.sign) x.approved.sign = o.approved.sign;
    }
  }
  /* the links of one plan; true when something changed */
  LU.refresh = async function (id) {
    if (!X().on() || !navigator.onLine || !id) return false;
    const list = (await X().rpc('design_links_of', { p_plan: id })) || [], k = mine(), was = k.all[id];
    k.all[id] = list;
    if (list.length) k.of[id] = list.find((x) => !x.off) || list[0]; else delete k.of[id];
    keepOwn(was, list);
    const now = !same(was, list);
    if (now) { save(); tell(k.of[id]); }
    return now;
  };
  /* the newest link of every plan of the person, for Home: at the start, when the app comes back, once a minute at most */
  LU.refreshMine = async function (force) {
    if (!X().on() || !navigator.onLine || noArka) return false;
    if (!force && Date.now() - mineAt < 60000) return false;
    mineAt = Date.now();
    let list;
    try { list = (await X().rpc('design_links_mine', { p_limit: 200 })) || []; } catch (e) { if (e.code === 'refused' && e.status === 404) noArka = true; return false; }
    const k = mine();
    let any = false;
    for (const x of list) {
      const was = k.of[x.plan_id];
      keepOwn(was ? [was] : [], [x]);
      const L = was && was.code === x.code ? Object.assign({}, was, x) : x;
      if (same(was, L)) continue;
      any = true; k.of[L.plan_id] = L;
      k.all[L.plan_id] = (k.all[L.plan_id] || []).filter((x) => x.code !== L.code).concat([L]).sort((a, b) => b.rev - a.rev);
      tell(L);
    }
    k.at = Date.now();
    if (any) { save(); draw(); }
    return any;
  };
  /* the screen that shows the links drawn again */
  function draw() {
    const st = A.state;
    if (st.screen === 'home') A.drawHome();
    else if (st.screen === 'edit' && st.tab === 'share') A.redraw();
  }
  LU.start = () => { LU.refreshMine(true); };
  LU.resume = () => { LU.refreshMine(); if (A.state.screen === 'edit' && A.state.plan && LU.of(A.state.plan.id)) LU.refresh(A.state.plan.id).then((x) => { if (x) draw(); }).catch(() => {}); };
  setInterval(() => { if (!document.hidden && A.state && A.state.screen === 'home') LU.refreshMine(); }, 60000);

  /* news of a customer, once on this phone: a word at the foot of the screen, then its row on Home */
  const nameOf = (L) => L.lead_name || (A.state.plan && A.state.plan.id === L.plan_id && A.state.plan.site.customer) || L.lead_code || 'The customer';
  let told = null;
  function tell(L) {
    if (!L) return;
    if (!told) { told = new Set(); setTimeout(() => {}, 0); }
    const a = L.approved && L.approved.how === 'link' ? 'a' + L.code + L.approved.at : '', q = openAsks(L)[0], b = q ? 'q' + q.id : '';
    for (const [key, words, t] of [[a, nameOf(L) + ': Design ' + L.rev + ' approved', a && L.approved.at], [b, nameOf(L) + ': change requested', q && q.at]]) {
      if (!key || told.has(key)) continue;
      told.add(key);
      // only what has just happened: an app opened after a week does not call out the week
      if (Date.now() - new Date(t).getTime() < 15 * 60000 && !view) toast(words, 6000);
    }
  }

  /* ---------- the address of the page ---------- */
  /* Typed once by whoever may change Arka's Settings (Shravan), it is kept in Arka and every phone of the team has it with
     its login check. host: what Arka says ('' none; undefined: an Arka from before the design link) */
  LU.host = function (host) {
    const S = A.S, may = !!(X().me() || {}).settings;
    if (host === undefined) return;
    if (S.designPage && may && (S.designPageFrom === 'wait' || (!host && S.designPageFrom !== 'team'))) { LU.setHost(S.designPage, true); return; }   // typed here, not in Arka yet
    if (S.designPageFrom === 'wait') return;
    if (host ? S.designPage === host && S.designPageFrom === 'team' : S.designPageFrom !== 'team') return;
    S.designPage = host; S.designPageFrom = host ? 'team' : '';
    A.saveSettings(); draw();
  };
  /* typed in Company settings; true: kept in Arka for every phone */
  LU.setHost = async function (host, quiet) {
    const S = A.S, may = X().on() && !!(X().me() || {}).settings;
    S.designPage = host; S.designPageFrom = may ? 'wait' : '';
    A.saveSettings();
    if (!may) return false;
    try { await X().rpc('design_host', { p_host: host }); } catch (e) {
      // (not in Arka: this phone uses it; without the network it goes there with the next login check)
      if (e.code !== 'network' && e.code !== 'server' && e.code !== 'busy') { S.designPageFrom = ''; A.saveSettings(); }
      if (!quiet) toast(S.designPageFrom === 'wait' ? 'Saved on this phone. It syncs automatically when the phone is online.' : 'Saved on this phone only.', 4000);
      return false;
    }
    S.designPageFrom = host ? 'team' : '';
    A.saveSettings();
    if (!quiet) toast(host ? 'Saved for every phone of the team' : 'Address removed on every phone of the team', 4000);
    return true;
  };

  /* ---------- the design for the page ---------- */
  const version = () => { const v = A.state.version; return v && v.version ? 'SuryaX ' + v.version + (v.build ? ', build ' + v.build : '') : 'SuryaX'; };
  function company() {
    const c = RP.doc.company(), ask = HS().contact();
    const logo = /^data:image\//.test(c.logo || '') && c.logo.length < 90000 ? c.logo : undefined;   // (a larger one stays the page's own)
    return { name: c.name || 'ST Green Energy', phone: c.phone || '', web: c.web || '', logo, ask };
  }
  LU.pack = async function (o) {
    o = o || {};
    const say = o.say || (() => {}), p = A.state.plan;
    for (let i = 0; A.state.busy && i < 80; i++) await new Promise((ok) => setTimeout(ok, 250));
    const res = A.state.res;
    if (!p || !res || !res.count) { const e = new Error('nothing'); e.code = 'nothing'; throw e; }
    if (!res.shade) R.shadeOf(p, A.S, res);
    if (!A.yearNow()) say('Calculating annual shade');
    const year = A.yearNow() || (await A.year());
    say('Calculating sunlight on the roof');
    const map = await RP.sunmap.roofs(p, res, { pause: () => new Promise((ok) => setTimeout(ok, 0)), cancelled: () => A.state.res !== res });
    say('Rendering the roof');
    const poster = o.poster ? RP.doc.poster(800, 750) : '';
    return LK.pack(p, A.S, res, { year, map, poster, company: company(), steps: LK.steps(A.S), note: o.note, app: version() });
  };
  /* makes the link of the plan as it stands, or gives the one it has. o: { note (what changed), quiet }. null: not made,
     and the reason said (o.quiet: thrown) */
  LU.make = async function (o) {
    o = o || {};
    const wait = RP.motion.screen(document.body, 'Preparing the design', 'page', 'all'), line = wait.el.querySelector('.ld-t'), say = (t) => { line.textContent = t; };
    try {
      await RP.motion.painted();
      const design = await LU.pack({ note: o.note, poster: true, say });
      say('Syncing the plan');
      let v = await X().synced(), L = null;
      say('Creating the design link');
      for (let i = 0; !L; i++) {
        // (what Arka did not have at the start it may have by now)
        try { L = await X().rpc('design_link_make', { p_plan: A.state.plan.id, p_version: v, p_design: design, p_app: version() }); } catch (e) { if (e.code !== 'stale_version' || i > 1) throw e; v = await X().synced(); }
      }
      noArka = false;
      put(A.state.plan.id, L);
      return L;
    } catch (e) {
      console.log('ROOFAPP design link ' + ((e && (e.code || e.message)) || e));
      if (o.quiet) throw e;
      toast(why(e), 5000);
      return null;
    } finally { wait.gone(); }
  };

  const short = (t, n) => { const s = String(t || '').replace(/\s+/g, ' ').trim(), m = n || 64; return s.length > m ? s.slice(0, m - 2).trim() + '\u2026' : s; };
  /* ---------- where it stands, in one line ---------- */
  /* { key, sub, att (it asks for something), send (the word of the button), good } of the open plan */
  LU.status = function () {
    const p = A.state.plan, L = p ? LU.of(p.id) : null, on = L && !L.off, now = on && fresh(p, L);
    if (!p) return { key: 'none', sub: '' };
    if (A.state.temp) return { key: 'temp', sub: 'Preview of the customer\'s page' };
    // (7.0.0: only the Owner can set it: for the others it is said, without a button)
    if (!A.S.designPage) return { key: 'setup', sub: 'Design page address not set', att: true, send: RP.company.may() ? 'Set up' : '' };
    if (!X().on()) return { key: 'login', sub: 'Requires the Arka login' };
    if (!p.lead || !p.lead.id) return { key: 'lead', sub: 'Plan not linked to a lead', att: true, send: 'Link' };
    if (!A.state.res || !A.state.res.count) return { key: 'empty', sub: 'No panels on this plan' };
    // 7.0.0: a table that does not fit: a new design is not sent (what was sent before keeps its state)
    const u = A.unfit(); if (u && !(L && L.approved && now)) return { key: 'unfit', sub: u.short || 'A table does not fit', att: true, send: 'Resolve' };
    if (!L) return { key: 'none', sub: p.told ? '3D design page, by phone: no approval' : '3D design page with approval', send: 'Send' };
    if (!on) return { key: 'off', sub: 'Switched off', send: 'Send' };
    if (L.approved) return now ? { key: 'approved', sub: 'Approved by ' + L.approved.name + ', ' + when(L.approved.at), more: L.approved.name + ', ' + when(L.approved.at, true), good: true } : { key: 'changed', sub: 'Plan changed after the approval of Design ' + L.rev, att: true, send: 'Send Design ' + (L.rev + 1) };
    if (!now) return { key: 'stale', sub: (openAsks(L).length ? 'Change requested. ' : '') + 'Plan changed since Design ' + L.rev, att: true, send: 'Send Design ' + (L.rev + 1) };
    if (openAsks(L).length) return { key: 'asked', sub: 'Change requested: ' + short(openAsks(L)[0].text), more: short(openAsks(L)[0].text), att: true };
    if (!L.sent_at && !L.opened) return { key: 'made', sub: 'Design ' + L.rev + ' created, not sent', send: 'Send' };
    if (L.viewing && Date.now() - new Date(L.seen_at).getTime() < 120000) return { key: 'viewing', sub: 'Open on the customer\'s screen now', good: true };
    if (L.opened) return { key: 'opened', sub: 'Opened ' + (L.opened === 1 ? 'once' : L.opened + ' times') + ', last ' + when(L.last_opened), good: true };
    return { key: 'sent', sub: 'Design ' + L.rev + ' sent ' + when(L.sent_at) + ', not opened' };
  };
  /* its row on the Share tab */
  LU.row = function () {
    const s = LU.status(), L = LU.current();
    // what Arka knows by now, asked for when the tab is drawn (20 seconds apart)
    const p = A.state.plan;
    if (p && !A.state.temp && LU.of(p.id) && Date.now() - rowAt > 20000) { rowAt = Date.now(); LU.refresh(p.id).then((x) => { if (x) draw(); }).catch(() => {}); }
    return h('div', { class: 'c lk-row', role: 'button', tabindex: '0', data: { act: 'designlink', link: s.key }, onclick: () => (s.key === 'temp' ? LU.preview() : LU.open()) },
      h('span', { class: 'it ' + (s.key === 'approved' || s.good ? 'gn' : s.att ? 'yl' : 'gn'), html: icon(L && L.approved ? 'check' : 'link', 18) }),
      h('div', { class: 'm' }, h('div', { class: 't', text: 'Design link' }), h('div', { class: 's' + (s.att ? ' att' : ''), text: s.sub })),
      s.send ? h('button', { class: 'bt sm f', data: { act: 'sendlink' }, text: s.send, onclick: (e) => { e.stopPropagation(); act(s); } }) : h('span', { class: 'chv', html: icon('chev', 16) }));
  };
  let rowAt = 0;
  /* the button of a state */
  function act(s) {
    if (s.key === 'setup') return HS().settings('designpage');
    if (s.key === 'lead') return X().pickLead({ title: 'Select lead', onPick: (l) => X().link(l) });
    if (s.key === 'unfit') return A.goTo(A.unfit().ref);
    return LU.send();
  }

  /* ---------- sending ---------- */
  /* the message with the link into the customer's chat: one press of Send there. o.remind: the same link once more */
  LU.send = async function (o) {
    o = o || {};
    const s = LU.status();
    if (A.unfit()) { A.canSend(); return; }
    if (['temp', 'setup', 'login', 'lead', 'empty'].includes(s.key)) { if ((s.key === 'setup' && RP.company.may()) || s.key === 'lead') act(s); else toast(s.key === 'temp' ? 'Sample plan. The design link is sent from a customer\'s plan.' : s.sub); return; }
    const p = A.state.plan, was = LU.of(p.id);
    let L = LU.current(), note = o.note;
    // a revised design: what changed, in his words (or nothing), before it goes
    if (!L && was && o.note === undefined) return revised(was);
    if (!L) { L = await LU.make({ note }); if (!L) return; } else if (!L.approved && L.packed !== packKey()) {
      // the same design with other lines of the company or other steps: its page is brought up to date
      const again = await LU.make({ note: note === undefined ? L.said : note });
      if (again) L = again;
    }
    // (7.0.0: said, what changed in this design: Preview shows it as the customer's page does)
    const pk = LU.of(p.id); if (pk) { pk.packed = packKey(); if (note) pk.said = note; save(); }
    const text = R.shareText(p, A.S, A.state.res, A.yearNow(), { kind: 'link', url: LU.url(L), revised: L.rev > 1, note, remind: !!o.remind, contact: HS().contact(), company: RP.doc.company() });
    const to = HS().to(), test = RP.testapp && RP.testapp.on;
    // (a link of SuryaX Test does not open: whoever gets the message reads that first)
    const words = test ? 'SuryaX Test. The link in this message does not open.\n\n' + text : text;
    if (to) HS().chat([{ kind: 'text', text: words }], to); else HS().text(words);
    LU.sent(L);
  };
  // (7.0.0: and once a plan from a phone call was measured, its page has the approval)
  const packKey = () => X().hash([company(), LK.steps(A.S), A.S.tolerance || 0].concat(A.state.plan && A.state.plan.told ? ['told'] : []));
  function revised(was) {
    let note = '';
    sheet({ title: 'Send Design ' + (was.rev + 1), sub: 'Replaces Design ' + was.rev + '. The earlier link remains active and refers to this design.', content: (api) => [
      h('div', { class: 'field', style: { marginTop: '6px' } }, h('label', { text: 'What changed (optional)' }),
        h('textarea', { class: 'inp', rows: '3', maxlength: '300', data: { field: 'linknote' }, placeholder: 'For example: panels moved 1 m to the rear', oninput: (e) => { note = e.target.value; } }),
        h('p', { class: 'hint', text: 'Shown on the design page and in the message.' })),
      h('div', { class: 'acts pad', style: { marginTop: '14px' } }, h('button', { class: 'bt f bl', data: { act: 'sendrevised' }, onclick: () => { api.close(); setTimeout(() => LU.send({ note: note.replace(/\s+/g, ' ').trim() }), 200); } }, ic('chat', 18), 'Send design link')),
    ] });
  }
  /* it went: kept at once, and said to Arka (again later when there is no network) */
  LU.sent = async function (L) {
    L.sent_at = new Date().toISOString();
    put(L.plan_id, L);
    draw();
    try { put(L.plan_id, Object.assign({ packed: L.packed }, await X().rpc('design_link_sent', { p_code: L.code }))); } catch (e) { const w = (await RP.store.get('design.wait')) || []; if (!w.includes(L.code)) RP.store.set('design.wait', w.concat([L.code])); }
    draw();
  };
  LU.flush = async function () {
    const w = (await RP.store.get('design.wait')) || [];
    if (!w.length || !X().on() || !navigator.onLine) return;
    await RP.store.set('design.wait', []);
    for (const code of w) { try { const L = await X().rpc('design_link_sent', { p_code: code }); put(L.plan_id, L); } catch (e) { if (e.code === 'network' || e.code === 'server') { const n = (await RP.store.get('design.wait')) || []; RP.store.set('design.wait', n.concat([code])); } } }
  };

  /* ---------- the sheet ---------- */
  LU.open = function () {
    const p = A.state.plan;
    if (!p) return;
    // 7.0.0: drawn again whenever what it shows is not what is known now. The answer may have come through another question asked at the same moment (the Share tab under this
    // sheet asks too): then this one brings nothing new, and the signature of the customer stayed out of the sheet
    let timer = 0, seen = '';
    const known = () => JSON.stringify([mine().all[p.id] || null, LU.of(p.id) || null]);
    const api = sheet({ title: 'Design link', tall: true, cls: 'lk', content: (me) => { seen = known(); return body(me); }, onClose: () => clearInterval(timer) });
    const ask = () => { if (LU.of(p.id)) LU.refresh(p.id).then(() => { if (api.isOpen() && known() !== seen) { api.refresh(); draw(); } }).catch(() => {}); };
    ask();
    timer = setInterval(() => { if (!document.hidden) ask(); }, 20000);
    return api;
  };
  const kv = (label, sub, val, fn, key) => h(fn ? 'button' : 'div', { class: 'kv', data: key ? { row: key } : {}, onclick: fn || null }, h('span', { class: 'k' }, label, sub ? h('small', { text: sub }) : null), h('span', Object.assign({ class: 'vv' + (fn ? '' : ' dark') }, val == null ? { html: icon('chev', 18) } : { text: val })));
  function body(api) {
    const p = A.state.plan, s = LU.status(), L = LU.of(p.id), now = LU.current(), all = (kept.all[p.id] || []), out = [];
    const again = (fn) => async () => { try { await fn(); } catch (e) { toast(why(e), 5000); } if (api && api.isOpen()) api.refresh(); draw(); };
    // where it stands
    const HEAD = { approved: ['Approved', 'check', 'ok'], changed: ['Changed after approval', 'alert', 'late'], stale: ['Plan changed', 'alert', 'late'], asked: ['Change requested', 'asked', 'late'], viewing: ['Viewing now', 'eye', 'ok'], opened: ['Opened', 'eye', 'ok'], sent: ['Sent', 'chat', ''], made: ['Created', 'link', ''], off: ['Switched off', 'link', ''], none: ['Not sent', 'link', ''], setup: ['Setup required', 'gear', 'late'], lead: ['No lead', 'lead', 'late'], login: ['Not logged in', 'user', ''], empty: ['No panels', 'panel', ''], unfit: ['Does not fit', 'alert', 'late'], temp: ['Sample plan', 'training', ''] }[s.key] || ['', 'link', ''];
    out.push(h('div', { class: 'lk-st ' + HEAD[2], data: { state: s.key } }, h('span', { class: 'i', html: icon(HEAD[1], 24) }), h('div', { class: 'm' }, h('b', { text: HEAD[0] }), h('span', { text: s.more || s.sub })),
      s.key === 'approved' && L.approved.sign && L.approved.sign.s ? h('div', { class: 'lk-sign', html: signSvg(L.approved.sign) }) : null));
    // the next step, one button
    const late = s.key === 'sent' && Date.now() - new Date(L.sent_at).getTime() > 20 * 3600000;
    const main = s.send ? [s.key === 'setup' ? 'Set the address' : s.key === 'lead' ? 'Select lead' : s.key === 'none' || s.key === 'made' || s.key === 'off' ? 'Send design link' : s.send, () => act(s)] : late ? ['Send reminder', () => LU.send({ remind: true })] : null;
    // 7.0.0 (the lead, 27 Dec): Preview is the second full button under it, no tile alone in a row
    out.push(h('div', { class: 'acts pad' }, main ? h('button', { class: 'bt f bl', data: { act: 'linkmain' }, onclick: () => { api.close(); setTimeout(main[1], 200); } }, ic(s.key === 'setup' ? 'gear' : s.key === 'lead' ? 'lead' : s.key === 'unfit' ? 'table' : 'chat', 18), main[0]) : null,
      h('button', { class: 'bt tn bl', data: { q: 'preview' }, onclick: () => { api.close(); LU.preview(); } }, ic('eye', 18), 'Preview')));
    if (RP.testapp && RP.testapp.on) out.push(h('p', { class: 'cap', data: { note: 'testapp' }, text: 'SuryaX Test: the link does not open on the web.' }));
    // what can be done with it
    const url = LU.url(L && !L.off ? L : null);
    const tile = (ico, label, fn, key) => h('button', { data: { q: key }, onclick: fn }, h('span', { class: 'it soft', html: icon(ico, 22) }), h('span', { text: label }));
    if (url) out.push(h('div', { class: 'qa lk-qa three' },
      now ? tile('chat', main ? 'Send' : 'Send again', () => { api.close(); setTimeout(() => LU.send(), 200); }, 'again') : null,
      tile('copy', 'Copy link', () => copy(url), 'copy'),
      tile('qr', 'QR code', () => LU.qrSheet(url, L), 'qr')));
    if (!L) return out;
    // the changes the customer asks for, with the spot shown on the roof
    const asks = L.requests || [];
    if (asks.length) out.push(h('div', { class: 'lbl', text: 'Change requests' }), h('div', { class: 'g', data: { list: 'asks' } }, asks.map((q) => h('div', { class: 'c lk-ask' + (q.done_at ? ' ok' : ''), data: { ask: q.id } },
      h('div', { class: 'm' }, h('div', { class: 'lk-q', text: q.text }), h('div', { class: 's', text: [q.name, when(q.at, true), q.done_at ? 'Done' : ''].filter(Boolean).join(' \u00b7 ') }),
        h('div', { class: 'lk-acts' }, q.pin && Array.isArray(q.pin.p) ? h('button', { class: 'bt sm tn', data: { act: 'spot' }, text: 'Show the spot', onclick: () => { api.close(); LU.spot(q); } }) : null,
          h('button', { class: 'bt sm gy', data: { act: 'askdone' }, text: q.done_at ? 'Reopen' : 'Mark as done', onclick: again(async () => put(p.id, await X().rpc('design_request_done', { p_id: q.id, p_done: !q.done_at }))) })))))));
    // what the customer did
    const parts = Object.entries(L.parts || {}).filter((x) => PART[x[0]] && x[1] >= 3).sort((a, b) => b[1] - a[1]).slice(0, 4);
    out.push(h('div', { class: 'lbl', text: 'Activity, Design ' + L.rev }), h('div', { class: 'g', data: { list: 'activity' } },
      kv('Created', L.made_by || null, cap(when(L.made_at, true))),
      kv('Sent', L.sent_by || null, L.sent_at ? cap(when(L.sent_at, true)) : 'Not sent'),
      kv('Opened', L.opened ? 'Last ' + when(L.last_opened, true) : null, L.opened ? (L.opened === 1 ? 'Once' : L.opened + ' times') : 'Not opened', null, 'opened'),
      L.seconds >= 5 ? kv('Time on the page', parts.map(([k, v]) => PART[k] + ' ' + span(v)).join(' \u00b7 ') || null, span(L.seconds), null, 'time') : null));
    // the approval
    out.push(h('div', { class: 'lbl', text: 'Approval' }), h('div', { class: 'g', data: { list: 'approval' } },
      L.approved ? [kv('Approved by', HOW[L.approved.how] + (L.approved.by ? ' \u00b7 recorded by ' + L.approved.by : ''), L.approved.name, null, 'approved'), kv('Date', 'Design ' + L.rev + ', code ' + LK.codeText(L.code), cap(when(L.approved.at, true))),
        L.approved.how !== 'link' ? kv('Withdraw the approval', 'Recorded by mistake', null, async () => { if (await confirm({ title: 'Withdraw the approval?', text: 'The approval of Design ' + L.rev + ' is removed. The log in Arka keeps the entry.', yes: 'Withdraw', danger: true })) await again(async () => put(p.id, await X().rpc('design_link_approve', { p_code: L.code, p_how: null })))(); }, 'unapprove') : null]
        : p.told ? kv('No approval', 'Details by phone: approved after measuring on site', '') : now ? kv('Record approval', 'Given at the visit, on paper or on WhatsApp', null, () => record(L, again), 'record') : kv('Not approved', 'Design ' + L.rev, 'Pending')));
    // the designs before it, and the link itself
    const old = all.filter((x) => x.code !== L.code);
    if (old.length) out.push(h('div', { class: 'lbl', text: 'Other designs' }), h('div', { class: 'g', data: { list: 'designs' } }, old.map((x) => kv('Design ' + x.rev, [x.approved ? 'Approved by ' + x.approved.name : x.opened ? 'Opened ' + (x.opened === 1 ? 'once' : x.opened + ' times') : 'Not opened', x.off ? 'switched off' : ''].filter(Boolean).join(' \u00b7 '), day(new Date(x.made_at)), x.off ? null : () => HS().openLink(LU.url(x) + '?staff=1')))));
    out.push(h('div', { class: 'g', style: { marginTop: '14px' } }, url ? kv('Open in the browser', 'Not counted as an opening of the customer', null, () => HS().openLink(url + '?staff=1'), 'browser') : null, kv(L.off ? 'Switch the link on' : 'Switch the link off', L.off ? 'The page of Design ' + L.rev + ' opens again' : 'The page stops opening. The design and its approval are kept.', null, async () => {
      if (!L.off && !(await confirm({ title: 'Switch the link off?', text: 'The page of Design ' + L.rev + ' stops opening for the customer.', yes: 'Switch off', danger: true }))) return;
      await again(async () => put(p.id, await X().rpc('design_link_off', { p_code: L.code, p_off: !L.off })))();
    }, 'off')));
    out.push(h('p', { class: 'cap', text: 'Design code ' + LK.codeText(L.code) + '. ' + (url || '') }));
    return out;
  }
  const signSvg = (sg) => { let d = ''; for (const q of sg.s || []) { d += 'M' + (+q[0] || 0) + ' ' + (+q[1] || 0); for (let i = 2; i + 1 < q.length; i += 2) d += 'L' + (+q[i] || 0) + ' ' + (+q[i + 1] || 0); } return '<svg viewBox="0 0 ' + (+sg.w || 600) + ' ' + (+sg.h || 200) + '"><path d="' + d + '"/></svg>'; };
  LU.signSvg = signSvg;
  function copy(url) { try { navigator.clipboard.writeText(url).then(() => toast('Link copied'), () => HS().text(url)); } catch (e) { HS().text(url); } }
  /* the code to scan with the customer's phone at the visit */
  LU.qrSheet = function (url, L) {
    const q = RP.qr.make(url);
    sheet({ title: 'QR code', sub: 'Scanned with the customer\'s phone camera, it opens the design.', content: () => [
      h('div', { class: 'lk-qr', data: { qr: q ? String(q.n) : '' }, html: q ? '<svg viewBox="-4 -4 ' + (q.n + 8) + ' ' + (q.n + 8) + '" shape-rendering="crispEdges" role="img" aria-label="QR code of the design link"><path d="' + RP.qr.path(q) + '"/></svg>' : '' }),
      h('p', { class: 'lk-url', text: url.replace(/^https:\/\//, '') }), L ? h('p', { class: 'cap', style: { textAlign: 'center' }, text: 'Design ' + L.rev + ', code ' + LK.codeText(L.code) }) : null] });
  };
  /* an approval that did not come by the page */
  function record(L, again) {
    pick({ title: 'Record approval', sub: 'Design ' + L.rev, options: [
      { label: 'Sign on this phone', sub: 'The customer reviews the page here, enters the name and signs', value: 'visit', icon: 'sign' },
      { label: 'On paper', sub: 'The printed design or the site form is signed', value: 'paper', icon: 'file' },
      { label: 'On WhatsApp', sub: 'The customer confirmed in a message', value: 'whatsapp', icon: 'chat' }],
    onPick: (v) => {
      if (v === 'visit') { while (RP.ui.back()); setTimeout(() => LU.preview({ to: 'approval' }), 200); return; }
      let name = A.state.plan.site.customer || '';
      sheet({ title: v === 'paper' ? 'Approved on paper' : 'Approved on WhatsApp', sub: 'Design ' + L.rev + ', code ' + LK.codeText(L.code), content: (api) => [
        h('div', { class: 'field', style: { marginTop: '6px' } }, h('label', { text: 'Approved by' }), h('input', { class: 'inp', data: { field: 'approver' }, value: name, maxlength: '80', autocomplete: 'off', oninput: (e) => { name = e.target.value; } })),
        h('div', { class: 'acts pad', style: { marginTop: '14px' } }, h('button', { class: 'bt f bl', data: { act: 'approverec' }, text: 'Record approval', onclick: () => { api.close(); again(async () => put(L.plan_id, await X().rpc('design_link_approve', { p_code: L.code, p_how: v, p_name: name.trim() || null })))(); } }))] });
    } });
  }
  /* the spot a customer showed on the roof, on the model of the plan */
  LU.spot = function (q) {
    const p = q.pin.p, st = A.state;
    if (!st.res) return;
    if (A.trayLow) A.trayLow(true);
    RP.edit.ask({ p, text: q.text });
  };

  /* ---------- the page on this phone ---------- */
  /* Preview: the customer's page itself over the app, from the plan on the phone: with no network, and full of the same
     numbers. For checking it before it goes, and for showing it to the family at the visit. o.to: 'approval', at its foot */
  let view = null;
  LU.preview = async function (o) {
    if (view) return;
    if (!A.state.res || !A.state.res.count) { toast('No panels on this plan.'); return; }
    if (A.unfit() && !A.state.temp) { A.canSend(); return; }   // (it is what the family sees and approves at the visit)
    if (A.state.play) A.play(false);
    // 6.21.0: the page has a 3D view of its own. The app's, which it covers, rests until the page is gone: the graphics chip works for one of the two at a time
    if (SC.ok) SC.setPaused(true);
    const f = h('iframe', { class: 'lk-page', title: 'Design page', src: 'design.html?app=1' + (o && o.to ? '#' + o.to : '') });
    const el = h('div', { class: 'lk-view', data: { view: 'design' } }, f, h('button', { class: 'lk-x', 'aria-label': 'Close the preview', html: icon('x', 20, 2.4), onclick: () => LU.close() }));
    view = { el, f, ready: false, give: null };
    // what the page asks for as it starts: prepared while it loads
    view.give = (async () => {
      const wait = RP.motion.screen(el, 'Preparing the design', 'page', 'all');
      try {
        await RP.motion.painted();
        const p = A.state.plan, L = LU.current(), was = LU.of(p.id), can = !A.state.temp && X().on() && p.lead && p.lead.id && !!A.S.designPage;
        const design = await LU.pack({ note: L && L.said, say: (t) => { wait.el.querySelector('.ld-t').textContent = t; } });
        return { design, state: L ? pageState(L) : { rev: was ? was.rev + 1 : 1 }, answers: !!can, to: (o && o.to) || '' };
      } catch (e) { toast(why(e)); setTimeout(LU.close, 0); return null; } finally { wait.gone(); }
    })();
    document.body.appendChild(el);
    requestAnimationFrame(() => el.classList.add('in'));
  };
  LU.give = () => (view ? view.give : null);
  LU.shown = () => { if (view) { view.ready = true; view.el.dataset.ready = '1'; } };
  /* how much of the screen the phone keeps for itself at the top and the foot: a page within the app cannot ask that */
  LU.insets = function () {
    const e = h('div', { style: { position: 'fixed', visibility: 'hidden', paddingTop: 'env(safe-area-inset-top)', paddingBottom: 'env(safe-area-inset-bottom)' } });
    document.body.appendChild(e);
    const c = getComputedStyle(e), r = [parseFloat(c.paddingTop) || 0, parseFloat(c.paddingBottom) || 0];
    e.remove();
    return r;
  };
  LU.close = function () {
    if (!view) return false;
    const v = view;
    view = null;
    // (at once: it is seen while the page slides away)
    if (SC.ok) SC.setPaused(false);
    v.el.classList.remove('in');
    setTimeout(() => v.el.remove(), 240);
    draw();
    return true;
  };
  /* the phone's Back: first what is open on the page, then the page itself */
  LU.back = function () {
    if (!view) return false;
    let more = false;
    try { more = !!(view.f.contentWindow.RP && view.f.contentWindow.RP.page && view.f.contentWindow.RP.page.back()); } catch (e) { more = false; }
    if (!more) LU.close();
    return true;
  };
  LU.viewing = () => (view ? { ready: view.ready } : null);
  /* a link as the page knows it */
  const pageState = (L) => ({ code: L.code, rev: L.rev, made_at: L.made_at, approved: L.approved ? { at: L.approved.at, name: L.approved.name, how: L.approved.how } : null, newer: null, asked: (L.requests || []).map((q) => ({ at: q.at, text: q.text, done: !!q.done_at })) });
  /* What the customer answers on this phone at the visit: with the login of the team, so the record says so. The link is
     made first when there is none of this design */
  const here = async () => LU.current() || (await LU.make({ quiet: true }));
  LU.answers = {
    approve: async (name, sign) => { const L = await here(); return pageState(put(L.plan_id, await X().rpc('design_link_approve', { p_code: L.code, p_how: 'visit', p_name: name, p_sign: sign || null }))); },
    request: async (text, name, pin) => { const L = await here(); await X().rpc('design_page_request', { p_code: L.code, p_text: text, p_name: name || null, p_pin: pin || null }); await LU.refresh(L.plan_id); return pageState(LU.of(L.plan_id)); },
    why: (e) => why(e),
  };

  /* The record of an approval signed on this phone (the picture the page makes): to the customer's chat, with the address of
     his design; without his number on the plan, to any application */
  LU.record = function (name, data) {
    const N = root.RoofNative, p = A.state.plan, L = LU.current(), to = HS().to(), mime = data.slice(5, data.indexOf(';'));
    const text = L && L.approved ? R.shareText(p, A.S, A.state.res, null, { kind: 'record', approved: L.approved, rev: L.rev, code: LK.codeText(L.code), url: LU.url(L), company: RP.doc.company() }) : '';
    if (to && N && N.sharedWrite && N.sharedWrite(name, data.split(',')[1])) { HS().chat([{ kind: 'image', name, mime, text }], to); return; }
    HS().file(name, mime, data, text);
  };

  /* ---------- Home ---------- */
  /* The status of a plan by its link, over the one of its last save (A.planStatus). r: its row in the list of plans */
  LU.tagOf = function (r) {
    const L = LU.of(r.id), sm = r.summary || {};
    if (!L || L.off) return null;
    const now = !L.mark || !sm.mark || L.mark === sm.mark;
    if (L.approved) return now ? { key: 'approved', cls: 'ok', text: 'Approved', sub: day(new Date(L.approved.at)) } : { key: 'changed', cls: 'late', text: 'Changed after approval' };
    if (openAsks(L).length) return { key: 'asked', cls: 'gold', text: 'Change requested', sub: when(openAsks(L)[0].at) };
    if (!now) return null;
    if (L.viewing && Date.now() - new Date(L.seen_at).getTime() < 90000) return { key: 'opened', cls: 'mint', text: 'Viewing now' };
    if (L.opened) return { key: 'opened', cls: 'mint', text: 'Opened', sub: when(L.last_opened) };
    if (L.sent_at && sm.state !== 'draft') return { key: 'shared', cls: 'ok', text: 'Shared', sub: day(new Date(L.sent_at)) };
    return null;
  };
  // what a row of Home says, to know that it was looked at: the approval, else the changes asked for, else how often it was
  // opened. (Not when it was last seen: a page left open on the customer's screen says so every half minute, and an
  // approval that had been looked at came back as news)
  const stamp = (L) => (L.approved ? 'a' + L.approved.at : openAsks(L).length ? 'q' + openAsks(L).map((q) => q.id).join() : 'o' + (L.opened || 0));
  /* what customers answered since it was last looked at: [{ L, kind, head, sub, at }], the newest first */
  LU.news = function () {
    if (!X().on()) return [];
    const out = [], now = Date.now(), DAY = 86400000;
    for (const L of Object.values(kept.by === who() ? kept.of : {})) {
      if (!L || L.off || seen[L.code] === stamp(L)) continue;
      const q = openAsks(L)[0], age = (t) => now - new Date(t).getTime();
      if (L.approved && L.approved.how === 'link' && age(L.approved.at) < 7 * DAY) out.push({ L, kind: 'approved', head: 'Design ' + L.rev + ' approved', at: L.approved.at });
      else if (!L.approved && q) out.push({ L, kind: 'asked', head: 'Change requested', words: short(q.text, 44), at: q.at });
      else if (!L.approved && L.opened && age(L.last_opened) < DAY) out.push({ L, kind: 'opened', head: L.viewing && age(L.seen_at) < 90000 ? 'Viewing the design now' : 'Design opened', words: L.opened > 1 ? L.opened + ' times' : '', at: L.last_opened });
    }
    return out.sort((a, b) => new Date(b.at) - new Date(a.at));
  };
  LU.home = function () {
    const list = LU.news();
    if (!list.length) return null;
    const IC = { approved: ['check', 'gn'], asked: ['asked', 'yl'], opened: ['eye', 'tl'] };
    return h('div', { class: 'lk-news', data: { home: 'answers', n: String(list.length) } },
      h('div', { class: 'lbl hv-h' }, h('span', { text: 'Customer responses' }), h('span', { class: 'hv-d', text: String(list.length) })),
      h('div', { class: 'g ii' }, list.slice(0, 4).map((x) => h('button', { class: 'c', data: { news: x.kind, plan: x.L.plan_id }, onclick: () => open(x) },
        h('span', { class: 'it ' + IC[x.kind][1], html: icon(IC[x.kind][0], 18) }),
        h('div', { class: 'm' }, h('div', { class: 't', text: nameOf(x.L) }), h('div', { class: 's', text: [x.head, x.words, when(x.at)].filter(Boolean).join(' \u00b7 ') })),
        h('span', { class: 'chv', html: icon('chev', 18) })))));
  };
  async function open(x) {
    seen[x.L.code] = stamp(x.L); RP.store.set('design.seen', seen);
    const id = x.L.plan_id, has = await RP.store.loadPlan(id);
    if (has) await A.openPlan(id); else if (!(await X().bring(id))) return;
    if (!A.state.plan || A.state.plan.id !== id) return;
    A.setTab('share');
    setTimeout(() => LU.open(), 350);
  }
  LU.forget = (id) => { delete kept.of[id]; delete kept.all[id]; save(); };

  /* ---------- Company settings, Design link: the steps the page lists. 7.0.0: kept as the sheet is closed ---------- */
  LU.stepsText = () => { const n = LK.steps(A.S).length; return n ? n + (n === 1 ? ' step' : ' steps') : 'Not shown'; };
  LU.stepsSheet = function (after) {
    let list = LK.steps(A.S).map((x) => Object.assign({}, x));
    const clean = () => list.map((x) => ({ t: String(x.t || '').replace(/\s+/g, ' ').trim(), d: String(x.d || '').replace(/\s+/g, ' ').trim() })).filter((x) => x.t), was = JSON.stringify(clean());
    const keep = () => { if (JSON.stringify(clean()) === was || !RP.company.may()) return; A.S.linkSteps = clean(); A.saveSettings(); };
    // (a step is as high as its words: in a field of one line "Portal registration and DISCOM approval" was cut at 360 px)
    const fit = (ta) => { ta.style.height = 'auto'; ta.style.height = Math.max(40, ta.scrollHeight) + 'px'; }, name = (x) => { const ta = h('textarea', { class: 'inp a', rows: '1', maxlength: '80', placeholder: 'Step', text: x.t || '', onkeydown: (e) => { if (e.key === 'Enter') e.preventDefault(); }, oninput: (e) => { x.t = e.target.value; fit(ta); } }); requestAnimationFrame(() => { if (ta.isConnected) fit(ta); }); return ta; };
    const field = (x, k, ph, cls) => h('input', { class: 'inp ' + cls, value: x[k] || '', placeholder: ph, maxlength: '40', oninput: (e) => { x[k] = e.target.value; } });
    const api = sheet({ title: 'Next steps', sub: 'On the design page, after the equipment', tall: true, company: true, cls: 'set', onClose: () => { keep(); if (after) after(); }, content: (me) => [
      h('div', { class: 'g', data: { list: 'steps' } }, list.map((x, i) => h('div', { class: 'c lk-step', data: { step: String(i + 1) } }, h('b', { class: 'num', text: String(i + 1) }), h('div', { class: 'm' }, name(x), field(x, 'd', 'Time (optional)', 'b')),
        h('button', { class: 'ib', 'aria-label': 'Remove the step', html: icon('trash', 18), onclick: () => { list.splice(i, 1); me.refresh(); } })))),
      h('div', { class: 'acts pad', style: { marginTop: '12px' } }, h('button', { class: 'bt tn bl', disabled: list.length >= 8, data: { act: 'addstep' }, onclick: () => { list.push({ t: '', d: '' }); me.refresh(); } }, ic('plus', 18), 'Add step'),
        h('button', { class: 'bt pl bl', data: { act: 'stepsagain' }, text: 'Restore the default steps', onclick: () => { list = LK.STEPS.map((x) => Object.assign({}, x)); me.refresh(); } })),
    ] });
    return api;
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);

/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved.
   Developed by Shravan Chaudhary for ST Green Energy, Agra. Proprietary software:
   not for copying or redistribution without his written permission. */
/* Arka, ST Green's CRM, and SuryaX (6.0): the login, the lead of each plan, and the plans kept in
   Arka's database.
   - Staff log in with their Arka login (phone number and password). Only a login with Use SuryaX
     switched on in Arka opens the app (Shravan, 7 Dec 2026: "ill add the employees by making their
     account for them only then they can use this app"). A temporary password is changed first, as in
     Arka. The login stays on the phone, so the app works on a roof with no network.
   - A plan is made for a lead: the name, phone, address, the ST Green ID (the lead code) and the size
     asked come from Arka.
   - Every save stays on the phone and goes to the lead in Arka. With no network it waits on the phone
     (the outbox) and goes later by itself. Two phones never overwrite each other: a save made on an
     older version is kept as a second plan on the lead.
   A build without Arka's address (a test on a computer) opens without a login, as before 6.0. */
(function (root) {
  const RP = root.RP;
  const { h, icon, ic, sheet, toast, pick } = RP.ui;
  const K = (RP.arka = {});
  const cfg = root.SURYAX_ARKA || {};
  // the project's address only, so a pasted trailing slash or path in the secret does no harm
  const origin = (u) => { try { const x = new URL(String(u || '').trim()); return (x.protocol === 'https:' || x.protocol === 'http:') && x.host ? x.origin : ''; } catch (e) { return ''; } };
  const BASE = origin(cfg.url), KEY = String(cfg.key || '').trim();
  // Arka's logins are <10-digit phone>@staff.stgreenenergy.in; the address is never mailed
  const DOMAIN = 'staff.stgreenenergy.in';
  K.configured = !!(BASE && KEY);
  const $ = (id) => document.getElementById(id);
  const app = () => RP.app;

  let session = null;   // { access, refresh, expires, user, temp, me: { staff_id, name, phone } }
  let sync = null;      // { out: { plan: { by, at } }, base: { plan: version }, sent: { plan: key }, err: { plan: code }, at: { plan: time } }
  let flushTimer = 0, flushAt = 0, flushing = false, refreshing = null, checkedAt = 0, started = false;

  K.me = () => (session && !session.temp && session.me) || null;
  K.on = () => K.configured && !!K.me();
  // the login screen is due: a build with Arka's address and nobody logged in on this phone
  K.gate = () => K.configured && !K.me();

  const NET = 'Could not reach Arka. Check the network and try again.';
  const BUSY = 'Too many tries. Wait a minute and try again.';
  const WHY = {
    ended: 'Your login has ended. Log in again.',
    not_staff: 'This login is turned off. Ask Shravan.',
    suryax_off: 'This app is not switched on for your login. Ask Shravan to switch on Use SuryaX on your page in Arka.',
  };
  // why a plan could not be saved in Arka, in words
  const ERR = {
    not_allowed: 'you do not work this lead in Arka',
    other_lead: 'it is saved on another lead in Arka',
    plan_too_big: 'the plan is too big for Arka',
    not_found: 'the lead is not in Arka',
    invalid_value: 'Arka did not take it',
  };
  const errWords = (code) => ERR[code] || 'Arka did not take it (' + code + ')';
  const errText = (e) => (e && (e.code === 'network' || e.code === 'server' || e.code === 'busy') ? 'No network, or Arka did not answer. Try again when the phone is online.' : e && e.code === 'ended' ? WHY.ended : 'Arka did not answer (' + ((e && e.code) || 'error') + '). Try again.');
  const when = (t) => new Date(t).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });
  const kwText = (kw) => (RP.report && RP.report.kwText ? RP.report.kwText(kw || 0) : (kw || 0) + ' kW');
  const appText = () => { const v = app().state.version; return v ? 'SuryaX ' + v.version + (v.build ? ', build ' + v.build : '') : 'SuryaX'; };
  const digitsOf = (s) => { const d = String(s || '').replace(/\D/g, ''); return d.length === 12 && d.startsWith('91') ? d.slice(2) : d; };
  const closeSheets = () => { let n = 0; while (n++ < 12 && RP.ui.back()); };

  /* ---------- talking to Arka ---------- */
  function fail(code, extra) { const e = new Error(code); e.code = code; if (extra) Object.assign(e, extra); return e; }
  async function call(path, o) {
    o = o || {};
    const headers = { apikey: KEY, 'Content-Type': 'application/json' };
    if (o.auth) headers.Authorization = 'Bearer ' + o.auth;
    const ctl = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const timer = setTimeout(() => { if (ctl) ctl.abort(); }, o.wait || 25000);
    let r, txt = '';
    try {
      r = await fetch(BASE + path, { method: o.method || 'POST', headers, body: o.body === undefined ? undefined : JSON.stringify(o.body), signal: ctl ? ctl.signal : undefined, cache: 'no-store' });
      txt = await r.text();
    } catch (e) { throw fail('network'); } finally { clearTimeout(timer); }
    let data = null;
    try { data = txt ? JSON.parse(txt) : null; } catch (e) { data = null; }
    if (r.ok) return data;
    const d = data || {};
    // the database's refusals carry their code as the message (Arka's private.need); the login
    // server's carry an error_code
    const code = r.status === 429 ? 'busy' : d.error_code || (d.code === 'P0001' && d.message) || (r.status === 401 ? 'auth' : r.status >= 500 ? 'server' : d.error || 'refused');
    throw fail(code, { status: r.status, detail: d.details != null ? d.details : d.detail, data: d });
  }
  const fromToken = (t, me) => ({
    access: t.access_token, refresh: t.refresh_token,
    // counted from the phone's clock now, not the server's time: a phone's clock may be wrong
    expires: Date.now() + Math.max(60, (t.expires_in | 0) || 3600) * 1000,
    user: t.user ? t.user.id : null,
    temp: !!(t.user && t.user.user_metadata && t.user.user_metadata.temp_password === true),
    me: me || null,
  });
  const keep = () => RP.store.set('arka.session', session ? JSON.parse(JSON.stringify(session)) : null);

  /* a new access key from the refresh key, once at a time */
  function refresh() {
    if (refreshing) return refreshing;
    refreshing = (async () => {
      const s = session;
      if (!s || !s.refresh) throw fail('ended');
      let t;
      try { t = await call('/auth/v1/token?grant_type=refresh_token', { body: { refresh_token: s.refresh } }); } catch (e) {
        if (e.code === 'network' || e.code === 'server' || e.code === 'busy') throw e;
        // turned off, a new password set by the admin, or logged out on every phone
        await lockOut('ended');
        throw fail('ended');
      }
      if (session !== s) throw fail('ended');
      session = fromToken(t, s.me);
      await keep();
      // the admin gave a new temporary password: it is changed first, as in Arka
      if (session.temp) toLogin();
    })().finally(() => { refreshing = null; });
    return refreshing;
  }
  async function rpc(fn, args, again) {
    if (!session) throw fail('ended');
    if (session.expires - Date.now() < 90000) await refresh();
    try { return await call('/rest/v1/rpc/' + fn, { body: args || {}, auth: session.access, wait: fn === 'roof_plan_save' ? 45000 : 25000 }); } catch (e) {
      if (e.code === 'auth' && !again) { await refresh(); return rpc(fn, args, true); }
      if (e.code === 'not_staff' || e.code === 'suryax_off') await lockOut(e.code);
      throw e;
    }
  }
  K.rpc = rpc;

  /* ---------- the login ---------- */
  K.init = async function () {
    if (!K.configured) return;
    session = (await RP.store.get('arka.session')) || null;
    if (session && (!session.access || !session.refresh)) session = null;
    await syncState();
  };
  K.login = async function (phoneText, password) {
    const phone = digitsOf(phoneText);
    if (phone.length !== 10 || !password) return { error: 'Enter your 10-digit phone number and your password.' };
    RP.store.set('arka.phone', phone);
    let t;
    try { t = await call('/auth/v1/token?grant_type=password', { body: { email: phone + '@' + DOMAIN, password } }); } catch (e) {
      if (e.code === 'network' || e.code === 'server') return { error: NET };
      if (e.code === 'busy') return { error: BUSY };
      if (e.code === 'user_banned') return { error: WHY.not_staff };
      return { error: 'That phone number and password do not match. Ask Shravan if you forgot it.' };
    }
    const s = fromToken(t);
    let me;
    try { me = await call('/rest/v1/rpc/suryax_me', { body: {}, auth: s.access }); } catch (e) {
      return { error: e.code === 'network' || e.code === 'server' ? NET : 'Arka did not answer. Try again in a minute.' };
    }
    if (!me || !me.staff_id) return { error: 'This login is not a person of the team in Arka. Ask Shravan.' };
    if (!me.active) return { error: WHY.not_staff };
    if (!me.use) return { error: WHY.suryax_off };
    s.me = { staff_id: me.staff_id, name: me.name || '', phone: me.phone || phone };
    session = s; checkedAt = Date.now();
    await keep();
    return { ok: true, temp: s.temp };
  };
  K.setPassword = async function (pw, again) {
    if (String(pw || '').length < 8) return { error: 'Use at least 8 characters.' };
    if (pw !== again) return { error: 'The two passwords are not the same.' };
    if (!session) return { error: WHY.ended };
    try {
      if (session.expires - Date.now() < 90000) await refresh();
      await call('/auth/v1/user', { method: 'PUT', auth: session.access, body: { password: pw, data: { temp_password: false } } });
    } catch (e) {
      if (e.code === 'network' || e.code === 'server') return { error: NET };
      if (e.code === 'same_password') return { error: 'Choose a password that is not the temporary one.' };
      if (e.code === 'weak_password') return { error: 'Arka asks for a stronger password: at least 8 characters, with letters and digits.' };
      if (e.code === 'ended') return { error: WHY.ended };
      return { error: 'Arka did not take this password. Try another.' };
    }
    session.temp = false;
    await keep();
    return { ok: true };
  };
  K.logout = async function () {
    const s = session;
    session = null;
    await keep();
    // the phone forgets the login either way; telling Arka is a courtesy
    if (s) call('/auth/v1/logout', { auth: s.access, wait: 8000 }).catch(() => {});
    toLogin();
  };
  /* someone who cannot log in asks Shravan for a new password, as on Arka's login screen */
  K.forgot = function (phoneText) {
    const inp = h('input', { class: 'inp', type: 'tel', inputmode: 'numeric', placeholder: '10 digits', value: digitsOf(phoneText) || '' });
    const msg = h('p', { class: 'hint red' });
    const btn = h('button', { class: 'bt f bl', text: 'Ask Shravan', onclick: async () => {
      const phone = digitsOf(inp.value);
      if (phone.length !== 10) { msg.textContent = 'Enter your 10-digit phone number.'; return; }
      btn.disabled = true; btn.textContent = 'Sending';
      try {
        await call('/rest/v1/rpc/ask_password_reset', { body: { p_phone: phone } });
        api.close();
        sheet({ title: 'Request sent', sub: 'Shravan has been told. He will set a new password and tell you. At your next login you choose your own.', content: (a2) => h('div', { class: 'acts pad', style: { marginTop: '8px' } }, h('button', { class: 'bt f bl', text: 'OK', onclick: () => a2.close() })) });
      } catch (e) { msg.textContent = e.code === 'network' || e.code === 'server' ? NET : 'Arka did not answer. Try again in a minute.'; btn.disabled = false; btn.textContent = 'Ask Shravan'; }
    } });
    const api = sheet({ title: 'Forgot password?', sub: 'Enter your phone number. Shravan gets a request to set a new password for you.', content: () => [h('div', { class: 'field', style: { marginTop: '8px' } }, inp), msg, h('div', { class: 'acts pad', style: { marginTop: '10px' } }, btn)] });
  };

  /* the open plan saved, then the login screen (a reason may stand under the form) */
  async function toLogin(why) {
    const a = app();
    if (a.state.screen === 'edit' && a.state.plan) { try { await a.save(true); } catch (e) { /* the copy on the phone stays as it was */ } }
    K.showLogin(why);
  }
  async function lockOut(why) {
    if (!session) return;
    session = null;
    await keep();
    toLogin(WHY[why] || WHY.ended);
  }
  K.showLogin = async function (why) {
    const a = app(), st = a.state;
    closeSheets();
    if (st.play) a.play(false);
    st.screen = 'login'; st.plan = null; st.res = null; st.sel = null; st.mode = null;
    $('home').hidden = true; $('edit').hidden = true;
    const box = $('login');
    box.hidden = false;
    box.innerHTML = '';
    const logo = h('img', { class: 'lg-logo', alt: 'Logo', src: RP.doc ? RP.doc.logoSrc() : 'img/stg-logo.svg' });
    const v = st.version;
    // no app name on the screens for now (Bharat, 7 Dec): the version and the developer, as in App settings
    const foot = h('p', { class: 'cap lg-foot', text: (v && v.version ? 'Version ' + v.version + (v.build ? ', build ' + v.build : '') + '. ' : '') + 'Developed by Shravan Chaudhary.' });
    if (session && session.temp) {
      const p1 = h('input', { class: 'inp', type: 'password', autocomplete: 'new-password', placeholder: 'At least 8 characters' });
      const p2 = h('input', { class: 'inp', type: 'password', autocomplete: 'new-password', placeholder: 'The same again' });
      const msg = h('p', { class: 'lg-msg' });
      const go = h('button', { class: 'bt f bl', data: { go: 'password' }, text: 'Save password', onclick: async () => {
        if (go.disabled) return;
        go.disabled = true; go.textContent = 'Saving'; msg.textContent = '';
        const r = await K.setPassword(p1.value, p2.value);
        go.disabled = false; go.textContent = 'Save password';
        if (r.error) { msg.textContent = r.error; return; }
        toast('Password saved');
        K.ready();
      } });
      p2.addEventListener('keydown', (e) => { if (e.key === 'Enter') go.click(); });
      box.append(h('div', { class: 'home-top' }, h('div', { class: 'm' }, logo)),
        h('div', { class: 'lg-body' },
          h('h1', { text: 'Choose your password' }),
          h('p', { class: 'lg-sub', text: 'Shravan gave you a temporary password. Choose your own to go on. It is also your password for Arka.' }),
          h('div', { class: 'field' }, h('label', { text: 'New password' }), p1),
          h('div', { class: 'field' }, h('label', { text: 'New password again' }), p2),
          msg,
          h('div', { class: 'pad', style: { marginTop: '12px' } }, go),
          h('div', { class: 'lg-more' }, h('button', { class: 'bt pl', text: 'Log out', onclick: () => K.logout() }))),
        foot);
      return;
    }
    const phone = h('input', { class: 'inp', type: 'tel', inputmode: 'numeric', autocomplete: 'username', placeholder: '10 digits', value: (await RP.store.get('arka.phone')) || '' });
    const pw = h('input', { type: 'password', autocomplete: 'current-password', placeholder: 'Password' });
    const show = h('button', { class: 'bt pl', text: 'Show', onclick: () => { pw.type = pw.type === 'password' ? 'text' : 'password'; show.textContent = pw.type === 'password' ? 'Show' : 'Hide'; } });
    const msg = h('p', { class: 'lg-msg', text: why || '' });
    const go = h('button', { class: 'bt f bl', data: { go: 'login' }, text: 'Log in', onclick: async () => {
      if (go.disabled) return;
      go.disabled = true; go.textContent = 'Logging in'; msg.textContent = '';
      const r = await K.login(phone.value, pw.value);
      go.disabled = false; go.textContent = 'Log in';
      if (r.error) { msg.textContent = r.error; return; }
      if (r.temp) { K.showLogin(); return; }
      K.ready();
    } });
    pw.addEventListener('keydown', (e) => { if (e.key === 'Enter') go.click(); });
    box.append(h('div', { class: 'home-top' }, h('div', { class: 'm' }, logo)),
      h('div', { class: 'lg-body' },
        h('h1', { text: 'Log in' }),
        h('p', { class: 'lg-sub', text: 'Use your Arka login: your phone number and password.' }),
        h('div', { class: 'field' }, h('label', { text: 'Phone number' }), phone),
        h('div', { class: 'field' }, h('label', { text: 'Password' }), h('div', { class: 'inp lg-pw' }, pw, show)),
        msg,
        h('div', { class: 'pad', style: { marginTop: '12px' } }, go),
        h('div', { class: 'lg-more' }, h('button', { class: 'bt pl', text: 'Forgot password?', onclick: () => K.forgot(phone.value) }))),
      foot);
  };
  /* logged in: the plans on this phone, and the work with Arka starts */
  K.ready = function () {
    $('login').hidden = true;
    app().showHome();
    K.start();
  };
  K.start = function () {
    if (!K.on()) return;
    K.check();
    K.flush();
    K.refreshLeads();
    if (started) return;
    started = true;
    setInterval(() => { if (K.on() && navigator.onLine && pending()) K.flush(); }, 60000);
  };
  K.resume = function () {
    if (!K.on()) return;
    if (Date.now() - checkedAt > 10 * 60000) K.check();
    K.flush();
  };
  /* Is the login still good, and SuryaX still switched on for it? Without a network the login kept
     on the phone stands. */
  K.check = async function () {
    if (!K.on() || !navigator.onLine) return;
    try {
      const me = await rpc('suryax_me', {});
      checkedAt = Date.now();
      if (!me || !me.staff_id || !me.active) return lockOut('not_staff');
      if (!me.use) return lockOut('suryax_off');
      if (session && session.me) { session.me = { staff_id: me.staff_id, name: me.name || session.me.name, phone: me.phone || session.me.phone }; await keep(); }
    } catch (e) { /* no network: work on with the login kept on the phone */ }
  };

  /* ---------- the leads ---------- */
  /* The person's leads in Arka, today's visits first. The list without a search is kept on the phone,
     with the facts of today's visits, so a lead can be picked on a roof with no network. */
  K.leads = async function (q) {
    const me = K.me();
    if (!me) return { list: [] };
    q = String(q || '').trim();
    if (navigator.onLine) {
      try {
        const list = (await rpc('suryax_leads', { p_query: q || null, p_limit: 40 })) || [];
        if (!q) { await RP.store.set('arka.leads', { at: Date.now(), by: me.staff_id, list }); for (const l of list.filter((x) => x.visit_today).slice(0, 8)) K.lead(l.id).catch(() => {}); }
        return { list };
      } catch (e) { if (e.code !== 'network' && e.code !== 'server' && e.code !== 'busy') throw e; }
    }
    const c = await RP.store.get('arka.leads');
    if (!c || c.by !== me.staff_id) return { list: [], offline: true };
    const t = q.toLowerCase(), d = q.replace(/\D/g, '');
    const list = !q ? c.list : c.list.filter((l) => String(l.code || '').toLowerCase().includes(t) || String(l.name || '').toLowerCase().includes(t) || (d.length >= 3 && String(l.phone || '').includes(d)));
    return { list, offline: true, at: c.at };
  };
  K.refreshLeads = () => { if (K.on() && navigator.onLine) K.leads('').catch(() => {}); };
  /* one lead's facts: phones, address, floors, the newest requirement, its plans */
  K.lead = async function (id) {
    const key = 'arka.lead.' + id;
    if (navigator.onLine) {
      try { const f = await rpc('suryax_lead', { p_lead: id }); if (f) await RP.store.set(key, { at: Date.now(), f }); return f; } catch (e) { if (e.code !== 'network' && e.code !== 'server' && e.code !== 'busy') throw e; }
    }
    const c = await RP.store.get(key);
    return c ? c.f : null;
  };
  K.pickLead = function (o) {
    let timer = 0, seq = 0;
    const list = h('div', { class: 'g' });
    const note = h('p', { class: 'cap', text: 'Loading the leads' });
    const inp = h('input', { type: 'search', placeholder: 'Lead code, name or phone', oninput: () => { clearTimeout(timer); timer = setTimeout(load, 350); } });
    const api = sheet({ title: o.title || 'Pick the lead', sub: 'Your leads in Arka. Today\'s visits come first.', tall: true, content: () => [
      h('div', { class: 'field', style: { marginTop: '4px' } }, h('div', { class: 'inp lg-find' }, h('span', { class: 'i', html: icon('search', 18) }), inp)),
      note, list,
      o.without ? h('div', { class: 'acts pad', style: { marginTop: '16px' } }, h('button', { class: 'bt gy bl', text: 'Start without a lead', onclick: () => { api.close(); o.without(); } })) : null,
      o.without ? h('p', { class: 'cap', text: 'A plan without a lead stays on this phone only, until you link it to its lead from the plan\'s menu.' }) : null,
    ] });
    const row = (l) => h('button', { class: 'c lead', data: { lead: l.code || '' }, onclick: () => { api.close(); o.onPick(l); } },
      h('span', { class: 'it soft', html: icon('user', 18) }),
      h('div', { class: 'm' },
        h('div', { class: 't', text: [l.code, l.name || 'No name'].filter(Boolean).join(' · ') }),
        h('div', { class: 's', text: [l.area || l.address, l.phone].filter(Boolean).join(' · ') || ' ' })),
      h('div', { class: 'r' },
        l.visit_today ? h('span', { class: 'tg mint', text: 'Visit ' + new Date(l.visit_today).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' }) }) : null,
        l.plans ? h('span', { class: 'tg out', text: l.plans === 1 ? '1 plan' : l.plans + ' plans' }) : null));
    async function load() {
      const my = ++seq;
      let r;
      try { r = await K.leads(inp.value); } catch (e) { if (my === seq) { list.innerHTML = ''; note.textContent = errText(e); } return; }
      if (my !== seq) return;
      list.innerHTML = '';
      list.hidden = !r.list.length;
      for (const l of r.list) list.appendChild(row(l));
      note.textContent = r.offline ? (r.at ? 'No network. Your leads as on ' + when(r.at) + '.' : 'No network, and no list of leads on this phone yet.') : r.list.length ? '' : inp.value.trim() ? 'No lead found.' : 'No open leads of yours in Arka.';
    }
    load();
    return api;
  };

  /* the New plan form from a lead: who and where, and the size asked in Arka's newest requirement */
  K.form = function (l) {
    const rq = l.requirement || null, fl = Number(l.floors);
    const kw = rq && Number(rq.system_kw) > 0 ? Number(rq.system_kw) : null, n = rq ? parseInt(rq.panel_count, 10) : 0, w = rq ? parseInt(String(rq.panel_watt || '').replace(/\D/g, ''), 10) : 0;
    return {
      customer: l.name || '', mobile: (l.phones && l.phones[0]) || l.phone || '', address: l.address || l.area || '',
      // Arka's floors read as storeys: 2 is G+1 (to confirm)
      floors: fl >= 1 && fl <= 6 ? Math.round(fl) : null,
      kw,
      // what the requirement asks, in words for the form
      asked: [kw ? (RP.report && RP.report.kwText ? RP.report.kwText(kw) : kw + ' kW') : null, n > 0 && w ? n + ' × ' + w + ' W' : null].filter(Boolean).join(', '),
    };
  };
  /* the lead on a new plan: the link, the ST Green ID, and from the requirement the panel (by make
     and watt, only when one of the Panel models has both) with its number of panels, and the steel
     (hot dip or ZAM) */
  K.apply = function (p, l) {
    p.lead = { id: l.id, code: l.code || '', name: l.name || '' };
    p.doc = Object.assign({}, p.doc || {}, { id: l.code || '' });
    const rq = l.requirement;
    if (!rq) return p;
    const S = app().S, watt = parseInt(String(rq.panel_watt || '').replace(/\D/g, ''), 10), brand = String(rq.panel_brand || '').trim().toLowerCase();
    if (watt) {
      const fits = (S.panels || []).filter((x) => (x.watts || []).includes(watt));
      const m = brand ? fits.find((x) => { const mk = String(x.make || '').toLowerCase(); return mk && (brand.includes(mk) || mk.includes(brand)); }) : fits[0];
      if (m) {
        Object.assign(p.solar, { panel: m.id, watt, L: m.L, W: m.W, T: m.T || 35 });
        // the number of panels of the requirement (the quote), so the design holds what was offered
        const n = parseInt(rq.panel_count, 10);
        if (n > 0 && n <= 200) p.solar.target = { panels: n };
      }
    }
    const set = ({ hdg: 'hdg', zam: 'zam' })[String(rq.structure_material || '').toLowerCase()];
    if (set && p.solar.structure && p.solar.structure.kind === 'prefab' && p.solar.kit && p.solar.kit.sets && p.solar.kit.sets[set]) p.solar.structure.set = set;
    return p;
  };
  /* New plan: the lead first. A lead with plans in Arka offers them before a new one. */
  K.newPlan = function () {
    return K.pickLead({ title: 'New plan: pick the lead', onPick: chosen, without: () => app().newPlanSheet({ free: true }) });
  };
  async function chosen(l) {
    let f = null;
    try { f = await K.lead(l.id); } catch (e) { f = null; }
    const lead = Object.assign({}, l, f || {});
    const plans = (f && f.plans) || [];
    if (!plans.length) return app().newPlanSheet({ lead });
    pick({ title: (lead.code || 'This lead') + ' has ' + (plans.length === 1 ? 'a plan' : plans.length + ' plans') + ' in Arka', sub: 'Open it to go on with it, or make a new plan.',
      options: plans.slice(0, 6).map((pl) => ({ label: 'Open the plan saved ' + when(Date.parse(pl.updated_at)), sub: [pl.summary && pl.summary.panels ? pl.summary.panels + ' panels, ' + kwText(pl.summary.kwp) : null, pl.updated_by ? 'by ' + pl.updated_by : null].filter(Boolean).join(' · '), icon: 'house', value: pl.id }))
        .concat([{ label: 'Make a new plan', icon: 'plus', value: '' }]),
      onPick: (v) => (v ? K.bring(v) : app().newPlanSheet({ lead })) });
  }
  /* the open plan onto a lead (or another lead) */
  K.link = async function (l) {
    const a = app(), st = a.state, p = st.plan;
    if (!p) return;
    let f = null;
    try { f = await K.lead(l.id); } catch (e) { f = null; }
    const lead = Object.assign({}, l, f || {});
    const s = await syncState(), old = p.id;
    // a plan already sent to another lead stays there in Arka; this phone's plan goes to the new lead
    // as a plan of its own
    const moved = p.lead && p.lead.id !== lead.id && (s.base[old] || s.out[old]);
    if (moved) { p.id = newId(); st.undo = []; st.redo = []; }
    p.lead = { id: lead.id, code: lead.code || '', name: lead.name || '' };
    p.doc = Object.assign({}, p.doc || {}, { id: p.lead.code });
    if (!p.site.customer) p.site.customer = p.lead.name;
    if (!p.site.mobile) p.site.mobile = (lead.phones && lead.phones[0]) || lead.phone || '';
    if (!p.site.address) p.site.address = lead.address || lead.area || '';
    p.updated = new Date().toISOString();
    await a.save(true);
    if (moved) { delete s.out[old]; delete s.err[old]; await keepSync(); await RP.store.deletePlan(old); }
    a.redraw();
    toast('Linked to ' + (p.lead.code || 'the lead'));
  };

  /* ---------- keeping the plans in Arka ---------- */
  async function syncState() {
    if (!sync) sync = (await RP.store.get('arka.sync')) || {};
    for (const k of ['out', 'base', 'sent', 'err', 'at']) if (!sync[k] || typeof sync[k] !== 'object') sync[k] = {};
    return sync;
  }
  const keepSync = () => RP.store.set('arka.sync', JSON.parse(JSON.stringify(sync)));
  const pending = () => !!(sync && K.me() && Object.values(sync.out).some((o) => o.by === K.me().staff_id));
  const newId = () => 'plan-' + new Date().toISOString().slice(0, 10).replace(/-/g, '') + '-' + Math.random().toString(36).slice(2, 7);
  /* the same text for the same plan whatever the order of its keys (Arka's database keeps them in an
     order of its own) */
  function stable(v) {
    if (Array.isArray(v)) return '[' + v.map(stable).join(',') + ']';
    if (v && typeof v === 'object') return '{' + Object.keys(v).filter((k) => v[k] !== undefined && typeof v[k] !== 'function').sort().map((k) => JSON.stringify(k) + ':' + stable(v[k])).join(',') + '}';
    const t = JSON.stringify(v);
    return t === undefined ? 'null' : t;
  }
  function hashText(s) { let x = 2166136261; for (let i = 0; i < s.length; i++) { x ^= s.charCodeAt(i); x = Math.imul(x, 16777619); } return (x >>> 0).toString(36) + '.' + s.length.toString(36); }
  const bodyOf = (p) => { const b = Object.assign({}, p); delete b.summary; return b; };
  // What makes a new version in Arka: a change to the plan. Not the sun's hour on the screen, nor the
  // time of the save, nor the summary alone (it is worked out from the plan, and goes with it): only
  // opening a plan makes no new version.
  const keyOf = (p) => { const b = bodyOf(p); b.view = null; b.updated = null; return hashText(stable(b)); };
  K.keyOf = keyOf;

  /* After every save on the phone (app.js): a plan on a lead goes into the outbox, and to Arka a
     little later, so a run of changes makes one version, not twenty. */
  K.saved = async function (copy) {
    if (!K.on() || !copy || !copy.lead || !copy.lead.id) return;
    const s = await syncState();
    if (!s.out[copy.id] && s.sent[copy.id] === keyOf(copy)) return;   // nothing new for Arka
    s.out[copy.id] = { by: K.me().staff_id, at: Date.now() };
    delete s.err[copy.id];
    await keepSync();
    later(15000);
    K.changed();
  };
  // the sooner of two times: changes in a row are sent at most 15 seconds after the first of them
  function later(ms) {
    const t = Date.now() + ms;
    if (flushTimer && flushAt <= t) return;
    clearTimeout(flushTimer);
    flushAt = t;
    flushTimer = setTimeout(() => { flushTimer = 0; K.flush(); }, ms);
  }
  /* the outbox to Arka, one plan at a time; with no network it waits */
  K.flush = async function () {
    clearTimeout(flushTimer);
    flushTimer = 0;
    if (!K.on()) return;
    if (flushing) { later(3000); return; }
    flushing = true;
    let more = false;
    try {
      const s = await syncState();
      for (const id of Object.keys(s.out)) {
        const me = K.me();
        if (!me) break;
        if (s.out[id].by !== me.staff_id) continue;   // another person's change waits for their login
        // the plan on the screen goes once the panels are placed and the shade is counted, so the
        // summary Arka keeps is whole
        const st = app().state;
        if (st.plan && st.plan.id === id && (st.busy || st.shadeDue)) { more = true; continue; }
        const p = await RP.store.loadPlan(id);
        if (!p || !p.lead || !p.lead.id) { delete s.out[id]; await keepSync(); continue; }
        const key = keyOf(p);
        if (s.sent[id] === key) { delete s.out[id]; await keepSync(); continue; }
        if (!navigator.onLine) break;
        let r;
        try {
          r = await rpc('roof_plan_save', { p_id: id, p_lead: p.lead.id, p_base: s.base[id] || 0, p_plan: bodyOf(p), p_summary: p.summary || {}, p_title: p.site && p.site.customer ? p.site.customer : null, p_app: appText() });
        } catch (e) {
          if (!K.on() || e.code === 'network' || e.code === 'server' || e.code === 'busy' || e.code === 'auth' || e.code === 'ended') break;   // later
          if (e.code === 'stale_version') { await conflict(id, p); more = true; continue; }
          s.err[id] = e.code || 'refused';
          delete s.out[id];
          await keepSync();
          continue;
        }
        s.base[id] = r.version; s.sent[id] = key; s.at[id] = Date.now(); delete s.err[id];
        // a change made while this one was on its way stays in the outbox for the next round
        const now = await RP.store.loadPlan(id);
        if (!now || keyOf(now) === key) delete s.out[id];
        await keepSync();
      }
    } catch (e) { console.log('ROOFAPP arka ' + (e && (e.code || e.message))); } finally { flushing = false; }
    // the second plan of a conflict goes at once; a plan that waits for the network, in a minute
    if (pending()) later(more ? 1500 : 60000);
    K.changed();
  };
  /* Another phone saved this plan after the version this phone started from. Nothing is overwritten:
     this phone's work becomes a plan of its own on the same lead, and the plan as saved in Arka comes
     back under its own id. */
  async function conflict(id, p) {
    const s = await syncState(), me = K.me();
    const mine = JSON.parse(JSON.stringify(p));
    mine.id = newId();
    await RP.store.savePlan(mine);
    s.out[mine.id] = { by: me.staff_id, at: Date.now() };
    delete s.out[id];
    const a = app();
    if (a.state.plan && a.state.plan.id === id) { a.state.plan.id = mine.id; a.state.undo = []; a.state.redo = []; }
    let other = null;
    try { other = await rpc('roof_plan_get', { p_id: id }); } catch (e) { other = null; }
    if (other && other.plan) await keepFromArka(other);
    else { await RP.store.deletePlan(id); delete s.base[id]; delete s.sent[id]; }
    await keepSync();
    toast('This plan was changed on another phone. Both are kept: your changes are a second plan on the lead.', 7000);
  }
  /* a plan as Arka has it, kept on this phone */
  async function keepFromArka(r) {
    const p = Object.assign({}, r.plan);
    p.id = r.id;
    p.lead = { id: r.lead_id, code: r.code || (p.lead && p.lead.code) || '', name: r.lead_name || (p.lead && p.lead.name) || '' };
    if (r.summary && typeof r.summary === 'object') p.summary = r.summary;
    await RP.store.savePlan(p);
    const s = await syncState();
    s.base[r.id] = r.version; s.sent[r.id] = keyOf(p); s.at[r.id] = Date.now();
    delete s.out[r.id]; delete s.err[r.id];
    await keepSync();
    return p;
  }
  /* a plan from Arka to this phone, then opened (o.open false: only kept) */
  K.bring = async function (id, o) {
    o = o || {};
    const s = await syncState(), local = await RP.store.loadPlan(id);
    if (local && s.out[id]) {
      if (!o.quiet) { toast('This phone has changes to this plan that are not in Arka yet. They are sent first.'); K.flush(); }
      return o.open === false ? false : app().openPlan(id);
    }
    let r;
    try { r = await rpc('roof_plan_get', { p_id: id }); } catch (e) {
      if (!o.quiet) toast(errText(e));
      if (local && o.open !== false) app().openPlan(id);
      return false;
    }
    if (!local || (s.base[id] || 0) < r.version) await keepFromArka(r);
    if (o.open !== false) await app().openPlan(id);
    return true;
  };
  /* Plans in Arka (Home, Menu): the person's plans in Arka, to bring to this phone; after a new phone
     or a reinstall, all of them at once */
  K.plansSheet = function () {
    const list = h('div', { class: 'g' }), note = h('p', { class: 'cap', text: 'Loading the plans' }), foot = h('div', { class: 'acts pad', style: { marginTop: '14px' } });
    list.hidden = true;
    const api = sheet({ title: 'Plans in Arka', sub: 'The roof plans of your leads, saved in Arka. Tap one to bring it to this phone.', tall: true, content: () => [note, list, foot] });
    (async () => {
      if (!navigator.onLine) { note.textContent = 'No network. The plans in Arka need the network.'; return; }
      let rows;
      try { rows = (await rpc('roof_plans_mine', { p_limit: 200 })) || []; } catch (e) { note.textContent = errText(e); return; }
      const s = await syncState(), here = new Set((await RP.store.listPlans()).map((r) => r.id));
      note.textContent = rows.length ? '' : 'No plans in Arka yet.';
      list.hidden = !rows.length;
      const need = [];
      for (const r of rows) {
        const on = here.has(r.id), cur = on && (s.base[r.id] || 0) >= r.version, sm = r.summary || {};
        if (!cur && !(on && s.out[r.id])) need.push(r.id);
        list.appendChild(h('button', { class: 'c', data: { plan: r.id }, onclick: () => { api.close(); K.bring(r.id); } },
          h('span', { class: 'it soft', html: icon('house', 18) }),
          h('div', { class: 'm' },
            h('div', { class: 't', text: [r.code, r.lead_name || r.title].filter(Boolean).join(' · ') }),
            h('div', { class: 's', text: [sm.panels ? sm.panels + ' panels, ' + kwText(sm.kwp) : null, 'saved ' + when(Date.parse(r.updated_at)) + (r.updated_by ? ' by ' + r.updated_by : '')].filter(Boolean).join(' · ') })),
          on ? h('span', { class: 'tg ' + (cur ? 'ok' : 'gold'), text: cur ? 'On this phone' : 'Newer in Arka' }) : null));
      }
      if (need.length > 1) {
        const all = h('button', { class: 'bt f bl', text: 'Bring all ' + need.length + ' to this phone', onclick: async () => {
          if (all.disabled) return;
          all.disabled = true;
          let n = 0;
          for (const id of need) { all.textContent = 'Bringing ' + (n + 1) + ' of ' + need.length; if (await K.bring(id, { open: false, quiet: true })) n++; }
          api.close();
          toast(n === 1 ? '1 plan brought to this phone' : n + ' plans brought to this phone');
          if (app().state.screen === 'home') app().drawHome();
        } });
        foot.appendChild(all);
      }
    })();
    return api;
  };

  /* where a plan stands with Arka, for its menu and the list */
  function stateOf(id, s) {
    if (s.err[id]) return { kind: 'err', text: 'Not saved in Arka: ' + errWords(s.err[id]) + '.' };
    if (s.out[id]) return { kind: 'wait', text: navigator.onLine ? 'Waiting to be sent to Arka.' : 'Waiting for the network. It goes to Arka by itself.' };
    if (s.base[id]) return { kind: 'ok', text: 'Saved in Arka, version ' + s.base[id] + (s.at[id] ? ', ' + when(s.at[id]) : '') + '.' };
    return { kind: 'wait', text: 'Not sent to Arka yet.' };
  }
  K.state = async (id) => stateOf(id, await syncState());
  /* Lead in Arka (the plan's menu): the lead of the open plan, where the plan stands, and changing it */
  K.leadSheet = async function () {
    const p = app().state.plan;
    if (!p) return;
    const s = await syncState(), L = p.lead, st = L ? stateOf(p.id, s) : null;
    sheet({ title: 'Lead in Arka', sub: L ? 'This plan is kept on its lead in Arka, and on this phone.' : 'This plan is on this phone only. Link it to its lead to keep it in Arka.', content: (api) => [
      L ? h('div', { class: 'g' }, h('div', { class: 'c' }, h('span', { class: 'it soft', html: icon('user', 18) }),
        h('div', { class: 'm' }, h('div', { class: 't', text: [L.code, L.name].filter(Boolean).join(' · ') }), h('div', { class: 's' + (st.kind === 'err' ? ' r' : ''), data: { arka: st.kind }, text: st.text })))) : null,
      h('div', { class: 'acts pad', style: { marginTop: '14px' } },
        L && st.kind !== 'ok' ? h('button', { class: 'bt f bl', text: 'Send to Arka now', onclick: () => { api.close(); K.retry(p.id); } }) : null,
        h('button', { class: 'bt ' + (L ? 'gy' : 'f') + ' bl', text: L ? 'Change the lead' : 'Pick the lead', onclick: () => { api.close(); K.pickLead({ title: L ? 'Change the lead' : 'Pick the lead', onPick: (l) => K.link(l) }); } })),
    ] });
  };
  K.retry = async function (id) {
    const s = await syncState();
    if (!K.on()) return;
    delete s.err[id]; delete s.sent[id];
    s.out[id] = { by: K.me().staff_id, at: Date.now() };
    await keepSync();
    if (!navigator.onLine) { toast('No network. It goes to Arka when the phone is online.'); K.changed(); return; }
    await K.flush();
    const e2 = s.err[id];
    toast(e2 ? 'Not saved in Arka: ' + errWords(e2) : s.out[id] ? 'Waiting for the network' : 'Saved in Arka');
  };
  /* a plan deleted from this phone: what the question says, and its place in the outbox */
  K.deleteText = async function (id) {
    if (!K.configured) return null;
    const p = await RP.store.loadPlan(id), s = await syncState();
    if (!p || !p.lead) return null;
    if (s.out[id] && s.base[id]) return 'It goes from this phone. Arka keeps the plan as last sent; the changes since then are lost.';
    if (s.out[id] || !s.base[id]) return 'It goes from this phone and it is not in Arka yet: it is lost.';
    return 'It goes from this phone. Arka keeps its copy on the lead ' + (p.lead.code || '') + '.';
  };
  K.forget = async function (id) {
    if (!K.configured) return;
    const s = await syncState();
    for (const k of ['out', 'base', 'sent', 'err', 'at']) delete s[k][id];
    await keepSync();
  };

  /* ---------- on Home ---------- */
  /* the tag of a plan in the list: only what needs a look */
  K.rowTag = function (r) {
    if (!K.configured || !sync) return null;
    if (!r.lead) return h('span', { class: 'tg wait', text: 'No lead' });
    if (sync.err[r.id]) return h('span', { class: 'tg late', text: 'Not saved in Arka' });
    if (sync.out[r.id] || !sync.base[r.id]) return h('span', { class: 'tg wait', text: 'Not sent' });
    return null;
  };
  K.rowErr = (id) => (sync && sync.err[id] ? errWords(sync.err[id]) : null);
  /* a line over the list when plans wait or could not be saved */
  K.homeNote = function () {
    if (!K.on() || !sync) return null;
    const me = K.me().staff_id, n = Object.values(sync.out).filter((o) => o.by === me).length, bad = Object.keys(sync.err).length;
    if (bad) return h('div', { class: 'nt red', data: { arka: 'err' } }, ic('alert', 18), h('span', { text: bad === 1 ? '1 plan is not saved in Arka. Its menu says why.' : bad + ' plans are not saved in Arka. The menu of each says why.' }));
    if (n && !navigator.onLine) return h('div', { class: 'nt gold', data: { arka: 'wait' } }, ic('cloud', 18), h('span', { text: n === 1 ? '1 plan waits for the network. It goes to Arka by itself.' : n + ' plans wait for the network. They go to Arka by themselves.' }));
    return null;
  };
  /* Home drawn again when the outbox changes */
  let redrawTimer = 0;
  K.changed = function () {
    clearTimeout(redrawTimer);
    redrawTimer = setTimeout(() => { const a = app(); if (a.state.screen === 'home' && a.drawHome) a.drawHome(); }, 150);
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);

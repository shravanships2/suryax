/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved.
   Developed by Shravan Chaudhary for ST Green Energy, Agra. Proprietary software:
   not for copying or redistribution without his written permission. */
/* Arka, ST Green's CRM, and SuryaX (6.0): the login, the lead of each plan, and the plans kept in
   Arka's database.
   - Staff log in with their Arka login (phone number and password). Only a login with Use SuryaX
     switched on in Arka opens the app (Shravan, 7 Dec 2026: "ill add the employees by making their
     account for them only then they can use this app"). Nobody changes their own password: the admin
     sets it in Arka ("the employees can't change password by themselves", 7 Dec), and Forgot password
     sends him the request. The login stays on the phone, so the app works on a roof with no network.
   - A plan is made for a lead: the name, phone, address, the ST Green ID (the lead code) and the size
     asked come from Arka.
   - Every save stays on the phone and syncs to the lead in Arka by itself: nobody sends anything. With
     no network it waits on the phone (the outbox) and syncs later. Two phones never overwrite each
     other: a save made on an older version is kept as a second plan on the lead.
   - A shared design PDF goes to Google Drive through Arka's drive function, one PDF per plan, and its
     link onto the plan: the lead page in Arka opens it. A video is never uploaded.
   - Arka opens a lead or a plan here: suryax://lead/<lead id> and suryax://plan/<plan id> (K.open).
   A build without Arka's address (a test on a computer) opens without a login, as before 6.0.
   7.0.0: the build SuryaX Test keeps its plans apart from these (testapp.js). */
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
  // 7.0.0: the build SuryaX Test, whose plans, links and PDFs never touch those of SuryaX
  const TA = RP.testapp || { on: false }, TEST = TA.on;

  let session = null;   // { access, refresh, expires, user, temp, me: { staff_id, name, phone } }
  let sync = null;      // { out: { plan: { by, at } }, base: { plan: version }, sent: { plan: key }, err: { plan: code }, at: { plan: time } }
  let flushTimer = 0, flushAt = 0, flushing = false, refreshing = null, checkedAt = 0, started = false;

  K.me = () => (session && session.me) || null;
  K.on = () => K.configured && !!K.me();
  // the login screen is due: a build with Arka's address and nobody logged in on this phone
  K.gate = () => K.configured && !K.me();

  const NET = 'Cannot connect to Arka. Check the network and try again.';
  const BUSY = 'Too many attempts. Wait a minute and try again.';
  const WHY = {
    ended: 'Session expired. Log in again.',
    not_staff: 'This login is disabled. Contact Shravan.',
    suryax_off: 'SuryaX is not enabled for this login. Contact Shravan. In Arka: People, Use SuryaX.',
  };
  // why a plan could not be saved in Arka, in words
  const ERR = {
    not_allowed: 'this lead is not assigned to this login in Arka',
    other_lead: 'it is linked to another lead in Arka',
    plan_too_big: 'the plan is too large',
    not_found: 'the lead was not found in Arka',
    invalid_value: 'Arka rejected it',
  };
  const errWords = (code) => ERR[code] || 'Arka rejected it (' + code + ')';
  const errText = (e) => (e && (e.code === 'network' || e.code === 'server' || e.code === 'busy') ? 'No connection to Arka. Try again when the phone is online.' : e && e.code === 'ended' ? WHY.ended : 'Arka returned an error (' + ((e && e.code) || 'error') + '). Try again.');
  const when = (t) => new Date(t).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });
  const kwText = (kw) => (RP.report && RP.report.kwText ? RP.report.kwText(kw || 0) : (kw || 0) + ' kW');
  const appText = K.appName = () => { const v = app().state.version, n = TEST ? TA.name : 'SuryaX'; return v ? n + ' ' + v.version + (v.build ? ', build ' + v.build : '') : n; };
  const digitsOf = (s) => { const d = String(s || '').replace(/\D/g, ''); return d.length === 12 && d.startsWith('91') ? d.slice(2) : d; };
  const surveyWhen = (t) => { const d = new Date(t), now = new Date(); return d.toDateString() === now.toDateString() ? d.toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' }) : d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }); };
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
    })().finally(() => { refreshing = null; });
    return refreshing;
  }
  async function rpc(fn, args, again) {
    if (!session) throw fail('ended');
    if (TEST) { if (/^design_/.test(fn)) return TA.links(fn, args || {}); fn = TA.fns[fn] || fn; }
    if (session.expires - Date.now() < 90000) await refresh();
    try { return await call('/rest/v1/rpc/' + fn, { body: args || {}, auth: session.access, wait: /_save$/.test(fn) ? 45000 : 25000 }); } catch (e) {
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
    if (phone.length !== 10 || !password) return { error: 'Enter the 10-digit phone number and the password.' };
    RP.store.set('arka.phone', phone);
    let t;
    try { t = await call('/auth/v1/token?grant_type=password', { body: { email: phone + '@' + DOMAIN, password } }); } catch (e) {
      if (e.code === 'network' || e.code === 'server') return { error: NET };
      if (e.code === 'busy') return { error: BUSY };
      if (e.code === 'user_banned') return { error: WHY.not_staff };
      return { error: 'Incorrect phone number or password. Contact Shravan to reset it.' };
    }
    const s = fromToken(t);
    let me;
    try { me = await call('/rest/v1/rpc/suryax_me', { body: {}, auth: s.access }); } catch (e) {
      return { error: e.code === 'network' || e.code === 'server' ? NET : 'Arka did not answer. Try again in a minute.' };
    }
    if (!me || !me.staff_id) return { error: 'This login is not linked to a team member in Arka. Contact Shravan.' };
    if (!me.active) return { error: WHY.not_staff };
    if (!me.use) return { error: WHY.suryax_off };
    s.me = meOf(me, phone);
    session = s; checkedAt = Date.now();
    await keep();
    RP.linkui.host(pageHost(me));
    // 7.0.0: the company's settings, when Arka has newer ones than this phone (not waited for: the login goes on)
    RP.company.meet(me).catch(() => {});
    return { ok: true };
  };
  /* the person logged in, as the phone keeps it: settings: may change Arka's Settings (the page's address); manage: may change SuryaX's company settings (the Owner; company.js) */
  const meOf = (me, phone, was) => ({ staff_id: me.staff_id, name: me.name || (was && was.name) || '', phone: me.phone || phone || (was && was.phone) || '', settings: !!me.settings, manage: !!me.manage, settings_version: me.settings_version });
  // the server refused a change of the company settings: this login may not (any more)
  K.mayNot = () => { if (session && session.me) { session.me.manage = false; keep(); } };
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
    const btn = h('button', { class: 'bt f bl', text: 'Send request', onclick: async () => {
      const phone = digitsOf(inp.value);
      if (phone.length !== 10) { msg.textContent = 'Enter the 10-digit phone number.'; return; }
      btn.disabled = true; btn.textContent = 'Sending';
      try {
        await call('/rest/v1/rpc/ask_password_reset', { body: { p_phone: phone } });
        api.close();
        sheet({ title: 'Request sent', sub: 'Shravan has been notified and will issue a new password.', content: (a2) => h('div', { class: 'acts pad', style: { marginTop: '8px' } }, h('button', { class: 'bt f bl', text: 'OK', onclick: () => a2.close() })) });
      } catch (e) { msg.textContent = e.code === 'network' || e.code === 'server' ? NET : 'Arka did not answer. Try again in a minute.'; btn.disabled = false; btn.textContent = 'Send request'; }
    } });
    const api = sheet({ title: 'Forgot password?', sub: 'Registered phone number. Shravan sets all passwords.', content: () => [h('div', { class: 'field', style: { marginTop: '8px' } }, inp), msg, h('div', { class: 'acts pad', style: { marginTop: '10px' } }, btn)] });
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
    if (RP.motion.opening.moving()) RP.motion.opening.end();
    closeSheets();
    if (st.play) a.play(false);
    st.screen = 'login'; st.plan = null; st.res = null; st.sel = null; st.mode = null;
    $('home').hidden = true; $('edit').hidden = true;
    const box = $('login');
    box.hidden = false;
    box.innerHTML = '';
    const foot = h('p', { class: 'cap lg-foot', text: a.about() });
    const phone = h('input', { class: 'inp', type: 'tel', inputmode: 'numeric', autocomplete: 'username', placeholder: '10 digits', value: (await RP.store.get('arka.phone')) || '' });
    const pw = h('input', { type: 'password', autocomplete: 'current-password', placeholder: 'Password' });
    const show = h('button', { class: 'bt pl', text: 'Show', onclick: () => { pw.type = pw.type === 'password' ? 'text' : 'password'; show.textContent = pw.type === 'password' ? 'Show' : 'Hide'; } });
    const msg = h('p', { class: 'lg-msg', text: why || '' });
    const go = h('button', { class: 'bt f bl', data: { go: 'login' }, text: 'Log in', onclick: async () => {
      if (go.disabled) return;
      msg.textContent = '';
      const w = RP.motion.logIn(go, 'Logging in', more), r = await K.login(phone.value, pw.value);
      if (r.error) { const was = msg.offsetHeight; w.back(); msg.textContent = r.error; RP.motion.slide(msg, was); return; }
      // the button turns into the sun of the greeting, the card of the login grows into Home's (motion.js)
      await w.through(() => K.ready());
    } });
    const more = h('div', { class: 'lg-more' }, h('button', { class: 'bt pl', text: 'Forgot password?', onclick: () => K.forgot(phone.value) }));
    pw.addEventListener('keydown', (e) => { if (e.key === 'Enter') go.click(); });
    box.append(h('div', { class: 'home-top' }, h('div', { class: 'm' }, h('img', { class: 'nm', alt: 'SuryaX', src: 'img/suryax.svg' }), a.nameTag())),
      h('div', { class: 'lg-body' },
        // 6.19.1: the greeting's card, as on Home (home.js): the hour's sky, the greeting, what to do here
        RP.home.login('Log in with the Arka phone number and password.'),
        h('div', { class: 'field' }, h('label', { text: 'Phone number' }), phone),
        h('div', { class: 'field' }, h('label', { text: 'Password' }), h('div', { class: 'inp lg-pw' }, pw, show)),
        msg,
        h('div', { class: 'pad', style: { marginTop: '12px' } }, go),
        more),
      foot);
  };
  /* logged in: the plans on this phone, and the work with Arka starts */
  K.ready = async function () {
    $('login').hidden = true;
    await app().showHome();
    K.start();
    if (pendingLink) K.open(pendingLink);
  };
  /* Arka's lead page and its technical survey open SuryaX with suryax://plan/<plan id> (the plan opens,
     brought from Arka when this phone does not have it) or suryax://lead/<lead id> (the lead's plan opens;
     with none, New plan with the lead's details filled in). Before the login the link waits. */
  let pendingLink = null;
  K.open = async function (url) {
    const m = /^suryax(?:test)?:\/\/(lead|plan)\/([A-Za-z0-9_-]{4,80})\/?$/.exec(String(url || '').trim());
    if (!m || !K.configured) return false;
    if (!K.on()) { pendingLink = m[0]; return false; }
    pendingLink = null;
    const a = app();
    closeSheets();
    if (RP.doc && RP.doc.close) RP.doc.close();
    if (a.state.screen === 'edit') {
      if (m[1] === 'plan' && a.state.plan && a.state.plan.id === m[2]) return true;   // already open
      await a.showHome();
    }
    if (m[1] === 'plan') return K.bring(m[2]);
    let f = null;
    try { f = await RP.motion.during(K.lead(m[2]), 'Loading lead', 'lead'); } catch (e) { toast(e.code === 'not_allowed' || e.code === 'not_found' ? 'This lead is not assigned to this login in Arka.' : errText(e), 5000); return false; }
    if (!f) { toast('Offline. Connect to the network to open this lead.', 5000); return false; }
    // a plan of this lead that is only on this phone yet (not synced) opens, so no second plan is made
    const here = (await RP.store.listPlans()).filter((r) => r.leadId === f.id);
    if (here.length && !(f.plans || []).some((x) => !x.live)) { await a.openPlan(here[0].id); return true; }
    chosen(f, f);
    return true;
  };
  K.start = function () {
    if (!K.on()) return;
    K.check();
    K.flush();
    K.refreshLeads();
    RP.linkui.start(); RP.linkui.flush();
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
      if (session && session.me) { session.me = meOf(me, '', session.me); await keep(); }
      RP.linkui.host(pageHost(me));
      await RP.company.meet(me);
    } catch (e) { /* no network: work on with the login kept on the phone */ }
  };
  // the address of the customer's page (SuryaX Test needs none to try the design link: its links do not open)
  const pageHost = (me) => (TEST ? me.design_page || TA.host : me.design_page);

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
  /* 6.17.5 (the eighth paper, 5 E; board 7): today's site visits of the person, for Home: a visit of the lead today,
     or a technical survey asked of this person today, by time. cached: from the list kept on the phone, without
     asking Arka (Home shows it at once, then Arka's answer). { list: [{ lead, at, survey }], at, offline, stale };
     stale: the list kept is from an earlier day and Arka could not be asked, so a visit of today may be missing. */
  K.visitsToday = async function (cached) {
    const me = K.me();
    if (!me) return { list: [] };
    let r;
    if (cached) { const c = await RP.store.get('arka.leads'); r = c && c.by === me.staff_id ? { list: c.list, at: c.at, offline: true } : { list: [], offline: true }; }
    else r = await K.leads('');
    const today = new Date().toDateString(), on = (t) => !!t && new Date(t).toDateString() === today;
    const list = (r.list || []).map((l) => { const at = on(l.visit_today) ? l.visit_today : on(l.survey_at) ? l.survey_at : null; return at ? { lead: l, at, survey: !on(l.visit_today) } : null; })
      .filter(Boolean).sort((a, b) => new Date(a.at) - new Date(b.at));
    return { list, at: r.at || null, offline: !!r.offline, stale: !!(r.offline && r.at && new Date(r.at).toDateString() !== today) };
  };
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
    // 6.19.1: the rows of the list to come, until it is there
    const note = h('p', { class: 'cap', hidden: true }), rows = RP.motion.rows(5, true);
    /* 7.0.0 (the fifth improvement round): where the numbers of the new plan come from: the tape, or what the customer says on the phone (plan.told). On site is what a visit needs, without a tap */
    let told = false;
    const HOW = h('div', { class: 'pk-how' }), how = () => HOW.replaceChildren(h('div', { class: 'seg', data: { how: 1 } }, [['On site', false], ['By phone', true]].map(([t, v]) => h('button', { class: told === v ? 'on' : '', data: { told: v ? '1' : '0' }, 'aria-pressed': told === v ? 'true' : 'false', text: t, onclick: () => { told = v; how(); } }))),
      ...(told ? [h('p', { class: 'cap', text: 'What the customer says on the phone. It counts as not measured until the site visit.' })] : []));
    if (o.how) how();
    const inp = h('input', { type: 'search', placeholder: 'Lead code, name or phone', oninput: () => { clearTimeout(timer); timer = setTimeout(load, 350); } });
    const api = sheet({ title: o.title || 'Select lead', sub: 'Today\'s visits and surveys first', tall: true, content: () => [
      o.how ? HOW : null,
      h('div', { class: 'field', style: { marginTop: '4px' } }, h('div', { class: 'inp lg-find' }, h('span', { class: 'i', html: icon('search', 18) }), inp)),
      note, rows, list,
      o.without ? h('div', { class: 'acts pad', style: { marginTop: '16px' } }, h('button', { class: 'bt gy bl', text: 'Continue without a lead', onclick: () => { api.close(); o.without(told); } })) : null,
      o.without ? h('p', { class: 'cap', text: 'Without a lead a plan is saved on this phone only.' }) : null,
    ] });
    const row = (l) => h('button', { class: 'c lead', data: { lead: l.code || '' }, onclick: () => { api.close(); o.onPick(l, undefined, told); } },
      h('span', { class: 'it soft', html: icon('lead', 18) }),
      // 7.0.0: the name has the whole line, as a plan's on Home; the visit, the survey and the plans are a line of their own (beside the name they broke it in two at 360 px)
      h('div', { class: 'm' },
        h('div', { class: 't', text: l.name || 'No name' }),
        h('div', { class: 's', text: [l.code, l.area || l.address, l.phone].filter(Boolean).join(' · ') }),
        !l.visit_today && !l.survey_at && !l.plans ? null : h('div', { class: 'tl' },
        l.visit_today ? h('span', { class: 'tg mint', text: 'Visit ' + new Date(l.visit_today).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' }) }) : null,
        // a technical survey asked of this person: its time today, else its day
        l.survey_at ? h('span', { class: 'tg mint', data: { survey: '1' }, text: 'Survey ' + surveyWhen(l.survey_at) }) : null,
        l.plans ? h('span', { class: 'tg out', text: l.plans === 1 ? '1 plan' : l.plans + ' plans' }) : null)));
    async function load() {
      const my = ++seq;
      let r;
      try { r = await K.leads(inp.value); } catch (e) { if (my === seq) { rows.remove(); list.innerHTML = ''; list.hidden = true; note.hidden = false; note.textContent = errText(e); } return; }
      if (my !== seq) return;
      rows.remove();
      note.hidden = false;
      list.innerHTML = '';
      list.hidden = !r.list.length;
      for (const l of r.list) list.appendChild(row(l));
      note.textContent = r.offline ? (r.at ? 'Offline. Leads as of ' + when(r.at) + '.' : 'Offline. No leads saved on this phone.') : r.list.length ? '' : inp.value.trim() ? 'No lead found.' : 'No open leads assigned to this login in Arka.';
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
    // 7.0.0: a plan without a city takes the lead's (by the city's name, the area, the address, else the place on the map): its sun and its units per kW
    const city = p.site && !p.site.cityId ? RP.cities.match([l.city, l.area, l.address], app().S) || (l.lat != null && l.lng != null ? (RP.cities.nearest(l.lat, l.lng, app().S) || {}).city : null) : null;
    if (city) RP.cities.put(p, city);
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
    // 6.13.0: the lead's steel picks the structure type of that coating: the default type when it is of it, else the
    // first Ready one (a plan made before keeps its kit and takes the set of that steel)
    if (set && p.solar.structure && p.solar.structure.kind === 'prefab' && p.solar.kit) {
      const TY = RP.types, kit = p.solar.kit;
      if (kit.type) {
        if (kit.type.coat !== set) { const d = TY.defaultType(S), t = d.coat === set ? d : TY.list(S).find((x) => x.coat === set && TY.ready(x, S)); if (t) { p.solar.kit = TY.toKit(t); p.solar.structure.set = t.coat; } }
      } else if (kit.sets && kit.sets[set]) p.solar.structure.set = set;
    }
    return p;
  };
  /* New plan: the lead first. A lead with plans in Arka offers them before a new one. */
  K.newPlan = function () {
    return K.pickLead({ title: 'New plan: select lead', how: true, onPick: chosen, without: (told) => app().newPlanSheet({ free: true, told }) });
  };
  async function chosen(l, facts, told) {
    let f = facts || null;
    if (!f) { try { f = await RP.motion.during(K.lead(l.id), 'Loading lead', 'lead'); } catch (e) { f = null; } }
    const lead = Object.assign({}, l, f || {});
    const plans = (f && f.plans) || [];
    if (!plans.length) return app().newPlanSheet({ lead, told });
    pick({ title: (lead.code || 'This lead') + ': ' + (plans.length === 1 ? '1 saved plan' : plans.length + ' saved plans'), sub: 'Open the saved plan or create a new one.',
      options: plans.slice(0, 6).map((pl) => ({ label: (pl.summary && pl.summary.title ? pl.summary.title + ', saved ' : 'Saved ') + when(Date.parse(pl.updated_at)), sub: [pl.summary && pl.summary.panels ? pl.summary.panels + ' panels, ' + kwText(pl.summary.kwp) : null, pl.updated_by ? 'by ' + pl.updated_by : null].filter(Boolean).join(' · '), icon: 'file', value: pl.id })).map((o, i) => (plans[i].live ? Object.assign(o, { sub: [o.sub, 'From SuryaX, opens as a copy'].filter(Boolean).join(' · ') }) : o))
        .concat([{ label: 'Create new plan', icon: 'plus', value: '' }]),
      onPick: (v) => (v ? K.bring(v) : app().newPlanSheet({ lead, told })) });
  }
  /* 6.17.5: Start plan on a visit of today (Home): as New plan, Select lead, this lead */
  K.startFor = (l) => chosen(l);
  /* 6.11: a new plan for a lead whose plans are on Home ("New plan" on its group): New plan with its details filled in */
  K.newFor = async function (l) {
    let f = null;
    try { f = await RP.motion.during(K.lead(l.id), 'Loading lead', 'lead'); } catch (e) { f = null; }
    app().newPlanSheet({ lead: Object.assign({}, l, f || {}) });
  };
  /* the open plan onto a lead (or another lead) */
  K.link = async function (l) {
    const a = app(), st = a.state, p = st.plan;
    if (!p) return;
    let f = null;
    try { f = await RP.motion.during(K.lead(l.id), 'Loading lead', 'lead'); } catch (e) { f = null; }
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
    if (moved) { delete s.out[old]; delete s.err[old]; await keepSync(); await RP.store.deletePlan(old); await RP.backup.forget(old); }   // (its file in the folder too, or Home would offer it as a plan found on the phone)
    a.redraw();
    toast('Linked to ' + (p.lead.code || 'the lead'));
  };

  /* ---------- keeping the plans in Arka ---------- */
  async function syncState() {
    if (!sync) sync = (await RP.store.get('arka.sync')) || {};
    for (const k of ['out', 'base', 'sent', 'err', 'at', 'pdf', 'chk', 'copy']) if (!sync[k] || typeof sync[k] !== 'object') sync[k] = {};
    return sync;
  }
  const keepSync = () => RP.store.set('arka.sync', JSON.parse(JSON.stringify(sync)));
  const pending = () => !!(sync && K.me() && (Object.values(sync.out).some((o) => o.by === K.me().staff_id) || Object.values(sync.chk).some((o) => o.by === K.me().staff_id) || Object.values(sync.pdf).some((q) => q.state === 'wait' && q.by === K.me().staff_id)));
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
  // 6.17.5: the mark that the design PDF was shared (p.shared) is the phone's own: it is no change of the plan for Arka
  // (6.18.2, build 159: p.sent, which design of the plan the client has, the same)
  const bodyOf = (p) => { const b = Object.assign({}, p); delete b.summary; delete b.shared; delete b.sent; return b; };
  // What makes a new version in Arka: a change to the plan. Not the sun's hour on the screen, nor the
  // time of the save, nor the summary alone (it is worked out from the plan, and goes with it): only
  // opening a plan makes no new version.
  const keyOf = (p) => { const b = bodyOf(p); b.view = null; b.updated = null; return hashText(stable(b)); };
  K.keyOf = keyOf;
  // build 161: the same hash for any value (the key of what a video shows, of the settings a document is made with)
  K.hash = (v) => hashText(stable(v));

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
      // plans restored from the SuryaX folder first: Arka is asked what it has of each
      for (const id of Object.keys(s.chk)) {
        const me = K.me();
        if (!me) break;
        if (s.chk[id].by !== me.staff_id) continue;
        if (!navigator.onLine) break;
        try { await settle(id, s); } catch (e) { if (e.code === 'auth') { try { await refresh(); } catch (e2) { /* next round */ } } break; }
        await keepSync();
      }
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
          if (e.code === 'live_plan') { await ownId(id, p); more = true; continue; }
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
      // the shared PDFs, once their plan is in Arka
      for (const id of Object.keys(s.pdf)) {
        const q = s.pdf[id], me = K.me();
        if (!me || !q || q.state !== 'wait' || q.by !== me.staff_id) continue;
        if (s.err[id]) { s.pdf[id] = { state: 'err', at: Date.now(), why: 'not_allowed' }; await RP.store.set('arka.pdf.' + id, null); await keepSync(); continue; }
        if (s.out[id] || !s.base[id]) continue;   // the plan first
        if (!navigator.onLine) break;
        try { await sendPdf(id, s); } catch (e) { if (e.code === 'auth') { try { await refresh(); } catch (e2) { /* next round */ } } break; }
        await keepSync();
      }
    } catch (e) { console.log('ROOFAPP arka ' + (e && (e.code || e.message))); } finally { flushing = false; }
    // the second plan of a conflict goes at once; a plan that waits for the network, in a minute
    if (pending()) later(more ? 1500 : 60000);
    K.changed();
  };
  /* 6.20.0: the open plan as it stands, in Arka now: its version there. For the design link, which shows a version Arka
     has. Waits for the sync that is running, and for the shade the summary needs. Throws the reason as { code }: network,
     ended, or what Arka refused. */
  K.synced = async function (ms) {
    const s = await syncState(), t0 = Date.now(), a = app();
    if (!K.on()) throw fail('ended');
    if (!navigator.onLine) throw fail('network');
    await a.save(true);
    for (;;) {
      const p = a.state.plan;   // (a plan another phone saved meanwhile goes on under a number of its own)
      if (!p || !p.lead || !p.lead.id) throw fail('no_lead');
      const id = p.id, kept = await RP.store.loadPlan(id);
      if (s.err[id]) throw fail(s.err[id]);
      if (!s.out[id] && s.base[id] && kept && s.sent[id] === keyOf(kept) && keyOf(p) === keyOf(kept)) return s.base[id];
      if (!K.on()) throw fail('ended');
      if (!navigator.onLine || Date.now() - t0 > (ms || 60000)) throw fail('network');
      if (!s.out[id]) await a.save(true);
      if (!a.state.busy && !a.state.shadeDue && !flushing) await K.flush();
      if (s.out[id]) await new Promise((ok) => setTimeout(ok, 300));
    }
  };
  // the version of a plan this phone has from Arka (0: not in Arka yet)
  K.versionOf = (id) => (sync && sync.base && sync.base[id]) || 0;
  K.errText = (e) => errText(e);
  /* A plan restored from the SuryaX folder of the phone (6.2, backup.js). The folder's copy may be older
     or newer than what Arka has, and this phone no longer knows which version it started from, so Arka
     is asked before anything is sent (in flush; with no network the question waits). Arka does not
     have the plan: it goes as a new one. The same plan: it is marked synced. Arka's is newer: Arka's
     is kept. The folder's is newer: it goes on top of Arka's version. */
  K.restored = async function (p) {
    if (!K.on() || !p || !p.lead || !p.lead.id) return;
    const s = await syncState();
    s.chk[p.id] = { by: K.me().staff_id, at: Date.now() };
    delete s.err[p.id];
    await keepSync();
    later(1500);
  };
  async function settle(id, s) {
    const p = await RP.store.loadPlan(id), q = s.chk[id];
    if (!p || !p.lead || !p.lead.id) { delete s.chk[id]; return; }
    let r = null;
    try { r = await rpc('roof_plan_get', { p_id: id }); } catch (e) { if (e.code !== 'not_found') throw e; }
    if (!r || !r.plan) s.out[id] = { by: q.by, at: q.at };
    else if (r.live) { await ownId(id, p); return; }
    else {
      const mine = keyOf(p), theirs = keyOf(Object.assign({}, r.plan, { id: r.id, lead: p.lead }));
      if (mine === theirs || (p.updated && p.updated === r.plan.updated)) { s.base[id] = r.version; s.sent[id] = mine; s.at[id] = Date.now(); delete s.out[id]; }
      else if (String(p.updated || '') > String(r.plan.updated || '')) { s.base[id] = r.version; s.out[id] = { by: q.by, at: q.at }; }
      else await keepFromArka(r);
    }
    delete s.chk[id];
  }
  /* SuryaX Test: a plan on this phone with an id that SuryaX has goes on under one of its own */
  async function ownId(id, p) {
    const s = await syncState(), a = app(), mine = JSON.parse(JSON.stringify(p));
    mine.id = newId();
    await RP.store.savePlan(mine);
    if (a.state.plan && a.state.plan.id === id) { a.state.plan.id = mine.id; a.state.undo = []; a.state.redo = []; }
    await RP.store.deletePlan(id); await RP.backup.forget(id);
    for (const k of ['out', 'base', 'sent', 'err', 'at', 'pdf', 'chk']) delete s[k][id];
    s.out[mine.id] = { by: K.me().staff_id, at: Date.now() };
    await keepSync();
    return mine.id;
  }
  /* SuryaX Test: a plan of SuryaX opens as a copy on its lead. The copy made before opens again; after a later version in
     SuryaX, the person picks. */
  async function openCopy(r, o) {
    const s = await syncState(), was = s.copy[r.id], old = was && (await RP.store.loadPlan(was.id));
    const show = async (id) => { if (o.open !== false) await app().openPlan(id); return true; };
    const make = async () => {
      const p = Object.assign({}, r.plan, { id: newId(), lead: { id: r.lead_id, code: r.code || '', name: r.lead_name || '' } });
      if (r.summary && typeof r.summary === 'object') p.summary = r.summary;
      await RP.store.savePlan(p);
      s.copy[r.id] = { id: p.id, version: r.version };
      s.out[p.id] = { by: K.me().staff_id, at: Date.now() };
      await keepSync();
      later(1500);
      return show(p.id);
    };
    if (!old) return make();
    if (was.version === r.version) return show(was.id);
    pick({ title: 'Changed in SuryaX', sub: 'Version ' + r.version + ' in SuryaX. The copy is of version ' + was.version + '.', options: [{ label: 'Open the copy', value: 'old' }, { label: 'Copy version ' + r.version, value: 'new', icon: 'plus' }], onPick: (v) => (v === 'new' ? make() : show(was.id)) });
    return true;
  }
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
    else { await RP.store.deletePlan(id); await RP.backup.forget(id); delete s.base[id]; delete s.sent[id]; }
    await keepSync();
    toast('This plan was edited on another device. Both versions are kept: the changes from this phone are saved as a separate plan on the lead.', 7000);
  }
  /* ---------- the design PDF ---------- */
  /* Share PDF (doc.js) hands the PDF over: it waits on the phone until the plan itself is synced, then goes
     to Google Drive through Arka's drive function, which writes its link on the plan. One PDF per plan:
     a later share replaces it. With no network it goes later by itself. */
  K.pdfShared = async function (p, bytes) {
    if (TEST) return;
    if (!K.on() || !p || !p.lead || !p.lead.id || !bytes || !bytes.length) return;
    const s = await syncState();
    await RP.store.set('arka.pdf.' + p.id, bytes);
    s.pdf[p.id] = { by: K.me().staff_id, at: Date.now(), state: 'wait' };
    await keepSync();
    later(2000);
  };
  async function sendPdf(id, s) {
    const bytes = await RP.store.get('arka.pdf.' + id);
    if (!bytes || !bytes.length) { delete s.pdf[id]; return; }
    if (session.expires - Date.now() < 90000) await refresh();
    const ctl = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const timer = setTimeout(() => { if (ctl) ctl.abort(); }, 120000);
    let r, d = null;
    try {
      r = await fetch(BASE + '/functions/v1/drive?action=roof_pdf&plan=' + encodeURIComponent(id) + '&version=' + (s.base[id] || 0),
        { method: 'POST', headers: { apikey: KEY, Authorization: 'Bearer ' + session.access, 'Content-Type': 'application/pdf' }, body: bytes, signal: ctl ? ctl.signal : undefined, cache: 'no-store' });
      d = await r.json().catch(() => null);
    } catch (e) { throw fail('network'); } finally { clearTimeout(timer); }
    if (r.ok && d && d.link) {
      s.pdf[id] = { state: 'ok', at: Date.now(), link: d.link, version: d.version || s.base[id] || null };
      await RP.store.set('arka.pdf.' + id, null);
      return;
    }
    const code = (d && d.error) || (r.status === 401 ? 'auth' : r.status >= 500 ? 'server' : 'refused');
    if (code === 'auth' || code === 'server' || code === 'upload_failed' || code === 'download_failed') throw fail(code === 'auth' ? 'auth' : 'server');
    // Google Drive not connected in Arka, or the plan is not this person's: kept as the reason, the PDF dropped
    s.pdf[id] = { state: 'err', at: Date.now(), why: code };
    await RP.store.set('arka.pdf.' + id, null);
  }
  const PDF_WHY = {
    secrets_missing: 'Google Drive is not connected in Arka (Arka, Settings, Google Drive)',
    invalid_grant: 'the Google Drive connection of Arka has expired (Arka, Settings, Google Drive)',
    google_auth_failed: 'the Google Drive connection of Arka did not answer',
    folder_not_found: 'the Drive folder of Arka was not found',
    not_allowed: 'this lead is not assigned to this login in Arka',
    too_big: 'the PDF is too large',
  };
  function pdfState(id, s) {
    const q = s.pdf[id];
    if (TEST) return { kind: 'none', text: 'SuryaX Test does not upload the PDF to Google Drive.' };
    if (!q) return { kind: 'none', text: 'Not shared. Share PDF adds its link to the lead in Arka.' };
    if (q.state === 'ok') return { kind: 'ok', text: 'Linked to the lead in Arka, ' + when(q.at) + '.' };
    if (q.state === 'err') return { kind: 'err', text: 'Link not saved: ' + (PDF_WHY[q.why] || 'Arka rejected it (' + q.why + ')') + '.' };
    return { kind: 'wait', text: navigator.onLine ? 'Upload pending. It uploads automatically.' : 'Offline. It uploads automatically when the phone is online.' };
  }
  K.pdfState = async (id) => pdfState(id, await syncState());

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
      if (!o.quiet) { toast('This plan has unsynced changes on this phone. They sync first.'); K.flush(); }
      return o.open === false ? false : app().openPlan(id);
    }
    let r;
    const got = rpc('roof_plan_get', { p_id: id });
    try { r = await (o.quiet ? got : RP.motion.during(got, 'Loading plan', 'open')); } catch (e) {
      if (!o.quiet) toast(errText(e));
      if (local && o.open !== false) app().openPlan(id);
      return false;
    }
    if (r.live) return openCopy(r, o);
    if (!local || (s.base[id] || 0) < r.version) await keepFromArka(r);
    if (o.open !== false) await app().openPlan(id);
    return true;
  };
  /* Plans in Arka (Home, Menu): the person's plans in Arka, to bring to this phone; after a new phone
     or a reinstall, all of them at once */
  K.plansSheet = function () {
    const list = h('div', { class: 'g' }), note = h('p', { class: 'cap', hidden: true }), wait = RP.motion.rows(5, true), foot = h('div', { class: 'acts pad', style: { marginTop: '14px' } });
    list.hidden = true;
    const api = sheet({ title: 'Plans in Arka', sub: 'Roof plans of the assigned leads, saved in Arka. Tap a plan to open it on this phone.', tall: true, content: () => [note, wait, list, foot] });
    (async () => {
      const say = (t) => { wait.remove(); note.hidden = !t; note.textContent = t; };
      if (!navigator.onLine) { say('Offline. Connect to the network to load plans from Arka.'); return; }
      let rows;
      try { rows = (await rpc('roof_plans_mine', { p_limit: 200 })) || []; } catch (e) { say(errText(e)); return; }
      const s = await syncState(), here = new Set((await RP.store.listPlans()).map((r) => r.id));
      say(rows.length ? '' : 'No plans in Arka.');
      list.hidden = !rows.length;
      const need = [];
      for (const r of rows) {
        const on = here.has(r.id), cur = on && (s.base[r.id] || 0) >= r.version, sm = r.summary || {}, mine = r.live && s.copy[r.id] && here.has(s.copy[r.id].id);
        if (!cur && !r.live && !(on && s.out[r.id])) need.push(r.id);
        list.appendChild(h('button', { class: 'c', data: { plan: r.id }, onclick: () => { api.close(); K.bring(r.id); } },
          h('span', { class: 'it soft', html: icon('house', 18) }),
          h('div', { class: 'm' },
            h('div', { class: 't', text: [r.code, r.lead_name || r.title].filter(Boolean).join(' · ') }),
            h('div', { class: 's', text: [sm.panels ? sm.panels + ' panels, ' + kwText(sm.kwp) : null, 'saved ' + when(Date.parse(r.updated_at)) + (r.updated_by ? ' by ' + r.updated_by : '')].filter(Boolean).join(' · ') })),
          r.live ? h('span', { class: 'tg out', data: { live: '1' }, text: mine ? 'Copy on this phone' : 'SuryaX, opens as a copy' })
            : on ? h('span', { class: 'tg ' + (cur ? 'ok' : 'gold'), text: cur ? 'On this phone' : 'Update available' }) : null));
      }
      if (need.length > 1) {
        const all = h('button', { class: 'bt f bl', text: 'Download all (' + need.length + ')', onclick: async () => {
          if (all.disabled) return;
          const w = RP.motion.btn(all, '', 'down');
          let n = 0;
          for (const id of need) { w.set('Downloading ' + (n + 1) + ' of ' + need.length); if (await K.bring(id, { open: false, quiet: true })) n++; }
          api.close();
          toast(n === 1 ? '1 plan downloaded' : n + ' plans downloaded');
          if (app().state.screen === 'home') app().drawHome();
        } });
        foot.appendChild(all);
      }
    })();
    return api;
  };

  /* where a plan stands with Arka, for its menu and the list */
  function stateOf(id, s) {
    if (s.err[id]) return { kind: 'err', text: 'Sync failed: ' + errWords(s.err[id]) + '.' };
    if (s.out[id]) return { kind: 'wait', text: navigator.onLine ? 'Sync pending. It syncs automatically.' : 'Offline. It syncs automatically when the phone is online.' };
    if (s.base[id]) return { kind: 'ok', text: 'Synced with Arka. Version ' + s.base[id] + (s.at[id] ? ', ' + when(s.at[id]) : '') + '.' };
    return { kind: 'wait', text: 'Sync pending. It syncs automatically.' };
  }
  K.state = async (id) => stateOf(id, await syncState());
  /* Linked lead (the plan's menu): the lead of the open plan, where its sync and its PDF stand, and changing
     the lead. Nothing is sent by hand: the sync is automatic. Retry sync shows only after Arka refused. */
  K.leadSheet = async function () {
    const p = app().state.plan;
    if (!p) return;
    const s = await syncState(), L = p.lead, st = L ? stateOf(p.id, s) : null, pdf = L ? pdfState(p.id, s) : null;
    sheet({ title: L ? 'Linked lead' : 'Link to lead', sub: L ? 'Synced to this lead in Arka automatically.' : 'Saved on this phone only. A linked plan is synced with Arka.', content: (api) => [
      L ? h('div', { class: 'g' },
        h('div', { class: 'c' }, h('span', { class: 'it soft', html: icon('lead', 18) }),
          h('div', { class: 'm' }, h('div', { class: 't', text: [L.code, L.name].filter(Boolean).join(' · ') }), h('div', { class: 's' + (st.kind === 'err' ? ' r' : ''), data: { arka: st.kind }, text: st.text }))),
        pdf ? h('div', { class: 'c' }, h('span', { class: 'it soft', html: icon('file', 18) }),
          h('div', { class: 'm' }, h('div', { class: 't', text: 'Design PDF' }), h('div', { class: 's' + (pdf.kind === 'err' ? ' r' : ''), data: { pdf: pdf.kind }, text: pdf.text }))) : null) : null,
      h('div', { class: 'acts pad', style: { marginTop: '14px' } },
        L && st.kind === 'err' ? h('button', { class: 'bt f bl', text: 'Retry sync', onclick: () => { api.close(); K.retry(p.id); } }) : null,
        h('button', { class: 'bt ' + (L ? 'gy' : 'f') + ' bl', text: L ? 'Change lead' : 'Select lead', onclick: () => { api.close(); K.pickLead({ title: L ? 'Change lead' : 'Select lead', onPick: (l) => K.link(l) }); } })),
    ] });
  };
  K.retry = async function (id) {
    const s = await syncState();
    if (!K.on()) return;
    delete s.err[id]; delete s.sent[id];
    s.out[id] = { by: K.me().staff_id, at: Date.now() };
    await keepSync();
    if (!navigator.onLine) { toast('Offline. It syncs automatically when the phone is online.'); K.changed(); return; }
    await K.flush();
    const e2 = s.err[id];
    toast(e2 ? 'Sync failed: ' + errWords(e2) : s.out[id] ? 'Sync pending' : 'Synced with Arka');
  };
  /* a plan deleted from this phone: what the question says, and its place in the outbox */
  K.deleteText = async function (id) {
    if (!K.configured) return null;
    const p = await RP.store.loadPlan(id), s = await syncState();
    if (!p || !p.lead) return null;
    if (s.out[id] && s.base[id]) return 'The plan is deleted from this phone. Arka keeps the last synced version; later changes are lost.';
    if (s.out[id] || !s.base[id]) return 'The plan is deleted from this phone. It was never synced with Arka, so it cannot be recovered.';
    return 'The plan is deleted from this phone. Arka keeps its copy on lead ' + (p.lead.code || '') + '.';
  };
  K.forget = async function (id) {
    if (!K.configured) return;
    const s = await syncState();
    for (const k of ['out', 'base', 'sent', 'err', 'at', 'pdf', 'chk']) delete s[k][id];
    await RP.store.set('arka.pdf.' + id, null);
    await keepSync();
  };

  /* ---------- on Home ---------- */
  /* the tag of a plan in the list: only what needs a look */
  K.rowTag = function (r) {
    if (!K.configured || !sync) return null;
    if (!r.lead) return h('span', { class: 'tg wait', text: 'Not linked' });
    if (sync.err[r.id]) return h('span', { class: 'tg late', text: 'Sync failed' });
    if (sync.out[r.id] || !sync.base[r.id]) return h('span', { class: 'tg wait', text: 'Sync pending' });
    return null;
  };
  K.rowErr = (id) => (sync && sync.err[id] ? errWords(sync.err[id]) : null);
  /* a line over the list when plans wait or could not be saved */
  K.homeNote = function () {
    if (!K.on() || !sync) return null;
    const me = K.me().staff_id, n = Object.values(sync.out).filter((o) => o.by === me).length, bad = Object.keys(sync.err).length;
    if (bad) return h('div', { class: 'nt red', data: { arka: 'err' } }, ic('alert', 18, null, true), h('span', { text: bad === 1 ? '1 plan failed to sync. Open its menu for the reason.' : bad + ' plans failed to sync. Open each menu for the reason.' }));
    if (n && !navigator.onLine) return h('div', { class: 'nt gold', data: { arka: 'wait' } }, ic('sync', 18), h('span', { text: n === 1 ? '1 plan pending sync. It syncs automatically when the phone is online.' : n + ' plans pending sync. They sync automatically when the phone is online.' }));
    return null;
  };
  /* 6.18.1: the sync state in Home's head, in one word: { key: 'ok' | 'wait' | 'err', text, say } */
  K.homeSync = function () {
    if (!K.on() || !sync) return null;
    const me = K.me().staff_id, n = Object.values(sync.out).filter((o) => o.by === me).length, bad = Object.keys(sync.err).length;
    if (bad) return { key: 'err', text: 'Sync failed', say: bad === 1 ? 'Sync failed for 1 plan. Open its menu for the reason.' : 'Sync failed for ' + bad + ' plans. Open each menu for the reason.' };
    if (n) return { key: 'wait', text: 'Sync pending', say: n === 1 ? 'Sync pending: 1 plan. It syncs automatically when the phone is online.' : 'Sync pending: ' + n + ' plans. They sync automatically when the phone is online.' };
    return { key: 'ok', text: 'Synced', say: 'Synced. Every plan of a lead is saved in Arka.' };
  };
  /* Home drawn again when the outbox changes */
  let redrawTimer = 0;
  K.changed = function () {
    clearTimeout(redrawTimer);
    redrawTimer = setTimeout(() => { const a = app(); if (a.state.screen === 'home' && a.drawHome) a.drawHome(); }, 150);
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);

/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved. */
/* 7.0.0: the stand-ins of the finger tests, in a file of their own: Arka (its login server, its database functions with the same refusals as its migrations) and the phone (what the Android
   shell does). Taken by test/ui/fingers.cjs, by the flows of test/ui/flows, by tools/dev/screens360.cjs and tools/dev/hand.cjs. The logins and passwords in here are made up. */

/* ---------- 6.0: Arka ----------
   A fake Arka answers the app's calls (the login server and the database functions of
   supabase/migrations/20261207100000_suryax_roof_plans.sql in the ark repository): the same paths,
   bodies and refusals. Like Arka's database it keeps the keys of a saved plan in an order of its own. */
const sortKeys = (v) => (Array.isArray(v) ? v.map(sortKeys) : v && typeof v === 'object' ? Object.keys(v).sort().reverse().reduce((o, k) => { o[k] = sortKeys(v[k]); return o; }, {}) : v);
function fakeArka() {
  const today = new Date(); today.setHours(11, 30, 0, 0);
  const lead1 = { id: '0b8c6a52-1111-4c3e-9d1a-000000000001', code: 'AG1042', name: 'Surya Prakash', phone: '9811199901', area: 'Kamla Nagar', address: '12 Kamla Nagar, Agra', stage: 'visit', status: 'open' };
  const lead2 = { id: '0b8c6a52-2222-4c3e-9d1a-000000000002', code: 'AG1043', name: 'Meena Gupta', phone: '9811199902', area: 'Dayal Bagh', address: 'Dayal Bagh, Agra', stage: 'call', status: 'open' };
  // another executive's lead: a technical survey of it is asked of this person (site access)
  const lead3 = { id: '0b8c6a52-3333-4c3e-9d1a-000000000003', code: 'AG1050', name: 'Ritu Agrawal', phone: '9811199903', area: 'Sikandra', address: '4 Sikandra, Agra', stage: 'visit', status: 'open' };
  const surveyAt = new Date(today.getTime() + 3 * 3600 * 1000);
  return {
    users: { '9811100001': { id: 'u1', pw: 'arka123456', temp: true, banned: false, staff: 's1' }, '9811100002': { id: 'u2', pw: 'secret999', temp: false, banned: false, staff: 's2' },
      // 7.0.0: the Owner (rights suryax.manage and settings.edit), and one more executive
      '9811100003': { id: 'u3', pw: 'made-up-owner', temp: false, banned: false, staff: 's3' }, '9811100004': { id: 'u4', pw: 'made-up-staff', temp: false, banned: false, staff: 's4' } },
    staff: { s1: { staff_id: 's1', name: 'Gaurav Sharma', phone: '9811100001', active: true, use: true }, s2: { staff_id: 's2', name: 'Aryan Verma', phone: '9811100002', active: true, use: false },
      s3: { staff_id: 's3', name: 'Nikhil Arora', phone: '9811100003', active: true, use: true, settings: true, manage: true }, s4: { staff_id: 's4', name: 'Kavita Rao', phone: '9811100004', active: true, use: true } },
    tokens: {}, refresh: {}, n: 0,
    leads: [Object.assign({}, lead2, { visit_today: null }), Object.assign({}, lead1, { visit_today: today.toISOString() }), Object.assign({}, lead3, { visit_today: null, survey_at: surveyAt.toISOString() })],
    facts: {
      [lead1.id]: Object.assign({}, lead1, { phones: ['9811199901'], floors: 3, discom: 'Torrent Power', works: true,
        requirement: { line: 'r1', version: 2, name: 'Option 1', system_kw: 5, system_type: 'on_grid', panel_brand: 'Waaree', panel_watt: '620', panel_count: 8, structure_material: 'zam', structure_mounting: 'elevated', structure_height: '6x8' } }),
      [lead2.id]: Object.assign({}, lead2, { phones: ['9811199902'], floors: null, works: true, requirement: null }),
      [lead3.id]: Object.assign({}, lead3, { phones: ['9811199903'], floors: 2, works: true, requirement: null,
        survey: { id: 'sc1', check_at: surveyAt.toISOString(), what: ['shadow_area'], note: 'Roof plan before the quote', asked_by: 'Aryan' } }),
    },
    plans: {}, saves: [], resets: [], denied: [], pdfs: [], drive: true,
    // 6.20.0: the design links (Arka's 20261225130000_design_links.sql): { code: row }, the sittings, what was called
    links: {}, visits: {}, linkCalls: [],
    // 7.0.0: SuryaX's company settings, version by version (Arka's 20261227160000_suryax_company_settings.sql); undefined: an Arka from before it
    settings: [], settingsCalls: [],
  };
}
/* 7.0.0: the company's settings: the refusals in the order and in the words of the migration. undefined: not one of its functions */
function companySettings(S, fn, b, json, err, st) {
  if (!/^suryax_settings_(get|set)$/.test(fn) || !S.settings) return undefined;
  const now = S.settings[S.settings.length - 1] || null, v = now ? now.version : 0;
  S.settingsCalls.push([fn, st.staff_id, fn === 'suryax_settings_set' ? b.p_base : b.p_have]);
  if (fn === 'suryax_settings_get') return json(200, now ? { version: v, changed_at: now.changed_at, changed_by: now.changed_by, body: (b.p_have || 0) === v ? null : now.body } : { version: 0 });
  if (!st.manage) return err('not_allowed');
  if (!b.p_body || typeof b.p_body !== 'object' || Array.isArray(b.p_body)) return err('invalid_value');
  if (Buffer.byteLength(JSON.stringify(b.p_body)) > 2000000) return err('too_big');
  if ((b.p_base || 0) !== v) return err('stale_version', v);
  const r = { version: v + 1, body: sortKeys(b.p_body), app_version: String(b.p_app || '').trim() || null, changed_by: st.name, changed_at: new Date().toISOString() };
  S.settings.push(r); S.settings = S.settings.filter((x) => x.version > r.version - 50);
  return json(200, { version: r.version, changed_at: r.changed_at, changed_by: r.changed_by });
}
/* the design links as Arka keeps them: a link belongs to one design of a plan (by its version, or the design's own
   mark); the newest that is switched on is the current one; the first approval stands */
const LINKS = {
  letters: '23456789ABCDEFGHJKMNPQRSTUVWXYZ',
  state(S, l) { return { code: l.code, plan_id: l.plan_id, lead_id: l.lead_id, rev: l.rev, plan_version: l.plan_version, mark: l.mark, made_at: l.made_at, made_by: l.made_by, sent_at: l.sent_at || null, sent_by: l.sent_by || null, off: !!l.off,
    viewing: !!l.seen_at && Date.now() - Date.parse(l.seen_at) < 75000, opened: l.opened, first_opened: l.first_opened || null, last_opened: l.last_opened || null, seen_at: l.seen_at || null, seconds: l.seconds, parts: l.parts,
    approved: l.approved ? Object.assign({}, l.approved) : null, requests: l.requests.slice().reverse() }; },
  newer(S, l) { return Object.values(S.links).filter((n) => n.plan_id === l.plan_id && n.rev > l.rev && !n.off).sort((a, b) => b.rev - a.rev)[0] || null; },
  page(S, l) { const n = LINKS.newer(S, l), a = l.approved; return { code: l.code, rev: l.rev, made_at: l.made_at, now: new Date().toISOString(), approved: a ? { at: a.at, name: a.name, how: a.how } : null, newer: n ? { code: n.code, rev: n.rev, made_at: n.made_at } : null, asked: l.requests.slice().reverse().map((q) => ({ at: q.at, text: q.text, done: !!q.done_at })) }; },
};
/* the page's four functions: no login; the code opens its design and nothing else. undefined: not one of them */
function linkPage(S, fn, b, json, err) {
  if (!/^design_page(_seen|_approve|_request)?$/.test(fn)) return undefined;
  const l = S.links[String(b.p_code || '').trim().toUpperCase()], now = new Date().toISOString(), on = l && !l.off;
  S.linkCalls.push([fn, b]);
  if (fn === 'design_page') {
    if (!on) return json(200, null);
    if (b.p_visit) { const k = l.code + b.p_visit; if (!S.visits[k]) { S.visits[k] = { at: Date.now() }; l.opened++; l.first_opened = l.first_opened || now; } l.last_opened = l.seen_at = now; }
    return json(200, Object.assign(LINKS.page(S, l), { design: l.design }));
  }
  if (fn === 'design_page_seen') { if (!on) return json(200, null); if (S.visits[l.code + b.p_visit]) { l.seen_at = l.last_opened = now; if (b.p_seconds > 0) { l.seconds += b.p_seconds; if (b.p_part) l.parts[b.p_part] = (l.parts[b.p_part] || 0) + b.p_seconds; } } return json(200, LINKS.page(S, l)); }
  if (!on) return err('not_found');
  if (fn === 'design_page_approve') {
    if (l.approved) return json(200, LINKS.page(S, l));
    if (LINKS.newer(S, l)) return err('replaced');
    const name = String(b.p_name || '').replace(/\s+/g, ' ').trim();
    if (name.length < 2) return err('invalid_value');
    l.approved = { at: now, name, how: 'link', by: null, sign: b.p_sign || null };
    return json(200, LINKS.page(S, l));
  }
  const text = String(b.p_text || '').trim();
  if (text.length < 2 || text.length > 1000) return err('invalid_value');
  l.requests.push({ id: ++S.n, at: now, name: b.p_name || null, text, pin: b.p_pin || null, done_at: null });
  return json(200, LINKS.page(S, l));
}
/* the staff's functions, with the login. undefined: not one of them */
function linkStaff(S, fn, b, json, err, who) {
  if (!/^design_(link|request|host)/.test(fn)) return undefined;
  const now = new Date().toISOString(), of = (id) => Object.values(S.links).filter((l) => l.plan_id === id).sort((x, y) => y.rev - x.rev);
  if (!/^design_links_/.test(fn)) S.linkCalls.push([fn, b]);
  // the address of the page for the whole team: only by whoever may change Settings
  if (fn === 'design_host') {
    if (!Object.values(S.staff).find((x) => x.name === who).settings) return err('not_allowed');
    if (b.p_host && !/^[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(b.p_host)) return err('invalid_value');
    S.host = b.p_host || ''; return json(200, S.host || null);
  }
  if (fn === 'design_links_of') return S.plans[b.p_plan] ? json(200, of(b.p_plan).map((l) => LINKS.state(S, l))) : err('not_found');
  if (fn === 'design_links_mine') return json(200, [...new Set(Object.values(S.links).map((l) => l.plan_id))].map((id) => { const l = of(id)[0], d = S.leads.find((x) => x.id === l.lead_id), st = LINKS.state(S, l); if (st.approved) delete st.approved.sign; return Object.assign(st, { lead_code: d.code, lead_name: d.name }); }));
  if (fn === 'design_link_make') {
    const r = S.plans[b.p_plan], d = b.p_design;
    if (!r) return err('not_found');
    if (!d || typeof d !== 'object' || Array.isArray(d)) return err('invalid_value');
    if (JSON.stringify(d).length > 900000) return err('design_too_big');
    if ((b.p_version || 0) !== r.version) return err('stale_version', r.version);
    const n = of(r.id)[0];
    if (n && (n.plan_version === r.version || (d.mark && n.mark === d.mark))) { n.off = false; if (!n.approved) Object.assign(n, { design: d, plan_version: r.version, mark: d.mark || null }); return json(200, LINKS.state(S, n)); }
    let code = '';
    while (code.length < 10) code += LINKS.letters[Math.floor(Math.random() * LINKS.letters.length)];
    S.links[code] = { code, plan_id: r.id, lead_id: r.lead_id, rev: n ? n.rev + 1 : 1, plan_version: r.version, mark: d.mark || null, design: JSON.parse(JSON.stringify(d)), made_at: now, made_by: who, opened: 0, seconds: 0, parts: {}, requests: [], approved: null };
    for (const x of of(r.id).slice(1)) for (const q of x.requests) q.done_at = q.done_at || now;
    return json(200, LINKS.state(S, S.links[code]));
  }
  if (fn === 'design_request_done') { for (const l of Object.values(S.links)) { const q = l.requests.find((x) => x.id === b.p_id); if (q) { q.done_at = b.p_done === false ? null : now; return json(200, LINKS.state(S, l)); } } return err('not_found'); }
  const l = S.links[b.p_code];
  if (!l) return err('not_found');
  if (fn === 'design_link_sent') { l.sent_at = now; l.sent_by = who; return json(200, LINKS.state(S, l)); }
  if (fn === 'design_link_off') { l.off = b.p_off !== false; return json(200, LINKS.state(S, l)); }
  if (fn === 'design_link_approve') {
    if (l.approved && l.approved.how === 'link') return err('approved_by_client');
    if (b.p_how == null) { l.approved = null; return json(200, LINKS.state(S, l)); }
    if (!['visit', 'paper', 'whatsapp'].includes(b.p_how)) return err('invalid_value');
    if (LINKS.newer(S, l)) return err('replaced');
    if (!l.approved) l.approved = { at: now, name: b.p_name || S.facts[l.lead_id].name, how: b.p_how, by: who, sign: b.p_sign || null };
    return json(200, LINKS.state(S, l));
  }
  return undefined;
}
function issue(S, phone) {
  const n = ++S.n, u = S.users[phone];
  S.tokens['acc' + n] = phone; S.refresh['ref' + n] = phone;
  return { access_token: 'acc' + n, refresh_token: 'ref' + n, expires_in: 3600, token_type: 'bearer', user: { id: u.id, user_metadata: { temp_password: u.temp } } };
}
async function arkaRoute(route, S) {
  const req = route.request(), url = new URL(req.url()), method = req.method();
  const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*', 'Access-Control-Allow-Methods': 'GET,POST,PUT,PATCH,DELETE,OPTIONS' };
  if (method === 'OPTIONS') return route.fulfill({ status: 204, headers: cors });
  const json = (status, data) => route.fulfill({ status, headers: Object.assign({ 'Content-Type': 'application/json' }, cors), body: JSON.stringify(data) });
  const none = () => route.fulfill({ status: 204, headers: cors });
  let body = {};
  try { body = url.pathname.startsWith('/functions/') ? {} : req.postData() ? JSON.parse(req.postData()) : {}; } catch (e) { body = {}; }
  if (!req.headers()['apikey']) return json(401, { message: 'No API key found in request' });
  const who = S.tokens[(req.headers()['authorization'] || '').replace(/^Bearer /, '')];
  if (url.pathname === '/auth/v1/token') {
    if (url.searchParams.get('grant_type') === 'password') {
      const phone = String(body.email || '').split('@')[0], u = S.users[phone];
      if (String(body.email || '').split('@')[1] !== 'staff.stgreenenergy.in' || !u || u.pw !== body.password) return json(400, { code: 400, error_code: 'invalid_credentials', msg: 'Invalid login credentials' });
      if (u.banned) return json(400, { code: 400, error_code: 'user_banned', msg: 'User is banned' });
      return json(200, issue(S, phone));
    }
    const phone = S.refresh[body.refresh_token];
    if (!phone || S.users[phone].banned) return json(400, { code: 400, error_code: 'refresh_token_not_found', msg: 'Invalid Refresh Token' });
    delete S.refresh[body.refresh_token];
    return json(200, issue(S, phone));
  }
  if (url.pathname === '/auth/v1/user' && method === 'PUT') {
    if (!who) return json(401, { code: 401, error_code: 'bad_jwt', msg: 'invalid JWT' });
    const u = S.users[who];
    if (body.password === u.pw) return json(422, { code: 422, error_code: 'same_password', msg: 'New password should be different from the old password.' });
    if (body.password) u.pw = body.password;
    if (body.data && 'temp_password' in body.data) u.temp = body.data.temp_password;
    return json(200, { id: u.id, user_metadata: { temp_password: u.temp } });
  }
  // the drive function: a shared design PDF, kept in Drive, its link written on the plan
  if (url.pathname === '/functions/v1/drive') {
    if (!who) return json(401, { error: 'not_logged_in' });
    const id = url.searchParams.get('plan'), r = S.plans[id];
    if (url.searchParams.get('action') !== 'roof_pdf' || !r) return json(404, { error: 'not_found' });
    if (!S.drive) return json(409, { error: 'secrets_missing', missing: ['GOOGLE_REFRESH_TOKEN'] });
    const buf = req.postDataBuffer();
    if (!buf || buf.slice(0, 5).toString() !== '%PDF-') return json(400, { error: 'not_a_pdf' });
    r.pdf_file = 'drv' + id; r.pdf_link = 'https://drive.google.com/file/d/drv' + id + '/view'; r.pdf_version = r.version;
    S.pdfs.push({ id, bytes: buf.length, type: req.headers()['content-type'], version: url.searchParams.get('version') });
    return json(200, { id: r.pdf_file, name: 'x.pdf', link: r.pdf_link, version: r.version });
  }
  if (url.pathname === '/auth/v1/logout') { if (who) delete S.tokens[(req.headers()['authorization'] || '').replace(/^Bearer /, '')]; return none(); }
  if (!url.pathname.startsWith('/rest/v1/rpc/')) return json(404, { message: 'not found' });
  const fn = url.pathname.slice(13);
  const err = (code, detail) => json(400, { code: 'P0001', message: code, details: detail == null ? null : String(detail), hint: null });
  if (fn === 'ask_password_reset') { S.resets.push(body.p_phone); return none(); }
  const page = linkPage(S, fn, body, json, err);
  if (page !== undefined) return page;
  if (!who) return json(401, { code: 'PGRST301', message: 'JWT expired', details: null, hint: null });
  const st = S.staff[S.users[who].staff];
  // (an Arka from before the design link says nothing of its address: S.host is not there)
  if (fn === 'suryax_me') {
    const { manage, ...me } = st;   // (an Arka from before the company's settings says nothing of the right nor of a version)
    return json(200, Object.assign(me, S.host === undefined ? {} : { settings: !!st.settings, design_page: S.host }, S.settings ? { manage: !!manage, settings_version: S.settings.length ? S.settings[S.settings.length - 1].version : 0 } : {}));
  }
  if (!st.active) return err('not_staff');
  if (!st.use) return err('suryax_off');
  const link = linkStaff(S, fn, body, json, err, st.name);
  if (link !== undefined) return link;
  const own = companySettings(S, fn, body, json, err, st);
  if (own !== undefined) return own;
  const plansOf = (lid) => Object.values(S.plans).filter((r) => r.lead_id === lid);
  const leadOf = (lid) => S.leads.find((l) => l.id === lid);
  if (fn === 'suryax_leads') {
    const q = String(body.p_query || '').toLowerCase();
    const list = S.leads.filter((l) => !q || l.code.toLowerCase().includes(q) || l.name.toLowerCase().includes(q)).map((l) => Object.assign({}, l, { plans: plansOf(l.id).length }));
    list.sort((a, b) => (a.visit_today ? 0 : a.survey_at ? 1 : 2) - (b.visit_today ? 0 : b.survey_at ? 1 : 2));
    return json(200, list);
  }
  if (fn === 'suryax_lead') {
    const f = S.facts[body.p_lead];
    if (!f) return err('not_found');
    return json(200, Object.assign({}, f, { plans: plansOf(f.id).map((r) => ({ id: r.id, version: r.version, title: r.title, summary: r.summary, updated_at: r.updated_at, updated_by: r.updated_by, pdf_link: r.pdf_link || null })) }));
  }
  if (fn === 'roof_plan_save') {
    if (!S.facts[body.p_lead]) return err('not_found');
    if (S.denied.includes(body.p_lead)) return err('not_allowed');
    const r = S.plans[body.p_id];
    if (r && r.lead_id !== body.p_lead) return err('other_lead');
    if (r && (body.p_base || 0) !== r.version) return err('stale_version', r.version);
    const v = r ? r.version + 1 : 1;
    S.plans[body.p_id] = { id: body.p_id, lead_id: body.p_lead, version: v, plan: sortKeys(body.p_plan), summary: sortKeys(body.p_summary || {}), title: body.p_title, app: body.p_app, updated_at: new Date().toISOString(), updated_by: st.name };
    S.saves.push({ id: body.p_id, base: body.p_base, version: v, lead: body.p_lead });
    return json(200, { id: body.p_id, lead_id: body.p_lead, version: v, updated_at: S.plans[body.p_id].updated_at });
  }
  if (fn === 'roof_plan_get') {
    const r = S.plans[body.p_id];
    if (!r) return err('not_found');
    return json(200, Object.assign({}, r, { code: leadOf(r.lead_id).code, lead_name: leadOf(r.lead_id).name }));
  }
  if (fn === 'roof_plans_mine') return json(200, Object.values(S.plans).map((r) => ({ id: r.id, lead_id: r.lead_id, code: leadOf(r.lead_id).code, lead_name: leadOf(r.lead_id).name, version: r.version, title: r.title, summary: r.summary, updated_at: r.updated_at, updated_by: r.updated_by })));
  return json(404, { code: 'PGRST202', message: 'Could not find the function' });
}

/* ---------- 6.2: the phone's own side: the video and the SuryaX folder ----------
   A fake phone answers what the Android shell does (MainActivity.Bridge): its encoder takes the frames,
   its folder Documents/SuryaX keeps files (here in the browser's own store, so they outlast the app's
   data as the real folder outlasts the app), a share takes several files. */
function fakePhone() {
  const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } };
  const F = (window.__phone = { starts: [], frames: [], ended: 0, cancelled: 0, shared: {}, folder: load('fakeFolder', { Plans: {}, PDF: {}, Videos: {} }), state: localStorage.getItem('fakeState') || 'ok', asked: 0, sent: [], sentOne: [], opened: [], sounds: [], soundIn: {}, snd: null });
  // 6.4: the music, as the AAC encoder would take it: its rate, channels and length, its loudest sample, and
  // the loudest of its first and last 20 frames (both near silence: the fades)
  const loud = (s, i0, i1) => { let m = 0; for (let i = i0; i < i1; i++) { let v = s.charCodeAt(2 * i) | (s.charCodeAt(2 * i + 1) << 8); if (v > 32767) v -= 65536; m = Math.max(m, Math.abs(v)); } return m; };
  const keep = () => localStorage.setItem('fakeFolder', JSON.stringify(F.folder));
  const ok = () => F.state === 'ok';
  window.RoofNative = {
    videoStart(name, w, h, fps) { F.starts.push([name, w, h, fps]); F.now = name; F.snd = null; return 'ok'; },
    videoFrame(b64, times) { F.frames.push([b64.slice(0, 4), b64.length, times]); return true; },
    videoSoundStart(rate, ch) { F.snd = { name: F.now, rate, ch, bytes: 0, head: -1, tail: 0, peak: 0 }; return 'ok'; },
    videoSound(b64) { const s = atob(b64), n = s.length >> 1, x = F.snd; if (!x) return false; if (x.head < 0) x.head = loud(s, 0, Math.min(40, n)); x.tail = loud(s, Math.max(0, n - 40), n); x.peak = Math.max(x.peak, loud(s, 0, n)); x.bytes += s.length; return true; },
    videoSoundEnd() { if (!F.snd) return 'no sound'; F.snd.done = true; F.sounds.push(F.snd); return 'ok'; },
    videoEnd() { F.ended++; F.shared[F.now] = 2400000; F.soundIn[F.now] = !!(F.snd && F.snd.done); F.snd = null; return F.now; },
    videoCancel() { F.cancelled++; F.snd = null; },
    sharedHasSound(name) { return !!F.soundIn[name]; },
    sharedSize(name) { return F.shared[name] || 0; },
    openShared(name) { F.opened.push(name); return !!F.shared[name]; },
    keepAwake() {},
    // 6.19.1: a start: told that the page has painted; the colours of its bars, with the time asked for
    painted() { F.painted = (F.painted || 0) + 1; }, centre() { return 0; }, bars(top, foot, ms) { (F.bars = F.bars || []).push([top, foot, ms]); }, barsAt(top, foot, wait, ms) { (F.bars = F.bars || []).push([top, foot, ms, wait]); },
    folderState() { return F.state; }, folderPath() { return 'Documents/SuryaX'; }, folderAsk() { F.asked++; },
    folderWriteText(part, name, text) { if (!ok()) return false; F.folder[part][name] = text; keep(); return true; },
    folderWrite(part, name, b64) { if (!ok()) return false; F.folder[part][name] = 'bytes ' + b64.length; keep(); return true; },
    folderKeepShared(part, shared, name) { if (!ok() || !F.shared[shared]) return false; F.folder[part][name] = 'copy of ' + shared; keep(); return true; },
    folderToShared(part, name, as) { if (!ok() || !F.folder[part][name]) return false; F.shared[as] = 2400000; return true; },
    folderList(part) { return ok() ? JSON.stringify(Object.keys(F.folder[part]).map((name) => ({ name, size: String(F.folder[part][name]).length, time: 1 }))) : '[]'; },
    folderReadText(part, name) { return ok() ? F.folder[part][name] || '' : ''; },
    folderDelete(part, name) { if (!ok()) return false; delete F.folder[part][name]; keep(); return true; },
    shareFiles(json, text) { F.sent.push({ list: JSON.parse(json).map((f) => ({ name: f.name, mime: f.mime, data: f.data ? f.data.length : 0 })), text }); return true; },
    shareFilesTo(json, text, pkg) { F.sent.push({ list: JSON.parse(json).map((f) => ({ name: f.name, mime: f.mime, data: f.data ? f.data.length : 0 })), text, to: pkg }); return true; },
    // (the phone writes the file into its share folder before it shares it)
    shareFile(name, mime, b64, text) { F.sentOne.push({ name, mime, n: b64.length, text }); F.shared[name] = b64.length; return true; },
    // build 161: the message as a share of its own (to an app, or through the share sheet); the share folder's list
    shareText(text) { F.texts.push({ text }); },
    shareTextTo(text, pkg) { F.texts.push({ text, to: pkg }); return true; },
    sharedList() { return JSON.stringify(Object.keys(F.shared).map((name) => ({ name, size: F.shared[name] }))); },
    sharedDelete(name) { delete F.shared[name]; return true; },
    // 6.19.0: the WhatsApp apps on the phone, and what was opened in a chat of theirs
    chatApps() { return F.apps; },
    chatText(pkg, phone, text) { if (!F.apps.split(',').includes(pkg)) return false; F.chats.push({ pkg, phone, text }); return true; },
    chatFile(pkg, phone, name, mime, text) { if (!F.apps.split(',').includes(pkg) || !F.shared[name]) return false; F.chats.push({ pkg, phone, name, mime, text }); return true; },
    sharedWrite(name, b64) { F.shared[name] = b64.length; return true; },
  };
  F.texts = []; F.chats = []; F.apps = localStorage.getItem('fakeApps') == null ? 'com.whatsapp' : localStorage.getItem('fakeApps');
}

module.exports = { sortKeys, fakeArka, LINKS, linkPage, linkStaff, companySettings, issue, arkaRoute, fakePhone };

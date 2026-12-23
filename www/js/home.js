/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved.
   Developed by Shravan Chaudhary for ST Green Energy, Agra. Proprietary software:
   not for copying or redistribution without his written permission. */
/* 6.18.1, Home (the eleventh paper, docs/home-structures-proposal.md, section 3; Bharat, 23 Dec 2026: "rework the home
   page smartly and good looking with fresh icons and all and the smart categorized not complicated easy home page";
   "smartly organize the plans ... tabs or better solution if we wanna filter"; "have some small greeting or cool
   animation or something on home page no ai slop animation").
   One screen, top to bottom: the head (the logo; the sync state and the person, who opens the menu), the greeting with
   the day and the count of today's site visits, Sun today (the sun's path over the place of App settings today: sunrise,
   solar noon, sunset and where the sun stands now: the one animation of Home, and it is data), Today (the site visits
   of 6.17.5), Plans (a search field, one row of filters with their counts, one list, the newest change first; each plan
   with the picture of its own 3D model; a lead with several plans is one row that opens), New plan.
   Filters, not tabs: a tab hides the rest, a filter narrows one list. Not linked is something to put right, so it is a
   filter with a count and not a place of its own. */
(function (root) {
  const RP = root.RP, A = RP.app, PL = RP.plan, R = RP.report, SUN = RP.sun;
  const { h, icon, ic, toast } = RP.ui;
  const HM = (RP.home = {});
  const $ = (id) => document.getElementById(id);
  /* what the person has set on the list: kept while the app runs, through every redraw of Home */
  let query = '', filter = 'all', visits = null;
  const open = new Set();

  /* ---------- the head: the sync state, the person ---------- */
  const initials = (name) => { const w = String(name || '').trim().split(/\s+/).filter(Boolean); return ((w[0] || '').charAt(0) + (w.length > 1 ? w[w.length - 1].charAt(0) : '')).toUpperCase(); };
  HM.initials = initials;
  function head() {
    const me = RP.arka.on() ? RP.arka.me() : null, btn = $('homeMenu'), sy = $('homeSync');
    const ini = me ? initials(me.name) : '';
    btn.className = ini ? 'hm-me' : 'ib';
    btn.setAttribute('aria-label', ini ? 'Account and menu' : 'More');
    if (ini) btn.textContent = ini; else btn.innerHTML = icon('more', 22);
    const s = RP.arka.homeSync ? RP.arka.homeSync() : null;
    sy.hidden = !s;
    if (s) {
      sy.className = 'hm-sync ' + s.key;
      sy.dataset.sync = s.key;
      sy.setAttribute('aria-label', s.text);
      sy.innerHTML = icon(s.key === 'ok' ? 'done' : s.key === 'wait' ? 'cloud' : 'fault', 24, null, s.key === 'err');
      sy.onclick = () => toast(s.say);
    }
  }

  /* ---------- the greeting ---------- */
  /* the clock of the place of App settings (Agra): the plans are made there, whatever the phone's own zone */
  function clockNow() {
    const loc = A.S.location || {}, tz = loc.tz == null ? 5.5 : loc.tz, d = new Date(Date.now() + tz * 3600e3);
    return { loc: { name: loc.name || 'Agra', lat: loc.lat == null ? 27.18 : loc.lat, lon: loc.lon == null ? 78.01 : loc.lon, tz }, y: d.getUTCFullYear(), m: d.getUTCMonth() + 1, d: d.getUTCDate(), wd: d.getUTCDay(), hr: d.getUTCHours() + d.getUTCMinutes() / 60 };
  }
  const partOfDay = (hr) => (hr < 12 ? 'Good morning' : hr < 17 ? 'Good afternoon' : 'Good evening');
  HM.partOfDay = partOfDay;
  /* the greeting and its day go by the phone's own clock, as today's site visits do; the sun by the place's */
  const dayLine = (n) => new Date().toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' }) + (n ? ' · ' + n + (n === 1 ? ' site visit today' : ' site visits today') : '');
  function greeting() {
    const d = new Date(), me = RP.arka.on() ? RP.arka.me() : null, name = String((me && me.name) || A.S.executive || '').trim().split(/\s+/)[0] || '';
    return h('div', { class: 'hm-hi', data: { home: 'greeting' } }, h('h1', { text: partOfDay(d.getHours() + d.getMinutes() / 60) + (name ? ', ' + name : '') }), h('p', { id: 'homeDay', text: dayLine(visits) }));
  }
  /* today's site visits are counted when Arka's list is drawn (app.js, drawVisits) */
  HM.visits = function (n) { visits = n || 0; const el = $('homeDay'); if (el) el.textContent = dayLine(visits); };

  /* ---------- Sun today ---------- */
  const clock = (t) => { const m = Math.round(t * 60), hh = Math.floor(m / 60) % 24, mm = ((m % 60) + 60) % 60; return (hh % 12 || 12) + ':' + String(mm).padStart(2, '0') + (hh < 12 ? ' am' : ' pm'); };
  HM.clock = clock;
  /* the numbers of the card: { name, rise, noon, set, el, up, f } (f: how far along the day's path the sun is, 0 to 1) */
  HM.sunNow = function () {
    const c = clockNow(), D = SUN.day(c.loc, c.y, c.m, c.d), el = SUN.at(c.loc, c.y, c.m, c.d, c.hr).el, up = D.up && c.hr > D.rise && c.hr < D.set;
    return { name: c.loc.name, rise: D.rise, noon: D.noon, set: D.set, el, up, f: D.set > D.rise ? Math.min(1, Math.max(0, (c.hr - D.rise) / (D.set - D.rise))) : 0 };
  };
  const arcAt = (f) => [160 - 138 * Math.cos(Math.PI * f), 88 - 70 * Math.sin(Math.PI * f)];
  function arcSvg(s, f) {
    let past = '';
    for (let i = 0; i <= 40; i++) { const q = arcAt((f * i) / 40); past += (i ? 'L' : 'M') + q[0].toFixed(1) + ' ' + q[1].toFixed(1); }
    const q = arcAt(f), top = arcAt(s.set > s.rise ? (s.noon - s.rise) / (s.set - s.rise) : 0.5);
    return '<path d="M10 88h300" stroke="#D9D9DF" stroke-width="1.5" stroke-linecap="round"/><path d="M22 88A138 70 0 0 1 298 88" fill="none" stroke="#D9D9DF" stroke-width="1.5" stroke-dasharray="2 5" stroke-linecap="round"/>'
      + '<path d="M' + top[0].toFixed(1) + ' ' + (top[1] - 5).toFixed(1) + 'v-6" stroke="#9A9AA0" stroke-width="1.5" stroke-linecap="round"/>'
      + (s.up ? '<path d="' + past + '" fill="none" stroke="#F9B233" stroke-width="2.5" stroke-linecap="round"/><circle cx="' + q[0].toFixed(1) + '" cy="' + q[1].toFixed(1) + '" r="13" fill="#F9B233" opacity=".22"/><circle cx="' + q[0].toFixed(1) + '" cy="' + q[1].toFixed(1) + '" r="7.5" fill="#F9B233"/>' : '');
  }
  let arcRun = 0;
  function sunCard() {
    const s = HM.sunNow();
    return h('div', { class: 'hm-sun', data: { home: 'sun', up: s.up ? '1' : '0' } },
      h('div', { class: 'hm-sun-h' }, h('span', { text: 'Sun today · ' + s.name }), h('span', { data: { sun: 'alt' } }, s.up ? 'Altitude now ' : 'Below the horizon', s.up ? h('b', { class: 'num', text: Math.round(s.el) + '°' }) : null)),
      h('div', { class: 'hm-arc', html: '<svg viewBox="0 0 320 100" role="img" aria-label="The path of the sun today">' + arcSvg(s, s.f) + '</svg>' }),
      h('div', { class: 'hm-sun-f' },
        h('span', {}, 'Sunrise ', h('b', { class: 'num', data: { sun: 'rise' }, text: clock(s.rise) })),
        h('span', {}, 'Solar noon ', h('b', { class: 'num', data: { sun: 'noon' }, text: clock(s.noon) })),
        h('span', {}, 'Sunset ', h('b', { class: 'num', data: { sun: 'set' }, text: clock(s.set) }))));
  }
  /* once, when the app has opened on Home: the sun moves from sunrise to where it stands now, in 0.7 s. Nothing moves
     with Reduce motion on, at night, or once Home has been drawn again */
  HM.arcPlay = function () {
    const box = document.querySelector('#homeBody .hm-arc svg');
    if (!box || (RP.motion && RP.motion.calm())) return;
    const s = HM.sunNow(), my = ++arcRun, t0 = performance.now();
    if (!s.up) return;
    (function step(t) {
      if (my !== arcRun || !box.isConnected) return;
      const k = Math.min(1, (t - t0) / 700), e = 1 - Math.pow(1 - k, 3);
      box.innerHTML = arcSvg(s, s.f * e);
      if (k < 1) requestAnimationFrame(step);
    })(t0);
  };

  /* ---------- the picture of a plan: its own 3D model, as the cards of Training ---------- */
  /* made one at a time while Home is shown and nothing else works, kept on the phone by the plan's own stamp: a plan
     that changed gets a new picture, a plan that is gone loses its own */
  const PICS = 'suryax.home.pics', PX = 132;
  let pics = null, picQ = [], picRun = false, picT = 0;
  function picsLoad() {
    if (pics) return;
    pics = new Map();
    try { const o = JSON.parse(root.localStorage.getItem(PICS) || 'null'); if (o && o.v === 1 && o.pics) for (const k of Object.keys(o.pics)) pics.set(k, o.pics[k]); } catch (e) { /* none kept */ }
  }
  function picsSave() {
    clearTimeout(picT);
    picT = setTimeout(() => { const o = {}; for (const [k, v] of pics) if (v && v[1]) o[k] = v; try { root.localStorage.setItem(PICS, JSON.stringify({ v: 1, pics: o })); } catch (e) { /* kept while the app runs */ } }, 1500);
  }
  async function picDraw(r) {
    try {
      const p = await RP.store.loadPlan(r.id);
      if (!p || !p.blocks || !p.blocks.length) return null;
      PL.normalise(p, A.S);
      const res = R.evaluate(p, A.S), W = res.W;
      if (!W.house) return null;
      // fitted to the house and what stands on it, seen from the front left, 42° down
      const cv = RP.scene.thumbOf(W, W.list.map((w) => w.id), PX, { focus: W.list.filter((w) => w.own).map((w) => w.id), tables: res.tables, plan: p, yaw: -28, pitch: 42, margin: 0, fromY: W.house.top - 900 });
      if (!cv) return null;
      const out = document.createElement('canvas');
      out.width = out.height = PX;
      const c = out.getContext('2d');
      c.fillStyle = '#E9ECEF'; c.fillRect(0, 0, PX, PX);
      c.drawImage(cv, 0, 0);
      let url = out.toDataURL('image/webp', 0.84);
      if (url.indexOf('data:image/webp') !== 0) url = out.toDataURL('image/jpeg', 0.84);
      return url;
    } catch (e) { console.log('ROOFAPP error home picture ' + r.id + ' ' + (e && e.stack)); return null; }
  }
  function picFill(el, url) { const img = document.createElement('img'); img.alt = ''; img.src = url; el.textContent = ''; el.appendChild(img); el.classList.add('pic'); }
  async function picStep() {
    if (!picQ.length || A.state.screen !== 'home') { picRun = false; picQ = []; return; }
    const SC = RP.scene;
    // the 3D drawing is started for the first picture, where no plan has been opened yet
    if (!SC.ok && !A.sceneStart()) { picRun = false; picQ = []; return; }
    if (SC.lost || A.state.busy || (RP.video && RP.video.busy && RP.video.busy()) || RP.ui.sheetOpen() || (RP.motion && RP.motion.opening.running())) { setTimeout(picStep, 500); return; }
    const r = picQ.shift(), had = pics.get(r.id);
    if (!had || had[0] !== r.updated) {
      const url = await picDraw(r);
      pics.set(r.id, [r.updated, url || (had && had[1]) || '']);
      picsSave();
    }
    const now = pics.get(r.id), el = document.querySelector('#homeBody .th[data-pic="' + r.id + '"]');
    if (el && now && now[1]) picFill(el, now[1]);
    setTimeout(picStep, 160);
  }
  function pic(r, small) {
    picsLoad();
    const el = h('span', { class: 'th', data: { pic: r.id } }), had = pics.get(r.id);
    if (had && had[1]) picFill(el, had[1]); else el.innerHTML = icon('house', small ? 18 : 22);
    if ((!had || had[0] !== r.updated) && RP.scene && !picQ.some((x) => x.id === r.id)) { picQ.push(r); if (!picRun) { picRun = true; setTimeout(picStep, 600); } }
    return el;
  }
  HM.picsPending = () => picQ.length + (picRun ? 1 : 0);
  HM.picsReset = () => { picsLoad(); pics.clear(); picQ = []; try { root.localStorage.removeItem(PICS); } catch (e) { /* nothing kept */ } };

  /* ---------- Plans: a search, filters with counts, one list ---------- */
  const keyOf = (r) => { const s = A.planStatus(r); return s ? s.key : ''; };
  const FILTERS = [['all', 'All', () => true], ['draft', 'Draft', (r) => keyOf(r) === 'draft'], ['ready', 'Ready', (r) => keyOf(r) === 'ready'], ['shared', 'Shared', (r) => keyOf(r) === 'shared'], ['loose', 'Not linked', (r) => !r.lead]];
  /* a plan found by the words typed: its customer, its own name, its lead's code and name, its address, its phone */
  function matcher(text) {
    const words = String(text || '').toLowerCase().split(/\s+/).filter(Boolean);
    return (r) => {
      if (!words.length) return true;
      const hay = [r.customer, r.title, r.lead, r.leadName, r.address, r.city, r.mobile, String(r.mobile || '').replace(/\D/g, '')].join(' ').toLowerCase();
      return words.every((w) => hay.includes(w));
    };
  }
  HM.matcher = matcher;
  const sizeOf = (r) => { const sm = r.summary || {}, kw = sm.kwp != null ? sm.kwp : sm.kw; return sm.panels && kw != null ? (Math.round(kw * 100) / 100).toFixed(2).replace(/\.?0+$/, '') + '\u00a0kWp' : null; };
  const dayOf = (t) => new Date(t).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
  function plans(body, list, focus) {
    const linked = RP.arka.configured;
    const filters = FILTERS.filter((f) => f[0] !== 'loose' || linked);
    if (!filters.some((f) => f[0] === filter)) filter = 'all';
    const count = h('span', { class: 'hv-d', data: { count: list.length } });
    body.appendChild(h('div', { class: 'lbl hv-h', data: { home: 'plans' } }, h('span', { text: 'Plans' }), count));
    const listEl = h('div', { class: 'hm-list', data: { home: 'list' } });
    const clear = h('button', { class: 'hm-x', 'aria-label': 'Clear the search', html: icon('x', 18), hidden: !query });
    const inp = h('input', { id: 'homeSearch', type: 'search', placeholder: 'Search plans', value: query, autocomplete: 'off', enterkeyhint: 'search', 'aria-label': 'Search plans' });
    const chips = h('div', { class: 'chips hm-f', data: { home: 'filters' } });
    const stateTag = (r) => { const s0 = A.planStatus(r); return s0 ? h('span', { class: 'tg ' + s0.cls, data: { state: r.summary.state, status: s0.key }, text: s0.text }) : null; };
    const under = (r) => { const s0 = A.planStatus(r); return s0 && s0.sub ? s0.sub : dayOf(r.updated); };
    // one plan. inGroup: under its lead's row, by its own name; flat: every plan a row of its own (a search, a filter)
    const row = (r, inGroup, k) => {
      // the customer's name is never cut short by the plan's own name: that stands first in the line under it
      const t = inGroup ? r.title || 'Plan ' + k : r.customer || 'Unnamed';
      const sub = (inGroup ? [sizeOf(r)] : [r.title, r.lead, r.address || r.city, sizeOf(r)]).filter(Boolean).join(' · ');
      return h('div', { class: 'c plan' + (inGroup ? ' in' : ''), data: { plan: r.id }, onclick: () => A.openPlan(r.id) },
        pic(r, inGroup),
        h('div', { class: 'm' }, h('div', { class: 't', text: t }), h('div', { class: 's', text: sub || 'Not finished' })),
        h('div', { class: 'r' }, stateTag(r), h('span', { class: 'small', data: { under: 1 }, text: under(r) }), (filter === 'loose' && !r.lead ? null : RP.arka.rowTag(r)) || (r.verified ? h('span', { class: 'tg ok', text: 'Verified' }) : null)),
        h('button', { class: 'ib', 'aria-label': 'More', html: icon('more', 20), onclick: (e) => { e.stopPropagation(); A.planRowMenu(r); } }));
    };
    const fill = (fade) => {
      const hit = filters.find((f) => f[0] === filter)[2], found = matcher(query), rows = list.filter((r) => hit(r) && found(r));
      count.textContent = rows.length + ' of ' + list.length;
      count.dataset.shown = String(rows.length);
      chips.innerHTML = '';
      for (const [k, label, fn] of filters) {
        const n = list.filter(fn).length;
        chips.appendChild(h('button', { class: 'chip' + (filter === k ? ' on' : ''), data: { filter: k, n: String(n) }, onclick: () => { if (filter === k) return; filter = k; fill(true); } }, label, h('small', { class: 'num', text: String(n) })));
      }
      listEl.innerHTML = '';
      if (!rows.length) listEl.appendChild(h('div', { class: 'empty', data: { home: 'none' } }, h('b', { text: 'No matching plans' }), query ? 'No plan matches "' + query + '"' + (filter === 'all' ? '.' : ' in ' + filters.find((f) => f[0] === filter)[1] + '.') : 'No plan is ' + filters.find((f) => f[0] === filter)[1].toLowerCase() + '.'));
      else {
        const g = h('div', { class: 'g ii', data: { list: 'plans' } });
        if (filter !== 'all' || query) rows.forEach((r) => g.appendChild(row(r)));
        else {
          // by lead: a lead with one plan is that plan; a lead with several is one row that opens, the newest change first
          const groups = new Map(), order = [];
          for (const r of rows) {
            const key = r.leadId || r.lead;
            if (!key) { order.push(r); continue; }
            if (!groups.has(key)) { groups.set(key, []); order.push(key); }
            groups.get(key).push(r);
          }
          for (const x of order) {
            if (typeof x !== 'string') { g.appendChild(row(x)); continue; }
            const rs = groups.get(x);
            if (rs.length === 1) { g.appendChild(row(rs[0])); continue; }
            const r0 = rs[0], name = r0.leadName || r0.customer || '', isOpen = open.has(x), on = RP.arka.on();
            g.appendChild(h('div', { class: 'c leadh' + (isOpen ? ' open' : ''), data: { lead: x, n: String(rs.length) }, onclick: () => { if (open.has(x)) open.delete(x); else open.add(x); fill(false); } },
              pic(r0),
              h('div', { class: 'm' }, h('div', { class: 't', text: name || 'Lead' }), h('div', { class: 's', text: [r0.lead, r0.address || r0.city, rs.length + ' plans'].filter(Boolean).join(' · ') })),
              h('span', { class: 'hm-chev', html: icon('chev', 20) })));
            if (!isOpen) continue;
            // oldest first, so Plan 1 is the first plan made for the lead
            rs.slice().reverse().forEach((r, i) => g.appendChild(row(r, true, i + 1)));
            if (on && r0.leadId) g.appendChild(h('div', { class: 'c hm-new' }, h('button', { class: 'nb', data: { act: 'newfor' }, onclick: (e) => { e.stopPropagation(); RP.arka.newFor({ id: r0.leadId, code: r0.lead, name }); } }, ic('plus', 16), 'New plan for this lead')));
          }
        }
        listEl.appendChild(g);
      }
      clear.hidden = !query;
      if (fade && listEl.animate && !(RP.motion && RP.motion.calm())) listEl.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 150, easing: 'ease-out' });
    };
    inp.addEventListener('input', () => { query = inp.value; fill(false); });
    inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') inp.blur(); });
    clear.onclick = () => { query = ''; inp.value = ''; fill(false); inp.focus(); };
    body.appendChild(h('label', { class: 'hm-search', data: { home: 'search' } }, h('span', { class: 'i', html: icon('search', 20) }), inp, clear));
    body.appendChild(chips);
    body.appendChild(listEl);
    fill(false);
    if (focus) { try { inp.focus({ preventScroll: true }); inp.setSelectionRange(focus[0], focus[1]); } catch (e) { /* the caret stays at the end */ } }
  }
  HM.state = () => ({ query, filter, open: [...open] });
  HM.reset = () => { query = ''; filter = 'all'; open.clear(); };

  /* ---------- Home ---------- */
  HM.draw = async function () {
    const list = await RP.store.listPlans();
    if (A.state.screen !== 'home') return;
    const body = $('homeBody'), on = RP.arka.on();
    // Home is drawn again with every sync: the search field keeps its focus and its caret, the list its place
    const ae = document.activeElement, focus = ae && ae.id === 'homeSearch' ? [ae.selectionStart, ae.selectionEnd] : null, top = body.scrollTop;
    arcRun++;
    body.innerHTML = '';
    head();
    body.appendChild(greeting());
    body.appendChild(sunCard());
    const note = RP.arka.homeNote();
    if (note) body.appendChild(note);
    // 6.17.5 (the eighth paper, 5 E; board 7): today's site visits, from Arka
    const vis = h('div', { class: 'hv', data: { home: 'visits' }, hidden: true });
    body.appendChild(vis);
    if (on) A.drawVisits(vis, list);
    else HM.visits(0);
    picsLoad();
    for (const k of [...pics.keys()]) if (!list.some((r) => r.id === k)) { pics.delete(k); picsSave(); }
    if (!list.length) {
      body.appendChild(h('div', { class: 'empty' }, h('b', { text: 'No plans on this phone' }), on ? 'Select a lead, then build the plan at the site. Every plan is saved on this phone and synced to its lead in Arka automatically.' : 'Build a plan on site: the house, its surroundings and the panels. Plans are stored on this phone until shared.'));
      if (on) body.appendChild(h('div', { class: 'pad', style: { marginTop: '18px' } }, h('button', { class: 'bt tn bl', onclick: () => RP.arka.plansSheet() }, ic('clouddown', 20), 'Restore plans from Arka')));
      return;
    }
    plans(body, list, focus);
    body.scrollTop = top;
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);

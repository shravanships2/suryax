/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved.
   Developed by Shravan Chaudhary for ST Green Energy, Agra. Proprietary software:
   not for copying or redistribution without his written permission. */
/* 6.18.1, Home (the eleventh paper, docs/archive/home-structures-proposal.md, section 3; Bharat, 23 Dec 2026: "rework the home
   page smartly and good looking with fresh icons and all and the smart categorized not complicated easy home page";
   "smartly organize the plans ... tabs or better solution if we wanna filter"; "have some small greeting or cool
   animation or something on home page no ai slop animation").
   One screen, top to bottom: the head (the logo; the sync state and the person, who opens the menu), the greeting in
   the sky of the hour (6.19.1; until then the greeting as two lines and Sun today as a card of its own: the day, the
   greeting, the one thing this day asks for, the sun on its path over the city of Phone settings, and under the horizon
   sunrise, solar noon and sunset), Today (the site visits of 6.17.5), Plans (a search field, one row of filters with their counts, one list, the newest change first; each plan
   with the picture of its own 3D model; a lead with several plans is one row that opens), New plan.
   Filters, not tabs: a tab hides the rest, a filter narrows one list. Not linked is something to put right, so it is a
   filter with a count and not a place of its own. */
(function (root) {
  const RP = root.RP, A = RP.app, PL = RP.plan, R = RP.report, SUN = RP.sun, GR = RP.greet;
  const { h, icon, ic, toast } = RP.ui;
  const HM = (RP.home = {});
  const $ = (id) => document.getElementById(id);
  /* what the person has set on the list: kept while the app runs, through every redraw of Home */
  let query = '', filter = 'all', visits = null;   // visits: null until Arka's list is there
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
      sy.innerHTML = icon(s.key === 'ok' ? 'done' : s.key === 'wait' ? 'sync' : 'fault', 24, null, s.key === 'err');
      sy.onclick = () => toast(s.say);
    }
  }

  /* ---------- the greeting ---------- */
  /* the clock of the phone's city (Phone settings, City for new plans; else the company's own place, Agra), whatever the phone's own zone */
  const placeNow = () => { const c = A.S.city ? RP.settings.city() : null; return c ? RP.cities.placeOf(c) : A.S.location; };
  function clockNow() {
    const loc = placeNow() || {}, tz = loc.tz == null ? 5.5 : loc.tz, d = new Date(Date.now() + tz * 3600e3);
    return { loc: { name: loc.name || 'Agra', lat: loc.lat == null ? 27.18 : loc.lat, lon: loc.lon == null ? 78.01 : loc.lon, tz }, y: d.getUTCFullYear(), m: d.getUTCMonth() + 1, d: d.getUTCDate(), wd: d.getUTCDay(), hr: d.getUTCHours() + d.getUTCMinutes() / 60 };
  }
  /* 6.19.1 (Bharat, 25 Dec 2026, 01:26: "greeting text preimum font and should feel like better greeting"). The words are
     in engine/greet.js, the typeface is Marcellus (css/motion.css), the sun is the logo's. The greeting goes by the
     phone's own clock, as today's site visits do; the sky and the sun by the city of Phone settings. */
  const clock = (t) => { const m = Math.round(t * 60), hh = Math.floor(m / 60) % 24, mm = ((m % 60) + 60) % 60; return (hh % 12 || 12) + ':' + String(mm).padStart(2, '0') + (hh < 12 ? ' am' : ' pm'); };
  HM.clock = clock;
  /* the sun over the place now: { name, rise, noon, set, el, up, pm, f } (f: how far along the day's path it is, 0 at
     sunrise, 1 at sunset; before and after, under 0 and over 1) */
  HM.sunNow = function () {
    const c = clockNow(), D = SUN.day(c.loc, c.y, c.m, c.d), el = SUN.at(c.loc, c.y, c.m, c.d, c.hr).el, up = D.up && c.hr > D.rise && c.hr < D.set;
    return { name: c.loc.name, rise: D.rise, noon: D.noon, set: D.set, el, up, pm: c.hr > D.noon, f: D.set > D.rise ? (c.hr - D.rise) / (D.set - D.rise) : 0 };
  };
  const WD = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], MO = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const dateLine = (d) => WD[d.getDay()] + ', ' + d.getDate() + ' ' + MO[d.getMonth()];
  HM.dateLine = dateLine;
  let rows = [];
  /* what the greeting says under it (engine/greet.js, day): from today's site visits, else from the plans */
  function dayText() {
    const n = (k) => rows.filter((r) => keyOf(r) === k).length;
    return GR.day({ now: new Date(), arka: RP.arka.on() && visits !== undefined, visits: visits ? visits.map((v) => new Date(v)) : null, ready: n('ready'), drafts: n('draft') });
  }
  function dayDraw(el) { const t = dayText(); el.className = 'hero-l' + (t == null ? ' wait sk' : ''); el.textContent = t || ''; }

  /* ---------- the card: a sky, a city under it ----------
     From back to front: the sky of the hour; stars and the moon by night (its real shape, and only when it is up), a few
     clouds; the path of the sun with today's site visits as marks at their time; the sun; the rooftops of Agra
     (skyline.js) on whose ground the times of the day stand; the words. A finger that slides over the lower part moves
     the sun through the day: sky, roofs, windows and words go with it, and it goes back to now by itself. */
  const SKY_H = 230, BAND = 46, HZ = 208, PATH_H = 60, X0 = 26, LGN_H = 190, LGN_BASE = 178;   // HZ: where the path begins and ends: at the roofs, not behind them
  let drawn = null;   // the greeting's card on the screen: its parts, for the opening and for the finger
  const SPR = (inner, w, hh, cls, extra, box) => h('div', { html: '<svg class="' + cls + '" width="' + w + '" height="' + hh + '" viewBox="' + (box || '0 0 ' + w + ' ' + hh) + '"' + (extra || ' aria-hidden="true"') + '>' + inner + '</svg>' }).firstChild;
  /* the three layers of roofs, k: their size, 1 for 1,000 px wide; their feet on y base of the box */
  const landEl = (k, base) => {
    const el = h('div', { class: 'hero-land', 'aria-hidden': 'true', html: ['far', 'mid', 'near'].map((x) => RP.skyline.svg(x)).join('') });
    for (const x of el.children) x.style.transform = 'translate(0,' + (base - RP.skyline.TOP * k).toFixed(2) + 'px) scale(' + k + ')';
    return el;
  };
  const STARS = [[0.8, 0.07, 1.1], [0.78, 0.3, 0.8], [0.9, 0.36, 1], [0.82, 0.45, 0.7], [0.96, 0.1, 0.9], [0.69, 0.5, 0.7], [0.72, 0.13, 0.7], [0.93, 0.56, 0.8], [0.45, 0.6, 0.7], [0.3, 0.68, 0.8], [0.12, 0.66, 0.7], [0.58, 0.66, 0.6], [0.78, 0.6, 0.9], [0.2, 0.74, 0.6], [0.67, 0.36, 0.6], [0.86, 0.7, 0.6]];
  function skyBits(s, sky, W, now) {
    const out = [];
    if (sky.stars) {
      out.push(SPR('<g fill="#FFFFFF">' + STARS.map(([x, y, r], i) => '<circle cx="' + (x * W).toFixed(1) + '" cy="' + (y * SKY_H).toFixed(1) + '" r="' + r + '"' + (i % 4 === 0 ? ' class="tw"' : '') + '/>').join('') + '</g>', W, SKY_H, 'hero-st', ' opacity="' + (sky.stars * 0.8).toFixed(2) + '" aria-hidden="true"'));
      const m = GR.moon(placeNow() || { lat: 27.18, lon: 78.02 }, now.getTime());
      if (m.el > 2 && m.lit > 0.02) out.push(SPR('<circle r="26" cx="0" cy="0" fill="url(#heroMoon)"/><circle r="10" fill="#FFFFFF" opacity=".1"/><path d="' + GR.moonPath(m, 10) + '" fill="#F6F1DC"/>', 56, 56, 'hero-moon', ' data-lit="' + m.lit.toFixed(2) + '" role="img" aria-label="Moon"', '-28 -28 56 56'));
    }
    const day = Math.max(0, Math.min(1, (s.el + 2) / 10));
    out.push(SPR('<g fill="#FFFFFF" opacity="' + (0.07 + 0.45 * day).toFixed(2) + '"><path transform="translate(' + (W - 62) + ' 33) scale(.8)" d="M0 0a9 9 0 0 1 2-17a14 14 0 0 1 26-5a11 11 0 0 1 17 6a8 8 0 0 1 5 16z"/><path d="M' + (W - 98) + ' 106a7 7 0 0 1 1-13a11 11 0 0 1 20-3a8.5 8.5 0 0 1 12 5a6 6 0 0 1 3 11z" opacity=".7"/></g>', W, SKY_H, 'hero-cl'));
    if (s.el > -1.5 && s.el < 14) out.push(SPR('<g fill="none" stroke="' + sky.ink + '" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round" opacity=".5"><path d="M0 4q4-5 7 0q4-5 7 0"/><path d="M19 12q3.5-4 6 0q3.5-4 6 0"/><path d="M-9 15q3-3.5 5 0q3-3.5 5 0"/></g>', 44, 24, 'hero-bd', '', '-11 -3 44 24'));
    return out;
  }
  function hero() {
    const now = new Date(), s = HM.sunNow(), sky = GR.sky(s.el, s.pm), W = Math.max(288, ($('homeBody').clientWidth || 360) - 32), A0 = RP.motion.arc(X0, W - X0, HZ, PATH_H), k = W / RP.skyline.W;
    const me = RP.arka.on() ? RP.arka.me() : null, name = String((me && me.name) || A.S.executive || '').trim().split(/\s+/)[0] || '', hello = GR.hello(now);
    // Home is drawn again with every sync: the card that stands there stays while it says the same, and what moves in it
    // moves on; the sun, the next visit and the line under the greeting are brought up to now
    const key = [W, name, hello, dateLine(now), s.name, sky.stars > 0, Math.round(s.el / 3), s.up].join('|'), D = drawn;
    if (D && D.key === key && D.el.parentNode === $('homeBody')) { D.now = s; paint(s, false); marks(); dayDraw(D.day); return D.el; }
    // the sun is drawn from a little under the horizon on (its light is there before it is)
    const f = Math.max(-0.045, Math.min(1.045, s.f)), shown = s.f > -0.05 && s.f < 1.05, turn = A0.turn(f);
    const date = h('div', { class: 'hero-d', id: 'homeDate', text: dateLine(now) + ' \u00b7 ' + s.name });
    const lines = [h('b', { text: hello + (name ? ',' : '') })].concat(name ? [h('b', { text: name })] : []);
    const h1 = h('h1', { 'aria-label': hello + (name ? ', ' + name : '') }, lines.map((x) => h('span', {}, x)));
    const day = h('p', { id: 'homeDay' });
    dayDraw(day);
    const path = SPR('<defs><linearGradient id="heroPast" gradientUnits="userSpaceOnUse" x1="' + X0 + '" x2="' + (W - X0) + '" y1="0" y2="0"><stop offset="0" stop-color="#F9B84A" stop-opacity=".9"/><stop offset=".4" stop-color="#F9A62B"/><stop offset="1" stop-color="#F39417"/></linearGradient><radialGradient id="heroMoon"><stop offset=".3" stop-color="#F6F1DC" stop-opacity=".32"/><stop offset="1" stop-color="#F6F1DC" stop-opacity="0"/></radialGradient></defs>'
      + '<path class="hero-way" d="' + A0.d(0, 1) + '" fill="none" stroke="' + sky.line + '" stroke-width="1.7" stroke-dasharray=".1 6.4" stroke-linecap="round"/>'
      + '<path class="hero-past" d="' + A0.d(0, 1) + '" fill="none" stroke="url(#heroPast)" stroke-width="2.8" stroke-linecap="round" pathLength="1" stroke-dasharray="1 60"/><g class="hero-vs"></g>', W, SKY_H, 'hero-arc', ' role="img" aria-label="Sun path today"');
    const sun = h('div', { class: 'hero-sun sunb', style: { top: -A0.R + 'px' } }), arm = h('div', { class: 'hero-arm', hidden: !shown, style: { left: A0.cx + 'px', top: A0.cy + 'px' } }, sun);
    // its altitude beside it; while a finger moves it, the time with it
    const alt = h('div', { class: 'hero-al', data: { sun: 'alt' } });
    const land = landEl(k, SKY_H);
    const times = [['rise', s.rise, 'Sunrise'], ['noon', s.noon, 'Solar noon'], ['set', s.set, 'Sunset']].map(([q, t, w]) => h('span', {}, h('b', { data: { sun: q }, text: clock(t) }), h('small', { text: w })));
    const box = h('div', { class: 'hero-sky', style: { height: SKY_H + BAND + 'px' } }, skyBits(s, sky, W, now), path, arm, land, alt, h('div', { class: 'hero-f', data: { home: 'sun' }, style: { height: BAND + 'px' } }, times), h('div', { class: 'hero-tx', data: { home: 'greeting' } }, date, h1, day));
    const el = h('div', { class: 'hero', data: { home: 'hero' } }, box);
    drawn = { key, el, box, date, lines, h1, day, path, arm, sun, alt, land, times, h: SKY_H + BAND, now: s, A0, W, turn, zero: A0.turn(0), span: A0.turn(1) - A0.turn(0), from: (-Math.acos((A0.R - PATH_H - 40) / A0.R) * 180) / Math.PI, up: s.up, sky };
    paint(s, false);
    marks();
    finger();
    deco(now, s);
    return el;
  }
  /* the card for a height of the sun and its place on the path: s as of HM.sunNow; moving: under a finger */
  function paint(s, moving) {
    const D = drawn, sky = GR.sky(s.el, s.pm), f = Math.max(-0.045, Math.min(1.045, s.f)), t = D.A0.turn(f), at = D.A0.at(f), part = Math.max(0, Math.min(1, s.f)), up = s.up;
    // from a little under the horizon on (its light is there before it is); under a finger always
    if (!moving) D.arm.hidden = !(s.f > -0.05 && s.f < 1.05);
    D.el.dataset.up = up ? '1' : '0'; D.el.dataset.dark = sky.dark ? '1' : '0';
    D.box.style.background = GR.css(sky) + ' 0 0/100% ' + SKY_H + 'px no-repeat ' + sky.low; D.box.style.color = sky.ink;
    for (const [k, v] of Object.entries(GR.landVars(GR.land(s.el, s.pm)))) D.box.style.setProperty(k, v);
    D.arm.style.transform = 'rotate(' + t.toFixed(3) + 'deg)'; D.sun.style.transform = 'rotate(' + (-t).toFixed(3) + 'deg)';
    D.path.querySelector('.hero-way').setAttribute('stroke', sky.line);
    const past = D.path.querySelector('.hero-past');
    past.style.strokeDashoffset = (1 - part).toFixed(4);
    past.style.visibility = up ? '' : 'hidden';
    const words = moving ? clock(s.hr) + ' \u00b7 ' + Math.round(s.el) + '\u00b0' : up ? Math.round(s.el) + '\u00b0' : '';
    D.alt.textContent = words;
    D.alt.setAttribute('aria-label', words ? 'Elevation of the sun ' + Math.round(s.el) + '\u00b0' : '');
    D.alt.classList.toggle('on', !!moving);
    if (moving) Object.assign(D.alt.style, { left: Math.max(8, Math.min(D.W - 112, at[0] - 52)).toFixed(1) + 'px', top: (at[1] - 44).toFixed(1) + 'px', width: '104px', textAlign: 'center', visibility: '' });
    else beside(s, at);
  }
  /* the altitude beside the sun: before noon on its right, late on its left, near the roofs over it; where a visit's mark
     stands in the way (a visit within the hour), the next place that is free, on the left clear of the sun's path; nowhere
     when none is */
  function beside(s, at) {
    const D = drawn, w = 30, hh = 16, [x, y] = at || D.A0.at(Math.max(-0.045, Math.min(1.045, s.f))), L = x - 20 - w, R = x + 20;
    const to = y > HZ - 22 ? [[x - w / 2, y - 34, 'center'], [x - w - 2, y - 34, 'right'], [x + 2, y - 34, 'left']] : s.f > 0.78 ? [[L, y - 8, 'right'], [L, y, 'right'], [R, y - 8, 'left']] : [[R, y - 8, 'left'], [L, s.f < 0.5 ? y - 19 : y + 2, 'right']];
    const V = spots(s), free = to.find(([a, b]) => a >= 8 && a + w <= D.W - 8 && !V.some((v) => Math.hypot(v.x - Math.max(a, Math.min(a + w, v.x)), v.y - Math.max(b, Math.min(b + hh, v.y))) < v.r));
    const [a, b, side] = free || to[0];
    Object.assign(D.alt.style, { left: a.toFixed(1) + 'px', top: b.toFixed(1) + 'px', width: w + 'px', textAlign: side, visibility: free ? '' : 'hidden' });
  }
  /* today's site visits on the path of the sun: where each stands, how large its mark is, which is the next */
  function spots(s) {
    const now = new Date(), list = (visits || []).map((v) => { const d = new Date(v), hr = d.getHours() + d.getMinutes() / 60; return { d, f: (hr - s.rise) / (s.set - s.rise) }; }).filter((v) => v.f > 0.01 && v.f < 0.99).sort((a, b) => a.d - b.d), next = list.find((v) => v.d >= now);
    return list.map((v) => { const p = drawn.A0.at(v.f); return { x: p[0], y: p[1], is: v === next ? 'next' : v.d < now ? 'over' : '', r: v === next ? 10 : 6 }; });
  }
  /* today's site visits on the path of the sun, each at its time: the next one with a ring, those over paler */
  function marks() {
    const D = drawn, g = D && D.path && D.path.querySelector('.hero-vs');
    if (!g) return;
    g.innerHTML = spots(D.now).map((v) => '<g class="hero-v' + (v.is ? ' ' + v.is : '') + '" transform="translate(' + v.x.toFixed(1) + ' ' + v.y.toFixed(1) + ')">' + (v.is === 'next' ? '<circle class="rg" r="9"/>' : '') + '<circle class="dt" r="4.4"/></g>').join('');
    if (!D.alt.classList.contains('on')) beside(D.now);
  }
  /* a finger on the lower part of the sky, sliding across: the sun goes with it. Up and down still scrolls the page */
  function finger() {
    const D = drawn, box = D.box;
    let on = null, back = 0;
    const loc = placeNow(), c = clockNow();
    const state = (f) => { const hr = D.now.rise + f * (D.now.set - D.now.rise), e = SUN.at(c.loc, c.y, c.m, c.d, hr).el; return { hr, f, el: e, pm: hr > D.now.noon, up: f > 0 && f < 1 }; };
    const share = (x) => { const r = box.getBoundingClientRect(), t = Math.asin(Math.max(-0.999, Math.min(0.999, (x - r.left - D.A0.cx) / D.A0.R))); return Math.max(-0.03, Math.min(1.03, (t / D.A0.half + 1) / 2)); };
    const go = (f) => { D.arm.hidden = false; paint(state(f), true); on.f = f; };
    box.addEventListener('pointerdown', (e) => { const r = box.getBoundingClientRect(); if (e.clientY - r.top < 118 || !loc || !(D.now.set > D.now.rise) || RP.motion.opening.running()) return; cancelAnimationFrame(back); on = { id: e.pointerId, x: e.clientX, y: e.clientY, moved: false, f: null }; });
    box.addEventListener('pointermove', (e) => {
      if (!on || e.pointerId !== on.id) return;
      if (!on.moved) { const dx = Math.abs(e.clientX - on.x), dy = Math.abs(e.clientY - on.y); if (dx < 7) return; if (dy > dx) { on = null; return; } on.moved = true; HM.held = true; D.el.classList.add('held'); try { box.setPointerCapture(e.pointerId); } catch (x) { /* the finger is gone */ } }
      go(share(e.clientX));
    });
    const end = () => {
      if (!on) return;
      const o = on; on = null;
      if (!o.moved) return;
      // back to now
      const a = o.f, b = Math.max(-0.03, Math.min(1.03, D.now.f)), t0 = performance.now(), T = RP.motion.calm() ? 1 : 850;
      const step = () => { const q = Math.min(1, (performance.now() - t0) / T), e = q * q * (3 - 2 * q); if (drawn !== D) return; if (q < 1) { paint(state(a + (b - a) * e), true); back = requestAnimationFrame(step); return; } HM.held = false; D.el.classList.remove('held'); if (heldBack) { heldBack = false; HM.draw(); return; } paint(D.now, false); };
      back = requestAnimationFrame(step);
    };
    box.addEventListener('pointerup', end); box.addEventListener('pointercancel', end);
  }
  /* the days with a greeting of their own have something on the roofs too */
  function deco(now, s) {
    const key = GR.special(now), D = drawn, k = D.W / RP.skyline.W;
    if (!key) return;
    const at = (x, y) => [x * k, SKY_H - y * k], roof = [[-37, 88, 53], [194, 316, 65], [390, 646, 85], [750, 858, 57], [946, 1000, 69]];
    let s0 = '';
    if (key === 'xmas') for (const [a, b, y] of roof) { const n = Math.max(3, Math.round(((b - a) * k) / 8)); for (let i = 0; i <= n; i++) { const p = at(a + ((b - a) * i) / n, y - 2 - (i % 2 ? 5 : 0)); s0 += '<circle class="lt' + (i % 3) + '" cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="1.3" fill="' + ['#FFD166', '#FF6B5E', '#7FE0A0'][i % 3] + '"/>'; } }
    if (key === 'xmas') { const p = at(423.5, 152); s0 += '<path fill="#FFD166" transform="translate(' + p[0].toFixed(1) + ' ' + p[1].toFixed(1) + ')" d="M0-6.5L1.6-1.9L6.3-1.9L2.5 1L3.9 5.6L0 2.8L-3.9 5.6L-2.5 1L-6.3-1.9L-1.6-1.9Z"/>'; }
    if (key === 'diwali') for (const [a, b, y] of roof) { const n = Math.max(2, Math.round(((b - a) * k) / 9)); for (let i = 0; i <= n; i++) { const p = at(a + ((b - a) * i) / n, y); s0 += '<g class="lt' + (i % 3) + '" transform="translate(' + p[0].toFixed(1) + ' ' + p[1].toFixed(1) + ')"><circle r="4" fill="#FFB93B" opacity=".25"/><path d="M0-4.200q2 2.300 0 4.200q-2-1.900 0-4.200z" fill="#FFD166"/></g>'; } }
    if (key === 'rd' || key === 'id') { const p = at(652, 85); s0 += '<g transform="translate(' + p[0].toFixed(1) + ' ' + p[1].toFixed(1) + ')"><path d="M0 2V-30" stroke="var(--near)" stroke-width="1.2"/><g class="flag"><rect x=".6" y="-30" width="18" height="4" fill="#FF9933"/><rect x=".6" y="-26" width="18" height="4" fill="#FFFFFF"/><rect x=".6" y="-22" width="18" height="4" fill="#138808"/><circle cx="9.6" cy="-24" r="1.5" fill="none" stroke="#1A2F80" stroke-width=".5"/></g></g>'; }
    if (key === 'id' || key === 'kites') for (const [x, y, c, d] of [[D.W - 66, 90, '#E5484D', 1], [D.W - 26, 122, '#F9B233', 0.8], [D.W - 112, 116, '#2E7D32', 0.7]]) s0 += '<g class="kite" transform="translate(' + x + ' ' + y + ') scale(' + d + ') rotate(-18)"><path d="M0-11L8 0L0 11L-8 0Z" fill="' + c + '"/><path d="M0-11V11M-8 0Q0-6 8 0" stroke="#FFFFFF" stroke-width=".8" fill="none" opacity=".8"/><path d="M0 11q-3 26-24 58" stroke="currentColor" stroke-width=".5" fill="none" opacity=".45"/></g>';
    if ((key === 'ny' || key === 'diwali') && s.el < -4) for (const [x, y, r, c, d] of [[D.W - 48, 94, 23, '#FFD166', 0], [D.W - 104, 114, 15, '#FF8E72', 0.5], [D.W - 22, 138, 13, '#8FD0FF', 1]]) { let q = ''; for (let i = 0; i < 12; i++) { const a = (i * Math.PI) / 6; q += 'M' + (Math.cos(a) * r * 0.35).toFixed(1) + ' ' + (Math.sin(a) * r * 0.35).toFixed(1) + 'L' + (Math.cos(a) * r).toFixed(1) + ' ' + (Math.sin(a) * r).toFixed(1); } s0 += '<g transform="translate(' + x + ' ' + y + ')"><path class="fw" style="animation-delay:' + d + 's" d="' + q + '" stroke="' + c + '" stroke-width="1.5" stroke-linecap="round" stroke-dasharray="3 4" fill="none"/></g>'; }
    if (s0) D.box.insertBefore(SPR(s0, D.W, SKY_H, 'hero-dc'), D.alt);
    D.el.dataset.day = key;
  }
  /* the card on the login screen: the same scene, the day, the greeting, and what to do here. No name yet, no path */
  HM.login = function (text) {
    const now = new Date(), s = HM.sunNow(), sky = GR.sky(s.el, s.pm), hello = GR.hello(now), W = Math.max(288, (document.documentElement.clientWidth || 360) - 32), k = W / RP.skyline.W, H = LGN_H, base = LGN_BASE;
    const date = h('div', { class: 'hero-d', text: dateLine(now) }), line = h('b', { text: hello }), h1 = h('h1', {}, h('span', {}, line)), day = h('p', { class: 'hero-l', text });
    const land = landEl(k, base), box = h('div', { class: 'hero-sky', style: Object.assign({ height: H + 'px', background: GR.css(sky) + ' 0 0/100% ' + base + 'px no-repeat ' + sky.low, color: sky.ink }) }, land, h('div', { class: 'hero-tx' }, date, h1, day));
    for (const [q, v] of Object.entries(GR.landVars(GR.land(s.el, s.pm)))) box.style.setProperty(q, v);
    const el = h('div', { class: 'hero lgn', data: { dark: sky.dark ? '1' : '0' } }, box);
    drawn = { el, box, date, lines: [line], h1, day, path: null, arm: null, sun: null, alt: null, land, times: [], sky, h: H, base, W };
    return el;
  };
  /* a long name, or a long greeting of a day, is set smaller, never cut */
  function fit() {
    if (!drawn || !drawn.h1.isConnected) return;
    let px = 33;
    while (px > 21 && drawn.lines.some((x) => x.scrollWidth > x.parentNode.clientWidth + 0.5)) { px -= 1; drawn.h1.style.fontSize = px + 'px'; }
  }
  /* the sky of the card on the screen, for the opening: its colours from the top to the horizon, the one it ends in, how
     high the horizon stands, the size of the roofs; in the dark, the dusk the morning goes through on its way there (via) */
  HM.sky = () => {
    const s = drawn.sky, v = s.dark ? GR.sky(-0.6, true) : null;
    return { css: GR.css(s), low: s.low, base: drawn.base || SKY_H, k: drawn.W / RP.skyline.W, via: v && GR.css(v), viaLow: v && v.low };
  };
  /* today's site visits: their times when Arka's list is drawn (app.js, drawVisits); undefined: Arka did not answer and
     nothing is kept */
  HM.visits = function (list) { visits = list; const el = $('homeDay'); if (el) dayDraw(el); if (drawn && drawn.path) marks(); };
  /* Arka cannot be asked now: with nothing kept of today, the line goes by the plans */
  HM.noVisits = function () { if (visits === null) HM.visits(undefined); };

  /* where the sun of the card stands on the screen, for the one that comes up from the login's button: { x, y, d (px
     across) }; by night the sun of the name in the head; null: neither */
  HM.sunAt = function () {
    const D = drawn;
    if (D && D.arm && !D.arm.hidden && D.up) { const r = D.sun.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, d: r.width }; }
    const img = $('homeLogo'), r = img && img.getBoundingClientRect();
    const N = RP.name;
    if (!r || !(r.height > 0) || !N) return null;
    // (the sun at the end of the X, by the numbers of the drawing: name.js)
    const k = r.height / N.box[3];
    return { x: r.left + (N.sun[0] - N.box[0]) * k, y: r.top + (N.sun[1] - N.box[1]) * k, d: 2 * N.sun[2] * k };
  };
  /* once, as the app opens on Home or on the login, or after a login (motion.js), on the scene that has just come to its
     place: the greeting comes up line by line, the times of the day on the ground, and the sun goes from sunrise to where
     it stands now. run(el, frames, ms, delay, easing): the opening's own. land: when the roofs of the card take over from
     the opening's, ms. o.landed: called when they have. After a login: o.from: where the login's card stood (this one
     grows out of it, its roofs with it), o.sun: when the sun that came from the button lands. Returns the animation that
     ends last */
  HM.play = function (run, d0, land, o) {
    const D = drawn;
    if (!D || !D.el.isConnected) return null;
    let last = null, end = 0;
    const go = (el, frames, ms, delay, easing) => { const x = run(el, frames, ms, delay, easing); if (x && delay + ms > end) { end = delay + ms; last = x; } return x; };
    const up = (to) => [{ opacity: 0, transform: 'translate3d(0,14px,0)' }, { opacity: to || 1, transform: 'none' }], rise = [{ transform: 'translate3d(0,104%,0)' }, { transform: 'none' }], out = 'cubic-bezier(.16,1,.3,1)', dim = (to) => [{ opacity: 0 }, { opacity: to == null ? 1 : to }];
    D.lines.forEach((x, i) => go(x, rise, 900, d0 + 170 + i * 95, out));
    go(D.date, up(0.92), 620, d0 + 270, out);
    go(D.day, up(), 700, d0 + 430, out);
    const grow = !!(o && o.from);
    if (grow) {
      const r = D.el.getBoundingClientRect(), less = Math.max(0, r.height - o.from.height);
      go(D.el, [{ transform: 'translate3d(0,' + (o.from.top - r.top).toFixed(1) + 'px,0)', clipPath: 'inset(0px 0px ' + less.toFixed(1) + 'px 0px round 24px)' }, { transform: 'none', clipPath: 'inset(0px 0px 0px 0px round 24px)' }], 860, 0);
      go(D.land, [{ transform: 'translate3d(0,' + (LGN_BASE - SKY_H) + 'px,0)' }, { transform: 'none' }], 860, 0);
    } else {
      // its own roofs over those of the opening, which have landed there; from then on the sun stands behind them
      const x = go(D.land, dim(), 300, land, 'ease-in-out');
      if (x && o && o.landed) x.onfinish = o.landed;
    }
    D.times.forEach((x, i) => go(x, up(), 620, (grow ? 420 : land + 40) + i * 70, out));
    for (const x of D.box.querySelectorAll('.hero-st,.hero-cl,.hero-bd,.hero-moon,.hero-dc')) go(x, dim(Number(x.getAttribute('opacity')) || 1), 700, d0 + 420, 'ease-out');
    if (!D.path) return last;
    go(D.path, dim(), 600, d0 + 160, 'ease-out');
    const day = 'cubic-bezier(.3,.12,.14,1)', T = 1150, at = land + 90, past = D.path.querySelector('.hero-past');
    if (grow) {
      // the sun is on its way from the button: the day behind it is drawn meanwhile; its own is there when it lands
      if (!D.arm.hidden) go(D.arm, [{ opacity: 0 }, { opacity: 0, offset: 0.98 }, { opacity: 1 }], o.sun, 0, 'linear');
      if (D.up) { go(past, [{ strokeDashoffset: 1.002 }, { strokeDashoffset: 1 - (D.turn - D.zero) / D.span }], o.sun - 200, 200, day); go(D.alt, dim(0.86), 280, o.sun, 'ease-out'); }
      return last;
    }
    if (!D.arm.hidden) {
      // from under the horizon, its glow with it; in the evening, when it has just set, a short way down to where it is
      const a = D.up || D.turn < 0 ? D.from : D.turn - 7;
      go(D.arm, [{ transform: 'rotate(' + a + 'deg)' }, { transform: 'rotate(' + D.turn + 'deg)' }], T, at, day);
      // (not seen before the card's own roofs stand in front of it)
      run(D.arm, [{ opacity: 0 }, { opacity: 0, offset: 0.98 }, { opacity: 1 }], 300, land, 'linear');
      go(D.sun, [{ transform: 'rotate(' + -a + 'deg)' }, { transform: 'rotate(' + -D.turn + 'deg)' }], T, at, day);
      // the path behind it, in step with it: nothing of it before the sun has crossed the horizon
      if (D.up) go(past, [{ strokeDashoffset: 1 + (D.zero - a) / D.span }, { strokeDashoffset: 1 - (D.turn - D.zero) / D.span }], T, at, day);
    }
    if (D.up) go(D.alt, dim(0.86), 280, at + T - 220, 'ease-out');
    return last;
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
  function picFill(el, url) { const img = document.createElement('img'); img.alt = ''; img.src = url; el.textContent = ''; el.appendChild(img); el.classList.remove('wait', 'sk'); el.classList.add('pic'); }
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
    if (el && now && now[1]) picFill(el, now[1]); else if (el) el.classList.remove('wait', 'sk');
    setTimeout(picStep, 160);
  }
  function pic(r, small) {
    picsLoad();
    const el = h('span', { class: 'th', data: { pic: r.id } }), had = pics.get(r.id);
    if (had && had[1]) picFill(el, had[1]);
    // 6.19.1: on its way: the light passes over its place
    else if (RP.scene && RP.scene.lost !== true) { el.classList.add('wait', 'sk'); el.innerHTML = icon('house', small ? 18 : 22); }
    else el.innerHTML = icon('house', small ? 18 : 22);
    if ((!had || had[0] !== r.updated) && RP.scene && !picQ.some((x) => x.id === r.id)) { picQ.push(r); if (!picRun) { picRun = true; setTimeout(picStep, 600); } }
    return el;
  }
  HM.picsPending = () => picQ.length + (picRun ? 1 : 0);
  HM.picsReset = () => { picsLoad(); pics.clear(); picQ = []; try { root.localStorage.removeItem(PICS); } catch (e) { /* nothing kept */ } };

  /* ---------- Plans: a search, filters with counts, one list ---------- */
  const keyOf = (r) => { const s = A.planStatus(r); return s ? s.key : ''; };
  const FILTERS = [['all', 'All', () => true], ['draft', 'Draft', (r) => keyOf(r) === 'draft'], ['ready', 'Ready', (r) => keyOf(r) === 'ready'], ['shared', 'Shared', (r) => ['shared', 'opened', 'asked', 'approved', 'changed'].includes(keyOf(r))], ['approved', 'Approved', (r) => keyOf(r) === 'approved'], ['loose', 'Not linked', (r) => !r.lead]];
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
    // (Approved is a filter once a plan is)
    const filters = FILTERS.filter((f) => (f[0] !== 'loose' || linked) && (f[0] !== 'approved' || list.some(f[2])));
    if (!filters.some((f) => f[0] === filter)) filter = 'all';
    const count = h('span', { class: 'hv-d', data: { count: list.length } });
    body.appendChild(h('div', { class: 'lbl hv-h', data: { home: 'plans' } }, h('span', { text: 'Plans' }), count));
    const listEl = h('div', { class: 'hm-list', data: { home: 'list' } });
    const clear = h('button', { class: 'hm-x', 'aria-label': 'Clear the search', html: icon('x', 18), hidden: !query });
    const inp = h('input', { id: 'homeSearch', type: 'search', placeholder: 'Search plans', value: query, autocomplete: 'off', enterkeyhint: 'search', 'aria-label': 'Search plans' });
    const chips = h('div', { class: 'chips hm-f', data: { home: 'filters' } });
    const stateTag = (r) => { const s0 = A.planStatus(r); return s0 ? h('span', { class: 'tg ' + s0.cls, data: { state: (r.summary || {}).state || '', status: s0.key }, text: s0.text }) : null; };
    const under = (r) => { const s0 = A.planStatus(r); return s0 && s0.sub ? s0.sub : dayOf(r.updated); };
    // one plan. inGroup: under its lead's row, by its own name; flat: every plan a row of its own (a search, a filter)
    const row = (r, inGroup, k) => {
      // the customer's name is never cut short by the plan's own name: that stands first in the line under it
      const t = inGroup ? r.title || 'Plan ' + k : r.customer || 'Unnamed';
      const sub = (inGroup ? [sizeOf(r)] : [r.title, r.lead, r.address || r.city, sizeOf(r)]).filter(Boolean).join(' · ');
      // 6.19.1: the name has the whole line; its status, the day and where it stands with Arka are a line of their own
      // (at the right they cut the name short on a narrow phone)
      const tag = (filter === 'loose' && !r.lead ? null : RP.arka.rowTag(r)) || (r.verified ? h('span', { class: 'tg ok', text: 'Verified' }) : null);
      return h('div', { class: 'c plan' + (inGroup ? ' in' : ''), data: { plan: r.id }, onclick: () => A.openPlan(r.id) },
        pic(r, inGroup),
        h('div', { class: 'm' }, h('div', { class: 't', text: t }), h('div', { class: 's', text: sub || 'No panels' }),
          h('div', { class: 'tl' }, stateTag(r), h('span', { class: 'small', data: { under: 1 }, text: under(r) }), tag)),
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
            // oldest first by the day it was made, so Plan 1 is the first plan of the lead and stays that
            const made = rs.slice().sort((a, b) => (a.no && b.no && a.no !== b.no ? a.no - b.no : a.created < b.created ? -1 : a.created > b.created ? 1 : a.updated < b.updated ? -1 : 1));
            made.forEach((r, i) => g.appendChild(row(r, true, r.no || i + 1)));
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
  /* the greeting, the sky, the sun and the next site visit follow the clock while Home stands: drawn anew every four
     minutes, and when the app comes back to the front after a minute or more */
  let drawnAt = 0, heldBack = false;
  const stale = (ms) => { if (A.state.screen === 'home' && !document.hidden && !RP.ui.sheetOpen() && Date.now() - drawnAt > ms) HM.draw(); };
  setInterval(() => stale(230000), 60000);
  document.addEventListener('visibilitychange', () => stale(60000));

  HM.draw = async function () {
    // 6.19.1: while the parts of Home are on their way in, it is not drawn anew under them: once they have landed
    if (RP.motion.opening.moving()) { RP.motion.opening.later(); return; }
    // nor under a finger that holds the sun: once it has let go
    if (HM.held) { heldBack = true; return; }
    const list = await RP.store.listPlans();
    if (A.state.screen !== 'home') return;
    if (RP.motion.opening.moving()) { RP.motion.opening.later(); return; }
    if (HM.held) { heldBack = true; return; }
    rows = list;
    drawnAt = Date.now();
    const body = $('homeBody'), on = RP.arka.on();
    // Home is drawn again with every sync: the search field keeps its focus and its caret, the list its place
    const ae = document.activeElement, focus = ae && ae.id === 'homeSearch' ? [ae.selectionStart, ae.selectionEnd] : null, top = body.scrollTop;
    // the greeting's card and today's site visits stay where they are, so nothing in them begins anew
    const who = on && RP.arka.me() ? RP.arka.me().staff_id : '', kept = body.querySelector('.hv'), vis = kept && kept.dataset.by === who ? kept : h('div', { class: 'hv', data: { home: 'visits', by: who }, hidden: true }), card = hero();
    for (const x of [...body.children]) if (x !== vis && x !== card) x.remove();
    head();
    if (card.parentNode !== body) body.prepend(card);
    fit();
    if (document.fonts && document.fonts.load && !document.fonts.check('33px Marcellus')) document.fonts.load('33px Marcellus').then(fit, () => {});
    const note = RP.arka.homeNote();
    if (note) card.after(note);
    // 6.17.5 (the eighth paper, 5 E; board 7): today's site visits, from Arka
    if (vis.parentNode !== body) body.appendChild(vis);
    if (on) A.drawVisits(vis, list);
    else { vis.hidden = true; vis.innerHTML = ''; HM.visits(undefined); }
    // 6.20.0: what customers answered on their design links
    const news = RP.linkui.home();
    if (news) body.appendChild(news);
    picsLoad();
    for (const k of [...pics.keys()]) if (!list.some((r) => r.id === k)) { pics.delete(k); picsSave(); }
    if (!list.length) {
      body.appendChild(h('div', { class: 'empty' }, h('b', { text: 'No plans on this phone' }), on ? 'Select a lead to start one. Plans are saved on this phone and synced with Arka automatically.' : 'Build the house, its surroundings and the panels on site. Plans are saved on this phone.'));
      if (on) body.appendChild(h('div', { class: 'pad', style: { marginTop: '18px' } }, h('button', { class: 'bt tn bl', onclick: () => RP.arka.plansSheet() }, ic('clouddown', 20), 'Restore plans from Arka')));
      return;
    }
    plans(body, list, focus);
    body.scrollTop = top;
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);

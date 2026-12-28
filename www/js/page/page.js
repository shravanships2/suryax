/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved.
   Developed by Shravan Chaudhary for ST Green Energy, Agra. Proprietary software:
   not for copying or redistribution without his written permission. */
/* 6.20.0, the customer's design page: from its address to the page on the screen, the scroll that leads the camera, the
   full view, the tour, and the word to Arka of what is on the screen.

   Where the design comes from:
     /d/<code>              the customer's link (on the web; design.html?c=<code> on a computer): Arka, by the code
     /d/sample              the sample design that is part of the page
     design.html?app=1      in the app (Design link, Preview): the plan on the phone, with no network
   ?staff=1 once on a browser: this browser's openings are never counted as the customer's. */
(function (root) {
  const RP = root.RP, SY = RP.story, ST = RP.stage, AN = RP.answer, LK = RP.link, SC = RP.scene;
  const { h, icon } = SY, $ = (id) => document.getElementById(id);
  const PG = (RP.page = {});
  const Q = new URLSearchParams(root.location.search), WEB = root.SURYAX_PAGE || {};
  const inApp = Q.get('app') === '1', APP = () => (root.parent && root.parent !== root && root.parent.RP && root.parent.RP.linkui) || null;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const still = () => root.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const wide = () => root.matchMedia('(min-width: 900px) and (min-height: 520px)').matches;
  // a phone on its side: the view at the left, the page at the right, as on a computer; so is the full view's bar
  const lying = () => root.matchMedia('(max-height: 519px) and (orientation: landscape)').matches;
  const beside = () => wide() || lying();
  const local = { get: (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* not kept */ } } };
  if (Q.get('staff') === '1') local.set('stg.staff', '1');
  if (Q.get('staff') === '0') local.set('stg.staff', '0');

  const codeHere = () => { const m = /\/d\/([A-Za-z0-9-]+)\/?$/.exec(root.location.pathname); return (m ? m[1] : Q.get('c') || WEB.code || '').trim(); };   // (WEB.code: a preview that is one page, tools/web-preview.mjs)
  SY.hrefOf = (c) => (WEB.path ? WEB.path + c : 'design.html?c=' + c);
  SY.linkOf = (c) => new URL(SY.hrefOf(c), root.location.href).href;
  if (WEB.logo) SY.logoFile = WEB.logo;

  /* ---------- the design ---------- */
  let visit = null, code = '', sat = 0;
  /* a sitting: the same for half an hour after the page was last on the screen */
  function visitOf(c) {
    if (inApp || local.get('stg.staff') === '1') return null;
    const k = 'stg.visit.' + c, now = Date.now();
    let v = null;
    try { v = JSON.parse(local.get(k) || 'null'); } catch (e) { v = null; }
    if (!v || !v.id || now - v.at > 1800000) v = { id: uuid(), at: now };
    v.at = now; local.set(k, JSON.stringify(v));
    return v.id;
  }
  function uuid() {
    if (root.crypto && crypto.randomUUID) return crypto.randomUUID();
    const b = new Uint8Array(16); crypto.getRandomValues(b); b[6] = (b[6] & 15) | 64; b[8] = (b[8] & 63) | 128;
    const x = Array.from(b, (v) => v.toString(16).padStart(2, '0')).join('');
    return x.slice(0, 8) + '-' + x.slice(8, 12) + '-' + x.slice(12, 16) + '-' + x.slice(16, 20) + '-' + x.slice(20);
  }
  async function getDesign() {
    if (inApp) {
      const app = APP(), g = app ? await app.give() : null;
      if (!g) return { gone: 'none' };
      code = (g.state && g.state.code) || '';
      // the family answers on this phone: the app takes it, with the login of the team (linkui.js, answers)
      SY.app = true; SY.answers = g.answers ? app.answers : null; SY.record = app.record; SY.to = g.to || '';
      const [top, foot] = app.insets ? app.insets() : [0, 0];
      sat = top;
      document.documentElement.style.setProperty('--sat', top + 'px'); document.documentElement.style.setProperty('--sab', foot + 'px');
      document.body.classList.add('app');
      return { design: g.design, state: g.state || {}, live: false };
    }
    const c = codeHere();
    if (c.toLowerCase() === 'sample') { SY.sample = true; const r = await fetch(WEB.sample || 'sample.json'); return r.ok ? { design: await r.json(), state: { rev: 1 } } : { gone: 'server' }; }
    code = LK.codeOf(c);
    if (!code) return { gone: c ? 'unknown' : 'none' };
    if (!AN.ready()) return { gone: 'setup' };
    visit = visitOf(code);
    // the web page asks while its scripts load (its head): that answer is taken when it is there
    const early = root.SURYAX_EARLY && root.SURYAX_EARLY.code === code ? root.SURYAX_EARLY.answer : null;
    let r = early ? await early.catch(() => null) : null;
    // (it says "none" of a code nobody has: not asked twice)
    if (!r) r = await AN.call('design_page', { p_code: code, p_visit: visit }, { wait: 30000 });
    if (!r || !r.design) return { gone: 'unknown' };
    const s = Object.assign({}, r); delete s.design;
    return { design: r.design, state: s, live: true };
  }

  /* ---------- the page without a design ---------- */
  const GONE = {
    none: ['Rooftop solar designs', 'This page shows the solar design of a roof in 3D. Open it from the link in the message you received.'],
    unknown: ['This link is not active', 'The design may have been replaced by a newer one. Ask us for the current link.'],
    network: ['No connection', 'The design could not be loaded. Check the network and try again.'],
    server: ['The design could not be loaded', 'The server did not answer. Try again in a minute.'],
    newer: ['This page needs to be loaded again', 'This design requires the current version of the page.'],
    setup: ['This page is being set up', 'The design service is not connected.'],
  };
  function gone(why) {
    const [t, s] = GONE[why] || GONE.server, again = why === 'network' || why === 'server' || why === 'newer';
    document.body.className = 'gone';
    $('gone').replaceChildren(...[h('img', { src: SY.logo(), alt: 'ST Green Energy', class: 'glogo' }), h('h1', { text: t }), h('p', { text: s }),
      again ? h('button', { class: 'bt', text: 'Try again', onclick: () => root.location.reload() }) : why === 'none' && WEB.sample ? h('a', { class: 'bt line', href: SY.hrefOf('sample'), text: 'Open a sample design' }) : null].filter(Boolean));
    $('gone').hidden = false;
  }

  /* ---------- the scroll and the camera ---------- */
  let anchors = [], sections = [];
  const tall = () => root.innerHeight;
  function measure() {
    sections = [...$('parts').children];
    const y = root.scrollY, line = beside() ? tall() * (wide() ? 0.24 : 0.12) : $('stage').offsetHeight;
    anchors = sections.map((s) => Math.max(0, s.getBoundingClientRect().top + y - line));
    if (anchors.length) anchors[0] = 0;
  }
  /* the place in the story for a place of the scroll: a part holds for the first quarter of its way, so its picture
     stands while its words are read. 7.0.0: a part whose words stay longer (story.js, HOLD) holds the picture as long */
  function placeOf(y) {
    let i = 0;
    while (i + 1 < anchors.length && y >= anchors[i + 1]) i++;
    if (i + 1 >= anchors.length) return i;
    const way = Math.max(1, anchors[i + 1] - anchors[i]), stay = Math.min(way * 0.7, (SY.HOLD[sections[i].dataset.part] || 0) * tall()), f = (y - anchors[i] - stay) / (way - stay);
    return i + clamp((f - 0.24) / 0.66, 0, 1);
  }
  // the steps after the story: their line follows a height a little under the middle of the screen
  const steps = () => SY.stepsTo(tall() * 0.62);
  function scrolled() {
    if (free) return;
    ST.to(placeOf(root.scrollY));
    steps();
  }
  /* the page scrolled to a height in ms, softly at both ends */
  let glide = null;
  function glideTo(y, ms, done) {
    if (glide) cancelAnimationFrame(glide.raf);
    const from = root.scrollY, t0 = performance.now(), to = clamp(y, 0, document.documentElement.scrollHeight - tall());
    if (still() || !ms) { root.scrollTo(0, to); glide = null; if (done) done(); return; }
    glide = {};
    const run = (t) => { const k = clamp((t - t0) / ms, 0, 1), e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; root.scrollTo(0, from + (to - from) * e); if (k < 1) glide.raf = requestAnimationFrame(run); else { glide = null; if (done) done(); } };
    glide.raf = requestAnimationFrame(run);
  }
  SY.goTo = function (key) {
    const s = document.querySelector('[data-part="' + key + '"]');
    if (!s) return;
    const i = sections.indexOf(s);
    glideTo(i >= 0 ? anchors[i] : s.getBoundingClientRect().top + root.scrollY - (wide() ? 40 : 22), 900);
  };

  /* ---------- the tour ---------- */
  /* the page read by itself: from part to part, the day played in Sun and shade; a touch ends it */
  let tour = null;
  const HOLD = { cover: 800, position: 5200, structure: 5600, sun: 8200, access: 5200, generation: 5200, equipment: 5200 };
  function playTour() {
    if (tour) return stopTour();
    if (free) leaveFree();
    // (7.0.0: a touch, the wheel or a key stops it, below; not a scroll: the browser sends one of its own when a picture above comes late, and the tour ended at its first stop)
    tour = { i: 0 };
    document.body.classList.add('touring');
    drawTour();
    go(root.scrollY > anchors[1] * 0.6 ? 0 : 1);
    function go(i) {
      if (!tour) return;
      if (i >= sections.length) { tour.i = i; drawTour(); const t = tour; glideTo($('approval').getBoundingClientRect().top + root.scrollY - (wide() ? 40 : 22), 1300, () => { if (tour === t) stopTour(); }); return; }
      tour.i = i; drawTour();
      glideTo(anchors[i], i ? 1500 : 700, () => {
        if (!tour) return;
        const key = sections[i].dataset.part;
        if (key === 'sun') ST.play(7);
        tour.timer = setTimeout(() => go(i + 1), HOLD[key] || 5000);
      });
    }
  }
  function stopTour() {
    if (!tour) return;
    clearTimeout(tour.timer);
    if (glide) { cancelAnimationFrame(glide.raf); glide = null; }
    tour = null;
    document.body.classList.remove('touring');
    ST.play(0);
    drawTour();
  }
  function drawTour() {
    const el = $('tourbar');
    el.hidden = !tour;
    if (!tour) { el.replaceChildren(); return; }
    el.replaceChildren(h('div', { class: 'segs' }, sections.map((s, i) => h('i', { class: i < tour.i ? 'done' : i === tour.i ? 'now' : '' }))), h('button', { class: 'gl', 'aria-label': 'Stop the tour', onclick: stopTour }, icon('pause', 22)));
  }
  SY.holdSun = () => { if (tour) stopTour(); };

  /* ---------- the full view ---------- */
  let free = null, keyed = false, off = false;   // off: the view is scrolled off the screen (the full view draws all the same)
  root.addEventListener('keydown', (e) => { if (e.key === 'Tab') keyed = true; }, true);
  root.addEventListener('pointerdown', () => { keyed = false; }, true);
  const LIP = 22;
  const head = () => 58 + sat;
  const side = () => (beside() ? $('col').offsetWidth : 0);
  // what the controls of the full view cover at its foot (on a computer they float over it)
  const covered = () => (lying() ? { l: 0, r: $('freebar').offsetWidth, t: head(), b: 0 } : { l: 0, r: 0, t: head(), b: $('freebar').offsetHeight + (wide() ? 14 : 0) });
  function freeUi(o) {
    const el = $('freebar');
    if (o.pin) {
      el.replaceChildren(h('div', { class: 'pinrow' }, h('p', { text: 'Tap the spot on the roof.' }), h('div', { class: 'acts' }, h('button', { class: 'bt line', onclick: AN.spotNone }, 'Without a spot'), h('button', { class: 'bt', disabled: true, data: { act: 'spotdone' }, onclick: AN.spotDone }, 'Use this spot'))));
      return;
    }
    const names = { overview: 'Overview', above: 'From above', front: 'From the front', under: 'Under the panels' };
    const views = ST.VIEWS.map((v) => h('button', { class: 'chip', data: { view: v }, onclick: () => { ST.view(v); views.forEach((b) => b.classList.toggle('on', b.dataset.view === v)); } }, names[v]));
    const c = SY.sunControl({ compact: true });
    const layer = h('button', { class: 'chip lay', 'aria-pressed': 'false', data: { act: 'map' }, onclick: () => { ST.free.map = !ST.free.map; layer.classList.toggle('on', ST.free.map); layer.setAttribute('aria-pressed', ST.free.map ? 'true' : 'false'); ST.go(); } }, 'Sunlight on the roof');
    const arc = h('button', { class: 'chip lay', 'aria-pressed': 'false', data: { act: 'path' }, onclick: () => { ST.free.path = !ST.free.path; arc.classList.toggle('on', ST.free.path); arc.setAttribute('aria-pressed', ST.free.path ? 'true' : 'false'); ST.go(); } }, 'Sun path');
    c.el.querySelector('.chips').append(h('i', { class: 'gap' }), ST.parts.includes('access') ? layer : '', arc);
    el.replaceChildren(h('div', { class: 'chips' }, views), c.el);
    c.draw();
  }
  function enterFree(o) {
    o = o || {};
    if (free || !ST.ok) return;
    stopTour();
    ST.away(false);
    const v = $('v'), hs = $('stage').offsetHeight, w = beside(), sd = side();
    free = { y: root.scrollY, pin: !!o.pin };
    document.documentElement.classList.add('locked');
    freeUi(o);
    $('freebar').hidden = false;
    document.body.classList.add('free');
    v.classList.add('full');
    const H = v.offsetHeight;
    ST.resized(w ? { r: sd, b: 0, t: head() } : { b: H - hs + LIP, t: head() });
    ST.setFree(true);
    const cov = $('cover0');
    if (!w) { cov.style.top = hs - LIP + 'px'; cov.hidden = false; cov.classList.remove('gone'); void cov.offsetHeight; cov.classList.add('gone'); }
    ST.cover(covered(), 520);
    // a spot is shown on the roof from above; else the whole house
    setTimeout(() => { if (free && !ST.touching()) ST.view(free.pin ? 'above' : 'overview'); const b = $('freebar').querySelector('[data-view="overview"]'); if (b) b.classList.add('on'); }, 60);
    push(() => leaveFree(true));
    if (keyed) $('fclose').focus({ preventScroll: true });
  }
  function leaveFree(back) {
    if (!free) return;
    const f = free, w = beside(), v = $('v'), hs = $('stage').offsetHeight, sd = side();
    free = null;
    ST.on.pick = null; ST.nobody(false);
    if (!back) popped();
    ST.setFree(false);
    document.body.classList.remove('free');
    const cov = $('cover0');
    if (!w) cov.classList.remove('gone');
    const end = () => {
      if (free) return;
      v.classList.remove('full'); cov.hidden = true; $('freebar').hidden = true;
      ST.resized(w ? { l: 0, r: 0, t: head(), b: 0 } : { l: 0, r: 0, t: head(), b: LIP });
      document.documentElement.classList.remove('locked');
      root.scrollTo(0, f.y);
      ST.setDay('12-21'); SY.sunDraw();
      ST.away(off);
    };
    ST.cover(w ? { r: sd, b: 0 } : { b: v.offsetHeight - hs + LIP }, 480, end);
  }
  SY.enterFree = enterFree;
  SY.leaveFree = () => leaveFree();
  SY.pinned = (on) => { const b = $('freebar').querySelector('[data-act="spotdone"]'); if (b) b.disabled = !on; };

  /* the phone's Back closes what is open over the page, not the page */
  const layersOpen = [];
  let skip = 0;
  function push(close) { layersOpen.push(close); if (!inApp) try { history.pushState({ over: layersOpen.length }, ''); } catch (e) { /* no history here */ } }
  function popped() { if (!layersOpen.length) return; layersOpen.pop(); if (!inApp) { skip++; try { history.back(); } catch (e) { skip--; } } }
  root.addEventListener('popstate', () => { if (skip) { skip--; return; } const c = layersOpen.pop(); if (c) c(); else AN.closeSheet(); });
  /* in the app the phone's Back comes through the app: true when something was closed */
  PG.back = () => { if (AN.closeSheet()) return true; if (free) { leaveFree(); return true; } if (tour) { stopTour(); return true; } return false; };

  /* ---------- the head over the view ---------- */
  function clock(hh, key) {
    const el = $('clock'), t = RP.report.hourText(Math.round(hh * 12) / 12), D = RP.shade.dayOf(key), d = key === 'today' ? 'today' : D.d + ' ' + RP.report.MONTHS[D.m - 1];
    if (el.dataset.t !== t + d) { el.dataset.t = t + d; el.replaceChildren(h('b', { text: t }), ' ' + d); }
    SY.sunMoved(hh, key);
  }
  function compass() {
    const n = $('north');
    if (!n || !PG.u) return;
    const a = Math.round(RP.cam.northAngle(PG.u.res.W.faces));
    if (n.dataset.a !== String(a)) { n.dataset.a = a; n.firstElementChild.style.transform = 'rotate(' + a + 'deg)'; }
  }

  /* ---------- the word to Arka ---------- */
  let spent = {}, spentAt = 0, beat = 0;
  const partNow = () => { if (free) return 'model'; if (!beside() && $('stage').getBoundingClientRect().bottom < 60 || (beside() && root.scrollY > (anchors[anchors.length - 1] || 0) + 200)) { const r = $('approval') && $('approval').getBoundingClientRect(); return r && r.top < tall() * 0.6 ? 'approval' : 'next'; } return ST.part() || 'cover'; };
  function count() { const now = performance.now(); if (spentAt && !document.hidden) { const k = partNow(); spent[k] = (spent[k] || 0) + (now - spentAt) / 1000; } spentAt = document.hidden ? 0 : now; }
  async function tell(lastWord) {
    count();
    if (!SY.live || !visit) { spent = {}; return; }
    const all = Object.entries(spent).filter((x) => x[1] >= 1).sort((a, b) => b[1] - a[1]);
    spent = {};
    let s = null;
    for (const [k, v] of all.length ? all.slice(0, 3) : [['', 0]]) { try { s = await AN.call('design_page_seen', { p_code: code, p_visit: visit, p_part: k || null, p_seconds: Math.round(v) }, { last: lastWord, wait: 12000 }); } catch (e) { return; } }
    // nothing said: the team switched the link off while the page was open
    if (!lastWord) AN.state(s ? Object.assign({ off: false }, s) : { off: true });
  }
  SY.refresh = async () => { try { const s = await AN.call('design_page_seen', { p_code: code, p_visit: visit || uuid(), p_part: null, p_seconds: 0 }); if (s) AN.state(Object.assign({}, s, { force: true })); } catch (e) { /* the next word */ } };
  function keepTelling() {
    if (!SY.live) return;
    beat = setInterval(() => { count(); if (!document.hidden) tell(false); }, 25000);
    document.addEventListener('visibilitychange', () => { if (document.hidden) tell(true); else { spentAt = performance.now(); visit = visitOf(code); } });
    root.addEventListener('pagehide', () => tell(true));
  }

  /* approved: the day passes once over the roof */
  SY.celebrate = () => { if (!still() && ST.ok && !free) ST.play(5); };

  /* ---------- the start ---------- */
  const frame = () => new Promise((ok) => requestAnimationFrame(() => setTimeout(ok, 0)));
  async function start() {
    let g;
    try { g = await getDesign(); } catch (e) { return gone(e && e.code === 'network' ? 'network' : 'server'); }
    if (g.gone) return gone(g.gone);
    const u = LK.unpack(g.design);
    if (!u) return gone('newer');
    PG.u = u; SY.live = !!g.live; SY.state = g.state || {};
    document.title = 'Rooftop solar design' + (u.plan.site.customer ? ', ' + u.plan.site.customer : '');
    $('logo').src = (u.d.company && u.d.company.logo) || SY.logo();
    const ps = $('poster');
    if (u.d.poster) { ps.src = u.d.poster; ps.hidden = false; }
    document.body.classList.add('known');
    await frame();
    const ok = ST.init($('view'), $('over'));
    ST.cover({ t: head(), b: beside() ? 0 : LIP });
    if (!ST.load(u, 0)) return gone('server');
    if (!ok) document.body.classList.add('flat');
    SY.build(u, $('parts'), $('rest'), { tour: playTour, free: () => enterFree() });
    AN.news(); AN.bar();
    // the bar at the foot goes while the approval's own buttons are on the screen
    if (root.IntersectionObserver) {
      let eye = null;
      AN.onDraw = (el) => { if (eye) eye.disconnect(); document.body.classList.remove('asking'); if (!el) return; eye = new IntersectionObserver((e) => { document.body.classList.toggle('asking', e[e.length - 1].isIntersecting); }, { threshold: 0.5, rootMargin: '0px 0px -40px 0px' }); eye.observe(el); };
      AN.onDraw(document.querySelector('#approval .acts .bt'));
    }
    ST.on.sun = clock;
    ST.on.touch = () => { if (tour) stopTour(); };
    SC.onDraw && SC.onDraw(compass);
    measure(); steps();
    clock(ST.hour(), ST.day());
    root.addEventListener('scroll', scrolled, { passive: true });
    let sized = root.innerWidth;
    const resize = () => { const w = root.innerWidth; if (w === sized && !beside() && !free) { measure(); return; } sized = w; measure(); if (!free) ST.resized({ l: 0, r: 0, t: head(), b: beside() ? 0 : LIP }); else ST.resized(covered()); scrolled(); };
    root.addEventListener('resize', resize);
    if (root.ResizeObserver) new ResizeObserver(() => measure()).observe($('parts'));
    if (root.IntersectionObserver) new IntersectionObserver((e) => { off = !e[e.length - 1].isIntersecting; if (!free) ST.away(off); }, { threshold: 0.02 }).observe($('stage'));
    for (const n of ['touchstart', 'wheel', 'keydown']) root.addEventListener(n, () => { if (tour) stopTour(); }, { passive: true });
    await frame(); await frame();
    document.body.classList.add('ready');
    document.body.classList.remove('loading');
    spentAt = performance.now();
    keepTelling();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { ST.fonts(); measure(); });
    if (inApp) { APP().shown(root); if (SY.to) SY.goTo(SY.to); }
    console.log('ROOFAPP page ready ' + JSON.stringify({ parts: ST.parts.length, live: SY.live, three: ok }));
  }
  $('fopen').onclick = () => enterFree();
  $('fclose').onclick = () => (free && free.pin ? AN.spotNone() : leaveFree());
  PG.enterFree = enterFree; PG.leaveFree = leaveFree; PG.tour = playTour; PG.placeOf = placeOf; PG.anchors = () => anchors; PG.isFree = () => !!free; PG.tell = tell;
  PG.start = start;
  start();
})(typeof globalThis !== 'undefined' ? globalThis : this);

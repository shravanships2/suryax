/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved.
   Developed by Shravan Chaudhary for ST Green Energy, Agra. Proprietary software:
   not for copying or redistribution without his written permission. */
/* Motion. 6.18.1 (the eleventh paper, docs/home-structures-proposal.md, section 8; Bharat, 23 Dec 2026: "don't directly
   open the app like have something smooth animatino for opening or when loading when something is taking time"; "no ai
   slop animation"), made new in 6.19.1 (25 Dec 2026: "more work on the opening animation ... smooth buttery animation and
   all the loading screen should have loader matching the aesthetics of the app").
   The rules: only transform and opacity move, so the phone's graphics run it; one movement, a spring that starts from
   rest and comes to rest (SPRING); nothing loops unless work is running; a tap ends the opening; the phone's Remove
   animations switches all of it off.
   The opening, on a cold start only. js/open.js: the sun rises out of the word GREEN into its place in the logo, a morning
   sky comes up behind it. Here: when Home stands, that same sky draws together into the greeting's card and turns into
   the sky of the hour on its way, the logo goes to its place in the head, the rest of Home comes up behind; the greeting
   comes up on the sky line by line, and the sun goes from sunrise to where it stands now. When the app opens on another
   screen (the login, a plan left open) the sky gives way to it.
   Work in progress: no loader stands for all of it. Where there is room a scene of the miniature (mini.js; M.screen over a
   screen or in the place of a picture, M.during when something takes its time, M.work with the share done), before a line
   or in a button a small one of its kind (M.glyph, M.mark, M.btn); what is not there yet in the shape it will have
   (M.rows, M.cards, M.blank); the share done of a video as the sun's way over the day (M.day). */
(function (root) {
  const RP = root.RP;
  const M = (RP.motion = {});
  M.EASE = 'cubic-bezier(.22,.8,.18,1)';
  /* a critically damped spring: from rest, quick, and slowly to rest. As points of a straight-line easing; a WebView
     that does not know linear() takes the nearest curve */
  const spring = (t) => { const w = 9.2, x = t * w; return (1 - (1 + x) * Math.exp(-x)) / (1 - (1 + w) * Math.exp(-w)); };
  const SPRING = (() => {
    const pts = [];
    for (let i = 0; i <= 32; i++) pts.push(spring(i / 32).toFixed(4));
    try { if (root.CSS && root.CSS.supports('animation-timing-function', 'linear(0,1)')) return 'linear(' + pts.join(',') + ')'; } catch (e) { /* an old WebView */ }
    return 'cubic-bezier(.24,.62,.2,1)';
  })();
  M.SPRING = SPRING;
  const h = (...a) => RP.ui.h(...a);
  /* the phone's Reduce motion setting (Android: Remove animations) */
  M.calm = () => { try { return !!(root.SURYAX_CALM || (root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches)); } catch (e) { return false; } };

  /* ---------- the sun's path as drawn: an arc of a circle ---------- */
  /* from x0 to x1 (px), hz the height of the horizon, rise how high its top stands over it. { R, cx, cy, half (radians),
     at(f): the point a share f of the way, turn(f): the arm's angle there in degrees, d(f0, f1): the path as an SVG
     path. f under 0 or over 1: under the horizon */
  M.arc = function (x0, x1, hz, rise) {
    const a = (x1 - x0) / 2, R = (a * a + rise * rise) / (2 * rise), cx = (x0 + x1) / 2, cy = hz + R - rise, half = Math.asin(a / R);
    const at = (f) => { const t = (2 * f - 1) * half; return [cx + R * Math.sin(t), cy - R * Math.cos(t)]; };
    return { R, cx, cy, half, at, turn: (f) => ((2 * f - 1) * half * 180) / Math.PI, d: (f0, f1) => { const p = at(f0), q = at(f1); return 'M' + p[0].toFixed(2) + ' ' + p[1].toFixed(2) + 'A' + R.toFixed(2) + ' ' + R.toFixed(2) + ' 0 0 1 ' + q[0].toFixed(2) + ' ' + q[1].toFixed(2); } };
  };

  /* ---------- the opening ---------- */
  /* op: { el, done, moving, again, anims, timer, after, hide }. M.opening.start(o) once the settings are read (o.logo: the
     company's own logo, when it has one); M.opening.reveal() when the first screen stands. */
  let op = null, took = 0;
  const HOLD = 960, KEY = 'suryax.opening.logo';
  const bars = (top, foot, ms) => { try { const N = root.RoofNative; if (N && N.bars) N.bars(top, foot, ms); } catch (e) { /* the bars keep their colour */ } };
  function finish() {
    if (!op || op.done) return;
    op.done = true;
    if (!op.login) took = performance.now() - op.t0;
    clearTimeout(op.timer);
    root.removeEventListener('pointerdown', finish, true);
    if (op.back) op.back();
    for (const a of op.anims) { try { a.cancel(); } catch (e) { /* ended already */ } }
    for (const x of op.hide) x.style.visibility = '';
    op.el.remove();
    document.body.classList.remove('opening');
    bars('', '', 0);
    if (op.after) op.after();
    if (op.again && RP.home) RP.home.draw();
  }
  const run = (el, frames, ms, delay, easing) => { if (!el) return null; const a = el.animate(frames, { duration: ms, delay: delay || 0, easing: easing || SPRING, fill: 'both' }); op.anims.push(a); return a; };
  /* a part of the screen comes up into its place */
  const come = (el, delay, dy) => run(el, [{ opacity: 0, transform: 'translate3d(0,' + (dy == null ? 34 : dy) + 'px,0)' }, { opacity: 1, transform: 'none' }], 940, delay);
  M.opening = {
    running: () => !!(op && !op.done),
    /* the parts of Home are on their way: Home is not drawn again now, but once they have landed */
    moving: () => !!(op && !op.done && op.moving),
    later() { if (op) op.again = true; },
    /* another screen is asked for while it runs (a lead opened from Arka): it ends there */
    end: () => finish(),
    /* how long the last opening took, ms (a check reads it) */
    took: () => took,
    start(o) {
      o = o || {};
      // the company's own logo is kept for the first frame of the next start (open.js)
      try { const was = root.localStorage.getItem(KEY); if ((o.logo || null) !== was) { if (o.logo) root.localStorage.setItem(KEY, o.logo); else root.localStorage.removeItem(KEY); } } catch (e) { /* too large to keep, or closed: the words of ST Green */ }
      const el = document.getElementById('splash'), O = root.SURYAX_OPEN;
      if (!el || !O || O.skip) { if (el) el.remove(); return; }
      op = { el, t0: O.t0, done: false, moving: false, again: false, back: null, anims: [], hide: [], after: o.after, timer: setTimeout(finish, 9000) };
      document.body.classList.add('opening');
      // a tap ends it
      root.addEventListener('pointerdown', finish, true);
    },
    reveal() {
      if (!op || op.done) return;
      const wait = Math.max(0, HOLD - (performance.now() - root.SURYAX_OPEN.t0));
      setTimeout(() => { if (op && !op.done) reveal(); }, wait);
    },
  };
  const box = (el) => { const r = el.getBoundingClientRect(); return r.width > 3 && r.height > 3 ? r : null; };
  /* the card goes back to its place in Home: what moves in it by itself (clouds, stars) moves on from where it was. An
     element put to another place in the page has its CSS animations begun anew by the browser */
  function putBack(card, hold) {
    const was = card.getAnimations({ subtree: true }).filter((a) => a.animationName).map((a) => [a.effect.target, a.animationName, a.currentTime]);
    hold.replaceWith(card);
    if (was.length) for (const a of card.getAnimations({ subtree: true })) { const w = a.animationName && was.find((x) => x[0] === a.effect.target && x[1] === a.animationName); if (w) a.currentTime = w[2]; }
  }
  function reveal() {
    const el = op.el, sky = el.querySelector('.op-sky'), logo = el.querySelector('.op-logo'), S = RP.app.state.screen;
    const scr = document.getElementById(S === 'home' ? 'home' : S === 'login' ? 'login' : 'edit'), covered = !!(RP.ui.sheetOpen && RP.ui.sheetOpen());
    const head = scr && S !== 'edit' ? scr.querySelector('.home-top img') : null, hb = head && box(head), hero = scr && S !== 'edit' ? scr.querySelector('.hero') : null, cb = hero && box(hero);
    op.moving = true;
    el.classList.add('bare');
    // the phone's bars go along, once the first step of this is painted: the scene has left both edges in a quarter of a second
    requestAnimationFrame(() => requestAnimationFrame(() => { if (op && !op.done) bars('', '', 240); }));
    // the logo: from the middle of the screen onto the logo of the head
    if (hb && !covered) {
      const a = logo.getBoundingClientRect(), nat = head.naturalWidth && head.naturalHeight ? head.naturalWidth / head.naturalHeight : 334 / 196;
      // the head's picture stands at the left of its box; the opening's logo is drawn in a box of 334 by 196
      const wide = Math.min(hb.width, hb.height * nat), k = root.SURYAX_OPEN.own ? 0.3 : wide / a.width;
      head.style.visibility = 'hidden'; op.hide.push(head);
      logo.style.transformOrigin = '0 0';
      const fly = run(logo, [{ transform: 'none' }, { transform: 'translate3d(' + (hb.left - a.left) + 'px,' + (hb.top + (hb.height - a.height * k) / 2 - a.top) + 'px,0) scale(' + k + ')' }], 1000, 0);
      // landed: the logo of the head stands under it, and it clears from over that (the one that flew is a picture made
      // smaller, a hair less sharp)
      if (!root.SURYAX_OPEN.own) fly.onfinish = () => { if (op && !op.done) { head.style.visibility = ''; run(logo, [{ opacity: 1 }, { opacity: 0 }], 240, 0, 'linear'); } };
      if (root.SURYAX_OPEN.own) { run(logo, [{ opacity: 1 }, { opacity: 0 }], 260, 0, 'ease-out'); head.style.visibility = ''; run(head, [{ opacity: 0 }, { opacity: 1 }], 420, 160, 'ease-out'); }
    } else run(logo, [{ opacity: 1 }, { opacity: 0 }], 260, 0, 'ease-out');
    const wait = el.querySelector('.op-wait');
    if (wait) wait.style.display = 'none';
    if (cb && !covered) {
      // the view draws back: the scene that filled the screen becomes the greeting's card. The sky goes by one transform
      // and lands on the card's own place to the pixel (its corners are drawn stretched, so they are round when it
      // lands); the morning on it gives way to the sky of the hour. In it the roofs, which must not be stretched: their
      // layers, each from its own distance, are counted against the sky's own movement at every step, so what is seen is a
      // plain drawing back, the near house shrinking faster than the Taj behind it. The card stands on the scene from
      // now on (its own ground off), its own roofs take over when those of the opening have come to the same place,
      // and at the end it goes back to its place in Home, and nothing on the screen changes
      const r = sky.getBoundingClientRect(), now = RP.home.sky(), sx = cb.width / r.width, sy = cb.height / r.height, layer = (k) => sky.querySelector('.op-' + k), ground = layer('now'), via = layer('via');
      const hold = h('div', { style: { height: cb.height + 'px', margin: getComputedStyle(hero).margin } });
      const paint = (x, css, low) => { x.style.height = '100%'; x.style.background = css + ' 0 0/100% ' + ((now.base / cb.height) * 100).toFixed(4) + '% no-repeat ' + low; };
      paint(ground, now.css, now.low);
      hero.replaceWith(hold);
      hero.classList.add('fly');
      Object.assign(hero.style, { left: cb.left + 'px', top: cb.top + 'px', width: cb.width + 'px' });
      sky.after(hero);
      op.back = () => { hero.classList.remove('fly', 'own'); Object.assign(hero.style, { left: '', top: '', width: '' }); putBack(hero, hold); };
      sky.style.borderRadius = 24 / sx + 'px / ' + 24 / sy + 'px';
      sky.style.transformOrigin = '0 0';
      const T = 1000, N = 36, vw = document.documentElement.clientWidth, vh = root.innerHeight, steps = Array.from({ length: N + 1 }, (x, i) => spring(i / N)), px = (v) => v.toFixed(3) + 'px';
      const at = (p) => ({ x: (cb.left - r.left) * p, y: (cb.top - r.top) * p, w: 1 + (sx - 1) * p, h: 1 + (sy - 1) * p });
      run(sky, steps.map((p) => { const q = at(p); return { transform: 'translate3d(' + px(q.x) + ',' + px(q.y) + ',0) scale(' + q.w.toFixed(5) + ',' + q.h.toFixed(5) + ')' }; }), T, 0, 'linear');
      for (const L of root.SURYAX_OPEN.land || []) {
        const svg = sky.querySelector('.op-lay.' + L.key + ' svg');
        if (!svg) continue;
        run(svg, steps.map((p) => {
          const q = at(p), k = L.k * Math.pow(now.k / L.k, p), near = L.k === now.k ? 0 : (k - now.k) / (L.k - now.k);
          const fx = cb.left + L.at * now.k + (L.x * vw - cb.left - L.at * now.k) * near, fy = vh - L.up + (cb.top + now.base - vh + L.up) * p;
          return { transform: 'translate(' + px((fx - L.at * k - r.left - q.x) / q.w) + ',' + px((fy - RP.skyline.TOP * k - r.top - q.y) / q.h) + ') scale(' + (k / q.w).toFixed(5) + ',' + (k / q.h).toFixed(5) + ')' };
        }), T, 0, 'linear');
      }
      // by day straight into the sky of the hour; in the dark by way of dusk. The later sky comes in over the earlier one
      if (now.via) { paint(via, now.via, now.viaLow); run(via, [{ opacity: 0 }, { opacity: 1 }], 360, 130, 'ease-in-out'); }
      run(ground, [{ opacity: 0 }, { opacity: 1 }], now.via ? 520 : 420, now.via ? 330 : 190, 'ease-in-out');
      // the rest of the screen comes up behind it, one part after the other
      const rest = [...hold.parentNode.children].filter((x) => x !== hold && !x.hidden), top = [...scr.querySelectorAll('.home-top > *')].slice(1), foot = scr.querySelector('.home-foot');
      top.forEach((x, i) => come(x, 220 + i * 40, -14));
      rest.slice(0, 7).forEach((x, i) => come(x, 130 + i * 48));
      come(foot, 260, 60);
      // its own roofs have taken over: the card has its own sky again and the scene behind it goes, so what is seen from
      // here on is what stays
      const last = RP.home.play(run, 200, 640, { landed: () => { if (op && !op.done) { hero.classList.add('own'); sky.style.visibility = 'hidden'; } } });
      if (last) last.onfinish = finish; else setTimeout(finish, 1100);
      return;
    }
    // another screen (a plan left open): the sky gives way to it
    run(sky, [{ opacity: 1 }, { opacity: 0 }], 520, 0, 'ease-out').onfinish = finish;
  }
  /* ---------- logging in ----------
     The button draws together into a round one with the three drops in it, the words under it. Refused: it opens again
     (back). Let in (through): the round one turns into the sun; Home is drawn behind the login (show); the login's card
     grows into the greeting of Home, the same sky and the same roofs, and the sun goes up to its place on the path, or by
     night into the logo. b: the button; words; more: the line under it, whose place the words take meanwhile */
  M.logIn = function (b, words, more) {
    if (M.calm() || !b.animate) { const w = M.btn(b, words, 'net'); return { back: w.end, through: async (show) => { w.end(); await show(); } }; }
    const r = b.getBoundingClientRect(), side = Math.max(0, (r.width - r.height) / 2), wide = 'inset(0px 0px 0px 0px round ' + (parseFloat(getComputedStyle(b).borderTopLeftRadius) || 14) + 'px)', tight = 'inset(0px ' + side + 'px 0px ' + side + 'px round ' + r.height / 2 + 'px)';
    const label = h('span', { class: 'li-l' }, ...b.childNodes), drops = h('span', { class: 'li-g', html: M.glyph('net', 22, true) }), say = h('span', { class: 'li-t', role: 'status', text: words });
    b.replaceChildren(label, drops); b.disabled = true; b.classList.add('works');
    if (more) { more.classList.add('li-m'); more.appendChild(say); }
    const go = (el, frames, ms, delay, easing) => el.animate(frames, { duration: ms, delay: delay || 0, easing: easing || SPRING, fill: 'both' });
    go(label, [{ opacity: 1 }, { opacity: 0 }], 140, 0, 'ease-out'); go(drops, [{ opacity: 0 }, { opacity: 1 }], 220, 170, 'ease-out');
    const drawn = go(b, [{ clipPath: wide }, { clipPath: tight }], 520), done = drawn.finished.catch(() => {});
    const clear = () => { b.replaceChildren(...label.childNodes); b.disabled = false; b.classList.remove('works'); for (const a of b.getAnimations()) a.cancel(); };
    return {
      back() {
        go(drops, [{ opacity: 1 }, { opacity: 0 }], 120, 0, 'ease-out'); go(label, [{ opacity: 0 }, { opacity: 1 }], 220, 140, 'ease-out');
        say.remove(); if (more) more.classList.remove('li-m');
        go(b, [{ clipPath: getComputedStyle(b).clipPath }, { clipPath: wide }], 480).onfinish = clear;
      },
      async through(show) {
        await done;
        const c = b.getBoundingClientRect(), ball = h('i', { class: 'sunb' }), up = h('div', {}, ball), sun = h('div', { class: 'li-sun', style: { left: c.left + c.width / 2 + 'px', top: c.top + c.height / 2 + 'px' } }, up), box = document.getElementById('login');
        Object.assign(ball.style, { width: c.height + 'px', height: c.height + 'px', margin: -c.height / 2 + 'px' });
        document.body.appendChild(sun);
        const lit = go(ball, [{ opacity: 0, transform: 'scale(.6)' }, { opacity: 1, transform: 'none' }], 380);
        // the login as it stands, a picture of itself: it covers Home, which is drawn behind it meanwhile
        const el = box.cloneNode(true), was = box.querySelectorAll('input');
        el.removeAttribute('id'); el.classList.add('li-was'); el.setAttribute('aria-hidden', 'true'); el.setAttribute('inert', '');
        el.querySelectorAll('input').forEach((x, i) => { x.type = 'text'; x.value = was[i].type === 'password' ? '\u2022'.repeat(was[i].value.length) : was[i].value; });
        const round = el.querySelector('[data-go=login]'), old = el.querySelector('.hero'), at = old && box.querySelector('.hero').getBoundingClientRect();
        round.style.clipPath = tight; round.querySelector('.li-l').style.opacity = 0; round.querySelector('.li-g').style.opacity = 1;
        const said = el.querySelector('.li-t');
        if (said) said.style.animation = 'none';
        document.body.append(el, sun);
        el.querySelector('.lg-body').scrollTop = box.querySelector('.lg-body').scrollTop;
        op = { el, t0: performance.now(), login: true, done: false, moving: false, again: false, back: () => sun.remove(), anims: [lit], hide: [], after: null, timer: setTimeout(finish, 9000) };
        root.addEventListener('pointerdown', finish, true);
        await Promise.all([show(), lit.finished.catch(() => {})]);
        if (op.done) return;
        round.style.visibility = 'hidden';
        home(el, sun, up, ball, c.height, old, at);
      },
    };
  };
  /* Home stands behind the picture of the login (el; old: its card, at: where that stands): from one to the other */
  function home(el, sun, up, ball, size, old, at) {
    const scr = document.getElementById('home'), hero = scr.querySelector('#homeBody .hero'), to = hero && RP.home.sunAt();
    if (RP.app.state.screen !== 'home' || !hero || !at || (RP.ui.sheetOpen && RP.ui.sheetOpen())) {
      run(ball, [{ opacity: 1 }, { opacity: 0 }], 300, 0, 'ease-out');
      run(el, [{ opacity: 1 }, { opacity: 0 }], 360, 0, 'ease-out').onfinish = finish;
      return;
    }
    op.moving = true;
    // Home's card stands over the login from now on, looking like the login's: only one sky and one row of roofs is ever
    // seen. The words of the login go in it; at the end it is back at its place in Home
    const r = hero.getBoundingClientRect(), hold = h('div', { style: { height: r.height + 'px', margin: getComputedStyle(hero).margin } }), words = old.querySelector('.hero-tx');
    hero.replaceWith(hold);
    hero.classList.add('over');
    Object.assign(hero.style, { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px' });
    sun.before(hero);
    words.classList.add('was');
    hero.firstChild.appendChild(words);
    old.style.visibility = 'hidden';
    op.back = () => { sun.remove(); words.remove(); hero.classList.remove('over'); Object.assign(hero.style, { left: '', top: '', width: '' }); putBack(hero, hold); };
    run(words, [{ opacity: 1 }, { opacity: 0 }], 170, 0, 'ease-out');
    run(el, [{ opacity: 1 }, { opacity: 0 }], 340, 0, 'ease-out');
    // the sun: across and up by two movements, so its way is a curve
    const s = sun.getBoundingClientRect(), T = 980;
    if (to) {
      run(sun, [{ transform: 'none' }, { transform: 'translate3d(' + (to.x - s.left) + 'px,0,0)' }], T, 0, 'cubic-bezier(.5,.02,.16,1)');
      run(up, [{ transform: 'none' }, { transform: 'translate3d(0,' + (to.y - s.top) + 'px,0)' }], T, 0, 'cubic-bezier(.3,.6,.12,1)');
      run(ball, [{ transform: 'none' }, { transform: 'scale(' + to.d / size + ')' }], T, 0, 'cubic-bezier(.4,.05,.12,1)').onfinish = () => { if (op && !op.done) run(ball, [{ opacity: 1 }, { opacity: 0 }], 160, 0, 'linear'); };
    } else { run(up, [{ transform: 'none' }, { transform: 'translate3d(0,-220px,0)' }], T); run(ball, [{ opacity: 1 }, { opacity: 0 }], 420, 200, 'ease-out'); }
    const rest = [...hold.parentNode.children].filter((x) => x !== hold && !x.hidden);
    rest.slice(0, 7).forEach((x, i) => come(x, 170 + i * 48));
    [...scr.querySelectorAll('.home-top > *')].slice(1).forEach((x, i) => come(x, 240 + i * 40, -14));
    come(scr.querySelector('.home-foot'), 300, 60);
    const last = RP.home.play(run, 60, 0, { from: at, sun: T });
    if (last) last.onfinish = finish; else setTimeout(finish, 1200);
  }

  /* a screen that takes the place of another comes in: a short way up, from clear to full. Not under the opening */
  M.enter = function (el, dy) {
    if (M.calm() || !el || !el.animate || (op && !op.done)) return;
    el.animate([{ opacity: 0, transform: 'translate3d(0,' + (dy == null ? 14 : dy) + 'px,0)' }, { opacity: 1, transform: 'none' }], { duration: 460, easing: SPRING });
  };

  /* ---------- 7.0.0: movement that shows what happened ----------
     (the brief: "Smooth morphing where it shows what happened: opening a card, adding an object, changing tabs, raising and lowering the tray. Short (200 to 320 ms), interruptible, nothing waits for it.")
     What is new stands in its place from the first moment and takes a tap there; only its picture is on the way, by transform and opacity, which the phone's graphics run by themselves. The next movement ends the one
     before it. Nothing moves with the phone's animations off. The controls over the 3D view have no movement of their own here (js/full.js); a thing that was added rises in the 3D view itself (scene.js, SC.rise). */
  const TAB = 240, CARD = 260, TRAY = 280, EASED = 460;
  let runs = [], after = [], sliding = 0, slides = 0, tap = { x: 0, y: 0, t: -1e9 };
  root.addEventListener('pointerdown', (e) => { tap = { x: e.clientX, y: e.clientY, t: performance.now() }; }, { capture: true, passive: true });
  const still = () => M.calm() || !!(op && !op.done) || document.hidden;
  /* everything at its place, at once */
  const end = () => { const r = runs, f = after; runs = []; after = []; sliding = 0; for (const a of r) a.cancel(); for (const x of f) x(); };
  M.end = end;
  M.moving = () => runs.length > 0;
  const move = (el, frames, ms) => { const a = el.animate(frames, { duration: ms, easing: SPRING }); runs.push(a); a.onfinish = () => { runs = runs.filter((x) => x !== a); if (!runs.length && !sliding) end(); }; };
  // (what is new is a quarter there in its first picture: from nothing the tray was empty for two of them)
  const TABS = ['build', 'solar', 'sun', 'elec', 'share'], home0 = 'translate3d(0,0,0)', PALE = 0.25;
  /* the tray shows something else (app.js, renderTray). was, is: { tab, step, card } before and now; box: where the tray stands. A tab or a step comes in from its own side of the bar; a card opens at the row or the
     tile that was tapped, one asked for on the model comes up from the foot of the view; when it is closed, what is under it is there again */
  M.content = function (el, was, is, box) {
    if (sliding || still() || !el.animate) return;   // (the tray itself is on its way: that is movement enough)
    end();
    const side = is.card || was.card ? 0 : Math.sign(TABS.indexOf(is.tab) - TABS.indexOf(was.tab)) || Math.sign(is.step - was.step), to = { opacity: 1, transform: home0 };
    if (side) {
      const from = { opacity: PALE, transform: 'translate3d(' + side * 28 + 'px,0,0)' };
      if (is.tab !== was.tab) { move(el, [from, to], TAB); return; }
      // a step of the Build tab: its bar stays, the mark in it goes over to the new step
      const [bar, ...rest] = el.children;
      for (const x of rest) move(x, [from, to], TAB);
      mark(bar.querySelector('.seg'), was.step, is.step);
    } else if (is.card) {
      const here = performance.now() - tap.t < 900 && tap.y > box.top && tap.y < box.bottom;
      if (here) { const o = Math.round(tap.x - box.left) + 'px ' + Math.round(tap.y - box.top) + 'px'; move(el, [{ opacity: PALE, transform: 'scale(.94)', transformOrigin: o }, { opacity: 1, transform: 'scale(1)', transformOrigin: o }], CARD); }
      else move(el, [{ opacity: PALE, transform: 'translate3d(0,24px,0)' }, to], CARD);
    } else if (was.card) move(el, [{ opacity: PALE, transform: 'translate3d(0,-12px,0)' }, to], TAB);
  };
  /* the white mark of a row of choices goes from choice a over to choice b, which has it from the first moment: it is only not drawn while the other one is on its way */
  function mark(seg, a, b) {
    const l = seg ? seg.children : [], p = l[a], q = l[b]; if (!p || !q) return;
    const x0 = p.offsetLeft, w0 = p.offsetWidth, x = q.offsetLeft, w = q.offsetWidth, i = h('i', { class: 'seg-m', style: { left: x + 'px', width: w + 'px', top: q.offsetTop + 'px', height: q.offsetHeight + 'px' } });
    seg.classList.add('mv'); seg.appendChild(i);
    after.push(() => { i.remove(); seg.classList.remove('mv'); });
    move(i, [{ transform: 'translate3d(' + (x0 + w0 / 2 - x - w / 2) + 'px,0,0) scaleX(' + (w0 / w).toFixed(4) + ')' }, { transform: 'translate3d(0,0,0) scaleX(1)' }], TAB);
  }
  /* the tray goes up or down (app.js, trayTo: the one place). Everything has its new place already: the view its height, the tray or the line of the results theirs. from: where the handle was seen; line: what stood in
     the line of the results. Down: the tray goes down with that line coming over it, and uncovers the view. Up: it comes from below over the view, whose drawing reaches under it that long (scene.js, SC.over) and until
     the camera has come to rest. done: everything stands, or something else ended it. Returns the way in px, up under 0; 0: nothing moves */
  M.tray = function (from, line, done) {
    end();
    const $ = (id) => document.getElementById(id), box = $('edit'), hd = $('trayHandle'), low = box.classList.contains('low'), tray = $('tray');
    if (still() || !box.animate) return 0;
    box.classList.add('slide');
    const to = hd.getBoundingClientRect(), d = Math.round(to.top - from), foot = to.bottom - box.getBoundingClientRect().top + 'px', far = 'translate3d(0,' + -d + 'px,0)';
    if (Math.abs(d) < 12) { box.classList.remove('slide'); return 0; }
    let was = null;
    const no = (sliding = ++slides);
    after.push(() => { box.classList.remove('slide'); tray.style.top = ''; if (was) was.remove(); if (done) done(); });
    if (low) { tray.style.top = foot; move($('trayStrip'), [{ opacity: 0, transform: far }, { opacity: 1, transform: home0 }], TRAY); }
    else if (line) { was = h('div', { class: 'tray-was', style: { top: foot } }, line); box.appendChild(was); move(was, [{ opacity: 1, transform: far }, { opacity: 0, transform: home0 }], TRAY); }
    move(tray, [{ transform: far }, { transform: home0 }], TRAY); move(hd, [{ transform: far }, { transform: home0 }], TRAY);
    setTimeout(() => { if (sliding === no) end(); }, low ? TRAY + 30 : EASED);
    return d;
  };

  /* ---------- work in progress ----------
     No loader stands for all of it (Bharat, 25 Dec 2026, 02:19: "dont put the same loader everywhere ... different
     morphing something new"). Where there is room, the miniature (mini.js): a house in 3D with a scene for each kind of
     work, going over from one to the next. Before a line or in a button, a small one with a movement of its own. */
  const GLYPH = { tiles: 4, shade: 1, dots: 4, seek: 2, chat: 3, down: 0, eq: 4 };
  /* which small one a kind of work has: roof a layout, sun shade, seek a position, page or net the network, chat WhatsApp,
     down a download, film the music */
  const KIND = { roof: 'tiles', sun: 'shade', seek: 'seek', page: 'dots', net: 'dots', chat: 'chat', down: 'down', film: 'eq' };
  M.glyph = (kind, size, inv) => { const k = KIND[kind] || kind; return '<span class="gly gly-' + k + (inv ? ' inv' : '') + '" style="--s:' + (size || 18) + 'px" aria-hidden="true">' + (k === 'down' ? '<b><i></i></b>' : '<i></i>'.repeat(GLYPH[k] || 3)) + '</span>'; };
  /* which scene a kind of work has where there is room */
  const SCENE = { roof: 'open', sun: 'sun', page: 'page', film: 'still', layout: 'layout', lead: 'lead', open: 'open' };
  /* a line of work: its loader, the words, and a bar where the share done is known. o.size: px (84 with the miniature;
     under 28 the small one, the words in the line's own type); o.stage: what is being done, as in KIND and SCENE (the
     checks read it); o.text, o.share (0 to 1), o.inv. Returns { el, set(stage, text, share), done(text), stage() } */
  M.work = function (o) {
    o = o || {};
    const size = o.size || 84, small = size < 28, mini = small ? null : RP.mini.make(SCENE[o.stage] || 'open', size);
    const text = h('span', { class: 'wk-t' }), bar = h('i'), barBox = h('div', { class: 'wk-b', hidden: true }, bar), pic = small ? h('span', { class: 'wk-i', html: M.glyph(o.stage || 'roof', size, o.inv) }) : h('span', { class: 'wk-i' }, mini.el);
    const el = h('div', { class: 'wk' + (small ? ' sm' : ''), data: { work: '' } }, pic, small ? text : h('div', { class: 'wk-m' }, text, barBox));
    let name = '';
    const api = {
      el,
      stage: () => name,
      set(stage, words, share) {
        if (stage) { if (name && stage !== name) { if (mini) mini.scene(SCENE[stage] || 'open'); else pic.innerHTML = M.glyph(stage, size, o.inv); } name = stage; el.dataset.work = stage; }
        if (words != null) text.textContent = words;
        barBox.hidden = share == null;
        if (share != null) bar.style.transform = 'translateX(' + (Math.max(0, Math.min(1, share)) * 100 - 100).toFixed(1) + '%)';
        return api;
      },
      /* the work is done: the house stands, a tick comes up over it */
      done(words) {
        el.classList.add('done');
        if (mini) mini.done();
        if (words != null) text.textContent = words;
        if (!barBox.hidden) bar.style.transform = 'none';
        return api;
      },
    };
    api.set(o.stage || 'roof', o.text || '', o.share);
    return api;
  };
  /* the small one for a line that says work is running ("Calculating layout"): the element alone */
  M.mark = (stage, text, size, inv) => M.work({ size: size || 18, stage: stage || 'roof', text: text || '', inv }).el;
  /* a screen, or a part of one, that waits: over el until .gone(). text: one line; scene: of the miniature; cls: 'all'
     over the whole app, 'fig' in the place of a picture */
  M.screen = function (el, text, scene, cls) {
    const m = RP.mini.make(scene || 'open', cls === 'fig' ? 128 : 178), x = h('div', { class: 'ld' + (cls ? ' ' + cls : ''), data: { load: scene || 'open' }, role: 'status' }, h('span', { class: 'ld-o' }, m.el), h('b', { class: 'ld-t', text: text || '' }));
    if (el) el.appendChild(x);
    return { el: x, gone(now) { if (!x.isConnected) return; if (now || M.calm()) { x.remove(); return; } x.classList.add('gone'); setTimeout(() => { m.stop(); x.remove(); }, 380); } };
  };
  /* something that may take its time (the network, a year of shade): after a quarter of a second its scene comes over
     the app, until it has settled. A quick answer shows nothing */
  M.during = async function (work, text, scene) {
    let c = null;
    const t = setTimeout(() => { c = M.screen(document.body, text, scene, 'all'); }, 250);
    try { return await work; } finally { clearTimeout(t); if (c) c.gone(); }
  };
  /* a button whose work is running: a small loader and the words in place of its own. { set(words), end() } */
  M.btn = function (b, words, kind) {
    const was = [...b.childNodes], dark = !/\b(tn|gy|pl|open)\b/.test(b.className), mark = M.mark(kind || 'net', words, 18, dark), text = mark.querySelector('.wk-t');
    b.disabled = true;
    b.classList.add('works');
    b.replaceChildren(mark);
    return { set: (w) => { text.textContent = w; }, end: () => { b.disabled = false; b.classList.remove('works'); b.replaceChildren(...was); } };
  };
  /* a row of a list whose value is being worked out */
  M.row = (stage, text) => h('div', { class: 'kv wk-row' }, M.mark(stage, text, 20));
  /* a part of a page has just grown or shrunk (was: its height before): what stands under it moves to its new place, it
     does not jump there; the part itself comes up */
  M.slide = function (el, was) {
    const now = el.hidden ? 0 : el.offsetHeight, d = was - now;
    if (M.calm() || !el.animate || Math.abs(d) < 3 || (op && !op.done)) return;
    for (let x = el.nextElementSibling, n = 0; x && n < 8; x = x.nextElementSibling, n++) x.animate([{ transform: 'translate3d(0,' + d + 'px,0)' }, { transform: 'none' }], { duration: 760, easing: SPRING });
    if (!was) el.animate([{ opacity: 0, transform: 'translate3d(0,-10px,0)' }, { opacity: 1, transform: 'none' }], { duration: 620, easing: SPRING });
  };
  /* two frames painted: what was just put on the screen is seen before the work that follows holds the page */
  M.painted = () => new Promise((ok) => { let n = 0; const go = () => { if (n++) return; ok(); }; requestAnimationFrame(() => requestAnimationFrame(go)); setTimeout(go, 120); });
  /* rows that are not there yet, in the shape of the list they will be. n: how many; end: with a tag at their right */
  M.rows = (n, end) => h('div', { class: 'g sk', data: { wait: 'rows' }, 'aria-hidden': 'true', html: Array.from({ length: n || 4 }, () => '<div class="sk-r"><i class="a"></i><div class="m"><i class="t"></i><i class="s"></i></div>' + (end ? '<i class="e"></i>' : '') + '</div>').join('') });
  /* the cards of a tray that are not there yet */
  M.cards = () => h('div', { class: 'sk-cs', data: { wait: 'cards' }, 'aria-hidden': 'true', html: '<div class="sk sk-c"><i></i><i></i></div>'.repeat(6) });
  /* a number that is not there yet. w: its width in letters */
  M.blank = (w) => h('i', { class: 'sk-n', data: { wait: 'value' }, 'aria-label': 'Calculating', style: w ? { width: w + 'em' } : {} });

  /* the share done, 0 to 1, as the sun's way over the day (the video): the miniature in the middle, the sun going over it
     with the work, its shadows going round. { el, set(share) } */
  let dayN = 0;
  M.day = function (W, H) {
    const id = 'spg' + ++dayN, hz = H - 26, A = M.arc(16, W - 16, hz, H - 42), m = RP.mini.make('still', 118);
    const el = h('div', { class: 'sp', style: { width: W + 'px', height: H + 'px' }, html: '<svg width="' + W + '" height="' + H + '"><defs><linearGradient id="' + id + '" gradientUnits="userSpaceOnUse" x1="16" x2="' + (W - 16) + '" y1="0" y2="0"><stop offset="0" stop-color="#FBD27A"/><stop offset="1" stop-color="#F08C12"/></linearGradient></defs>'
      + '<path d="' + A.d(0, 1) + '" fill="none" stroke="rgba(16,39,58,.3)" stroke-width="1.7" stroke-dasharray=".1 6.4" stroke-linecap="round"/><path class="sp-p" d="' + A.d(0, 1) + '" fill="none" stroke="url(#' + id + ')" stroke-width="3.2" stroke-linecap="round" pathLength="1" stroke-dasharray="1 60"/></svg>'
      + '<div class="hero-arm" style="left:' + A.cx + 'px;top:' + A.cy + 'px"><div class="hero-sun sunb" style="top:' + -A.R + 'px"></div></div>' });
    Object.assign(m.el.style, { position: 'absolute', left: (W - 118) / 2 + 'px', top: H - 100 + 'px' });
    el.insertBefore(m.el, el.querySelector('.hero-arm'));
    const arm = el.querySelector('.hero-arm'), sun = el.querySelector('.hero-sun'), past = el.querySelector('.sp-p');
    let last = 0;
    const set = (f) => { f = Math.max(0, Math.min(1, f)); const t = A.turn(f); arm.style.transform = 'rotate(' + t.toFixed(3) + 'deg)'; sun.style.transform = 'rotate(' + (-t).toFixed(3) + 'deg)'; past.style.strokeDashoffset = (1.001 - f).toFixed(4); if (Math.abs(f - last) > 0.012 || f === 1) { last = f; m.cast(f, 500); } };
    set(0); m.cast(0);
    return { el, set };
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);

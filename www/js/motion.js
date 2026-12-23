/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved.
   Developed by Shravan Chaudhary for ST Green Energy, Agra. Proprietary software:
   not for copying or redistribution without his written permission. */
/* 6.18.1, motion (the eleventh paper, docs/home-structures-proposal.md, section 8; Bharat, 23 Dec 2026: "don't directly
   open the app like have something smooth animatino for opening or when loading when something is taking time like
   document making or video have some smooth morphing animation"; "no ai slop animation").
   One set of rules: 150 to 300 ms for a change on a screen, one easing, nothing loops unless work is running, a tap
   interrupts everything, and the phone's Reduce motion setting switches all of it off.
   The opening: on a cold start only, while the app loads anyway. The sun of the logo rises into its place while the
   two words come up; then the logo moves to its place in Home's head and Home comes in under it. No bounce, no glow.
   A company logo of its own (App settings) comes up as one picture. When the app opens on another screen (the login,
   a plan left open) the opening gives way to it.
   Work in progress: one mark that takes the outline of what is being made (the roof: the model and its views; the
   sun: shade; the page: a document; the film: a video), with the stage in words and, where the share done is known, a
   thin bar. While work runs a short stroke runs round the outline; it holds the shape of the stage that runs. */
(function (root) {
  const RP = root.RP;
  const M = (RP.motion = {});
  const EASE = 'cubic-bezier(.2,.8,.2,1)';
  M.EASE = EASE;
  const h = (...a) => RP.ui.h(...a);
  /* the phone's Reduce motion setting (Android: Remove animations) */
  M.calm = () => { try { return !!(root.SURYAX_CALM || (root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches)); } catch (e) { return false; } };

  /* ---------- the logo as shapes ---------- */
  let logoN = 0;
  /* the ST Green logo with its sun and its two words each a shape of its own (logo.js, made from the logo's file) */
  M.logo = function () {
    const L = RP.logo, n = ++logoN;
    let defs = L.defs, sun = L.sun;
    for (const id of L.ids) { defs = defs.split('id="' + id + '"').join('id="' + id + '-' + n + '"'); sun = sun.split('url(#' + id + ')').join('url(#' + id + '-' + n + ')'); }
    return '<svg class="lg" viewBox="' + L.box + '" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><defs>' + defs + '</defs><g class="lg-sun">' + sun + '</g><g class="lg-st">' + L.st + '</g><g class="lg-green">' + L.green + '</g></svg>';
  };

  /* ---------- the opening ---------- */
  /* op: { el, lg, t0, done, timer }. M.opening.start(o) is called once the settings are read (o.logo: the company's own
     logo, when it has one; o.skip: a page opened for a check); M.opening.reveal() when the first screen stands. */
  let op = null, took = 0;
  const HOLD = 900;
  function finish() {
    if (!op || op.done) return;
    op.done = true;
    took = performance.now() - op.t0;
    clearTimeout(op.timer);
    root.removeEventListener('pointerdown', finish, true);
    try { for (const a of op.el.getAnimations({ subtree: true })) a.cancel(); } catch (e) { /* none running */ }
    op.el.remove();
    if (op.scr) { try { for (const a of op.scr.getAnimations()) a.cancel(); } catch (e) { /* none */ } }
    if (op.hl) op.hl.style.visibility = '';
    document.body.classList.remove('opening');
    if (op.arc && RP.home) RP.home.arcPlay();
    if (op.after) op.after();
  }
  M.opening = {
    running: () => !!(op && !op.done),
    /* how long the last opening took, ms (a check reads it) */
    took: () => took,
    start(o) {
      o = o || {};
      const el = document.getElementById('splash');
      if (!el) return;
      if (o.skip || M.calm() || !el.animate) { el.remove(); return; }
      el.innerHTML = o.logo ? '<img class="lg" alt="" src="' + o.logo + '">' : M.logo();
      const lg = el.firstChild;
      op = { el, lg, t0: performance.now(), done: false, timer: setTimeout(finish, 5000), arc: false, after: o.after, scr: null, hl: null };
      document.body.classList.add('opening');
      // a tap interrupts it
      root.addEventListener('pointerdown', finish, true);
      const part = (sel, frames, opt) => { const x = lg.querySelector(sel); if (x) x.animate(frames, Object.assign({ easing: EASE, fill: 'both' }, opt)); };
      if (o.logo) lg.animate([{ opacity: 0, transform: 'translateY(18px)' }, { opacity: 1, transform: 'translateY(0)' }], { duration: 420, delay: 140, easing: EASE, fill: 'both' });
      else {
        part('.lg-sun', [{ transform: 'translate(-34px,96px)', opacity: 0 }, { transform: 'translate(-9px,22px)', opacity: 1, offset: 0.6 }, { transform: 'translate(0,0)', opacity: 1 }], { duration: 720 });
        part('.lg-st', [{ opacity: 0, transform: 'translateY(18px)' }, { opacity: 1, transform: 'translateY(0)' }], { duration: 420, delay: 140 });
        part('.lg-green', [{ opacity: 0, transform: 'translateY(18px)' }, { opacity: 1, transform: 'translateY(0)' }], { duration: 420, delay: 240 });
      }
    },
    /* the first screen stands: the logo moves to Home's head and Home comes in under it; another screen is shown by a
       short fade */
    reveal() {
      if (!op || op.done) return;
      const wait = Math.max(0, HOLD - (performance.now() - op.t0));
      setTimeout(() => {
        if (!op || op.done) return;
        // Home and the login carry the logo in their head, at the same place: the logo of the opening lands on it
        const onHome = RP.app.state.screen === 'home', scr = [document.getElementById('home'), document.getElementById('login')].find((x) => x && !x.hidden && x.querySelector('.home-top img')) || null;
        const hl = scr && !(RP.ui.sheetOpen && RP.ui.sheetOpen()) ? scr.querySelector('.home-top img') : null;
        if (!hl || hl.getBoundingClientRect().width < 4) { const a = op.el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 220, easing: 'ease-out', fill: 'forwards' }); a.onfinish = finish; return; }
        const a = op.lg.getBoundingClientRect(), b = hl.getBoundingClientRect();
        op.scr = scr; op.hl = hl;
        // the head's picture fits its box at the left: the logo lands on the picture itself
        const k = Math.min(b.width / a.width, b.height / a.height);
        hl.style.visibility = 'hidden';
        op.arc = onHome;
        op.lg.style.transformOrigin = '0 0';
        const fly = op.lg.animate([{ transform: 'none' }, { transform: 'translate(' + (b.left - a.left) + 'px,' + (b.top + (b.height - a.height * k) / 2 - a.top) + 'px) scale(' + k + ')' }], { duration: 460, easing: EASE, fill: 'forwards' });
        op.el.animate([{ backgroundColor: 'rgba(242,242,247,1)' }, { backgroundColor: 'rgba(242,242,247,0)' }], { duration: 380, fill: 'forwards' });
        scr.animate([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'translateY(0)' }], { duration: 460, delay: 100, easing: EASE, fill: 'both' });
        fly.onfinish = finish;
      }, wait);
    },
  };

  /* ---------- work in progress ---------- */
  /* every outline is 72 points, each on its own ray from the middle of a 48 by 48 box, so that one shape becomes
     another point by point */
  const N = 72;
  function byAngle(poly) {
    const out = [];
    for (let i = 0; i < N; i++) {
      const a = -Math.PI / 2 + (i / N) * 2 * Math.PI, dx = Math.cos(a), dy = Math.sin(a);
      let best = null;
      for (let j = 0; j < poly.length; j++) {
        const [x1, y1] = poly[j], [x2, y2] = poly[(j + 1) % poly.length], ex = x2 - x1, ey = y2 - y1, den = dx * ey - dy * ex;
        if (Math.abs(den) < 1e-9) continue;
        const t = (x1 * ey - y1 * ex) / den, u = (x1 * dy - y1 * dx) / den;
        if (t > 0 && u >= -1e-9 && u <= 1 + 1e-9 && (best === null || t < best)) best = t;
      }
      out.push([24 + dx * (best || 0), 24 + dy * (best || 0)]);
    }
    return out;
  }
  const box = (w, hh, cut) => byAngle(cut ? [[-w / 2, -hh / 2], [w / 2 - cut, -hh / 2], [w / 2, -hh / 2 + cut], [w / 2, hh / 2], [-w / 2, hh / 2]] : [[-w / 2, -hh / 2], [w / 2, -hh / 2], [w / 2, hh / 2], [-w / 2, hh / 2]]);
  const SHAPES = { roof: box(32, 24), sun: byAngle(Array.from({ length: 48 }, (_, i) => [12 * Math.cos((i / 48) * 2 * Math.PI), 12 * Math.sin((i / 48) * 2 * Math.PI)])), page: box(24, 32, 8), film: box(34, 22) };
  M.STAGES = Object.keys(SHAPES);
  /* what stands inside the outline once it has its shape: the roof's tables, the sun's rays, the page's lines, the
     film's mark; a tick when the work is done */
  const DETAIL = {
    roof: '<path d="M18.7 12v24M29.3 12v24M8 24h32" stroke-width="1.6"/>',
    sun: '<path d="M24 4.5v3.2M24 40.3v3.2M4.5 24h3.2M40.3 24h3.2M10.2 10.2l2.3 2.3M35.5 35.5l2.3 2.3M10.2 37.8l2.3-2.3M35.5 12.5l2.3-2.3" stroke-width="1.8"/>',
    page: '<path d="M17 20h9M17 26h14M17 32h14" stroke-width="1.6"/>',
    film: '<path d="M21 19.5v9l7.5-4.5z" fill="currentColor" stroke="none"/>',
    done: '<path d="M18 25l4.2 4.2 7.8-8.6" stroke-width="2.6"/>',
  };
  const pathOf = (pts) => 'M' + pts.map((p) => p[0].toFixed(2) + ' ' + p[1].toFixed(2)).join('L') + 'Z';
  /* the mark. o.size: px (44; under 28 the mark is small: no detail inside it, the words beside it in the line's own
     type); o.stage, o.text, o.share: as set(). Returns { el, set(stage, text, share), done(text), stage() }.
     share: 0 to 1 where the part done is known, else left out */
  M.work = function (o) {
    o = o || {};
    const size = o.size || 44, small = size < 28;
    const svg = '<svg class="wk-s" width="' + size + '" height="' + size + '" viewBox="0 0 48 48" aria-hidden="true"><path class="wk-o"/><path class="wk-r" pathLength="100"/>'
      + (small ? '' : Object.keys(DETAIL).map((k) => '<g class="wk-d" data-s="' + k + '">' + DETAIL[k] + '</g>').join('')) + '</svg>';
    const text = h('span', { class: 'wk-t' }), bar = h('i'), barBox = h('div', { class: 'wk-b', hidden: true }, bar);
    const el = h('div', { class: 'wk' + (small ? ' sm' : ''), data: { work: '' } }, h('span', { class: 'wk-i', html: svg }), small ? text : h('div', { class: 'wk-m' }, text, barBox));
    const lines = el.querySelectorAll('.wk-o, .wk-r');
    let name = '', pts = null, run = 0, over = false;
    const put = (q) => { const d = pathOf(q); for (const x of lines) x.setAttribute('d', d); };
    const detail = (k) => { for (const g of el.querySelectorAll('.wk-d')) g.classList.toggle('on', g.dataset.s === k); };
    function shape(k) {
      if (!SHAPES[k] || k === name) return;
      const to = SHAPES[k];
      name = k;
      el.dataset.work = k;
      if (!pts || M.calm()) { pts = to.map((p) => p.slice()); put(pts); detail(over ? 'done' : k); return; }
      const from = pts.map((p) => p.slice()), my = ++run, t0 = performance.now();
      detail('');
      (function step(t) {
        if (my !== run) return;
        const q = Math.min(1, (t - t0) / 300), e = q < 0.5 ? 4 * q * q * q : 1 - Math.pow(-2 * q + 2, 3) / 2;
        pts = from.map((p, i) => [p[0] + (to[i][0] - p[0]) * e, p[1] + (to[i][1] - p[1]) * e]);
        put(pts);
        if (q < 1) requestAnimationFrame(step); else detail(over ? 'done' : k);
      })(t0);
    }
    const api = {
      el,
      stage: () => name,
      set(stage, words, share) {
        if (stage) shape(stage);
        if (words != null) text.textContent = words;
        barBox.hidden = share == null;
        if (share != null) bar.style.width = (Math.max(0, Math.min(1, share)) * 100).toFixed(1) + '%';
        return api;
      },
      /* the work is done: the outline stays, a tick in it */
      done(words) {
        over = true;
        el.classList.add('done');
        if (words != null) text.textContent = words;
        if (!barBox.hidden) bar.style.width = '100%';
        detail('done');
        return api;
      },
    };
    api.set(o.stage || 'roof', o.text || '', o.share);
    return api;
  };
  /* the small mark for a line that says work is running ("Calculating layout"): the element alone */
  M.mark = (stage, text, size) => M.work({ size: size || 18, stage: stage || 'roof', text: text || '' }).el;
})(typeof globalThis !== 'undefined' ? globalThis : this);

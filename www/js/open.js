/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved.
   Developed by Shravan Chaudhary for ST Green Energy, Agra. Proprietary software:
   not for copying or redistribution without his written permission. */
/* 6.19.1, the first frame of the opening (Bharat, 25 Dec 2026, 01:26: "more work on the opening animation ... smooth
   buttery animation"). This file and logo.js run before everything else, right after the cover in index.html: the
   sun stands where the phone's own start screen left it, and its rise begins while the rest of the app is still being
   read. Every movement is a transform or an opacity (css/motion.css): the phone's graphics run those by themselves, so
   they stay smooth however busy the page is behind them. motion.js takes over when the first screen stands.
   The scripts of the app stand in index.html in a template (id later). They are started here, once this first frame is
   on the screen: about fifty files, half a second and more on an older phone, and nothing would be painted meanwhile.
   No opening: a page opened for a check (demo, opening=0), the phone's Remove animations. */
(function (root) {
  const doc = root.document, el = doc.getElementById('splash'), N = root.RoofNative;
  /* the scripts of the app in their order, each a task of its own, so the page can paint between two of them */
  let read = false;
  const later = () => {
    const t = doc.getElementById('later');
    if (read || !t) return;
    read = true;
    for (const s of t.content.querySelectorAll('script')) { const x = doc.createElement('script'); x.src = s.getAttribute('src'); x.async = false; doc.body.appendChild(x); }
    t.remove();
  };
  const app = () => { if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', later, { once: true }); else later(); };
  const q = new URLSearchParams(root.location.search);
  let calm = false;
  try { calm = !!(root.SURYAX_CALM || (root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches)); } catch (e) { calm = false; }
  const skip = !el || !!q.get('demo') || q.get('opening') === '0' || calm || !el.animate;
  const O = (root.SURYAX_OPEN = { t0: root.performance.now(), skip, own: false });
  // the phone's start screen (the sun in the middle of the screen) stays until this page has painted its first frame
  const painted = (f) => root.requestAnimationFrame(() => root.requestAnimationFrame(f));
  const said = () => { try { if (N && N.painted) N.painted(); } catch (e) { /* an older phone app */ } };
  if (skip) { if (el) el.remove(); app(); painted(said); return; }
  const L = root.RP && root.RP.logo;
  // how far the middle of the screen is from the middle of this page (the bars at the top and the foot differ): asked
  // again before the start screen goes, when the page has its size for certain
  let mid = 0;
  const middle = () => {
    let c = 0;
    try { c = N && N.centre ? Number(N.centre()) : 0; } catch (e) { c = 0; }
    if (!Number.isFinite(c) || Math.abs(c) >= 80 || Math.abs(c - mid) < 0.4) return false;
    mid = c;
    el.style.setProperty('--cy', c.toFixed(1) + 'px');
    return true;
  };
  middle();
  // the company's own logo, when Company settings have one, in place of the two words (kept here by motion.js)
  let own = null;
  try { own = root.localStorage.getItem('suryax.opening.logo'); } catch (e) { own = null; }
  O.own = !!own;
  const word = (box, d) => '<svg viewBox="' + box + '" xmlns="http://www.w3.org/2000/svg">' + d + '</svg>';
  el.className = 'op' + (own ? ' own' : '');
  // the roofs from near, their layers at their own distance: the view stands before the house with the panels. O.land says
  // where each layer stands, for motion.js, which draws back from here: k its size, x where its point at stands across the
  // screen (0 to 1), up how far its feet are over the foot of the screen, px
  const Y = root.RP && root.RP.skyline, vw = doc.documentElement.clientWidth || root.innerWidth, vh = root.innerHeight, wide = Math.max(1, vw / 400);
  O.land = Y ? [{ key: 'far', k: 0.58 * wide, at: 718, x: 0.83, up: 74 }, { key: 'mid', k: 0.75 * wide, at: 520, x: 0.5, up: 42 }, { key: 'near', k: 0.93 * wide, at: 520, x: 0.5, up: 36 }] : [];
  const roofs = O.land.map((q) => '<div class="op-lay ' + q.key + '">' + Y.svg(q.key).replace('<svg ', '<svg style="transform:translate(' + (q.x * vw - q.at * q.k + 0.08 * vw).toFixed(1) + 'px,' + (1.08 * vh - q.up - Y.TOP * q.k).toFixed(1) + 'px) scale(' + q.k.toFixed(4) + ')" ') + '</div>').join('');
  el.innerHTML = '<div class="op-sky"><i class="op-dawn"></i><i class="op-via"></i><i class="op-now"></i>' + roofs + '</div><div class="op-c"><div class="op-logo">'
    + '<div class="op-x"><div class="op-y"><i class="op-glow"></i><div class="op-sun sunb"></div></div></div>'
    + (own ? '<img class="op-own" alt="">' : L ? '<div class="op-w op-st">' + word('-2 -159 334 75', L.st) + '</div><div class="op-w op-gr">' + word('-2 -72 334 74', L.green) + '</div>' : '')
    + '</div><div class="op-wait"><span class="gly gly-dots" style="--s:30px"><i></i><i></i><i></i><i></i></span></div></div>';
  if (own) el.querySelector('.op-own').src = own;
  // the first frame painted: the phone's start screen goes, the sun begins to rise, the app is read behind it
  let gone = false, moved = 0;
  const go = () => {
    if (gone) return;
    if (moved < 3 && middle()) { moved++; painted(go); return; }
    gone = true;
    said();
    O.t0 = root.performance.now();
    el.classList.add('go');
    // the phone's bars go along once the page's own first step is painted, not before it: the sky as it stands at the top
    // edge of the page, the ground of the near roofs at the foot (motion.css: op-dawn, --near)
    painted(() => {
      try { if (N && N.bars && el.isConnected && !el.classList.contains('bare')) N.bars('#AFCDF0', '#544C7C', 700); } catch (e) { /* the bars keep their colour */ }
      app();
    });
  };
  painted(go);
  // a page that is not on the screen paints nothing: the app is read all the same
  root.setTimeout(() => { go(); app(); }, 700);
})(typeof globalThis !== 'undefined' ? globalThis : this);

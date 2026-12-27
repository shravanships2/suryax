/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved.
   Developed by Shravan Chaudhary for ST Green Energy, Agra. Proprietary software:
   not for copying or redistribution without his written permission. */
/* The first frame of the opening, and its first second. This file, name.js and skyline.js run before everything else, right after the cover in index.html: the sun stands where the phone's own start screen left it, and
   its rise begins while the rest of the app is still being read. Every movement is a transform or an opacity (css/motion.css): the phone's graphics run those by themselves, so they stay smooth however busy the page is
   behind them (6.19.1). motion.js takes over when the first screen stands.
   7.0.0, SuryaX's own (the brief: "build a new one for SuryaX, not ST Green, around the SuryaX name and its sun"): the letters of the name come up one after the other, the sun rises to the end of the X, its
   light falls through it and is the other stroke of the letter; along that light the ground opens to both sides, and the morning over the roofs stands behind it.
   The scripts of the app stand in index.html in a template (id later). They are started here, once this first frame is on the screen: about seventy files, half a second and more on an older phone, and nothing would be
   painted meanwhile.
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
  const O = (root.SURYAX_OPEN = { t0: root.performance.now(), skip });
  // the phone's start screen (the sun in the middle of the screen) stays until this page has painted its first frame
  const painted = (f) => root.requestAnimationFrame(() => root.requestAnimationFrame(f));
  const said = () => { try { if (N && N.painted) N.painted(); } catch (e) { /* an older phone app */ } };
  if (skip) { if (el) el.remove(); app(); painted(said); return; }
  const L = root.RP && root.RP.name;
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
  el.className = 'op';
  // the roofs from near, their layers at their own distance: the view stands before the house with the panels. O.land says
  // where each layer stands, for motion.js, which draws back from here: k its size, x where its point at stands across the
  // screen (0 to 1), up how far its feet are over the foot of the screen, px
  const Y = root.RP && root.RP.skyline, vw = doc.documentElement.clientWidth || root.innerWidth, vh = root.innerHeight, wide = Math.max(1, vw / 400);
  O.land = Y ? [{ key: 'far', k: 0.58 * wide, at: 718, x: 0.83, up: 74 }, { key: 'mid', k: 0.75 * wide, at: 520, x: 0.5, up: 42 }, { key: 'near', k: 0.93 * wide, at: 520, x: 0.5, up: 36 }] : [];
  const roofs = O.land.map((q) => '<div class="op-lay ' + q.key + '">' + Y.svg(q.key).replace('<svg ', '<svg style="transform:translate(' + (q.x * vw - q.at * q.k + 0.08 * vw).toFixed(1) + 'px,' + (1.08 * vh - q.up - Y.TOP * q.k).toFixed(1) + 'px) scale(' + q.k.toFixed(4) + ')" ') + '</div>').join('');
  /* the name, WIDE px across, its foot LOW px over the middle of the screen, where the sun stands: every letter behind an edge of its own, which it comes up from; the light of the X; the sun over it. What the
     movements need to know of the drawing goes into the style: how far the sun goes (--sx, --sy) and how small it gets (--ss), where the light begins (--hx, --hy) and how it leans (--an) */
  const WIDE = 264, LOW = 6, px = (v) => v.toFixed(2) + 'px';
  let name = '', style = '';
  if (L) {
    const [bx, by, bw, bh] = L.box, k = WIDE / bw, X = (v) => (v - bx) * k, Y0 = (v) => (v - by) * k, left = -WIDE / 2, top = -LOW - Y0(0);
    const draw = (b, d) => '<svg viewBox="' + b.join(' ') + '" xmlns="http://www.w3.org/2000/svg">' + d + '</svg>';
    name = L.letters.map((q, i) => { const [x0, y0, x1, y1] = q.at; return '<div class="op-l" style="left:' + px(X(x0)) + ';top:' + px(Y0(y0)) + ';width:' + px((x1 - x0) * k) + ';height:' + px((y1 - y0) * k) + ';--i:' + i + '">' + draw([x0, y0, x1 - x0, y1 - y0], '<path fill="' + L.ink + '" d="' + q.d + '"/>') + '</div>'; }).join('')
      + '<div class="op-beam">' + draw(L.box, '<defs>' + L.light + '</defs><path fill="url(#sx2)" d="' + L.beam + '"/>') + '</div><div class="op-x"><div class="op-y"><div class="op-sun sunb"></div></div></div>';
    style = 'width:' + px(WIDE) + ';height:' + px(bh * k) + ';left:' + px(left) + ';top:' + px(top);
    for (const [v, n] of [['--ox', -left], ['--oy', -top], ['--sx', X(L.sun[0]) + left], ['--sy', Y0(L.sun[1]) + top], ['--hx', X(L.head[0])], ['--hy', Y0(L.head[1])]]) el.style.setProperty(v, px(n));
    el.style.setProperty('--ss', ((2 * L.sun[2] * k) / 84).toFixed(4)); el.style.setProperty('--an', L.angle + 'deg');
  }
  el.innerHTML = '<div class="op-sky"><i class="op-dawn"></i><i class="op-via"></i><i class="op-now"></i>' + roofs + '</div>'
    + '<div class="op-ax"><div class="op-cv l"><i></i></div><div class="op-cv r"><i></i></div><i class="op-ray"></i><i class="op-glow"></i></div>'
    + '<div class="op-c"><div class="op-logo" style="' + style + '">' + name + '</div><div class="op-wait"><span class="gly gly-dots" style="--s:30px"><i></i><i></i><i></i><i></i></span></div></div>';
  // when the ground opens, ms (motion.css: op-cl, op-cr)
  const OPENS = 600;
  // the first frame painted: the phone's start screen goes, the sun begins to rise, the app is read behind it
  let gone = false, moved = 0;
  const go = () => {
    if (gone) return;
    if (moved < 3 && middle()) { moved++; painted(go); return; }
    gone = true;
    said();
    O.t0 = root.performance.now();
    el.classList.add('go');
    // the phone's bars go along when the ground opens: the sky as it stands at the top edge of the page, the ground of the near roofs at the foot (motion.css: op-dawn, --near). The phone counts the wait itself, for the
    // page reads the app meanwhile; asked for once the page's own first step is painted, so that both begin together
    painted(() => {
      try { if (N && N.barsAt && el.isConnected && !el.classList.contains('bare')) N.barsAt('#AFCDF0', '#544C7C', OPENS, 300); } catch (e) { /* the bars keep their colour */ }
      app();
    });
  };
  painted(go);
  // a page that is not on the screen paints nothing: the app is read all the same
  root.setTimeout(() => { go(); app(); }, 700);
})(typeof globalThis !== 'undefined' ? globalThis : this);

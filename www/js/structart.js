/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved.
   Developed by Shravan Chaudhary for ST Green Energy, Agra. Proprietary software:
   not for copying or redistribution without his written permission. */
/* 6.13.0: the drawings of Structures, made from the numbers typed, to scale (Bharat, 10 Dec 2026: "while
   putting in dimesnio can we have picture like graph or that code structure thing zam had ... in that section
   only we can see what is what and what we have to fill where to fill"; "real like images for that").
   section: a profile's section, every size by its letter, the one being typed in green, a missing one in gold;
   frame: one frame from the side as the supplier draws it, lettered a to h, the tilt worked out; set: a set
   from above, its bays, its purlin pieces and their lap, its rear bracing; pieces: the purlin pieces of one
   line with their holes (the rafter bolts, the panel bolts, the lap); picture: a piece of the profile drawn in
   3D in its coating, from its sizes (no photograph: the picture is what will be built). */
(function (root) {
  const RP = root.RP || (root.RP = {});
  const PF = RP.prof, K = RP.kit;
  const A = (RP.sart = {});
  const GREEN = '#2E7D32', GOLD = '#B87A00', RED = '#D93025', INK2 = '#6B6B70', INK3 = '#A3A3A9';
  const f1 = (v) => (v == null || !isFinite(v) ? '?' : String(Math.round(v * 10) / 10));
  const n0 = (v) => Math.round(v).toLocaleString('en-IN');
  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  let uid = 0;
  A.FILL = { hdg: ['#EEF1F4', '#AEB6BE'], zam: ['#AEB4BA', '#6E757C'], galvalume: ['#E8EBEE', '#B3B9BF'], pregi: ['#F2F4F6', '#BFC6CD'], alu: ['#F1F3F5', '#C9CED3'], paint: ['#8C979F', '#5A646C'] };

  const pill = (x, y, txt, on, anchor, gold) => {
    const tw = txt.length * 7.2 + 14, ax = anchor === 'end' ? x - tw : anchor === 'middle' ? x - tw / 2 : x;
    // 6.14.2: a size that cannot be (PF.problems names it) in red
    if (gold === 'red' && !on) return '<text x="' + (anchor === 'end' ? x - 4 : anchor === 'middle' ? x : x + 4).toFixed(1) + '" y="' + (y + 2.5).toFixed(1) + '" text-anchor="' + (anchor || 'start') + '" font-size="12.5" font-weight="700" fill="' + RED + '">' + esc(txt) + '</text>';
    if (on) return '<rect x="' + ax.toFixed(1) + '" y="' + (y - 13).toFixed(1) + '" width="' + tw.toFixed(1) + '" height="22" rx="11" fill="' + GREEN + '"/><text x="' + (ax + tw / 2).toFixed(1) + '" y="' + (y + 2.5).toFixed(1) + '" text-anchor="middle" font-size="12.5" font-weight="700" fill="#fff">' + esc(txt) + '</text>';
    return '<text x="' + (anchor === 'end' ? x - 4 : anchor === 'middle' ? x : x + 4).toFixed(1) + '" y="' + (y + 2.5).toFixed(1) + '" text-anchor="' + (anchor || 'start') + '" font-size="12.5" font-weight="600" fill="' + (gold ? GOLD : INK2) + '">' + esc(txt) + '</text>';
  };
  const head = (W, H, id) => '<svg xmlns="http://www.w3.org/2000/svg" width="' + W + '" height="' + H + '" viewBox="0 0 ' + W + ' ' + H + '" font-family="Inter, Roboto, sans-serif"><defs><marker id="' + id + '" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,1L10,5L0,9z" fill="context-stroke"/></marker></defs>';

  /* where each size of a section is drawn: [letter, from, to, side] on the section (mm) */
  const DIMS = {
    lipc: (d) => [['D', [0, -d.D / 2], [0, d.D / 2], 'left'], ['B', [0, d.D / 2], [d.B, d.D / 2], 'top'], ['C', [d.B, d.D / 2 - d.C], [d.B, d.D / 2], 'right'], ['t', [d.t, -d.D * 0.18], null, 'in']],
    c: (d) => [['D', [0, -d.D / 2], [0, d.D / 2], 'left'], ['B', [0, d.D / 2], [d.B, d.D / 2], 'top'], ['t', [d.t, -d.D * 0.18], null, 'in']],
    hat: (d) => {
      const b = (d.B || d.A) / 2, e = b + d.F, L = d.L || 0, down = d.lip === 'down';
      return [['H', [e, 0], [e, d.H], 'right'], ['A', [-d.A / 2, d.H], [d.A / 2, d.H], 'top'], ['B', [-b, 0], [b, 0], 'bottom'], ['F', [-e, 0], [-b, 0], 'bottom'],
        ['L', [-e, down ? d.t - L : 0], [-e, down ? d.t : L], 'left'], ['t', [d.A * 0.18, d.H - d.t / 2], null, 'top-in']].filter((x) => x[0] !== 'L' || L > 0);
    },
    angle: (d) => [['A', [0, 0], [0, d.A], 'left'], ['B', [0, 0], [d.B, 0], 'bottom'], ['t', [d.t / 2, d.A * 0.6], null, 'lead']],
    shs: (d) => [['A', [-d.A / 2, 0], [d.A / 2, 0], 'bottom'], ['t', [d.A / 2 - d.t / 2, d.A * 0.55], null, 'lead']],
    rhs: (d) => [['W', [-d.W / 2, 0], [d.W / 2, 0], 'bottom'], ['H', [d.W / 2, 0], [d.W / 2, d.H], 'right'], ['t', [-d.W / 2 + d.t / 2, d.H * 0.55], null, 'lead']],
    strut: (d) => [['W', [-d.W / 2, 0], [d.W / 2, 0], 'bottom'], ['H', [d.W / 2, 0], [d.W / 2, d.H], 'right'], ['C', [-d.W / 2, d.H], [-d.W / 2 + (d.C != null ? d.C : d.W * 0.22), d.H], 'top'], ['t', [-d.W / 2 + d.t / 2, d.H * 0.45], null, 'lead']],
    z: (d) => [['D', [-d.B, -d.D / 2], [-d.B, d.D / 2], 'left'], ['B', [0, d.D / 2], [d.B, d.D / 2], 'top'], ['C', [d.B, d.D / 2 - d.C], [d.B, d.D / 2], 'right'], ['t', [d.t / 2, d.D * 0.18], null, 'in']],
  };
  /* o: { w, h (px), active (a letter), values (true: the number beside each letter), fill (a coating), missing: [letters],
     bad: [letters] (6.14.2: a size that cannot be, in red), mini (6.14.2: the shape alone, for a row of the Steel table) } */
  A.section = function (kind, d, o) {
    o = o || {};
    const W = o.w || 340, H = o.h || 210, id = 'sa' + ++uid;
    const dd = Object.assign({}, PF.SAMPLE[kind] || {}, d || {});
    for (const L of Object.keys(dd)) if (!(dd[L] > 0) && L !== 'lip') dd[L] = (PF.SAMPLE[kind] || {})[L];
    // a lip typed 0 is no lip (a hat with plain flanges), drawn so
    if (kind === 'hat' && d && d.L === 0) dd.L = 0;
    let rings = [];
    try { rings = PF.rings(kind, dd); } catch (e) { rings = []; }
    if (!rings.length) return head(W, H, id) + '</svg>';
    const xs = rings[0].map((q) => q[0]), ys = rings[0].map((q) => q[1]);
    const bx = [Math.min(...xs), Math.max(...xs)], by = [Math.min(...ys), Math.max(...ys)];
    const mini = !!o.mini, mL = mini ? 4 : 78, mR = mini ? 4 : 78, mT = mini ? 4 : 52, mB = mini ? 4 : kind === 'hat' ? 66 : 46;
    const k = Math.min((W - mL - mR) / (bx[1] - bx[0] || 1), (H - mT - mB) / (by[1] - by[0] || 1));
    const ox = mL + (W - mL - mR - (bx[1] - bx[0]) * k) / 2 - bx[0] * k, oy = H - mB - (H - mT - mB - (by[1] - by[0]) * k) / 2 + by[0] * k;
    const X = (x) => ox + x * k, Y = (y) => oy - y * k;
    const path = rings.map((r) => 'M' + r.map((q) => X(q[0]).toFixed(1) + ',' + Y(q[1]).toFixed(1)).join('L') + 'Z').join(' ');
    const fill = A.FILL[o.fill] || A.FILL.hdg;
    let s = head(W, H, id).replace('</defs>', '<linearGradient id="' + id + 'g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="' + fill[0] + '"/><stop offset="1" stop-color="' + fill[1] + '"/></linearGradient></defs>');
    s += '<path d="' + path + '" fill="url(#' + id + 'g)" fill-rule="evenodd" stroke="#4E555C" stroke-width="' + (mini ? 0.9 : 1.1) + '" stroke-linejoin="round"/>';
    if (mini) return s + '</svg>';
    const miss = new Set(o.missing || []), red = new Set(o.bad || []);
    const val = (L) => (o.values === false ? L : L + ' ' + (d && d[L] > 0 ? f1(d[L]) : '?'));
    const ext = (x0, y0, x1, y1) => '<path d="M' + x0.toFixed(1) + ',' + y0.toFixed(1) + 'L' + x1.toFixed(1) + ',' + y1.toFixed(1) + '" stroke="#CFCFD4" stroke-width="0.8" stroke-dasharray="3 2"/>';
    let bottomRow = 0;
    for (const [L, a, b, side] of DIMS[kind](dd)) {
      const on = o.active === L, gold = red.has(L) ? 'red' : miss.has(L), col = on ? GREEN : gold === 'red' ? RED : gold ? GOLD : INK3, sw = on ? 2 : 1.1;
      if (side === 'lead' || side === 'in' || side === 'top-in') {
        const x0 = X(a[0]), y0 = Y(a[1]);
        const x1 = side === 'in' ? X(bx[1]) + 18 : side === 'top-in' ? x0 + 46 : x0 + 40, y1 = side === 'lead' ? y0 - 34 : side === 'top-in' ? Y(by[1]) - 30 : y0;
        s += '<path d="M' + x1.toFixed(1) + ',' + y1.toFixed(1) + 'L' + (x0 + 1).toFixed(1) + ',' + (y0 + (side === 'lead' ? -2 : side === 'top-in' ? -2 : 1)).toFixed(1) + '" stroke="' + col + '" stroke-width="' + sw + '" fill="none" marker-end="url(#' + id + ')"/>';
        s += pill(x1 + 2, y1 + (side === 'lead' ? -4 : side === 'top-in' ? -4 : 0), val('t'), on, 'start', gold);
        continue;
      }
      const off = 22;
      let p0, p1;
      if (side === 'left') { const x = Math.min(X(a[0]), X(b[0])) - off - (X(a[0]) - X(bx[0])) * (L === 'L' ? 0 : 1); p0 = [x, Y(a[1])]; p1 = [x, Y(b[1])]; s += ext(X(a[0]), Y(a[1]), x, Y(a[1])) + ext(X(b[0]), Y(b[1]), x, Y(b[1])); }
      else if (side === 'right') { const x = X(bx[1]) + off; p0 = [x, Y(a[1])]; p1 = [x, Y(b[1])]; s += ext(X(a[0]), Y(a[1]), x, Y(a[1])) + ext(X(b[0]), Y(b[1]), x, Y(b[1])); }
      else if (side === 'top') { const y = Y(by[1]) - off; p0 = [X(a[0]), y]; p1 = [X(b[0]), y]; s += ext(X(a[0]), Y(a[1]), X(a[0]), y) + ext(X(b[0]), Y(b[1]), X(b[0]), y); }
      else { const y = Y(by[0]) + off + (kind === 'hat' && L === 'B' ? 0 : 0) + bottomRow * 0; p0 = [X(a[0]), y]; p1 = [X(b[0]), y]; s += ext(X(a[0]), Y(a[1]), X(a[0]), y) + ext(X(b[0]), Y(b[1]), X(b[0]), y); }
      s += '<path d="M' + p0[0].toFixed(1) + ',' + p0[1].toFixed(1) + 'L' + p1[0].toFixed(1) + ',' + p1[1].toFixed(1) + '" stroke="' + col + '" stroke-width="' + sw + '" fill="none" marker-start="url(#' + id + ')" marker-end="url(#' + id + ')"/>';
      const mx = (p0[0] + p1[0]) / 2, my = (p0[1] + p1[1]) / 2;
      if (side === 'left') s += pill(mx - 6, my, val(L), on, 'end', gold);
      else if (side === 'right') s += pill(mx + 6, my, val(L), on, 'start', gold);
      else if (side === 'top') s += pill(mx, my - 13, val(L), on, 'middle', gold);
      else s += pill(kind === 'hat' && L === 'F' ? Math.min(mx, p1[0] - 4) : mx, my + 17, val(L), on, kind === 'hat' && L === 'F' ? 'end' : 'middle', gold);
    }
    return s + '</svg>';
  };

  /* a plate from above with its anchor holes */
  A.plate = function (pl, an, o) {
    o = o || {};
    const W = o.w || 300, H = o.h || 170, id = 'sp' + ++uid, l = pl.l || 200, w = pl.w || 200, k = Math.min((W - 150) / l, (H - 60) / w);
    const x0 = (W - l * k) / 2, y0 = (H - w * k) / 2 + 4;
    let s = head(W, H, id);
    s += '<rect x="' + x0.toFixed(1) + '" y="' + y0.toFixed(1) + '" width="' + (l * k).toFixed(1) + '" height="' + (w * k).toFixed(1) + '" rx="2" fill="#D8DDE2" stroke="#4E555C"/>';
    const n = (an && an.n) || 4, du = l / 2 - 30, dv = w / 2 - 30;
    const spots = n >= 4 ? [[-du, -dv], [du, -dv], [du, dv], [-du, dv]].concat(n >= 6 ? [[0, -dv], [0, dv]] : []) : [[-du, 0], [du, 0]];
    for (const [x, y] of spots) s += '<circle cx="' + (x0 + (l / 2 + x) * k).toFixed(1) + '" cy="' + (y0 + (w / 2 + y) * k).toFixed(1) + '" r="5" fill="#fff" stroke="#4E555C" stroke-width="1.2"/>';
    s += '<rect x="' + (x0 + (l / 2 - 30) * k).toFixed(1) + '" y="' + (y0 + (w / 2 - 75) * k).toFixed(1) + '" width="' + (60 * k).toFixed(1) + '" height="' + (150 * k).toFixed(1) + '" fill="none" stroke="#9AA2AA" stroke-dasharray="3 2"/>';
    s += '<path d="M' + x0 + ',' + (y0 - 12) + 'L' + (x0 + l * k) + ',' + (y0 - 12) + '" stroke="' + (o.active === 'l' ? GREEN : INK3) + '" stroke-width="1.1" marker-start="url(#' + id + ')" marker-end="url(#' + id + ')"/>' + pill(x0 + (l * k) / 2, y0 - 24, n0(l), o.active === 'l', 'middle');
    s += '<path d="M' + (x0 + l * k + 14) + ',' + y0 + 'L' + (x0 + l * k + 14) + ',' + (y0 + w * k) + '" stroke="' + (o.active === 'w' ? GREEN : INK3) + '" stroke-width="1.1" marker-start="url(#' + id + ')" marker-end="url(#' + id + ')"/>' + pill(x0 + l * k + 20, y0 + (w * k) / 2, n0(w), o.active === 'w', 'start');
    s += pill(x0 - 8, y0 + (w * k) / 2, 't ' + f1(pl.t), o.active === 't', 'end');
    return s + '</svg>';
  };

  /* 6.14.2 (fifth paper, 3.8), 6.16.0 (Bharat, 22 Dec 2026: "use proper terms ... with picture in settings to pu the
     values"): the columns of a table seen from above, the front (low) row at the foot, to scale: the frame span (front to
     rear column), the bay spacing (frame to frame), the diagonal of each bay worked out and, when typed, as measured.
     c: RP.types.columns; o: { w, h, active: 'fb' | 'ff<i>' | 'd<i>', edit: each number is a button (data-edit) }. `both`:
     the bays share one number: typed on one, it shows on all */
  A.columns = function (c, o) {
    o = o || {};
    const W = o.w || 340, H = o.h || 262, id = 'sc' + ++uid;
    if (!c || !(c.fb > 0) || !c.bays.length || !c.bays.every((b) => b.ff > 0)) return head(W, H, id) + '<text x="' + W / 2 + '" y="' + H / 2 + '" text-anchor="middle" font-size="13" fill="' + INK2 + '">Enter the frame span and the bay spacing to show the columns</text></svg>';
    const us = [0];
    for (const b of c.bays) us.push(us[us.length - 1] + b.ff);
    // o.small: over the number pad, without the names of the sides
    const span = us[us.length - 1], mL = 100, mR = 26, mT = o.small ? 28 : 46, mB = o.small ? 62 : 82;
    const k = Math.min((W - mL - mR) / span, (H - mT - mB) / c.fb);
    const x0 = mL + (W - mL - mR - span * k) / 2, yF = mT + c.fb * k + (H - mT - mB - c.fb * k) / 2, yB = yF - c.fb * k;
    const X = (u) => x0 + u * k, act = (x) => o.active === x || (o.both && /^ff/.test(x) && /^ff/.test(o.active || ''));
    let s = head(W, H, id);
    const lineDim = (xa, ya, xb, yb, on) => '<path d="M' + xa.toFixed(1) + ',' + ya.toFixed(1) + 'L' + xb.toFixed(1) + ',' + yb.toFixed(1) + '" stroke="' + (on ? GREEN : INK3) + '" stroke-width="' + (on ? 2 : 1.1) + '" fill="none" marker-start="url(#' + id + ')" marker-end="url(#' + id + ')"/>';
    const small = (x, y, t, anchor) => '<text x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" text-anchor="' + (anchor || 'middle') + '" font-size="12.5" font-weight="500" fill="' + INK2 + '">' + esc(t) + '</text>';
    // a number: a box to tap where it is typed here (6.16.0), plain where it is worked out
    const box = (x, y, t, key, on, own) => {
      const w = t.length * 7.9 + 20, col = on ? GREEN : own ? GREEN : own === false ? GOLD : '#C9CDD3';
      return '<g' + (o.edit ? ' data-edit="' + key + '" style="cursor:pointer"' : '') + '><rect x="' + (x - w / 2 - 6).toFixed(1) + '" y="' + (y - 20).toFixed(1) + '" width="' + (w + 12).toFixed(1) + '" height="40" fill="transparent"/><rect x="' + (x - w / 2).toFixed(1) + '" y="' + (y - 13).toFixed(1) + '" width="' + w.toFixed(1) + '" height="26" rx="8" fill="' + (on ? GREEN : '#FFFFFF') + '" stroke="' + col + '" stroke-width="' + (own ? 1.6 : 1.1) + '"/>'
        + '<text x="' + x.toFixed(1) + '" y="' + (y + 4.8).toFixed(1) + '" text-anchor="middle" font-size="13.5" font-weight="700" fill="' + (on ? '#FFFFFF' : own ? GREEN : own === false ? GOLD : INK2) + '">' + esc(t) + '</text></g>';
    };
    if (!o.small) s += small(X(span / 2), 15, 'REAR \u00b7 high side') + small(X(span / 2), H - 7, 'FRONT \u00b7 low side');
    // the rafters, front to rear, as thin bars: the frames stand parallel
    for (const u of us) s += '<rect x="' + (X(u) - 2.5).toFixed(1) + '" y="' + yB.toFixed(1) + '" width="5" height="' + (yF - yB).toFixed(1) + '" fill="#D5DADF"/>';
    // the diagonals
    c.bays.forEach((b, i) => {
      const on = act('d' + i), col = on ? GREEN : b.agrees === false ? GOLD : '#9AA2AA';
      s += '<path d="M' + X(us[i]).toFixed(1) + ',' + yF.toFixed(1) + 'L' + X(us[i + 1]).toFixed(1) + ',' + yB.toFixed(1) + '" stroke="' + col + '" stroke-width="' + (on ? 2 : 1.2) + '" stroke-dasharray="5 4" fill="none"/>';
    });
    // the columns and their names
    us.forEach((u, i) => {
      for (const [y, nm, dy] of [[yF, 'F' + (i + 1), 21], [yB, 'R' + (i + 1), -12]]) {
        s += '<rect x="' + (X(u) - 7).toFixed(1) + '" y="' + (y - 7).toFixed(1) + '" width="14" height="14" rx="2.5" fill="#59616A"/>';
        s += '<text x="' + X(u).toFixed(1) + '" y="' + (y + dy).toFixed(1) + '" text-anchor="middle" font-size="12.5" font-weight="700" fill="' + INK2 + '">' + nm + '</text>';
      }
    });
    c.bays.forEach((b, i) => {
      const mx = (X(us[i]) + X(us[i + 1])) / 2, my = (yF + yB) / 2, wide = (X(us[i + 1]) - X(us[i])) > 74;
      // its line passes behind the word: a white edge round the letters keeps it readable
      if (wide) s += small(mx, my - 18, 'Diagonal').replace('<text ', '<text stroke="#FFFFFF" stroke-width="5" stroke-linejoin="round" paint-order="stroke" ');
      s += box(mx, my, n0(b.diag), 'd' + i, act('d' + i), b.agrees === false ? false : null);
      if (b.meas) s += small(mx, my + 25, 'measured ' + n0(b.meas));
    });
    // the frame span, on the left
    const xl = X(0) - 24;
    s += lineDim(xl, yF, xl, yB, act('fb'));
    s += small(xl - 38, (yF + yB) / 2 - 19, 'Frame span') + box(xl - 38, (yF + yB) / 2, n0(c.fb), 'fb', act('fb'), true);
    // the bay spacing under each bay
    c.bays.forEach((b, i) => { const y = yF + 32, mx = (X(us[i]) + X(us[i + 1])) / 2; s += lineDim(X(us[i]) + 3, y, X(us[i + 1]) - 3, y, act('ff' + i)) + box(mx, y, n0(b.ff), 'ff' + i, act('ff' + i), true) + small(mx, y + 25, c.bays.length > 3 ? 'Bay ' + (i + 1) : 'Bay spacing'); });
    return s + '</svg>';
  };

  /* the frame from the side; g: RP.kit.geom of a set of the kit; o.active: a letter */
  A.frame = function (kit, g, o) {
    o = o || {};
    const f = kit.frame, W = o.w || 372, H = o.h || 262, id = 'fa' + ++uid, cw = (f.colW || 150) / 2;
    const pts = [[g.vF - 300, 0], [g.vB + 300, 0], [g.vF, g.colTopF], [g.vB, g.colTopB], g.at(0, -f.rafterDeep), g.at(f.rafter, f.hat.h + 40), g.at(g.lo, f.hat.h + 40), g.at(g.hi, f.hat.h + 40)];
    const xs = pts.map((q) => q[0]), ys = pts.map((q) => q[1]);
    const bx = [Math.min(...xs), Math.max(...xs)], by = [Math.min(...ys, 0), Math.max(...ys)];
    const mL = 46, mR = 64, mT = 34, mB = 58;
    const k = Math.min((W - mL - mR) / (bx[1] - bx[0]), (H - mT - mB) / (by[1] - by[0]));
    const X = (v) => mL + (v - bx[0]) * k, Y = (z) => H - mB - (z - by[0]) * k;
    const P2 = (q) => X(q[0]).toFixed(1) + ',' + Y(q[1]).toFixed(1);
    const poly = (list, fill, stroke, sw, extra) => '<path d="M' + list.map(P2).join('L') + 'Z" fill="' + fill + '" stroke="' + (stroke || 'none') + '" stroke-width="' + (sw || 1) + '"' + (extra || '') + '/>';
    const L = (p, q, col, sw) => '<path d="M' + P2(p) + 'L' + P2(q) + '" stroke="' + col + '" stroke-width="' + (sw || 1) + '" fill="none"/>';
    const act = (x) => o.active === x;
    let s = head(W, H, id);
    s += '<rect x="' + (X(bx[0]) - 6) + '" y="' + Y(0) + '" width="' + (X(bx[1]) - X(bx[0]) + 12) + '" height="7" fill="#D9D4CB"/>';
    const cv = g.civil, cwb = cv.w / 2, lift = g.lift || 0;
    for (const [v, top, key] of [[g.vF, g.colTopF, 'a'], [g.vB, g.colTopB, 'b']]) {
      if (cv.h > 0) s += poly([[v - cwb, 0], [v + cwb, 0], [v + cwb, cv.h], [v - cwb, cv.h]], '#EDEBE6', '#B9B4AA', 0.9, lift ? '' : ' stroke-dasharray="3 2"');
      s += poly([[v - f.plate[0] / 2, lift], [v + f.plate[0] / 2, lift], [v + f.plate[0] / 2, lift + 18], [v - f.plate[0] / 2, lift + 18]], '#9BA3AA');
      s += poly([[v - cw, lift + 18], [v + cw, lift + 18], [v + cw, top], [v - cw, top]], act(key) ? '#CFE7D1' : '#C9CFD5', act(key) ? GREEN : '#6A7178', act(key) ? 1.8 : 0.9);
    }
    s += poly([g.at(0, 0), g.at(f.rafter, 0), g.at(f.rafter, -f.rafterDeep), g.at(0, -f.rafterDeep)], act('d') || act('e') || act('f') ? '#CFE7D1' : '#BFC6CD', act('d') || act('e') || act('f') ? GREEN : '#6A7178', act('d') || act('e') ? 1.6 : 0.9);
    const hw = (f.hat.top || 40) / 2 + 4;
    f.E.forEach((e) => { s += poly([g.at(e - hw, 0), g.at(e + hw, 0), g.at(e + hw * 0.6, f.hat.h), g.at(e - hw * 0.6, f.hat.h)], act('p') ? '#B9DDBC' : '#AEB6BE', act('p') ? GREEN : '#5C636A', act('p') ? 1.4 : 0.7); });
    const T = g.panel.T || 35, glass = (a, b) => poly([g.at(a, f.hat.h), g.at(b, f.hat.h), g.at(b, f.hat.h + T), g.at(a, f.hat.h + T)], '#2C3E5C', '#C9CED3', 0.8, ' fill-opacity="0.9"');
    s += glass(g.lo, g.lo + g.panel.L) + glass(g.hi - g.panel.L, g.hi);
    if (kit.sideKind !== 'none') {
      const sb0 = [g.vB, g.colTopB - f.side.colDown], sb1 = g.at(f.D + f.A / g.cos - f.side.rafterBack, -f.rafterDeep);
      s += L(sb0, sb1, act('h') ? GREEN : '#7A828A', act('h') ? 3 : 2.2);
    }
    const dim = (p, q, key, label, side, gold) => {
      const on = act(key), col = gold ? GOLD : on ? GREEN : INK3;
      const x0 = X(p[0]), y0 = Y(p[1]), x1 = X(q[0]), y1 = Y(q[1]);
      let t = '<path d="M' + x0.toFixed(1) + ',' + y0.toFixed(1) + 'L' + x1.toFixed(1) + ',' + y1.toFixed(1) + '" stroke="' + col + '" stroke-width="' + (on ? 2 : 1.1) + '" fill="none" marker-start="url(#' + id + ')" marker-end="url(#' + id + ')"/>';
      const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, tw = label.length * 6.9 + 14;
      const lx = side === 'l' ? mx - tw - 6 : side === 'r' ? mx + 6 : mx - tw / 2, ly = side === 'b' ? my + 6 : side === 't' ? my - 28 : my - 11;
      t += on ? '<rect x="' + lx.toFixed(1) + '" y="' + ly.toFixed(1) + '" width="' + tw.toFixed(1) + '" height="21" rx="10.5" fill="' + GREEN + '"/><text x="' + (lx + tw / 2).toFixed(1) + '" y="' + (ly + 14.5).toFixed(1) + '" text-anchor="middle" font-size="12.5" font-weight="700" fill="#fff">' + esc(label) + '</text>'
        : '<text x="' + (lx + tw / 2).toFixed(1) + '" y="' + (ly + 14.5).toFixed(1) + '" text-anchor="middle" font-size="12.5" font-weight="600" fill="' + col + '">' + esc(label) + '</text>';
      return t;
    };
    const ext = (p, q) => '<path d="M' + P2(p) + 'L' + P2(q) + '" stroke="#D2D2D7" stroke-width="0.8" stroke-dasharray="3 2"/>';
    const xa = g.vF - 420, xb = g.vB + 380;
    s += ext([g.vF - 40, g.colTopF], [xa - 40, g.colTopF]) + dim([xa, lift + 18], [xa, g.colTopF], 'a', 'a ' + n0(g.colF), 'l');
    s += ext([g.vB + 40, g.colTopB], [xb + 40, g.colTopB]) + dim([xb, lift + 18], [xb, g.colTopB], 'b', 'b ' + n0(g.colB), 'r');
    s += ext([g.vF, 0], [g.vF, -330]) + ext([g.vB, 0], [g.vB, -330]) + dim([g.vF, -300], [g.vB, -300], 'c', 'c ' + n0(f.A), 'b');
    const up = f.hat.h + T + 260, r0 = g.at(0, up), r1 = g.at(f.rafter, up);
    s += ext(g.at(0, 0), r0) + ext(g.at(f.rafter, 0), r1) + dim(r0, r1, 'd', 'd ' + n0(f.rafter), 't');
    const e0 = g.at(0, -f.rafterDeep - 200), e1 = g.at(f.D, -f.rafterDeep - 200);
    s += dim(e0, e1, 'e', 'e ' + n0(f.D), 'l');
    const tx = X(g.at(0, 0)[0]), ty = Y(g.at(0, 0)[1]);
    s += '<path d="M' + (tx + 44) + ',' + ty + ' A44,44 0 0,0 ' + (tx + 44 * Math.cos(g.th)).toFixed(1) + ',' + (ty - 44 * Math.sin(g.th)).toFixed(1) + '" stroke="' + GOLD + '" stroke-width="1.4" fill="none"/>';
    s += '<path d="M' + tx + ',' + ty + 'L' + (tx + 112) + ',' + ty + '" stroke="' + GOLD + '" stroke-width="1" stroke-dasharray="2 2"/>';
    s += '<text x="' + (tx + 64) + '" y="' + (ty + 16) + '" font-size="12.5" font-weight="700" fill="' + GOLD + '">tilt ' + g.tiltDeg.toFixed(1) + '°</text>';
    return s + '</svg>';
  };

  /* a set from above: frames, bays, purlin pieces with their lap, rear bracing */
  A.set = function (kit, g, key, o) {
    o = o || {};
    const z = K.sizeOf(kit, key), f = kit.frame, W = o.w || 372, H = o.h || 300, id = 'ta' + ++uid;
    const PL = g.panel.L;
    const vs = [g.at(0, 0)[0], g.at(f.rafter, 0)[0], g.at(g.lo, f.hat.h)[0], g.at(g.hi, f.hat.h)[0], g.vF, g.vB];
    const v0 = Math.min(...vs), v1 = Math.max(...vs);
    const glassW = g.glassW, u0 = -Math.max(g.line, glassW) / 2, u1 = -u0;
    const mL = 20, mR = 20, mT = 52, mB = 56;
    const k = Math.min((W - mL - mR) / (u1 - u0), (H - mT - mB) / (v1 - v0));
    const X = (u) => mL + (W - mL - mR - (u1 - u0) * k) / 2 + (u - u0) * k, Y = (v) => mT + (v1 - v) * k;
    const act = (x) => o.active === x;
    let s = head(W, H, id);
    const pw = g.panel.W, gx = kit.panelGapX;
    for (const [a, b] of [[g.lo, g.lo + PL], [g.hi - PL, g.hi]]) {
      const va = g.at(a, f.hat.h)[0], vb = g.at(b, f.hat.h)[0];
      for (let i = 0; i < g.cols; i++) { const ua = -glassW / 2 + i * (pw + gx); s += '<rect x="' + X(ua).toFixed(1) + '" y="' + Y(vb).toFixed(1) + '" width="' + (pw * k).toFixed(1) + '" height="' + ((vb - va) * k).toFixed(1) + '" fill="#E3EAF4" stroke="#B5C4DA" stroke-width="0.8"/>'; }
    }
    const ra = g.at(0, 0)[0], rb = g.at(f.rafter, 0)[0];
    g.us.forEach((u) => {
      s += '<rect x="' + (X(u) - 3.5).toFixed(1) + '" y="' + Y(rb).toFixed(1) + '" width="7" height="' + ((rb - ra) * k).toFixed(1) + '" fill="#A9B1B9" stroke="#6A7178" stroke-width="0.6"/>';
      for (const v of [g.vF, g.vB]) s += '<rect x="' + (X(u) - 6).toFixed(1) + '" y="' + (Y(v) - 6).toFixed(1) + '" width="12" height="12" rx="2" fill="#59616A"/>';
    });
    f.E.forEach((e) => {
      const v = g.at(e, 0)[0];
      let ua = -g.line / 2;
      z.purlin.forEach((len, j) => {
        const on = act('purlin') || act('piece' + j), y = Y(v) + (j % 2 ? -1.6 : 1.6);
        s += '<rect x="' + X(ua).toFixed(1) + '" y="' + (y - 3).toFixed(1) + '" width="' + (len * k).toFixed(1) + '" height="6" rx="1.5" fill="' + (on ? '#8FCB94' : j % 2 ? '#BFC6CD' : '#D3D8DD') + '" stroke="' + (on ? GREEN : '#7C848C') + '" stroke-width="' + (on ? 1.2 : 0.7) + '"/>';
        ua += len - kit.lap;
      });
    });
    if (kit.rearKind !== 'none') for (let i = 0; i + 1 < g.us.length; i++) {
      if (!(K.baysOf(z)[i] || {}).rear) continue;
      const y = Y(g.vB) - 13;
      s += '<path d="M' + X(g.us[i]).toFixed(1) + ',' + (y + 5) + 'L' + X(g.us[i + 1]).toFixed(1) + ',' + (y - 5) + (kit.rearKind === 'cross' ? 'M' + X(g.us[i]).toFixed(1) + ',' + (y - 5) + 'L' + X(g.us[i + 1]).toFixed(1) + ',' + (y + 5) : '') + '" stroke="' + (act('rear') ? GREEN : '#7A828A') + '" stroke-width="' + (act('rear') ? 3 : 2.2) + '"/>';
    }
    const dimH = (ua, ub, y, label, on, below) => {
      const col = on ? GREEN : INK3;
      let t = '<path d="M' + X(ua).toFixed(1) + ',' + y + 'L' + X(ub).toFixed(1) + ',' + y + '" stroke="' + col + '" stroke-width="' + (on ? 2 : 1.1) + '" marker-start="url(#' + id + ')" marker-end="url(#' + id + ')" fill="none"/>';
      const mx = (X(ua) + X(ub)) / 2, tw = label.length * 6.8 + 14, ly = below ? y + 6 : y - 27;
      t += on ? '<rect x="' + (mx - tw / 2).toFixed(1) + '" y="' + ly + '" width="' + tw.toFixed(1) + '" height="21" rx="10.5" fill="' + GREEN + '"/><text x="' + mx.toFixed(1) + '" y="' + (ly + 14.5) + '" text-anchor="middle" font-size="12.5" font-weight="700" fill="#fff">' + esc(label) + '</text>'
        : '<text x="' + mx.toFixed(1) + '" y="' + (ly + 14.5) + '" text-anchor="middle" font-size="12.5" font-weight="600" fill="' + col + '">' + esc(label) + '</text>';
      return t;
    };
    const yb = Math.max(Y(g.vF), Y(Math.min(ra, g.at(g.lo, 0)[0]))) + 20;
    for (let i = 0; i + 1 < g.us.length; i++) s += dimH(g.us[i], g.us[i + 1], yb, (z.J.length > 1 ? 'Bay ' + (i + 1) + ' · ' : 'Bay · ') + n0(z.J[i]), act('bay' + i), true);
    let ua = -g.line / 2;
    const yp = mT - 14;
    z.purlin.forEach((len, j) => { s += dimH(ua + (j ? kit.lap : 0), ua + len - (j < z.purlin.length - 1 ? kit.lap / 2 : 0), yp, (z.purlin.length > 1 ? 'Piece ' + (j + 1) + ' · ' : 'Purlin · ') + n0(len), act('piece' + j), false); ua += len - kit.lap; });
    return s + '</svg>';
  };

  /* the purlin pieces of one line, side view, with their holes: the rafter bolts at each frame, the panel bolts
     for the width they are punched for, the lap where two pieces are bolted one over the other. h: RP.types.holesOf */
  A.pieces = function (h, o) {
    o = o || {};
    const W = o.w || 372, id = 'pa' + ++uid, n = h.pieces.length, H = 74 + n * 46;
    const mL = 14, mR = 14, k = (W - mL - mR) / h.line, X = (u) => mL + u * k;
    let s = head(W, H, id);
    // frames: dashed lines across the pieces
    h.frames.forEach((u, i) => { s += '<path d="M' + X(u).toFixed(1) + ',14V' + (H - 30) + '" stroke="#C9CDD2" stroke-width="1" stroke-dasharray="3 3"/><text x="' + X(u).toFixed(1) + '" y="11" text-anchor="middle" font-size="12.5" font-weight="600" fill="' + INK2 + '">Frame ' + (i + 1) + '</text>'; });
    // the lap, shaded
    for (const [a, b] of h.laps) s += '<rect x="' + X(a).toFixed(1) + '" y="18" width="' + ((b - a) * k).toFixed(1) + '" height="' + (n * 46 + 4) + '" fill="#FFF1CC"/>';
    h.pieces.forEach((p, j) => {
      const y = 24 + j * 46;
      s += '<rect x="' + X(p.a).toFixed(1) + '" y="' + y + '" width="' + ((p.b - p.a) * k).toFixed(1) + '" height="16" rx="2" fill="' + (j % 2 ? '#C3CAD1' : '#D5DADF') + '" stroke="#6E767E" stroke-width="0.8"/>';
      for (const u of h.rafters) if (u > p.a + 1 && u < p.b - 1) s += '<circle cx="' + X(u).toFixed(1) + '" cy="' + (y + 8) + '" r="3.6" fill="#2F353B"/>';
      for (const u of p.holes || h.panels.filter((x) => x > p.a + 1 && x < p.b - 1)) s += '<rect x="' + (X(u) - 1).toFixed(1) + '" y="' + (y + 3) + '" width="2" height="10" rx="1" fill="' + GREEN + '"/>';
      // 6.13.0: a hole measured on the piece missing where a panel of that width is bolted: a red mark
      for (const u of p.miss || []) s += '<rect x="' + (X(u) - 2).toFixed(1) + '" y="' + (y + 1) + '" width="4" height="14" rx="1.5" fill="none" stroke="#C4261D" stroke-width="1.4"/>';
      s += '<text x="' + (X(p.a) + 4).toFixed(1) + '" y="' + (y + 30) + '" font-size="12.5" font-weight="600" fill="' + INK2 + '">' + (n > 1 ? 'Piece ' + (j + 1) + ' · ' : '') + n0(p.b - p.a) + (p.measured ? ' · holes measured' : '') + '</text>';
    });
    const yl = H - 18;
    s += '<circle cx="' + (mL + 4) + '" cy="' + yl + '" r="3.6" fill="#2F353B"/><text x="' + (mL + 12) + '" y="' + (yl + 4) + '" font-size="12.5" fill="' + INK2 + '">Rafter bolts</text>';
    s += '<rect x="' + (mL + 101) + '" y="' + (yl - 5) + '" width="2" height="10" rx="1" fill="' + GREEN + '"/><text x="' + (mL + 110) + '" y="' + (yl + 4) + '" font-size="12.5" fill="' + INK2 + '">Panel bolts, ' + n0(h.W) + ' wide</text>';
    if (h.laps.length) s += '<rect x="' + (mL + 236) + '" y="' + (yl - 6) + '" width="12" height="12" fill="#FFF1CC" stroke="#E5C97A" stroke-width="0.8"/><text x="' + (mL + 252) + '" y="' + (yl + 4) + '" font-size="12.5" fill="' + INK2 + '">Lap</text>';
    return s + '</svg>';
  };

  /* small drawings for the questions */
  A.icons = {
    side: '<svg width="76" height="58" viewBox="0 0 76 58"><rect x="34" y="14" width="10" height="40" fill="#B7BEC5" stroke="#5E656C"/><path d="M6 30L70 8" stroke="#8D959D" stroke-width="9"/><circle cx="39" cy="20" r="2.2" fill="#2E2E2E"/><circle cx="39" cy="27" r="2.2" fill="#2E2E2E"/></svg>',
    cap: '<svg width="76" height="58" viewBox="0 0 76 58"><rect x="33" y="22" width="10" height="32" fill="#B7BEC5" stroke="#5E656C"/><rect x="27" y="19" width="22" height="4" fill="#5E656C"/><path d="M6 25L70 4" stroke="#8D959D" stroke-width="9"/></svg>',
    roof: '<svg width="76" height="58" viewBox="0 0 76 58"><rect x="0" y="52" width="76" height="6" fill="#D9D4CB"/><rect x="22" y="30" width="32" height="22" fill="#ECEAE5" stroke="#A8A196" stroke-dasharray="3 2"/><rect x="28" y="49" width="20" height="3" fill="#5E656C"/><rect x="33" y="6" width="10" height="43" fill="#B7BEC5" stroke="#5E656C"/></svg>',
    pedestal: '<svg width="76" height="58" viewBox="0 0 76 58"><rect x="0" y="52" width="76" height="6" fill="#D9D4CB"/><rect x="22" y="32" width="32" height="20" fill="#ECEAE5" stroke="#A8A196"/><rect x="28" y="29" width="20" height="3" fill="#5E656C"/><circle cx="31" cy="27.5" r="1.6" fill="#2E2E2E"/><circle cx="45" cy="27.5" r="1.6" fill="#2E2E2E"/><rect x="33" y="2" width="10" height="27" fill="#B7BEC5" stroke="#5E656C"/></svg>',
    one: '<svg width="76" height="58" viewBox="0 0 76 58"><rect x="8" y="6" width="8" height="48" fill="#B7BEC5" stroke="#5E656C"/><rect x="60" y="6" width="8" height="48" fill="#B7BEC5" stroke="#5E656C"/><path d="M16 12L60 46" stroke="#7A828A" stroke-width="4"/></svg>',
    cross: '<svg width="76" height="58" viewBox="0 0 76 58"><rect x="8" y="6" width="8" height="48" fill="#B7BEC5" stroke="#5E656C"/><rect x="60" y="6" width="8" height="48" fill="#B7BEC5" stroke="#5E656C"/><path d="M16 12L60 46M16 46L60 12" stroke="#7A828A" stroke-width="4"/></svg>',
    none: '<svg width="76" height="58" viewBox="0 0 76 58"><rect x="8" y="6" width="8" height="48" fill="#B7BEC5" stroke="#5E656C"/><rect x="60" y="6" width="8" height="48" fill="#B7BEC5" stroke="#5E656C"/></svg>',
    bolts: '<svg width="76" height="58" viewBox="0 0 76 58"><rect x="0" y="34" width="76" height="9" fill="#AEB6BE" stroke="#5E656C"/><rect x="4" y="22" width="32" height="12" fill="#2C3E5C"/><rect x="40" y="22" width="32" height="12" fill="#2C3E5C"/><rect x="30" y="22" width="6" height="12" fill="#C9CED3"/><rect x="40" y="22" width="6" height="12" fill="#C9CED3"/><path d="M33 19v24M43 19v24" stroke="#1F1F1F" stroke-width="2"/></svg>',
    clamps: '<svg width="76" height="58" viewBox="0 0 76 58"><rect x="0" y="34" width="76" height="9" fill="#AEB6BE" stroke="#5E656C"/><rect x="4" y="22" width="30" height="12" fill="#2C3E5C"/><rect x="42" y="22" width="30" height="12" fill="#2C3E5C"/><path d="M29 19h18v4h-3v11h-12V23h-3z" fill="#D9DDE1" stroke="#5E656C"/><path d="M38 14v20" stroke="#1F1F1F" stroke-width="2"/></svg>',
    one4: '<svg width="76" height="58" viewBox="0 0 76 58"><path d="M6 40L70 16" stroke="#8D959D" stroke-width="6"/><path d="M14 31l8 6M30 25l8 6M46 19l8 6M62 13l8 6" stroke="#C4261D" stroke-width="4"/></svg>',
    each4: '<svg width="76" height="58" viewBox="0 0 76 58"><path d="M6 40L70 16" stroke="#8D959D" stroke-width="6"/><path d="M14 31l8 6M30 25l8 6" stroke="#C4261D" stroke-width="4"/><path d="M46 19l8 6M62 13l8 6" stroke="#2E5FBF" stroke-width="4"/></svg>',
  };

  /* ---------- real-look pictures: a piece of the profile in its coating, drawn in 3D from its sizes ---------- */
  let R = null;
  const cache = new Map();
  function renderer() {
    if (R) return R;
    const T3 = root.THREE;
    if (!T3) return null;
    let r;
    try { r = new T3.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); } catch (e) { return null; }
    r.setPixelRatio(2);
    r.outputColorSpace = T3.SRGBColorSpace;
    if (T3.NeutralToneMapping != null) r.toneMapping = T3.NeutralToneMapping;
    const envScene = new T3.Scene();
    envScene.add(new T3.Mesh(new T3.SphereGeometry(50, 32, 16), new T3.ShaderMaterial({ side: T3.BackSide, uniforms: {}, vertexShader: 'varying vec3 p; void main(){ p = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }', fragmentShader: 'varying vec3 p; void main(){ float y = p.y; vec3 top = vec3(0.36,0.52,0.80); vec3 hor = vec3(0.93,0.95,0.97); vec3 gnd = vec3(0.45,0.43,0.40); vec3 c = y > 0.0 ? mix(hor, top, pow(y, 0.7)) : mix(hor, gnd, pow(-y, 0.5)); gl_FragColor = vec4(c * 1.1, 1.0); }' })));
    const pm = new T3.PMREMGenerator(r);
    R = { r, env: pm.fromScene(envScene, 0.02).texture, T3, tex: {} };
    return R;
  }
  function zincTex(kind) {
    const T3 = R.T3;
    if (R.tex[kind]) return R.tex[kind];
    const c = document.createElement('canvas'); c.width = c.height = 256;
    const x = c.getContext('2d');
    x.fillStyle = '#ECECEC'; x.fillRect(0, 0, 256, 256);
    const n = kind === 'hdg' ? 90 : kind === 'galvalume' ? 300 : kind === 'pregi' ? 160 : 0, rr = kind === 'hdg' ? 16 : kind === 'galvalume' ? 7 : 10, amp = kind === 'hdg' ? 34 : 20;
    let seed = 7;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < n; i++) {
      const cx = rnd() * 256, cy = rnd() * 256, q = rr * (0.5 + rnd()), v = Math.round(226 + (rnd() - 0.5) * amp), k = 5 + Math.floor(rnd() * 3);
      x.fillStyle = 'rgb(' + v + ',' + v + ',' + v + ')'; x.beginPath();
      for (let j = 0; j < k; j++) { const a = (j / k) * Math.PI * 2 + rnd(), e = q * (0.6 + rnd() * 0.5); x.lineTo(cx + Math.cos(a) * e, cy + Math.sin(a) * e); }
      x.fill();
    }
    const t = new T3.CanvasTexture(c); t.wrapS = t.wrapT = T3.RepeatWrapping; t.colorSpace = T3.SRGBColorSpace;
    return (R.tex[kind] = t);
  }
  const COAT = { hdg: ['#DCE1E6', 0.42, 0.38], zam: ['#8C949B', 0.38, 0.48], galvalume: ['#D5DADE', 0.4, 0.44], pregi: ['#E4E8EC', 0.48, 0.3], alu: ['#E6E9EC', 0.35, 0.32], paint: ['#5F6B73', 0.05, 0.6] };
  /* a data URL, or '' where the phone has no 3D for it */
  A.picture = function (kind, d, coat, o) {
    o = o || {};
    const w = o.w || 240, hh = o.h || 150, key = [kind, JSON.stringify(d), coat, w, hh].join('|');
    if (cache.has(key)) return cache.get(key);
    const ctx = renderer();
    if (!ctx || PF.problems(kind, d).length) return '';
    const { r, env, T3 } = ctx;
    r.setSize(w, hh, false);
    const sc = new T3.Scene(); sc.environment = env;
    const rings = PF.rings(kind, d), sh = new T3.Shape(rings[0].map((q) => new T3.Vector2(q[0], q[1])));
    for (const hole of rings.slice(1)) sh.holes.push(new T3.Path(hole.map((q) => new T3.Vector2(q[0], q[1]))));
    const xs = rings[0].map((q) => q[0]), ys = rings[0].map((q) => q[1]);
    const size0 = Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys), 30);
    const len = Math.max(size0 * 2.4, 110);
    const g = new T3.ExtrudeGeometry(sh, { depth: len, bevelEnabled: false, curveSegments: 1 });
    g.translate(-(Math.min(...xs) + Math.max(...xs)) / 2, -(Math.min(...ys) + Math.max(...ys)) / 2, -len / 2);
    const pos = g.attributes.position, uv = g.attributes.uv;
    for (let i = 0; i < pos.count; i++) uv.setXY(i, (pos.getZ(i) + pos.getX(i)) / 120, (pos.getY(i) + pos.getX(i) * 0.3) / 120);
    const c = COAT[coat] || COAT.hdg;
    const m = new T3.MeshStandardMaterial({ color: c[0], metalness: c[1], roughness: c[2], envMapIntensity: 1.05 });
    if (['hdg', 'galvalume', 'pregi'].includes(coat)) m.map = zincTex(coat);
    const mesh = new T3.Mesh(g, m);
    mesh.rotation.set(0.36, -0.82, 0);
    sc.add(mesh);
    const eg = new T3.EdgesGeometry(g, 35), el = new T3.LineSegments(eg, new T3.LineBasicMaterial({ color: 0x3f454b, transparent: true, opacity: 0.3 }));
    el.rotation.copy(mesh.rotation); sc.add(el);
    sc.add(new T3.HemisphereLight(0xf3f7ff, 0x8a8378, 1.6));
    const sun = new T3.DirectionalLight(0xfff4e2, 2.5); sun.position.set(-260, 420, 520); sc.add(sun);
    const fill = new T3.DirectionalLight(0xdfe8ff, 0.8); fill.position.set(400, 120, 300); sc.add(fill);
    const cam = new T3.PerspectiveCamera(26, w / hh, 1, 60000);
    mesh.updateMatrixWorld(true);
    const bb = new T3.Box3().setFromObject(mesh), cen = bb.getCenter(new T3.Vector3()), sz = bb.getSize(new T3.Vector3());
    const fitH = sz.y / 2 / Math.tan((13 * Math.PI) / 180), fitW = sz.x / 2 / Math.tan((13 * Math.PI) / 180) / (w / hh);
    cam.position.set(cen.x, cen.y, cen.z + Math.max(fitH, fitW) * 1.1 + sz.z / 2); cam.lookAt(cen);
    r.render(sc, cam);
    const url = r.domElement.toDataURL('image/png');
    g.dispose(); eg.dispose(); m.dispose();
    cache.set(key, url);
    return url;
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);

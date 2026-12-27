/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved.
   Developed by Shravan Chaudhary for ST Green Energy, Agra. Proprietary software:
   not for copying or redistribution without his written permission. */
/* 6.17.3, Training (the ninth paper, docs/solar-training-proposal.md, section 5; boards 12 and 13): one screen with
   two lists, in Home's menu and in a plan's menu, in place of How to use and Sample site. Sample plans: nine, in three
   levels of three (engine/training.js builds them, training-data.js holds what the engine gives for each); a plan
   opens unsaved with its brief: Site, Design, Exercises. Guides: six, each one screen with its drawing.
   The drawings of the guides are drawn here, on a sheet of paper, never a photo (taken over from How to use, the file
   guide.js of 6.14.3 to 6.17.2, with their labels put into the standard for words). */
(function (root) {
  const RP = root.RP, A = RP.app, PL = RP.plan, TR = RP.training, U = RP.units, R = RP.report, G = RP.geo;
  // 7.0.0: a sample goes by the company's rules of today, not by those kept for the older plans of this phone (plan.rules)
  const fresh = (p) => PL.pin(p, A.S, true), sample = (id) => fresh(TR.build(id, A.S));
  const { h, sheet } = RP.ui;
  const T = (RP.trainui = {});
  const bold = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');

  /* ---------- the drawings ---------- */
  const PAPER = '#FBFBF8', INK = '#1C1C1E', INK2 = '#5A5A60', RED = '#C4261D', BLUE = '#1F5FBF', GREEN = '#2E7D32', GOLD = '#B7791F', WALL = '#ECEBE4';
  function pen(W, H) {
    const cv = document.createElement('canvas');
    cv.width = W; cv.height = H;
    const c = cv.getContext('2d');
    c.fillStyle = PAPER; c.fillRect(0, 0, W, H);
    const F = (w, px) => w + ' ' + px + 'px Inter, system-ui, sans-serif';
    const t = (str, x, y, o) => { o = o || {}; c.font = F(o.w || 500, o.px || 18); c.fillStyle = o.c || INK; c.textAlign = o.al || 'left'; c.textBaseline = o.bl || 'middle'; c.fillText(str, x, y); return c.measureText(str).width; };
    const stroke = (o) => { c.strokeStyle = o.c || INK; c.lineWidth = o.lw || 2; c.setLineDash(o.dash || []); c.stroke(); c.setLineDash([]); };
    const line = (a, b, o) => { o = o || {}; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); stroke(o); };
    const poly = (pts, o) => { o = o || {}; c.beginPath(); pts.forEach((q, i) => (i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]))); c.closePath(); if (o.fill) { c.fillStyle = o.fill; c.fill(); } if (o.c) stroke(o); };
    const rect = (x, y, w, h, o) => poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], o);
    const circ = (x, y, r, o) => { o = o || {}; c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); if (o.fill) { c.fillStyle = o.fill; c.fill(); } if (o.c) stroke(o); };
    const head = (a, b, o) => { o = o || {}; const g = Math.atan2(b[1] - a[1], b[0] - a[0]), k = o.s || 11; poly([b, [b[0] - k * Math.cos(g - 0.42), b[1] - k * Math.sin(g - 0.42)], [b[0] - k * Math.cos(g + 0.42), b[1] - k * Math.sin(g + 0.42)]], { fill: o.c || INK }); };
    const arrow = (a, b, o) => { line(a, b, o); head(a, b, o || {}); };
    // words on a band of paper, so a line under them does not cross them
    const tag = (str, x, y, o) => { o = o || {}; c.font = F(o.w || 600, o.px || 15); const tw = c.measureText(str).width, al = o.al || 'center', x0 = al === 'center' ? x - tw / 2 : al === 'right' ? x - tw : x; c.fillStyle = PAPER; c.fillRect(x0 - 4, y - (o.px || 15) * 0.72, tw + 8, (o.px || 15) * 1.44); t(str, x, y + 1, Object.assign({ w: 600, px: 15 }, o, { al })); };
    // a dimension: heads at both ends, its words in the middle
    const dim = (a, b, str, o) => { o = o || {}; const cc = o.c || INK; line(a, b, { c: cc, lw: 1.6 }); head(b, a, { c: cc, s: 9 }); head(a, b, { c: cc, s: 9 }); if (str) tag(str, (a[0] + b[0]) / 2 + (o.dx || 0), (a[1] + b[1]) / 2 + (o.dy || 0), { c: cc, px: o.px || 15 }); };
    // a numbered mark, as the steps of the guide
    const num = (n, x, y) => { circ(x, y, 15, { fill: GREEN }); t(String(n), x, y + 1, { w: 700, px: 17, c: '#FFFFFF', al: 'center' }); };
    const north = (x, y) => { c.save(); c.translate(x, y); c.beginPath(); c.moveTo(0, -26); c.lineTo(10, 7); c.lineTo(0, 1); c.lineTo(-10, 7); c.closePath(); c.fillStyle = RED; c.fill(); c.restore(); t('N', x, y - 42, { w: 700, px: 18, al: 'center' }); };
    return { cv, c, t, line, poly, rect, circ, head, arrow, tag, dim, num, north };
  }
  const png = (cv) => { try { return cv.toDataURL('image/png'); } catch (e) { return null; } };

  /* the drawing: our house from above, the middle of the roof where one stands, a tower off a corner
     (measured from the corner) and a tree in front of a wall (measured square to the wall) */
  function measureFig(W, H) {
    const cv = document.createElement('canvas');
    cv.width = W; cv.height = H;
    const c = cv.getContext('2d');
    const F = (w, px) => w + ' ' + px + 'px Inter, system-ui, sans-serif';
    const t = (s, x, y, o) => { o = o || {}; c.font = F(o.w || 500, o.px || 19); c.fillStyle = o.c || '#1C1C1E'; c.textAlign = o.al || 'left'; c.textBaseline = 'middle'; c.fillText(s, x, y); };
    const line = (a, b, o) => { c.strokeStyle = o.c; c.lineWidth = o.lw || 3; c.setLineDash(o.dash || []); c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); c.setLineDash([]); };
    // the compass bearing of a point from another, north up the page
    const brg = (a, b) => { const d = Math.round(((Math.atan2(b[0] - a[0], a[1] - b[1]) * 180) / Math.PI + 360) % 360); return d + '° ' + RP.sun.compass(d); };
    const RED = '#C4261D', BLUE = '#1F5FBF';
    c.fillStyle = '#FBFBF8'; c.fillRect(0, 0, W, H);
    // north, top left
    c.save(); c.translate(52, 78); c.beginPath(); c.moveTo(0, -30); c.lineTo(11, 8); c.lineTo(0, 1); c.lineTo(-11, 8); c.closePath(); c.fillStyle = RED; c.fill(); c.restore();
    t('N', 52, 30, { w: 700, px: 20, al: 'center' });
    // our house, its roof and the middle of the roof, where one stands
    const hx = 60, hy = 200, hw = 340, hh = 320, mid = [hx + hw / 2, hy + hh / 2];
    c.fillStyle = '#ECEBE4'; c.fillRect(hx, hy, hw, hh); c.strokeStyle = '#3A3A40'; c.lineWidth = 4; c.strokeRect(hx, hy, hw, hh);
    t('House', hx + 20, hy + 34, { w: 700, px: 21 });
    // a mobile tower off the far right corner: from the corner to its nearest leg
    const tw = [640, 74], ts = 46, corner = [hx + hw, hy], nearLeg = [tw[0] - ts / 2, tw[1] + ts / 2];
    c.strokeStyle = '#5A5A60'; c.lineWidth = 3; c.strokeRect(tw[0] - ts / 2, tw[1] - ts / 2, ts, ts);
    line([tw[0] - ts / 2, tw[1] - ts / 2], [tw[0] + ts / 2, tw[1] + ts / 2], { c: '#5A5A60', lw: 2 }); line([tw[0] + ts / 2, tw[1] - ts / 2], [tw[0] - ts / 2, tw[1] + ts / 2], { c: '#5A5A60', lw: 2 });
    t('Mobile tower', tw[0], tw[1] - ts / 2 - 18, { w: 700, px: 18, al: 'center' });
    line(mid, tw, { c: BLUE, lw: 2.5, dash: [9, 7] });
    line(corner, nearLeg, { c: RED, lw: 4 });
    t('Distance 18 m,', corner[0] - 8, 150, { w: 700, px: 18, c: RED, al: 'right' });
    t('from the corner', corner[0] - 8, 172, { px: 17, c: RED, al: 'right' });
    t('Direction ' + brg(mid, tw), 470, 262, { w: 700, px: 18, c: BLUE });
    // a tree in front of the front wall: square to the wall, to its trunk
    const tr = [mid[0] + 60, hy + hh + 160];
    c.beginPath(); c.arc(tr[0], tr[1], 44, 0, 7); c.fillStyle = 'rgba(76,145,65,.28)'; c.fill();
    c.beginPath(); c.arc(tr[0], tr[1], 8, 0, 7); c.fillStyle = '#6D4C2F'; c.fill();
    t('Tree', tr[0] + 58, tr[1] + 2, { w: 700, px: 18 });
    line(mid, tr, { c: BLUE, lw: 2.5, dash: [9, 7] });
    line([tr[0], hy + hh], [tr[0], tr[1] - 8], { c: RED, lw: 4 });
    t('Distance 6.5 m,', tr[0] + 16, hy + hh + 52, { w: 700, px: 18, c: RED });
    t('square to the wall', tr[0] + 16, hy + hh + 74, { px: 17, c: RED });
    t('Direction ' + brg(mid, tr), 60, hy + hh + 108, { w: 700, px: 18, c: BLUE });
    // the middle of the roof, drawn over the lines that start there, its words in the corner of the roof
    // with a leader to it
    line([hx + 92, hy + hh - 66], [mid[0] - 10, mid[1] + 10], { c: '#2E7D32', lw: 2 });
    c.beginPath(); c.arc(mid[0], mid[1], 11, 0, 7); c.fillStyle = '#2E7D32'; c.fill();
    t('Measuring position:', hx + 18, hy + hh - 46, { w: 700, px: 17, c: '#1B5E20' });
    t('centre of the roof', hx + 18, hy + hh - 24, { px: 16, c: '#1B5E20' });
    // the key
    line([34, H - 62], [74, H - 62], { c: RED, lw: 4 }); t('Distance: shortest gap from the wall or corner of the house to the nearest side', 86, H - 62, { px: 16, c: '#5A5A60' });
    line([34, H - 28], [74, H - 28], { c: BLUE, lw: 2.5, dash: [9, 7] }); t('Direction: from the centre of the roof, by the phone compass', 86, H - 28, { px: 16, c: '#5A5A60' });
    return cv;
  }

  /* Measure once: a roof from above with the order of the tape, 1 to 5 */
  function figOrder() {
    const P = pen(760, 800), { t, line, rect, circ, arrow, dim, num, north, tag } = P;
    north(64, 76);
    const X0 = 170, Y0 = 70, RW = 360, RH = 470, th = 12, x0 = X0 + th, y0 = Y0 + th, x1 = X0 + RW - th, y1 = Y0 + RH - th;
    rect(X0, Y0, RW, RH, { fill: WALL, c: '#3A3A40', lw: 3 });
    rect(x0, y0, RW - 2 * th, RH - 2 * th, { fill: '#FFFFFF', c: '#3A3A40', lw: 1.5 });
    t('FRONT', X0 + RW / 2, Y0 + RH + 26, { w: 700, px: 15, al: 'center', c: INK2 });
    t('Wall 1', X0 + RW / 2, y1 - 38, { px: 14, c: INK2, al: 'center' });
    t('Wall 2', x1 - 32, Y0 + RH * 0.3, { px: 14, c: INK2, al: 'right' });
    t('Wall 3', X0 + RW * 0.3, y0 + 38, { px: 14, c: INK2, al: 'center' });
    t('Wall 4', x0 + 32, Y0 + RH / 2 + 60, { px: 14, c: INK2 });
    // 1: round the roof from the front left corner, inside the parapet
    const a = 18, o = { c: GREEN, lw: 2.5, dash: [9, 6] };
    arrow([x0 + a, y1 - a], [x1 - a, y1 - a], o); arrow([x1 - a, y1 - a], [x1 - a, y0 + a], o); arrow([x1 - a, y0 + a], [x0 + a, y0 + a], o); arrow([x0 + a, y0 + a], [x0 + a, y1 - a - 30], o);
    num(1, x0 + a, y1 - a);
    // 2: the parapet, wall by wall
    num(2, X0 + RW + 30, Y0 + 130); line([X0 + RW + 15, Y0 + 130], [X0 + RW, Y0 + 130], { c: GREEN, lw: 2 });
    t('height, thickness', X0 + RW + 52, Y0 + 130, { px: 15, c: INK2 });
    // 3: a thing on the roof, its size and then its distance from two walls
    const mx = x0 + 70, my = y0 + 60, mw = 140, mh = 110;
    rect(mx, my, mw, mh, { fill: 'rgba(31,95,191,0.08)', c: BLUE, lw: 2 });
    t('Staircase headroom', mx + mw / 2, my + mh - 18, { w: 700, px: 15, al: 'center', c: BLUE });
    dim([x0, my + mh + 26], [mx, my + mh + 26], 'From wall 4', { px: 13, dy: 16 });
    dim([mx + mw + 22, y0], [mx + mw + 22, my], '', {});
    tag('From wall 3', mx + mw + 30, y0 + 46, { px: 13, al: 'left' });
    num(3, mx + mw + 16, my + mh / 2 + 18);
    // 4: heights: the mumty, the tank on it
    circ(mx + 46, my + 40, 22, { fill: '#FFFFFF', c: BLUE, lw: 2 });
    arrow([mx + 92, my + 52], [mx + 92, my + 16], { c: INK, lw: 2 }); arrow([mx + 92, my + 30], [mx + 92, my + 66], { c: INK, lw: 2 });
    num(4, mx + 118, my + 34);
    // 5: around: a tree, its distance from our wall and its direction from the middle of the roof
    const tr = [X0 + RW + 118, Y0 + RH - 70], mid = [X0 + RW / 2, Y0 + RH / 2];
    circ(tr[0], tr[1], 46, { fill: 'rgba(76,145,65,0.25)' }); circ(tr[0], tr[1], 7, { fill: '#6D4C2F' });
    t('Tree', tr[0], tr[1] + 66, { w: 700, px: 15, al: 'center' });
    line(mid, tr, { c: BLUE, lw: 2, dash: [8, 6] }); circ(mid[0], mid[1], 7, { fill: GREEN });
    dim([X0 + RW, tr[1] + 22], [tr[0] - 8, tr[1] + 22], 'distance', { px: 13, dy: 16 });
    num(5, tr[0] + 58, tr[1] - 40);
    tag('direction from', X0 + RW + 16, Y0 + RH - 196, { px: 13, c: BLUE, al: 'left' });
    tag('the centre', X0 + RW + 16, Y0 + RH - 178, { px: 13, c: BLUE, al: 'left' });
    // the key
    const key = ['Walls, inside the parapet: from the front left corner, wall by wall', 'Roof edge: parapet height and thickness per wall', 'Rooftop objects: size, then two wall distances', 'Heights: by tape where reachable, otherwise by phone', 'Surroundings: distance from the wall, direction from the centre'];
    key.forEach((k, i) => { num(i + 1, 40, 616 + i * 38); t(k, 66, 616 + i * 38, { px: 16, c: INK }); });
    return P.cv;
  }

  /* Heights without a ladder: our roof, the phone at the eyes, a neighbour's top by its distance and one angle */
  function figHeights() {
    const P = pen(760, 660), { c, t, line, rect, circ, tag, dim } = P;
    const G0 = 560, FO = 88, FN = 96;
    line([16, G0], [744, G0], { c: '#8A8A90', lw: 2 });
    // our house, G+1, its parapet at the edge nearest the neighbour
    const R0 = G0 - 2 * FO;
    rect(30, R0, 270, 2 * FO, { fill: WALL, c: '#3A3A40', lw: 2.5 });
    rect(286, R0 - 24, 14, 24, { fill: WALL, c: '#3A3A40', lw: 2 });
    t('House', 48, G0 - 26, { w: 700, px: 16 });
    // the person on our roof, the phone at the eyes
    const px = 258, E = [272, R0 - 52];
    line([px - 6, R0], [px, R0 - 26], { c: INK, lw: 3 }); line([px + 6, R0], [px, R0 - 26], { c: INK, lw: 3 });
    line([px, R0 - 26], [px, R0 - 54], { c: BLUE, lw: 6 }); circ(px, R0 - 64, 8, { fill: '#F2C14E' });
    rect(E[0] - 3, E[1] - 8, 8, 15, { fill: INK });
    // the neighbour, G+2, its floors drawn, its parapet
    const NX = 420, NW = 180, NR = G0 - 3 * FN;
    rect(NX, NR, NW, 3 * FN, { fill: '#E4E7EE', c: '#3A3A40', lw: 2.5 });
    rect(NX, NR - 24, NW, 24, { fill: '#E4E7EE', c: '#3A3A40', lw: 2 });
    for (let k = 1; k < 3; k++) line([NX, G0 - k * FN], [NX + NW, G0 - k * FN], { c: '#8A8A90', lw: 1.2, dash: [6, 5] });
    ['G', 'G+1', 'G+2'].forEach((f, k) => t(f, NX + NW - 12, G0 - k * FN - FN / 2, { px: 14, c: INK2, al: 'right' }));
    t('Neighbour', NX + 14, G0 - 26, { w: 700, px: 16 });
    // the sight line to its top, the angle at the eyes, the distance on the level
    const T = [NX, NR - 24];
    line(E, [E[0] + (T[0] - E[0]) * 1.14, E[1] + (T[1] - E[1]) * 1.14], { c: RED, lw: 2.5 });
    line(E, [NX - 4, E[1]], { c: INK2, lw: 1.4, dash: [6, 5] });
    c.beginPath(); c.arc(E[0], E[1], 44, Math.atan2(T[1] - E[1], T[0] - E[0]), 0); c.strokeStyle = RED; c.lineWidth = 2; c.stroke();
    t('a', E[0] + 52, E[1] - 13, { w: 700, px: 18, c: RED });
    tag('distance d, entered', (300 + NX) / 2 + 6, E[1] + 18, { px: 13 });
    // its top above our roof
    line([300, R0], [NX - 2, R0], { c: GREEN, lw: 1.4, dash: [4, 5] }); line([NX + NW + 2, R0], [628, R0], { c: GREEN, lw: 1.4, dash: [4, 5] });
    line([NX + NW + 2, T[1]], [628, T[1]], { c: GREEN, lw: 1.4, dash: [4, 5] });
    dim([622, R0], [622, T[1]], '', { c: GREEN });
    t('height above', 636, (R0 + T[1]) / 2 - 10, { px: 14, w: 600, c: GREEN });
    t('the roof', 636, (R0 + T[1]) / 2 + 10, { px: 14, w: 600, c: GREEN });
    t('roof level', 310, R0 + 14, { px: 13, c: GREEN });
    // how far floors counted can be off
    t('Counted floors: ±500 mm. Phone: about 1 part in 20. Tape: ±20 mm.', 380, 596, { w: 600, px: 15, al: 'center', c: GOLD });
    t('Height above the roof = eye height + d × tan a', 380, 632, { w: 700, px: 17, al: 'center' });
    return P.cv;
  }

  /* The facing: our house from above, turned; where to stand with the phone; the sun of 21 December and 5 degrees */
  function figFacing() {
    const P = pen(760, 640), { c, t, line, poly, rect, circ, arrow, tag, north } = P;
    north(60, 78);
    const b = 200, rad = (d) => (d * Math.PI) / 180, nrm = [Math.sin(rad(b)), -Math.cos(rad(b))], u = [-nrm[1], nrm[0]];
    const C = [250, 300], hw = 120, hd = 160;
    const at = (s, d) => [C[0] + u[0] * s + nrm[0] * d, C[1] + u[1] * s + nrm[1] * d];
    poly([at(-hw, hd), at(hw, hd), at(hw, -hd), at(-hw, -hd)], { fill: WALL, c: '#3A3A40', lw: 3 });
    poly([at(-hw + 10, hd - 10), at(hw - 10, hd - 10), at(hw - 10, -hd + 10), at(-hw + 10, -hd + 10)], { fill: '#FFFFFF', c: '#3A3A40', lw: 1.2 });
    const f0 = at(0, hd), f1 = at(0, hd + 86);
    arrow(f0, f1, { c: RED, lw: 3, s: 14 });
    tag('House facing 200° SSW', f1[0] + 10, f1[1] + 22, { px: 15, c: RED });
    const fw = at(-hw * 0.55, hd + 22);
    tag('FRONT · wall 1', fw[0], fw[1], { px: 13, c: INK2 });
    // the phone, flat, in the middle; the steel of a tank stand an arm's length away
    rect(C[0] - 12, C[1] - 20, 24, 40, { fill: INK }); rect(C[0] - 9, C[1] - 16, 18, 30, { fill: '#5B8DEF' });
    tag('centre of the roof', C[0], C[1] + 40, { px: 13 });
    const tk = at(hw - 52, -hd + 54);
    circ(tk[0], tk[1], 18, { fill: '#FFFFFF', c: INK2, lw: 2 }); line([tk[0] - 12, tk[1] - 12], [tk[0] + 12, tk[1] + 12], { c: INK2, lw: 2 }); line([tk[0] + 12, tk[1] - 12], [tk[0] - 12, tk[1] + 12], { c: INK2, lw: 2 });
    circ(tk[0], tk[1], 58, { c: GOLD, lw: 1.6, dash: [5, 5] });
    tag('steel: at arm\'s length', tk[0], tk[1] - 70, { px: 13, c: GOLD });
    // the sky from above, north up: the sun of 21 December at Agra, its hours; 5 degrees at 10 am
    const S = [585, 300], R = 135, loc = (A.S && A.S.location) || { lat: 27.18, lon: 78.01, tz: 5.5 };
    circ(S[0], S[1], R, { fill: '#F4F7FB', c: '#9AA6B6', lw: 1.5 });
    t('N', S[0], S[1] - R - 14, { w: 700, px: 15, al: 'center', c: INK2 }); t('S', S[0], S[1] + R + 16, { w: 700, px: 15, al: 'center', c: INK2 });
    t('E', S[0] + R + 14, S[1], { w: 700, px: 15, al: 'center', c: INK2 }); t('W', S[0] - R - 14, S[1], { w: 700, px: 15, al: 'center', c: INK2 });
    const sky = (az, el) => { const r = R * (1 - Math.max(0, el) / 90); return [S[0] + r * Math.sin(rad(az)), S[1] - r * Math.cos(rad(az))]; };
    const pts = [];
    for (let hh = 7.5; hh <= 17.25; hh += 0.25) { const q = RP.sun.at(loc, 2026, 12, 21, hh); if (q.el > 0) pts.push(sky(q.az, q.el)); }
    c.beginPath(); pts.forEach((q, i) => (i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]))); c.strokeStyle = '#E0A020'; c.lineWidth = 3; c.stroke();
    for (const hh of [9, 12, 15]) { const q = RP.sun.at(loc, 2026, 12, 21, hh), s = sky(q.az, q.el); circ(s[0], s[1], 6, { fill: '#E0A020' }); t(hh === 12 ? '12' : hh === 9 ? '9 am' : '3 pm', s[0] + (hh === 15 ? -10 : hh === 9 ? 10 : 0), s[1] + 20, { px: 13, w: 600, al: hh === 15 ? 'right' : hh === 9 ? 'left' : 'center' }); }
    const q10 = RP.sun.at(loc, 2026, 12, 21, 10), e10 = Math.max(5, q10.el);
    for (const d of [-5, 5]) line(S, sky(q10.az + d, e10), { c: BLUE, lw: 1.6, dash: [5, 4] });
    const m5 = sky(q10.az, 55);
    tag('5°', m5[0] + 14, m5[1] + 2, { px: 14, c: BLUE, al: 'left' });
    t('Sun path, 21 December, from above', S[0], S[1] + R + 44, { px: 14, al: 'center', c: INK2 });
    t('The sun moves about 15° an hour:', 380, 588, { w: 700, px: 16, al: 'center' });
    t('an error of 5° in the house facing shifts every shadow by about 20 minutes.', 380, 614, { w: 700, px: 15, al: 'center' });
    return P.cv;
  }

  /* When it does not fit: the tight roof of the samples, one 8-panel table against two tables, to scale */
  function figFit() {
    const P = pen(760, 600), { t, rect, line, tag, dim } = P;
    const p = fresh(RP.examples.build('tight', A.S)), W = PL.world(p, A.S), H = W.house, bb = RP.geo.bbox(H.inner);
    const az = RP.geo.norm360(W.faces - 180);
    const probe = (k) => RP.solar.shape(p, Object.assign(RP.solar.makeTable(p, H.id, H.c, az, null, null, k), { id: '_probe' }), W).kg;
    const k8 = probe('2x4'), k4 = probe('2x2');
    const RWmm = bb[2] - bb[0], RLmm = bb[3] - bb[1], sc = 440 / RLmm, rw = RWmm * sc, rl = RLmm * sc;
    const roof = (x, label) => { rect(x - 8, 70 - 8, rw + 16, rl + 16, { fill: WALL, c: '#3A3A40', lw: 2.5 }); rect(x, 70, rw, rl, { fill: '#FFFFFF', c: '#3A3A40', lw: 1.2 }); t(label, x + rw / 2, 40, { w: 700, px: 16, al: 'center' }); };
    const table = (x, y, k, n, col, dash) => { const w = k.blocksU * sc, h = k.blocksV * sc; rect(x - w / 2, y, w, h, { fill: dash ? 'rgba(196,38,29,0.10)' : 'rgba(46,125,50,0.16)', c: col, lw: 2.5, dash: dash ? [8, 6] : [] }); t(n, x, y + h / 2, { w: 700, px: 15, c: col, al: 'center' }); return h; };
    const L = 110, Rx = 470;
    roof(L, 'One 8-panel table');
    roof(Rx, 'Two 4-panel tables');
    const cx1 = L + rw / 2, h8 = table(cx1, 70 + rl * 0.45, k8, '8-panel', RED, true);
    dim([cx1 - (k8.blocksU * sc) / 2, 70 + rl * 0.45 + h8 + 26], [cx1 + (k8.blocksU * sc) / 2, 70 + rl * 0.45 + h8 + 26], U.mm(Math.round(k8.blocksU)) + ' required', { c: RED, px: 13, dy: 16 });
    dim([L, 70 + rl * 0.45 - 30], [L + rw, 70 + rl * 0.45 - 30], U.mm(Math.round(RWmm)) + ' roof', { px: 13, dy: -16 });
    const cx2 = Rx + rw / 2, h4 = table(cx2, 70 + rl * 0.18, k4, '4-panel', GREEN, false);
    table(cx2, 70 + rl * 0.18 + h4 + 60, k4, '4-panel', GREEN, false);
    t('A roof 4,380 wide inside its parapet; each table by its civil blocks, to scale', 380, 580, { px: 14, al: 'center', c: INK2 });
    return P.cv;
  }

  const pause = () => new Promise((ok) => setTimeout(ok, 0));
  /* The optimised position: the roof of the sample plan Taller neighbour from above, coloured by the app's own
     Irradiance map, with the table where Auto layout placed it (6.16.0, on the old example; 6.17.3 on the sample plan) */
  async function figBest() {
    const p = sample('i3');
    PL.normalise(p, A.S);
    const res = RP.report.evaluate(p, A.S), W = res.W, H = W.house, m = await RP.sunmap.roofOf(p, res, H, { pause });
    const P = pen(760, 720), { c, t, poly, north } = P, bb = RP.geo.bbox(H.poly);
    const sc = Math.min(430 / (bb[2] - bb[0]), 560 / (bb[3] - bb[1])), x0 = 96, y0 = 44, X = (q) => [x0 + (q[0] - bb[0]) * sc, y0 + (bb[3] - q[1]) * sc], pts = (l) => l.map(X);
    north(44, 78);
    // the taller neighbour, on its side of the house
    const nb = W.list.filter((w) => w.kind === 'neighbour').sort((a, b) => b.top - a.top)[0], right = x0 + (bb[2] - bb[0]) * sc;
    if (nb) { c.save(); c.beginPath(); c.rect(right + 4, y0 - 20, 760 - right - 24, 600); c.clip(); poly(pts(nb.poly), { fill: '#DCE1EA', c: '#8A93A3', lw: 2 }); c.restore(); }
    poly(pts(H.poly), { fill: WALL, c: '#3A3A40', lw: 3 });
    // the map, cell by cell, inside the parapet
    c.save(); c.beginPath(); pts(m.poly).forEach((q, i) => (i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]))); c.closePath(); c.clip();
    const w = Math.ceil(m.step * sc) + 1;
    for (let j = 0; j < m.ny; j++) for (let i = 0; i < m.nx; i++) { const q = X([m.bb[0] + i * m.step, m.bb[1] + j * m.step]); c.fillStyle = 'rgb(' + RP.sunmap.color(m.sun[j * m.nx + i]).join(',') + ')'; c.fillRect(q[0] - w / 2, q[1] - w / 2, w, w); }
    c.restore();
    // the rooftop objects, and the table at its optimised position
    for (const o of W.list) if (o.parent === H.id && o.shape !== 'hole' && o.kind !== 'chajja') poly(pts(o.poly), { fill: 'rgba(255,255,255,.82)', c: '#3A3A40', lw: 1.6 });
    const mu = W.list.find((o) => o.kind === 'mumty' && o.parent === H.id), g = res.ours[0];
    if (mu) { const q = X(mu.c); t('Staircase headroom', q[0], q[1], { w: 700, px: 15, al: 'center' }); }
    if (g) {
      poly(pts(g.foot), { fill: 'rgba(16,38,70,.62)', c: '#FFFFFF', lw: 4 });
      const q = X([g.t.cx, g.t.cy]);
      t('Optimised', q[0], q[1] - 10, { w: 700, px: 17, c: '#FFFFFF', al: 'center' }); t('position', q[0], q[1] + 11, { w: 700, px: 17, c: '#FFFFFF', al: 'center' });
    }
    if (nb) { const cx = Math.min(right + (760 - right) / 2, 740); t('Neighbour', cx, y0 + 250, { w: 700, px: 16, al: 'center', c: INK2 }); t(nb.b.floors ? 'G+' + (nb.b.floors - 1) : U.mm(nb.h) + ' mm', cx, y0 + 272, { px: 15, al: 'center', c: INK2 }); }
    t('FRONT', x0 + ((bb[2] - bb[0]) * sc) / 2, y0 + (bb[3] - bb[1]) * sc + 24, { w: 700, px: 15, al: 'center', c: INK2 });
    // the key
    const kx = 96, kw = 430, ky = 668;
    for (let i = 0; i < kw; i += 2) { c.fillStyle = 'rgb(' + RP.sunmap.color(0.5 + (0.5 * i) / kw).join(',') + ')'; c.fillRect(kx + i, ky, 3, 16); }
    t('50% and less', kx, ky + 34, { w: 600, px: 15 }); t('100%', kx + kw, ky + 34, { w: 600, px: 15, al: 'right' });
    t('Solar access at panel height', kx + kw + 24, ky + 8, { px: 15, c: INK2 });
    return P.cv;
  }
  /* the annual chart of the sample plan Seasonal shade, calculated by the engine */
  async function figYear() {
    const p = sample('a1');
    PL.normalise(p, A.S);
    const res = RP.report.evaluate(p, A.S);
    const y = await RP.shade.yearShade(res.W, res.tables, A.S, { pause });
    const w = 740, px = 18, rowH = 26, hh = Math.ceil(px * 1.7 + 12 * rowH + px * 6.2 + 4) + 28, cv = h('canvas', { width: w, height: hh, class: 'gd-fig' });
    const ctx = cv.getContext('2d');
    ctx.fillStyle = '#FFFFFF'; ctx.fillRect(0, 0, w, hh);
    RP.doc.yearChart(ctx, y, A.S, 16, 14, w - 32, { px, rowH, labelW: 48, frame: 3 });
    return cv;
  }

  /* ---------- the six guides ---------- */
  /* Each one screen: a drawing where one helps, then numbered points under a few heads. Written in the standard for
     words (docs/ui-redesign-proposal.md, section 2): a term of the trade, an instruction, a number with its unit. A
     name in bold is the name the screen carries. */
  const GUIDES = [
    { id: 'first', title: 'First design, step by step', about: 'The workflow from site measurement to the design PDF.',
      figs: [[() => RP.doc.sketch(sample('b1'), 760, 900), 'Site sketch of the sample plan Independent house, as drawn on paper']],
      parts: [
        ['On site', ['**Site sketch** on paper, in the sequence of the guide Site measurement: walls inside the parapet, roof edge, rooftop objects, heights, surroundings.', '**House facing**: measured at the centre of the roof, phone held flat, away from steel. In sunshine, **By the sun, from a shadow** is more accurate.']],
        ['New plan', ['Home, **Site visits today**: **Start plan** on the visit. For any other lead: **New plan**, **Select lead**. City as entered in Arka, or selected here.', '**Roof**: the roof used and its type, then front, side, parapet and facing in one sequence. **Next** records the value shown.', '**On the roof**: select the object, then tap its position. A room or a duct: the dot in its corner. The size and the unknown distances follow in one sequence.', '**Around**: each side in turn: **Road**, **Open plot**, or the building next to it by its floors above this roof. Then trees, towers and lines.']],
        ['Corrections', ['An object selected in the 3D view shows its distances from the two nearest walls. Tap a distance to enter it.', '**Rotate**, **Move**, **Duplicate** and **Delete** are beside the object, all other settings on its card.', '**All objects**: every object in groups, with a search that includes local names. **Roof edge** on the house card: parapet, perforated parapet, railing or no edge, per wall.']],
        ['Solar and Sun', ['**Solar**, **System size**: Auto layout places the tables for maximum annual generation, and again after every change.', '**Options** lists the alternative layouts. **Compare** lists every system size on this roof.', '**Sun**: the panels shaded, maximum on one day, with the period of the year, and the **Annual shade analysis**.']],
        ['Share', ['The first line: measurements required, with **Measure now** and **Send anyway**. All other sizes use their standard values. None of this is shown to the customer.', '**Design PDF**, **Video**, **Message**, **Image**: sent to the WhatsApp chat of the customer\'s mobile number, the message first, then each file. Home then lists the plan as **Shared**.']],
      ], acts: [['Open the sample plan Independent house', () => T.plan('b1')]] },
    { id: 'measure', title: 'Site measurement', about: 'Roof, heights and surroundings in survey order, with the tolerance of each.',
      figs: [[figOrder, 'Roof from above with the measuring sequence, 1 to 5'], [figHeights, 'Phone at eye level and the sight line to the top of a neighbour'], [() => measureFig(760, 860), 'House from above: measuring position, a tower measured from the corner, a tree measured square to the wall']],
      parts: [
        ['Sequence', ['**Walls, inside the parapet**: from the front left corner, each wall in turn, parapet face to parapet face. **L-shaped**: front, side and the missing corner. **Slanted**: four sides and one diagonal. Any other outline: each wall.', '**Roof edge**: per wall, the height and thickness of the parapet, a railing, a section of different height.', '**Rooftop objects**: the size of each, then its distance from the two nearest walls (**From wall**). An object in a corner requires no distance.', '**Heights**: by tape where reachable, otherwise **Measure with the phone**.', '**Surroundings**: distance from the wall of the house, direction from the centre of the roof.']],
        ['A part of a large roof', ['**Roof used**, **A part**: the area for the system, its sides where the roof continues, the objects in it, and every taller object around it. The shading result is the same as for the full house.', '**Existing panels** and **Shared terrace** are mapped the same way. **Whole roof** later adds the remainder; no entry is lost.'], 2],
        ['Height tolerances', ['**Laser meter**: ±10 mm. **Tape**: ±20 mm. **Entered from a drawing**: ±50 mm.', '**Measure with the phone**: about 1 part in 20, calculated with ±400 mm.', '**Counted floors**: ±500 mm. Floor and parapet heights vary.', 'A height off by 300 mm shifts a period of shading by a few days. A measurement is **required** when its possible error changes the shading or the fit of this plan. All others use a standard value.'], 1],
        ['Surroundings: distance and direction', ['**Distance**: the shortest gap from the outer wall of the house to the nearest side of the object: square to the facing wall, or from the corner when the object is beyond a corner.', '**Near objects**: tape at ground level, or a laser meter held level at the roof edge. **Far objects**: Google Maps, satellite view, Measure distance.', '**Direction**: at the centre of the roof, phone held flat at chest height, at arm\'s length from steel. On the card: **Direction from the house**, **Use the phone\'s compass**, the top edge of the phone towards the centre of the object.', '**Height** of the object on its card: the height determines the shading more than the position.'], 2],
        ['Entering the measurements', ['**Measure now**, or the count beside the three steps: each required measurement opens in survey order, with its position in the sequence and its present source.', '**Next** records the value shown and opens the following measurement. **Skip** leaves it as it is. **Done** records it and ends the sequence.', 'The dimension being entered is drawn on the 3D view, with the wall a distance is taken from.']],
        ['Check', ['**Plan** view: the layout matches the satellite image. An object on the wrong side indicates a wrong direction.', '**Design PDF**, page **Roof dimensions**: every entered dimension on one drawing, for comparison with the site sketch.']],
      ] },
    { id: 'facing', title: 'Building orientation', about: 'Compass, satellite image, or the shadow of the sun.',
      figs: [[figFacing, 'A house not facing south, the measuring position, and the sun of 21 December']],
      parts: [
        ['Effect on the shadow analysis', ['The sun position is calculated from the house facing. The sun moves about 15° an hour: an error of 5° shifts every shadow by about 20 minutes.', 'Generation changes little with the azimuth at the tilt of the kit.']],
        ['By compass', ['At the **centre of the roof**, not at its edge.', 'Phone held **flat** at chest height, at arm\'s length from steel: tank stand, railing, staircase headroom door, AC unit. Steel deflects a phone compass.', '**Facing**, **Compass**: the top edge of the phone in the direction wall 1 (front) faces. **Use this direction** once the reading is steady.']],
        ['By the sun, from a shadow', ['In sunshine this is more accurate than a compass and unaffected by steel: **Facing**, **Other ways**, **By the sun, from a shadow**.', 'Phone held with wall 1 nearest, as shown on the screen. Rotate the shadow on the screen to match the shadow of a pole or an upright edge on the roof.']],
        ['Check against the satellite image', ['**Plan** view: the layout matches the satellite image. A front on the wrong side indicates a wrong house facing.']],
      ] },
    { id: 'layout', title: 'Layout and fit', about: 'Auto layout, layout options, sizes that fit, and the steps when a size does not fit.',
      figs: [null, [figFit, 'A narrow roof: one 8-panel table does not fit, two 4-panel tables do']],
      work: figBest, working: 'Calculating the irradiance map of a sample plan', alt: 'Roof of the sample plan Taller neighbour from above, coloured by annual solar access, the table at its optimised position', cap: 'Sample plan Taller neighbour, 3 kW: annual solar access at panel height, and the table at its optimised position.',
      parts: [
        ['Auto layout', ['**Solar**, **System size**: tables are placed on each roof at the positions of maximum annual generation with the shading of this site, and again after every change.', 'Of two positions with about the same generation, the one without shading on 21 December is selected, in cities south of the tropic also on 21 June.', '**Irradiance** in the view bar colours each roof by annual solar access at panel height: green the highest, red the lowest. Buildings, trees and rooftop objects count; the tables of the plan do not.', '**Add table** adds a table at its optimised position.', 'Tables are placed on concrete slabs. Stone slab, metal sheet and clay tile roofs: no structure available, no panels placed; their shading is calculated.']],
        ['Locked tables', ['A table moved or rotated manually is **locked** at that position. Auto layout continues to place the other tables.', '**Optimise** is shown when a locked table would generate more elsewhere, with the units a year*. It moves the table and releases the lock.']],
        ['Options and sizes', ['**Options**: the alternative layouts of the size, each with its plan, shading on 21 December, columns, steel and units a year*.', '**Compare**: every system size on this roof. A size that does not fit states the space available. **Max** is the largest that fits.', '**Sizes that fit**: every table size per azimuth, with its margin or the reason, for example "civil blocks need 4,890 across, roof has 4,380".']],
        ['When a size does not fit, in this order', ['**Two tables** in place of one: two 4-panel tables fit where one 8-panel table does not.', '**Increase column height** above the staircase headroom or another object: the table card offers the minimum that clears it. Taller columns take more wind load: to be stated to the customer.', '**Another roof**: an upper floor or the roof of the staircase headroom: its card, **Panels on top**.', '**A smaller size**: Max, or one size down.'], 1],
        ['Not considered by the layout', ['The use of the roof by the family: clothes lines, a sitting area, access to the tank. To be marked first: **All objects**, **Drying area**, **Sitting area**, **Prayer area** or **Keep-out area**. A raised structure may span a drying area, with no column in it.', 'Heights not measured: a neighbour taller than entered changes the optimised position.', 'Panel overhang beyond the house is always shown in mm and is never placed automatically.']],
      ] },
    { id: 'shade', title: 'Shadow analysis', about: 'The main result, solar access and the annual chart, and how to explain them.',
      work: figYear, working: 'Calculating the annual chart of a sample plan', alt: 'Annual shading chart of the sample plan Seasonal shade', cap: 'Sample plan Seasonal shade, 6 kW: a mobile tower shades the panels on spring and autumn mornings.',
      parts: [
        ['The results', ['**Panels shaded, maximum on one day**: the main result, calculated over the whole year for the city of the plan, 9 am to 3 pm, with its period. The same line is on the design PDF, in the message, the video and the design link.', '**Solar access**: the share of annual generation retained with the shading on this roof, 100% without shading. Shade on one cell blocks a third of its panel, so the edge of a shadow counts for more than its area. The Sun tab colours each panel: green from 95%.', '**21 December**, the day of the longest shadows: panels shaded between 9 am and 3 pm. Shadow-free on 21 December is not shadow-free all year: the sample plan **Seasonal shade**.', '**Annual shade analysis**: every day of the year, every 10 minutes. In the chart the months run down and the hours across; the hours checked, 9 to 3, are framed. Below it: each obstruction with its periods, its hours and the maximum panels shaded.']],
        ['More on the Sun tab', ['**Range** beside a value: its minimum and maximum while heights are not measured. The range closes once they are measured.', '**Scenario: neighbouring building one floor higher**: generation and shading with an added floor on each neighbour. The plan is not changed.', '**Sun path**: the arc of the day over the roof with its hour marks. **Irradiance map**: annual solar access across the roof at panel height.']],
        ['Explanation to the customer', ['Solar access and units a year* as calculated, with the asterisk: an estimate.', 'The shading in plain terms, with its time: "A tower shades the panels on spring and autumn mornings for about an hour."', 'A required height is measured before the design is sent.', 'Never "no shading at all" on the basis of 21 December alone.']],
      ] },
    { id: 'view', title: '3D view', about: 'Gestures, views and view layers.',
      parts: [
        ['Gestures', ['**One-finger drag**: pan, at every tilt. A quick flick continues, a touch stops it.', '**Two-finger drag**: up to tilt to a side view, down to tilt back, left or right to rotate. The house keeps its position on the screen.', '**Two-finger pinch**: zoom at that point. **Two-finger twist**: rotate at that point.', '**Rotate view**, the round control at the foot of the view, for one hand: tap to rotate by a quarter, drag on it to rotate and tilt.', '**Double tap**: closer.']],
        ['Views and view layers', ['**3D**: returns to the standard view of the roof. **Plan**: straight down.', '**Structure**: the panels transparent, the steel visible.', '**Irradiance**: the Irradiance map with the optimised position. Tap the mark to move the table there. Tap Irradiance again to hide the map.', 'The arrow at the foot of the view bar collapses it to a tab at the edge of the screen. Tap the tab to expand it.']],
        ['Objects and tables', ['**Tap** selects an object or a table. **Press and hold** moves it. A small object has a move handle beside it.', 'Handles on a selected object: move, rotate, height, and a dot on each side to resize. The distances from the two nearest walls are entered on the model.']],
        ['View size', ['**Full view**, the control at the top right: the 3D view alone, in every tab. Objects are selected and moved in it. The same control exits.', 'The handle above the tray: tap, or drag down, to collapse the tray to the results line. The 3D view uses the space. Tap again to expand it.', 'With the tray collapsed a table selected on the 3D view is moved and rotated with the whole roof in view. The results update on release.', 'With the tray expanded the shading result is a round mark at the foot of the view: green shadow-free, amber with the number of panels shaded, maximum on one day. Tap it for the result in words.']],
      ] },
  ];
  T.GUIDES = GUIDES;
  T.guide = function (id) {
    const g = GUIDES.find((x) => x.id === id);
    if (!g) return;
    const figs = (g.figs || []).map((f) => { if (!f) return null; try { return { src: png(f[0]()), alt: f[1] }; } catch (err) { console.log('ROOFAPP error guide ' + id + ' ' + (err && err.stack)); return null; } });
    let chart = null;
    const fig = (i) => (figs[i] && figs[i].src ? h('img', { class: 'gd-fig', src: figs[i].src, alt: figs[i].alt, data: { fig: id + (i ? '-' + i : '') } }) : null);
    const api = sheet({ title: g.title, sub: g.about, tall: true, content: (api) => [
      fig(0),
      g.work ? (chart ? h('div', { class: 'gd-chart', data: { fig: id } }, chart, h('p', { class: 'hint', text: g.cap })) : h('div', { data: { working: 1 } }, RP.motion.screen(null, g.working, 'sun', 'fig').el)) : null,
      // a part may carry a drawing of its own under its head (its third item: the number of the drawing)
      g.parts.map(([head, list, at], i) => [h('div', { class: 'lbl', data: { part: i }, text: head }), at ? fig(at) : null, h('ol', { class: 'gd-steps' }, list.map((x) => h('li', { html: bold(x) })))]),
      g.parts.some((q) => q[1].some((x) => /units a year\*/.test(x))) ? h('p', { class: 'hint', text: note() }) : null,
      h('div', { class: 'acts pad' }, (g.acts || []).map(([label, fn]) => h('button', { class: 'bt f bl', data: { act: 'guideact' }, onclick: () => { api.close(); fn(); } }, label)), h('button', { class: 'bt tn bl', data: { act: 'training' }, onclick: () => { api.close(); T.open('guides'); } }, 'All guides')),
    ] });
    // a drawing the engine calculates now: the annual chart of a sample plan
    if (g.work) (async () => {
      try { chart = await g.work(); chart.className = 'gd-fig'; chart.setAttribute('aria-label', g.alt); } catch (err) { console.log('ROOFAPP error guide ' + id + ' ' + (err && err.stack)); }
      if (api && api.isOpen()) api.refresh();
    })();
    return api;
  };
  // the guide Site measurement at its part on the surroundings (the cards of a tree, a pole, a tower link to it)
  T.measure = function () { T.guide('measure'); setTimeout(() => { const el = document.querySelector('.sheet.in .lbl[data-part="2"]'); if (el) el.scrollIntoView({ block: 'start' }); }, 420); };

  /* ---------- the sample plans ---------- */
  const DATA = () => RP.trainingData || { plans: {} };
  // the note of an estimate: for a card with the figure the data file was made with, for a plan with the phone's
  const note = (perKw) => '*Estimate: ' + U.num(perKw || A.S.unitsPerKwp) + ' units per kW a year, adjusted for tilt, azimuth and shading.';
  const floorsWord = (n) => (n > 1 ? 'G+' + (n - 1) : 'G');
  const levelWord = (key) => (TR.LEVELS.find((x) => x[0] === key) || [])[1] || '';
  const titleOf = (x) => x.title + ', ' + x.size;
  /* The picture of a sample plan on its card: its 3D model, drawn by the app as the pictures of the kinds are
     (RP.scene.thumbOf), fitted to our house with its tables, the surroundings as far as they come into it. Kept for
     the build, in memory and on the phone. No picture file. */
  const PX = 320, STORE = 'suryax.trainpics';
  const pics = new Map();
  let picsLoaded = false, picQueue = [], picRun = false, picT = null;
  const stamp = () => { const v = (A.state && A.state.version) || {}; return [v.version || 'dev', v.build || 0, PX, A.S.quality === 'fast' ? 'fast' : 'leaves'].join('|'); };
  function picsLoad() {
    if (picsLoaded) return;
    picsLoaded = true;
    try { const q = JSON.parse(root.localStorage.getItem(STORE) || 'null'); if (q && q.stamp === stamp() && q.pics) for (const k of Object.keys(q.pics)) pics.set(k, q.pics[k]); } catch (e) { /* drawn again */ }
  }
  function picsSave() {
    if (picT) return;
    picT = setTimeout(() => { picT = null; const o = {}; for (const [k, v] of pics) if (v) o[k] = v; try { root.localStorage.setItem(STORE, JSON.stringify({ stamp: stamp(), pics: o })); } catch (e) { /* kept while the app runs */ } }, 1500);
  }
  function picDraw(id) {
    try {
      const p = sample(id);
      PL.normalise(p, A.S);
      const res = R.evaluate(p, A.S), W = res.W;
      // fitted to the roof of the house and what stands on it, seen from the front left, 42° down
      const cv = RP.scene.thumbOf(W, W.list.map((w) => w.id), PX, { focus: W.list.filter((w) => w.own).map((w) => w.id), tables: res.tables, plan: p, yaw: -28, pitch: 42, margin: 0, fromY: W.house.top - 900 });
      if (!cv) return null;
      // on the card's ground: a sample plan's picture is not cut out, the neighbours run off its edges
      const out = document.createElement('canvas');
      out.width = out.height = PX;
      const c = out.getContext('2d');
      c.fillStyle = '#E9ECEF'; c.fillRect(0, 0, PX, PX);
      c.drawImage(cv, 0, 0);
      let url = out.toDataURL('image/webp', 0.86);
      if (url.indexOf('data:image/webp') !== 0) url = out.toDataURL('image/jpeg', 0.86);
      return url;
    } catch (e) { console.log('ROOFAPP error training picture ' + id + ' ' + (e && e.stack)); return null; }
  }
  function picFill(el, url) { const img = document.createElement('img'); img.alt = ''; img.src = url; el.textContent = ''; el.appendChild(img); el.classList.add('pic'); }
  function picStep() {
    if (!picQueue.length) { picRun = false; return; }
    const SC = RP.scene;
    if (!SC.ok || SC.lost || A.state.busy || (RP.video && RP.video.busy && RP.video.busy())) { setTimeout(picStep, 400); return; }
    const [id, el] = picQueue.shift();
    if (!pics.has(id)) { pics.set(id, picDraw(id)); if (pics.get(id)) picsSave(); }
    if (el && el.isConnected && pics.get(id)) picFill(el, pics.get(id));
    setTimeout(picStep, 150);
  }
  T.pic = function (id) {
    picsLoad();
    const el = h('span', { class: 'tr-pic', data: { pic: id } });
    if (pics.get(id)) { picFill(el, pics.get(id)); return el; }
    el.innerHTML = RP.ui.icon('house', 30);
    if (!pics.has(id) && RP.scene && RP.scene.ok) { picQueue.push([id, el]); if (!picRun) { picRun = true; setTimeout(picStep, 120); } }
    return el;
  };
  T.picsPending = () => picQueue.length + (picRun ? 1 : 0);
  T.picsReset = () => { pics.clear(); picQueue = []; try { root.localStorage.removeItem(STORE); } catch (e) { /* nothing kept */ } };

  /* Training: one screen, two lists. Sample plans: one level on the screen at a time. Guides: six. In Home's menu
     and in a plan's menu, in place of How to use and Sample site. at: 'guides', or a level. */
  let tabNow = 'plans', level = 'basic';
  T.open = function (at) {
    if (at === 'guides' || at === 'plans') tabNow = at;
    else if (TR.LEVELS.some((x) => x[0] === at)) { tabNow = 'plans'; level = at; }
    const D = DATA();
    return sheet({ title: 'Training', tall: true, content: (api) => [
      h('div', { class: 'seg tr-seg', data: { tr: 'tabs' } }, [['plans', 'Sample plans'], ['guides', 'Guides']].map(([key, word]) => h('button', { class: tabNow === key ? 'on' : '', data: { tab: key }, text: word, onclick: () => { tabNow = key; api.refresh(); api.body.scrollTop = 0; } }))),
      tabNow === 'plans' ? [
        h('div', { class: 'chips tr-levels', data: { tr: 'levels' } }, TR.LEVELS.map(([key, word]) => h('button', { class: 'chip' + (level === key ? ' on' : ''), data: { level: key }, onclick: () => { level = key; api.refresh(); api.body.scrollTop = 0; } }, word, h('i', { text: String(TR.PLANS.filter((x) => x.level === key).length) })))),
        // 7.0.0: a sample plan is a row as a plan on Home: its picture, its name, one line of facts, then what it shows
        h('div', { class: 'g tr-list', data: { tr: 'plans' } }, TR.PLANS.filter((x) => x.level === level).map((x) => {
          const d = D.plans[x.id];
          return h('button', { class: 'c tr-card', data: { plan: x.id }, onclick: () => { api.close(); T.plan(x.id); } },
            T.pic(x.id),
            h('span', { class: 'm' },
              h('span', { class: 't', text: x.title }),
              h('span', { class: 's', text: x.size + ' · ' + x.plot }),
              h('span', { class: 's', text: x.site }),
              d ? h('span', { class: 'tr-res num', data: { res: x.id }, text: d.panels + ' panels · ' + U.num(d.units) + ' units a year*' }) : null,
              h('span', { class: 'tr-shows' }, x.shows.map((s) => h('i', { text: s })))));
        })),
        h('p', { class: 'hint', text: note(D.unitsPerKwp) + ' A sample plan opens unsaved; Duplicate as a new plan keeps a copy.' }),
      ] : h('div', { class: 'g tr-guides', data: { tr: 'guides' } }, GUIDES.map((g) => h('button', { class: 'kv', data: { guide: g.id }, onclick: () => { api.close(); T.guide(g.id); } }, h('span', { class: 'k' }, g.title, h('small', { text: g.about })), h('span', { class: 'vv', html: RP.ui.icon('chev', 18) })))),
      h('div', { class: 'gap' }),
    ] });
  };

  /* a sample plan opened: not saved, as a plan of its own on the screen, with its brief over the tray */
  T.plan = async function (id) {
    const x = TR.info(id);
    if (!x) return;
    const p = sample(id);
    const st = A.state, from = st.temp ? st.temp.from : st.plan ? st.plan.id : null;
    await A.openTemp(p, { kind: 'training', id, title: titleOf(x), from, back: () => T.open(x.level), done: {} });
    return T.brief();
  };
  /* what an exercise opens: one screen of the app with a result to read */
  const tab = (key) => { if (A.state.tab !== key) A.setTab(key); };
  const cell = (key) => { tab('solar'); A.select(null); setTimeout(() => { const c = document.querySelector('#tray [data-cell="' + key + '"]'); if (c) c.click(); }, 120); };
  const firstTable = () => { const t = A.state.plan && A.state.plan.tables.find((q) => q.ours !== false); return t ? t.id : null; };
  const DO = {
    compare: () => { tab('solar'); RP.solarui.sizeComparison(); },
    pdf: () => RP.doc.open(),
    fits: () => { tab('solar'); RP.solarui.fitsHere(); },
    orientation: () => cell('orientation'),
    options: () => { tab('solar'); RP.solarui.layoutOptions(); },
    heater: () => { const w = A.state.res && A.state.res.W.list.find((q) => q.kind === 'heater'); tab('build'); if (w) A.select({ kind: 'block', id: w.id }); },
    tomeasure: () => RP.share.toMeasure(),
    // the Structure sheet at its row Column height
    structure: () => { cell('structure'); setTimeout(() => { const r = document.querySelector('.sheet.in [data-extra]'); if (r) r.scrollIntoView({ block: 'center' }); }, 700); },
    parts: () => { tab('solar'); RP.solarui.partsList(); },
    map: () => { tab('solar'); A.select(null); RP.sunmap.toggle(true); },
    scenario: () => { tab('sun'); RP.sunui.whatIf(); },
    sun: () => { A.select(null); tab('sun'); },
    table: () => { tab('solar'); const id = firstTable(); if (id) A.select({ kind: 'table', id }); },
  };
  T.tasks = Object.keys(DO);
  /* what stands on the roof and beside the house, read from the plan: a kind once, with its number */
  function listOf(ws, word) {
    const m = new Map();
    for (const w of ws) { const k = word(w); m.set(k, (m.get(k) || 0) + 1); }
    return [...m].map(([k, n]) => (n > 1 ? k + ' × ' + n : k)).join(', ');
  }
  // the kind in a word: "Tank 1,000 L 2" is a tank, "Duct (tattar)" a duct
  const kindWord = (w) => String(w.label).replace(/ \d+$/, '').replace(/ [\d,]+ L$/, '').replace(/ \(.*\)$/, '');
  // the roof edge of the house in a line: the parapet's height, a railing
  function edgeWord(H) {
    const E = H.par ? H.par.edges : null;
    if (!E) return 'No parapet';
    const par = E.filter((e) => !e.rail && e.wall > 0), rail = E.filter((e) => e.rail), hs = [...new Set(par.map((e) => e.wall))], out = [];
    if (par.length) out.push('Parapet ' + (hs.length === 1 ? U.mm(hs[0]) : U.mm(Math.min(...hs)) + ' to ' + U.mm(Math.max(...hs))) + ' mm');
    if (rail.length) out.push((out.length ? 'railing ' : 'Railing ') + U.mm(rail[0].h) + ' mm');
    return out.join(', ') || 'No parapet';
  }
  /* the brief: Site (as the executive notes it, read from the plan), Design (the result of the plan as it is now),
     Exercises. Opens with the plan; Brief in the plan's menu brings it back. */
  T.brief = function () {
    const t = A.state.temp;
    if (!t || t.kind !== 'training' || !A.state.plan) return null;
    const x = TR.info(t.id);
    let timer = null;
    const again = (api, ms) => { clearTimeout(timer); timer = setTimeout(() => { if (api.isOpen()) api.refresh(); }, ms); };
    const api = sheet({ title: titleOf(x), sub: 'Sample plan · ' + levelWord(x.level) + ' · ' + x.plot, onClose: () => clearTimeout(timer), content: (api) => {
      const p = A.state.plan, res = A.state.res;
      if (!p || !A.state.temp) return [];
      if (!res || A.state.busy) { again(api, 300); return [h('div', { data: { working: 1 } }, RP.motion.screen(null, 'Calculating layout', 'layout', 'fig').el)]; }
      const W = res.W, H = W.house, sh = !A.state.shadeDue && res.shade ? res.shade : null;
      if (!sh) again(api, 400);
      const kv = (k, v, key) => h('div', { class: 'kv', data: key ? { row: key } : {} }, h('span', { class: 'k', text: k }), h('span', { class: 'vv dark num' }, v == null ? RP.motion.blank() : v));
      const on = W.list.filter((w) => w.own && w.id !== H.id && w.kind !== 'part' && w.kind !== 'floor');
      // a floor over a part of the roof is a roof of its own
      const upper = W.list.filter((w) => w.own && (w.kind === 'part' || w.kind === 'floor'));
      const sizeOf = (w) => { const q = PL.measured(w).poly; return PL.isRect(w.b.pts) ? U.mm(Math.round(G.edge(q, 0).len)) + ' × ' + U.mm(Math.round(G.edge(q, 1).len)) + ' mm' : (Math.abs(G.area(q)) / 1e6).toFixed(1) + ' m²'; };
      const around = W.list.filter((w) => !w.own && !w.parent);
      // panels of another installer on our own roofs (the plan Extension of an existing plant)
      const existing = res.tables.filter((g) => !g.ours && (W.by.get(g.t.on) || {}).own).reduce((n, g) => n + g.count, 0);
      const roads = (p.site.sides || []).filter((q) => q.kind === 'road').map((q) => q.wall + 1);
      const done = x.tasks.filter(([key]) => t.done[key]).length;
      return [
        h('div', { class: 'lbl', text: 'Site' }),
        h('div', { class: 'g tr-brief', data: { brief: 'site' } },
          kv('Roof', sizeOf(H) + ' · ' + floorsWord(H.b.floors || 1), 'roof'),
          upper.map((w) => kv(kindWord(w), sizeOf(w) + ' · ' + floorsWord((H.b.floors || 1) + Math.max(1, Math.round(w.h / A.floorH()))), 'upper')),
          kv('Roof edge', edgeWord(H), 'edge'),
          kv('House facing', Math.round(W.faces) + '° ' + RP.sun.compass(W.faces) + (roads.length ? ' · road at wall ' + roads.join(' and ') : ''), 'facing'),
          on.length ? kv('Rooftop objects', listOf(on, kindWord), 'on') : null,
          existing ? kv('Existing panels', String(existing), 'existing') : null,
          around.length ? kv('Surroundings', listOf(around, (w) => kindWord(w) + ' ' + (w.b.floors ? floorsWord(w.b.floors) : (w.h / 1000).toFixed(1).replace(/\.0$/, '') + ' m')), 'around') : null),
        h('div', { class: 'lbl', text: 'Design' }),
        h('div', { class: 'g tr-brief', data: { brief: 'design' } },
          kv('System', res.count + ' panels · ' + R.kwText(res.kwp), 'system'),
          sh && res.units == null ? null : kv('Generation*', sh ? U.num(Math.round(res.units / 10) * 10) + ' units a year' : null, 'units'),
          kv('Solar access', sh ? Math.round(sh.score * 100) + '%' : null, 'access'),
          // 7.0.0: the main line, over the whole year; 21 December stays on the Sun tab
          kv('Panels shaded, maximum on one day', sh ? (() => { const L = A.mainLine(true); return L && L.n ? L.n + ' of ' + res.count + ', ' + R.whenText(res.year) : 'None'; })() : null, 'dec')),
        h('p', { class: 'hint', text: note() }),
        h('div', { class: 'lbl' }, h('span', { text: 'Exercises' }), h('span', { class: 'tr-done num', data: { done: done }, text: done + ' of ' + x.tasks.length + ' done' })),
        h('div', { class: 'g tr-brief', data: { brief: 'tasks' } }, x.tasks.map(([key, text]) => h('button', { class: 'kv', data: { task: key }, onclick: () => { t.done[key] = true; api.close(); DO[key](); } },
          h('span', { class: 'k', text: text }), t.done[key] ? h('span', { class: 'ck on', data: { ticked: key }, html: RP.ui.icon('check', 14, 3.2) }) : h('span', { class: 'vv', html: RP.ui.icon('chev', 18) })))),
        h('p', { class: 'hint', text: 'The plan name at the top reopens this brief.' }),
        h('div', { class: 'acts pad tr-acts foot' },
          h('button', { class: 'bt tn bl', data: { act: 'duplicate' }, onclick: () => { api.close(); A.saveTemp(); } }, 'Duplicate as a new plan'),
          h('button', { class: 'bt f bl', data: { act: 'view' }, onclick: () => api.close() }, 'View the plan')),
      ];
    } });
    return api;
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);

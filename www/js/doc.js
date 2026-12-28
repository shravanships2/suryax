/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved.
   Developed by Shravan Chaudhary for ST Green Energy, Agra. Proprietary software:
   not for copying or redistribution without his written permission. */
/* The design document: the plan as A4 pages the customer reads and signs and the team builds from.
   Project details, the top view, 3D views, the roof with its sizes, what stands around the roof,
   the structure plan with the column positions, the side view, the steel by colour, sun and shade,
   notes and approval. Every page is drawn on a canvas (3D pictures from the scene, drawings and
   text in 2D), shown in a preview, and the pages are joined into a PDF by a small writer of our own:
   one JPEG a page. No library, no network. */
(function (root) {
  const RP = root.RP, A = RP.app, SC = RP.scene, CAM = RP.cam, PL = RP.plan, U = RP.units, R = RP.report, K = RP.kit, G = RP.geo, SH = RP.shade;
  const { h, ic, sheet, toast, pick } = RP.ui;
  const hourText = R.hourText;      // (its own one printed "11:60 am")
  const D = (RP.doc = {});
  const PW = 1240, PH = 1754, MX = 70, TOP = 150, BOT = PH - 120;   // A4 at 150 dots an inch
  const C = { ink: '#1C1C1E', ink2: '#5A5A60', ink3: '#8E8E93', line: '#D6D6DB', soft: '#F5F6F3', green: '#2E7D32', greenD: '#1B5E20', mint: '#E7F3E8', gold: '#F9B233', red: '#C4261D', blue: '#1F5FBF', purple: '#7B4BB7', wall: '#3A3A40' };
  const font = (w, px) => w + ' ' + px + 'px Inter, system-ui, sans-serif';
  const mm = (v) => U.mm(Math.round(v));
  const kwText = (v) => String(Math.round(v * 100) / 100);
  const rad = (d) => (d * Math.PI) / 180;

  /* ---------- what the pages say ---------- */
  const FIELDS = { id: '', inverter: '', payment: '', excess: '', offering: '', chCable: 0, chInverter: 0, chFee: 0, dc: 0, ac: 0, la: 0, earth: 0, conduit: 0, notes: '', must: '' };
  const docOf = (p) => Object.assign({}, FIELDS, p.doc || {});
  /* The company's standing points, printed numbered under Additional Note on page 2 of every
     document (Company settings, Design PDF and video). For now, at Bharat's word (7 Dec 2026): points 1, 3 and 5
     of SolarSquare's page, word for word. */
  const POINTS = [
    'Additional charges to be included in the project cost and to be paid along with Design Approval Payment',
    '16-20 meters will be added in the Budgets for each floor beyond G+2 including all cables and conduits',
    'We have assumed the shortest possible cable routing. Any extra cable consumed due to extra cable routing as per customer\u2019s request will be charged separately and must be settled with payment milestone following Design Approval',
  ].join('\n');
  // logo: a picture chosen in Company settings, Company (a PNG data URL); empty means the ST Green logo
  // askName, askRole, askPhone (6.18.2, build 159): whom a client calls about a design, on the message that goes with
  // it; empty: the first of the phone numbers
  const COMPANY = { name: 'ST Green Energy', phone: '97626 69501 · 97626 69702', web: 'stgreenenergy.in', points: POINTS, logo: '', askName: '', askRole: '', askPhone: '' };
  const company = (S) => Object.assign({}, COMPANY, (S || A.S).company || {});
  const pointsOf = (co) => String(co.points || '').split('\n').map((t) => t.trim()).filter(Boolean);
  /* the Notes and approval page: the last page of the PDF, a separate PDF to print and sign, or none */
  const APPROVAL = { last: 'Last page', separate: 'Separate PDF', none: 'Not included' };
  // the company's; 7.0.0: a plan may have its own (Plan settings)
  // (7.0.0: a design from a phone call is not approved, on paper neither)
  const approval = (p) => { if (p && p.told) return 'none'; const own = p && p.own && p.own.approval; return APPROVAL[own] ? own : APPROVAL[A.S.approval] ? A.S.approval : 'last'; }, approvalNow = () => approval(A.state.plan);
  const APP = { name: 'SuryaX', line: 'Solar Roof Planner', by: 'Shravan Chaudhary' };
  /* the pictures the pages carry: the company's logo and the icon of the app */
  const ART = { logo: 'img/stg-logo.svg', icon: 'img/app-icon.png' }, art = {}, artSrc = {};
  const logoSrc = () => company().logo || ART.logo;
  const srcOf = (k) => (k === 'logo' ? logoSrc() : ART[k]);
  const loadArt = () => Promise.all(Object.keys(ART).map((k) => (art[k] && artSrc[k] === srcOf(k) ? null : new Promise((ok) => {
    const im = new Image(), src = srcOf(k);
    im.onload = () => { art[k] = im; artSrc[k] = src; ok(); };
    im.onerror = () => { art[k] = null; ok(); };
    im.src = src;
  }))));
  // the ST Green ID: the lead code of the plan's lead in Arka (6.0), else as typed in Project details;
  // no number is made up in its place
  const projectId = (p) => String((p.lead && p.lead.code) || docOf(p).id || '').trim();
  /* 6.14: a table by its panels, "6-panel table (2 × 3)" */
  const setLabel = (kit, key) => K.setName(key);
  // 6.16.0: short, for a narrow column: "8-panel (2 × 4)", "20-panel (10 + 10)"
  const setShort = (key) => K.setName(key, { short: true }) + ' (' + (K.partsOf(key).length > 1 ? K.partsOf(key).map(K.panelsOfKey).join(' + ') : String(key).replace('x', ' × ')) + ')';
  // (team: with the supplier's name, for Arka; the customer never reads it)
  function structureText(p, res, team) {
    const st = p.solar.structure, kit = p.solar.kit || K.KIT;
    // 6.18.0: by its height, as the trade asks for it; the mm in the column heights of the same line
    if (st.kind !== 'prefab') return RP.types.docText(p, A.S);
    const t = res.ours.filter((g) => g.size).map((g) => setLabel(kit, g.size));
    // the column heights are part of what is offered, so they are named with the structure: 6.6, in mm,
    // front and back, per table when the tables differ. 6.13.0: the structure type by its name
    return RP.types.docText(p, A.S, team) + (RP.types.footOf(p) === 'pedestal' ? ' on civil pedestals' : '') + (t.length ? ' · ' + t.join(', ') : '') + columnsText(res);
  }
  /* 6.6 (Bharat, 9 Dec: "use proper terms", of "columns 300 mm longer than standard"): the column heights
     as a specification, in mm, front and back; per table when the tables differ */
  const colHeights = (g) => mm(g.kg.colF) + ' mm (front) and ' + mm(g.kg.colB) + ' mm (rear)';
  function columnsText(res) {
    const kt = res.ours.filter((g) => g.kg);
    if (!kt.length) return '';
    if (kt.every((g) => g.kg.colF === kt[0].kg.colF && g.kg.colB === kt[0].kg.colB)) return ' · Column height ' + colHeights(kt[0]);
    return ' · Column height: ' + kt.map((g) => g.name + ' ' + colHeights(g)).join('; ');
  }
  /* 7.0.0: a wall in the running text of the document: by its number, as on the roof dimensions, and its side ("wall 3 (rear)"; where the roof goes on "side 2 (right)"). On the drawings and as a
     label: PL.wallBoth ("Wall 3, rear") */
  const wayAt = (w, i) => PL.wayOf(w, G.edge(w.poly, i).n);
  const wallAt = (w, i, line) => (line ? 'side ' : 'wall ') + (i + 1) + ' (' + wayAt(w, i) + ')';
  // in a table whose head says "from the walls": "4 right"
  const wallIn = (w, i) => (typeof i === 'string' ? PL.wallName(w, i) : (i + 1) + ' ' + wayAt(w, i));   // (or the headroom, the upper floor that stands before the wall)
  const wallsAt = (w, list, line) => (list.length === w.poly.length ? 'all walls' : list.length === 1 ? wallAt(w, list[0], line) : (line ? 'sides ' : 'walls ') + list.map((i) => i + 1).join(', ') + ' (' + list.map((i) => wayAt(w, i)).join(', ') + ')');
  function overhangText(res, none) {
    const out = [];
    for (const g of res.ours) for (const o of (g.fit && g.fit.out) || []) out.push(mm(o.mm) + ' mm past ' + wallAt(res.W.by.get(g.surf.root) || g.surf, o.i) + (res.ours.length > 1 ? ', ' + g.name : ''));
    // 7.0.0: and what stands over a parapet without reaching past the house: "None" stood here of a table 150 mm over the wall shared with the neighbour
    for (const g of res.ours) if (!((g.fit && g.fit.out) || []).length) for (const o of (g.fit && g.fit.walls) || []) out.push(mm(o.over) + ' mm over the parapet of ' + wallAt(g.surf, o.i) + (res.ours.length > 1 ? ', ' + g.name : ''));
    return out.length ? (none ? 'Overhang, ' : '') + out.join(', ') : none || 'None';
  }
  const panelText = (p) => { const x = K.panelById(A.S.panels, p.solar.panel); return (x ? x.make + ' ' + x.name + ', ' : '') + p.solar.watt + ' W'; };
  const northVec = (W) => { const t = rad(-W.faces - 180); return [Math.sin(t), Math.cos(t)]; };
  const bearing = (W, v) => G.norm360((Math.atan2(v[0], v[1]) * 180) / Math.PI + W.faces + 180);
  const dateText = () => new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

  /* ---------- drawing ---------- */
  /* a box with round corners as a path (fill or stroke after) */
  function roundRect(ctx, x, y, w, hh, r) {
    ctx.beginPath(); ctx.moveTo(x + r, y); ctx.lineTo(x + w - r, y); ctx.arcTo(x + w, y, x + w, y + r, r); ctx.lineTo(x + w, y + hh - r); ctx.arcTo(x + w, y + hh, x + w - r, y + hh, r);
    ctx.lineTo(x + r, y + hh); ctx.arcTo(x, y + hh, x, y + hh - r, r); ctx.lineTo(x, y + r); ctx.arcTo(x, y, x + r, y, r); ctx.closePath();
  }
  function text(ctx, s, x, y, o) {
    o = o || {};
    ctx.font = font(o.w || 400, o.px || 22);
    // o.max (7.0.0): never wider than that: the headline of the annual shade ran past the margin
    if (o.max) { const wide = ctx.measureText(String(s)).width; if (wide > o.max) ctx.font = font(o.w || 400, Math.floor(((o.px || 22) * o.max * 2) / wide) / 2); }
    ctx.fillStyle = o.c || C.ink; ctx.textAlign = o.al || 'left'; ctx.textBaseline = o.bl || 'alphabetic';
    // o.halo: a white edge round the letters, so a name stays readable over the lines of a drawing
    if (o.halo) { ctx.save(); ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 5; ctx.lineJoin = 'round'; ctx.strokeText(String(s), x, y); ctx.restore(); }
    ctx.fillText(String(s), x, y);
    return ctx.measureText(String(s)).width;
  }
  /* 7.0.0: where a line may be broken: a number stays with its unit, "2 × 3" and "Table 2:" stay whole ("6-panel table (2" ended a line, "× 3)" began the next) */
  const words = (s) => String(s).replace(/(\d) × (?=\d)/g, '$1\u00a0×\u00a0').replace(/(\d) (?=(?:mm|m²|m|kWp|kW|W|ft|in|am|pm)(?![\w²]))/g, '$1\u00a0').replace(/\b(Table|Wall|wall) (?=\d)/g, '$1\u00a0').split(/[^\S\u00a0]+/).map((q) => q.replace(/\u00a0/g, ' '));
  /* text broken into lines of at most maxW; returns the y under the last line */
  function wrap(ctx, s, x, y, maxW, lh, o) {
    o = o || {};
    ctx.font = font(o.w || 400, o.px || 22);
    for (const para of String(s || '').split('\n')) {
      let line = '';
      for (const word of words(para)) {
        const t = line ? line + ' ' + word : word;
        if (line && ctx.measureText(t).width > maxW) { text(ctx, line, x, y, o); y += lh; line = word; } else line = t;
      }
      if (line) { text(ctx, line, x, y, o); y += lh; }
    }
    return y;
  }
  const seg = (ctx, a, b) => { ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); };
  function path(ctx, pts, close) { ctx.beginPath(); pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); if (close !== false) ctx.closePath(); }
  function shape(ctx, pts, o) { path(ctx, pts); if (o.fill) { ctx.fillStyle = o.fill; ctx.fill(); } if (o.stroke) { ctx.strokeStyle = o.stroke; ctx.lineWidth = o.lw || 2; ctx.setLineDash(o.dash || []); ctx.stroke(); ctx.setLineDash([]); } }
  /* where along the line p to q a number w wide stands on none of the boxes: the share of the line, from its middle outwards, or null */
  function slot(p, q, w, px, boxes) {
    const dx = q[0] - p[0], dy = q[1] - p[1], L = Math.hypot(dx, dy) || 1, ux = Math.abs(dx) / L, uy = Math.abs(dy) / L, hx = (w / 2 + 6) * ux + px * 0.7 * uy, hy = (w / 2 + 6) * uy + px * 0.7 * ux;
    const free = (k) => { const x = p[0] + dx * k, y = p[1] + dy * k; return !boxes.some((r) => x - hx < r[2] && x + hx > r[0] && y - hy < r[3] && y + hy > r[1]); }, k = [0.5, 0.4, 0.6, 0.3, 0.7, 0.2, 0.8].find((v) => Math.min(v, 1 - v) * L > w / 2 + 4 && free(v));
    return k == null ? null : k;
  }
  // the box of a number that stands past the end q of its line, gap px beyond it (dim, o.beyond); SHORT: what a line needs besides its number
  const SHORT = 26;
  function beyond(p, q, w, px, gap) {
    const L = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, ux = (q[0] - p[0]) / L, uy = (q[1] - p[1]) / L, hw = w / 2 + 5, hh = px * 0.68, k = gap + Math.abs(ux) * hw + Math.abs(uy) * hh, c = [q[0] + ux * k, q[1] + uy * k];
    return [c[0] - hw, c[1] - hh, c[0] + hw, c[1] + hh];
  }
  /* a dimension between two page points, its line `off` pixels along the unit normal n */
  function dim(ctx, a, b, n, off, label, o) {
    o = o || {};
    const a2 = [a[0] + n[0] * off, a[1] + n[1] * off], b2 = [b[0] + n[0] * off, b[1] + n[1] * off], px = o.px || 19;
    ctx.strokeStyle = o.c || C.ink2; ctx.lineWidth = 1.5; ctx.setLineDash([]);
    const e = off >= 0 ? 7 : -7;
    seg(ctx, a, [a2[0] + n[0] * e, a2[1] + n[1] * e]); seg(ctx, b, [b2[0] + n[0] * e, b2[1] + n[1] * e]); seg(ctx, a2, b2);
    const dx = b2[0] - a2[0], dy = b2[1] - a2[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L;
    for (const q of [a2, b2]) seg(ctx, [q[0] - (ux + n[0]) * 6, q[1] - (uy + n[1]) * 6], [q[0] + (ux + n[0]) * 6, q[1] + (uy + n[1]) * 6]);
    // the number reads from the bottom or from the right of the page, never upside down
    let ang = Math.atan2(dy, dx);
    if (ang > Math.PI / 2 - 0.01) ang -= Math.PI; else if (ang < -Math.PI / 2 - 0.01) ang += Math.PI;
    ctx.save();
    ctx.font = font(600, px);
    const w = ctx.measureText(label).width;
    // (7.0.0: o.shy: boxes the number does not stand on, the civil blocks of another table: it slides along its line)
    let mid = 0.5;
    // (7.0.0, the fifth improvement round: 725 and 899 lay over their own arrows and the line of the wall: a number longer than its line stands level beyond the wall, o.beyond px past the end b)
    if (o.beyond != null && w + SHORT > L) {
      const c = beyond(a2, b2, w, px, o.beyond);
      seg(ctx, b2, [b2[0] + ux * o.beyond, b2[1] + uy * o.beyond]);
      ctx.fillStyle = '#FFFFFF'; ctx.fillRect(c[0], c[1], c[2] - c[0], c[3] - c[1]);
      ctx.fillStyle = o.tc || C.ink; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(label, (c[0] + c[2]) / 2, (c[1] + c[3]) / 2 + 1);
      if (o.said) o.said.push(c);
      ctx.restore(); return;
    }
    if (o.shy) mid = slot(a2, b2, w, px, o.shy) || 0.5;
    ctx.translate(a2[0] + dx * mid, a2[1] + dy * mid); ctx.rotate(ang);
    // a number wider than its line, between two others: a row further out (the short bay where two sets join)
    if (o.step && w + 12 > L) { const sn = Math.sin(-ang), cs = Math.cos(-ang), k = Math.sign(off) * o.step; ctx.translate((n[0] * cs - n[1] * sn) * k, (n[0] * sn + n[1] * cs) * k); }
    ctx.fillStyle = '#FFFFFF'; ctx.fillRect(-w / 2 - 5, -px * 0.72, w + 10, px * 1.36);
    ctx.fillStyle = o.tc || C.ink; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(label, 0, 1);
    // (o.said: a list that takes the box of each number on the page, so that a name can keep clear of it)
    if (o.said) { const m = ctx.getTransform(), k = o.said.k, c = [(m.e - o.said.e) / k, (m.f - o.said.f) / k], cs = Math.abs(Math.cos(ang)), sn = Math.abs(Math.sin(ang)), hw = w / 2 + 5, hh = px * 0.68; o.said.push([c[0] - hw * cs - hh * sn, c[1] - hw * sn - hh * cs, c[0] + hw * cs + hh * sn, c[1] + hw * sn + hh * cs]); }
    ctx.restore();
  }
  /* a round mark with a letter or number */
  function tag(ctx, p, s, o) {
    o = o || {};
    const r = o.r || 17;
    ctx.beginPath(); ctx.arc(p[0], p[1], r, 0, 7); ctx.fillStyle = o.fill || C.green; ctx.fill();
    text(ctx, s, p[0], p[1] + 1, { w: 700, px: r * 1.05, c: '#FFFFFF', al: 'center', bl: 'middle' });
  }
  /* plan mm to page pixels, the front of the house at the bottom of the box */
  function fit2d(bb, box, padPx) {
    const s = Math.min((box.w - 2 * padPx) / Math.max(1, bb[2] - bb[0]), (box.h - 2 * padPx) / Math.max(1, bb[3] - bb[1]));
    const ox = box.x + box.w / 2 - (s * (bb[0] + bb[2])) / 2, oy = box.y + box.h / 2 + (s * (bb[1] + bb[3])) / 2;
    return { s, P: (p) => [ox + s * p[0], oy - s * p[1]], N: (n) => [n[0], -n[1]] };
  }
  function northArrow(ctx, W, x, y) {
    const n = northVec(W), a = Math.atan2(n[0], n[1]);
    ctx.save(); ctx.translate(x, y); ctx.rotate(a);
    path(ctx, [[0, -34], [13, 6], [0, -2], [-13, 6]]); ctx.fillStyle = C.red; ctx.fill();
    ctx.restore();
    text(ctx, 'N', x + Math.sin(a) * 50, y - Math.cos(a) * 50 + 1, { w: 700, px: 22, al: 'center', bl: 'middle' });
    ctx.beginPath(); ctx.arc(x, y, 5, 0, 7); ctx.fillStyle = C.ink; ctx.fill();
  }
  // plate: a light plate under it as long as the bar (7.0.0: 5 m stuck out of a plate of one length)
  function scaleBar(ctx, T, x, y, plate) {
    const steps = [500, 1000, 2000, 5000, 10000, 20000], len = steps.find((v) => v * T.s > 110) || 20000;
    if (plate) { ctx.fillStyle = 'rgba(255,255,255,0.88)'; ctx.fillRect(x - 20, y - 40, len * T.s + 40, 58); }
    ctx.strokeStyle = C.ink; ctx.lineWidth = 3; seg(ctx, [x, y], [x + len * T.s, y]);
    ctx.lineWidth = 2; seg(ctx, [x, y - 7], [x, y + 7]); seg(ctx, [x + len * T.s, y - 7], [x + len * T.s, y + 7]);
    text(ctx, len / 1000 + ' m', x + (len * T.s) / 2, y - 12, { px: 18, w: 600, al: 'center' });
  }
  /* a picture set into a box, kept whole, with a hairline round it */
  function picture(ctx, img, box) {
    ctx.fillStyle = C.soft; ctx.fillRect(box.x, box.y, box.w, box.h);
    if (img) {
      const s = Math.min(box.w / img.width, box.h / img.height), w = img.width * s, hh = img.height * s;
      ctx.drawImage(img, box.x + (box.w - w) / 2, box.y + (box.h - hh) / 2, w, hh);
    } else text(ctx, 'The 3D view is not available on this phone', box.x + box.w / 2, box.y + box.h / 2, { al: 'center', c: C.ink3 });
    ctx.strokeStyle = C.line; ctx.lineWidth = 1.5; ctx.strokeRect(box.x, box.y, box.w, box.h);
  }
  /* rows of name and value; returns the y under the table */
  function kvTable(ctx, x, y, w, title, rows, o) {
    o = o || {};
    const rh = o.rh || 50, split = o.split || 0.42;
    if (title) { text(ctx, title, x, y + 26, { w: 700, px: 24, c: C.greenD }); y += 42; }
    ctx.strokeStyle = C.ink; ctx.lineWidth = 2; seg(ctx, [x, y], [x + w, y]);
    for (const [k, v] of rows) {
      // (7.0.0: a long value goes on in a second line; it was cut off: "26 Oct to 1 Mar and 18 Mar to 15 S...")
      ctx.font = font(600, 21);
      const lines = linesOf(ctx, v == null ? '' : String(v), w * (1 - split) - 20).slice(0, 3), hh = Math.max(rh, 14 + lines.length * 28);
      text(ctx, k, x + 14, y + hh / 2 + 1, { px: 21, c: C.ink2, bl: 'middle' });
      lines.forEach((ln, j) => text(ctx, ln, x + w * split, y + hh / 2 + 1 + (j - (lines.length - 1) / 2) * 28, { px: 21, w: 600, bl: 'middle' }));
      y += hh;
      ctx.strokeStyle = C.line; ctx.lineWidth = 1.5; seg(ctx, [x, y], [x + w, y]);
    }
    return y;
  }
  /* A table as on SolarSquare's project details page: every cell boxed in black, the names (first
     column) in bold; o.head: the first row is a heading, bold on both sides; o.boldLast: the last row
     bold (a total). Returns the y under it. */
  function boxTable(ctx, x, y, w, rows, o) {
    o = o || {};
    const rh0 = o.rh || 52, xs = x + w * (o.split || 0.38), px = o.px || 22, lh = Math.round(px * 1.36);
    rows.forEach(([k, v], i) => {
      const bold = (o.head && i === 0) || (o.boldLast && i === rows.length - 1), none = v == null || v === '';
      // 6.6: a long value (the structure with its column heights) takes a second line, not an ellipsis
      ctx.font = font(bold ? 700 : 400, px);
      const lines = linesOf(ctx, none ? '' : String(v), x + w - xs - 28).slice(0, 3), rh = Math.max(rh0, 18 + lines.length * lh);
      ctx.strokeStyle = C.ink; ctx.lineWidth = 2; ctx.strokeRect(x, y, w, rh); seg(ctx, [xs, y], [xs, y + rh]);
      text(ctx, k, x + 14, y + rh / 2 + 1, { px, w: 700, bl: 'middle' });
      lines.forEach((ln, j) => text(ctx, ln, xs + 14, y + rh / 2 + 1 + (j - (lines.length - 1) / 2) * lh, { px, w: bold ? 700 : 400, bl: 'middle', c: none ? C.ink3 : C.ink }));
      y += rh;
    });
    return y;
  }
  /* words into lines no wider than maxW, in the font set on ctx */
  function linesOf(ctx, s, maxW) {
    const out = [];
    let line = '';
    for (const word of words(s)) {
      const t = line ? line + ' ' + word : word;
      if (line && ctx.measureText(t).width > maxW) { out.push(line); line = word; } else line = t;
    }
    if (line) out.push(line);
    return out.length ? out : [''];
  }
  /* the same look with columns: the names in a bold row, one row of values under them */
  function boxGrid(ctx, x, y, w, head, vals, o) {
    o = o || {};
    const rh = o.rh || 52, px = o.px || 22, cw = w / head.length;
    [head, vals].forEach((row, r) => row.forEach((t, i) => {
      const cx = x + i * cw;
      ctx.strokeStyle = C.ink; ctx.lineWidth = 2; ctx.strokeRect(cx, y + r * rh, cw, rh);
      text(ctx, String(t), cx + 14, y + r * rh + rh / 2 + 1, { px, w: r ? 400 : 700, bl: 'middle' });
    }));
    return y + 2 * rh;
  }
  /* a table with columns: cols [{ t, w (share), al }], rows of cells; returns the y under it */
  const rowHeight = (n, rh) => rh + (n - 1) * 24;
  function grid(ctx, x, y, w, cols, rows, o) {
    o = o || {};
    const rh = o.rh || 44, px = o.px || 20, xs = [];
    let cx = x;
    for (const c of cols) { xs.push(cx); cx += w * c.w; }
    // 7.0.0: a text wider than its cell is drawn as much smaller as it takes, 13 at the least ("1,000, Table 1, top purlin, north-east end" ran out of the page's margin)
    const fits = (v, i, bold) => { ctx.font = font(bold ? 600 : 400, px); const room = w * cols[i].w - 20, n = ctx.measureText(String(v)).width; return n > room ? Math.max(13, Math.floor((px * room) / n * 2) / 2) : px; };
    ctx.fillStyle = C.soft; ctx.fillRect(x, y, w, rh);
    cols.forEach((c, i) => text(ctx, c.t, c.al === 'right' ? xs[i] + w * c.w - 12 : xs[i] + 12, y + rh / 2 + 1, { px: px - 1, w: 700, c: C.ink2, bl: 'middle', al: c.al || 'left' }));
    ctx.strokeStyle = C.ink; ctx.lineWidth = 2; seg(ctx, [x, y], [x + w, y]);
    y += rh;
    for (const r of rows) {
      // (7.0.0: a cell of more than one line, { lines }: the row is as high as it takes)
      const n = Math.max(...r.map((v) => (v && v.lines ? v.lines.length : 1)));
      if (n > 1) {
        const hh = rowHeight(n, rh);
        r.forEach((v, i) => { const l = v && v.lines ? v.lines : [v == null ? '' : v]; l.forEach((s, k) => text(ctx, s, xs[i] + 12, y + hh / 2 + 1 + (k - (l.length - 1) / 2) * (px + 5), { px: fits(s, i, i === 1), w: i === 1 && o.bold !== false ? 600 : 400, bl: 'middle' })); });
        y += hh; ctx.strokeStyle = C.line; ctx.lineWidth = 1.5; seg(ctx, [x, y], [x + w, y]);
        continue;
      }
      r.forEach((v, i) => { if (v && v.tag) tag(ctx, [xs[i] + 28, y + rh / 2], v.tag, { r: 15, fill: v.fill }); else text(ctx, v == null ? '' : v, cols[i].al === 'right' ? xs[i] + w * cols[i].w - 12 : xs[i] + 12, y + rh / 2 + 1, { px: fits(v == null ? '' : v, i, i === 1), w: i === 1 && o.bold !== false ? 600 : 400, bl: 'middle', al: cols[i].al || 'left' }); });
      y += rh;
      ctx.strokeStyle = C.line; ctx.lineWidth = 1.5; seg(ctx, [x, y], [x + w, y]);
    }
    return y;
  }
  /* The frame of every page: the company's logo and the name of the page, a rule, and at the foot
     the page number. A detail is printed once: the website and the phones on page 1, the customer's
     name on the other pages. No line beside the logo, no credit here (it is on page 1). */
  function frame(ctx, title, p, n, N, sheet) {
    const co = company();
    ctx.fillStyle = '#FFFFFF'; ctx.fillRect(0, 0, PW, PH);
    if (art.logo && art.logo.width && art.logo.height) {
      const r = art.logo.width / art.logo.height, hh = Math.min(84, 520 / r);
      ctx.drawImage(art.logo, MX - 2, 104 - hh, hh * r, hh); marks.logo = true;
    }
    else { ctx.beginPath(); ctx.arc(MX + 17, 77, 17, 0, 7); ctx.fillStyle = C.gold; ctx.fill(); text(ctx, co.name.toUpperCase(), MX + 48, 90, { w: 700, px: 34, c: C.greenD }); }
    text(ctx, title, PW - MX, 90, { w: 600, px: 32, al: 'right' });
    ctx.strokeStyle = C.green; ctx.lineWidth = 3; seg(ctx, [MX, 118], [PW - MX, 118]);
    ctx.strokeStyle = C.line; ctx.lineWidth = 1.5; seg(ctx, [MX, PH - 92], [PW - MX, PH - 92]);
    if (sheet) {
      text(ctx, [p.site.customer, projectId(p)].filter(Boolean).join('   ·   '), MX, PH - 58, { px: 18, c: C.ink2 });
      text(ctx, dateText(), PW - MX, PH - 58, { px: 18, c: C.ink2, al: 'right' });
      return;
    }
    text(ctx, n === 1 ? [co.web, co.phone].filter(Boolean).join('   ·   ') : p.site.customer || '', MX, PH - 58, { px: 18, c: C.ink2 });
    text(ctx, 'Page ' + n + ' of ' + N, PW - MX, PH - 58, { px: 18, c: C.ink2, al: 'right' });
  }
  /* what was drawn on the page being made, for the tests: the logo, the credit */
  let marks = {};
  const caption = (ctx, s, y) => wrap(ctx, s, MX, y, PW - 2 * MX, 30, { px: 21, c: C.ink2 });
  /* 6.3.2: what the units rest on, as SolarSquare counts them: a year's units per kW, spread over the
     months, then this roof's tilt, facing and shade. long: page 10 says the months and the solar access too. */
  /* the note under every units figure; long: as on page 10, with the months and the terms of the trade;
     'months': the months without them (the Generation sheet of the app) */
  // (7.0.0: a city without units per kW has no figure, so no note under one)
  const estimate = (S, long) => S.unitsPerKwp == null ? (long === true ? 'Solar access: the share of annual generation retained after shading.' : '') : '*Indicative estimate: ' + U.num(S.unitsPerKwp) + ' units per kW a year' + (long === 'months' ? ', by month, adjusted for tilt, azimuth and shading.' : long ? ', distributed over the months, then adjusted for the tilt and azimuth of the panels and the shading on this roof.' : ', adjusted for the tilt, azimuth and shading on this roof.') + ' Actual generation depends on weather, dust, cleaning and grid availability.' + (long === true ? ' Solar access: the share of annual generation retained after shading.' : '');

  /* ---------- 3D pictures ---------- */
  // Every 3D picture is lit by the sun of 21 December at noon and seen from an angle the app works out
  // for itself (views.js): never the camera, the day or the time left on the screen.
  const PIC_HOUR = 12;
  const VW = RP.views, yawTo = VW.yawTo;
  const around = (bb, padMm) => [bb[0] - padMm, bb[1] - padMm, bb[2] + padMm, bb[3] + padMm];
  /* a picture w by hh px: pose(aspect) gives the camera for that shape of picture; hour: the sun on
     21 December */
  function snap(w, hh, pose, hour) {
    return SC.shot(w, hh, () => {
      SC.setSun(SH.sunAt(A.PS().location, A.state.res.W.faces, '12-21', hour == null ? PIC_HOUR : hour));
      const to = pose(w / hh);
      if (to) CAM.go(to, { now: true, keepOut: false });
    });
  }
  /* a true plan of the box (mm, [x0, y0, z0, x1, y1, z1]): straight down at every point, so a high
     thing is not drawn further out than it stands */
  // 6.3.1: without the worker: seen from straight above he is a dot with a long shadow, and the plan has
  // its scale bar
  let personAt = null;
  const snapPlan = (w, hh, box, hour) => {
    if (personAt) SC.setPerson(null);
    try { return SC.shot(w, hh, () => SC.setSun(SH.sunAt(A.PS().location, A.state.res.W.faces, '12-21', hour == null ? PIC_HOUR : hour)), [box[0], box[1], box[3], box[4], box[5]]); } finally { if (personAt) SC.setPerson(personAt); }
  };
  const bestPose = (res, o) => (aspect) => VW.best(res, Object.assign({ aspect, margin: 0.05 }, o));
  /* our house, what stands on it and what is close round it, from the ground up */
  const siteBox = (res) => {
    const H = res.W.house, b = VW.box(res, { pad: 2500 });
    if (!H || !H.cont) return b;
    // 7.0.0, a part of a roof: that part in the middle, with what stands on the roof and what others have built within 4 m of it; not the building as it is drawn past it
    const near = G.bbox(H.part).map((v, i) => v + (i < 2 ? -4000 : 4000)), pts = H.part.slice();
    for (const w of res.W.list) {
      if (w.id === H.id || w.shape === 'zone' || w.shape === 'hole') continue;
      if (w.own) { for (const q of w.poly) pts.push(q); continue; }
      const c = [Math.max(near[0], w.bb[0]), Math.max(near[1], w.bb[1]), Math.min(near[2], w.bb[2]), Math.min(near[3], w.bb[3])];
      if (c[0] < c[2] && c[1] < c[3]) pts.push([c[0], c[1]], [c[2], c[3]]);
    }
    for (const g of res.tables) if (g.on && (res.W.by.get(g.on) || {}).own) for (const q of g.steelFoot || g.foot) pts.push(q);
    const q = G.bbox(pts), pad = 1500;
    return [q[0] - pad, q[1] - pad, b[2], q[2] + pad, q[3] + pad, b[5]];
  };
  const firstTable = (res) => res.ours.find((k) => k.kg) || res.ours[0];

  /* ---------- the pages ---------- */
  /* 6.20.0: the design link of this design, when it has one, at the right of the title on page 1: a code for the phone's
     camera with the design's own code under it. On a phone a tap on it opens the page (D.pdf makes it a link) */
  const QR = 150;
  function linkOf(p) { const L = RP.linkui && RP.linkui.current(p), url = L ? RP.linkui.url(L) : '', q = url ? RP.qr.make(url) : null; return q ? { L, url, q } : null; }
  function linkBox(ctx, k) {
    const { L, url, q } = k, m = QR / q.n, x = PW - MX - QR, y = TOP + 700 + 28;
    ctx.fillStyle = '#000000';
    for (let r = 0; r < q.n; r++) for (let c = 0; c < q.n; c++) if (q.bits[r * q.n + c]) { const x0 = Math.round(x + c * m), y0 = Math.round(y + r * m); ctx.fillRect(x0, y0, Math.round(x + (c + 1) * m) - x0, Math.round(y + (r + 1) * m) - y0); }
    text(ctx, RP.link.codeText(L.code), x + QR / 2, y + QR + 26, { px: 17, c: C.ink2, al: 'center' });
    text(ctx, 'See it in 3D', x - 24, y + 30, { w: 700, px: 25, c: C.greenD, al: 'right' });
    text(ctx, L.approved || (A.state.plan && A.state.plan.told) ? 'Scan or tap to open' : 'Scan or tap to open and approve', x - 24, y + 60, { px: 18, c: C.ink2, al: 'right' });
    marks.link = { url, n: q.n, box: [x - 330, y - 8, QR + 338, QR + 44] };
  }
  /* the picture of a design for the customer's design page: what stands there until its 3D view is drawn, and in its place
     on a phone that cannot draw one. Seen and lit as the page opens. A small picture as a data URL, '' without 3D */
  D.poster = function (w, hh) {
    const st = A.state, p = st.plan, res = st.res;
    if (!p || !res || !SC.ok) return '';
    const cam = CAM.state();
    SC.shotMode(true); SC.build(res, p, {});
    try {
      // (7.0.0: as the page opens: without the building of others that hides a part of the panels)
      const pose = VW.best(res, RP.look.frame.COVER), back = SC.unseen(pose ? VW.hiding(res, pose, 0.05) : []);
      let c = null;
      try { c = snap(w, hh, () => pose, 10.6); } finally { back(); }
      if (!c) return '';
      const u = c.toDataURL('image/webp', 0.66);
      return /^data:image\/webp/.test(u) ? u : c.toDataURL('image/jpeg', 0.62);
    } catch (e) { console.log('ROOFAPP error poster ' + (e && e.message)); return ''; } finally { SC.shotMode(false); CAM.setState(cam); A.sunNow(); A.rebuild(); SC.request(); }
  };

  function cover(ctx, x) {
    const { p, res, S } = x, sh = res.shade;
    x.hero = snap(1100, 700, bestPose(res));
    picture(ctx, x.hero, { x: MX, y: TOP, w: PW - 2 * MX, h: 700 });
    let y = TOP + 700 + 70;
    text(ctx, 'Rooftop solar design', MX, y, { w: 700, px: 52, c: C.greenD });
    const lk = linkOf(p);
    if (lk) linkBox(ctx, lk);
    // (7.0.0: nothing here says what is not measured: the customer never sees it, the person who sends it does before)
    y += 56;
    text(ctx, p.site.customer || 'Customer', MX, y, { w: 600, px: 34 });
    y += 38;
    if (R.placeText(p)) y = wrap(ctx, R.placeText(p), MX, y, PW - 2 * MX - (lk ? QR + 30 : 0), 30, { px: 23, c: C.ink2 }) + 4;
    text(ctx, [projectId(p), dateText(), lk ? 'Design ' + lk.L.rev : '', p.site.executive ? 'Prepared by ' + p.site.executive : ''].filter(Boolean).join('   ·   '), MX, y + 8, { px: 21, c: C.ink3 });
    y += 54;
    const g0 = res.ours[0];
    const facts = [
      [kwText(res.kwp) + ' kWp', 'System size'],
      [res.count + ' × ' + p.solar.watt + ' W', 'Panels'],
      [R.facesText(res), 'Tilt and azimuth'],
      [sh ? Math.round(sh.score * 100) + '%' : 'Not calculated', 'Solar access'],
      res.units != null ? [U.num(Math.round(res.units / 10) * 10), 'Generation*, units a year'] : null,
      [g0 ? mm(Math.min(...res.ours.map((g) => g.front))) + ' to ' + mm(Math.max(...res.ours.map((g) => g.back))) + ' mm' : 'No panels', 'Panel height above roof'],
    ].filter(Boolean);
    const cw = (PW - 2 * MX - 2 * 22) / 3;
    facts.forEach(([v, k], i) => {
      const bx = MX + (i % 3) * (cw + 22), by = y + Math.floor(i / 3) * 142;
      ctx.fillStyle = C.soft; ctx.fillRect(bx, by, cw, 120);
      ctx.fillStyle = C.green; ctx.fillRect(bx, by, 6, 120);
      text(ctx, v, bx + 26, by + 58, { w: 700, px: 32 });
      text(ctx, k, bx + 26, by + 94, { px: 20, c: C.ink2 });
    });
    y += 2 * 142 + 30;
    y = wrap(ctx, 'Structure: ' + structureText(p, res), MX, y, PW - 2 * MX, 32, { px: 23, w: 600 });
    // 6.6: the shade over the year in one line (the shade page has the analysis). 7.0.0: the same line as in the message, the video and the link
    const yt = R.clientLine(p, S, res, x.year);
    if (yt) {
      ctx.beginPath(); ctx.arc(MX + 7, y - 8, 7, 0, 7); ctx.fillStyle = yt.ok ? C.green : C.gold; ctx.fill();
      y = wrap(ctx, yt.text, MX + 24, y + 2, PW - 2 * MX - 24, 30, { px: 21, w: 600, c: yt.ok ? C.greenD : '#7A4B00' });
    }
    wrap(ctx, estimate(S), MX, y + 12, PW - 2 * MX, 28, { px: 19, c: C.ink2 });
    // the app and its developer: here and on no other page
    const yb = PH - 92 - 32;
    let cx = MX;
    if (art.icon) { ctx.drawImage(art.icon, cx, yb - 27, 36, 36); cx += 46; }
    cx += text(ctx, APP.name, cx, yb, { w: 700, px: 21, c: C.greenD }) + 10;
    text(ctx, APP.line, cx, yb, { px: 20, c: C.ink2 });
    ctx.font = font(600, 20);
    const nw = ctx.measureText(APP.by).width;
    text(ctx, APP.by, PW - MX, yb, { px: 20, w: 600, al: 'right' });
    text(ctx, 'Developed by', PW - MX - nw - 8, yb, { px: 20, c: C.ink2, al: 'right' });
    marks.credit = true;
  }
  /* Page 2 as SolarSquare's project details page (Bharat, 7 Dec 2026: "the table like them exactly"):
     the same rows in the same order, each table boxed in black with the names in bold, the additional
     charges in rupees as plain numbers, the company's standing points numbered under Additional notes,
     then the cable lengths. 7.0.0: the names of the rows in the words of the app (docs/now/words.md). A charge of nothing is printed (0 is an
     answer); a detail nobody typed is not, nor a table of cable lengths that are all 0: "To be confirmed" four times and five zeros stood in the
     customer's paper (the first improvement round, open point) */
  function details(ctx, x) {
    const { p, res } = x, d = docOf(p), co = company(), w = PW - 2 * MX, n = (v) => (v ? U.num(v) : '0');
    // 6.8: with the Electrical layout in this PDF, the inverter's place and the lengths to order come from it,
    // unless they were typed in Project details
    const el = elecIn(res), len = (typed, k) => (+typed ? typed : el && el.totals[k].order ? el.totals[k].order : 0);
    let y = boxTable(ctx, MX, TOP + 24, w, [
      ['Customer', p.site.customer], ['ST Green ID', projectId(p)], ['System size', kwText(res.kwp) + ' kWp'],
      ['Structure', structureText(p, res)], ['Inverter location', (d.inverter === 'Terrace' ? 'Roof' : d.inverter) || (el ? D.inverterAt(res) : '')], ['Payment type', d.payment],
      ['Excess cable consumption', d.excess], ['Overhang', overhangText(res)], ['Offering type', d.offering],
    ].filter((r) => String(r[1] == null ? '' : r[1]).trim()));
    y = boxTable(ctx, MX, y + 46, w, [
      ['Additional charges', '₹'], ['Extra cable cost', n(d.chCable)], ['Inverter location charge', n(d.chInverter)],
      ['Convenience fees', n(d.chFee)], ['Total additional charges', n((+d.chCable || 0) + (+d.chInverter || 0) + (+d.chFee || 0))],
    ], { head: true, boldLast: true });
    const points = pointsOf(co);
    if (points.length) {
      text(ctx, 'Additional notes', MX - 8, y + 72, { w: 700, px: 27 });
      y += 120;
      points.forEach((t, i) => { text(ctx, i + 1 + '.', MX + 24, y, { px: 22 }); y = wrap(ctx, t, MX + 58, y, w - 64, 32, { px: 22 }) + 8; });
      y -= 40;
    }
    const lens = [len(d.dc, 'dc'), len(d.ac, 'ac'), len(d.la, 'la'), len(d.earth, 'earth'), len(d.conduit, 'conduit')];
    if (lens.some((v) => v > 0)) y = boxGrid(ctx, MX + 20, y + 96, w - 40, ['DC', 'AC', 'LA', 'Earthing', 'Conduit'], lens.map(n));
    // the Notes and approval page not in this PDF: the project's notes are printed here, never lost
    if (approvalNow() === 'last') return;
    for (const [title, s] of [['Notes', [p.site.notes, d.notes].filter((t) => t && t.trim()).join('\n')], ['Before installation, the customer will arrange', d.must]]) {
      if (!s || !s.trim() || y > BOT - 110) continue;
      text(ctx, title, MX, y + 66, { w: 700, px: 24, c: C.greenD });
      y = wrap(ctx, s, MX, y + 104, w, 30, { px: 21 }) - 26;
    }
  }
  /* The roof from straight above, to scale. The list of tables is printed only when there is more
     than one: with one table it would repeat page 1. */
  function topView(ctx, x) {
    const { p, res } = x, many = res.ours.length > 1, site = siteBox(res), part = !!(res.W.house && res.W.house.cont), box = { x: MX, y: TOP, w: PW - 2 * MX, h: many ? 1180 : 1400 };
    // 7.0.0, a part of a roof: the picture no higher than what it shows (never lower than 1,000), or half of it is the road
    if (part) box.h = Math.max(1000, Math.min(box.h, Math.round((box.w * (site[4] - site[1])) / (site[3] - site[0]))));
    picture(ctx, snapPlan(1100, box.h, site), box);
    // (7.0.0: on a light plate, as the scale: a shadow may lie under it)
    ctx.beginPath(); ctx.arc(box.x + box.w - 80, box.y + 96, 66, 0, 7); ctx.fillStyle = 'rgba(255,255,255,0.88)'; ctx.fill();
    northArrow(ctx, res.W, box.x + box.w - 80, box.y + 96);
    const s = Math.min(box.w / (site[3] - site[0]), box.h / (site[4] - site[1]));
    // 7.0.0: a part of a roof in use: its line with its name, here and on the roof dimensions; no picture carries it
    const use = res.W.house && areaOf(res.W.house), cx = (site[0] + site[3]) / 2, cy = (site[1] + site[4]) / 2;
    if (use) useLine(ctx, use.map((q) => [box.x + box.w / 2 + (q[0] - cx) * s, box.y + box.h / 2 - (q[1] - cy) * s]), box, 'chip');
    scaleBar(ctx, { s }, box.x + 36, box.y + box.h - 34, true);
    let y = box.y + box.h + 44;
    const room = Math.floor((BOT - y) / 25) - 1, all = res.ours.length > room ? res.ours.slice(0, room - 1) : res.ours;
    if (many) y = grid(ctx, MX, y, PW - 2 * MX, [{ t: 'Table', w: 0.16 }, { t: 'Size', w: 0.26 }, { t: 'Panels', w: 0.12 }, { t: 'Tilt', w: 0.12 }, { t: 'Azimuth', w: 0.14 }, { t: 'Height (mm)', w: 0.2 }],
      all.map((g) => [g.name, g.size ? setShort(g.size) : g.rows + ' × ' + g.cols, String(g.count), Math.round(g.tiltDeg * 10) / 10 + '°', Math.round(g.facing) + '° ' + RP.sun.compass(g.facing), mm(g.front) + ' to ' + mm(g.back)]).concat(all.length < res.ours.length ? [['+ ' + (res.ours.length - all.length) + ' tables', '', String(res.ours.slice(all.length).reduce((a, g) => a + g.count, 0)), '', '', '']] : []), { px: res.ours.length > 6 ? 17 : 19, rh: Math.min(44, Math.floor((BOT - y) / (Math.min(res.ours.length, room) + 1))) });
    if (!res.ours.length) caption(ctx, 'No panels placed.', y + 40);
    // 7.0.0: for the electrician: tables that look two ways (there is room: as many tables as that leave a line free)
    const ways = R.waysText(res); if (ways && y + 34 < BOT) caption(ctx, ways + '.', y + 30);
  }
  /* two more sides of the roof: the picture of page 1 is not shown again */
  function isoViews(ctx, x) {
    const hh = 690, w = PW - 2 * MX, res = x.res, asp = 1100 / hh;
    const one = VW.best(res, { aspect: asp, margin: 0.05 });
    const two = VW.best(res, { aspect: asp, margin: 0.05, side: -1, avoid: [one.yaw], pitch: 0.8 });
    const three = VW.best(res, { aspect: asp, margin: 0.05, avoid: [one.yaw, two.yaw], yaws: [one.yaw + Math.PI, two.yaw + Math.PI, one.yaw + 2.3, one.yaw - 2.3, two.yaw + 2.3, two.yaw - 2.3] });
    picture(ctx, snap(1100, hh, () => two), { x: MX, y: TOP, w, h: hh });
    picture(ctx, snap(1100, hh, () => three), { x: MX, y: TOP + hh + 30, w, h: hh });
    caption(ctx, 'Two more sides of the roof. Shadows: 21 December, 12 noon.', TOP + 2 * hh + 76);
  }

  /* ---------- 7.0.0: our roof on the plans of the document ----------
     A roof measured whole: its outline and the inside face of its parapet. A part of a roof (a roof-only plan): what was measured of it and nothing else (the coordinator, 27 Dec: the page printed
     13,200 x 12,400 of a terrace of which 7,200 x 6,400 was measured). The building is DRAWN some metres past the part for the pictures; of that no edge, no length and no area is on a plan: the
     real walls run on out of the drawing, as they do on site, and a side where the roof goes on is named, without an edge (RP.plan.measured) */
  const areaOf = (H) => (H.cont ? H.part : H.use) || null, USE = '#C98A12', USE_INK = '#7A5200';
  /* the thin line round the part in use, with its name: beside its corner highest on the page ('chip', on a picture) or inside it */
  function useLine(ctx, pts, box, how) {
    shape(ctx, pts, { stroke: USE, lw: 2.5 });
    const top = Math.min(...pts.map((q) => q[1])), [x0, y0] = pts.filter((q) => q[1] < top + 4).sort((a, b) => a[0] - b[0])[0], s = 'Area in use';
    if (how !== 'chip') {
      const c = G.centroid(pts), in0 = [[x0 + 12, y0 + 8], [x0 + 110, y0 + 28]].every((q) => G.inPoly(pts, q[0], q[1]));
      text(ctx, s, in0 ? x0 + 12 : c[0], in0 ? y0 + 24 : c[1], { px: 17, w: 600, c: USE_INK, halo: true, al: in0 ? 'left' : 'center' }); return;
    }
    ctx.font = font(600, 19);
    const w = ctx.measureText(s).width + 20, x = Math.max(box.x + 8, Math.min(box.x + box.w - w - 8, x0)), y = y0 - 38 > box.y + 6 ? y0 - 36 : y0 + 8;
    ctx.fillStyle = 'rgba(255,255,255,0.92)'; ctx.fillRect(x, y, w, 30);
    text(ctx, s, x + 10, y + 21, { px: 19, w: 600, c: USE_INK });
  }
  /* what a plan of the roof has to show: the roof, or the part with what stands on the roof round it */
  function roofBox(W, res) {
    const H = W.house;
    if (!H.cont) return H.bb;
    const pts = H.part.slice();
    for (const w of W.list) if (onRoof(W, w)) for (const q of w.poly) pts.push(q);
    for (const g of (res && res.tables) || []) if ((W.by.get(g.on) || {}).own) for (const q of g.foot) pts.push(q);
    return G.bbox(pts);
  }
  /* draws it and gives its walls: [{ i, e }], e the outer face as far as it is drawn */
  function ourRoof(ctx, W, T, box, o) {
    o = o || {};
    const H = W.house, M = PL.measured(H), fill = o.fill || '#FAFAF7', stroke = o.stroke || C.wall, lw = o.lw || 4;
    if (!M.part) {
      shape(ctx, H.poly.map(T.P), { fill, stroke, lw });
      if (H.par && o.inner !== false) shape(ctx, H.inner.map(T.P), { stroke: C.ink3, lw: 1.5 });
      if (H.use && o.use) useLine(ctx, H.use.map(T.P), box);
      return H.poly.map((_, i) => ({ i, e: G.edge(H.poly, i) }));
    }
    const tk = (i) => (M.inside && H.par && H.par.edges[i].h > 0 ? H.par.edges[i].t : 0), far = 90000, grow = (f) => { const q = G.insetEdges(M.poly, M.sides.map((s) => -f(s))); return q && !G.selfCrosses(q) ? q : M.poly; };
    const out = grow((s) => (s.goes ? far : tk(s.i))), inn = grow((s) => (s.goes ? far : 0)), walls = M.sides.filter((s) => !s.goes).map((s) => ({ i: s.i, e: G.edge(out, s.i) }));
    ctx.save(); ctx.beginPath(); ctx.rect(box.x, box.y, box.w, box.h); ctx.clip();
    if (o.beyond !== false) shape(ctx, out.map(T.P), { fill });
    for (const w of walls) {
      const f = o.beyond === false ? G.edge(M.poly, w.i) : w.e, b = G.edge(inn, w.i);
      ctx.strokeStyle = stroke; ctx.lineWidth = lw; seg(ctx, T.P(f.a), T.P(f.b));
      if (o.beyond !== false && o.inner !== false && tk(w.i) > 0) { ctx.strokeStyle = C.ink3; ctx.lineWidth = 1.5; seg(ctx, T.P(b.a), T.P(b.b)); }
    }
    if (o.use) useLine(ctx, M.poly.map(T.P), box);
    ctx.restore();
    return walls;
  }
  /* the roof and what stands on it: outlines, wall lengths, a mark on every item */
  function roofPlan(ctx, W, box, o) {
    o = o || {};
    // (room at its left and right for the names of the walls, more for those of the sides where a roof goes on)
    const H = W.house, M = PL.measured(H), beside = o.walls === false ? 0 : M.part ? 100 : 42, T = fit2d(roofBox(W, o.res), { x: box.x + beside, y: box.y, w: box.w - 2 * beside, h: box.h }, o.pad || 120), n = M.sides.length;
    ourRoof(ctx, W, T, box, { use: o.walls !== false });
    // 6.14: the walls below, dashed, where the parapet stands on the chajja edge (no column on the chajja)
    if (H.body && !M.part) shape(ctx, H.body.map(T.P), { stroke: C.ink3, lw: 1.5, dash: [8, 6] });
    const things = o.walls !== false ? W.list.filter((w) => w.poly && onRoof(W, w)).map((w) => G.bbox(w.poly.map(T.P))) : [];
    for (let i = 0; i < n; i++) {
      // (a side where the roof goes on: named by roofDims, which knows what stands beside it; no length)
      if (M.sides[i].goes) continue;
      const e = M.part ? M.sides[i].e : G.edge(H.poly, i);
      // 6.14: a roof typed inside its parapet is measured inside it, as on site
      const d = M.sides[i].e, tk = H.ins && H.par.edges[i].h > 0 ? H.par.edges[i].t * T.s : 0;
      if (o.walls !== false) dim(ctx, T.P(d.a), T.P(d.b), T.N(e.n), 46 + tk, mm(d.len), { px: 20 });
      const mid = T.P([(e.a[0] + e.b[0]) / 2 - e.n[0] * 0, (e.a[1] + e.b[1]) / 2]), off = (o.walls === false ? 34 : 88) + (M.part ? tk : 0);
      const name = PL.wallBoth(H, i), nn = T.N(e.n);
      // (beside an upright wall the name begins where its length has ended: "Wall 2, right" lay over the number)
      ctx.font = font(400, 17);
      const out = off + Math.abs(nn[0]) * Math.max(0, ctx.measureText(name).width / 2 - 24);
      // 7.0.0: the walls of a cut (an L, a T, a U) are named inside the roof, along the wall: outside, two names and two lengths met in one small corner
      if (!M.part && o.walls !== false && PL.cutOf(H.poly, i).length > 1) {
        // (at a place of the wall where nothing stands before it: under a staircase headroom the name was lost)
        const a = T.P(e.a), b = T.P(e.b), len = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = Math.abs(b[0] - a[0]) / len, uy = Math.abs(b[1] - a[1]) / len, hw = ctx.measureText(name).width / 2 + 4, hx = ux * hw + uy * 11, hy = uy * hw + ux * 11;
        const spot = (k) => [a[0] + (b[0] - a[0]) * k - nn[0] * (24 + tk), a[1] + (b[1] - a[1]) * k - nn[1] * (24 + tk)], clear = (q) => !things.some((t) => q[0] + hx > t[0] && q[0] - hx < t[2] && q[1] + hy > t[1] && q[1] - hy < t[3]);
        const free = [0.5, 0.35, 0.65, 0.2, 0.8, 0.1, 0.9].filter((k) => k === 0.5 || Math.min(k, 1 - k) * len > hw + 8).map(spot).find(clear), [x0, y0] = free || spot(0.5);
        let r = Math.atan2(b[1] - a[1], b[0] - a[0]); if (r > Math.PI / 2 + 0.01) r -= Math.PI; else if (r < -Math.PI / 2 + 0.01) r += Math.PI;
        const put = () => { ctx.save(); ctx.translate(x0, y0); ctx.rotate(r); text(ctx, name, 0, 1, { px: 16, c: free ? C.ink3 : C.ink2, al: 'center', bl: 'middle', halo: !free }); ctx.restore(); };
        // (no place without an object along the whole wall: over them, once they are drawn)
        if (free || !o.late) put(); else o.late.push(put);
      } else text(ctx, name, mid[0] + nn[0] * out, mid[1] + nn[1] * out + 1, { px: 17, c: C.ink3, al: 'center', bl: 'middle' });
    }
    return T;
  }
  function drawBlock(ctx, T, w, o) {
    const pts = w.poly.map(T.P);
    shape(ctx, pts, { fill: o.fill || '#E9EBE6', stroke: o.stroke || C.ink2, lw: o.lw || 2, dash: w.shape === 'zone' || w.shape === 'hole' ? [7, 5] : [] });
    // 6.14.1: a mumty or a room whose parapet stands on its chajja edge: its walls below, dashed, as on the house
    if (w.body) shape(ctx, w.body.map(T.P), { stroke: C.ink3, lw: 1.2, dash: [6, 5] });
  }
  // 6.14.1: a building by its walls (what stands on the roof), not by a parapet that stands out on its chajja edge
  // (7.0.0: an upper floor inside its parapet, as it was typed: 8,000 × 5,500 stood under "inside the parapet" for 7,700 × 5,200)
  const sizeText = (w) => (w.round ? '⌀ ' + mm(w.b.d || 0) : ((q) => mm(G.edge(q, 0).len) + ' × ' + mm(G.edge(q, 1).len))(w.kind === 'part' && w.ins && w.inner ? w.inner : w.body || w.poly)) + (w.shape === 'zone' || w.shape === 'hole' || !(w.h > 0) ? '' : ' × ' + mm(w.h) + ' h') + (w.b.lift > 0 && (w.kind === 'stand' || w.kind === 'tank' || PL.concreteTank(w.b)) ? ', stand ' + mm(w.b.lift) : '');
  /* what stands on our roof: not a balcony or a chajja on the outside of a wall (6.3), which is below
     the roof and not part of its layout */
  // (7.0.0: an area of stone or brick slab is: no column stands on it)
  const onRoof = (W, w) => w.own && w.id !== W.house.id && (w.shape !== 'zone' || !!w.k.slab) && !w.b.att;
  /* 6.3.1: where each number goes. In its item, clear of the numbers already placed and of the things
     standing on it (the tank on the mumty hid the mumty's number); a small item crowded by another gets
     its number beside it, with a short line to it. Items with things on them are placed last. */
  function placeTags(T, items, r) {
    const R = (r || 15) + 5, placed = [], out = new Map();
    const bbOf = (w) => G.bbox(w.poly.map(T.P));
    const hasKids = (w) => items.some((k) => k.parent === w.id);
    const order = items.slice().sort((a, b) => (hasKids(a) ? 1 : 0) - (hasKids(b) ? 1 : 0));
    for (const w of order) {
      const pp = w.poly.map(T.P), c = T.P(w.c), bb = bbOf(w);
      const kids = items.filter((k) => k.parent === w.id).map(bbOf);
      const inside = [c];
      for (const [fx, fy] of [[0.25, 0.25], [0.75, 0.25], [0.25, 0.75], [0.75, 0.75], [0.5, 0.22], [0.5, 0.78], [0.22, 0.5], [0.78, 0.5]]) inside.push([bb[0] + (bb[2] - bb[0]) * fx, bb[1] + (bb[3] - bb[1]) * fy]);
      const beside = [];
      for (let k = 0; k < 8; k++) { const a = (k / 8) * Math.PI * 2 - Math.PI / 2, d = Math.max(bb[2] - bb[0], bb[3] - bb[1]) / 2 + R + 6; beside.push([c[0] + Math.cos(a) * d, c[1] + Math.sin(a) * d]); }
      const free = (q) => !placed.some((o) => Math.hypot(o[0] - q[0], o[1] - q[1]) < 2 * R) && !kids.some((k) => q[0] > k[0] - R && q[0] < k[2] + R && q[1] > k[1] - R && q[1] < k[3] + R);
      const at = inside.find((q) => free(q) && G.inPoly(pp, q[0], q[1])) || beside.find(free) || c;
      placed.push(at);
      out.set(w.id, { at, lead: !G.inPoly(pp, at[0], at[1]) ? c : null });
    }
    return out;
  }
  /* 6.11: the roof edge in words: the parapet by height, the railings, the walls with none, the sections of another height */
  function edgeText(H) {
    const goes = (i) => !!(H.cont && H.cont[i]);
    if (!H.par) return 'No parapet entered.';
    if (H.par.same && !H.cont) return 'Parapet ' + mm(H.par.h) + ' high, ' + mm(H.par.t) + ' thick on all walls.';
    const E = H.par.edges, list = (a) => wallsAt(H, a);
    const byH = new Map(), rails = [], none = [], secs = [];
    E.forEach((e, i) => {
      // (7.0.0: where the roof goes on there is no edge, so no wall without a parapet either)
      if (goes(i)) return;
      if (e.rail) rails.push(i);
      else if (e.wall > 0) byH.set(e.wall, (byH.get(e.wall) || []).concat(i));
      else none.push(i);
      for (const q of e.secs || []) secs.push(wallAt(H, i) + ', ' + mm(q.h) + ' high, ' + mm(q.len) + ' long, ' + mm(q.at || 0) + ' from the corner');
    });
    const out = [];
    for (const [h, ws] of byH) out.push((out.length ? 'p' : 'P') + 'arapet ' + mm(h) + ' high on ' + list(ws));
    if (rails.length) out.push((out.length ? 'r' : 'R') + 'ailing ' + mm(E[rails[0]].h) + ' high on ' + list(rails));
    if (none.length) out.push((out.length ? 'n' : 'N') + 'o parapet on ' + list(none));
    if (H.pe) out.push('on the sunshade edge on ' + list(H.pe.map((x, i) => (x ? i : -1)).filter((i) => i >= 0)));
    if (!out.length) return '';
    return out.join('; ') + ' (mm).' + (secs.length ? ' Sections of another height (from the inside corner): ' + secs.join('; ') + '.' : '');
  }
  /* 7.0.0: the sides of a part of a roof where the roof goes on: named beside the line, at a place of the side with no object */
  function sidesThatGo(ctx, T, M, items, res) {
    const boxes = items.map((w) => G.bbox(w.poly.map(T.P)));
    for (const s of M.sides) {
      if (!s.goes) continue;
      const t = PL.wallBoth(res.W.house, s.i, true) + ': roof continues', n = T.N(s.e.n);
      ctx.font = font(400, 17);
      const w = ctx.measureText(t).width, off = Math.abs(n[0]) * (w / 2 + 14) + Math.abs(n[1]) * 24;
      const at = (k) => { const q = T.P([s.e.a[0] + (s.e.b[0] - s.e.a[0]) * k, s.e.a[1] + (s.e.b[1] - s.e.a[1]) * k]); return [q[0] + n[0] * off, q[1] + n[1] * off]; };
      const free = (q) => !boxes.some((b) => q[0] + w / 2 + 6 > b[0] && q[0] - w / 2 - 6 < b[2] && q[1] + 14 > b[1] && q[1] - 14 < b[3]);
      const q = [0.5, 0.65, 0.35, 0.8, 0.2, 0.92, 0.08].map(at).find(free) || at(0.5);
      text(ctx, t, q[0], q[1], { px: 17, c: C.ink3, al: 'center', bl: 'middle', halo: true });
    }
  }
  /* 7.0.0 (the fourth improvement round): the diagonal of a slanted roof as it was taped, from the front left corner to the rear right one: the line under the objects, its length where nothing stands on it */
  function diagonal(ctx, T, M, items) {
    if (!M.diag) return () => {};
    const a = T.P(M.diag.a), b = T.P(M.diag.b), len = Math.hypot(b[0] - a[0], b[1] - a[1]), t = 'Diagonal ' + mm(M.diag.len), boxes = items.map((w) => G.bbox(w.poly.map(T.P)));
    ctx.font = font(600, 19);
    const ux = Math.abs(b[0] - a[0]) / len, uy = Math.abs(b[1] - a[1]) / len, hw = ctx.measureText(t).width / 2 + 6, hx = ux * hw + uy * 13, hy = uy * hw + ux * 13, at = (k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
    const q = [0.5, 0.42, 0.58, 0.34, 0.66, 0.26, 0.74, 0.18, 0.82].filter((k) => Math.min(k, 1 - k) * len > hw + 10).map(at).find((c) => !boxes.some((r) => c[0] + hx > r[0] && c[0] - hx < r[2] && c[1] + hy > r[1] && c[1] - hy < r[3])) || at(0.5);
    const d = [(b[0] - a[0]) / len, (b[1] - a[1]) / len];
    ctx.save(); ctx.strokeStyle = C.ink3; ctx.lineWidth = 1.5; ctx.setLineDash([12, 6, 2, 6]); seg(ctx, a, [q[0] - d[0] * hw, q[1] - d[1] * hw]); seg(ctx, b, [q[0] + d[0] * hw, q[1] + d[1] * hw]); ctx.restore();
    let r = Math.atan2(b[1] - a[1], b[0] - a[0]); if (r > Math.PI / 2 + 0.01) r -= Math.PI; else if (r < -Math.PI / 2 + 0.01) r += Math.PI;
    return () => { ctx.save(); ctx.translate(q[0], q[1]); ctx.rotate(r); text(ctx, t, 0, 1, { px: 19, w: 600, c: C.ink, al: 'center', bl: 'middle', halo: true }); ctx.restore(); };
  }
  /* what stands on our roof, with its number, for the plan and its list. 7.0.0 (the fifth improvement round: the list ended after fourteen things without a word; a solar water heater and two tanks of a house in Noida
     were not in the document at all): all of them. Copies of one thing in a line along a wall (six AC units) are one row, with the distance of each */
  function roofItems(res) {
    const W = res.W, H = W.house;
    // 6.3.2: existing panels on our roof are listed with what stands on it
    const theirs = res.tables.filter((g) => !g.ours && W.by.get(g.on) && W.by.get(g.on).own).map((g) => ({ id: g.id, poly: g.foot, c: G.centroid(g.foot), parent: g.on === H.id ? null : g.on, label: g.name, g }));
    const items = W.list.filter((w) => onRoof(W, w)).concat(theirs), rows = [];
    const dists = (w) => (w.g || (w.parent && w.parent !== H.id) ? null : PL.wallDists(W, w).slice(0, 2).map((d) => ({ i: d.i, d: Math.round(Math.max(0, d.d)), t: wallIn(PL.refOf(W, w), d.i) })));
    const rowOf = (w, i) => {
      if (w.g) {
        const g = w.g, on = W.by.get(g.on), ds = on && on.id === H.id ? PL.fromWalls(g.foot, on).slice(0, 2) : [];
        // 6.18.0: by their number, as the Plan view tags them
        const n = g.panels.filter((q) => !q.skip).length;
        return [{ tag: String(i + 1) }, 'Existing · ' + n + (n === 1 ? ' panel' : ' panels'), mm(G.edge(g.foot, 0).len) + ' × ' + mm(G.edge(g.foot, 1).len) + ', ' + mm(g.back) + ' h', on && on.id !== H.id ? 'On ' + PL.theName(on.label) : ds.map((d) => wallIn(on, d.i) + ': ' + mm(Math.max(0, d.d))).join(', ')];
      }
      return [{ tag: String(i + 1) }, w.label, sizeText(w) + (w.k.slab ? ', no columns' : ''), w.parent && w.parent !== H.id ? 'On ' + PL.theName(W.by.get(w.parent).label) : dists(w).map((d) => d.t + ': ' + mm(d.d)).join(', ')];
    };
    for (let i = 0; i < items.length; i++) {
      // the things after this one that differ from it in one distance only
      const w = items[i], a = dists(w), name = String(w.label).replace(/ \d+$/, '');
      let j = i, same = null;
      while (a && a.length === 2 && j + 1 < items.length) {
        const q = items[j + 1], b = q.kind === w.kind && !q.g && String(q.label).replace(/ \d+$/, '') === name && sizeText(q) === sizeText(w) ? dists(q) : null;
        const s = b && b.length === 2 ? [0, 1].find((k) => b.some((y) => y.i === a[k].i && Math.abs(y.d - a[k].d) < 2) && b.some((y) => y.i === a[1 - k].i) && (same == null || same === k)) : null;
        if (s == null) break;
        same = s; j++;
      }
      if (j - i < 2) { rows.push(rowOf(w, i)); continue; }
      const l = items.slice(i, j + 1).map((q) => dists(q).find((y) => y.i === a[1 - same].i).d), nums = l.map(mm), lines = [];
      for (let k = 0; k < nums.length; k += 4) lines.push((k ? '' : a[1 - same].t + ': ') + nums.slice(k, k + 4).join(', ') + (k + 4 < nums.length ? ',' : ''));
      rows.push([(i + 1) + ' to ' + (j + 1), name + ' ' + /\d+$/.exec(w.label) + ' to ' + /\d+$/.exec(items[j].label), sizeText(w), { lines: [a[same].t + ': ' + mm(a[same].d)].concat(lines) }]);
      i = j;
    }
    return { items, rows };
  }
  const OBJ = [{ t: 'No.', w: 0.08 }, { t: 'On the roof', w: 0.27 }, { t: 'Size (mm)', w: 0.33 }, { t: 'From the walls (mm)', w: 0.32 }];
  // how many rows a list takes: one of three lines stands for less than three
  const units = (rows) => rows.reduce((a, r) => a + 1 + (Math.max(...r.map((v) => (v && v.lines ? v.lines.length : 1))) - 1) * 0.7, 0);
  const LIST_UNDER = 12.5, LIST_PAGE = 34;
  // a list that does not stand under its plan has pages of its own
  const listPages = (title, cols, rowsOf) => { const rows = rowsOf(), out = []; if (units(rows) <= LIST_UNDER) return []; let page = []; for (const r of rows) { if (units(page.concat([r])) > LIST_PAGE) { out.push(page); page = []; } page.push(r); } out.push(page); return out.map((l) => [title, (ctx) => { grid(ctx, MX, TOP + 6, PW - 2 * MX, cols, l, { rh: 42, px: 19 }); marks.rows = l.length; }]); };
  function roofDims(ctx, x) {
    const { res, S } = x, W = res.W, H = W.house, late = [], { items, rows } = roofItems(res), below = units(rows) <= LIST_UNDER, box = { x: MX, y: TOP, w: PW - 2 * MX, h: below ? 900 : 1250 };
    const T = roofPlan(ctx, W, box, { res, late }), M = PL.measured(H);
    late.push(diagonal(ctx, T, M, items));
    items.forEach((w) => (w.g ? shape(ctx, w.poly.map(T.P), { fill: '#E3E9F0', stroke: '#4E6276', lw: 2, dash: [9, 5] }) : drawBlock(ctx, T, w, {})));
    for (const f of late) f();
    const at = placeTags(T, items, 15);
    items.forEach((w, i) => { const q = at.get(w.id); if (q.lead) { ctx.strokeStyle = C.green; ctx.lineWidth = 1.5; seg(ctx, q.lead, q.at); } tag(ctx, q.at, String(i + 1), { r: 15 }); });
    sidesThatGo(ctx, T, M, items, res);
    northArrow(ctx, W, box.x + box.w - 70, box.y + 80);
    scaleBar(ctx, T, box.x + 20, box.y + box.h - 24);
    let y = box.y + box.h + 30;
    const par = M.sides.every((s) => s.goes) ? '' : edgeText(H), go = M.sides.filter((s) => s.goes).map((s) => s.i);
    if (H.body) y = caption(ctx, 'Dashed: the walls below a parapet on the sunshade edge. No column and no civil block on the sunshade beyond them.', y + 8) - 6;
    y = caption(ctx, M.part ? 'Area in use ' + (PL.isRect(M.poly) ? mm(M.sides[0].len) + ' × ' + mm(M.sides[1].len) + ' mm, ' : '') + (M.area / 1e6).toFixed(1) + ' m². ' + (par ? par + ' ' : '') + 'The roof continues at ' + wallsAt(H, go, true) + '. Lengths in mm' + (M.inside ? ', inside the parapet.' : '.')
      : H.ins ? 'Roof area inside the parapet ' + (Math.abs(G.area(H.inner)) / 1e6).toFixed(1) + ' m² (' + (H.area / 1e6).toFixed(1) + ' m² to the outside of the walls). ' + par + ' Lengths in mm, inside the parapet.'
      : 'Roof area ' + (H.area / 1e6).toFixed(1) + ' m². ' + par + ' Lengths in mm, outside to outside.', y + 8);
    // 6.3.2: how near the site measurements are (Bharat, 8 Dec: "error margin upto 300 or 400mm")
    const tol = RP.link.toleranceOf(A.state.plan, S);
    // (7.0.0: only where that is true: R.surveyed)
    if (tol && R.surveyed(A.state.plan, A.S, res)) { y = caption(ctx, 'Dimensions from the site survey, tolerance ±' + mm(tol) + ' mm.', y + 2); marks.tolerance = tol; }
    else if (A.state.plan.told) { y = caption(ctx, 'Dimensions from the details given by phone.', y + 2); marks.told = 1; }
    y += 12;
    marks.items = items.length; marks.rows = below ? rows.length : 0;
    if (rows.length && below) grid(ctx, MX, y, PW - 2 * MX, OBJ, rows, { rh: Math.min(44, Math.floor((BOT - y - 10) / (units(rows) + 1))), px: 19 });
    else if (rows.length) caption(ctx, 'The numbered objects: next page.', y + 10);
  }
  /* what stands around the roof. 6.3.1: only what rises above our roof can shade the panels, so only
     that is lettered and listed; anything lower (a hoarding, a low shed) is drawn plain on the plan */
  const letter = (i) => (i < 26 ? '' : String.fromCharCode(64 + Math.floor(i / 26))) + String.fromCharCode(65 + (i % 26));
  const AROUND_UNDER = 10;
  // (7.0.0: until the fifth improvement round the thirteenth of them was named among those lower than the roof)
  function aroundOf(res) {
    const W = res.W, H = W.house, roof = H.top, M = PL.measured(H);
    const topOf = (w) => Math.max(...W.list.filter((k) => k.root === w.id).map((k) => k.z1 + (k.par ? k.par.h : 0)));
    const around = W.list.filter((w) => !w.own && !w.parent), things = around.filter((w) => topOf(w) > roof + 50), low = around.filter((w) => !things.includes(w));
    const cols = [{ t: '', w: 0.08 }, { t: 'Surroundings', w: 0.27 }, { t: 'Height above the roof (mm)', w: 0.26 }, { t: M.part ? 'Gap to the area in use (mm)' : 'Gap to the house (mm)', w: 0.27 }, { t: 'Side', w: 0.12 }];
    /* 7.0.0 (the fifth improvement round: a neighbour typed 900 above our roof stood here with 1,250, the top of its tank): the building as it is typed, then what is highest on it */
    const height = (w) => {
      const own = w.z1 + (w.par ? w.par.h : 0), hi = W.list.filter((k) => k.root === w.id && k.id !== w.id).map((k) => ({ k, z: k.z1 + (k.par ? k.par.h : 0) })).sort((a, b) => b.z - a.z)[0], sg = (v) => (v < 0 ? '\u2212' : '') + mm(Math.abs(v));
      return sg(own - roof) + (hi && hi.z > own + 50 ? ', ' + PL.low(String(hi.k.label).replace(/ \d+$/, '').replace(/ [\d,]+ L$/, '').replace(/^Staircase headroom/, 'Headroom')) + ' ' + sg(hi.z - roof) : '');
    };
    const rows = things.map((w, i) => {
      // the gap as it is typed in the app: to the wall of a building, to the trunk of a tree (a palm 4,000 away stood here as 2,240, to its crown)
      const hc0 = (W.home || H).c, gap = Math.max(0, PL.fromHouse(W, w).d);
      return [{ tag: letter(i), fill: C.ink2 }, w.label, height(w), w.b.side && w.b.side.auto ? 'Beyond the roof' : gap < 30 ? 'Adjoining' : mm(gap),   // (auto: past a side where the roof goes on, nobody typed how far)
        RP.sun.compass(bearing(W, [w.c[0] - hc0[0], w.c[1] - hc0[1]]))];
    });
    return { around, things, low, cols, rows };
  }
  function shadowObjects(ctx, x) {
    const { res } = x, W = res.W, H = W.house, w0 = PW - 2 * MX, { around, things, low, cols, rows } = aroundOf(res);
    const pts = VW.sitePoints(W, (H ? H.top : 0) + 15000), all = [W.bb[0], W.bb[1], 0, W.bb[2], W.bb[3], Math.max(...pts.map((q) => q[2]))];
    // (the whole base it stands on, where that is no more than a road and a walk round it: its front corner was cut)
    const base = RP.look.ground.box();
    if (base && Math.max(base[2] - base[0], base[3] - base[1]) < 1.6 * Math.max(W.bb[2] - W.bb[0], W.bb[3] - W.bb[1])) for (const x of [base[0], base[2]]) for (const y of [base[1], base[3]]) pts.push([x, y, 0]);
    picture(ctx, snap(1100, 560, bestPose(res, { box: all, points: pts, pitch: 0.62 })), { x: MX, y: TOP, w: w0, h: 560 });
    const box = { x: MX, y: TOP + 590, w: w0, h: 500 };
    ctx.strokeStyle = C.line; ctx.lineWidth = 1.5; ctx.strokeRect(box.x, box.y, box.w, box.h);
    // 7.0.0: of a part of a roof the part, with its real walls; the others stand at their measured distance from it
    const M = PL.measured(H), pts2 = [].concat(M.poly, ...around.map((w) => w.poly)), T = fit2d(M.part ? G.bbox(pts2) : around.length ? W.bb : H.bb, box, 50);
    if (M.part) { shape(ctx, M.poly.map(T.P), { fill: C.mint }); ourRoof(ctx, W, T, box, { beyond: false, stroke: C.green, lw: 3 }); for (const s of M.sides) if (s.goes) { ctx.strokeStyle = USE; ctx.lineWidth = 2; ctx.setLineDash([7, 6]); seg(ctx, T.P(s.e.a), T.P(s.e.b)); ctx.setLineDash([]); } } else shape(ctx, H.poly.map(T.P), { fill: C.mint, stroke: C.green, lw: 3 });
    const hc = T.P(M.part ? G.centroid(M.poly) : H.c); // (a part that is small beside what stands far from it has its name under it)
    const pb = G.bbox(M.poly.map(T.P)), slim = M.part && pb[2] - pb[0] < 130;
    for (const w of low) drawBlock(ctx, T, w, { fill: '#F3F3F5', stroke: C.ink3, lw: 1.5 });
    things.forEach((w) => drawBlock(ctx, T, w, { fill: '#E3E4E8' }));
    const at = placeTags(T, things, 15);
    things.forEach((w, i) => { const q = at.get(w.id); if (q.lead) { ctx.strokeStyle = C.ink2; ctx.lineWidth = 1.5; seg(ctx, q.lead, q.at); } tag(ctx, q.at, letter(i), { r: 15, fill: C.ink2 }); });
    // (after the buildings beside it: on a narrow house they lay over its ends, "roject roo". Narrower than its name it has it in two lines)
    if (slim) text(ctx, 'Area in use', Math.max(box.x + 60, Math.min(box.x + box.w - 60, hc[0])), Math.min(box.y + box.h - 14, pb[3] + 20), { px: 18, w: 600, c: C.greenD, al: 'center', bl: 'middle', halo: true });
    else (pb[2] - pb[0] < 128 ? (M.part ? ['Area', 'in use'] : ['Project', 'roof']) : [M.part ? 'Area in use' : 'Project roof']).forEach((s, k, l) => text(ctx, s, hc[0], hc[1] + (k - (l.length - 1) / 2) * 22, { px: 18, w: 600, c: C.greenD, al: 'center', bl: 'middle', halo: l.length > 1 }));
    northArrow(ctx, W, box.x + box.w - 60, box.y + 70);
    scaleBar(ctx, T, box.x + 20, box.y + box.h - 22);
    let y = box.y + box.h + 34;
    if (!things.length) { caption(ctx, 'No object taller than the roof around it.', y + 10); return; }
    if (rows.length <= AROUND_UNDER) y = grid(ctx, MX, y, w0, cols, rows, { rh: Math.min(44, Math.floor((BOT - y - 30) / (rows.length + 1))), px: 19 });
    else y = caption(ctx, 'The lettered objects: next page.', y + 10);
    if (low.length && y < BOT - 40) caption(ctx, 'Also on the plan, lower than the roof: ' + low.map((w) => RP.plan.low(w.label)).join(', ') + '.', y + 30);
  }
  /* the part of a segment a to b inside the rectangle r ([x0, y0, x1, y1]), or null */
  function clipSeg(a, b, r) {
    let t0 = 0, t1 = 1;
    const dx = b[0] - a[0], dy = b[1] - a[1];
    for (const [p, q] of [[-dx, a[0] - r[0]], [dx, r[2] - a[0]], [-dy, a[1] - r[1]], [dy, r[3] - a[1]]]) {
      if (Math.abs(p) < 1e-9) { if (q < 0) return null; continue; }
      const t = q / p;
      if (p < 0) { if (t > t1) return null; if (t > t0) t0 = t; } else { if (t < t0) return null; if (t < t1) t1 = t; }
    }
    return [[a[0] + dx * t0, a[1] + dy * t0], [a[0] + dx * t1, a[1] + dy * t1]];
  }
  /* the columns of every table on the roof, with what the mason needs to mark them. 6.3.1: when the
     tables take a small part of the roof, the plan shows that part larger (the tables, their columns
     and the walls they are measured from), with a key plan of the whole roof in a corner: on a big
     roof the numbers round a 3 kW table ran into each other. */
  // every table: its columns, the two walls they are measured from, and the nearest column to each
  function columnPlans(res) {
    return res.ours.map((g) => {
      const refs = g.blockFoot && g.surf ? PL.fromWalls(g.blockFoot, g.surf).slice(0, 2) : [];
      const from = (l, d) => Math.round(-((l.x - d.e.a[0]) * d.e.n[0] + (l.y - d.e.a[1]) * d.e.n[1]));
      const legs = g.legs.slice().sort((a, b) => (a.front === b.front ? (a.su || 0) - (b.su || 0) : a.front ? -1 : 1));
      const dims = [];
      for (const d of refs) {
        const l = legs.slice().sort((a, b) => from(a, d) - from(b, d))[0];
        if (l) dims.push({ l, d, dist: from(l, d) });
      }
      return { g, refs, from, legs, dims };
    });
  }
  /* 6.16.0: every civil block of every table, a frame a row: its front and its rear column, each with its length and its
     distance from two walls. Until then the page listed the first 16 columns and left out the rest: a 20-panel table alone
     has 12. The rows that do not fit under the plan have pages of their own. */
  const FRAMES = [{ t: 'Table', w: 0.1 }, { t: 'Front', w: 0.065 }, { t: 'Length', w: 0.085 }, { t: 'Block centre from the walls (mm)', w: 0.3 }, { t: 'Rear', w: 0.065 }, { t: 'Length', w: 0.085 }, { t: 'Block centre from the walls (mm)', w: 0.3 }];
  const UNDER_PLAN = 13, A_PAGE = 44;
  function blockRows(plans) {
    const rows = [];
    for (const { g, refs, from, legs } of plans) {
      const F = legs.filter((l) => l.front && l.name), R = legs.filter((l) => !l.front && l.name);
      const at = (l) => (l ? [l.name, mm(l.len), refs.map((d) => wallIn(g.surf, d.i) + ': ' + mm(from(l, d))).join(', ') || 'On the roof'] : ['', '', '']);
      for (let i = 0; i < Math.max(F.length, R.length); i++) rows.push([g.name].concat(at(F[i]), at(R[i])));
    }
    return rows;
  }
  function blocksPage(ctx, x, k) {
    const rows = blockRows(columnPlans(x.res)).slice(k * A_PAGE, (k + 1) * A_PAGE);
    const y = caption(ctx, 'Columns by the centre of their civil block, from the inside face of two walls. F: front (low) columns. R: rear (high) columns. Numbered from the left, seen from the front, as on the structure layout plan. Lengths in mm.', TOP + 24) + 10;
    grid(ctx, MX, y, PW - 2 * MX, FRAMES, rows, { rh: Math.min(34, Math.floor((BOT - y - 6) / (rows.length + 1))), px: 17 });
    marks.blocks = rows.length;
  }
  function structurePlan(ctx, x) {
    const { res } = x, W = res.W, H = W.house, plans = columnPlans(res), pts = [], rows = blockRows(plans);
    // the list of the blocks on the next page: the drawing takes its room
    const box = { x: MX, y: TOP, w: PW - 2 * MX, h: rows.length > UNDER_PLAN ? 1280 : 930 };
    for (const q of plans) {
      for (const v of q.g.foot || []) pts.push(v);
      for (const l of q.legs) pts.push([l.x, l.y]);
      for (const m of q.dims) pts.push([m.l.x + m.d.e.n[0] * m.dist, m.l.y + m.d.e.n[1] * m.dist]);
    }
    let R = null, T = null, walls = [];
    if (pts.length) {
      const b = G.bbox(pts);
      R = [b[0] - 900, b[1] - 900, b[2] + 900, b[3] + 900];
      const full = fit2d(roofBox(W, res), box, 110), part = fit2d(R, box, 70);
      if (part.s > full.s * 1.35) T = part; else R = null;
    }
    if (!T) {
      T = roofPlan(ctx, W, box, { walls: false, pad: 110, res });
      for (const w of W.list) if (onRoof(W, w)) drawBlock(ctx, T, w, { fill: '#EFEFEA', stroke: C.ink3, lw: 1.5 });
    } else {
      // the part of the roof round the tables, cut at the edge of the box
      ctx.save();
      ctx.beginPath(); ctx.rect(box.x, box.y, box.w, box.h); ctx.clip();
      walls = ourRoof(ctx, W, T, box);
      // 7.0.0: a table measured from the end of the part in use, for want of a second wall: that side is drawn, dashed, and named
      // (the third round: at every table, whether it is measured from there or not: where the brother's half begins nobody may set a block)
      for (const d of H.cont ? PL.measured(H).sides.map((s, i) => ({ s, i })).filter((q) => q.s.goes && clipSeg(q.s.e.a, q.s.e.b, R)) : []) { const e = d.s.e; ctx.strokeStyle = USE; ctx.lineWidth = 2.5; ctx.setLineDash([9, 7]); seg(ctx, T.P(e.a), T.P(e.b)); ctx.setLineDash([]); walls.push({ i: d.i, e, side: true }); }
      for (const w of W.list) if (onRoof(W, w)) drawBlock(ctx, T, w, { fill: '#EFEFEA', stroke: C.ink3, lw: 1.5 });
      ctx.restore();
      ctx.strokeStyle = C.line; ctx.lineWidth = 1.5; ctx.strokeRect(box.x, box.y, box.w, box.h);
    }
    const keep = [], m0 = ctx.getTransform(), said = Object.assign([], { k: m0.a || 1, e: m0.e, f: m0.f }), names = [], blocks = [], runs = [];
    // (where a dimension runs: the names of the walls keep clear of it)
    const run2 = (a, b, n, off) => { const p = [a[0] + n[0] * off, a[1] + n[1] * off], q = [b[0] + n[0] * off, b[1] + n[1] * off], m = Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / 10); for (let k = 0; k <= m; k++) { const x = p[0] + ((q[0] - p[0]) * k) / m, y = p[1] + ((q[1] - p[1]) * k) / m; runs.push([x - 4, y - 4, x + 4, y + 4]); } };
    for (const { g, legs } of plans) {
      shape(ctx, (g.foot || []).map(T.P), { stroke: C.ink3, lw: 1.5, dash: [8, 6] });
      const at = (q) => T.P(g.at(q[0], q[1]));
      for (const sp of g.steel || []) {
        if (sp.type === 'rafter' || sp.type === 'purlin' || sp.type === 'rear') { ctx.strokeStyle = SC.CODE[sp.type]; ctx.lineWidth = sp.type === 'rear' ? 2 : 4; ctx.setLineDash(sp.type === 'rear' ? [6, 5] : []); seg(ctx, at(sp.a), at(sp.b)); ctx.setLineDash([]); }
      }
      for (const l of legs) {
        const sq = l.sq ? l.sq.map(T.P) : G.rect(l.x, l.y, 200, 200, 0).map(T.P);
        shape(ctx, sq, { fill: '#C9C9C2', stroke: C.ink, lw: 1.5 });
        const c = T.P([l.x, l.y]);
        keep.push(c);
        ctx.beginPath(); ctx.arc(c[0], c[1], 5, 0, 7); ctx.fillStyle = SC.CODE.column; ctx.fill();
        if (l.name) names.push([l.name, c]);
        blocks.push(Object.assign([Math.min(...sq.map((q) => q[0])) - 2, Math.min(...sq.map((q) => q[1])) - 2, Math.max(...sq.map((q) => q[0])) + 2, Math.max(...sq.map((q) => q[1])) + 2], { g }));
      }
    }
    // 7.0.0 (the third improvement round: "2,732" lay under a block of the next table): the dimensions after the steel of every table
    for (const { g, legs, dims } of plans) {
      const others = blocks.filter((b) => b.g !== g);
      if (g.kg && legs.length >= 4) {
        const F = legs.filter((l) => l.front), Bk = legs.filter((l) => !l.front), n = T.N([-g.v[0], -g.v[1]]);
        // (7.0.0: the line of the bays not on a purlin, whose colour ran through it; that of the frame at the end of the table where no other table stands)
        const pur = (g.steel || []).filter((s) => s.type === 'purlin').map((s) => (g.local([F[0].x, F[0].y])[1] - (s.a[1] + s.b[1]) / 2) * T.s), off = [54, 40, 68, 82, 30].find((k) => !pur.some((d) => Math.abs(d - k) < 12)) || 54;
        run2(T.P([F[0].x, F[0].y]), T.P([F[F.length - 1].x, F[F.length - 1].y]), n, off);
        for (let i = 0; i + 1 < F.length; i++) dim(ctx, T.P([F[i].x, F[i].y]), T.P([F[i + 1].x, F[i + 1].y]), n, off, mm(Math.hypot(F[i + 1].x - F[i].x, F[i + 1].y - F[i].y)), { px: 18, step: 25, said, shy: others.concat(said) });
        const end = (f, b, s) => { const k = (54 / T.s) * s, a = [f.x + g.u[0] * k, f.y + g.u[1] * k], c = [b.x + g.u[0] * k, b.y + g.u[1] * k]; return { f, b, s, hit: [0, 0.25, 0.5, 0.75, 1].filter((m) => plans.some((o) => o.g !== g && G.inPoly(o.g.foot, a[0] + (c[0] - a[0]) * m, a[1] + (c[1] - a[1]) * m))).length }; };
        const ends = [end(F[F.length - 1], Bk[Bk.length - 1], 1), end(F[0], Bk[0], -1)], at1 = ends[1].hit < ends[0].hit ? ends[1] : ends[0];
        run2(T.P([at1.f.x, at1.f.y]), T.P([at1.b.x, at1.b.y]), T.N(g.u), 54 * at1.s);
        dim(ctx, T.P([at1.f.x, at1.f.y]), T.P([at1.b.x, at1.b.y]), T.N(g.u), 54 * at1.s, mm(g.kg.kit.frame.A), { px: 18, said, shy: others.concat(said) });
        ctx.strokeStyle = C.ink3; ctx.lineWidth = 1.5; ctx.setLineDash([4, 5]); seg(ctx, T.P([F[0].x, F[0].y]), T.P([Bk[1].x, Bk[1].y])); ctx.setLineDash([]);
      }
      // the nearest block to each of the two walls, drawn as a dimension
      const lines = [];
      for (const { l, d, dist } of dims) {
        const a = T.P([l.x, l.y]), b = T.P([l.x + d.e.n[0] * dist, l.y + d.e.n[1] * dist]);
        keep.push(b);
        // on the side away from the table, clear of its own dimensions (6.16.0)
        const n = T.N(d.e.d), mid = T.P([g.t.cx, g.t.cy]);
        let away = n[0] * (a[0] - mid[0]) + n[1] * (a[1] - mid[1]) < 0 ? -26 : 26;
        // (7.0.0: not across the one before it, whose line ran through the number of the shorter one)
        const run = (k) => [[a[0] + n[0] * k, a[1] + n[1] * k], [b[0] + n[0] * k, b[1] + n[1] * k]], cuts = (k) => { const [p, q] = run(k), o = (u, v, w) => (v[0] - u[0]) * (w[1] - u[1]) - (v[1] - u[1]) * (w[0] - u[0]); return lines.some(([r, s]) => o(p, q, r) * o(p, q, s) < 0 && o(r, s, p) * o(r, s, q) < 0); };
        if (cuts(away) && !cuts(-away)) away = -away;
        // (its own line, which goes into the list below, does not keep its number off)
        const busy = others.concat(said, runs);
        // (the fifth improvement round: "2,825" lay over the 2,250 of the row it crosses: the line goes a step further out, or to the other side, where its number is free)
        ctx.font = font(600, 18);
        const wide = ctx.measureText(mm(dist)).width, ways = [away, -away, away * 1.7, -away * 1.7, away * 2.4, -away * 2.4], edge = d.line ? null : ((g.surf && g.surf.par && g.surf.par.edges[d.i] && g.surf.par.edges[d.i].t) || 0) * T.s + 12, past = edge != null && wide + SHORT > dist * T.s;
        const open = (k) => (past ? ((c) => !busy.some((r) => c[0] < r[2] && c[2] > r[0] && c[1] < r[3] && c[3] > r[1]))(beyond(run(k)[0], run(k)[1], wide, 18, edge)) : slot(run(k)[0], run(k)[1], wide, 18, busy) != null), way = ways.find((k) => !cuts(k) && open(k)) || ways.find(open);
        if (way) away = way;
        const L = run(away), m = Math.ceil(Math.hypot(L[1][0] - L[0][0], L[1][1] - L[0][1]) / 10);
        lines.push(L);
        for (let k = 0; k <= m; k++) { const x = L[0][0] + ((L[1][0] - L[0][0]) * k) / m, y = L[0][1] + ((L[1][1] - L[0][1]) * k) / m; said.push([x - 3, y - 3, x + 3, y + 3]); }
        dim(ctx, a, b, n, away, mm(dist), { px: 18, tc: C.blue, c: C.blue, said, shy: busy, beyond: edge });
      }
    }
    // and how far the nearest block stands from the end of the part in use, where that is near: nobody may set one past it
    if (R && H.cont) for (const s of PL.measured(H).sides) {
      if (!s.goes || !clipSeg(s.e.a, s.e.b, R)) continue;
      const all = [].concat(...plans.map((q) => q.legs.map((l) => ({ l, g: q.g, d: -((l.x - s.e.a[0]) * s.e.n[0] + (l.y - s.e.a[1]) * s.e.n[1]) })))).sort((a, b) => a.d - b.d), near = all.filter((q) => q.d < all[0].d + 2);
      if (!near.length || near[0].d < 0 || near[0].d > 1500 || plans.some((q) => q.dims.some((m) => m.d.line && m.d.i === PL.measured(H).sides.indexOf(s)))) continue;
      const n = T.N(s.e.d), ways = [].concat(...near.map((q) => [26, -26].map((off) => { const a = T.P([q.l.x, q.l.y]), b = T.P([q.l.x + s.e.n[0] * q.d, q.l.y + s.e.n[1] * q.d]), m = [(a[0] + b[0]) / 2 + n[0] * off, (a[1] + b[1]) / 2 + n[1] * off]; return { q, a, b, off, hit: said.concat(runs, blocks).filter((r) => m[0] - 34 < r[2] && m[0] + 34 > r[0] && m[1] - 16 < r[3] && m[1] + 16 > r[1]).length }; }))), w = ways.sort((a, b) => a.hit - b.hit)[0];
      keep.push(w.b); run2(w.a, w.b, n, w.off);
      dim(ctx, w.a, w.b, n, w.off, mm(w.q.d), { px: 18, tc: USE_INK, c: USE, said, shy: blocks.filter((q) => q.g !== w.q.g) });
    }
    // 7.0.0 (the second improvement round: F1, where the marking starts, lay under the number of its distance): the names of the columns last, each at the corner of its block that no number takes
    ctx.font = font(700, 17);
    for (const [name, c] of names) {
      const w = ctx.measureText(name).width, spots = [[12, -12], [12, 26], [-12 - w, -12], [-12 - w, 26], [12, -36], [-12 - w, -36]], hit = ([x, y]) => said.some((b) => c[0] + x - 3 < b[2] && c[0] + x + w + 3 > b[0] && c[1] + y - 15 < b[3] && c[1] + y + 3 > b[1]), q = spots.find((s) => !hit(s)) || spots[0];
      text(ctx, name, c[0] + q[0], c[1] + q[1], { px: 17, w: 700, halo: true });
    }
    // the walls in the picture, by their numbers, outside the roof, clear of every number and line (7.0.0: "Wall 1, front" lay under 2,732)
    for (const { i, e, side } of walls) {
      const c = clipSeg(e.a, e.b, R), nn = T.N(e.n), name = side && x.p.used === 'shared' ? 'Dividing line' : PL.wallBoth(H, i, side);
      ctx.font = font(400, 17);
      const hw = ctx.measureText(name).width / 2 + 4, near = 30 + Math.abs(nn[0]) * Math.max(0, hw - 22);
      if (!c || Math.hypot(c[1][0] - c[0][0], c[1][1] - c[0][1]) < 600) continue;
      const inBox = (q) => !(q[0] < box.x + hw || q[0] > box.x + box.w - hw || q[1] < box.y + 16 || q[1] > box.y + box.h - 16), free = (q) => !said.concat(runs).some((b) => q[0] - hw < b[2] && q[0] + hw > b[0] && q[1] - 12 < b[3] && q[1] + 12 > b[1]);
      const spots = [].concat(...[0, 30].map((more) => [0.5, 0.7, 0.3, 0.85, 0.15].map((k) => { const m = T.P([c[0][0] + (c[1][0] - c[0][0]) * k, c[0][1] + (c[1][1] - c[0][1]) * k]); return [m[0] + nn[0] * (near + more), m[1] + nn[1] * (near + more)]; }))).filter(inBox), q = spots.find(free) || spots[0];
      if (q) text(ctx, name, q[0], q[1], { px: 17, c: C.ink3, al: 'center', bl: 'middle' });
    }
    northArrow(ctx, W, box.x + box.w - 70, box.y + 80);
    scaleBar(ctx, T, box.x + 20, box.y + box.h - 24);
    // the key plan: the whole roof, the tables in green, the part shown larger in a dashed box; in the
    // first corner where it covers no column and no dimension
    if (R) {
      const kw = 250, kh = 250, m = 14;
      const spots = [[box.x + m, box.y + m], [box.x + box.w - kw - m, box.y + box.h - kh - m], [box.x + m, box.y + box.h - kh - 60], [box.x + box.w - kw - m, box.y + 130]];
      const clear = (k) => !keep.some((q) => q[0] > k[0] - 30 && q[0] < k[0] + kw + 30 && q[1] > k[1] - 30 && q[1] < k[1] + kh + 30);
      // (7.0.0: of the places that are clear the one that lies over least of the walls)
      const over = (k) => H.poly.reduce((n, q, i) => { const e = H.poly[(i + 1) % H.poly.length]; let c = 0; for (let t = 0; t <= 40; t++) { const s = T.P([q[0] + ((e[0] - q[0]) * t) / 40, q[1] + ((e[1] - q[1]) * t) / 40]); if (s[0] > k[0] && s[0] < k[0] + kw && s[1] > k[1] && s[1] < k[1] + kh) c++; } return n + (c * Math.hypot(e[0] - q[0], e[1] - q[1])) / 40; }, 0);
      const k0 = spots.filter(clear).map((k) => [k, over(k)]).sort((a, b) => a[1] - b[1]).map((q) => q[0])[0];
      if (k0) {
        const kb = { x: k0[0], y: k0[1], w: kw, h: kh }, K = fit2d(roofBox(W, res), kb, 30);
        ctx.fillStyle = '#FFFFFF'; ctx.fillRect(kb.x, kb.y, kb.w, kb.h);
        ctx.strokeStyle = C.line; ctx.lineWidth = 1.5; ctx.strokeRect(kb.x, kb.y, kb.w, kb.h);
        ourRoof(ctx, W, K, kb, { lw: 2, inner: false });
        for (const w of W.list) if (onRoof(W, w)) shape(ctx, w.poly.map(K.P), { fill: '#E6E6E0', stroke: C.ink3, lw: 1 });
        for (const { g } of plans) shape(ctx, (g.foot || []).map(K.P), { fill: C.green, stroke: C.greenD, lw: 1 });
        const r0 = K.P([R[0], R[1]]), r1 = K.P([R[2], R[3]]);
        ctx.save(); ctx.beginPath(); ctx.rect(kb.x, kb.y, kb.w, kb.h); ctx.clip();
        ctx.strokeStyle = C.ink2; ctx.lineWidth = 1.5; ctx.setLineDash([6, 4]); ctx.strokeRect(Math.min(r0[0], r1[0]), Math.min(r0[1], r1[1]), Math.abs(r1[0] - r0[0]), Math.abs(r1[1] - r0[1])); ctx.setLineDash([]);
        ctx.restore();
        text(ctx, 'Key plan', kb.x + 10, kb.y + 22, { px: 15, w: 600, c: C.ink2, halo: true });
        const fe = H.cont ? PL.measured(H).sides[0].e : G.edge(H.poly, 0), f0 = K.P([(fe.a[0] + fe.b[0]) / 2, (fe.a[1] + fe.b[1]) / 2]), fn = K.N(fe.n);
        text(ctx, 'Front', f0[0] + fn[0] * 14, f0[1] + fn[1] * 14 + 4, { px: 13, c: C.ink3, al: 'center', bl: 'middle' });
      }
    }
    let y = box.y + box.h + 26;
    const g0 = res.ours.find((g) => g.kg);
    const key = [['column', 'Columns in civil blocks'], ['rafter', 'Rafters'], ['purlin', 'Purlins'], ['rear', 'Rear bracing']];
    let kx = MX;
    for (const [k, t] of key) { ctx.fillStyle = SC.CODE[k]; ctx.fillRect(kx, y, 26, 12); kx += 36; kx += text(ctx, t, kx, y + 12, { px: 18, c: C.ink2 }) + 28; }
    y += 40;
    if (g0) y = caption(ctx, 'F: front (low) columns. R: rear (high) columns. Numbered from the left, seen from the front. Block centres from the inside face of the walls' + (plans.some((q) => q.refs.some((d) => d.line)) ? ', or from the end of the area in use where the roof continues (side)' : '') + (plans.some((q) => q.refs.some((d) => d.room)) ? ', or from the outer face of the room that is named' : '') + (R && H.cont && PL.measured(H).sides.some((s) => s.goes && clipSeg(s.e.a, s.e.b, R)) ? '. Dashed line: ' + PL.endWord(x.p) : '') + '. Check diagonal F1 to R2: ' + mm(g0.kg.diagBay) + ' mm. Civil block ' + mm(g0.kg.civil.l) + ' × ' + mm(g0.kg.civil.w) + ' × ' + mm(g0.kg.civil.h) + ' mm.' + (rows.length > UNDER_PLAN ? ' Civil block positions: next page.' : ''), y + 6) + 6;
    marks.blocks = rows.length > UNDER_PLAN ? 0 : rows.length;
    if (rows.length > UNDER_PLAN) return;
    if (rows.length) grid(ctx, MX, y, PW - 2 * MX, FRAMES, rows, { rh: Math.min(38, Math.floor((BOT - y - 10) / (rows.length + 1))), px: 17 });
    else if (!res.ours.length) caption(ctx, 'No panels placed.', y + 10);
  }
  /* a site worker drawn to scale, facing us: 1,727 mm (5 ft 8 in) to the top of the helmet, as in 3D
     (SC.PERSON_H). Drawn from a figure 1,700 tall, made smaller. v: where the person stands (mm along
     the drawing), s: pixels per mm, Q(v, z): mm to page pixels */
  const PERSON_H = () => SC.PERSON_H || 1727;
  function worker(ctx, Q, v, s) {
    const sc = PERSON_H() / 1700, sk = s * sc;
    const P = (x, z) => Q(v + x * sc, z * sc), ink = '#1F2328';
    const poly = (pts, fill) => shape(ctx, pts.map(([x, z]) => P(x, z)), { fill, stroke: ink, lw: 1 });
    const oval = (x, z, rx, rz, fill, a0, a1) => { const c = P(x, z); ctx.beginPath(); ctx.ellipse(c[0], c[1], rx * sk, rz * sk, 0, a0 || 0, a1 || Math.PI * 2); if (a1) ctx.closePath(); ctx.fillStyle = fill; ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = 1; ctx.stroke(); };
    const skin = '#B47C58', blue = '#2D5DAE', band = '#E4E9EC';
    for (const k of [-1, 1]) {
      poly([[k * 238, 1372], [k * 262, 1300], [k * 268, 820], [k * 206, 820], [k * 190, 1290]], blue);          // arm
      oval(k * 236, 778, 40, 52, skin);                                                                              // hand
      poly([[k * 52, 92], [k * 140, 92], [k * 168, 905], [k * 6, 905]], '#2C333D');                             // leg
      poly([[k * 36, 0], [k * 172, 0], [k * 168, 52], [k * 146, 96], [k * 48, 96], [k * 36, 52]], '#3A2A1F');    // boot
    }
    poly([[-178, 900], [178, 900], [178, 940], [-178, 940]], '#1E2227');                                          // belt
    poly([[-176, 935], [176, 935], [196, 1300], [218, 1384], [182, 1442], [62, 1466], [-62, 1466], [-182, 1442], [-218, 1384], [-196, 1300]], blue);
    const half = (z) => 176 + ((z - 935) / (1300 - 935)) * 20;
    for (const z of [1060, 1145]) poly([[-half(z), z], [half(z), z], [half(z + 32), z + 32], [-half(z + 32), z + 32]], band);
    ctx.strokeStyle = '#1C3E78'; ctx.lineWidth = 1.2; seg(ctx, P(0, 940), P(0, 1462));
    poly([[-40, 1440], [40, 1440], [40, 1496], [-40, 1496]], skin);                                               // neck
    for (const k of [-1, 1]) oval(k * 92, 1562, 15, 27, skin);                                                    // ears
    oval(0, 1566, 92, 112, skin);                                                                                  // head
    ctx.fillStyle = ink; for (const j of [-1, 1]) { const e = P(j * 33, 1578); ctx.beginPath(); ctx.arc(e[0], e[1], Math.max(1.2, 9 * sk), 0, 7); ctx.fill(); }
    oval(0, 1602, 120, 98, '#F4C21B', Math.PI, Math.PI * 2);                                                       // helmet
    poly([[-12, 1606], [12, 1606], [12, 1698], [-12, 1698]], '#E2AE10');
    poly([[-146, 1590], [146, 1590], [146, 1610], [-146, 1610]], '#E2AE10');                                      // its brim
  }
  /* one frame of the kit from its side, to scale, with the heights */
  function sideDrawing(ctx, g, box) {
    const kg = g.kg, f = kg.kit.frame, cv = kg.civil, P = kg.panel, hat = f.hat.h, Tk = P.T || 35;
    const v0 = kg.at(kg.lo, hat)[0], v1 = kg.at(kg.hi, hat)[0], vMin = v0 - 900, vMax = v1 + 600, zMax = kg.topEdge + 350;
    const s = Math.min(box.w / (vMax - vMin), box.h / (zMax + 260)), ox = box.x + (box.w - s * (vMax - vMin)) / 2 - s * vMin, oy = box.y + box.h - 150;
    const Q = (v, z) => [ox + s * v, oy - s * z], at = (a, m) => { const q = kg.at(a, m); return Q(q[0], q[1]); };
    // the roof
    ctx.fillStyle = '#ECECE6'; ctx.fillRect(Q(vMin, 0)[0], oy, s * (vMax - vMin), 26);
    ctx.strokeStyle = C.wall; ctx.lineWidth = 3; seg(ctx, Q(vMin, 0), Q(vMax, 0));
    // a worker under the panels, behind the frame: the room below them, to scale
    const pv = kg.vF + (kg.vB - kg.vF) * 0.45;
    worker(ctx, Q, pv, s);
    dim(ctx, Q(pv - 290, 0), Q(pv - 290, PERSON_H()), [-1, 0], 22, mm(PERSON_H()), { px: 17, c: C.ink3, tc: C.ink2 });
    // 6.4: each column stands on its base plate, anchored on the roof, and the civil block is cast round
    // its foot (Bharat, 8 Dec: "the pillar baseplate is stuck to the roof"), so the block raises nothing.
    // The block carries its height, the column its own length (the kit's, with any column height adjustment).
    marks.tops = [Math.round(kg.colTopF), Math.round(kg.colTopB)]; marks.block = cv.h;
    for (const [v, top, len] of [[kg.vF, kg.colTopF, kg.colF], [kg.vB, kg.colTopB, kg.colB]]) {
      shape(ctx, [Q(v - f.colW / 2, kg.base), Q(v + f.colW / 2, kg.base), Q(v + f.colW / 2, top), Q(v - f.colW / 2, top)], { fill: SC.CODE.column, stroke: C.ink, lw: 1 });
      const m = Q(v, (Math.max(kg.base, cv.h) + top) / 2);
      ctx.save(); ctx.translate(m[0], m[1]); ctx.rotate(-Math.PI / 2);
      text(ctx, 'Column ' + mm(len), 0, 1, { px: 15, w: 700, c: '#FFFFFF', al: 'center', bl: 'middle' });
      ctx.restore();
      if (cv.h > 0) {
        shape(ctx, [Q(v - cv.w / 2, 0), Q(v + cv.w / 2, 0), Q(v + cv.w / 2, cv.h), Q(v - cv.w / 2, cv.h)], { fill: '#C9C9C2', stroke: C.ink2, lw: 1.5 });
        const b = Q(v, cv.h / 2);
        text(ctx, mm(cv.h), b[0], b[1] + 1, { px: 15, w: 600, c: C.ink2, al: 'center', bl: 'middle' });
      }
    }
    shape(ctx, [at(0, 0), at(f.rafter, 0), at(f.rafter, -f.rafterDeep), at(0, -f.rafterDeep)], { fill: SC.CODE.rafter, stroke: C.ink, lw: 1 });
    const along = f.D + f.A / kg.cos - f.side.rafterBack;
    if (kg.kit.sideKind !== 'none') { ctx.strokeStyle = SC.CODE.side; ctx.lineWidth = 4; seg(ctx, Q(kg.vB, kg.colTopB - f.side.colDown), at(along, -f.rafterDeep / 2)); }
    for (const e of f.E) shape(ctx, [at(e - 35, 0), at(e + 35, 0), at(e + 35, hat), at(e - 35, hat)], { fill: SC.CODE.purlin, stroke: C.ink, lw: 1 });
    for (const [a0, a1] of [[kg.lo, kg.lo + P.L], [kg.hi - P.L, kg.hi]]) shape(ctx, [at(a0, hat), at(a1, hat), at(a1, hat + Tk), at(a0, hat + Tk)], { fill: '#22303C', stroke: C.ink, lw: 1 });
    // the heights and the lengths
    const lowP = at(kg.lo, hat), hiP = at(kg.hi, hat + Tk);
    dim(ctx, [lowP[0], oy], lowP, [-1, 0], 34, mm(kg.lowEdge), { px: 19 });
    dim(ctx, [hiP[0], oy], hiP, [1, 0], 34, mm(kg.topEdge), { px: 19 });
    dim(ctx, Q(kg.vF, 0), Q(kg.vB, 0), [0, 1], 62, mm(f.A), { px: 19 });
    // (7.0.0: the three lengths and their sum from the outermost corners of the panels, the upper one in front and the lower one at the rear: 940, 2,732 and 905 stood over 4,562)
    const fx = at(kg.lo, hat + Tk)[0], rx = at(kg.hi, hat)[0];
    dim(ctx, [fx, oy], Q(kg.vF, 0), [0, 1], 62, mm(kg.pastFront), { px: 18 });
    dim(ctx, Q(kg.vB, 0), [rx, oy], [0, 1], 62, mm(kg.pastBack), { px: 18 });
    dim(ctx, [fx, oy], [rx, oy], [0, 1], 112, mm(Math.round(kg.pastFront) + Math.round(f.A) + Math.round(kg.pastBack)) + ' on plan', { px: 19 });
    const tp = at(f.rafter * 0.5, hat + Tk + 240);
    text(ctx, 'Tilt ' + Math.round(kg.tiltDeg * 10) / 10 + '°', tp[0], tp[1], { px: 21, w: 700, al: 'center' });
  }
  function sideViews(ctx, x) {
    const { res } = x, g = firstTable(res), w = PW - 2 * MX;
    if (!g) { caption(ctx, 'No panels placed.', TOP + 60); return; }
    const hw = (w - 24) / 2, near = VW.box(res, { table: g, pad: 600 });
    const y0 = yawTo(g.v), ys = yawTo(g.u), yb = yawTo([-g.u[0], -g.u[1]]);
    // the worker stands under the panels here: the room below them shows
    SC.setPerson(VW.personSpot(res, 'under') || x.person);
    const name = (yaw) => { const d = Math.abs(Math.atan2(Math.sin(yaw - y0), Math.cos(yaw - y0))); const s = Math.sin(yaw) * g.u[0] - Math.cos(yaw) * g.u[1] > 0 ? 'right' : 'left'; return '3D view from the ' + (d < 0.45 ? 'front' : d < 1.15 ? 'front, ' + s : d < 2.0 ? s : 'rear'); };   // (7.0.0: "Front view" and "Side view" are drawings to scale; the one of this page stands under them)
    const views = [{ yaws: [y0, y0 + 0.4, y0 - 0.4, y0 + 0.8, y0 - 0.8] }, { yaws: [ys, yb, ys - 0.4, yb + 0.4, ys + 0.4, yb - 0.4, y0 + 0.9, y0 - 0.9] }];
    try {
      views.forEach((v, i) => {
        const pose = VW.best(res, { aspect: 538 / 520, box: near, table: g, yaws: v.yaws, pitch: 0.22, margin: 0.06, avoid: i ? [views[0].pose.yaw] : null, open: i > 0, feet: true });
        v.pose = pose;
        // 7.0.0: a building of others between the eye and the structure is left out of the picture, its shadow stays (as on the customer's page): its parapet hid the columns
        const back = SC.unseen(VW.between(res, pose, g));
        try { picture(ctx, snap(538, 520, () => pose), { x: MX + i * (hw + 24), y: TOP, w: hw, h: 520 }); } finally { back(); }
        text(ctx, name(pose.yaw), MX + i * (hw + 24), TOP + 554, { px: 20, c: C.ink2 });
      });
    } finally { SC.setPerson(x.person); }
    const box = { x: MX, y: TOP + 600, w, h: 760 };
    if (g.kg) {
      sideDrawing(ctx, g, box);
      const kc = g.kg.civil.h, ext = g.kg.extra;
      // 6.5: the other tables, when their columns differ from this one's
      const diff = res.ours.filter((o) => o !== g && o.kg && K.adjust(o.kg.extra) !== K.adjust(ext)).map((o) => o.name + ': column height ' + colHeights(o) + ', panels ' + mm(Math.round(o.front)) + ' to ' + mm(Math.round(o.back)) + ' mm above the roof');
      caption(ctx, g.name + ': side view of one frame, to scale. Heights above the roof surface. ' + (g.kg.foot === 'pedestal' && kc > 0 ? 'Base plates anchored on civil pedestals ' + mm(kc) + ' high' : 'Base plates anchored to the roof' + (kc > 0 ? ', civil block ' + mm(kc) + ' high cast around the foot of each column' : '')) + (ext ? '. Column height ' + colHeights(g) : '') + '. Lengths in mm.' + (diff.length ? ' ' + diff.join('. ') + '.' : ''), box.y + box.h + 40);
    } else caption(ctx, g.name + ': low edge ' + mm(g.front) + ' mm and high edge ' + mm(g.back) + ' mm above the roof, tilt ' + Math.round(g.tiltDeg * 10) / 10 + '°.', box.y + 60);
  }
  function colourCoding(ctx, x) {
    const { p, res } = x, kit = p.solar.kit || K.KIT, set = kit.sets[p.solar.structure.set] || Object.values(kit.sets)[0], w = PW - 2 * MX;
    const parts = RP.types.partsOf(kit, p.solar.structure.set), build = RP.types.buildOf(kit);
    const g0 = firstTable(res);
    // (7.0.0, the fifth improvement round: the roof of the neighbour took half of this picture: our house stands alone in it, and is looked at from where the steel is seen)
    SC.build(res, p, { code: true, noGlass: true, alone: true, person: VW.personSpot(res, 'under') });
    let img = null;
    try { img = snap(1100, 760, bestPose(res, { box: VW.box(res, { tables: true, pad: 700 }), table: g0, pitch: 0.5, alone: true, feet: true })); } finally { SC.build(res, p, { person: x.person }); }
    picture(ctx, img, { x: MX, y: TOP, w, h: 760 });
    const g = res.ours.find((k) => k.kg), f = kit.frame;
    if (!g) { caption(ctx, 'Site-cut structure. Member colours are for the prefabricated kit only.', TOP + 810); return; }
    const z = K.sizeOf(kit, g.size), cv = g.kg.civil;
    const rows = [
      // 6.5: every column length of the plan, per table when the tables differ
      ['column', 'Columns', set.column, (() => { const kt = res.ours.filter((o) => o.kg), L = (o) => mm(o.kg.colF) + ' front, ' + mm(o.kg.colB) + ' rear'; return kt.every((o) => o.kg.colF === g.kg.colF && o.kg.colB === g.kg.colB) ? L(g) : kt.map((o) => o.name + ': ' + L(o)).join('; '); })()],
      ['rafter', 'Rafters', set.rafter, mm(f.rafter)],
      // 6.14: how the pieces of a line meet, as the structure type says
      ['purlin', 'Purlins', set.purlin, [...new Set(z.purlin)].map(mm).join(', ') + (z.purlin.length < 2 ? ', one piece per line' : z.joined ? ', lapped ' + mm(kit.lap) + ' at the joint' : K.jointOf(z) === 'splice' ? ', spliced end to end' : ', lapped ' + mm(kit.lap) + ' over a frame')],
      build.side === 'none' ? null : ['side', 'Side bracing', f.side.sec + ', ' + set.side, 'One per frame'],
      build.rear === 'none' ? null : ['rear', 'Rear bracing', set.rear + (build.rear === 'cross' ? ', a cross in each bay' : ''), [...new Set(K.baysOf(z).filter((b) => b.rear).map((b) => b.rear))].map(mm).join(', ')],
      ['plate', 'Base plates', mm(f.plate[0]) + ' × ' + mm(f.plate[1]) + ' × ' + f.plate[2], (parts.anchors.n || 4) + ' ' + (RP.types.ANCHOR[parts.anchors.kind] || 'anchors').toLowerCase() + ' each' + (g.kg.foot === 'pedestal' ? ', on the pedestal' : '')],
      ['block', g.kg.foot === 'pedestal' ? 'Civil pedestals' : 'Civil blocks', 'Concrete', mm(cv.l) + ' × ' + mm(cv.w) + ' × ' + mm(cv.h)],
    ].filter(Boolean);
    // 6.7: the lightning arrester, where it stands
    for (const L of (res.la || []).filter((q) => !q.none)) rows.push(['la', 'Lightning arrester', L.on === 'pillar' ? 'Copper, 25 mm rod, on a GI pipe of 50 mm' : 'Copper, 25 mm rod, clamped on the purlin', mm(L.h) + (L.on === 'pillar' ? ' on a pillar of ' + mm(L.ph) : ', ' + L.where)]);
    const y = grid(ctx, MX, TOP + 800, w, [{ t: '', w: 0.08 }, { t: 'Member', w: 0.18 }, { t: 'Section and finish', w: 0.37 }, { t: 'Length (mm)', w: 0.37 }], rows.map(([k, n, s, l]) => [{ tag: ' ', fill: SC.CODE[k] }, n, s, l]), { px: 19, rh: 48 });
    caption(ctx, RP.types.docText(p, A.S) + (RP.types.extText(p) ? ' (' + RP.types.extText(p) + ')' : '') + '. Fasteners: ' + [parts.bolts.frame, parts.bolts.panel].filter(Boolean).join(' and ') + ', ' + (parts.bolts.grade || 'SS 304') + ' nuts and bolts. ' + g.name + ': ' + setLabel(kit, g.size) + '.', y + 44);
  }
  /* The shade page: the site on 21 December at 9, 12 and 3 (a true plan each), the numbers of the sun and
     the units, the design checks. 21 December has the longest shadows, but not every shadow: a tower to the
     south shades a roof in spring and autumn, around noon, and is clear in December (Bharat, 8 Dec: "they
     were getting shade in december but not in march and may"), so the page no longer says that a roof clear
     on this day is clear all year. 6.6.1: the annual shade analysis has the next page to itself (Bharat,
     9 Dec: "we should have separate page for shade analysis lets not squeeze the shade photo page"); App
     settings, Design PDF and video, Annual shade analysis leaves it out. */
  const yearOn = () => A.S.pdfYear !== false;
  function sunShade(ctx, x) {
    const { res } = x, w = PW - 2 * MX, cw = (w - 2 * 20) / 3, ph = 420;
    [9, 12, 15].forEach((hr, i) => {
      const bx = MX + i * (cw + 20);
      picture(ctx, snapPlan(353, ph, siteBox(res), hr), { x: bx, y: TOP, w: cw, h: ph });
      text(ctx, '21 December, ' + hourText(hr), bx, TOP + ph + 32, { px: 20, w: 600 });
    });
    let y = TOP + ph + 44;
    y = caption(ctx, '21 December: the longest shadows of the year. Every other day of the year is checked as well.', y + 26);
    y = shadeNumbers(ctx, x, y + 10);
    // the design checks that fit under the numbers; the rest go to the Notes and approval page, before the
    // approval (or to the end of the analysis page when the approval page is not in this PDF); else they
    // are counted in one line
    const to = approvalNow() === 'last' ? notesPage : yearOn() ? yearPage : null;
    const c = checksBlock(ctx, checksOf(res), y, BOT, { count: !to });
    y = c.y;
    marks.checks = c.n;
    if (c.left.length && to) x.carry = { to, list: c.left, cont: c.n > 0 };
    marks.end = Math.round(y);
  }
  /* 6.6.1: the design checks of a plan (not the shade: it has its own pages), six at most */
  // 6.9: the checks of the Electrical layout print only when its page is in the PDF
  // 6.11: the door of the mumty and the tight measures kept for the team are not printed for the customer
  const checksOf = (res) => res.issues.filter((q) => (q.level === 'warn' || q.level === 'bad') && !(q.ref && (q.ref.shade || q.ref.door || q.ref.team)) && !(q.ref && q.ref.elec && !elecIn(res))).slice(0, 6);
  const checkH = (ctx, q) => { ctx.font = font(400, 21); return linesOf(ctx, '•  ' + q.text, PW - 2 * MX).length * 30 + 4; };
  /* the heading, then as many checks as end above maxY, from y. o.cont: the heading says "continued";
     o.count: it says how many of them are printed ("Design checks, 2 of 4"), as no later page has the rest.
     Returns { y, n (printed), left }. */
  function checksBlock(ctx, list, y, maxY, o) {
    o = o || {};
    const w = PW - 2 * MX, hs = list.map((q) => checkH(ctx, q)), head = 'Design checks' + (o.cont ? ', continued' : '');
    let n = 0;
    for (let yy = y + 84; n < list.length && yy + hs[n] - 34 <= maxY; n++) yy += hs[n];
    if (!list.length) return { y, n: 0, left: list };
    if (!n) {
      if (o.count && y + 46 <= maxY) { text(ctx, head + ': ' + list.length, MX, y + 46, { w: 700, px: 24, c: C.greenD }); y += 46; }
      return { y, n: 0, left: list };
    }
    text(ctx, head + (o.count && n < list.length ? ', ' + n + ' of ' + list.length : ''), MX, y + 46, { w: 700, px: 24, c: C.greenD });
    y += 84;
    for (let i = 0; i < n; i++) y = wrap(ctx, '•  ' + list[i].text, MX, y, w, 30, { px: 21 }) + 4;
    return { y, n, left: list.slice(n) };
  }
  /* 6.6: the numbers of the sun and the units and the note they rest on, from y */
  function shadeNumbers(ctx, x, y) {
    const { res, S } = x, sh = res.shade, w = PW - 2 * MX;
    const dec = sh ? (sh.decPanels ? sh.decPanels + ' of ' + res.count : sh.decThin ? 'None (thin shadow line only)' : 'None') : 'Not calculated';
    // 7.0.0: the main result over the whole year, and what its number is
    const L = (R.yearOf(x.p, S, res), R.mainLine(x.p, S, res));
    // 6.3.2: the units month by month (Company settings, Design PDF and video: Monthly generation)
    const months = S.pdfGen !== false && res.unitsMonth && res.units > 0;
    y = kvTable(ctx, MX, y, w, 'Sun and shade', [
      // (with a floor planned on an upper floor what is left once it is built, in the same row: the page is full)
      ['Solar access, whole year', sh ? Math.round(sh.score * 100) + '%' + ((F) => (F ? ', ' + Math.round(F.access * 100) + '% with the planned floor' : ''))(R.plannedOf(x.p, S, res)) : 'Not calculated'],
      L ? ['Panels shaded, maximum on one day, ' + hourText(S.checkFrom) + ' to ' + hourText(S.checkTo), L.state === 'ok' ? 'None all year' : L.n + ' of ' + res.count + ', ' + L.when] : null,
      ['Panels shaded on 21 December, ' + hourText(S.checkFrom) + ' to ' + hourText(S.checkTo), dec],
    // (the days with any shade are in the main result by their dates, and head the annual analysis on the next page: no row of their own, the page is full)
    ].filter(Boolean)
      // (when of the day it falls, as page 1 says it; its parts are on the Sun tab, for the team: three lines here ran past the foot of a full page)
      .concat(sh ? [['Shading loss, whole year', (R.lossOf(res) * 100).toFixed(1) + '%' + (R.lossOf(res) >= 0.01 ? R.mostText(res, S) : '')]] : [])
      .concat(months || res.units == null ? [] : [['Generation*', U.num(Math.round(res.units / 10) * 10) + ' units a year']])
      .concat(months || !(res.units > 0 && res.kwp > 0) ? [] : [['Specific yield*', U.num(Math.round(res.units / res.kwp)) + ' units per kW a year']]), { split: 0.6 });
    if (months) { y = generation(ctx, res, MX, y + 58, w); marks.months = true; }
    return wrap(ctx, estimate(S, true), MX, y + 44, w, 29, { px: 20, c: C.ink2 });
  }
  /* 6.6.1: the page after the shade page, the annual shade analysis alone, then the design checks that did
     not fit on the shade page when the approval page is not in this PDF */
  const carried = (x, page) => (x.carry && x.carry.to === page ? x.carry.list : []);
  function yearPage(ctx, x) {
    const carry = carried(x, yearPage), room = carry.length ? 84 + carry.reduce((a, q) => a + checkH(ctx, q), 0) : 0;
    let y = yearBlock(ctx, x, TOP + 40, room);
    const c = checksBlock(ctx, carry, y, BOT, { cont: x.carry && x.carry.cont, count: true });
    marks.checks = c.n;
    marks.end = Math.round(c.y);
  }

  /* ---------- 6.6: the annual shade analysis ---------- */
  /* the colour of a cell of the chart: grey where the sun is low, pale green with no shade, then gold to
     red as more of the panels are in shade */
  const HEAT = [[0, [252, 232, 178]], [0.45, [249, 178, 51]], [0.8, [224, 102, 43]], [1, [198, 40, 40]]];
  function heat(v) {
    if (v < 0) return 'rgb(230,232,235)';
    if (v <= 0.004) return 'rgb(225,242,227)';
    for (let i = 1; i < HEAT.length; i++) {
      if (v > HEAT[i][0]) continue;
      const [a, ca] = HEAT[i - 1], [b, cb] = HEAT[i], k = (v - a) / (b - a);
      return 'rgb(' + ca.map((c, j) => Math.round(c + (cb[j] - c) * k)).join(',') + ')';
    }
    return 'rgb(198,40,40)';
  }
  /* The year as a chart: the months down, the hours across (7 am to 5 pm, by the half hour), each cell the
     share of the panels in shade, the check hours framed, the key under it. The same drawing on the PDF and
     in the app's sheet: o.px the size of the letters, o.rowH the height of a month. Returns the y under it. */
  function yearChart(ctx, y, S, x0, top, w, o) {
    o = o || {};
    const px = o.px || 19, rh = o.rowH || 26, lw = o.labelW || Math.round(px * 2.6), cols = y.cols, cw = (w - lw) / cols, gx = x0 + lw;
    const MN = R.MONTHS.map((m) => m.slice(0, 3));
    // the hours every two hours; the last one ends at the edge of the chart
    for (let k = 0; k < cols; k += 4) text(ctx, hourText(y.h0 + k / 2), k + 4 >= cols ? gx + cols * cw : gx + k * cw + cw / 2, top + px, { px: px - 1, c: C.ink2, al: k + 4 >= cols ? 'right' : 'center' });
    const y0 = top + px * 1.7;
    y.chart.forEach((row, m) => {
      text(ctx, MN[m], x0, y0 + m * rh + rh / 2 + 1, { px, w: 500, bl: 'middle' });
      row.forEach((v, k) => { ctx.fillStyle = heat(v); ctx.fillRect(gx + k * cw + 0.5, y0 + m * rh + 0.5, cw - 1, rh - 1); });
    });
    const ka = Math.max(0, (S.checkFrom - y.h0) * 2), kb = Math.min(cols, (S.checkTo - y.h0) * 2 + 1);
    ctx.strokeStyle = C.ink; ctx.lineWidth = o.frame || 3; ctx.strokeRect(gx + ka * cw - 1, y0 - 3, (kb - ka) * cw + 2, 12 * rh + 6);
    let yy = y0 + 12 * rh + px * 1.5;
    text(ctx, 'Checked hours, ' + hourText(S.checkFrom) + ' to ' + hourText(S.checkTo), gx + ((ka + kb) / 2) * cw, yy, { px: px - 1, w: 600, al: 'center' });
    yy += px * 1.9;
    // the key, onto a second line where it does not fit
    let lx = gx;
    const sw = px * 1.2, kpx = px - 2;
    for (const [v, t] of [[-1, 'Sun below 10°'], [0, 'No shade'], [0.3, 'Some panels shaded'], [1, 'All panels shaded']]) {
      ctx.font = font(400, kpx);
      const tw = ctx.measureText(t).width;
      if (lx > gx && lx + sw + 8 + tw > x0 + w) { lx = gx; yy += px * 1.6; }
      ctx.fillStyle = heat(v); ctx.fillRect(lx, yy - kpx * 0.85, sw, kpx); ctx.strokeStyle = C.line; ctx.lineWidth = 1; ctx.strokeRect(lx, yy - kpx * 0.85, sw, kpx);
      text(ctx, t, lx + sw + 8, yy, { px: kpx, c: C.ink2 });
      lx += sw + 8 + tw + px * 1.3;
    }
    return yy + px * 0.7;
  }
  D.yearChart = (ctx, y, S, x0, top, w, o) => yearChart(ctx, y, S, x0, top, w, o);
  /* the analysis page: the statement, the chart, the table by object, the shade there may be, and what the
     figures rest on. Periods as early, mid or late in a month: the heights carry a tolerance. The page's
     title names it, so the block has no heading of its own. */
  function yearBlock(ctx, x, y, room) {
    const { S, year } = x, w = PW - 2 * MX;
    if (!year) return caption(ctx, 'Not calculated for this design.', y);
    marks.year = true;
    const t = R.yearText(year, S, true);
    ctx.beginPath(); ctx.arc(MX + 9, y - 8, 8, 0, 7); ctx.fillStyle = t.ok ? C.green : C.gold; ctx.fill();
    text(ctx, t.head, MX + 28, y, { w: 700, px: 23, max: w - 28, c: t.ok ? C.greenD : '#7A4B00' });
    y = wrap(ctx, t.sub, MX + 28, y + 34, w - 28, 29, { px: 20 });
    y = yearChart(ctx, year, S, MX, y + 14, w, { px: 20, rowH: 30 });
    // the rows that fit above the note at the foot of the page; the rest counted in one line
    const lim = BOT - 110 - (room || 0);
    if (year.objects.length) {
      text(ctx, 'Shading by obstruction, ' + hourText(S.checkFrom) + ' to ' + hourText(S.checkTo), MX, y + 46, { w: 700, px: 23, c: C.greenD });
      const t2 = yearTable(ctx, MX, y + 66, w, year.objects.map((o) => [o.name, o.periods.map((r) => cap(R.periodText(r, true))), R.spanText(o, year), o.panels + ' of ' + year.n, R.minText(o.minutes)]), lim - 40);
      y = t2.y;
      if (t2.n < year.objects.length) y = wrap(ctx, 'And ' + (year.objects.length - t2.n) + ' more, each with less shading.', MX, y + 28, w, 26, { px: 18, c: C.ink2 });
    }
    // (7.0.0: shade a height not measured might bring is for the person who measures, in the app, never here)
    return wrap(ctx, 'Calculated from the site model for every day of the year, every 10 minutes. Shaded: half or more of the direct sun blocked on any part of a panel. A height error of 300 mm moves a period by a few days.', MX, y + 30, w, 26, { px: 18, c: C.ink2 });
  }
  /* the table by object: the periods one under the other, so a row is as tall as its periods; rows that
     would pass maxY are left out. Returns { y, n (rows drawn) }. */
  function yearTable(ctx, x, y, w, rows, maxY) {
    const cols = [{ t: 'Object', w: 0.22 }, { t: 'Period of the year', w: 0.35 }, { t: 'Time of day', w: 0.2 }, { t: 'Panels', w: 0.1 }, { t: 'Longest per day', w: 0.13 }], px = 18, lh = 26, xs = [];
    let cx = x;
    for (const c of cols) { xs.push(cx); cx += w * c.w; }
    ctx.fillStyle = C.soft; ctx.fillRect(x, y, w, 38);
    cols.forEach((c, i) => text(ctx, c.t, xs[i] + 10, y + 20, { px: px - 1, w: 700, c: C.ink2, bl: 'middle' }));
    ctx.strokeStyle = C.ink; ctx.lineWidth = 2; seg(ctx, [x, y], [x + w, y]);
    y += 38;
    let drawn = 0;
    for (const r of rows) {
      const n = Math.max(1, r[1].length), rh = 14 + n * lh;
      if (drawn && y + rh > maxY) break;
      drawn++;
      r.forEach((v, i) => (Array.isArray(v) ? v : [v]).forEach((s, j) => text(ctx, s, xs[i] + 10, y + 7 + lh / 2 + j * lh + 1, { px, w: i === 0 ? 600 : 400, bl: 'middle' })));
      y += rh;
      ctx.strokeStyle = C.line; ctx.lineWidth = 1.5; seg(ctx, [x, y], [x + w, y]);
    }
    return { y, n: drawn };
  }
  const cap = (s) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : s);
  const low = (s) => (s ? s.charAt(0).toLowerCase() + s.slice(1) : s);
  /* 6.3.2: the units of each month as bars, then a year, a day and the best and lowest months. Returns
     the y under it. */
  function generation(ctx, res, x0, y, w) {
    const MN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const month = res.unitsMonth, mx = Math.max(...month), gap = 16, bw = (w - 11 * gap) / 12, bh = 210;
    text(ctx, 'Monthly generation*', x0, y, { w: 700, px: 24, c: C.greenD });
    text(ctx, 'units a month', x0 + w, y, { px: 19, c: C.ink2, al: 'right' });
    const base = y + 64 + bh;
    ctx.strokeStyle = C.line; ctx.lineWidth = 1.5; seg(ctx, [x0, base], [x0 + w, base]);
    month.forEach((v, i) => {
      const bx = x0 + i * (bw + gap), hh = Math.max(4, (v / mx) * bh), r = 8;
      ctx.fillStyle = v < mx * 0.7 ? '#9CCB9F' : C.green;
      ctx.beginPath(); ctx.moveTo(bx, base); ctx.lineTo(bx, base - hh + r); ctx.arcTo(bx, base - hh, bx + r, base - hh, r); ctx.lineTo(bx + bw - r, base - hh); ctx.arcTo(bx + bw, base - hh, bx + bw, base - hh + r, r); ctx.lineTo(bx + bw, base); ctx.closePath(); ctx.fill();
      text(ctx, U.num(Math.round(v)), bx + bw / 2, base - hh - 10, { px: 17, w: 600, al: 'center' });
      text(ctx, MN[i], bx + bw / 2, base + 30, { px: 18, c: C.ink2, al: 'center' });
    });
    const bm = R.bestMonths(month), d = res.unitsDay;
    return kvTable(ctx, x0, base + 56, w, null, [
      ['Generation*', U.num(Math.round(res.units / 10) * 10) + ' units a year'],
      ['Daily generation*, minimum to maximum month', d ? Math.round(d[0]) + ' to ' + Math.round(d[1]) + ' units' : 'Not calculated'],
      ['Specific yield*', res.kwp > 0 ? U.num(Math.round(res.units / res.kwp)) + ' units per kW a year' : 'Not calculated'],
      ['Peak months · minimum months', bm ? bm.best.join(', ') + ' · ' + bm.low.join(', ') : ''],
    ], { split: 0.6 });
  }
  /* the design in the words of its own pages, for the sheet that is signed */
  function approvedRows(x) {
    const { p, res } = x, g0 = res.ours[0], many = res.ours.length > 1;
    const at = columnPlans(res).map((q) => (q.dims.length ? (many ? q.g.name + ': ' : '') + q.dims.map(({ d, dist }) => mm(dist) + ' mm from ' + (typeof d.i === 'string' ? PL.wallName(q.g.surf, d.i) : wallAt(q.g.surf, d.i, d.line))).join(', ') : '')).filter(Boolean);
    return [
      ['Customer', [p.site.customer, R.placeText(p)].filter(Boolean).join(', ')],
      ['System size', kwText(res.kwp) + ' kWp, ' + res.count + ' panels of ' + p.solar.watt + ' W'],
      ['Structure', structureText(p, res)],
      ['Panel height above roof', g0 ? mm(Math.min(...res.ours.map((g) => g.front))) + ' to ' + mm(Math.max(...res.ours.map((g) => g.back))) + ' mm' : ''],
      ['Nearest civil block', at.join('; ')],
      ['Overhang', overhangText(res)],
    ].filter(([, v]) => v);
  }
  function notesPage(ctx, x) {
    const { p } = x, d = docOf(p), w = PW - 2 * MX;
    let y = TOP + 40;
    // (7.0.0: a heading only over something: "No notes." and "None listed." stood there in every other document)
    const block = (title, s) => { if (!s || !s.trim()) return; text(ctx, title, MX, y, { w: 700, px: 24, c: C.greenD }); y = wrap(ctx, s, MX, y + 42, w, 32, { px: 22 }) + 36; marks.notes = true; };
    block('Notes', [p.site.notes, d.notes].filter((s) => s && s.trim()).join('\n'));
    block('Before installation, the customer will arrange', d.must);
    // 6.6.1: the design checks that did not fit on the shade page, before the approval
    const carry = carried(x, notesPage);
    if (carry.length) {
      const c = checksBlock(ctx, carry, y - 46, BOT - 470, { cont: x.carry.cont, count: true });
      marks.checks = c.n;
      y = c.y + 36;
    }
    /* 7.0.0 (the second improvement round: a whole page for two boxes): what is approved stands over the approval where there is room, so that the signed sheet carries the design: its numbers, and the
       picture of page 1 */
    const rows = x.res.count ? approvedRows(x) : [], tall = 42 + rows.reduce((a, [, v]) => { ctx.font = font(600, 21); return a + Math.max(50, 14 + Math.min(3, linesOf(ctx, v, w * 0.7 - 20).length) * 28); }, 0) + 60, free = () => BOT - 430 - y - tall;
    if (rows.length && free() > 0) {
      const top = y > TOP + 40 ? y : TOP, room = BOT - 430 - top - tall - 40;
      if (x.hero && room > 380) { const ph = Math.min(620, room), sh = (x.hero.width * ph) / w; ctx.drawImage(x.hero, 0, (x.hero.height - sh) / 2, x.hero.width, sh, MX, top, w, ph); ctx.strokeStyle = C.line; ctx.lineWidth = 1.5; ctx.strokeRect(MX, top, w, ph); y = top + ph + 40; }
      y = kvTable(ctx, MX, y, w, 'Design', rows, { split: 0.3 });
      marks.design = rows.length;
    }
    // (nothing above it: at the head of the page)
    if (y > TOP + 40) y = Math.max(y + 60, BOT - 430);
    text(ctx, 'Approval', MX, y, { w: 700, px: 24, c: C.greenD });
    // the words of the approval are one with those of the design page (engine/link.js)
    y = wrap(ctx, RP.link.TERMS[RP.link.TERMS.length - 1].yes, MX, y + 42, w, 32, { px: 22 }) + 22;
    // two plain boxes to sign with the name under each, as on SolarSquare's site form
    const bw = 400, bh = 104, L = RP.linkui && RP.linkui.current(p), ok = L && L.approved;
    y += 26;
    ['Design done by', 'Client signature'].forEach((t, i) => {
      const bx = i ? PW - MX - bw - 40 : MX + 40;
      ctx.strokeStyle = C.ink; ctx.lineWidth = 1.5; ctx.strokeRect(bx, y, bw, bh);
      // 6.20.0: approved on the design link or at the visit: the signature drawn there, else the name typed
      if (i && ok) {
        const sg = ok.sign;
        if (sg && sg.s && sg.s.length) {
          const k = Math.min((bw - 24) / (sg.w || 600), (bh - 12) / (sg.h || 200)), ox = bx + (bw - (sg.w || 600) * k) / 2, oy = y + (bh - (sg.h || 200) * k) / 2;
          ctx.save(); ctx.strokeStyle = '#1B2F8A'; ctx.lineWidth = 3; ctx.lineCap = ctx.lineJoin = 'round';
          for (const q of sg.s) { ctx.beginPath(); ctx.moveTo(ox + q[0] * k, oy + q[1] * k); for (let j = 2; j + 1 < q.length; j += 2) ctx.lineTo(ox + q[j] * k, oy + q[j + 1] * k); ctx.stroke(); }
          ctx.restore();
        } else if (ok.how === 'link' || ok.how === 'visit') text(ctx, ok.name, bx + bw / 2, y + bh / 2 + 10, { px: 26, w: 600, al: 'center' });
      }
      text(ctx, t, bx + bw / 2, y + bh + 44, { px: 21, w: 700, al: 'center' });
    });
    if (ok) {
      const how = { link: 'on the design page', visit: 'at the visit', paper: 'on paper', whatsapp: 'on WhatsApp' }[ok.how] || '';
      text(ctx, ('Approved by ' + ok.name + ' ' + how).trim() + ', ' + whenText(new Date(ok.at).getTime()) + ' ' + new Date(ok.at).getFullYear() + '. Design ' + L.rev + ', code ' + RP.link.codeText(L.code) + '.', MX, y + bh + 92, { px: 20, c: C.greenD, w: 600 });
      marks.approved = { by: ok.name, how: ok.how, signed: !!(ok.sign && ok.sign.s) };
    }
  }

  /* ---------- 6.8: the Electrical layout ---------- */
  const elecIn = (res) => (res && res.elec && res.elec.show ? res.elec : null);
  /* where the inverter hangs, for page 2: "G+1, wall 1 of the house, outside" */
  D.inverterAt = function (res) {
    const E = res && res.elec, P = E && E.parts.find((q) => q.kind === 'inverter');
    if (!P || !P.at || P.gone) return '';
    if (P.at.on === 'ground') return 'On the ground';
    const w = res.W.by.get(P.at.on);
    if (!w || P.at.wall == null) return 'On the roof';
    const f = E.J.floorOf(w, P.at.z);
    return (f.n < 0 ? 'Roof' : f.word) + ', ' + wallAt(w, P.at.wall) + ' of ' + PL.theName(w.label) + ', ' + (P.at.side === 'in' ? 'inside' : 'outside');
  };
  const EL_KEY = [['DC', '#D32F2F'], ['AC', '#1565C0'], ['Earthing', '#2E7D32'], ['LA', '#B87A4B']];
  /* The house as glass with every part and cable laid at the site survey; each cable's way in words with its route
     and the cable to order; the parts and where they are. */
  function elecPage(ctx, x) {
    const { p, res } = x, E = res.elec, w = PW - 2 * MX;
    if (!E) { caption(ctx, 'The Electrical layout is off for this plan.', TOP + 40); return; }
    // the house from the ground up with every part and every run, seen from outside the wall of the inverter
    const hh = 640, asp = 1100 / hh, pose = RP.elecui.pose(res, asp, 0.58);
    SC.build(res, p, { elec: true, seeHouse: true });
    try { picture(ctx, snap(1100, hh, () => pose), { x: MX, y: TOP, w, h: hh }); } finally { SC.build(res, p, { person: x.person }); }
    let y = TOP + hh + 44, kx = MX;
    for (const [t, c] of EL_KEY) { ctx.fillStyle = c; ctx.fillRect(kx, y - 15, 34, 8); kx += 44; kx += text(ctx, t, kx, y, { px: 19, c: C.ink2 }) + 28; }
    text(ctx, 'Dashed: behind a wall, or a run measured by tape', kx, y, { px: 19, c: C.ink2 });
    y += 58;
    text(ctx, 'Cables', MX, y, { w: 700, px: 24, c: C.greenD });
    y += 40;
    let shown = 0;
    for (const c of E.cables) {
      if (y > BOT - 300) break;
      const right = c.state === 'laid' ? 'Route ' + (Math.round(c.L / 100) / 10).toFixed(1) + ' m · to order ' + c.order + ' m' + (c.runs > 1 ? ' (' + c.runs + ' runs)' : '') : c.state === 'need' ? 'To be checked' : 'Not laid';
      text(ctx, c.name + ' · ' + c.words, MX, y, { w: 700, px: 21 });
      text(ctx, right, PW - MX, y, { px: 20, al: 'right', c: c.state === 'laid' ? C.ink : C.ink2 });
      y = c.state === 'laid' ? wrap(ctx, c.way, MX, y + 32, w, 28, { px: 19, c: C.ink2 }) + 12 : y + 44;
      shown++;
    }
    if (shown < E.cables.length) { wrap(ctx, 'And ' + (E.cables.length - shown) + ' more cables: see the plan.', MX, y, w, 28, { px: 19, c: C.ink2 }); y += 40; }
    // the parts
    const inv = E.parts.find((q) => q.kind === 'inverter'), meter = E.parts.find((q) => q.kind === 'meter'), pits = E.parts.filter((q) => q.kind === 'pit' && q.at && !q.gone);
    const lines = [];
    if (inv && inv.at && !inv.gone) lines.push('Inverter' + (E.inv ? ': ' + E.inv.make + ' ' + E.inv.model + ', ' + RP.equip.sizeText(E.inv) : '') + '. ' + inv.where + '. The DCDB and the ACDB beside it.');
    if (meter && meter.at && !meter.gone) lines.push('Meter board: ' + meter.where + '.');
    if (pits.length) lines.push('Earthing pits: ' + pits.map((q) => q.id.replace('pit', '') + ' for the ' + RP.elec.PITS[q.for].toLowerCase()).join(', ') + '.');
    if (lines.length && y < BOT - 160) {
      text(ctx, 'Parts', MX, y + 18, { w: 700, px: 24, c: C.greenD });
      y += 54;
      for (const t of lines) { if (y > BOT - 90) break; y = wrap(ctx, t, MX, y, w, 28, { px: 19 }) + 6; }
    }
    wrap(ctx, 'Positions and routes as decided at the site survey with the customer. Cable to order: ' + E.ruleText + ', for each run.', MX, Math.max(y + 24, BOT - 60), w, 27, { px: 18, c: C.ink2 });
    marks.elec = { cables: E.cables.length, laid: E.laid, shown };
  }

  const PAGES = [
    ['Design summary', cover], ['Project details', details], ['Top view', topView], ['3D views', isoViews], ['Roof dimensions', roofDims],
    ['Shading objects', shadowObjects], ['Structure layout plan', structurePlan], ['Side view', sideViews],
    ['Structure colour coding', colourCoding], ['Sun and shade', sunShade], ['Annual shade analysis', yearPage], ['Electrical layout', elecPage], ['Notes and approval', notesPage],
  ];
  // 6.6.1: the annual shade analysis has a page of its own after the shade page, when Company settings print it
  // 6.8: the Electrical layout's page when it is on for this plan and included in the PDF
  // 6.16.0: the civil blocks of a big plan on pages of their own, after the layout plan
  const blockPages = () => { const n = A.state.res ? blockRows(columnPlans(A.state.res)).length : 0; return n > UNDER_PLAN ? Array.from({ length: Math.ceil(n / A_PAGE) }, (_, k) => ['Civil block positions', (ctx, x) => blocksPage(ctx, x, k)]) : []; };
  const aroundPages = () => { const a = aroundOf(A.state.res); return a.rows.length <= AROUND_UNDER ? [] : Array.from({ length: Math.ceil(a.rows.length / 30) }, (_, k) => ['Surroundings', (ctx) => { grid(ctx, MX, TOP + 6, PW - 2 * MX, a.cols, a.rows.slice(k * 30, k * 30 + 30), { rh: 44, px: 19 }); marks.rows = Math.min(30, a.rows.length - k * 30); }]); };
  const pagesFor = () => [].concat(...PAGES.filter((q) => (q[1] !== notesPage || approvalNow() === 'last') && (q[1] !== yearPage || yearOn()) && (q[1] !== elecPage || !!elecIn(A.state.res))).map((q) => (q[1] === structurePlan ? [q].concat(blockPages()) : !A.state.res || !A.state.res.W.house ? [q] : q[1] === roofDims ? [q].concat(listPages('Objects on the roof', OBJ, () => roofItems(A.state.res).rows)) : q[1] === shadowObjects ? [q].concat(aroundPages()) : [q])));
  D.pageNames = () => pagesFor().map((q) => q[0]);

  /* Draws every page; onPage({ n, N, title, blob, url, marks }) as each is ready. Resolves to the
     list. o.sheet: the Notes and approval page alone, as its own sheet to print and sign. */
  D.build = async function (onPage, o) {
    o = o || {};
    const st = A.state, p = st.plan;
    if (!p || !st.res) return [];
    const list = o.sheet ? PAGES.filter((q) => q[1] === notesPage) : pagesFor(), with3d = !o.sheet;
    if (with3d) { A.select(null); A.setMode(null); }
    if (with3d && !st.res.shade) { try { R.shadeOf(p, A.S, st.res); } catch (e) { /* the pages say "not counted" */ } }
    // 6.18.1: o.stage(name, words, share) is told what is being made: the shade of the year (sun), the model for the
    // pictures (roof), the pages (page)
    const say = o.stage || (() => {});
    if (with3d && yearOn() && !A.yearNow()) say('sun', 'Calculating annual shade');
    // 6.6: the annual shade analysis (page 1, the shade page, the analysis page)
    let year = with3d && yearOn() ? await A.year() : null;
    // while the panels are still being placed there is nothing to work out yet: wait for them (10 s at most)
    for (let i = 0; with3d && yearOn() && !year && A.state.busy && i < 40; i++) { await new Promise((ok) => setTimeout(ok, 250)); year = await A.year(); }
    try { if (document.fonts && document.fonts.ready) await document.fonts.ready; } catch (e) { /* the system font then */ }
    await loadArt();
    const cam = CAM.state(), x = { p, res: st.res, S: A.PS(), year, person: VW.personSpot(st.res) }, out = [];
    // the pictures show the site as built: no colours by sun, no see-through panels, no marks
    if (with3d) { say('roof', 'Rendering the model'); await new Promise((ok) => setTimeout(ok, 0)); SC.shotMode(true); SC.paper(true); SC.build(st.res, p, { person: x.person }); }
    personAt = with3d ? x.person : null;
    const cv = document.createElement('canvas');
    cv.width = PW; cv.height = PH;
    const ctx = cv.getContext('2d');
    try {
      for (let i = 0; i < list.length; i++) {
        const [title, draw] = list[i];
        say('page', 'Page ' + (i + 1) + ' of ' + list.length, i / list.length);
        marks = { logo: false, credit: false };
        frame(ctx, title, p, i + 1, list.length, o.sheet);
        try { draw(ctx, x); } catch (e) { console.log('ROOFAPP error doc page ' + title + ' ' + (e && e.stack)); text(ctx, 'This page could not be drawn.', MX, TOP + 60, { c: C.red }); }
        const blob = await new Promise((ok) => cv.toBlob(ok, 'image/jpeg', 0.86));
        const page = { n: i + 1, N: list.length, title, blob, url: URL.createObjectURL(blob), marks };
        out.push(page);
        if (onPage) onPage(page);
        await new Promise((ok) => setTimeout(ok, 0));
      }
    } finally {
      if (with3d) { SC.shotMode(false); SC.paper(false); CAM.setState(cam); A.sunNow(); A.rebuild(); SC.request(); }
    }
    return out;
  };


  /* ---------- the PDF: one JPEG a page ---------- */
  D.pdf = async function (pages, title) {
    const W = 595.28, H = 841.89, parts = [], offs = [];
    let pos = 0;
    const enc = (s) => { const b = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) b[i] = s.charCodeAt(i) & 255; return b; };
    const put = (x) => { const b = typeof x === 'string' ? enc(x) : x; parts.push(b); pos += b.length; };
    const obj = (n, body, stream) => { offs[n] = pos; put(n + ' 0 obj\n' + body + '\n'); if (stream) { put('stream\n'); put(stream); put('\nendstream\n'); } put('endobj\n'); };
    put('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n');
    const n = pages.length, kids = pages.map((_, i) => 3 + i * 3 + ' 0 R').join(' ');
    obj(1, '<< /Type /Catalog /Pages 2 0 R >>');
    obj(2, '<< /Type /Pages /Count ' + n + ' /Kids [' + kids + '] >>');
    for (let i = 0; i < n; i++) {
      const j = new Uint8Array(await pages[i].blob.arrayBuffer()), q = 3 + i * 3, content = 'q ' + W + ' 0 0 ' + H + ' 0 0 cm /Im0 Do Q';
      // 6.20.0: the design link of page 1 opens with a tap
      const k = pages[i].marks && pages[i].marks.link, f = (v) => Math.round(v * 100) / 100;
      const go = k && k.box ? ' /Annots [<< /Type /Annot /Subtype /Link /Border [0 0 0] /Rect [' + [f((k.box[0] * W) / PW), f(H - ((k.box[1] + k.box[3]) * H) / PH), f(((k.box[0] + k.box[2]) * W) / PW), f(H - (k.box[1] * H) / PH)].join(' ') + '] /A << /S /URI /URI (' + k.url.replace(/[()\\]/g, '') + ') >> >>]' : '';
      obj(q, '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ' + W + ' ' + H + ']' + go + ' /Resources << /XObject << /Im0 ' + (q + 1) + ' 0 R >> >> /Contents ' + (q + 2) + ' 0 R >>');
      obj(q + 1, '<< /Type /XObject /Subtype /Image /Width ' + PW + ' /Height ' + PH + ' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ' + j.length + ' >>', j);
      obj(q + 2, '<< /Length ' + content.length + ' >>', content);
    }
    const info = 3 + n * 3, safe = String(title || 'Design').replace(/[^A-Za-z0-9 .,-]/g, ' ');
    obj(info, '<< /Title (' + safe + ') /Producer (SuryaX Solar Roof Planner) >>');
    const xref = pos, count = info + 1;
    put('xref\n0 ' + count + '\n0000000000 65535 f \n');
    for (let i = 1; i < count; i++) put(String(offs[i]).padStart(10, '0') + ' 00000 n \n');
    put('trailer\n<< /Size ' + count + ' /Root 1 0 R /Info ' + info + ' 0 R >>\nstartxref\n' + xref + '\n%%EOF\n');
    const all = new Uint8Array(pos);
    let o = 0;
    for (const b of parts) { all.set(b, o); o += b.length; }
    return all;
  };
  const base64 = (bytes) => { let s = ''; for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000)); return btoa(s); };

  /* ---------- the preview: every page before it is sent ---------- */
  let view = null;
  D.base64 = base64;
  /* 6.14.2 (sixth paper, 2.3: "A tap opens the list; Share sends it as a message or a page"): a parts list as one A4
     page in the frame of the design PDF. o: { title, name (at the foot), head, sub, rows: [[part, section, coating,
     count, length, kg]], totals: [[name, value]], notes: [text] }; gives the bytes of the PDF */
  D.listPdf = async function (o) {
    await loadArt();
    const cv = document.createElement('canvas');
    cv.width = PW; cv.height = PH;
    const ctx = cv.getContext('2d');
    marks = {};
    frame(ctx, o.title, { site: { customer: o.name || '' }, doc: {} }, 1, 1, true);
    let y = TOP + 6;
    text(ctx, o.head, MX, y + 34, { w: 700, px: 32 });
    y += 52;
    if (o.sub) y = wrap(ctx, o.sub, MX, y + 24, PW - 2 * MX, 30, { px: 21, c: C.ink2 }) + 6;
    y = grid(ctx, MX, y + 22, PW - 2 * MX, [{ t: 'Part', w: 0.25 }, { t: 'Section', w: 0.25 }, { t: 'Coating', w: 0.15 }, { t: 'Count', w: 0.1, al: 'right' }, { t: 'Length, mm', w: 0.13, al: 'right' }, { t: 'kg', w: 0.12, al: 'right' }], o.rows, { rh: 50, px: 20, bold: false });
    if (o.totals && o.totals.length) y = kvTable(ctx, MX, y + 34, PW - 2 * MX, null, o.totals, { split: 0.5 });
    for (const n of o.notes || []) y = wrap(ctx, n, MX, y + 36, PW - 2 * MX, 29, { px: 20, c: C.ink2 });
    const blob = await new Promise((ok) => cv.toBlob(ok, 'image/jpeg', 0.92));
    return D.pdf([{ blob }], o.title);
  };
  D.back = () => { if (!view) return false; D.close(); return true; };
  D.close = function () { if (!view) return; for (const q of view.pages.concat(view.sheet ? [view.sheet] : [])) URL.revokeObjectURL(q.url); view.el.remove(); view = null; };
  /* ---------- the document kept (build 161) ---------- */
  /* Bharat, 24 Dec, 10:41: "the pdf everytime it should render only if some changes are made right?? and also we can
     re render on our choice too right??". The pages of a plan's document are kept on the phone with the key of what
     they were made from: the plan, the settings, the person and the build. Opened again with nothing changed, the
     document stands at once; Render again makes it new. The pages of the 40 plans opened last are kept (about 3 MB a
     plan); a plan deleted takes its pages with it (D.forget), Phone settings delete them all (D.forgetAll). A sample
     plan's are not kept. */
  const KEEP = 40;
  // (6.19.0: without the customer's mobile, which no page prints: a number entered to send it does not render it again)
  const docKey = (p) => RP.arka.keyOf(Object.assign({}, p, { site: Object.assign({}, p.site, { mobile: '' }) })) + '.' + RP.arka.hash([A.S, RP.arka.on() ? (RP.arka.me() || {}).name || '' : '', A.state.version || null, RP.linkui ? RP.linkui.docMark(p) : '']);
  const whenText = (t) => { const d = new Date(t), M = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'], hh = d.getHours(); return d.getDate() + ' ' + M[d.getMonth()] + ', ' + (hh % 12 || 12) + ':' + String(d.getMinutes()).padStart(2, '0') + (hh >= 12 ? ' pm' : ' am'); };
  async function dropKept(id) {
    const m = await RP.store.get('doc.' + id);
    if (!m) return;
    for (let i = 1; i <= (m.n || 0); i++) await RP.store.deleteBlob('doc.' + id + '.' + i);
    if (m.sheet) await RP.store.deleteBlob('doc.' + id + '.sheet');
    await RP.store.set('doc.' + id, null);
  }
  async function keepDoc(p, pages, sheet) {
    try {
      await dropKept(p.id);
      for (const q of pages) await RP.store.putBlob('doc.' + p.id + '.' + q.n, q.blob);
      if (sheet) await RP.store.putBlob('doc.' + p.id + '.sheet', sheet.blob);
      const meta = (q) => ({ n: q.n, N: q.N, title: q.title, marks: q.marks });
      await RP.store.set('doc.' + p.id, { key: docKey(p), at: Date.now(), n: pages.length, pages: pages.map(meta), sheet: sheet ? meta(sheet) : null });
      // the plans whose pages are kept, the newest first; past KEEP the oldest go
      const ix = ((await RP.store.get('doc.index')) || []).filter((x) => x !== p.id);
      ix.unshift(p.id);
      for (const old of ix.splice(KEEP)) await dropKept(old);
      await RP.store.set('doc.index', ix);
    } catch (e) { console.log('ROOFAPP error doc keep ' + (e && e.message)); }
  }
  async function keptDoc(p) {
    const made = [];
    try {
      const m = await RP.store.get('doc.' + p.id);
      if (!m || m.key !== docKey(p) || !m.n || !m.pages) return null;
      const load = async (q, key) => { const blob = await RP.store.getBlob(key); if (!blob) throw new Error('page'); const x = Object.assign({}, q, { blob, url: URL.createObjectURL(blob) }); made.push(x); return x; };
      const pages = [];
      for (const q of m.pages) pages.push(await load(q, 'doc.' + p.id + '.' + q.n));
      return { at: m.at, pages, sheet: m.sheet ? await load(m.sheet, 'doc.' + p.id + '.sheet') : null };
    } catch (e) {
      for (const x of made) URL.revokeObjectURL(x.url);
      return null;
    }
  }
  D.keptCount = async () => ((await RP.store.get('doc.index')) || []).length;
  D.forgetAll = async function () {
    for (const id of (await RP.store.get('doc.index')) || []) await dropKept(id);
    await RP.store.set('doc.index', []);
  };
  /* a plan deleted (build 161): its kept pages, the design PDF the app holds for sharing and its copy in the SuryaX
     folder; a file a plan that stays goes by too (two plans of one customer share a name) is left. mine: the plan's
     row in the list of plans, others: the rows of the plans that stay */
  D.forget = async function (id, mine, others) {
    await dropKept(id);
    await RP.store.set('doc.index', ((await RP.store.get('doc.index')) || []).filter((x) => x !== id));
    const rec = await RP.store.get('pdf.' + id), N = globalThis.RoofNative;
    await RP.store.set('pdf.' + id, null);
    const sharedOf = (r) => safeName({ site: { customer: r.customer } }, '-solar-design.pdf');
    const shared = (rec && rec.name) || (mine ? sharedOf(mine) : ''), kept = (rec && rec.kept) || (mine ? RP.backup.nameOf(mine, '.pdf') : '');
    if (shared && !(others || []).some((r) => sharedOf(r) === shared)) { try { if (N && N.sharedDelete) N.sharedDelete(shared); } catch (e) { /* it stays until the files are deleted in Phone settings */ } }
    if (kept && !(others || []).some((r) => RP.backup.nameOf(r, '.pdf') === kept)) RP.backup.remove('PDF', kept);
  };
  D.open = function (o) {
    o = o || {};
    D.close();
    const p = A.state.plan;
    if (!p) return;
    // 7.0.0: a design without panels is none
    if (!A.canSend()) return;
    const sep = approvalNow() === 'separate';
    const list = h('div', { class: 'docv-pages' }), note = h('span', { class: 'docv-note', text: 'Rendering' });
    const send = h('button', { class: 'bt f', disabled: true, onclick: () => D.share() }, ic('file', 18), RP.video.can() ? 'Share' : 'Share PDF');
    // build 161: the document as it was made last stands when nothing changed since; this makes it new
    const again = h('button', { class: 'docv-again', disabled: true, data: { act: 'docagain' }, text: 'Render again', onclick: () => D.open({ again: true }) });
    // while the pages are made: the loader, what is being made and the share done, on a card of the greeting's sky over
    // the pages; under it the pages to come, in their shape (6.19.1)
    const wk = RP.motion.work({ size: 96, stage: yearOn() && !A.yearNow() ? 'sun' : 'roof', text: yearOn() && !A.yearNow() ? 'Calculating annual shade' : 'Rendering the model' });
    const work = h('div', { class: 'docv-work gone', data: { work: 'doc' } }, h('div', { class: 'docv-sky' }, wk.el));
    const blank = [0, 1].map(() => h('div', { class: 'docv-blank sk', 'aria-hidden': 'true', html: '<i style="width:38%"></i><i style="width:62%"></i><i class="p"></i><i style="width:86%"></i><i style="width:74%"></i><i style="width:80%"></i>' }));
    list.append(work);
    const el = h('div', { class: 'docv' },
      h('div', { class: 'docv-bar' }, h('button', { class: 'ib', 'aria-label': 'Close', onclick: D.close }, ic('x', 22)), h('div', { class: 'docv-tt' }, h('b', { text: 'Design PDF' }), note), again),
      list,
      h('div', { class: 'docv-foot' }, h('button', { class: 'bt tn', onclick: () => D.details(() => D.open()) }, ic('pencil', 18), 'Project details'), send));
    document.body.appendChild(el);
    view = { el, pages: [], sheet: null, done: false, kept: 0 };
    const mine = view;
    const pageEl = (q, name) => h('div', { class: 'docv-page' }, h('img', { src: q.url, alt: q.title }), h('small', { text: name || q.n + '. ' + q.title }));
    const sheetEls = (q) => {
      mine.sheet = q;
      list.appendChild(h('div', { class: 'docv-sep' }, h('b', { text: 'Separate sheet' }), h('span', { text: 'Notes and approval, a PDF of its own for printing and signature.' })));
      list.appendChild(pageEl(q, 'Notes and approval'));
      list.appendChild(h('div', { class: 'docv-sheet' }, h('button', { class: 'bt tn bl', onclick: () => D.shareSheet() }, ic('file', 18), 'Share the approval sheet')));
    };
    const ready = (words) => { mine.done = true; send.disabled = false; again.disabled = false; note.textContent = words; };
    const count = () => mine.pages.length + ' pages' + (mine.sheet ? ' and the approval sheet' : '');
    (async () => {
      const k = o.again || A.state.temp ? null : await keptDoc(p);
      if (view !== mine) { if (k) for (const q of k.pages.concat(k.sheet ? [k.sheet] : [])) URL.revokeObjectURL(q.url); return; }
      if (k) {
        for (const q of k.pages) { mine.pages.push(q); list.appendChild(pageEl(q)); }
        if (k.sheet) sheetEls(k.sheet);
        mine.kept = k.at;
        el.dataset.kept = '1';
        ready(count() + ' · rendered ' + whenText(k.at));
        return;
      }
      work.classList.remove('gone');
      list.append(...blank);
      const t0 = performance.now();
      await D.build((q) => {
        if (view !== mine) { URL.revokeObjectURL(q.url); return; }
        mine.pages.push(q);
        const x = pageEl(q);
        list.insertBefore(x, blank[0].isConnected ? blank[0] : blank[1].isConnected ? blank[1] : null);
        RP.motion.enter(x, 18);
        if (q.n >= q.N - 1) blank[0].remove();
        if (q.n >= q.N) blank[1].remove();
        note.textContent = 'Page ' + q.n + ' of ' + q.N;
      }, { stage: (k2, words, share) => { if (view === mine) wk.set(k2, words, share); } });
      if (view !== mine) return;
      for (const x of blank) x.remove();
      // Company settings, Design PDF and video, Notes and approval page: Separate PDF. It comes after the pages, with its own button
      if (sep) {
        const [q] = await D.build(null, { sheet: true });
        if (view !== mine) { if (q) URL.revokeObjectURL(q.url); return; }
        sheetEls(q);
      }
      ready(count() + ' · ready');
      console.log('ROOFAPP document ready, ' + mine.pages.length + ' pages in ' + Math.round((performance.now() - t0) / 1000) + ' s');
      // done: a tick in the outline, then the line gives its place to the pages
      wk.set('page', null, 1).done('Design PDF ready');
      setTimeout(() => { if (work.isConnected) work.classList.add('gone'); }, 1300);
      if (!A.state.temp && mine.pages.length) keepDoc(p, mine.pages, mine.sheet);
    })().catch((e) => console.log('ROOFAPP error doc open ' + (e && e.stack)));
  };
  const safeName = (p, end) => ((p.site.customer || 'design').replace(/[^A-Za-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'design') + end;
  D.safeName = safeName;
  D.company = company;
  /* the pictures the pages carry (the company's logo, the app's icon), loaded: the video uses them too */
  D.art = async () => { await loadArt(); return art; };
  /* Share: the design PDF, or the PDF and the video together (6.2). The phone app asks which; where no
     video can be made (a browser) the PDF goes at once. */
  D.share = function () {
    if (!view || !view.done) return;
    RP.share.msg = true;
    if (!RP.video.can()) return sharePdf(false);
    // 6.18.2, build 159 (Bharat, 24 Dec, 03:28: "while sharing we have switch to send message. by default it's on"):
    // the sheet's first row is that switch; it is on each time the sheet opens
    sheet({ title: 'Share', content: (api) => {
      const row = (label, sub, ico, value) => h('button', { class: 'c', onclick: () => { api.close(); sharePdf(value === 'both'); } },
        h('span', { class: 'it soft', html: RP.ui.icon(ico, 18) }), h('div', { class: 'm' }, h('div', { class: 't', text: label }), sub ? h('div', { class: 's', text: sub }) : null));
      // 6.19.0: where it goes, over the switch
      return [h('div', { class: 'g ii' }, RP.share.toRow(() => api.refresh()), RP.share.msgRow()), h('div', { class: 'g ii', style: { marginTop: '10px' } },
        row('Design PDF', null, 'file', 'pdf'),
        row('Design PDF and video', 'Sent one after the other. The video is rendered first when the plan has changed.', 'video', 'both'))];
    } });
  };
  async function sharePdf(withVideo) {
    if (!view || !view.done) return;
    const p = A.state.plan, mine = view;
    let film = null;
    if (withVideo) {
      film = await RP.video.ensure();
      if (!film || view !== mine) return;   // stopped, or it could not be made: a line has said so
    }
    const bytes = await D.pdf(mine.pages, 'Solar design ' + (p.site.customer || ''));
    // build 161: the PDF and the message are shares of their own; 6.19.0: to the customer's chat (RP.share.design)
    const name = safeName(p, '-solar-design.pdf');
    RP.share.design({ name, data: base64(bytes) }, film);
    // 6.3.2: a worked example or the sample site is not saved anywhere
    if (A.state.temp) return;
    RP.share.sent(p);
    // 6.17.5: Home says Shared for a plan whose design PDF went out as the plan stands (of: the plan's own stamp then)
    p.shared = { at: new Date().toISOString(), of: p.updated };
    // a copy in the SuryaX folder of the phone, which stays when the app is removed
    // (build 161: the names both go by are kept, so that the plan takes them along when it is deleted)
    try { const kept = RP.backup.keepPdf(Object.assign({}, p, { summary: D.summary(p, A.state.res) }), bytes); RP.store.set('pdf.' + p.id, { name, kept: kept || '' }); } catch (e) { /* the share went */ }
    // 6.1: the shared PDF also goes to the plan's lead in Arka as a link (Google Drive, through Arka)
    A.save(true).then(() => RP.arka.pdfShared(p, bytes)).catch(() => {});
  }
  D.shareSheet = async function () {
    if (!view || !view.sheet) return;
    const p = A.state.plan;
    const bytes = await D.pdf([view.sheet], 'Notes and approval ' + (p.site.customer || ''));
    RP.share.file(safeName(p, '-approval-sheet.pdf'), 'application/pdf', 'data:application/pdf;base64,' + base64(bytes), 'Notes and approval sheet' + (p.site.customer ? ' for ' + p.site.customer : '') + ', for signature.');
  };

  /* ---------- the roof as it is sketched on paper at the site (the examples of the guide) ---------- */
  D.sketch = function (plan, w, hh) {
    const W = PL.world(plan, A.S), H = W.house, cv = document.createElement('canvas'), INK = '#1D3E8A', BG = '#FFFDF4';
    cv.width = w; cv.height = hh;
    const ctx = cv.getContext('2d');
    ctx.fillStyle = BG; ctx.fillRect(0, 0, w, hh);
    if (!H) return cv;
    // (7.0.0: a roof by what was measured of it: PL.measured)
    const out = W.list.filter((k) => !k.own && !k.parent), M = PL.measured(H), edge0 = M.part ? M.poly : H.poly;
    let bb = M.part ? G.bbox(M.poly) : H.bb.slice();
    if (out.length) { const lim = around(bb, 8000); bb = [Math.max(lim[0], W.bb[0]), Math.max(lim[1], W.bb[1]), Math.min(lim[2], W.bb[2]), Math.min(lim[3], W.bb[3])]; }
    const k = w / 520, T = fit2d(bb, { x: 0, y: 0, w, h: hh }, (out.length ? 46 : 80) * k);
    const note = (s, q, o) => { o = Object.assign({ px: 16, w: 600, c: INK, al: 'center', bl: 'middle' }, o || {}); o.px = Math.round(o.px * k); ctx.font = font(o.w, o.px); const tw = ctx.measureText(s).width; const x = Math.max(tw / 2 + 6, Math.min(w - tw / 2 - 6, q[0])), y = Math.max(14, Math.min(hh - 14, q[1])); ctx.fillStyle = BG; ctx.globalAlpha = 0.85; ctx.fillRect(x - tw / 2 - 4, y - o.px * 0.7, tw + 8, o.px * 1.4); ctx.globalAlpha = 1; text(ctx, s, x, y + 1, o); };
    for (const k of out) {
      shape(ctx, k.poly.map(T.P), { fill: 'rgba(29,62,138,0.07)', stroke: INK, lw: 1.5, dash: [7, 5] });
      note(k.label + (k.b.floors ? ', G+' + (k.b.floors - 1) : ', ' + mm(k.h) + ' high'), T.P(k.c), { px: 15, w: 500 });
    }
    shape(ctx, edge0.map(T.P), { fill: '#FFFFFF', stroke: INK, lw: 3.5 });
    if (H.par && !M.part) shape(ctx, H.inner.map(T.P), { stroke: INK, lw: 1 });
    // 6.17.3: a rectangle is written by its front wall and one side wall, as on paper: each length once
    const walls = PL.isRect(H.b.pts) ? 2 : H.poly.length;
    for (let i = 0; i < walls; i++) { const e = G.edge(edge0, i), d = M.sides[i].e; dim(ctx, T.P(d.a), T.P(d.b), T.N(e.n), (out.length ? -24 : 30) * k + (H.ins && !out.length && H.par.edges[i].h > 0 ? H.par.edges[i].t * T.s : 0), mm(d.len), { px: Math.round(17 * k), c: INK, tc: INK }); }
    const items = W.list.filter((k) => k.own && k.id !== H.id);
    for (const k of items) shape(ctx, k.poly.map(T.P), { fill: 'rgba(29,62,138,0.10)', stroke: INK, lw: 2, dash: k.shape === 'hole' || k.shape === 'zone' ? [6, 4] : [] });
    // (6.18.2: a small object by its kind's short name, a preset by its own)
    for (const k of items) { if (k.parent !== H.id && k.area < 4e6) continue; const big = k.area > 2.5e6 && Math.min(k.bb[2] - k.bb[0], k.bb[3] - k.bb[1]) * T.s > 100 * (w / 520); note(big ? k.label : k.b.name || k.k.short || k.label.split(' ')[0], T.P(k.c), { px: 15 }); if (big) note(sizeText(k), [T.P(k.c)[0], T.P(k.c)[1] + 20 * (w / 520)], { px: 13, w: 500 }); }
    const e0 = G.edge(edge0, 0), f = T.P([(e0.a[0] + e0.b[0]) / 2, (e0.a[1] + e0.b[1]) / 2]), n0 = T.N(e0.n);
    note('FRONT', [f[0] + n0[0] * (out.length ? 16 : 58) * k, f[1] + n0[1] * (out.length ? 16 : 58) * k], { px: 14, w: 700 });
    if (H.par) note('Parapet ' + (H.par.same ? mm(H.par.h) : 'per wall'), [T.P(G.centroid(edge0))[0], T.P([0, G.bbox(edge0)[1]])[1] - (out.length ? 50 : 22) * k], { px: 14, w: 500 });
    northArrow(ctx, W, w - 56, 70);
    return cv;
  };

  /* ---------- project details: what the first pages say and the app cannot work out ---------- */
  /* 6.3.2: how many of page 2's details nobody has typed yet (7.0.0: they are not printed) */
  D.detailsLeft = (p) => { const f = docOf(p); return ['inverter', 'payment', 'excess', 'offering'].concat(p.lead && p.lead.code ? [] : ['id']).filter((k) => !String(f[k] || '').trim()).length; };
  D.estimate = (S, long) => estimate(S, long);
  D.details = function (after) {
    const p = A.state.plan, f = docOf(p);
    sheet({ title: 'Project details', sub: 'Page 2 of the design PDF', tall: true, content: (api) => {
      const inp = (key, label, o) => {
        o = o || {};
        const input = h(o.area ? 'textarea' : 'input', { class: 'inp' + (o.area ? ' area' : ''), type: o.num ? 'number' : 'text', inputmode: o.num ? 'decimal' : null, placeholder: o.ph || '', value: f[key] || (o.num ? '' : ''), oninput: (e) => { f[key] = o.num ? +e.target.value || 0 : e.target.value; } });
        if (o.area) input.value = f[key] || '';
        return h('div', { class: 'field' }, h('label', { text: label }), input,
          o.chips ? h('div', { class: 'chips', style: { marginTop: '6px' } }, o.chips.map((c) => h('button', { class: 'chip', text: c, onclick: () => { f[key] = c; input.value = c; } }))) : null);
      };
      const two = (a, b) => h('div', { class: 'two' }, a, b);
      return [
        // a plan on a lead in Arka (6.0) carries the lead's code; it is not typed
        p.lead && p.lead.code ? h('div', { class: 'field' }, h('label', { text: 'ST Green ID' }), h('div', { class: 'inp lg-ro', text: p.lead.code }), h('p', { class: 'hint', style: { padding: '5px 4px 0' }, text: 'Lead code from Arka.' }))
          : inp('id', 'ST Green ID', { ph: 'Lead code, such as AG1042' }),
        inp('inverter', 'Inverter location', { chips: ['Ground floor', 'First floor', 'Roof'] }),
        inp('payment', 'Payment type', { chips: ['Cash', 'Bank transfer', 'EMI', 'Loan'] }),
        inp('excess', 'Excess cable consumption', { chips: ['No', 'Yes'] }),
        inp('offering', 'Offering type'),
        h('div', { class: 'lbl', text: 'Additional charges (₹)' }),
        two(inp('chCable', 'Extra cable cost', { num: true }), inp('chInverter', 'Inverter location charge', { num: true })),
        inp('chFee', 'Convenience fees', { num: true }),
        h('div', { class: 'lbl', text: 'Cable and conduit lengths (m)' }),
        // 6.8: the Electrical layout gives them when it is in the PDF; a length typed here comes first
        elecIn(A.state.res) ? h('p', { class: 'hint', data: { elecfill: 1 }, text: 'Empty: the values of the Electrical layout are printed. ' + [['DC', 'dc'], ['AC', 'ac'], ['LA', 'la'], ['Earthing', 'earth'], ['Conduit', 'conduit']].map(([t, k]) => t + ' ' + (A.state.res.elec.totals[k].order ? A.state.res.elec.totals[k].order + ' m' : 'not laid')).join(', ') + '. The inverter location too.' }) : null,
        two(inp('dc', 'DC', { num: true }), inp('ac', 'AC', { num: true })),
        two(inp('la', 'LA', { num: true }), inp('earth', 'Earthing', { num: true })),
        inp('conduit', 'Conduit', { num: true }),
        inp('notes', 'Notes for this project', { area: true }),
        inp('must', 'Before installation, the customer will arrange', { area: true, ph: 'One point per line' }),
        h('div', { class: 'acts pad' }, h('button', { class: 'bt f bl', text: 'Save', onclick: () => {
          api.close();
          A.change((pp) => { pp.doc = {}; for (const k of Object.keys(FIELDS)) { const v = typeof FIELDS[k] === 'number' ? +f[k] || 0 : String(f[k] || '').trim(); if (v) pp.doc[k] = v; } }, { keepPanels: true });
          if (after) after();
        } })),
      ];
    } });
  };
  /* Company settings, Company: the logo at the head of every page, the name, and the phone numbers and the
     website at the foot of page 1. The logo is a picture from the phone, kept as a PNG no bigger than
     900 x 360 so it stays small; Use the ST Green logo goes back to the one in the app. */
  function pickLogo(done) {
    const inp = h('input', { type: 'file', accept: 'image/*' });
    inp.onchange = () => {
      const file = inp.files && inp.files[0];
      if (!file) return;
      const url = URL.createObjectURL(file), im = new Image();
      im.onload = () => {
        URL.revokeObjectURL(url);
        if (!im.width || !im.height) { toast('Use a PNG or JPG image of the logo'); return; }
        const k = Math.min(1, 900 / im.width, 360 / im.height), c = document.createElement('canvas');
        c.width = Math.max(1, Math.round(im.width * k)); c.height = Math.max(1, Math.round(im.height * k));
        c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
        done(c.toDataURL('image/png'));
      };
      im.onerror = () => { URL.revokeObjectURL(url); toast('The image could not be read'); };
      im.src = url;
    };
    inp.click();
  }
  D.pickLogo = pickLogo;
  D.logoSrc = logoSrc;
  /* The plan in a few words, kept with each saved copy: for the list of plans on Home and for Arka
     (roof_plans.summary, the keys as in Arka's SCHEMA.md). The same numbers as page 1. */
  D.summary = function (p, res) {
    const g0 = res.ours[0], sh = res.shade, kit = p.solar.kit || K.KIT;
    const over = res.ours.some((g) => g.fit && g.fit.out && g.fit.out.length);
    // 7.0.0 (the second improvement round: "Ready" became "Draft, 1 required" when a plan was opened and left untouched): while the year and the split of what is required are not worked out, the word of the
    // last save stands where the design is the same; of a changed one nothing is said that is not known
    const mark = RP.link ? RP.link.mark(p, A.S) : null, was = p.summary && mark && p.summary.mark === mark ? p.summary : null;
    return {
      kwp: Math.round(res.kwp * 100) / 100, panels: res.count, panel: panelText(p), structure: structureText(p, res, true),
      sets: res.ours.filter((g) => g.size).map((g) => setLabel(kit, g.size)).join(', ') || null,
      tilt: g0 ? Math.round(g0.tiltDeg * 10) / 10 : null, faces: g0 ? Math.round(g0.facing) : null,
      low_mm: g0 && g0.front != null ? Math.round(g0.front) : null, high_mm: g0 && g0.back != null ? Math.round(g0.back) : null,
      fits: res.ours.every((g) => !!(g.fit && g.fit.ok)), overhang: over ? overhangText(res) : null,
      units: res.units != null ? Math.round(res.units / 10) * 10 : null, score: sh ? Math.round(sh.score * 100) : null,
      // 7.0.0: the main line as the document and the message say it, and the most panels in shade on one day; not there until the year is worked out
      ...(() => { const L = R.mainLine(p, A.S, res); return L && L.state !== 'wait' ? { shade: L.client, shaded: L.n } : was && was.shade ? { shade: was.shade, shaded: was.shaded } : {}; })(),
      customer: p.site.customer || '', executive: p.site.executive || '',
      // 6.15.1 (G8): the plan's state for Home and for Arka: draft, measured (approved and changed after approval later)
      // 7.0.0: only what is required counts (when the split is worked out already; the plan is saved again with it otherwise by its next change)
      ...(() => { try { const P = res.pending; if (!P && was && was.state) return { state: was.state, to_measure: was.to_measure }; const t = P ? P.required : R.toMeasure(p, A.S, res).filter((x) => /^(facing|walls|bare|open)$/.test(x.what)), st = R.stateOf(p, A.S, res, t); if (!P && st.key === 'measured') return {}; return { state: st.key, to_measure: P ? P.n : t.reduce((a, x) => a + (x.n || 0), 0) }; } catch (e) { return {}; } })(),
      // 6.20.0: the design as its link shows it: Home compares it with the design the customer has
      ...(mark ? { mark } : {}),
      // 6.11: the plan's own name, when a lead has several plans
      ...(p.site.title ? { title: p.site.title } : {}),
      // 6.8: from the Electrical layout, when it is on
      ...(res.elec ? { inverter_location: D.inverterAt(res) || null, dc_m: res.elec.totals.dc.order || null, ac_m: res.elec.totals.ac.order || null, earth_m: res.elec.totals.earth.order || null, la_m: res.elec.totals.la.order || null, conduit_m: res.elec.totals.conduit.order || null } : {}),
    };
  };
  /* Company settings, Company. 7.0.0: kept as it is closed, as every other setting is kept with its tap (to 6.21.0 what was entered was lost without Save) */
  D.companySheet = function (after) {
    const was = company(), f = Object.assign({}, was), KEYS = ['name', 'phone', 'web', 'askName', 'askRole', 'askPhone', 'logo'];
    const keep = () => {
      const mine = KEYS.filter((k) => (f[k] || '') !== (was[k] || ''));     // only what was changed here: another phone's version may have come meanwhile
      if (!mine.length || !RP.company.may()) return;
      A.S.company = Object.assign({}, A.S.company || {});
      for (const k of mine) A.S.company[k] = String(f[k] || '').trim();
      A.saveSettings();
    };
    return sheet({ title: 'Company', tall: true, company: true, cls: 'set', onClose: () => { keep(); if (after) after(); }, content: () => {
      const img = h('img', { class: 'logo-pv', src: f.logo || ART.logo, alt: 'Logo' });
      const inp = (key, label, type) => h('div', { class: 'field' }, h('label', { text: label }), h('input', { class: 'inp', type: type || 'text', value: f[key] || '', data: { f: key }, oninput: (e) => { f[key] = e.target.value; } }));
      return [
        h('div', { class: 'g' }, h('div', { class: 'field' }, h('label', { text: 'Logo' }), h('div', { class: 'logo-box' }, img),
          h('div', { class: 'logo-two' },
            h('button', { class: 'bt tn', data: { act: 'logo' }, text: 'Change', onclick: () => pickLogo((url) => { f.logo = url; img.src = url; }) }),
            h('button', { class: 'bt gy', data: { act: 'stlogo' }, text: 'ST Green logo', onclick: () => { f.logo = ''; img.src = ART.logo; } })),
          h('p', { class: 'hint', text: 'PNG or JPG, landscape, white background' }))),
        h('div', { class: 'g' }, inp('name', 'Company name'), inp('phone', 'Phone numbers', 'text'), inp('web', 'Website')),
        // 6.18.2, build 159 (Bharat, 24 Dec: "any queries regarding design call this (role) raj: phone number or
        // office number"; 03:28: "don't let the employee set company settings"): a setting of the company
        h('div', { class: 'lbl', text: 'Design queries' }),
        h('div', { class: 'g' }, inp('askName', 'Contact name'), inp('askRole', 'Role'), inp('askPhone', 'Contact phone', 'tel')),
        h('p', { class: 'cap', text: 'In the message to the customer. Without a contact phone: the first company number.' }),
      ];
    } });
  };
  /* Company settings, Design PDF and video: the company's standing points, numbered under Additional Note on page 2.
     One box a point, in the order they are printed. 7.0.0: kept as it is closed */
  D.pointsSheet = function (after) {
    const list = pointsOf(company()), text = () => list.map((t) => String(t || '').replace(/\s+/g, ' ').trim()).filter(Boolean).join('\n'), was = text();
    if (!list.length) list.push('');
    const keep = () => { if (text() === was || !RP.company.may()) return; A.S.company = Object.assign({}, A.S.company || {}, { points: text() }); A.saveSettings(); };
    return sheet({ title: 'Additional notes', sub: 'Page 2 of the design PDF, numbered in this order', tall: true, company: true, cls: 'set', onClose: () => { keep(); if (after) after(); }, content: () => {
      const box = h('div', { class: 'pts' });
      const draw = () => {
        box.innerHTML = '';
        list.forEach((t, i) => {
          const ta = h('textarea', { class: 'inp area pt', placeholder: 'Point ' + (i + 1), oninput: (e) => { list[i] = e.target.value; fitBox(e.target); } });
          ta.value = t;
          box.appendChild(h('div', { class: 'pt-row' }, h('span', { class: 'pt-n', text: i + 1 + '.' }), ta,
            h('button', { class: 'ib', 'aria-label': 'Remove point ' + (i + 1), onclick: () => { list.splice(i, 1); draw(); } }, ic('x', 18))));
        });
        requestAnimationFrame(() => box.querySelectorAll('textarea').forEach(fitBox));
      };
      // each box as tall as its point
      const fitBox = (ta) => { ta.style.height = 'auto'; ta.style.height = Math.max(72, ta.scrollHeight + 2) + 'px'; };
      draw();
      return [box,
        h('div', { class: 'acts pad' },
          h('button', { class: 'bt tn bl', data: { act: 'addpoint' }, onclick: () => { list.push(''); draw(); const all = box.querySelectorAll('textarea'); if (all.length) all[all.length - 1].focus(); } }, ic('plus', 18), 'Add a point')),
      ];
    } });
  };
  D.pointsOf = (S) => pointsOf(S ? company(S) : company());
  D.APPROVAL = APPROVAL;
  D.approval = approval;

  D.company = company;
  D.docOf = docOf;
})(typeof globalThis !== 'undefined' ? globalThis : this);

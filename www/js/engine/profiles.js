/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved.
   Developed by Shravan Chaudhary for ST Green Energy, Agra. Proprietary software:
   not for copying or redistribution without his written permission. */
/* 6.13.0: the profiles a structure is made of (Bharat, 10 Dec 2026: "for hat purlin or strut purlin or rafter
   and everything ... easy form to fill nested and proper form for each part and it's dimensions needed for
   it"; 21:36, with a photo of a hat purlin: "have you asked for all the dimensions ?? and why is your hat purlin
   looks bit different from the photo one").
   Every size is an outside size, as a tape measures it, in mm, by the letter the supplier's sheet uses. The
   bends are round (the inside bend radius r, 1.5 times the thickness unless typed), the sides of a hat lean
   out from its top to its foot, its lips turn up or down. From the sizes: the section as a polygon (drawn to
   scale on the forms, extruded in the 3D), the code as an invoice writes it, read back from a code typed, and
   the weight a metre (the centre line times the thickness, steel 7,850 kg a cubic metre). */
(function (root) {
  const RP = root.RP || (root.RP = {});
  const STEEL = 7850;

  /* the kinds; dims: the letters asked, in the order of the form; code: as the supplier writes it */
  const KINDS = {
    lipc: { label: 'Lipped C channel', short: 'Lipped C', dims: ['D', 'B', 'C', 't'] },
    c: { label: 'Plain C channel', short: 'Plain C', dims: ['D', 'B', 't'] },
    hat: { label: 'Hat section (omega)', short: 'Hat', dims: ['H', 'A', 'B', 'F', 'L', 't'] },
    angle: { label: 'Angle', short: 'Angle', dims: ['A', 'B', 't'] },
    shs: { label: 'Square tube', short: 'Square tube', dims: ['A', 't'] },
    rhs: { label: 'Rectangular tube', short: 'Rect. tube', dims: ['H', 'W', 't'] },
    strut: { label: 'Strut channel', short: 'Strut', dims: ['W', 'H', 'C', 't'] },
    z: { label: 'Z section', short: 'Z', dims: ['D', 'B', 'C', 't'] },
  };
  /* what each letter is, and a line on where it is measured */
  const NAMES = {
    lipc: { D: ['Depth', 'The web, outside to outside'], B: ['Flange width', 'From the back of the web'], C: ['Lip', 'Turned in at the end of each flange'], t: ['Thickness', 'Of the sheet'] },
    c: { D: ['Depth', 'The web, outside to outside'], B: ['Flange width', 'From the back of the web'], t: ['Thickness', 'Of the sheet'] },
    hat: { H: ['Height', 'Bottom of the flanges to the top'], A: ['Top width', 'Outside. The panels rest on it'], B: ['Width at the foot of the sides', 'Outside, where the sides meet the flanges'], F: ['Bottom flange, each side', 'Bolted to the rafter'], L: ['Lip', 'At the end of each flange'], t: ['Thickness', 'Of the sheet'] },
    angle: { A: ['Leg, upright', null], B: ['Leg, across', null], t: ['Thickness', null] },
    shs: { A: ['Side', 'Outside'], t: ['Thickness', 'Of the wall'] },
    rhs: { H: ['Height', 'Outside'], W: ['Width', 'Outside'], t: ['Thickness', 'Of the wall'] },
    strut: { W: ['Width', 'Outside'], H: ['Height', 'Outside'], C: ['Lip', 'Turned in at the slot'], t: ['Thickness', null] },
    z: { D: ['Depth', 'The web, outside to outside'], B: ['Flange width', 'Each flange'], C: ['Lip', 'At the end of each flange'], t: ['Thickness', null] },
  };
  /* a usual size of each kind, to start a part from */
  const SAMPLE = {
    lipc: { D: 75, B: 40, C: 15, t: 2 }, c: { D: 100, B: 50, t: 2 }, hat: { H: 70, A: 40, B: 56, F: 20, L: 6, lip: 'up', t: 0.9 },
    angle: { A: 40, B: 40, t: 3 }, shs: { A: 72, t: 2.6 }, rhs: { H: 60, W: 40, t: 2.6 }, strut: { W: 41, H: 41, C: 9, t: 2 }, z: { D: 120, B: 50, C: 15, t: 2 },
  };
  const f1 = (v) => (v == null || !isFinite(v) ? '?' : String(Math.round(v * 10) / 10));
  const rIn = (d) => (d.r != null && d.r >= 0 ? d.r : Math.max(1, Math.round(d.t * 1.5 * 2) / 2));

  /* the centre line of an open profile (x across, y up), corners square */
  function line(kind, d) {
    const t = d.t || 2, h = t / 2;
    switch (kind) {
      case 'lipc': return [[d.B - h, d.D / 2 - d.C], [d.B - h, d.D / 2 - h], [h, d.D / 2 - h], [h, -d.D / 2 + h], [d.B - h, -d.D / 2 + h], [d.B - h, -d.D / 2 + d.C]];
      case 'c': return [[d.B, d.D / 2 - h], [h, d.D / 2 - h], [h, -d.D / 2 + h], [d.B, -d.D / 2 + h]];
      case 'hat': {
        const top = d.A / 2 - h, foot = (d.B || d.A) / 2 - h, end = (d.B || d.A) / 2 + d.F - h, L = d.L || 0;
        const lipY = d.lip === 'down' ? t - L : L, out = [];
        if (L > h) out.push([-end, lipY]);
        out.push([-end, h], [-foot, h], [-top, d.H - h], [top, d.H - h], [foot, h], [end, h]);
        if (L > h) out.push([end, lipY]);
        return out;
      }
      case 'angle': return [[h, d.A], [h, h], [d.B, h]];
      case 'strut': {
        const x = d.W / 2 - h, y = d.H - h, li = d.C != null ? d.C : d.W * 0.22, ld = d.H * 0.17;
        return [[-x + li, y - ld], [-x + li, y], [-x, y], [-x, h], [x, h], [x, y], [x - li, y], [x - li, y - ld]];
      }
      case 'z': return [[-d.B + h, -d.D / 2 + d.C], [-d.B + h, -d.D / 2 + h], [0, -d.D / 2 + h], [0, d.D / 2 - h], [d.B - h, d.D / 2 - h], [d.B - h, d.D / 2 - d.C]];
      default: return null;
    }
  }
  /* the corners of a centre line rounded: an arc of radius R (the inside radius and half the sheet) */
  function round(pts, R) {
    if (!pts || pts.length < 3 || !(R > 0)) return pts;
    const out = [pts[0]];
    for (let i = 1; i < pts.length - 1; i++) {
      const p = pts[i], a = pts[i - 1], b = pts[i + 1];
      const la = Math.hypot(a[0] - p[0], a[1] - p[1]), lb = Math.hypot(b[0] - p[0], b[1] - p[1]);
      if (la < 1e-6 || lb < 1e-6) { out.push(p); continue; }
      const u = [(a[0] - p[0]) / la, (a[1] - p[1]) / la], v = [(b[0] - p[0]) / lb, (b[1] - p[1]) / lb];
      const ang = Math.acos(Math.max(-1, Math.min(1, u[0] * v[0] + u[1] * v[1])));
      if (ang > Math.PI - 1e-3 || ang < 1e-3) { out.push(p); continue; }
      // the arc may take at most a little under half of each side
      let dd = R / Math.tan(ang / 2), rr = R;
      const lim = Math.min(i === 1 ? la : la / 2, i === pts.length - 2 ? lb : lb / 2) * 0.96;
      if (dd > lim) { dd = lim; rr = dd * Math.tan(ang / 2); }
      const bx = u[0] + v[0], by = u[1] + v[1], bl = Math.hypot(bx, by) || 1, hh = rr / Math.sin(ang / 2);
      const c = [p[0] + (bx / bl) * hh, p[1] + (by / bl) * hh];
      const t1 = [p[0] + u[0] * dd, p[1] + u[1] * dd], t2 = [p[0] + v[0] * dd, p[1] + v[1] * dd];
      const a1 = Math.atan2(t1[1] - c[1], t1[0] - c[0]);
      let da = Math.atan2(t2[1] - c[1], t2[0] - c[0]) - a1;
      while (da > Math.PI) da -= 2 * Math.PI;
      while (da < -Math.PI) da += 2 * Math.PI;
      const n = Math.max(2, Math.ceil(Math.abs(da) / (Math.PI / 10)));
      for (let k = 0; k <= n; k++) { const q = a1 + (da * k) / n; out.push([c[0] + Math.cos(q) * rr, c[1] + Math.sin(q) * rr]); }
    }
    out.push(pts[pts.length - 1]);
    return out;
  }
  /* a polygon round a centre line, t thick */
  function thick(pts, t) {
    const n = pts.length, L = [], R = [];
    const nrm = (a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; return [-dy / l, dx / l]; };
    for (let i = 0; i < n; i++) {
      let v;
      if (i === 0) v = nrm(pts[0], pts[1]);
      else if (i === n - 1) v = nrm(pts[n - 2], pts[n - 1]);
      else {
        const a = nrm(pts[i - 1], pts[i]), b = nrm(pts[i], pts[i + 1]);
        let mx = a[0] + b[0], my = a[1] + b[1];
        const ml = Math.hypot(mx, my) || 1; mx /= ml; my /= ml;
        const k = 1 / Math.max(0.2, mx * a[0] + my * a[1]);
        v = [mx * k, my * k];
      }
      L.push([pts[i][0] + (v[0] * t) / 2, pts[i][1] + (v[1] * t) / 2]);
      R.push([pts[i][0] - (v[0] * t) / 2, pts[i][1] - (v[1] * t) / 2]);
    }
    return L.concat(R.reverse());
  }
  /* a rectangle with round corners (a tube), counter clockwise from its foot */
  function rrect(x0, y0, x1, y1, r) {
    const out = [], n = 4;
    r = Math.max(0, Math.min(r, (x1 - x0) / 2 - 0.01, (y1 - y0) / 2 - 0.01));
    const cs = [[x1 - r, y0 + r, -Math.PI / 2], [x1 - r, y1 - r, 0], [x0 + r, y1 - r, Math.PI / 2], [x0 + r, y0 + r, Math.PI]];
    for (const [cx, cy, a0] of cs) for (let k = 0; k <= n; k++) { const a = a0 + ((Math.PI / 2) * k) / n; out.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); }
    return out;
  }
  /* the centre line with its bends round */
  function centre(kind, d) { const t = d.t || 2; return round(line(kind, d), rIn(d) + t / 2); }
  /* the section as rings: [outer] or, for a tube, [outer, hole] */
  function rings(kind, d) {
    const t = d.t || 2;
    if (kind === 'shs' || kind === 'rhs') {
      const W = kind === 'shs' ? d.A : d.W, H = kind === 'shs' ? d.A : d.H, ro = 2 * t;
      return [rrect(-W / 2, 0, W / 2, H, ro), rrect(-W / 2 + t, t, W / 2 - t, H - t, ro - t).reverse()];
    }
    const c = centre(kind, d);
    return c ? [thick(c, t)] : [];
  }
  const pathLen = (pts) => pts.slice(1).reduce((s, q, i) => s + Math.hypot(q[0] - pts[i][0], q[1] - pts[i][1]), 0);
  /* kg a metre */
  function kgm(kind, d) {
    if (!d || !(d.t > 0)) return 0;
    const t = d.t;
    let area;
    if (kind === 'shs') area = 4 * (d.A - t) * t - (4 - Math.PI) * t * t;
    else if (kind === 'rhs') area = 2 * (d.W + d.H - 2 * t) * t - (4 - Math.PI) * t * t;
    else { const c = centre(kind, d); if (!c) return 0; area = pathLen(c) * t; }
    return (area * STEEL) / 1e6;
  }
  /* the size across (w, along the length's level side) and up (h) of the section, and its box */
  function box(kind, d) {
    const r = rings(kind, d)[0] || [[0, 0]], xs = r.map((q) => q[0]), ys = r.map((q) => q[1]);
    return { x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys) };
  }

  /* the code, as an invoice writes it */
  function code(kind, d) {
    if (!d) return '';
    const j = (list) => list.map(f1).join('×');
    switch (kind) {
      case 'lipc': return 'C ' + j([d.D, d.B, d.C, d.t]);
      case 'c': return 'C ' + j([d.D, d.B, d.t]);
      case 'hat': return 'Hat ' + j(d.L ? [d.H, d.A, d.F, d.L, d.t] : [d.H, d.A, d.F, d.t]);
      case 'angle': return 'L ' + j([d.A, d.B, d.t]);
      case 'shs': return 'SHS ' + j([d.A, d.A, d.t]);
      case 'rhs': return 'RHS ' + j([d.H, d.W, d.t]);
      case 'strut': return 'Strut ' + j([d.W, d.H, d.t]);
      case 'z': return 'Z ' + j([d.D, d.B, d.C, d.t]);
      default: return '';
    }
  }
  /* a code read back: "C 150×60×15×2", "C-75x40x15x2mm", "C 160x60x2", "70HAT-40x20x06", "70HAT-40x20x06x0.6mm",
     "Hat 70×40×20×6×0.9", "A-32x32x3mm", "L 32×32×3", "SHS 72×72×2.6", "RHS 60×40×2.9", "Strut 41×41×2",
     "Z 120×50×15×2"; without a word, by the kind of the part (hint). Returns { kind, d } or null: a code that
     does not read is said so, nothing is guessed. The hat's foot width is not in a code: it stays as it was. */
  function parse(text, hint) {
    const s = String(text || '').toUpperCase().replace(/MM/g, ' ').replace(/[×*]/g, 'X').replace(/(\d),(\d)/g, '$1.$2').trim();
    if (!s) return null;
    const nums = (str) => (str.match(/\d+(?:\.\d+)?/g) || []).map(Number);
    let kind = null, n = null, m;
    if ((m = s.match(/^(\d+(?:\.\d+)?)\s*(HAT|OMEGA)(.*)$/))) { kind = 'hat'; n = [Number(m[1])].concat(nums(m[3])); }
    else if (/^(HAT|OMEGA|TOP HAT)/.test(s)) { kind = 'hat'; n = nums(s); }
    else if (/^SHS/.test(s)) { kind = 'shs'; n = nums(s); }
    else if (/^RHS/.test(s)) { kind = 'rhs'; n = nums(s); }
    else if (/^(STRUT|UNISTRUT|SLOTTED)/.test(s)) { kind = 'strut'; n = nums(s); }
    else if (/^Z(\b|[- ]*\d)/.test(s)) { kind = 'z'; n = nums(s); }
    else if (/^(ANGLE|L|A)(\b|[- ]*\d)/.test(s)) { kind = 'angle'; n = nums(s); }
    else if (/^(LIPPED|LC|CHANNEL|C)(\b|[- ]*\d)/.test(s)) { n = nums(s); kind = n.length >= 4 ? 'lipc' : 'c'; }
    else {
      n = nums(s);
      if (!/^[\d.\sX-]+$/.test(s)) return null;
      kind = hint === 'lipc' || hint === 'c' ? (n.length >= 4 ? 'lipc' : 'c') : hint || null;
    }
    if (!kind || !n || !n.length) return null;
    let d = null;
    const need = (k) => n.length >= k;
    switch (kind) {
      case 'lipc': if (need(4)) d = { D: n[0], B: n[1], C: n[2], t: n[3] }; break;
      case 'c': if (need(3)) d = { D: n[0], B: n[1], t: n[2] }; break;
      case 'hat':
        if (n.length >= 5) d = { H: n[0], A: n[1], F: n[2], L: n[3], t: n[4] };
        else if (n.length === 4) d = n[3] < 2 ? { H: n[0], A: n[1], F: n[2], L: 0, t: n[3] } : { H: n[0], A: n[1], F: n[2], L: n[3] };
        else if (n.length === 3) d = { H: n[0], A: n[1], F: n[2] };
        break;
      case 'angle': if (n.length >= 3) d = { A: n[0], B: n[1], t: n[2] }; else if (n.length === 2) d = { A: n[0], B: n[0], t: n[1] }; break;
      case 'shs': if (n.length >= 3) d = { A: n[0], t: n[2] }; else if (n.length === 2) d = { A: n[0], t: n[1] }; break;
      case 'rhs': if (need(3)) d = { H: n[0], W: n[1], t: n[2] }; break;
      case 'strut': if (need(3)) d = { W: n[0], H: n[1], t: n[2] }; break;
      case 'z': if (need(4)) d = { D: n[0], B: n[1], C: n[2], t: n[3] }; break;
    }
    if (!d || Object.values(d).some((v) => !(v >= 0) || v > 2000)) return null;
    return { kind, d };
  }
  /* a flat plate as a supplier writes it: "Flat-200x200x5mm" */
  function parseFlat(text) {
    const n = (String(text || '').replace(/[×*]/g, 'x').match(/\d+(?:\.\d+)?/g) || []).map(Number);
    return n.length >= 3 && n.every((v) => v > 0 && v < 5000) ? { l: n[0], w: n[1], t: n[2] } : null;
  }

  /* what is wrong with the sizes of a part: [{ L (letter or ''), text }], empty when right */
  function problems(kind, d) {
    const out = [], K = KINDS[kind];
    if (!K) return [{ L: '', text: 'Choose the profile' }];
    for (const L of K.dims) {
      if (kind === 'hat' && L === 'L') continue;
      if (!(d && d[L] > 0)) out.push({ L, text: NAMES[kind][L][0] + ' is not filled' });
    }
    if (out.length) return out;
    const t = d.t;
    if (t < 0.5 || t > 6) out.push({ L: 't', text: 'Thickness 0.5 to 6 mm' });
    const flat = (L, min) => { if (d[L] < min) out.push({ L, text: NAMES[kind][L][0] + ' too small for a ' + f1(t) + ' mm sheet' }); };
    switch (kind) {
      case 'lipc':
        flat('D', 4 * t + 10); flat('B', 3 * t + 5); flat('C', 2 * t);
        if (d.C >= d.B) out.push({ L: 'C', text: 'A lip shorter than its flange' });
        if (d.C >= d.D / 2) out.push({ L: 'C', text: 'The two lips would meet' });
        break;
      case 'c': flat('D', 4 * t + 10); flat('B', 3 * t + 5); break;
      case 'hat':
        flat('H', 4 * t + 10); flat('A', 3 * t + 5); flat('F', 3 * t + 3);
        if ((d.B || d.A) < d.A) out.push({ L: 'B', text: 'The foot of the sides is narrower than the top: a hat widens to its foot' });
        if ((d.B || d.A) - d.A > 2 * d.H) out.push({ L: 'B', text: 'The sides lean more than 45°' });
        if (d.L && d.L >= d.F) out.push({ L: 'L', text: 'A lip shorter than its flange' });
        if (d.L && d.L >= d.H / 2) out.push({ L: 'L', text: 'A lip less than half the height' });
        break;
      case 'angle': flat('A', 4 * t); flat('B', 4 * t); break;
      case 'shs': flat('A', 5 * t); break;
      case 'rhs': flat('H', 5 * t); flat('W', 5 * t); break;
      case 'strut': flat('W', 5 * t); flat('H', 5 * t); if (d.C != null && d.C >= d.W / 2 - t) out.push({ L: 'C', text: 'The lips would close the slot' }); break;
      case 'z': flat('D', 4 * t + 10); flat('B', 3 * t + 5); flat('C', 2 * t); if (d.C >= d.B) out.push({ L: 'C', text: 'A lip shorter than its flange' }); break;
    }
    return out;
  }

  /* the height a purlin of this kind lifts the panels by, and the width it offers them */
  const height = (kind, d) => (kind === 'hat' || kind === 'rhs' || kind === 'strut' ? d.H : kind === 'shs' ? d.A : kind === 'angle' ? d.A : d.D);
  const width = (kind, d) => (kind === 'hat' ? (d.B || d.A) + 2 * d.F : kind === 'shs' ? d.A : kind === 'rhs' || kind === 'strut' ? d.W : d.B);

  RP.prof = { KINDS, NAMES, SAMPLE, STEEL, line, round, thick, centre, rings, kgm, box, code, parse, parseFlat, problems, rIn, height, width, f1 };
  if (typeof module !== 'undefined' && module.exports) module.exports = RP.prof;
})(typeof globalThis !== 'undefined' ? globalThis : this);

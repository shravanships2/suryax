/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved.
   Developed by Shravan Chaudhary for ST Green Energy, Agra. Proprietary software:
   not for copying or redistribution without his written permission. */
// Proposal of 10 Dec (21:03), structure types: the profiles, their drawings and their real-look pictures.
// Drawn from the numbers typed, to scale. Nothing of it is in the app yet.
(function () {
  const P = (window.PROF = {});
  const GREEN = '#2E7D32', GOLD = '#C98A00', INK = '#1C1C1E', INK2 = '#6B6B70', INK3 = '#A3A3A9';
  const f1 = (v) => (Math.round(v * 10) / 10).toString();
  const n0 = (v) => Math.round(v).toLocaleString('en-IN');

  /* ---------- the profiles: letters, names, a code as the supplier writes it ---------- */
  P.KINDS = {
    lipc: { label: 'Lipped C channel', dims: ['D', 'B', 'C', 't'], code: (d) => 'C ' + [d.D, d.B, d.C, d.t].join('×') },
    c: { label: 'Plain C channel', dims: ['D', 'B', 't'], code: (d) => 'C ' + [d.D, d.B, d.t].join('×') },
    hat: { label: 'Hat (omega)', dims: ['H', 'A', 'F', 'L', 't'], code: (d) => 'Hat ' + [d.H, d.A, d.F, d.t].join('×') },
    strut: { label: 'Strut channel', dims: ['W', 'H', 't'], code: (d) => 'Strut ' + [d.W, d.H, d.t].join('×') },
    shs: { label: 'Square tube', dims: ['A', 't'], code: (d) => 'SHS ' + [d.A, d.A, d.t].join('×') },
    rhs: { label: 'Rectangular tube', dims: ['H', 'W', 't'], code: (d) => 'RHS ' + [d.H, d.W, d.t].join('×') },
    angle: { label: 'Angle', dims: ['A', 'B', 't'], code: (d) => 'L ' + [d.A, d.B, d.t].join('×') },
    z: { label: 'Z purlin', dims: ['D', 'B', 'C', 't'], code: (d) => 'Z ' + [d.D, d.B, d.C, d.t].join('×') },
    rail: { label: 'Aluminium rail', dims: ['W', 'H'], code: (d) => 'Rail ' + [d.W, d.H].join('×') },
  };
  P.NAMES = {
    lipc: { D: 'Depth (web)', B: 'Flange width', C: 'Lip', t: 'Thickness' },
    c: { D: 'Depth (web)', B: 'Flange width', t: 'Thickness' },
    hat: { H: 'Height', A: 'Top width', F: 'Bottom flange, each side', L: 'Lip', t: 'Thickness' },
    strut: { W: 'Width', H: 'Height', t: 'Thickness' },
    shs: { A: 'Side', t: 'Thickness' },
    rhs: { H: 'Height', W: 'Width', t: 'Thickness' },
    angle: { A: 'Leg, up', B: 'Leg, across', t: 'Thickness' },
    z: { D: 'Depth (web)', B: 'Flange width', C: 'Lip', t: 'Thickness' },
    rail: { W: 'Width', H: 'Height' },
  };
  P.SAMPLE = {
    lipc: { D: 150, B: 60, C: 15, t: 2 }, c: { D: 160, B: 60, t: 2 }, hat: { H: 70, A: 40, F: 20, L: 6, t: 0.9 },
    strut: { W: 41, H: 41, t: 2 }, shs: { A: 72, t: 2.6 }, rhs: { H: 60, W: 40, t: 2.9 }, angle: { A: 50, B: 50, t: 4 },
    z: { D: 120, B: 50, C: 15, t: 2 }, rail: { W: 40, H: 40 },
  };

  /* the centre line of an open profile (mm, y up), or a closed shape with a hole */
  function line(kind, d) {
    const t = d.t || 2;
    switch (kind) {
      case 'lipc': return [[d.B - t / 2, -d.D / 2 + d.C], [d.B - t / 2, -d.D / 2 + t / 2], [t / 2, -d.D / 2 + t / 2], [t / 2, d.D / 2 - t / 2], [d.B - t / 2, d.D / 2 - t / 2], [d.B - t / 2, d.D / 2 - d.C]];
      case 'c': return [[d.B, -d.D / 2 + t / 2], [t / 2, -d.D / 2 + t / 2], [t / 2, d.D / 2 - t / 2], [d.B, d.D / 2 - t / 2]];
      case 'hat': {
        const a = d.A / 2 - t / 2, b = d.A / 2 + d.F - t / 2, out = [];
        if (d.L) out.push([-b, d.L]);
        out.push([-b, t / 2], [-a, t / 2], [-a, d.H - t / 2], [a, d.H - t / 2], [a, t / 2], [b, t / 2]);
        if (d.L) out.push([b, d.L]);
        return out;
      }
      case 'strut': {
        const li = d.W * 0.22, ld = d.H * 0.17, x = d.W / 2 - t / 2, y = d.H - t / 2;
        return [[-x + li, y - ld], [-x + li, y], [-x, y], [-x, t / 2], [x, t / 2], [x, y], [x - li, y], [x - li, y - ld]];
      }
      case 'angle': return [[t / 2, d.A], [t / 2, t / 2], [d.B, t / 2]];
      case 'z': return [[-d.B + t / 2, -d.D / 2 + d.C], [-d.B + t / 2, -d.D / 2 + t / 2], [0, -d.D / 2 + t / 2], [0, d.D / 2 - t / 2], [d.B - t / 2, d.D / 2 - t / 2], [d.B - t / 2, d.D / 2 - d.C]];
      default: return null;
    }
  }
  /* a polygon round the centre line, t thick, with square corners */
  function thick(pts, t) {
    const n = pts.length, L = [], R = [];
    const nrm = (a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; return [-dy / l, dx / l]; };
    for (let i = 0; i < n; i++) {
      let v;
      if (i === 0) v = nrm(pts[0], pts[1]);
      else if (i === n - 1) v = nrm(pts[n - 2], pts[n - 1]);
      else {
        const a = nrm(pts[i - 1], pts[i]), b = nrm(pts[i], pts[i + 1]);
        let mx = a[0] + b[0], my = a[1] + b[1]; const ml = Math.hypot(mx, my) || 1; mx /= ml; my /= ml;
        const k = 1 / (mx * a[0] + my * a[1]); v = [mx * k, my * k];
      }
      L.push([pts[i][0] + (v[0] * t) / 2, pts[i][1] + (v[1] * t) / 2]);
      R.push([pts[i][0] - (v[0] * t) / 2, pts[i][1] - (v[1] * t) / 2]);
    }
    return L.concat(R.reverse());
  }
  /* the section as rings: [outer, hole?] */
  P.rings = function (kind, d) {
    const t = d.t || 2;
    if (kind === 'shs' || kind === 'rhs') {
      const W = kind === 'shs' ? d.A : d.W, H = kind === 'shs' ? d.A : d.H;
      return [[[-W / 2, 0], [W / 2, 0], [W / 2, H], [-W / 2, H]], [[-W / 2 + t, t], [W / 2 - t, t], [W / 2 - t, H - t], [-W / 2 + t, H - t]]];
    }
    if (kind === 'rail') {
      const W = d.W, H = d.H, s = W * 0.16, dp = H * 0.22, w = 2.2;
      return [[[-W / 2, 0], [W / 2, 0], [W / 2, H], [s, H], [s, H - dp], [-s, H - dp], [-s, H], [-W / 2, H]],
        [[-W / 2 + w, w], [W / 2 - w, w], [W / 2 - w, H - dp - w], [-W / 2 + w, H - dp - w]]];
    }
    return [thick(line(kind, d), t)];
  };
  /* kg a metre of steel (7,850 kg/m³), from the centre line: thin walled sections */
  P.kgm = function (kind, d) {
    const t = d.t || 0, len = (pts) => pts.slice(1).reduce((s, q, i) => s + Math.hypot(q[0] - pts[i][0], q[1] - pts[i][1]), 0);
    let area;
    if (kind === 'shs') area = 4 * (d.A - t) * t;
    else if (kind === 'rhs') area = 2 * (d.W + d.H - 2 * t) * t;
    else if (kind === 'rail') return null;
    else area = len(line(kind, d)) * t;
    return (area * 7850) / 1e6;
  };

  /* ---------- the section drawn, every size lettered, the one being typed in green ---------- */
  const DIMS = {
    // [letter, from, to, side, offset]: from and to on the section (mm), the line drawn off it on one side
    lipc: (d) => [['D', [0, -d.D / 2], [0, d.D / 2], 'left'], ['B', [0, d.D / 2], [d.B, d.D / 2], 'top'], ['C', [d.B, d.D / 2 - d.C], [d.B, d.D / 2], 'right'], ['t', [d.t, -d.D * 0.18], null, 'in']],
    c: (d) => [['D', [0, -d.D / 2], [0, d.D / 2], 'left'], ['B', [0, d.D / 2], [d.B, d.D / 2], 'top'], ['t', [d.t, -d.D * 0.18], null, 'in']],
    hat: (d) => [['H', [d.A / 2 + d.F, 0], [d.A / 2 + d.F, d.H], 'right'], ['A', [-d.A / 2, d.H], [d.A / 2, d.H], 'top'], ['F', [-d.A / 2 - d.F, 0], [-d.A / 2, 0], 'bottom'], ['L', [-d.A / 2 - d.F, 0], [-d.A / 2 - d.F, d.L], 'left'], ['t', [d.A / 2 + d.F * 0.45, 0], null, 'down']],
    strut: (d) => [['W', [-d.W / 2, 0], [d.W / 2, 0], 'bottom'], ['H', [d.W / 2, 0], [d.W / 2, d.H], 'right'], ['t', [-d.W / 2 + d.t / 2, d.H * 0.45], null, 'lead']],
    shs: (d) => [['A', [-d.A / 2, 0], [d.A / 2, 0], 'bottom'], ['t', [d.A / 2 - d.t / 2, d.A * 0.55], null, 'lead']],
    rhs: (d) => [['W', [-d.W / 2, 0], [d.W / 2, 0], 'bottom'], ['H', [d.W / 2, 0], [d.W / 2, d.H], 'right'], ['t', [-d.W / 2 + d.t / 2, d.H * 0.55], null, 'lead']],
    angle: (d) => [['A', [0, 0], [0, d.A], 'left'], ['B', [0, 0], [d.B, 0], 'bottom'], ['t', [d.t / 2, d.A * 0.6], null, 'lead']],
    z: (d) => [['D', [-d.B, -d.D / 2], [-d.B, d.D / 2], 'left'], ['B', [0, d.D / 2], [d.B, d.D / 2], 'top'], ['C', [d.B, d.D / 2 - d.C], [d.B, d.D / 2], 'right'], ['t', [d.t / 2, d.D * 0.18], null, 'in']],
    rail: (d) => [['W', [-d.W / 2, 0], [d.W / 2, 0], 'bottom'], ['H', [d.W / 2, 0], [d.W / 2, d.H], 'right']],
  };
  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  /* o: { w, h (px), active (a letter), values shown (true), fill (a coating) } */
  P.sectionSVG = function (kind, d, o) {
    o = o || {};
    const W = o.w || 340, H = o.h || 210, rings = P.rings(kind, d);
    const xs = rings[0].map((q) => q[0]), ys = rings[0].map((q) => q[1]);
    const bx = [Math.min(...xs), Math.max(...xs)], by = [Math.min(...ys), Math.max(...ys)];
    const mL = 74, mR = 74, mT = 50, mB = 44;
    const k = Math.min((W - mL - mR) / (bx[1] - bx[0] || 1), (H - mT - mB) / (by[1] - by[0] || 1));
    const ox = mL + ((W - mL - mR) - (bx[1] - bx[0]) * k) / 2 - bx[0] * k, oy = H - mB - ((H - mT - mB) - (by[1] - by[0]) * k) / 2 + by[0] * k;
    const X = (x) => ox + x * k, Y = (y) => oy - y * k;
    const path = rings.map((r) => 'M' + r.map((q) => X(q[0]).toFixed(1) + ',' + Y(q[1]).toFixed(1)).join('L') + 'Z').join(' ');
    const fill = P.FILL[o.fill || 'hdg'] || P.FILL.hdg;
    let s = '<svg xmlns="http://www.w3.org/2000/svg" width="' + W + '" height="' + H + '" viewBox="0 0 ' + W + ' ' + H + '" font-family="Inter, sans-serif">';
    s += '<defs><linearGradient id="sg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="' + fill[0] + '"/><stop offset="1" stop-color="' + fill[1] + '"/></linearGradient>' +
      '<marker id="ar" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,1L10,5L0,9z" fill="context-stroke"/></marker></defs>';
    s += '<path d="' + path + '" fill="url(#sg)" fill-rule="evenodd" stroke="#4E555C" stroke-width="1.2" stroke-linejoin="round"/>';
    const lab = (x, y, txt, on, anchor) => {
      const tw = txt.length * 7.4 + 14, ax = anchor === 'end' ? x - tw : anchor === 'middle' ? x - tw / 2 : x;
      return on ? '<rect x="' + ax.toFixed(1) + '" y="' + (y - 13).toFixed(1) + '" width="' + tw.toFixed(1) + '" height="22" rx="11" fill="' + GREEN + '"/><text x="' + (ax + tw / 2).toFixed(1) + '" y="' + (y + 2.5).toFixed(1) + '" text-anchor="middle" font-size="12.5" font-weight="700" fill="#fff">' + esc(txt) + '</text>'
        : '<text x="' + (anchor === 'end' ? x - 4 : anchor === 'middle' ? x : x + 4).toFixed(1) + '" y="' + (y + 2.5).toFixed(1) + '" text-anchor="' + (anchor || 'start') + '" font-size="12.5" font-weight="600" fill="' + INK2 + '">' + esc(txt) + '</text>';
    };
    const val = (L) => (o.values === false ? L : L + ' ' + (d[L] == null ? '?' : f1(d[L])));
    for (const [L, a, b, side] of DIMS[kind](d)) {
      if (L !== 't' && d[L] == null) continue;
      const on = o.active === L, col = on ? GREEN : INK3, sw = on ? 2 : 1.1;
      if (side === 'lead' || side === 'in' || side === 'down') {
        const x0 = X(a[0]), y0 = Y(a[1]), x1 = side === 'in' ? X(bx[1]) + 16 : x0 + (side === 'down' ? 30 : 38), y1 = y0 + (side === 'lead' ? -34 : side === 'down' ? 30 : 0);
        s += '<path d="M' + x1.toFixed(1) + ',' + y1.toFixed(1) + 'L' + (x0 + 2).toFixed(1) + ',' + (y0 + (side === 'lead' ? -2 : 2)).toFixed(1) + '" stroke="' + col + '" stroke-width="' + sw + '" fill="none" marker-end="url(#ar)"/>';
        s += lab(x1 + 2, y1 + (side === 'lead' ? -4 : side === 'down' ? 6 : 0), val('t'), on, 'start');
        continue;
      }
      const off = 22;
      let p0, p1;
      if (side === 'left') { const x = Math.min(X(a[0]), X(b[0])) - off - (L === 'L' ? 0 : (X(a[0]) - X(bx[0]))); p0 = [x, Y(a[1])]; p1 = [x, Y(b[1])]; s += ext(X(a[0]), Y(a[1]), x, Y(a[1])) + ext(X(b[0]), Y(b[1]), x, Y(b[1])); }
      else if (side === 'right') { const x = Math.max(X(a[0]), X(b[0])) + off + (X(bx[1]) - Math.max(X(a[0]), X(b[0]))); p0 = [x, Y(a[1])]; p1 = [x, Y(b[1])]; s += ext(X(a[0]), Y(a[1]), x, Y(a[1])) + ext(X(b[0]), Y(b[1]), x, Y(b[1])); }
      else if (side === 'top') { const y = Y(by[1]) - off; p0 = [X(a[0]), y]; p1 = [X(b[0]), y]; s += ext(X(a[0]), Y(a[1]), X(a[0]), y) + ext(X(b[0]), Y(b[1]), X(b[0]), y); }
      else { const y = Y(by[0]) + off; p0 = [X(a[0]), y]; p1 = [X(b[0]), y]; s += ext(X(a[0]), Y(a[1]), X(a[0]), y) + ext(X(b[0]), Y(b[1]), X(b[0]), y); }
      s += '<path d="M' + p0[0].toFixed(1) + ',' + p0[1].toFixed(1) + 'L' + p1[0].toFixed(1) + ',' + p1[1].toFixed(1) + '" stroke="' + col + '" stroke-width="' + sw + '" fill="none" marker-start="url(#ar)" marker-end="url(#ar)"/>';
      const mx = (p0[0] + p1[0]) / 2, my = (p0[1] + p1[1]) / 2;
      if (side === 'left') s += lab(mx - 6, my, val(L), on, 'end');
      else if (side === 'right') s += lab(mx + 6, my, val(L), on, 'start');
      else if (side === 'top') s += lab(mx, my - 12, val(L), on, 'middle');
      else s += lab(mx, my + 15, val(L), on, 'middle');
      function ext(x0, y0, x1, y1) { return '<path d="M' + x0.toFixed(1) + ',' + y0.toFixed(1) + 'L' + x1.toFixed(1) + ',' + y1.toFixed(1) + '" stroke="#CFCFD4" stroke-width="0.8" stroke-dasharray="3 2"/>'; }
    }
    return s + '</svg>';
  };
  // the fill of a section by its coating: light, dark
  P.FILL = { hdg: ['#E9EDF1', '#AEB6BE'], zam: ['#AEB4BA', '#6E757C'], galvalume: ['#E4E7EA', '#B3B9BF'], pregi: ['#F2F4F6', '#BFC6CD'], alu: ['#F1F3F5', '#C9CED3'], paint: ['#8C979F', '#5A646C'] };

  /* ---------- real-look pictures: the profile in its coating, drawn by three.js from the numbers ---------- */
  let R = null;
  function renderer() {
    if (R) return R;
    const T3 = window.THREE;
    const r = new T3.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
    r.setPixelRatio(2); r.setSize(260, 170, false);
    r.outputColorSpace = T3.SRGBColorSpace;
    if (T3.NeutralToneMapping != null) r.toneMapping = T3.NeutralToneMapping;
    // a sky to reflect: blue above, bright at the horizon, the roof's grey below
    const envScene = new T3.Scene();
    const sky = new T3.Mesh(new T3.SphereGeometry(50, 32, 16), new T3.ShaderMaterial({ side: T3.BackSide, uniforms: {}, vertexShader: 'varying vec3 p; void main(){ p = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }', fragmentShader: 'varying vec3 p; void main(){ float y = p.y; vec3 top = vec3(0.32,0.52,0.86); vec3 hor = vec3(0.93,0.95,0.97); vec3 gnd = vec3(0.42,0.40,0.37); vec3 c = y > 0.0 ? mix(hor, top, pow(y, 0.7)) : mix(hor, gnd, pow(-y, 0.5)); gl_FragColor = vec4(c * 1.15, 1.0); }' }));
    envScene.add(sky);
    const pm = new T3.PMREMGenerator(r);
    const env = pm.fromScene(envScene, 0.02).texture;
    R = { r, env, T3 };
    return R;
  }
  const texCache = {};
  function spangle(kind) {
    if (texCache[kind]) return texCache[kind];
    const T3 = window.THREE, c = document.createElement('canvas'); c.width = c.height = 256;
    const x = c.getContext('2d');
    x.fillStyle = '#E2E2E2'; x.fillRect(0, 0, 256, 256);
    // crystals of zinc: hot dip large, galvalume fine, ZAM none (a fine grain only)
    const n = kind === 'hdg' ? 70 : kind === 'galvalume' ? 260 : kind === 'pregi' ? 140 : 0;
    let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < n; i++) {
      const cx = rnd() * 256, cy = rnd() * 256, rr = (kind === 'hdg' ? 18 : kind === 'galvalume' ? 9 : 12) * (0.5 + rnd()), v = 222 + (rnd() - 0.5) * (kind === 'hdg' ? 58 : 34);
      x.fillStyle = 'rgb(' + v + ',' + v + ',' + v + ')'; x.beginPath();
      const k = 5 + Math.floor(rnd() * 3);
      for (let j = 0; j < k; j++) { const a = (j / k) * Math.PI * 2 + rnd(), q = rr * (0.6 + rnd() * 0.5); j ? x.lineTo(cx + Math.cos(a) * q, cy + Math.sin(a) * q) : x.moveTo(cx + Math.cos(a) * q, cy + Math.sin(a) * q); }
      x.fill();
    }
    const img = x.getImageData(0, 0, 256, 256);
    for (let i = 0; i < img.data.length; i += 4) { const g = (rnd() - 0.5) * 14; img.data[i] += g; img.data[i + 1] += g; img.data[i + 2] += g; }
    x.putImageData(img, 0, 0);
    const t = new T3.CanvasTexture(c); t.wrapS = t.wrapT = T3.RepeatWrapping; t.colorSpace = T3.SRGBColorSpace;
    return (texCache[kind] = t);
  }
  P.COAT = {
    hdg: { label: 'Hot dip galvanised', color: '#DCE1E6', metal: 0.42, rough: 0.36 },
    zam: { label: 'ZAM', color: '#8C949B', metal: 0.38, rough: 0.46 },
    galvalume: { label: 'Galvalume', color: '#D3D8DC', metal: 0.4, rough: 0.44 },
    pregi: { label: 'Pre-galvanised', color: '#E4E8EC', metal: 0.5, rough: 0.28 },
    alu: { label: 'Aluminium', color: '#E6E9EC', metal: 0.35, rough: 0.32 },
    paint: { label: 'Painted MS', color: '#5F6B73', metal: 0.05, rough: 0.6 },
  };
  /* a piece of the profile, 600 long, seen from the front at an angle; a data URL */
  P.picture = function (kind, d, coat, o) {
    o = o || {};
    const { r, env, T3 } = renderer();
    const w = o.w || 260, hh = o.h || 170;
    r.setSize(w, hh, false);
    const sc = new T3.Scene(); sc.environment = env;
    const rings = P.rings(kind, d), sh = new T3.Shape(rings[0].map((q) => new T3.Vector2(q[0], q[1])));
    for (const hole of rings.slice(1)) sh.holes.push(new T3.Path(hole.map((q) => new T3.Vector2(q[0], q[1]))));
    const xs0 = rings[0].map((q) => q[0]), ys0 = rings[0].map((q) => q[1]);
    const size0 = Math.max(Math.max(...xs0) - Math.min(...xs0), Math.max(...ys0) - Math.min(...ys0), 30);
    const len = o.len || Math.max(size0 * 2.4, 110);
    const g = new T3.ExtrudeGeometry(sh, { depth: len, bevelEnabled: false, curveSegments: 4 });
    const xs = rings[0].map((q) => q[0]), ys = rings[0].map((q) => q[1]);
    g.translate(-(Math.min(...xs) + Math.max(...xs)) / 2, -(Math.min(...ys) + Math.max(...ys)) / 2, -len / 2);
    // texture coordinates along the length for the spangle
    const pos = g.attributes.position, uv = g.attributes.uv;
    for (let i = 0; i < pos.count; i++) uv.setXY(i, (pos.getZ(i) + pos.getX(i)) / 160, (pos.getY(i) + pos.getX(i) * 0.3) / 160);
    const c = P.COAT[coat] || P.COAT.hdg;
    const m = new T3.MeshStandardMaterial({ color: c.color, metalness: c.metal, roughness: c.rough, envMapIntensity: 1.1 });
    if (['hdg', 'galvalume', 'pregi'].includes(coat)) { m.map = spangle(coat); m.roughnessMap = null; }
    const mesh = new T3.Mesh(g, m);
    mesh.rotation.set(o.rx != null ? o.rx : 0.36, o.ry != null ? o.ry : -0.82, 0);
    sc.add(mesh);
    // the edges a little darker, so the shape reads
    const eg = new T3.EdgesGeometry(g, 35), el = new T3.LineSegments(eg, new T3.LineBasicMaterial({ color: 0x3f454b, transparent: true, opacity: 0.35 }));
    el.rotation.copy(mesh.rotation); sc.add(el);
    sc.add(new T3.HemisphereLight(0xf3f7ff, 0x8a8378, 1.7));
    const sun = new T3.DirectionalLight(0xfff4e2, 2.6); sun.position.set(-260, 420, 520); sc.add(sun); const fill = new T3.DirectionalLight(0xdfe8ff, 0.8); fill.position.set(400, 120, 300); sc.add(fill);
    const cam = new T3.PerspectiveCamera(26, w / hh, 1, 60000);
    mesh.updateMatrixWorld(true);
    const bb = new T3.Box3().setFromObject(mesh), cen = bb.getCenter(new T3.Vector3()), sz = bb.getSize(new T3.Vector3());
    const fitH = sz.y / 2 / Math.tan((13 * Math.PI) / 180), fitW = sz.x / 2 / Math.tan((13 * Math.PI) / 180) / (w / hh);
    const dist = Math.max(fitH, fitW) * 1.12 + sz.z / 2;
    cam.position.set(cen.x, cen.y, cen.z + dist); cam.lookAt(cen);
    r.render(sc, cam);
    const url = r.domElement.toDataURL('image/png');
    g.dispose(); eg.dispose(); m.dispose();
    return url;
  };

  /* ---------- the frame from the side, as the supplier draws it; the sizes lettered ---------- */
  // g: RP.kit.geom of a set; kit: its kit; o.active: a letter
  P.frameSVG = function (kit, g, o) {
    o = o || {};
    const f = kit.frame, W = o.w || 372, H = o.h || 260;
    const pts = [[g.vF - 300, 0], [g.vB + 300, 0], [g.vF, g.colTopF], [g.vB, g.colTopB]];
    const a0 = g.at(0, -f.rafterDeep), a1 = g.at(f.rafter, f.hat.h + 40);
    pts.push(a0, a1, g.at(g.lo, f.hat.h + 40), g.at(g.hi, f.hat.h + 40));
    const xs = pts.map((q) => q[0]), ys = pts.map((q) => q[1]);
    const bx = [Math.min(...xs), Math.max(...xs)], by = [Math.min(...ys, 0), Math.max(...ys)];
    const mL = 46, mR = 64, mT = 34, mB = 58;
    const k = Math.min((W - mL - mR) / (bx[1] - bx[0]), (H - mT - mB) / (by[1] - by[0]));
    const X = (v) => mL + (v - bx[0]) * k, Y = (z) => H - mB - (z - by[0]) * k;
    const P2 = (q) => X(q[0]).toFixed(1) + ',' + Y(q[1]).toFixed(1);
    const poly = (list, fill, stroke, sw, extra) => '<path d="M' + list.map(P2).join('L') + 'Z" fill="' + fill + '" stroke="' + (stroke || 'none') + '" stroke-width="' + (sw || 1) + '"' + (extra || '') + '/>';
    const L = (p, q, col, sw, extra) => '<path d="M' + P2(p) + 'L' + P2(q) + '" stroke="' + col + '" stroke-width="' + (sw || 1) + '" fill="none"' + (extra || '') + '/>';
    const act = (x) => o.active === x;
    let s = '<svg xmlns="http://www.w3.org/2000/svg" width="' + W + '" height="' + H + '" viewBox="0 0 ' + W + ' ' + H + '" font-family="Inter, sans-serif">';
    s += '<defs><marker id="fa" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse"><path d="M0,1L10,5L0,9z" fill="context-stroke"/></marker></defs>';
    // the roof
    s += '<rect x="' + (X(bx[0]) - 6) + '" y="' + Y(0) + '" width="' + (X(bx[1]) - X(bx[0]) + 12) + '" height="7" fill="#D9D4CB"/>';
    // civil blocks round the feet, the columns on their plates
    const cv = g.civil, cw = cv.w / 2;
    for (const [v, top, key] of [[g.vF, g.colTopF, 'a'], [g.vB, g.colTopB, 'b']]) {
      s += poly([[v - cw, 0], [v + cw, 0], [v + cw, cv.h], [v - cw, cv.h]], '#EDEBE6', '#B9B4AA', 0.9, ' stroke-dasharray="3 2"');
      s += poly([[v - 100, 0], [v + 100, 0], [v + 100, 18], [v - 100, 18]], '#9BA3AA');
      s += poly([[v - 32, 18], [v + 32, 18], [v + 32, top], [v - 32, top]], act(key) ? '#CFE7D1' : '#C9CFD5', act(key) ? GREEN : '#6A7178', act(key) ? 1.8 : 0.9);
    }
    // the rafter, the purlins on it, the panels on them
    s += poly([g.at(0, 0), g.at(f.rafter, 0), g.at(f.rafter, -f.rafterDeep), g.at(0, -f.rafterDeep)], act('d') || act('e') ? '#CFE7D1' : '#BFC6CD', act('d') || act('e') ? GREEN : '#6A7178', act('d') || act('e') ? 1.6 : 0.9);
    f.E.forEach((e, i) => { s += poly([g.at(e - 22, 0), g.at(e + 22, 0), g.at(e + 22, f.hat.h), g.at(e - 22, f.hat.h)], act('p') ? '#B9DDBC' : '#AEB6BE', act('p') ? GREEN : '#5C636A', act('p') ? 1.4 : 0.7); });
    const T = g.panel.T || 35, glass = (a, b) => poly([g.at(a, f.hat.h), g.at(b, f.hat.h), g.at(b, f.hat.h + T), g.at(a, f.hat.h + T)], '#2C3E5C', '#C9CED3', 0.8, ' fill-opacity="0.9"');
    s += glass(g.lo, g.lo + g.panel.L) + glass(g.hi - g.panel.L, g.hi);
    // side bracing: the back column, below its top, to the rafter
    const sb0 = [g.vB, g.colTopB - f.side.colDown], sb1 = g.at(f.D + f.A / g.cos - f.side.rafterBack, -f.rafterDeep);
    s += L(sb0, sb1, act('h') ? GREEN : '#7A828A', act('h') ? 3 : 2.2);
    // dimensions
    const dim = (p, q, key, label, side, gold) => {
      const on = act(key), col = gold ? GOLD : on ? GREEN : INK3;
      const x0 = X(p[0]), y0 = Y(p[1]), x1 = X(q[0]), y1 = Y(q[1]);
      let t = '<path d="M' + x0.toFixed(1) + ',' + y0.toFixed(1) + 'L' + x1.toFixed(1) + ',' + y1.toFixed(1) + '" stroke="' + col + '" stroke-width="' + (on ? 2 : 1.1) + '" fill="none" marker-start="url(#fa)" marker-end="url(#fa)"/>';
      const mx = (x0 + x1) / 2, my = (y0 + y1) / 2;
      const txt = label, tw = txt.length * 6.9 + 14;
      const lx = side === 'l' ? mx - tw - 6 : side === 'r' ? mx + 6 : mx - tw / 2, ly = side === 'b' ? my + 6 : side === 't' ? my - 28 : my - 11;
      t += on ? '<rect x="' + lx.toFixed(1) + '" y="' + ly.toFixed(1) + '" width="' + tw.toFixed(1) + '" height="21" rx="10.5" fill="' + GREEN + '"/><text x="' + (lx + tw / 2).toFixed(1) + '" y="' + (ly + 14.5).toFixed(1) + '" text-anchor="middle" font-size="11.5" font-weight="700" fill="#fff">' + esc(txt) + '</text>'
        : '<text x="' + (lx + tw / 2).toFixed(1) + '" y="' + (ly + 14.5).toFixed(1) + '" text-anchor="middle" font-size="11.5" font-weight="600" fill="' + col + '">' + esc(txt) + '</text>';
      return t;
    };
    const ext = (p, q) => '<path d="M' + P2(p) + 'L' + P2(q) + '" stroke="#D2D2D7" stroke-width="0.8" stroke-dasharray="3 2"/>';
    const xa = g.vF - 420, xb = g.vB + 380;
    s += ext([g.vF - 40, g.colTopF], [xa - 40, g.colTopF]) + dim([xa, 18], [xa, g.colTopF], 'a', 'a ' + n0(g.colF), 'l');
    s += ext([g.vB + 40, g.colTopB], [xb + 40, g.colTopB]) + dim([xb, 18], [xb, g.colTopB], 'b', 'b ' + n0(g.colB), 'r');
    s += ext([g.vF, 0], [g.vF, -330]) + ext([g.vB, 0], [g.vB, -330]) + dim([g.vF, -300], [g.vB, -300], 'c', 'c ' + n0(f.A), 'b');
    // the rafter along its slope, above the panels
    const up = f.hat.h + T + 260, r0 = g.at(0, up), r1 = g.at(f.rafter, up);
    s += ext(g.at(0, 0), r0) + ext(g.at(f.rafter, 0), r1) + dim(r0, r1, 'd', 'd ' + n0(f.rafter), 't');
    // the low end of the rafter to the front column, under it
    const e0 = g.at(0, -f.rafterDeep - 200), e1 = g.at(f.D, -f.rafterDeep - 200);
    s += dim(e0, e1, 'e', 'e ' + n0(f.D), 'l');
    // the tilt, worked out
    const tx = X(g.at(0, 0)[0]), ty = Y(g.at(0, 0)[1]);
    s += '<path d="M' + (tx + 44) + ',' + ty + ' A44,44 0 0,0 ' + (tx + 44 * Math.cos(g.th)).toFixed(1) + ',' + (ty - 44 * Math.sin(g.th)).toFixed(1) + '" stroke="' + GOLD + '" stroke-width="1.4" fill="none"/>';
    s += '<path d="M' + tx + ',' + ty + 'L' + (tx + 112) + ',' + ty + '" stroke="' + GOLD + '" stroke-width="1" stroke-dasharray="2 2"/>';
    s += '<text x="' + (tx + 64) + '" y="' + (ty + 16) + '" font-size="11.5" font-weight="700" fill="' + GOLD + '">tilt ' + g.tiltDeg.toFixed(1) + '°</text>';
    s += '</svg>';
    return s;
  };

  /* ---------- a set from above: frames, bays, purlin pieces with their lap, rear bracing ---------- */
  P.setSVG = function (kit, g, key, o) {
    o = o || {};
    const K = RP.kit, z = K.sizeOf(kit, key), f = kit.frame, W = o.w || 372, H = o.h || 300;
    const T = g.panel.T || 35, PL = g.panel.L;
    // v: from the front (the low edge of the glass) to the back; u: along the table
    const vs = [g.at(0, 0)[0], g.at(f.rafter, 0)[0], g.at(g.lo, f.hat.h)[0], g.at(g.hi, f.hat.h)[0], g.vF, g.vB];
    const v0 = Math.min(...vs), v1 = Math.max(...vs);
    const glassW = g.glassW, u0 = -Math.max(g.line, glassW) / 2, u1 = -u0;
    const mL = 20, mR = 20, mT = 52, mB = 56;
    const k = Math.min((W - mL - mR) / (u1 - u0), (H - mT - mB) / (v1 - v0));
    const X = (u) => mL + (W - mL - mR - (u1 - u0) * k) / 2 + (u - u0) * k, Y = (v) => mT + (v1 - v) * k;
    const act = (x) => o.active === x;
    let s = '<svg xmlns="http://www.w3.org/2000/svg" width="' + W + '" height="' + H + '" viewBox="0 0 ' + W + ' ' + H + '" font-family="Inter, sans-serif">';
    s += '<defs><marker id="ta" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse"><path d="M0,1L10,5L0,9z" fill="context-stroke"/></marker></defs>';
    // the panels, faint: two rows, each panel its own outline
    const pw = g.panel.W, gx = kit.panelGapX;
    for (const [a, b] of [[g.lo, g.lo + PL], [g.hi - PL, g.hi]]) {
      const va = g.at(a, f.hat.h)[0], vb = g.at(b, f.hat.h)[0];
      for (let i = 0; i < g.cols; i++) { const ua = -glassW / 2 + i * (pw + gx); s += '<rect x="' + X(ua).toFixed(1) + '" y="' + Y(vb).toFixed(1) + '" width="' + (pw * k).toFixed(1) + '" height="' + ((vb - va) * k).toFixed(1) + '" fill="#E3EAF4" stroke="#B5C4DA" stroke-width="0.8"/>'; }
    }
    // rafters, the columns under them
    const ra = g.at(0, 0)[0], rb = g.at(f.rafter, 0)[0];
    g.us.forEach((u) => {
      s += '<rect x="' + (X(u) - 3.5).toFixed(1) + '" y="' + Y(rb).toFixed(1) + '" width="7" height="' + ((rb - ra) * k).toFixed(1) + '" fill="#A9B1B9" stroke="#6A7178" stroke-width="0.6"/>';
      for (const v of [g.vF, g.vB]) s += '<rect x="' + (X(u) - 6).toFixed(1) + '" y="' + (Y(v) - 6).toFixed(1) + '" width="12" height="12" rx="2" fill="#59616A"/>';
    });
    // purlin lines, piece by piece; the second piece over the first at the lap
    f.E.forEach((e) => {
      const v = g.at(e, 0)[0];
      let ua = -g.line / 2;
      z.purlin.forEach((len, j) => {
        const on = act('purlin') || act('piece' + j), y = Y(v) + (j % 2 ? -1.6 : 1.6);
        s += '<rect x="' + X(ua).toFixed(1) + '" y="' + (y - 3).toFixed(1) + '" width="' + (len * k).toFixed(1) + '" height="6" rx="1.5" fill="' + (on ? '#8FCB94' : j % 2 ? '#BFC6CD' : '#D3D8DD') + '" stroke="' + (on ? GREEN : '#7C848C') + '" stroke-width="' + (on ? 1.2 : 0.7) + '"/>';
        ua += len - kit.lap;
      });
    });
    // rear bracing: a zigzag along the back columns, just behind them
    for (let i = 0; i + 1 < g.us.length; i++) {
      const y = Y(g.vB) - 13;
      s += '<path d="M' + X(g.us[i]).toFixed(1) + ',' + (y + 5) + 'L' + X(g.us[i + 1]).toFixed(1) + ',' + (y - 5) + '" stroke="' + (act('rear') ? GREEN : '#7A828A') + '" stroke-width="' + (act('rear') ? 3 : 2.2) + '"/>';
    }
    const dimH = (ua, ub, y, label, on, below) => {
      const col = on ? GREEN : INK3;
      let t = '<path d="M' + X(ua).toFixed(1) + ',' + y + 'L' + X(ub).toFixed(1) + ',' + y + '" stroke="' + col + '" stroke-width="' + (on ? 2 : 1.1) + '" marker-start="url(#ta)" marker-end="url(#ta)" fill="none"/>';
      const mx = (X(ua) + X(ub)) / 2, tw = label.length * 6.8 + 14, ly = below ? y + 6 : y - 27;
      t += on ? '<rect x="' + (mx - tw / 2).toFixed(1) + '" y="' + ly + '" width="' + tw.toFixed(1) + '" height="21" rx="10.5" fill="' + GREEN + '"/><text x="' + mx.toFixed(1) + '" y="' + (ly + 14.5) + '" text-anchor="middle" font-size="11.5" font-weight="700" fill="#fff">' + esc(label) + '</text>'
        : '<text x="' + mx.toFixed(1) + '" y="' + (ly + 14.5) + '" text-anchor="middle" font-size="11.5" font-weight="600" fill="' + col + '">' + esc(label) + '</text>';
      return t;
    };
    // bays under the front columns
    const yb = Math.max(Y(g.vF), Y(Math.min(ra, g.at(g.lo, 0)[0]))) + 20;
    for (let i = 0; i + 1 < g.us.length; i++) s += dimH(g.us[i], g.us[i + 1], yb, 'Bay ' + (i + 1) + ' · ' + n0(z.J[i]), act('bay' + i), true);
    // purlin pieces over the top line, side by side
    let ua = -g.line / 2;
    const yp = mT - 14;
    z.purlin.forEach((len, j) => { s += dimH(ua + (j ? kit.lap : 0), ua + len - (j < z.purlin.length - 1 ? kit.lap / 2 : 0), yp, 'Piece ' + (j + 1) + ' · ' + n0(len), act('piece' + j), false); ua += len - kit.lap; });
    s += '</svg>';
    return s;
  };

  /* ---------- small drawings for the questions ---------- */
  P.icons = {
    side: '<svg width="76" height="58" viewBox="0 0 76 58"><rect x="34" y="14" width="10" height="40" fill="#B7BEC5" stroke="#5E656C"/><path d="M6 30L70 8" stroke="#8D959D" stroke-width="9"/><circle cx="39" cy="20" r="2.2" fill="#2E2E2E"/><circle cx="39" cy="27" r="2.2" fill="#2E2E2E"/></svg>',
    cap: '<svg width="76" height="58" viewBox="0 0 76 58"><rect x="33" y="22" width="10" height="32" fill="#B7BEC5" stroke="#5E656C"/><rect x="27" y="19" width="22" height="4" fill="#5E656C"/><path d="M6 25L70 4" stroke="#8D959D" stroke-width="9"/></svg>',
    hinge: '<svg width="76" height="58" viewBox="0 0 76 58"><rect x="33" y="22" width="10" height="32" fill="#B7BEC5" stroke="#5E656C"/><path d="M6 27L70 6" stroke="#8D959D" stroke-width="9"/><circle cx="38" cy="18" r="5.5" fill="#fff" stroke="#2E2E2E" stroke-width="2"/><circle cx="38" cy="18" r="1.6" fill="#2E2E2E"/></svg>',
    inblock: '<svg width="76" height="58" viewBox="0 0 76 58"><rect x="0" y="52" width="76" height="6" fill="#D9D4CB"/><rect x="22" y="30" width="32" height="22" fill="#ECEAE5" stroke="#A8A196" stroke-dasharray="3 2"/><rect x="28" y="49" width="20" height="3" fill="#5E656C"/><rect x="33" y="6" width="10" height="43" fill="#B7BEC5" stroke="#5E656C"/></svg>',
    pedestal: '<svg width="76" height="58" viewBox="0 0 76 58"><rect x="0" y="52" width="76" height="6" fill="#D9D4CB"/><rect x="22" y="32" width="32" height="20" fill="#ECEAE5" stroke="#A8A196"/><rect x="28" y="29" width="20" height="3" fill="#5E656C"/><rect x="33" y="2" width="10" height="27" fill="#B7BEC5" stroke="#5E656C"/></svg>',
    castin: '<svg width="76" height="58" viewBox="0 0 76 58"><rect x="0" y="52" width="76" height="6" fill="#D9D4CB"/><rect x="33" y="4" width="10" height="44" fill="#B7BEC5" stroke="#5E656C"/><rect x="22" y="30" width="32" height="22" fill="#ECEAE5" fill-opacity="0.9" stroke="#A8A196"/></svg>',
    ballast: '<svg width="76" height="58" viewBox="0 0 76 58"><rect x="0" y="52" width="76" height="6" fill="#D9D4CB"/><rect x="14" y="40" width="48" height="12" fill="#CFCAC1" stroke="#A8A196"/><rect x="18" y="30" width="18" height="10" fill="#E3DFD8" stroke="#A8A196"/><rect x="40" y="30" width="18" height="10" fill="#E3DFD8" stroke="#A8A196"/><rect x="33" y="4" width="10" height="26" fill="#B7BEC5" stroke="#5E656C"/></svg>',
    single: '<svg width="76" height="58" viewBox="0 0 76 58"><rect x="8" y="6" width="8" height="48" fill="#B7BEC5" stroke="#5E656C"/><rect x="60" y="6" width="8" height="48" fill="#B7BEC5" stroke="#5E656C"/><path d="M16 12L60 46" stroke="#7A828A" stroke-width="4"/></svg>',
    cross: '<svg width="76" height="58" viewBox="0 0 76 58"><rect x="8" y="6" width="8" height="48" fill="#B7BEC5" stroke="#5E656C"/><rect x="60" y="6" width="8" height="48" fill="#B7BEC5" stroke="#5E656C"/><path d="M16 12L60 46M16 46L60 12" stroke="#7A828A" stroke-width="4"/></svg>',
    none: '<svg width="76" height="58" viewBox="0 0 76 58"><rect x="8" y="6" width="8" height="48" fill="#B7BEC5" stroke="#5E656C"/><rect x="60" y="6" width="8" height="48" fill="#B7BEC5" stroke="#5E656C"/></svg>',
    bolts: '<svg width="76" height="58" viewBox="0 0 76 58"><rect x="0" y="34" width="76" height="9" fill="#AEB6BE" stroke="#5E656C"/><rect x="4" y="22" width="32" height="12" fill="#2C3E5C"/><rect x="40" y="22" width="32" height="12" fill="#2C3E5C"/><rect x="30" y="22" width="6" height="12" fill="#C9CED3"/><rect x="40" y="22" width="6" height="12" fill="#C9CED3"/><path d="M33 19v24M43 19v24" stroke="#1F1F1F" stroke-width="2"/></svg>',
    clamps: '<svg width="76" height="58" viewBox="0 0 76 58"><rect x="0" y="34" width="76" height="9" fill="#AEB6BE" stroke="#5E656C"/><rect x="4" y="22" width="30" height="12" fill="#2C3E5C"/><rect x="42" y="22" width="30" height="12" fill="#2C3E5C"/><path d="M29 19h18v4h-3v11h-12V23h-3z" fill="#D9DDE1" stroke="#5E656C"/><path d="M38 14v20" stroke="#1F1F1F" stroke-width="2"/></svg>',
    angle: '<svg width="76" height="58" viewBox="0 0 76 58"><rect x="8" y="6" width="8" height="48" fill="#B7BEC5" stroke="#5E656C"/><path d="M4 8L72 6" stroke="#8D959D" stroke-width="7"/><path d="M16 40L54 8" stroke="#6E767E" stroke-width="4"/></svg>',
  };
})();

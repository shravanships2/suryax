/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved.
   Developed by Shravan Chaudhary for ST Green Energy, Agra. Proprietary software:
   not for copying or redistribution without his written permission. */
/* Look trials of the second look paper (docs/look-design-proposal.md, 11 Dec 2026, 21:40), run on the app's own page from
   outside the app (not part of it). L2.shot(view, hour, changes) gives a JPEG of the 3D view with its callouts: views hero,
   model, diorama, pathview, near, near2, low, top; changes light, warm, glass, gaps, ao, under, trees, studio, massing, edges,
   sunpath, sunmap (with mapAt=<mm above the roof>), labels, bare. Needs window.LAB (build-lab.mjs) for ao. */
(function () {
  const RP = window.RP, T = window.THREE, SC = RP.scene, CAM = RP.cam, VW = RP.views, A = RP.app, SH = RP.shade, G = RP.geo;
  const { renderer, scene } = SC.three;
  const L2 = (window.L2 = {});
  let sun = null, hemi = null;
  scene.traverse((x) => { if (x.isDirectionalLight) sun = x; if (x.isHemisphereLight) hemi = x; });
  const V = (x, y, z) => new T.Vector3(x / 1000, (z || 0) / 1000, -y / 1000);
  const res = () => A.state.res;
  const undo = [];
  const later = (f) => undo.push(f);
  const house = () => res().W.list.find((w) => w.own && w.b && w.b.kind === 'house');

  /* panels: true cell gaps (about 2 mm, not 7), a clear coat of glass over them */
  function gapsTex(look) {
    const L = look || { frame: 'silver', rear: 'glass', cells: 'topcon', rows: 24 };
    const c = document.createElement('canvas'); c.width = 512; c.height = 1024;
    const g = c.getContext('2d'), w = 512, h = 1024;
    g.fillStyle = L.frame === 'black' ? '#1B1E22' : '#C9CDD2'; g.fillRect(0, 0, w, h);
    const f = 13; g.fillStyle = L.rear === 'white' ? '#E9ECEF' : '#9AA0A6'; g.fillRect(f, f, w - 2 * f, h - 2 * f);
    const cols = 6, rows = L.rows || 24, gap = 1, mid = 6;
    const cw = (w - 2 * f - (cols + 1) * gap) / cols, ch = (h - 2 * f - (rows + 1) * gap - mid) / rows;
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
      const x = f + gap + i * (cw + gap), y = f + gap + j * (ch + gap) + (j >= rows / 2 ? mid : 0);
      const gr = g.createLinearGradient(x, y, x + cw, y + ch);
      gr.addColorStop(0, '#1A2944'); gr.addColorStop(1, '#0F1A2C');
      g.fillStyle = gr; g.fillRect(x, y, cw, ch);
      g.fillStyle = 'rgba(165,182,205,.26)';
      for (let k = 1; k <= 4; k++) g.fillRect(x + (cw * k) / 5 - 0.5, y, 1, ch);
    }
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t;
  }
  function panels(ch) {
    if (!ch.glass && !ch.gaps) return;
    let tex = null;
    scene.traverse((x) => {
      if (!(x.isMesh && x.userData && x.userData.kind === 'table' && x.userData.part === 'panel' && x.material && x.material.map)) return;
      const m0 = x.material;
      if (ch.gaps && !tex) tex = gapsTex();
      const map = ch.gaps ? tex : m0.map;
      x.material = ch.glass
        ? new T.MeshPhysicalMaterial({ map, color: m0.color, roughness: 0.6, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.045, envMap: m0.envMap, envMapIntensity: 1.25, transparent: m0.transparent, opacity: m0.opacity, depthWrite: m0.depthWrite, specularIntensity: 0.6 })
        : Object.assign(m0.clone(), { map });
      later(() => { x.material = m0; });
    });
  }
  /* the soft shade of the sky under each table, kept on its roof */
  function underShade() {
    const c = document.createElement('canvas'); c.width = 128; c.height = 128;
    const g = c.getContext('2d'), im = g.createImageData(128, 128);
    for (let j = 0; j < 128; j++) for (let i = 0; i < 128; i++) {
      const u = Math.abs(i / 127 - 0.5) * 2, v = Math.abs(j / 127 - 0.5) * 2, e = Math.max(u, v), a = e < 0.62 ? 1 : Math.max(0, 1 - (e - 0.62) / 0.38);
      im.data[(j * 128 + i) * 4 + 3] = Math.round(255 * a * a * (3 - 2 * a));
    }
    g.putImageData(im, 0, 0);
    const tex = new T.CanvasTexture(c), grp = new T.Group();
    for (const tb of res().ours) {
      const f = tb.steelFoot || tb.foot, cc = f.reduce((a, p) => [a[0] + p[0] / f.length, a[1] + p[1] / f.length], [0, 0]);
      const roof = (tb.surf && (tb.surf.inner || tb.surf.poly)) || null;
      const grow = f.map((p) => { const dx = p[0] - cc[0], dy = p[1] - cc[1], d = Math.hypot(dx, dy) || 1; let k = 900; while (k > 0 && roof && !G.inPoly(roof, p[0] + (dx / d) * k, p[1] + (dy / d) * k)) k -= 50; return [p[0] + (dx / d) * k, p[1] + (dy / d) * k]; });
      const P = grow.map((p) => V(p[0], p[1], tb.base + 6));
      const geo = new T.BufferGeometry();
      geo.setAttribute('position', new T.Float32BufferAttribute([P[0], P[1], P[2], P[0], P[2], P[3]].flatMap((q) => [q.x, q.y, q.z]), 3));
      geo.setAttribute('uv', new T.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1], 2));
      geo.computeVertexNormals();
      const m = new T.Mesh(geo, new T.MeshBasicMaterial({ map: tex, color: 0x1c1712, transparent: true, opacity: 0.42, depthWrite: false, side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 }));
      m.renderOrder = 3; grp.add(m);
    }
    scene.add(grp); later(() => scene.remove(grp));
  }
  /* trees: leaf clusters, lit as one mass, a dappled shadow, branches */
  function leafTex() {
    const c = document.createElement('canvas'); c.width = 256; c.height = 256;
    const g = c.getContext('2d'); let n = 4242; const r = () => { n = (Math.imul(n, 1664525) + 1013904223) >>> 0; return n / 4294967296; };
    const cols = ['#2F5524', '#3C6A2B', '#4A7C33', '#5A8C3C', '#6B9A46', '#7DA851'];
    for (let i = 0; i < 70; i++) {
      const x = 30 + r() * 196, y = 30 + r() * 196, a = r() * Math.PI, L = 16 + r() * 18, W = 6 + r() * 6;
      if (Math.hypot(x - 128, y - 128) > 112) continue;
      g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = cols[Math.floor(r() * cols.length)];
      g.beginPath(); g.ellipse(0, 0, L, W, 0, 0, Math.PI * 2); g.fill();
      g.strokeStyle = 'rgba(20,40,15,.35)'; g.lineWidth = 1; g.beginPath(); g.moveTo(-L, 0); g.lineTo(L, 0); g.stroke(); g.restore();
    }
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t;
  }
  function trees() {
    const W = res().W, tex = leafTex();
    const mt = new T.MeshStandardMaterial({ map: tex, alphaTest: 0.45, side: T.DoubleSide, roughness: 0.85, metalness: 0 });
    const depth = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, map: tex, alphaTest: 0.45, side: T.DoubleSide });
    const bark = new T.MeshStandardMaterial({ color: '#5B4636', roughness: 0.95 });
    const groups = [];
    scene.traverse((grp) => { if (grp.isGroup && grp.userData && grp.userData.kind === 'block') groups.push(grp); });
    for (const grp of groups) {
      const w = W.by.get(grp.userData.id);
      if (!w || w.shape !== 'tree') continue;
      const tr = RP.plan.treeOf(w.b, w.h);
      if (tr.form === 'palm') continue;
      grp.traverse((x) => { if (x.isMesh && x.material && x.material.color && x.material.color.g > x.material.color.r * 1.25 && x.material.color.g > x.material.color.b * 1.25) { x.visible = false; later(() => { x.visible = true; }); } });
      const cx = w.c[0] / 1000, cz = -w.c[1] / 1000, base = (w.z0 + tr.trunk) / 1000, R = tr.R / 1000, H = tr.crownH / 1000;
      let n = 9001 + w.id.length * 97; const rnd = () => { n = (Math.imul(n, 1664525) + 1013904223) >>> 0; return n / 4294967296; };
      const pos = [], nor = [], uv = [], count = Math.round(Math.min(1400, 220 + R * R * H * 26) * (tr.op < 0.6 ? 0.55 : 1)), midY = base + H * 0.5;
      for (let k = 0; k < count; k++) {
        const q = 0.06 + 0.88 * rnd(), rr = R * tr.F.r(q), a = rnd() * Math.PI * 2, d = rr * Math.pow(rnd(), 0.35) * 0.98;
        const px = cx + Math.cos(a) * d, py = base + q * H + (rnd() - 0.5) * 0.25, pz = cz + Math.sin(a) * d;
        let ox = px - cx, oy = (py - midY) * (R / Math.max(0.3, H / 2)) + 0.35 * R, oz = pz - cz;
        const ol = Math.hypot(ox, oy, oz) || 1; ox /= ol; oy /= ol; oz /= ol;
        const s2 = (0.42 + rnd() * 0.36) * Math.max(0.8, Math.min(1.4, R / 2.2));
        const u = new T.Vector3(rnd() - 0.5, rnd() - 0.5, rnd() - 0.5).normalize(), v = new T.Vector3(rnd() - 0.5, rnd() - 0.5, rnd() - 0.5);
        v.sub(u.clone().multiplyScalar(v.dot(u))).normalize();
        const P = (i, j) => [px + (u.x * i + v.x * j) * s2 / 2, py + (u.y * i + v.y * j) * s2 / 2, pz + (u.z * i + v.z * j) * s2 / 2];
        const A1 = P(-1, -1), B = P(1, -1), C = P(1, 1), D = P(-1, 1);
        for (const Q of [A1, B, C, A1, C, D]) { pos.push(Q[0], Q[1], Q[2]); nor.push(ox, oy, oz); }
        uv.push(0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1);
      }
      const geo = new T.BufferGeometry();
      geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
      const mesh = new T.Mesh(geo, mt); mesh.castShadow = true; mesh.receiveShadow = true; mesh.customDepthMaterial = depth;
      const all = new T.Group(); all.add(mesh);
      for (let k = 0; k < 5; k++) {
        const a = (k / 5) * Math.PI * 2 + rnd(), L = R * (0.55 + 0.3 * rnd()), up = H * (0.25 + 0.3 * rnd());
        const c = new T.CylinderGeometry(0.03, 0.07, Math.hypot(L, up), 6);
        c.translate(0, Math.hypot(L, up) / 2, 0); c.rotateZ(-Math.atan2(L, up)); c.rotateY(a); c.translate(cx, base + H * 0.05, cz);
        const b = new T.Mesh(c, bark); b.castShadow = true; all.add(b);
      }
      grp.add(all); later(() => grp.remove(all));
    }
  }
  let studioBg = null;
  /* studio: the site as a model on a slab with rounded corners, a soft background, no fog */
  function studio() {
    scene.traverse((x) => {
      const big = x.isMesh && x.geometry && x.geometry.parameters && x.geometry.parameters.width === 1200;
      const dome = x.isMesh && x.material && x.material.side === T.BackSide && x.material.vertexColors;
      if (big || dome) { const v = x.visible; x.visible = false; later(() => { x.visible = v; }); }
    });
    const fog = scene.fog, bg = scene.background;
    const c = document.createElement('canvas'); c.width = 8; c.height = 512;
    const g = c.getContext('2d'), gr = g.createLinearGradient(0, 0, 0, 512);
    gr.addColorStop(0, '#F5F6F7'); gr.addColorStop(0.55, '#E9ECEE'); gr.addColorStop(1, '#D7DCE0');
    g.fillStyle = gr; g.fillRect(0, 0, 8, 512);
    const tex = new T.CanvasTexture(c); tex.colorSpace = T.SRGBColorSpace;
    studioBg = tex;
    later(() => { scene.fog = fog; scene.background = bg; studioBg = null; });
    const W = res().W, bb = W.bb, m = 3200, r = 1.8;
    const x0 = (bb[0] - m) / 1000, x1 = (bb[2] + m) / 1000, y0 = (bb[1] - m) / 1000, y1 = (bb[3] + m) / 1000;
    const s = new T.Shape();
    s.moveTo(x0 + r, y0); s.lineTo(x1 - r, y0); s.quadraticCurveTo(x1, y0, x1, y0 + r); s.lineTo(x1, y1 - r); s.quadraticCurveTo(x1, y1, x1 - r, y1);
    s.lineTo(x0 + r, y1); s.quadraticCurveTo(x0, y1, x0, y1 - r); s.lineTo(x0, y0 + r); s.quadraticCurveTo(x0, y0, x0 + r, y0);
    const geo = new T.ExtrudeGeometry(s, { depth: 0.7, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.05, bevelSegments: 3, curveSegments: 12 });
    geo.rotateX(-Math.PI / 2); geo.translate(0, -0.752, 0);
    const top = new T.MeshStandardMaterial({ color: '#E6E2DA', roughness: 0.95 }), side = new T.MeshStandardMaterial({ color: '#B9B1A4', roughness: 0.9 });
    const slab = new T.Mesh(geo, [top, side]); slab.receiveShadow = true;
    // a soft shadow under the slab, on the floor it stands on
    const sc = document.createElement('canvas'); sc.width = 256; sc.height = 256;
    const sg = sc.getContext('2d'), rg = sg.createRadialGradient(128, 128, 30, 128, 128, 128);
    rg.addColorStop(0, 'rgba(40,40,40,.55)'); rg.addColorStop(0.6, 'rgba(40,40,40,.22)'); rg.addColorStop(1, 'rgba(40,40,40,0)');
    sg.fillStyle = rg; sg.fillRect(0, 0, 256, 256);
    const shTex = new T.CanvasTexture(sc);
    const sp = new T.Mesh(new T.PlaneGeometry((x1 - x0) * 1.35, (y1 - y0) * 1.35), new T.MeshBasicMaterial({ map: shTex, transparent: true, depthWrite: false }));
    sp.rotation.x = -Math.PI / 2; sp.position.set((x0 + x1) / 2, -0.83, -(y0 + y1) / 2);
    const grp = new T.Group(); grp.add(slab, sp); scene.add(grp); later(() => scene.remove(grp));
  }
  /* massing: everything round our house in one quiet white, like an architect's model; trees stay green */
  function massing() {
    const W = res().W;
    const white = new T.MeshStandardMaterial({ color: '#EFECE7', roughness: 0.92 });
    const grey = new T.MeshStandardMaterial({ color: '#C4C7CB', roughness: 0.55 });
    scene.traverse((x) => {
      if (!x.isMesh || !x.userData || x.userData.kind !== 'block') return;
      const w = W.by.get(x.userData.id);
      if (!w || w.own || w.shape === 'tree' || !x.visible) return;
      const m0 = x.material;
      const pick = (m) => { if (m.transparent && m.opacity < 0.95) return m; const c = m.color || new T.Color(1, 1, 1), lum = 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b; return lum < 0.12 ? grey : white; };
      x.material = Array.isArray(m0) ? m0.map(pick) : pick(m0);
      later(() => { x.material = m0; });
    });
  }
  /* thin edge lines, as an architect draws */
  function edges() {
    const W = res().W, made = [];
    scene.traverse((x) => {
      if (!x.isMesh || !x.visible || !x.userData || (x.userData.kind !== 'block') || !x.geometry || !x.geometry.attributes.position) return;
      const w = W.by.get(x.userData.id);
      if (!w || w.shape === 'tree' || x.geometry.attributes.position.count > 60000) return;
      const m0 = x.material; if (!Array.isArray(m0) && m0.transparent && m0.opacity < 0.95) return;
      made.push([x, w]);
    });
    for (const [x, w] of made) {
      const e = new T.LineSegments(new T.EdgesGeometry(x.geometry, 30), new T.LineBasicMaterial({ color: w.own ? '#2E3338' : '#7E848B', transparent: true, opacity: w.own ? 0.42 : 0.5 }));
      e.raycast = () => {};
      x.add(e); later(() => x.remove(e));
    }
  }
  /* the sun's path over the roof: 21 June, 21 March and 21 December, the hours marked, the sun now, the compass */
  let marks = [];
  function sunpath(hourNow, day) {
    const W = res().W, loc = A.S.location, faces = W.faces, h0 = house();
    const c = h0.c, z = h0.z1, bb = h0.bb || G.bbox(h0.poly);
    const R = Math.max(bb[2] - bb[0], bb[3] - bb[1]) * 0.95;
    const grp = new T.Group();
    const days = [['06-21', '#F7C548', '21 Jun'], ['03-21', '#F2A33A', '21 Mar, 21 Sep'], ['12-21', '#E8762B', '21 Dec']];
    for (const [d, col, name] of days) {
      const pts = [];
      for (let h = 4; h <= 20; h += 0.1) { const p = SH.sunAt(loc, faces, d, h); if (p.el > 0.3) pts.push(V(c[0] + R * p.s[0], c[1] + R * p.s[1], z + R * p.s[2])); }
      if (pts.length < 3) continue;
      const curve = new T.CatmullRomCurve3(pts);
      grp.add(new T.Mesh(new T.TubeGeometry(curve, 160, 0.045, 8, false), new T.MeshBasicMaterial({ color: col })));
      for (let h = 6; h <= 18; h++) {
        const p = SH.sunAt(loc, faces, d, h); if (p.el < 2) continue;
        const q = V(c[0] + R * p.s[0], c[1] + R * p.s[1], z + R * p.s[2]);
        const dot = new T.Mesh(new T.SphereGeometry(0.11, 14, 10), new T.MeshBasicMaterial({ color: '#FFFFFF' })); dot.position.copy(q); grp.add(dot);
        if (d === day && (h === 9 || h === 15)) marks.push({ p: q.clone(), text: (h > 12 ? h - 12 : h) + (h >= 12 ? ' pm' : ' am'), kind: 'hour' });
      }
      const mid = SH.sunAt(loc, faces, d, 12);
      marks.push({ p: V(c[0] + R * mid.s[0], c[1] + R * mid.s[1], z + R * mid.s[2] + 300), text: name, kind: 'day', col });
    }
    // the sun now
    const sNow = SH.sunAt(loc, faces, day, hourNow);
    const qs = V(c[0] + R * sNow.s[0], c[1] + R * sNow.s[1], z + R * sNow.s[2]);
    const ball = new T.Mesh(new T.SphereGeometry(0.42, 24, 16), new T.MeshBasicMaterial({ color: '#FFD15C' })); ball.position.copy(qs); grp.add(ball);
    const halo = new T.Mesh(new T.SphereGeometry(0.85, 24, 16), new T.MeshBasicMaterial({ color: '#FFE9A8', transparent: true, opacity: 0.35, depthWrite: false })); halo.position.copy(qs); grp.add(halo);
    // the ring on the roof's level and the four directions
    const ring = [];
    for (let a = 0; a <= 360; a += 4) { const v = SH.vec(a, 0, faces); ring.push(V(c[0] + R * v[0], c[1] + R * v[1], z + 20)); }
    grp.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(ring, true), 200, 0.025, 6, true), new T.MeshBasicMaterial({ color: '#6B7280', transparent: true, opacity: 0.7 })));
    for (const [a, t] of [[0, 'N'], [90, 'E'], [180, 'S'], [270, 'W']]) {
      const v = SH.vec(a, 0, faces);
      marks.push({ p: V(c[0] + R * 1.06 * v[0], c[1] + R * 1.06 * v[1], z + 20), text: t, kind: 'compass' });
    }
    scene.add(grp); later(() => scene.remove(grp));
  }
  /* the roof's sun map: the share of the year's direct sun on each spot of our roof, without our panels */
  let legend = false;
  let ch0 = {}, sunWarm = false;
  function sunmap() {
    const W = res().W, loc = A.S.location, h0 = house(), roof = h0.inner || h0.poly, z = h0.z1;
    const bb = G.bbox(roof), step = 200;
    const nx = Math.ceil((bb[2] - bb[0]) / step), ny = Math.ceil((bb[3] - bb[1]) / step);
    const cs = SH.casters(W, [], {}).filter((k) => k.z1 > z + 5);
    const ts = SH.times(loc, 'year').map((t) => ({ w: t.dni * Math.max(0, Math.sin(t.p.el * Math.PI / 180)), s: SH.vec(t.p.az, t.p.el, W.faces) })).filter((t) => t.w > 0);
    const others = W.list.filter((x) => x !== h0 && !x.b.att && x.poly && Math.abs(x.z0 - z) < 60 && x.z1 > z + 10);
    const val = new Float32Array(nx * ny).fill(-1);
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      const x = bb[0] + (i + 0.5) * step, y = bb[1] + (j + 0.5) * step;
      if (!G.inPoly(roof, x, y) || others.some((o) => G.inPoly(o.poly, x, y))) continue;
      const P = [x, y, z + (ch0.mapAt || 20)];
      let lit = 0, tot = 0;
      for (const t of ts) {
        let keep = 1;
        for (const k of cs) { if (SH.hits(P, t.s, k)) { if (k.op == null || k.op >= 1) { keep = 0; break; } keep *= 1 - k.op; } }
        lit += t.w * keep; tot += t.w;
      }
      val[j * nx + i] = tot ? lit / tot : 1;
    }
    const ramp = [[0.40, [45, 27, 78]], [0.60, [120, 40, 110]], [0.75, [200, 60, 80]], [0.85, [236, 110, 46]], [0.93, [249, 178, 51]], [1.0, [255, 236, 150]]];
    const col = (v) => { if (v <= ramp[0][0]) return ramp[0][1]; for (let k = 1; k < ramp.length; k++) if (v <= ramp[k][0]) { const [a0, c0] = ramp[k - 1], [a1, c1] = ramp[k], f = (v - a0) / (a1 - a0); return c0.map((q, n) => Math.round(q + (c1[n] - q) * f)); } return ramp[ramp.length - 1][1]; };
    const cv = document.createElement('canvas'); cv.width = nx; cv.height = ny;
    const g = cv.getContext('2d'), im = g.createImageData(nx, ny);
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      const v = val[j * nx + i], o = ((ny - 1 - j) * nx + i) * 4;
      if (v < 0) continue;
      const c = col(v); im.data[o] = c[0]; im.data[o + 1] = c[1]; im.data[o + 2] = c[2]; im.data[o + 3] = 235;
    }
    g.putImageData(im, 0, 0);
    const tex = new T.CanvasTexture(cv); tex.colorSpace = T.SRGBColorSpace; tex.magFilter = T.LinearFilter;
    const w = (bb[2] - bb[0]) / 1000, hh = (bb[3] - bb[1]) / 1000;
    const pl = new T.Mesh(new T.PlaneGeometry(nx * step / 1000, ny * step / 1000), new T.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -6 }));
    pl.rotation.x = -Math.PI / 2; pl.position.set((bb[0] + nx * step / 2) / 1000, (z + 8) / 1000, -(bb[1] + ny * step / 2) / 1000);
    pl.renderOrder = 4;
    const grp = new T.Group(); grp.add(pl);
    // our tables: hidden, their outline drawn
    scene.traverse((x) => { if (x.isMesh && x.userData && x.userData.kind === 'table') { const v = x.visible; x.visible = false; later(() => { x.visible = v; }); } });
    for (const tb of res().ours) {
      const f = tb.foot;
      const pts = f.map((p) => V(p[0], p[1], tb.base + 40));
      grp.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts, true, 'catmullrom', 0), 64, 0.035, 6, true), new T.MeshBasicMaterial({ color: '#FFFFFF' })));
      const cc = f.reduce((a, p) => [a[0] + p[0] / f.length, a[1] + p[1] / f.length], [0, 0]);
      marks.push({ p: V(cc[0], cc[1], tb.base + 60), text: tb.name + ' · ' + (tb.size ? RP.kit.setName(tb.size).replace(/ \(.*\)/, '') : tb.count + ' panels'), kind: 'table' });
    }
    scene.add(grp); later(() => scene.remove(grp));
    legend = true; later(() => { legend = false; });
  }
  /* the callouts of a picture: our roof, the tables, the mumty, the tank, the neighbours, trees and towers */
  function callouts() {
    const W = res().W, h0 = house();
    const roof = h0.inner || h0.poly;
    const len = (i) => Math.round(G.edge(roof, i).len / 10) * 10;
    marks.push({ p: V(h0.c[0], h0.c[1], h0.z1 + 50), text: 'Your roof · ' + len(0).toLocaleString('en-IN') + ' × ' + len(1).toLocaleString('en-IN') + ' mm inside', kind: 'ours' });
    for (const tb of res().ours) {
      const f = tb.foot, cc = f.reduce((a, p) => [a[0] + p[0] / f.length, a[1] + p[1] / f.length], [0, 0]);
      const top = Math.max(...tb.panels.flatMap((p) => p.corners.map((q) => q[2])));
      marks.push({ p: V(cc[0], cc[1], top), text: tb.name + ' · ' + tb.count + ' panels', kind: 'ours' });
    }
    for (const w of W.list) {
      if (!w.b || w.b.att) continue;
      const k = w.b.kind;
      const up = (w.z1 - w.z0) / 1000;
      let t = null;
      if (k === 'mumty') t = 'Mumty · ' + up.toFixed(1) + ' m';
      else if (k === 'tank' || k === 'stand') t = 'Water tank';
      else if (k === 'neighbour') t = 'Neighbour · ' + (w.z1 / 1000).toFixed(1) + ' m high';
      else if (k === 'tree') t = 'Tree · ' + (w.z1 / 1000).toFixed(1) + ' m';
      else if (k === 'tower') t = 'Mobile tower · ' + Math.round(w.z1 / 1000) + ' m';
      if (t) marks.push({ p: V(w.c[0], w.c[1], w.z1), text: t, kind: w.own ? 'ours' : 'around' });
    }
  }
  function drawMarks(ctx, cam, w, h) {
    const placed = [];
    ctx.textBaseline = 'middle';
    const rc = new T.Raycaster(), eye = cam.getWorldPosition(new T.Vector3());
    const hidden = (p) => {
      const d = p.clone().sub(eye), dist = d.length();
      rc.set(eye, d.normalize()); rc.far = dist - 0.3; rc.near = 0.1;
      return rc.intersectObjects(scene.children, true).some((hh) => hh.object.visible && hh.object.isMesh && hh.object.material && !(hh.object.material.transparent && hh.object.material.opacity < 0.7) && !hh.object.material.alphaTest);
    };
    for (const m of marks) {
      const v = m.p.clone().project(cam);
      if ((m.kind === 'ours' || m.kind === 'around' || m.kind === 'table') && hidden(m.p)) continue;
      if (v.z > 1 || v.x < -1.1 || v.x > 1.1 || v.y < -1.1 || v.y > 1.1) continue;
      const x = (v.x + 1) / 2 * w, y = (1 - v.y) / 2 * h;
      if (m.kind === 'compass') {
        ctx.font = '700 22px Inter, sans-serif';
        ctx.fillStyle = 'rgba(255,255,255,.92)'; ctx.beginPath(); ctx.arc(x, y, 17, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = 'rgba(31,41,55,.25)'; ctx.lineWidth = 1; ctx.stroke();
        ctx.fillStyle = m.text === 'N' ? '#C2410C' : '#1F2937'; ctx.textAlign = 'center'; ctx.fillText(m.text, x, y + 1); ctx.textAlign = 'left';
        continue;
      }
      if (m.kind === 'hour' || m.kind === 'day') {
        ctx.font = (m.kind === 'day' ? '700 19px' : '600 17px') + ' Inter, sans-serif';
        const tw = ctx.measureText(m.text).width;
        ctx.fillStyle = m.kind === 'day' ? m.col : 'rgba(31,41,55,.78)';
        ctx.beginPath(); ctx.roundRect(x + 10, y - 14, tw + 18, 28, 14); ctx.fill();
        ctx.fillStyle = '#FFFFFF'; ctx.fillText(m.text, x + 19, y + 1);
        continue;
      }
      // a pill with a leader line
      ctx.font = '600 19px Inter, sans-serif';
      const tw = ctx.measureText(m.text).width, pw = tw + 40, ph = 36;
      let px = x + 26, py = y - 70;
      if (px + pw > w - 10) px = x - 26 - pw;
      if (py < 10) py = y + 34;
      for (let k = 0; k < 8 && placed.some((r) => !(px + pw < r[0] || px > r[0] + r[2] || py + ph < r[1] || py > r[1] + r[3])); k++) py += ph + 6;
      placed.push([px, py, pw, ph]);
      ctx.strokeStyle = 'rgba(31,41,55,.55)'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(px + (px > x ? 0 : pw), py + ph / 2); ctx.stroke();
      ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.arc(x, y, 4.5, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = 'rgba(31,41,55,.7)'; ctx.stroke();
      ctx.shadowColor = 'rgba(0,0,0,.18)'; ctx.shadowBlur = 10; ctx.shadowOffsetY = 3;
      ctx.fillStyle = 'rgba(255,255,255,.96)'; ctx.beginPath(); ctx.roundRect(px, py, pw, ph, ph / 2); ctx.fill();
      ctx.shadowColor = 'transparent';
      ctx.fillStyle = m.kind === 'ours' ? '#2E7D32' : m.kind === 'table' ? '#2E7D32' : '#9CA3AF';
      ctx.beginPath(); ctx.arc(px + 17, py + ph / 2, 5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#1F2937'; ctx.fillText(m.text, px + 29, py + ph / 2 + 1);
    }
    if (legend) {
      const lx = 24, ly = h - 70, lw = 380;
      ctx.fillStyle = 'rgba(255,255,255,.95)'; ctx.beginPath(); ctx.roundRect(lx - 12, ly - 34, lw + 24, 80, 12); ctx.fill();
      ctx.font = '700 17px Inter, sans-serif'; ctx.fillStyle = '#1F2937'; ctx.fillText('Direct sun over a year, 2 m above the roof', lx, ly - 16);
      const gr = ctx.createLinearGradient(lx, 0, lx + lw, 0);
      [[0, 'rgb(45,27,78)'], [0.33, 'rgb(120,40,110)'], [0.55, 'rgb(200,60,80)'], [0.75, 'rgb(236,110,46)'], [0.88, 'rgb(249,178,51)'], [1, 'rgb(255,236,150)']].forEach(([o, c]) => gr.addColorStop(o, c));
      ctx.fillStyle = gr; ctx.fillRect(lx, ly, lw, 12);
      ctx.font = '500 15px Inter, sans-serif'; ctx.fillStyle = '#4B5563';
      ctx.fillText('40% or less', lx, ly + 28); ctx.textAlign = 'right'; ctx.fillText('100%', lx + lw, ly + 28); ctx.textAlign = 'left';
    }
  }
  const poses = {};
  function pose(view, aspect) {
    const key = view + ':' + aspect.toFixed(3);
    if (!poses[key]) poses[key] = pose0(view, aspect);
    return poses[key];
  }
  function pose0(view, aspect) {
    const r = res(), g0 = r.ours.find((k) => k.kg) || r.ours[0];
    if (view === 'hero') return VW.best(r, { aspect, margin: 0.05 });
    if (view === 'model') return VW.best(r, { aspect, margin: 0.16, pitch: 0.92 });
    const yaw = (pose('hero', aspect) || {}).yaw;
    if (view === 'diorama') { const bb = r.W.bb, m = 3400; return VW.best(r, { aspect, margin: 0.02, pitch: 0.72, yaws: [yaw], box: [bb[0] - m, bb[1] - m, -800, bb[2] + m, bb[3] + m, Math.max(...r.W.list.map((w) => w.z1 || 0))] }); }
    if (view === 'pathview') { const h0 = house(), bb = G.bbox(h0.poly), R = Math.max(bb[2] - bb[0], bb[3] - bb[1]) * 0.95, c = h0.c; return VW.best(r, { aspect, margin: 0.03, pitch: 0.6, yaws: [yaw], box: [c[0] - R, c[1] - R, h0.z1, c[0] + R, c[1] + R, h0.z1 + R * 0.9] }); }
    if (view === 'near2') { const h0 = house(), bb = G.bbox(h0.poly); return VW.best(r, { aspect, margin: 0.03, pitch: 0.7, yaws: [yaw], box: [bb[0] - 600, bb[1] - 600, h0.z0, bb[2] + 600, bb[3] + 600, h0.z1 + 3200] }); }
    if (view === 'hero') return VW.best(r, { aspect, margin: 0.05 });
    if (view === 'heroClose') return VW.best(r, { aspect, margin: 0.02, box: VW.box(r, { tables: true, pad: 3500 }) });
    if (view === 'near') return VW.best(r, { box: VW.box(r, { tables: true, pad: 700 }), table: g0, pitch: 0.5, aspect, margin: 0.05 });
    if (view === 'low') return VW.best(r, { aspect, margin: 0.05, pitch: 0.42 });
    if (view === 'wide') return VW.best(r, { aspect, margin: 0.18, pitch: 0.62 });
    if (view === 'top') { const h0 = house(), bb = G.bbox(h0.poly); return VW.best(r, { aspect, margin: 0.06, pitch: 1.5, box: [bb[0], bb[1], h0.z1, bb[2], bb[3], h0.z1 + 100] }); }
    return null;
  }
  L2.shot = function (view, hour, ch, w, h) {
    ch = ch || {}; w = w || 1100; h = h || 700;
    const saved = CAM.state(), pr = renderer.getPixelRatio(), cam = SC.camera, aspect = cam.aspect, k = 2;
    marks = []; legend = false;
    const sc0 = sun.color.clone(), hc0 = hemi.color.clone(), si0 = sun.intensity, hi0 = hemi.intensity;
    let data = null;
    try {
      panels(ch);
      if (ch.under) underShade();
      if (ch.trees) trees();
      if (ch.studio) studio();
      if (ch.massing) massing();
      if (ch.edges) edges();
      ch0 = ch;
      if (ch.sunmap) sunmap();
      if (ch.bare) scene.traverse((x) => { if (x.isMesh && x.userData && x.userData.kind === 'table' && x.visible) { x.visible = false; later(() => { x.visible = true; }); } });
      if (ch.warm) { sunWarm = true; }
      if (ch.sunpath) sunpath(hour, '12-21');
      if (ch.labels) callouts();
      renderer.setPixelRatio(1); renderer.setSize(w * k, h * k, false);
      cam.aspect = w / h; cam.updateProjectionMatrix();
      SC.shotMode(true);
      SC.setSun(SH.sunAt(A.S.location, res().W.faces, ch.day || '12-21', hour));
      if (ch.light) { sun.intensity *= 1.2; hemi.intensity *= 0.74; }
      if (ch.warm) { sun.color.set('#FFE3BD'); sun.intensity *= 1.05; hemi.color.set('#E3ECFA'); }
      if (ch.studio) { hemi.intensity *= 1.05; if (studioBg) { scene.background = studioBg; scene.fog = new T.Fog(0xffffff, 1e5, 2e5); } }
      CAM.go(pose(view, w / h), { now: true, keepOut: false });
      cam.updateMatrixWorld(true);
      const looks = [];
      if (ch.ao) scene.traverse((x) => { if (x.isMesh && x.userData && x.userData.look && x.visible) { x.visible = false; looks.push(x); } });
      if (ch.ao) {
        const comp = new LAB.EffectComposer(renderer);
        comp.setPixelRatio(1); comp.setSize(w * k, h * k);
        comp.addPass(new LAB.RenderPass(scene, cam));
        const ao = new LAB.GTAOPass(scene, cam, w * k, h * k);
        ao.output = LAB.GTAOPass.OUTPUT.Default; ao.blendIntensity = 1;
        ao.updateGtaoMaterial({ radius: 1.0, distanceExponent: 1.4, thickness: 1.0, scale: 1.0, samples: 16, distanceFallOff: 1.0 });
        ao.updatePdMaterial({ lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 6, rings: 2, samples: 16 });
        comp.addPass(ao); comp.addPass(new LAB.OutputPass());
        comp.render();
      } else renderer.render(scene, cam);
      for (const x of looks) x.visible = true;
      const out = document.createElement('canvas'); out.width = w; out.height = h;
      const c2 = out.getContext('2d'); c2.imageSmoothingEnabled = true; c2.imageSmoothingQuality = 'high';
      c2.drawImage(renderer.domElement, 0, 0, w * k, h * k, 0, 0, w, h);
      if (marks.length || legend) drawMarks(c2, cam, w, h);
      data = out.toDataURL('image/jpeg', 0.92);
    } finally {
      while (undo.length) { try { undo.pop()(); } catch (e) { console.error(e); } }
      sun.color.copy(sc0); hemi.color.copy(hc0); sun.intensity = si0; hemi.intensity = hi0;
      SC.shotMode(false);
      renderer.setPixelRatio(pr); cam.aspect = aspect; SC.resize();
      CAM.setState(saved);
    }
    return data;
  };
  L2.ready = () => !!(A.state.res && A.state.res.ours && A.state.res.ours.length);
})();

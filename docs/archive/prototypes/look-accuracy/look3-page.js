/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved.
   Developed by Shravan Chaudhary for ST Green Energy, Agra. Proprietary software:
   not for copying or redistribution without his written permission. */
/* Look trials of the third look paper (docs/look-real-proposal.md, 12 Dec 2026), run on the app's own page from outside
   the app (not part of it). L3.shot(spec) gives { data: a JPEG, ms }.
   - modules: each panel as it is made (frame section with mitred corners, glass over cells at true size, the back with
     the gaps lit, three junction boxes with their leads, a label);
   - gather (spec.N > 1): the picture drawn N times and averaged in a float picture: the sun from another point of its
     disc, the sky light from another point of the sky with a shadow of its own, the picture shifted by a part of a
     pixel, the lens moved on its disc (spec.lens); the shadow boxes fitted to what the picture shows;
   - the site as a model (studio, massing, edges, trees), the neighbours as outlines (ghost), no windows on them (nowin);
   - parallel views (axon, ortho with a cut), dimension lines, filled cuts, callouts, a north arrow; the parts of a
     table lifted apart (explode); the sun's path (sunpath), kept from the second paper.
   The true steel sections are 6.13.1's own (serve that commit, d8f8d39, on the port given to run-look3.cjs). */
/* 13 Dec 2026, for the fourth paper (docs/best-of-proposal.md), nothing of the above changed:
   - calm (ch.calm, 0 to 1): the buildings round ours pale and plain, their panels a quiet blue grey;
   - air (ch.air): a pale ground that runs into a soft sky without a line; lift (ch.lift): light thrown up by the
     sunlit floor, taken as even; ground (ch.ground): the ground's colour alone;
   - sunmap (ch.sunmap, mm above the roof): the year's direct sun on every spot of our roof, our tables as outlines;
   - the worker where the spec says (ch.personAt: x, y, the way he faces; ch.personHow), coloured as the app draws him;
   - the view hero2: the app's best view with a pitch and a box of its own. */
(function () {
  const RP = window.RP, T = window.THREE, SC = RP.scene, CAM = RP.cam, VW = RP.views, A = RP.app, SH = RP.shade, G = RP.geo;
  const { renderer, scene } = SC.three;
  const L3 = (window.L3 = {});
  let sun = null, hemi = null;
  scene.traverse((x) => { if (x.isDirectionalLight) sun = x; if (x.isHemisphereLight) hemi = x; });
  const V = (x, y, z) => new T.Vector3(x / 1000, (z || 0) / 1000, -y / 1000);
  /* the sky's light comes as a second directional light, a new direction each frame: it must light and shade, but not
     glint (the sky's reflection is the environment's): its specular part is dropped in the shader */
  (function () {
    const a = 'RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );';
    const src = T.ShaderChunk && T.ShaderChunk.lights_fragment_begin;
    if (!src || T.ShaderChunk.__sky) return;
    const i0 = src.indexOf('NUM_DIR_LIGHTS > 0'), i1 = src.indexOf(a, i0);
    if (i0 < 0 || i1 < 0) { console.error('L3: the light chunk was not patched'); L3.patch = false; return; }
    const b = '#if UNROLLED_LOOP_INDEX == 1\n{ vec3 ds0 = reflectedLight.directSpecular;\n#ifdef USE_CLEARCOAT\nvec3 cs0 = clearcoatSpecularDirect;\n#endif\n' + a + '\nreflectedLight.directSpecular = ds0;\n#ifdef USE_CLEARCOAT\nclearcoatSpecularDirect = cs0;\n#endif\n}\n#else\n' + a + '\n#endif';
    T.ShaderChunk.lights_fragment_begin = src.slice(0, i1) + b + src.slice(i1 + a.length);
    T.ShaderChunk.__sky = true; L3.patch = true;
  })();
  const res = () => A.state.res;
  const undo = [];
  const later = (f) => undo.push(f);
  const house = () => res().W.list.find((w) => w.own && w.b && w.b.kind === 'house');
  const fmt = (v) => Math.round(v).toLocaleString('en-IN');
  const feet = (v) => (RP.units && RP.units.ft ? RP.units.ft(Math.round(v)) : '');

  /* ---------- the module as it is made: cells under glass, an aluminium frame, the back, the junction boxes ---------- */
  function cellTex(look, back) {
    const W = 1024, H = 2048, c = document.createElement('canvas'); c.width = W; c.height = H;
    const g = c.getContext('2d'), rear = look.rear || 'glass', rows = look.rows || 24, cols = 6;
    const mx = W / 1112, my = H / 2256;                       // the glass inside the frame's lip, 1,112 x 2,256 mm
    const gap = 2, mid = 14, ex = 5, ey = 7;
    const cw = (1112 - 2 * ex - (cols - 1) * gap) / cols, ch = (2256 - 2 * ey - (rows - 2) * gap - mid) / rows;
    const between = back ? (rear === 'white' ? '#ECEDE9' : rear === 'black' ? '#1B1D21' : '#B9C4CF') : (rear === 'white' ? '#D9DEE3' : rear === 'black' ? '#14161A' : '#3A4149');
    g.fillStyle = between; g.fillRect(0, 0, W, H);
    let n = 77; const rnd = () => { n = (Math.imul(n, 1664525) + 1013904223) >>> 0; return n / 4294967296; };
    const solid = back && rear !== 'glass';
    if (!solid) for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
      const x = (ex + i * (cw + gap)) * mx, y = (ey + j * (ch + gap) + (j >= rows / 2 ? mid - gap : 0)) * my, w = cw * mx, h = ch * my;
      const k = (rnd() - 0.5) * 7;
      const col = (r, gg, b) => 'rgb(' + Math.round(r + k) + ',' + Math.round(gg + k) + ',' + Math.round(b + k * 1.4) + ')';
      const gr = g.createLinearGradient(x, y, x + w, y + h);
      if (back) { gr.addColorStop(0, col(66, 76, 92)); gr.addColorStop(1, col(54, 63, 78)); } else { gr.addColorStop(0, col(17, 27, 48)); gr.addColorStop(1, col(10, 17, 33)); }
      g.fillStyle = gr; g.fillRect(x, y, w, h);
      g.fillStyle = back ? 'rgba(190,200,214,.30)' : 'rgba(170,186,210,.12)';
      for (let q = 0; q < 16; q++) g.fillRect(x + (w * (q + 0.5)) / 16 - 0.5, y, 1, h);
    }
    if (!solid) {
      // the ribbons that join the two halves, across the middle
      g.fillStyle = back ? 'rgba(205,212,222,.7)' : 'rgba(176,186,200,.42)';
      const ym = (ey + (rows / 2) * (ch + gap) - gap + mid / 2) * my;
      g.fillRect(ex * mx, ym - 0.9, (1112 - 2 * ex) * mx, 1.8);
    }
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 16; t.generateMipmaps = true; return t;
  }
  function gapMask(look) {
    // from under a glass-glass module the gaps between the cells let the sky through
    const W = 512, H = 1024, c = document.createElement('canvas'); c.width = W; c.height = H;
    const g = c.getContext('2d'), rows = look.rows || 24, cols = 6, mx = W / 1112, my = H / 2256, gap = 2, mid = 14, ex = 5, ey = 7;
    const cw = (1112 - 2 * ex - (cols - 1) * gap) / cols, ch = (2256 - 2 * ey - (rows - 2) * gap - mid) / rows;
    g.fillStyle = '#FFFFFF'; g.fillRect(0, 0, W, H); g.fillStyle = '#000000';
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) g.fillRect((ex + i * (cw + gap)) * mx - 0.2, (ey + j * (ch + gap) + (j >= rows / 2 ? mid - gap : 0)) * my - 0.2, cw * mx + 0.4, ch * my + 0.4);
    const t = new T.CanvasTexture(c); t.anisotropy = 8; return t;
  }
  function labelTex() {
    const c = document.createElement('canvas'); c.width = 256; c.height = 160; const g = c.getContext('2d');
    g.fillStyle = '#F4F4F1'; g.fillRect(0, 0, 256, 160); g.fillStyle = '#2B2F36'; g.fillRect(10, 10, 236, 22);
    g.fillStyle = '#8A9099'; for (let i = 0; i < 7; i++) g.fillRect(10, 44 + i * 13, 150 - (i % 3) * 22, 5);
    g.fillStyle = '#2B2F36'; for (let i = 0; i < 22; i++) g.fillRect(176 + i * 3, 46, i % 3 ? 1 : 2, 60);
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t;
  }
  let ENV = null;
  function modules() {
    const r = res(), plan = A.state.plan;
    const groups = [];
    scene.traverse((x) => { if (x.isGroup && x.userData && x.userData.kind === 'table') groups.push(x); });
    const texs = {};
    for (const grp of groups) {
      const g = r.tables.find((t) => t.id === grp.userData.id);
      if (!g) continue;
      const sl = (plan && plan.solar) || {};
      let look = g.ours && RP.kit.lookOf ? RP.kit.lookOf(RP.kit.panelById(A.S && A.S.panels, sl.panel) || { id: sl.panel, L: sl.L, W: sl.W }) : null;
      look = Object.assign({ frame: 'silver', rear: g.ours ? 'glass' : 'white', cells: 'topcon', rows: g.pl < 2330 ? 24 : 22 }, look || {});
      if (!g.ours) look.rear = 'white';
      const key = [look.frame, look.rear, look.cells, look.rows].join('-');
      grp.children.forEach((c) => { if (c.userData && c.userData.part === 'panel') { if (c.material && c.material.envMap && !ENV) ENV = c.material.envMap; const v = c.visible; c.visible = false; later(() => { c.visible = v; }); } });
      if (!ENV) scene.traverse((x) => { if (!ENV && x.isMesh && x.material && x.material.envMap) ENV = x.material.envMap; });
      if (!texs[key]) texs[key] = { front: cellTex(look, false), back: cellTex(look, true), mask: look.rear === 'glass' ? gapMask(look) : null };
      const tx = texs[key], Tk = (g.kg && g.kg.panel && g.kg.panel.T) || 35;
      const fr = [], gl = [], glU = [], bk = [], bkU = [], jb = [], lb = [], lbU = [];
      for (const p of g.panels) {
        if (p.skip) continue;
        const c = p.corners, O = c[0];
        const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], ln = (a) => Math.hypot(a[0], a[1], a[2]);
        const Wd = ln(sub(c[1], c[0])), Ln = ln(sub(c[3], c[0]));
        const X = sub(c[1], c[0]).map((v) => v / Wd), Y = sub(c[3], c[0]).map((v) => v / Ln), Z = p.n;
        const P = (x, y, z) => V(O[0] + X[0] * x + Y[0] * y + Z[0] * z, O[1] + X[1] * x + Y[1] * y + Z[1] * z, O[2] + X[2] * x + Y[2] * y + Z[2] * z);
        const tri = (arr, a, b, cc) => { arr.push(a.x, a.y, a.z, b.x, b.y, b.z, cc.x, cc.y, cc.z); };
        const quad = (arr, a, b, cc, d) => { tri(arr, a, b, cc); tri(arr, a, cc, d); };
        // the frame: its section run round the four sides, the corners mitred
        const S = [[0, 0], [11, 0], [11, -7.5], [10, -7.5], [10, -Tk + 2], [30, -Tk + 2], [30, -Tk], [0, -Tk]];
        const Q = [[0, 0], [Wd, 0], [Wd, Ln], [0, Ln]];
        for (let k = 0; k < 4; k++) {
          const a = Q[k], b = Q[(k + 1) % 4], L = Math.hypot(b[0] - a[0], b[1] - a[1]), d = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], inw = [-d[1], d[0]];
          const at = (s, dd, z) => P(a[0] + d[0] * s + inw[0] * dd, a[1] + d[1] * s + inw[1] * dd, z);
          for (let i = 0; i < S.length; i++) {
            const s0 = S[i], s1 = S[(i + 1) % S.length];
            quad(fr, at(s0[0], s0[0], s0[1]), at(L - s0[0], s0[0], s0[1]), at(L - s1[0], s1[0], s1[1]), at(s1[0], s1[0], s1[1]));
          }
        }
        // the glass over the cells, and the back
        quad(gl, P(11, 11, -1.8), P(Wd - 11, 11, -1.8), P(Wd - 11, Ln - 11, -1.8), P(11, Ln - 11, -1.8)); glU.push(0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1);
        quad(bk, P(10, 10, -7.5), P(10, Ln - 10, -7.5), P(Wd - 10, Ln - 10, -7.5), P(Wd - 10, 10, -7.5)); bkU.push(0, 0, 0, 1, 1, 1, 0, 0, 1, 1, 1, 0);
        // three junction boxes across the middle, their leads to the modules beside
        const box = (x0, x1, y0, y1, z0, z1, arr) => {
          const p = [P(x0, y0, z0), P(x1, y0, z0), P(x1, y1, z0), P(x0, y1, z0), P(x0, y0, z1), P(x1, y0, z1), P(x1, y1, z1), P(x0, y1, z1)];
          quad(arr, p[0], p[3], p[2], p[1]); quad(arr, p[4], p[5], p[6], p[7]); quad(arr, p[0], p[1], p[5], p[4]); quad(arr, p[1], p[2], p[6], p[5]); quad(arr, p[2], p[3], p[7], p[6]); quad(arr, p[3], p[0], p[4], p[7]);
        };
        for (const fx of [0.17, 0.5, 0.83]) box(Wd * fx - 35, Wd * fx + 35, Ln / 2 - 26, Ln / 2 + 26, -26, -7.5, jb);
        for (const sgn of [-1, 1]) {
          const x0 = Wd * (sgn < 0 ? 0.17 : 0.83) + sgn * 35, x1 = sgn < 0 ? -10 : Wd + 10;
          const pts = [P(x0, Ln / 2, -17), P(x0 + sgn * 60, Ln / 2 + 8, -22), P((x0 + x1) / 2, Ln / 2 + 14, -52), P(x1 - sgn * 40, Ln / 2 + 6, -58), P(x1, Ln / 2, -56)];
          const tube = new T.TubeGeometry(new T.CatmullRomCurve3(pts), 18, 0.0032, 6, false).toNonIndexed();
          jb.push(...tube.attributes.position.array); tube.dispose();
          box(x1 - sgn * 46 - 9, x1 - sgn * 46 + 9, Ln / 2 - 9 + 6, Ln / 2 + 9 + 6, -67, -49, jb);
        }
        quad(lb, P(Wd * 0.5 - 80, Ln / 2 + 110, -7.7), P(Wd * 0.5 - 80, Ln / 2 + 210, -7.7), P(Wd * 0.5 + 80, Ln / 2 + 210, -7.7), P(Wd * 0.5 + 80, Ln / 2 + 110, -7.7)); lbU.push(0, 0, 0, 1, 1, 1, 0, 0, 1, 1, 1, 0);
      }
      const geo = (pos, uv) => { const b = new T.BufferGeometry(); b.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); if (uv) b.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); b.computeVertexNormals(); return b; };
      const put = (b, m, cast, part) => { const x = new T.Mesh(b, m); x.castShadow = cast; x.receiveShadow = true; x.userData = { kind: 'table', id: g.id, part: part || 'module' }; grp.add(x); later(() => { grp.remove(x); b.dispose(); }); return x; };
      const black = look.frame === 'black';
      put(geo(fr), new T.MeshStandardMaterial({ color: black ? '#1E2125' : '#C3C9CF', metalness: black ? 0.55 : 0.82, roughness: black ? 0.5 : 0.36, envMap: ENV, envMapIntensity: 0.9, side: T.DoubleSide }), true);
      put(geo(gl, glU), new T.MeshPhysicalMaterial({ map: tx.front, roughness: 0.34, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.035, envMap: ENV, envMapIntensity: 0.78, specularIntensity: 0.5 }), false);
      const bm = new T.MeshStandardMaterial({ map: tx.back, roughness: look.rear === 'glass' ? 0.3 : 0.8, metalness: 0, envMap: ENV, envMapIntensity: look.rear === 'glass' ? 0.5 : 0.1 });
      if (tx.mask) { bm.emissive = new T.Color('#DCE7F4'); bm.emissiveMap = tx.mask; bm.emissiveIntensity = 0.85; }
      put(geo(bk, bkU), bm, true);
      put(geo(jb), new T.MeshStandardMaterial({ color: '#16171A', roughness: 0.62, metalness: 0.05 }), true);
      put(geo(lb, lbU), new T.MeshStandardMaterial({ map: labelTex(), roughness: 0.85 }), false);
    }
  }

  /* ---------- the site as a model: a slab, a quiet background, the buildings round ours in white ---------- */
  let studioBg = null;
  function studio(margin) {
    scene.traverse((x) => {
      const big = x.isMesh && x.geometry && x.geometry.parameters && x.geometry.parameters.width === 1200;
      const dome = x.isMesh && x.material && x.material.side === T.BackSide && x.material.vertexColors;
      if (big || dome) { const v = x.visible; x.visible = false; later(() => { x.visible = v; }); }
    });
    const fog = scene.fog, bg = scene.background;
    const c = document.createElement('canvas'); c.width = 8; c.height = 512;
    const g = c.getContext('2d'), gr = g.createLinearGradient(0, 0, 0, 512);
    gr.addColorStop(0, '#F3F4F5'); gr.addColorStop(0.55, '#E7EAEC'); gr.addColorStop(1, '#D3D8DC');
    g.fillStyle = gr; g.fillRect(0, 0, 8, 512);
    const tex = new T.CanvasTexture(c); tex.colorSpace = T.SRGBColorSpace;
    studioBg = tex;
    later(() => { scene.fog = fog; scene.background = bg; studioBg = null; });
    const W = res().W, bb = W.bb, m = margin || 3200, rr = 1.8;
    const x0 = (bb[0] - m) / 1000, x1 = (bb[2] + m) / 1000, y0 = (bb[1] - m) / 1000, y1 = (bb[3] + m) / 1000;
    const s = new T.Shape();
    s.moveTo(x0 + rr, y0); s.lineTo(x1 - rr, y0); s.quadraticCurveTo(x1, y0, x1, y0 + rr); s.lineTo(x1, y1 - rr); s.quadraticCurveTo(x1, y1, x1 - rr, y1);
    s.lineTo(x0 + rr, y1); s.quadraticCurveTo(x0, y1, x0, y1 - rr); s.lineTo(x0, y0 + rr); s.quadraticCurveTo(x0, y0, x0 + rr, y0);
    const geo = new T.ExtrudeGeometry(s, { depth: 0.7, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.05, bevelSegments: 3, curveSegments: 12 });
    geo.rotateX(-Math.PI / 2); geo.translate(0, -0.752, 0);
    const top = new T.MeshStandardMaterial({ color: '#E4E0D8', roughness: 0.95 }), side = new T.MeshStandardMaterial({ color: '#B9B1A4', roughness: 0.9 });
    const slab = new T.Mesh(geo, [top, side]); slab.receiveShadow = true; slab.castShadow = true;
    const grp = new T.Group(); grp.add(slab);
    const fl = new T.Mesh(new T.PlaneGeometry((x1 - x0) * 3, (y1 - y0) * 3), new T.ShadowMaterial({ opacity: 0.2 }));
    fl.rotation.x = -Math.PI / 2; fl.position.set((x0 + x1) / 2, -0.86, -(y0 + y1) / 2); fl.receiveShadow = true; grp.add(fl);
    scene.add(grp); later(() => scene.remove(grp));
    return [x0, y0, x1, y1];
  }
  function massing() {
    const W = res().W;
    const white = new T.MeshStandardMaterial({ color: '#EEF0F1', roughness: 0.9 });
    const grey = new T.MeshStandardMaterial({ color: '#C9CCD0', roughness: 0.6 });
    scene.traverse((x) => {
      if (!x.isMesh || !x.userData || x.userData.kind !== 'block') return;
      const w = W.by.get(x.userData.id);
      if (!w || w.own || w.shape === 'tree' || !x.visible) return;
      const m0 = x.material;
      const pick = (m) => { if (m.transparent && m.opacity < 0.95) return m; const c = m.color || new T.Color(1, 1, 1), lum = 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b; return lum < 0.12 ? grey : white; };
      x.material = Array.isArray(m0) ? m0.map(pick) : pick(m0);
      later(() => { x.material = m0; });
    });
    // panels that stand on a neighbour: in the same quiet grey
    scene.traverse((x) => {
      if (!x.isMesh || !x.userData || x.userData.kind !== 'table') return;
      const g = res().tables.find((t) => t.id === x.userData.id);
      if (!g || g.ours || !x.visible) return;
      const m0 = x.material; x.material = x.userData.part === 'module' && m0.map ? new T.MeshStandardMaterial({ color: '#AEB4BB', roughness: 0.45 }) : grey;
      later(() => { x.material = m0; });
    });
  }
  /* the buildings round ours as clear volumes with their edges: our house is read whole, their place stays */
  function ghost() {
    const W = res().W;
    const gm = new T.MeshStandardMaterial({ color: '#F4F6F8', roughness: 0.9, transparent: true, opacity: 0.11, depthWrite: false });
    const list = [];
    scene.traverse((x) => { if (x.isMesh && x.visible && x.userData && (x.userData.kind === 'block' || x.userData.kind === 'table')) list.push(x); });
    for (const x of list) {
      let own = false;
      if (x.userData.kind === 'block') { const w = W.by.get(x.userData.id); if (!w || w.shape === 'tree') continue; own = w.own; } else { const g = res().tables.find((t) => t.id === x.userData.id); own = !g || g.ours; }
      if (own) continue;
      const m0 = x.material, cs = x.castShadow; x.material = gm; x.renderOrder = 5; x.castShadow = false; later(() => { x.material = m0; x.renderOrder = 0; x.castShadow = cs; });
      if (x.geometry && x.geometry.attributes.position && x.geometry.attributes.position.count < 60000 && x.userData.kind === 'block' && !x.userData.look) {
        const e = new T.LineSegments(new T.EdgesGeometry(x.geometry, 30), new T.LineBasicMaterial({ color: '#7C838B', transparent: true, opacity: 0.55 }));
        e.raycast = () => {}; x.add(e); later(() => x.remove(e));
      }
    }
  }
  function edges(onlyOurs) {
    const W = res().W, made = [];
    scene.traverse((x) => {
      if (!x.isMesh || !x.visible || !x.userData || x.userData.kind !== 'block' || !x.geometry || !x.geometry.attributes.position) return;
      const w = W.by.get(x.userData.id);
      if (!w || w.shape === 'tree' || x.geometry.attributes.position.count > 60000 || (x.userData.look)) return;
      if (onlyOurs && !w.own) return;
      const m0 = x.material; if (!Array.isArray(m0) && m0.transparent && m0.opacity < 0.95) return;
      made.push([x, w]);
    });
    for (const [x, w] of made) {
      const e = new T.LineSegments(new T.EdgesGeometry(x.geometry, 30), new T.LineBasicMaterial({ color: w.own ? '#2E3338' : '#8A9097', transparent: true, opacity: w.own ? 0.4 : 0.45 }));
      e.raycast = () => {};
      x.add(e); later(() => x.remove(e));
    }
  }
  /* the buildings round ours in their own colours made light and quiet: real, and the eye stays on our house */
  function calm(k) {
    const W = res().W, cache = new Map();
    const soft = (m) => {
      if (!m.color || (m.transparent && m.opacity < 0.95)) return m;
      if (cache.has(m)) return cache.get(m);
      const c = m.clone(), hsl = {}; c.color.getHSL(hsl);
      c.color.setHSL(hsl.h, hsl.s * 0.35, hsl.l + (0.9 - hsl.l) * (k || 0.5));
      c.map = null; c.bumpMap = null; c.roughnessMap = null; c.needsUpdate = true;
      cache.set(m, c); return c;
    };
    scene.traverse((x) => {
      if (!x.isMesh || !x.userData || x.userData.kind !== 'block' || !x.visible) return;
      const w = W.by.get(x.userData.id);
      if (!w || w.own || w.shape === 'tree') return;
      const m0 = x.material; x.material = Array.isArray(m0) ? m0.map(soft) : soft(m0);
      later(() => { x.material = m0; });
    });
    // panels that stand on a neighbour: still panels, in a quiet blue grey, so ours are the ones the eye finds
    const glass = new T.MeshStandardMaterial({ color: '#8496AE', roughness: 0.32, metalness: 0.1 }), steel = new T.MeshStandardMaterial({ color: '#C3C8CD', roughness: 0.6, metalness: 0.3 });
    scene.traverse((x) => {
      if (!x.isMesh || !x.userData || x.userData.kind !== 'table' || !x.visible) return;
      const g = res().tables.find((t) => t.id === x.userData.id);
      if (!g || g.ours) return;
      const m0 = x.material, pick = (m) => (m.map || (m.color && m.color.b > m.color.r * 1.25) ? glass : steel);
      x.material = Array.isArray(m0) ? m0.map(pick) : pick(m0);
      later(() => { x.material = m0; });
    });
  }
  /* air: the ground runs into the sky without a line, far things go pale, the sky is soft */
  function air(o) {
    o = o || {};
    const fog = scene.fog, hor = new T.Color(o.horizon || '#E6EEF5'), zen = new T.Color(o.zenith || '#7FAEE0');
    let dome = null; scene.traverse((x) => { if (x.isMesh && x.material && x.material.side === T.BackSide && x.material.vertexColors) dome = x; });
    if (dome) {
      const pos = dome.geometry.attributes.position, col = dome.geometry.attributes.color, keep = col.array.slice(), R = dome.geometry.parameters.radius, c = new T.Color();
      for (let i = 0; i < pos.count; i++) { const y = pos.getY(i) / R; if (y >= 0) c.copy(hor).lerp(zen, Math.pow(y, 0.6)); else c.copy(hor); col.setXYZ(i, c.r, c.g, c.b); }
      col.needsUpdate = true;
      later(() => { col.array.set(keep); col.needsUpdate = true; });
    }
    scene.fog = new T.Fog(hor.getHex(), o.near || 40, o.far || 330); scene.background = hor;
    later(() => { scene.fog = fog; });
    ground(o.ground || '#D9D8D4');
    scene.traverse((x) => { if (x.isMesh && x.geometry && x.geometry.parameters && x.geometry.parameters.width === 1200 && x.material && x.material.map) { const m = x.material.map; x.material.map = null; x.material.needsUpdate = true; later(() => { x.material.map = m; x.material.needsUpdate = true; }); } });
  }
  function ground(col) {
    scene.traverse((x) => {
      if (x.isMesh && x.geometry && x.geometry.parameters && x.geometry.parameters.width === 1200 && x.material && x.material.color) {
        const c0 = x.material.color.clone(); x.material.color.set(col); later(() => x.material.color.copy(c0));
      }
    });
  }
  /* the roof's sun map (second paper): the share of the year's direct sun on each spot, at panel height */
  let legend = false;
  function sunmap(mapAt) {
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
      const P = [x, y, z + (mapAt || 2000)];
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
    const pl = new T.Mesh(new T.PlaneGeometry(nx * step / 1000, ny * step / 1000), new T.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -6 }));
    pl.rotation.x = -Math.PI / 2; pl.position.set((bb[0] + nx * step / 2) / 1000, (z + 8) / 1000, -(bb[1] + ny * step / 2) / 1000);
    pl.renderOrder = 4;
    const grp = new T.Group(); grp.add(pl);
    scene.traverse((x) => { if (x.isMesh && x.userData && x.userData.kind === 'table') { const g2 = res().tables.find((t) => t.id === x.userData.id); if (g2 && g2.ours) { const v = x.visible; x.visible = false; later(() => { x.visible = v; }); } } });
    scene.traverse((x) => { if (x.userData && x.userData.kind === 'la' && x.visible) { x.visible = false; later(() => { x.visible = true; }); } });
    for (const tb of res().ours) {
      const pts = tb.foot.map((q) => V(q[0], q[1], tb.base + 40));
      grp.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts, true, 'catmullrom', 0), 64, 0.04, 6, true), new T.MeshBasicMaterial({ color: '#FFFFFF' })));
    }
    grp.traverse((x) => { x.castShadow = false; x.receiveShadow = false; });
    scene.add(grp); later(() => scene.remove(grp));
    let lo = 1, hi = 0; for (const v of val) if (v >= 0) { lo = Math.min(lo, v); hi = Math.max(hi, v); }
    L3.map = { lo, hi };
    legend = true; later(() => { legend = false; });
  }
  function leafTex() {
    const c = document.createElement('canvas'); c.width = 256; c.height = 256;
    const g = c.getContext('2d'); let n = 4242; const r = () => { n = (Math.imul(n, 1664525) + 1013904223) >>> 0; return n / 4294967296; };
    const cols = ['#2F5524', '#3C6A2B', '#4A7C33', '#5A8C3C', '#6B9A46', '#7DA851'];
    for (let i = 0; i < 70; i++) {
      const x = 30 + r() * 196, y = 30 + r() * 196, a = r() * Math.PI, L = 16 + r() * 18, W = 6 + r() * 6;
      if (Math.hypot(x - 128, y - 128) > 112) continue;
      g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = cols[Math.floor(r() * cols.length)];
      g.beginPath(); g.ellipse(0, 0, L, W, 0, 0, Math.PI * 2); g.fill(); g.restore();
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

  /* ---------- the sun's path (kept from the second paper) ---------- */
  let marks = [], dimsList = [], notes = [], arrows = [], poche = [];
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
      grp.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 160, 0.045, 8, false), new T.MeshBasicMaterial({ color: col })));
      for (let h = 6; h <= 18; h++) {
        const p = SH.sunAt(loc, faces, d, h); if (p.el < 2) continue;
        const q = V(c[0] + R * p.s[0], c[1] + R * p.s[1], z + R * p.s[2]);
        const dot = new T.Mesh(new T.SphereGeometry(0.11, 14, 10), new T.MeshBasicMaterial({ color: '#FFFFFF' })); dot.position.copy(q); grp.add(dot);
        if (d === day && (h === 9 || h === 15)) marks.push({ p: q.clone(), text: (h > 12 ? h - 12 : h) + (h >= 12 ? ' pm' : ' am'), kind: 'hour' });
      }
      const mid = SH.sunAt(loc, faces, d, 12);
      marks.push({ p: V(c[0] + R * mid.s[0], c[1] + R * mid.s[1], z + R * mid.s[2] + 300), text: name, kind: 'day', col });
    }
    const sNow = SH.sunAt(loc, faces, day, hourNow);
    const qs = V(c[0] + R * sNow.s[0], c[1] + R * sNow.s[1], z + R * sNow.s[2]);
    const ball = new T.Mesh(new T.SphereGeometry(0.42, 24, 16), new T.MeshBasicMaterial({ color: '#FFD15C' })); ball.position.copy(qs); grp.add(ball);
    const halo = new T.Mesh(new T.SphereGeometry(0.85, 24, 16), new T.MeshBasicMaterial({ color: '#FFE9A8', transparent: true, opacity: 0.35, depthWrite: false })); halo.position.copy(qs); grp.add(halo);
    const ring = [];
    for (let a = 0; a <= 360; a += 4) { const v = SH.vec(a, 0, faces); ring.push(V(c[0] + R * v[0], c[1] + R * v[1], z + 20)); }
    grp.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(ring, true), 200, 0.025, 6, true), new T.MeshBasicMaterial({ color: '#6B7280', transparent: true, opacity: 0.7 })));
    for (const [a, t] of [[0, 'N'], [90, 'E'], [180, 'S'], [270, 'W']]) { const v = SH.vec(a, 0, faces); marks.push({ p: V(c[0] + R * 1.06 * v[0], c[1] + R * 1.06 * v[1], z + 20), text: t, kind: 'compass' }); }
    grp.traverse((x) => { x.castShadow = false; x.receiveShadow = false; });
    scene.add(grp); later(() => scene.remove(grp));
  }
  function callouts() {
    const W = res().W;
    for (const tb of res().ours) {
      const f = tb.foot, cc = f.reduce((a, p) => [a[0] + p[0] / f.length, a[1] + p[1] / f.length], [0, 0]);
      const top = Math.max(...tb.panels.flatMap((p) => p.corners.map((q) => q[2])));
      marks.push({ p: V(cc[0], cc[1], top), text: tb.name + ' · ' + tb.count + ' panels', kind: 'ours' });
    }
    for (const w of W.list) {
      if (!w.b || w.b.att) continue;
      const k = w.b.kind, up = (w.z1 - w.z0) / 1000;
      let t = null;
      if (k === 'mumty' && w.own) t = 'Mumty · ' + up.toFixed(1) + ' m';
      else if ((k === 'tank' || k === 'stand') && w.own) t = 'Water tank';
      else if (k === 'neighbour') t = 'Neighbour · ' + (w.z1 / 1000).toFixed(1) + ' m high';
      else if (k === 'tree') t = 'Tree · ' + (w.z1 / 1000).toFixed(1) + ' m';
      if (t) marks.push({ p: V(w.c[0], w.c[1], w.z1), text: t, kind: w.own ? 'ours' : 'around' });
    }
  }

  /* ---------- drawing over the picture: callouts, dimension lines, notes ---------- */
  function drawMarks(ctx, cam, w, h, noHide) {
    const placed = [];
    ctx.textBaseline = 'middle';
    const rc = new T.Raycaster(), eye = cam.getWorldPosition(new T.Vector3()), fwd = cam.getWorldDirection(new T.Vector3());
    const hidden = (p) => {
      if (noHide) return false;
      let from = eye, d = p.clone().sub(eye);
      if (cam.isOrthographicCamera) { const k = d.dot(fwd); from = p.clone().addScaledVector(fwd, -k); d = p.clone().sub(from); }
      const dist = d.length();
      rc.set(from, d.normalize()); rc.far = dist - 0.3; rc.near = 0.1;
      return rc.intersectObjects(scene.children, true).some((hh) => hh.object.visible && hh.object.isMesh && hh.object.material && !(hh.object.material.transparent && hh.object.material.opacity < 0.7) && !hh.object.material.alphaTest);
    };
    for (const m of marks) {
      const v = m.p.clone().project(cam);
      if ((m.kind === 'ours' || m.kind === 'around' || m.kind === 'part') && !m.always && hidden(m.p)) continue;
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
      const two = !!m.sub;
      ctx.font = '600 19px Inter, sans-serif';
      let tw = ctx.measureText(m.text).width;
      if (two) { ctx.font = '500 15px Inter, sans-serif'; tw = Math.max(tw, ctx.measureText(m.sub).width); }
      const pw = tw + 40, ph = two ? 54 : 36;
      let px = m.side === 'left' ? x - 40 - pw : x + 26, py = m.dy != null ? y + m.dy : y - 70;
      if (m.dx != null) px = m.dx < 0 ? x + m.dx - pw : x + m.dx;
      if (px + pw > w - 10) px = x - 26 - pw;
      if (px < 10) px = 10;
      if (py < 10) py = y + 34;
      for (let k = 0; k < 8 && placed.some((r) => !(px + pw < r[0] || px > r[0] + r[2] || py + ph < r[1] || py > r[1] + r[3])); k++) py += ph + 6;
      placed.push([px, py, pw, ph]);
      ctx.strokeStyle = 'rgba(31,41,55,.6)'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(px + (px > x ? 0 : pw), py + ph / 2); ctx.stroke();
      ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.arc(x, y, 4.5, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = 'rgba(31,41,55,.7)'; ctx.stroke();
      ctx.shadowColor = 'rgba(0,0,0,.18)'; ctx.shadowBlur = 10; ctx.shadowOffsetY = 3;
      ctx.fillStyle = 'rgba(255,255,255,.97)'; ctx.beginPath(); ctx.roundRect(px, py, pw, ph, two ? 14 : ph / 2); ctx.fill();
      ctx.shadowColor = 'transparent';
      ctx.fillStyle = m.kind === 'around' ? '#9CA3AF' : '#2E7D32';
      ctx.beginPath(); ctx.arc(px + 17, py + (two ? 18 : ph / 2), 5, 0, Math.PI * 2); ctx.fill();
      ctx.font = '600 19px Inter, sans-serif'; ctx.fillStyle = '#1F2937'; ctx.fillText(m.text, px + 29, py + (two ? 18 : ph / 2) + 1);
      if (two) { ctx.font = '500 15px Inter, sans-serif'; ctx.fillStyle = '#5B6472'; ctx.fillText(m.sub, px + 29, py + 39); }
    }
  }
  /* a dimension line as on a drawing: two extension lines, the line with a tick at each end, the size along it */
  function drawDims(ctx, cam, w, h) {
    const pr = (p) => { const v = V(p[0], p[1], p[2]).project(cam); return [(v.x + 1) / 2 * w, (1 - v.y) / 2 * h]; };
    for (const po of poche) { ctx.fillStyle = po.col || '#3B4048'; ctx.beginPath(); po.pts.forEach((q, i) => { const a = pr(q); if (i) ctx.lineTo(a[0], a[1]); else ctx.moveTo(a[0], a[1]); }); ctx.closePath(); ctx.fill(); }
    const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
    for (const d of dimsList) {
      const a = pr(d.a), b = pr(d.b), a2 = pr(add(d.a, d.off)), b2 = pr(add(d.b, d.off));
      const col = d.col || '#1F2937';
      ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = 1.4; ctx.lineCap = 'butt';
      const ext = (p, q) => { const dx = q[0] - p[0], dy = q[1] - p[1], L = Math.hypot(dx, dy) || 1; ctx.beginPath(); ctx.moveTo(p[0] + (dx / L) * Math.min(8, L * 0.3), p[1] + (dy / L) * Math.min(8, L * 0.3)); ctx.lineTo(q[0] + (dx / L) * 7, q[1] + (dy / L) * 7); ctx.stroke(); };
      ctx.globalAlpha = 0.75; ext(a, a2); ext(b, b2); ctx.globalAlpha = 1;
      ctx.beginPath(); ctx.moveTo(a2[0], a2[1]); ctx.lineTo(b2[0], b2[1]); ctx.stroke();
      const ang = Math.atan2(b2[1] - a2[1], b2[0] - a2[0]);
      for (const p of [a2, b2]) { ctx.save(); ctx.translate(p[0], p[1]); ctx.rotate(ang - Math.PI / 4); ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(-7, 0); ctx.lineTo(7, 0); ctx.stroke(); ctx.restore(); }
      let ta = ang; if (ta > Math.PI / 2 || ta < -Math.PI / 2) ta += Math.PI;
      const mx = (a2[0] + b2[0]) / 2, my = (a2[1] + b2[1]) / 2;
      ctx.save(); ctx.translate(mx, my); ctx.rotate(ta);
      ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
      ctx.font = '700 ' + (d.size || 19) + 'px Inter, sans-serif';
      const t1 = d.text, t2 = d.sub || '';
      const w1 = ctx.measureText(t1).width; ctx.font = '500 14px Inter, sans-serif'; const w2 = t2 ? ctx.measureText(t2).width + 8 : 0;
      const tw = w1 + w2, up = d.below ? 20 : -8;
      ctx.fillStyle = 'rgba(255,255,255,.9)'; ctx.beginPath(); ctx.roundRect(-tw / 2 - 6, up - 19, tw + 12, 25, 5); ctx.fill();
      ctx.fillStyle = col; ctx.font = '700 ' + (d.size || 19) + 'px Inter, sans-serif'; ctx.textAlign = 'left'; ctx.fillText(t1, -tw / 2, up);
      if (t2) { ctx.font = '500 14px Inter, sans-serif'; ctx.fillStyle = '#5B6472'; ctx.fillText(t2, -tw / 2 + w1 + 8, up); }
      ctx.restore();
    }
    ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    for (const ar of arrows) {
      const a = pr(ar.a), b = pr(ar.b), an = Math.atan2(b[1] - a[1], b[0] - a[0]);
      ctx.strokeStyle = ar.col || '#C2410C'; ctx.fillStyle = ar.col || '#C2410C'; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(b[0] + Math.cos(an) * 6, b[1] + Math.sin(an) * 6); ctx.lineTo(b[0] + Math.cos(an + 2.6) * 13, b[1] + Math.sin(an + 2.6) * 13); ctx.lineTo(b[0] + Math.cos(an - 2.6) * 13, b[1] + Math.sin(an - 2.6) * 13); ctx.closePath(); ctx.fill();
      if (ar.text) { ctx.font = '700 18px Inter, sans-serif'; ctx.fillText(ar.text, b[0] + Math.cos(an) * 16 - 6, b[1] + Math.sin(an) * 16); }
    }
    for (const nn of notes) {
      const p = pr(nn.p);
      ctx.font = (nn.bold ? '700 ' : '600 ') + (nn.size || 15) + 'px Inter, sans-serif';
      const tw = ctx.measureText(nn.text).width;
      const x = p[0] + (nn.dx || 0) - (nn.center ? tw / 2 : 0), y = p[1] + (nn.dy || 0);
      ctx.fillStyle = 'rgba(255,255,255,.9)'; ctx.beginPath(); ctx.roundRect(x - 6, y - 12, tw + 12, 24, 5); ctx.fill();
      ctx.fillStyle = nn.col || '#1F2937'; ctx.fillText(nn.text, x, y + 1);
    }
  }
  const dim = (a, b, off, text, o) => dimsList.push(Object.assign({ a, b, off, text: text != null ? text : fmt(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2])), sub: (o && o.sub) != null ? o.sub : feet(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2])) }, o || {}));

  /* ---------- light gathered over many frames: the sun a disc, the sky a light with shadows of its own ---------- */
  const halton = (i, b) => { let f = 1, r = 0; while (i > 0) { f /= b; r += f * (i % b); i = Math.floor(i / b); } return r; };
  function fitLight(light, dir, focus, depth, map) {
    const c = new T.Vector3(); focus.forEach((p) => c.add(p)); c.multiplyScalar(1 / focus.length);
    light.target.position.copy(c); light.position.copy(c).addScaledVector(dir, 220);
    light.updateMatrixWorld(); light.target.updateMatrixWorld();
    const inv = new T.Matrix4().lookAt(light.position, c, new T.Vector3(0, 1, 0)).invert();
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9, n0 = 1e9, n1 = -1e9;
    const q = new T.Vector3();
    for (const p of focus) { q.copy(p).sub(light.position).applyMatrix4(inv); x0 = Math.min(x0, q.x); x1 = Math.max(x1, q.x); y0 = Math.min(y0, q.y); y1 = Math.max(y1, q.y); }
    for (const p of depth) { q.copy(p).sub(light.position).applyMatrix4(inv); n0 = Math.min(n0, -q.z); n1 = Math.max(n1, -q.z); }
    const cam = light.shadow.camera, pad = 0.25;
    cam.left = x0 - pad; cam.right = x1 + pad; cam.bottom = y0 - pad; cam.top = y1 + pad; cam.near = Math.max(0.5, n0 - 3); cam.far = n1 + 3;
    cam.updateProjectionMatrix();
    const texel = Math.max(x1 - x0, y1 - y0) / map;
    return { texel, range: cam.far - cam.near };
  }
  const boxPts = (b) => { const o = []; for (const x of [b[0], b[3]]) for (const y of [b[1], b[4]]) for (const z of [b[2], b[5]]) o.push(V(x, y, z)); return o; };
  let quad = null;
  function finalPass(tex, w, h) {
    if (!quad) {
      const m = new T.ShaderMaterial({ uniforms: { t: { value: null } }, vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }', fragmentShader: 'uniform sampler2D t; varying vec2 vUv; void main(){ gl_FragColor = vec4(texture2D(t, vUv).rgb, 1.0);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}', depthTest: false, depthWrite: false });
      const sc = new T.Scene(); const me = new T.Mesh(new T.PlaneGeometry(2, 2), m); me.frustumCulled = false; sc.add(me);
      quad = { sc, m, cam: new T.OrthographicCamera(-1, 1, 1, -1, 0, 1) };
    }
    quad.m.uniforms.t.value = tex;
    renderer.setRenderTarget(null);
    renderer.render(quad.sc, quad.cam);
  }
  /* render the scene N times into a float picture and average: each time the sun from another point of its disc, the
     sky light from another point of the sky, the picture shifted by a part of a pixel, the lens by a part of its width */
  async function gather(cam, w, h, N, o) {
    const rt = new T.WebGLRenderTarget(w, h, { type: T.FloatType, depthBuffer: true, magFilter: T.NearestFilter, minFilter: T.NearestFilter });
    const sum = new Float32Array(w * h * 4), buf = new Float32Array(w * h * 4);
    const sunDir = sun.position.clone().sub(sun.target.position).normalize();
    const ax = new T.Vector3(0, 1, 0).cross(sunDir).normalize(), ay = sunDir.clone().cross(ax).normalize();
    const skyL = new T.DirectionalLight(hemi.color.clone(), 1); skyL.castShadow = true; skyL.shadow.mapSize.set(o.skyMap || 1024, o.skyMap || 1024);
    scene.add(skyL); scene.add(skyL.target);
    const sm0 = sun.shadow.mapSize.x, hc0 = hemi.color.clone(), hi0 = hemi.intensity, sb0 = sun.shadow.bias, sn0 = sun.shadow.normalBias, sc0 = { l: sun.shadow.camera.left, r: sun.shadow.camera.right, b: sun.shadow.camera.bottom, t: sun.shadow.camera.top, n: sun.shadow.camera.near, f: sun.shadow.camera.far };
    const sp0 = sun.position.clone(), st0 = sun.target.position.clone();
    const sunMap = o.sunMap || 2048;
    if (sm0 !== sunMap) { sun.shadow.mapSize.set(sunMap, sunMap); if (sun.shadow.map) { sun.shadow.map.dispose(); sun.shadow.map = null; } }
    const fill = o.fill != null ? o.fill : 0.3, skyAll = hi0;
    hemi.color.copy(hc0).multiplyScalar(fill);
    const focus = boxPts(o.focus), depth = boxPts(o.depth);
    const pos0 = cam.position.clone(), quat0 = cam.quaternion.clone();
    const right = new T.Vector3(1, 0, 0).applyQuaternion(quat0), upv = new T.Vector3(0, 1, 0).applyQuaternion(quat0);
    const t0 = performance.now();
    for (let i = 0; i < N; i++) {
      // the sun: a point of its disc (0.27 degrees of radius)
      const u1 = halton(i + 1, 2), u2 = halton(i + 1, 3), rr = Math.sqrt(u1) * 0.00465 * (o.sunSize || 1), an = u2 * Math.PI * 2;
      const d = sunDir.clone().addScaledVector(ax, Math.cos(an) * rr).addScaledVector(ay, Math.sin(an) * rr).normalize();
      const fs = fitLight(sun, d, focus, depth, sunMap);
      sun.shadow.normalBias = Math.max(0.002, fs.texel * (o.nb || 1.6)); sun.shadow.bias = -fs.texel * (o.bias || 0.7) / fs.range;
      // the sky: a point of the dome, each as bright
      const ct = (i + 0.5) / N, ph = halton(i + 1, 5) * Math.PI * 2 + 0.7, st = Math.sqrt(1 - ct * ct);
      const sd = new T.Vector3(st * Math.cos(ph), ct, st * Math.sin(ph));
      const fk = fitLight(skyL, sd, focus, depth, o.skyMap || 1024);
      skyL.shadow.normalBias = Math.max(0.004, fk.texel * 1.8); skyL.shadow.bias = -fk.texel * 0.8 / fk.range;
      skyL.intensity = 2 * skyAll * (1 - fill);
      // the picture shifted by a part of a pixel; the lens moved on its disc and kept on its focus
      cam.setViewOffset(w, h, halton(i + 1, 7) - 0.5, halton(i + 1, 11) - 0.5, w, h);
      if (o.lens && cam.isPerspectiveCamera) {
        const a2 = halton(i + 1, 13) * Math.PI * 2, r2 = Math.sqrt(halton(i + 1, 17)) * o.lens;
        cam.position.copy(pos0).addScaledVector(right, Math.cos(a2) * r2).addScaledVector(upv, Math.sin(a2) * r2);
        cam.lookAt(o.focusAt);
      }
      cam.updateMatrixWorld(true);
      renderer.setRenderTarget(rt); renderer.clear(); renderer.render(scene, cam);
      renderer.readRenderTargetPixels(rt, 0, 0, w, h, buf);
      for (let k = 0; k < sum.length; k++) sum[k] += buf[k];
      if (i % 4 === 3) await new Promise((r) => setTimeout(r, 0));
    }
    cam.clearViewOffset(); cam.position.copy(pos0); cam.quaternion.copy(quat0); cam.updateMatrixWorld(true);
    const k = 1 / N; for (let i = 0; i < sum.length; i++) sum[i] *= k;
    const tex = new T.DataTexture(sum, w, h, T.RGBAFormat, T.FloatType); tex.needsUpdate = true;
    finalPass(tex, w, h);
    tex.dispose(); rt.dispose();
    scene.remove(skyL); scene.remove(skyL.target); if (skyL.shadow.map) skyL.shadow.map.dispose();
    hemi.color.copy(hc0); hemi.intensity = hi0; sun.shadow.bias = sb0; sun.shadow.normalBias = sn0;
    sun.position.copy(sp0); sun.target.position.copy(st0);
    Object.assign(sun.shadow.camera, { left: sc0.l, right: sc0.r, bottom: sc0.b, top: sc0.t, near: sc0.n, far: sc0.f }); sun.shadow.camera.updateProjectionMatrix();
    if (sm0 !== sunMap) { sun.shadow.mapSize.set(sm0, sm0); if (sun.shadow.map) { sun.shadow.map.dispose(); sun.shadow.map = null; } }
    return Math.round(performance.now() - t0);
  }

  /* ---------- the cameras ---------- */
  function persp(eye, target, fov, aspect) {
    const c = new T.PerspectiveCamera(fov, aspect, 0.05, 4000);
    c.position.copy(V(eye[0], eye[1], eye[2])); c.lookAt(V(target[0], target[1], target[2])); c.updateMatrixWorld(true);
    return c;
  }
  function fromPose(pose, aspect) {
    const saved = CAM.state();
    CAM.go(pose, { now: true, keepOut: false });
    const a = SC.camera, c = new T.PerspectiveCamera(a.fov, aspect, 0.1, 4000);
    a.updateMatrixWorld(true);
    c.position.copy(a.position); c.quaternion.copy(a.quaternion); c.updateMatrixWorld(true);
    CAM.setState(saved);
    return c;
  }
  /* a parallel view (as an architect's axonometric or an elevation): the direction it looks, fitted to the points */
  function ortho(fwd, pts, aspect, margin, up) {
    const f = new T.Vector3(fwd[0], fwd[2], -fwd[1]).normalize();
    const c = new T.OrthographicCamera(-1, 1, 1, -1, 1, 2000);
    const ctr = new T.Vector3(); pts.forEach((p) => ctr.add(p)); ctr.multiplyScalar(1 / pts.length);
    c.up.copy(up ? new T.Vector3(up[0], up[2], -up[1]) : new T.Vector3(0, 1, 0));
    c.position.copy(ctr).addScaledVector(f, -150); c.lookAt(ctr); c.updateMatrixWorld(true);
    const inv = c.matrixWorldInverse.copy(c.matrixWorld).invert();
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; const q = new T.Vector3();
    for (const p of pts) { q.copy(p).applyMatrix4(inv); x0 = Math.min(x0, q.x); x1 = Math.max(x1, q.x); y0 = Math.min(y0, q.y); y1 = Math.max(y1, q.y); }
    let hw = (x1 - x0) / 2 * (1 + (margin || 0.08)), hh = (y1 - y0) / 2 * (1 + (margin || 0.08));
    if (hw / hh < aspect) hw = hh * aspect; else hh = hw / aspect;
    const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
    c.left = cx - hw; c.right = cx + hw; c.bottom = cy - hh; c.top = cy + hh; c.updateProjectionMatrix();
    return c;
  }
  const poses = {};
  function heroPose(aspect) { const k = aspect.toFixed(3); if (!poses[k]) poses[k] = VW.best(res(), { aspect, margin: 0.05 }); return poses[k]; }

  /* ---------- a picture ---------- */
  L3.shot = async function (spec) {
    const ch = spec.ch || {}, w = spec.w || 1100, h = spec.h || 700, hour = spec.hour != null ? spec.hour : 12, day = spec.day || '12-21', aspect = w / h;
    const pr = renderer.getPixelRatio(), size = renderer.getSize(new T.Vector2());
    marks = []; dimsList = []; notes = []; arrows = []; poche = [];
    const sc0 = sun.color.clone(), hc0 = hemi.color.clone(), si0 = sun.intensity, hi0 = hemi.intensity;
    const r = res(), h0 = house(), g0 = r.ours[0], plan = A.state.plan;
    let data = null, ms = 0;
    SC.setPaused(true);
    try {
      if (ch.nowin) { SC.look.windows = false; later(() => { SC.look.windows = true; }); }
      SC.build(r, plan, { code: !!ch.code });
      later(() => A.rebuild());
      if (ch.modules) modules();
      if (ch.trees) trees();
      let slabBox = null;
      if (ch.studio) slabBox = studio(ch.slab);
      if (ch.massing) massing();
      if (ch.calm) calm(ch.calm === true ? 0.5 : ch.calm);
      if (ch.ground) ground(ch.ground === true ? '#D3D0CA' : ch.ground);
      if (ch.sunmap) sunmap(ch.sunmap === true ? 2000 : ch.sunmap);
      if (ch.ghost) ghost();
      if (ch.noTrees) scene.traverse((x) => { if (x.isGroup && x.userData && x.userData.kind === 'block') { const w = r.W.by.get(x.userData.id); if (w && w.shape === 'tree' && x.visible) { x.visible = false; later(() => { x.visible = true; }); } } });
      if (ch.edges) edges(ch.edges === 2);
      if (ch.bare) scene.traverse((x) => { if (x.isMesh && x.userData && x.userData.kind === 'table' && x.visible) { const g = r.tables.find((t) => t.id === x.userData.id); if (g && g.ours) { x.visible = false; later(() => { x.visible = true; }); } } });
      if (ch.noLook) scene.traverse((x) => { if (x.isMesh && x.userData && x.userData.look && x.visible) { x.visible = false; later(() => { x.visible = true; }); } });
      if (ch.explode) explode(g0);
      if (ch.person) {
        const z0p = h0.z1;
        let world = null; scene.traverse((x) => { if (!world && x.isGroup && x.userData && x.userData.kind === 'block') world = x.parent; });
        const before = new Set(world.children), spot = ch.personAt ? { x: ch.personAt[0], y: ch.personAt[1], z: z0p, face: [ch.personAt[2] || 0, ch.personAt[3] || -1] } : VW.personSpot(r, ch.personHow || 'under');
        SC.setPerson(spot); later(() => SC.setPerson(null));
        const pg = world.children.find((c) => !before.has(c));
        if (pg && ch.person === 'grey') { const gm = new T.MeshStandardMaterial({ color: '#D9DCDF', roughness: 0.85 }); pg.traverse((x) => { if (x.isMesh) x.material = gm; }); }
        L3.spot = spot;
      }
      SC.shotMode(true);
      SC.setSun(SH.sunAt(A.S.location, r.W.faces, day, hour));
      if (ch.light) { sun.intensity *= 1.12; hemi.intensity *= 0.9; }
      if (ch.bounce) { const g0c = hemi.groundColor.clone(); hemi.groundColor.set(ch.bounce === true ? '#A9A6A1' : ch.bounce); later(() => hemi.groundColor.copy(g0c)); }
      if (ch.studio && studioBg) { scene.background = studioBg; scene.fog = new T.Fog(0xffffff, 1e5, 2e5); }
      if (ch.air) air(ch.air === true ? {} : ch.air);
      // light thrown back up by the sunlit floor and ground (a first bounce, taken as even): walls in shade and the undersides lift
      if (ch.lift) { const bl = new T.HemisphereLight(0x000000, new T.Color(ch.liftCol || '#FFF0DC'), ch.lift === true ? 0.45 : ch.lift); scene.add(bl); later(() => scene.remove(bl)); }
      if (ch.sunpath) sunpath(hour, day);
      if (ch.labels) callouts();
      // the camera
      const z = h0.z1, bbH = G.bbox(h0.poly), W = r.W;
      let cam = null, focus = null, lens = 0, focusAt = null;
      const site = [W.bb[0] - 4000, W.bb[1] - 4000, -800, W.bb[2] + 4000, W.bb[3] + 4000, W.zmax + 3000];
      const roofBox = [bbH[0] - 1500, bbH[1] - 1500, z - 600, bbH[2] + 1500, bbH[3] + 1500, z + 4200];
      const v = spec.view;
      if (v === 'hero') { cam = fromPose(heroPose(aspect), aspect); focus = site; }
      else if (v === 'hero2') { cam = fromPose(VW.best(r, { aspect, margin: spec.margin || 0.04, pitch: spec.pitch || 0.6, yaws: [spec.yaw != null ? spec.yaw : heroPose(1100 / 700).yaw], box: spec.box || [bbH[0] - 2500, bbH[1] - 2500, 0, bbH[2] + 2500, bbH[3] + 2500, z + 3500] }), aspect); focus = site; }
      else if (v === 'diorama') { const bb = W.bb, m = ch.slab || 3200; cam = fromPose(VW.best(r, { aspect, margin: 0.02, pitch: 0.72, yaws: [heroPose(1100 / 700).yaw], box: [bb[0] - m, bb[1] - m, -800, bb[2] + m, bb[3] + m, W.zmax] }), aspect); focus = site; }
      else if (v === 'near2') { cam = fromPose(VW.best(r, { aspect, margin: 0.03, pitch: 0.7, yaws: [heroPose(1100 / 700).yaw], box: [bbH[0] - 600, bbH[1] - 600, h0.z0, bbH[2] + 600, bbH[3] + 600, z + 3200] }), aspect); focus = site; }
      else if (v === 'pathview') { const R = Math.max(bbH[2] - bbH[0], bbH[3] - bbH[1]) * 0.95, c = h0.c; cam = fromPose(VW.best(r, { aspect, margin: 0.03, pitch: 0.6, yaws: [heroPose(1100 / 700).yaw], box: [c[0] - R, c[1] - R, z, c[0] + R, c[1] + R, z + R * 0.9] }), aspect); focus = site; }
      else if (v === 'custom') { cam = persp(spec.eye, spec.target, spec.fov || 40, aspect); focus = spec.wide ? site : roofBox; if (spec.lens) { lens = spec.lens; focusAt = V(spec.target[0], spec.target[1], spec.target[2]); } }
      else if (v === 'axon') {
        const yaw = spec.yaw != null ? spec.yaw : heroPose(aspect).yaw, pit = spec.pitch != null ? spec.pitch : 0.6155;
        const hp = fromPose(heroPose(1100 / 700), 1100 / 700), fw = hp.getWorldDirection(new T.Vector3());
        const hz = Math.hypot(fw.x, fw.z) || 1, f3 = new T.Vector3(fw.x / hz * Math.cos(pit), -Math.sin(pit), fw.z / hz * Math.cos(pit));
        const b = spec.box || [bbH[0] - 2600, bbH[1] - 2600, 0, bbH[2] + 2600, bbH[3] + 2600, z + 3600];
        cam = ortho([f3.x, -f3.z, f3.y], boxPts(b), aspect, spec.margin || 0.04); focus = spec.wide === false ? roofBox : site;
      }
      else if (v === 'ortho') { cam = ortho(spec.fwd, boxPts(spec.box), aspect, spec.margin || 0.05, spec.up); focus = spec.wide ? site : roofBox; if (spec.cut != null) { const eye = cam.position, f = cam.getWorldDirection(new T.Vector3()); const p = V(spec.cut[0], spec.cut[1], spec.cut[2]); cam.near = p.clone().sub(eye).dot(f); cam.updateProjectionMatrix(); } }
      if (spec.dims) spec.dims.forEach((d) => dim(d.a, d.b, d.off, d.text, d));
      if (spec.notes) spec.notes.forEach((n) => notes.push(n));
      if (spec.arrows) spec.arrows.forEach((n) => arrows.push(n));
      if (spec.poche) spec.poche.forEach((n) => poche.push(n));
      if (spec.marks) spec.marks.forEach((m) => marks.push(Object.assign({}, m, { p: V(m.p[0], m.p[1], m.p[2]) })));
      if (spec.auto) spec.auto.forEach((k) => autoDims[k] && autoDims[k](r, h0, g0));
      if (cam.isOrthographicCamera && !ch.studio) { const fg = scene.fog; scene.fog = new T.Fog(fg.color.getHex(), 1e5, 2e5); later(() => { scene.fog = fg; }); }
      renderer.setPixelRatio(1); renderer.setSize(w, h, false);
      const N = spec.N || 1;
      if (N > 1) ms = await gather(cam, w, h, N, { focus: spec.focus || focus, depth: site, sunMap: spec.sunMap, skyMap: spec.skyMap, fill: spec.fill, lens, focusAt, nb: spec.nb, bias: spec.bias, sunSize: spec.sunSize });
      else { renderer.setRenderTarget(null); renderer.render(scene, cam); }
      const out = document.createElement('canvas'); out.width = w; out.height = h;
      const c2 = out.getContext('2d');
      c2.drawImage(renderer.domElement, 0, 0, w, h, 0, 0, w, h);
      if (spec.vignette) { const vg = c2.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.45, w / 2, h / 2, Math.hypot(w, h) * 0.6); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,' + spec.vignette + ')'); c2.fillStyle = vg; c2.fillRect(0, 0, w, h); }
      cam.updateMatrixWorld(true); cam.matrixWorldInverse.copy(cam.matrixWorld).invert();
      if (marks.length) drawMarks(c2, cam, w, h, !!spec.noHide);
      if (legend && !spec.noLegend) {
        const lw = Math.min(320, w - 60), lx = w - lw - 26, ly = h - 74;
        c2.fillStyle = 'rgba(255,255,255,.94)'; c2.beginPath(); c2.roundRect(lx - 16, ly - 34, lw + 32, 92, 14); c2.fill();
        const gr = c2.createLinearGradient(lx, 0, lx + lw, 0);
        [[0, '#2D1B4E'], [0.33, '#78286E'], [0.58, '#C83C50'], [0.75, '#EC6E2E'], [0.88, '#F9B233'], [1, '#FFEC96']].forEach(([a, cc]) => gr.addColorStop(a, cc));
        c2.fillStyle = gr; c2.beginPath(); c2.roundRect(lx, ly, lw, 16, 8); c2.fill();
        c2.font = '600 16px Inter, sans-serif'; c2.fillStyle = '#1F2937'; c2.textBaseline = 'middle'; c2.textAlign = 'left';
        c2.fillText('Sun on the roof over the year', lx, ly - 16);
        c2.font = '500 14px Inter, sans-serif'; c2.fillStyle = '#5B6472'; c2.fillText('Less', lx, ly + 34); c2.textAlign = 'right'; c2.fillText('Most', lx + lw, ly + 34); c2.textAlign = 'left';
      }
      if (dimsList.length || notes.length || arrows.length || poche.length) drawDims(c2, cam, w, h);
      data = out.toDataURL('image/jpeg', 0.93);
    } finally {
      SC.shotMode(false);
      sun.color.copy(sc0); hemi.color.copy(hc0); sun.intensity = si0; hemi.intensity = hi0;
      while (undo.length) { try { undo.pop()(); } catch (e) { console.error(e); } }
      renderer.setRenderTarget(null); renderer.setPixelRatio(pr); renderer.setSize(size.x, size.y, false); SC.resize();
      SC.setPaused(false);
    }
    return { data, ms };
  };

  /* ---------- the parts of a table lifted apart, each named ---------- */
  function explode(g) {
    const grp = (() => { let o = null; scene.traverse((x) => { if (x.isGroup && x.userData && x.userData.kind === 'table' && x.userData.id === g.id) o = x; }); return o; })();
    if (!grp) return;
    const order = []; for (const s of g.steel) if (!order.includes(s.type)) order.push(s.type);
    const steel = grp.children.filter((c) => c.userData && c.userData.part === 'steel');
    const lift = { purlin: 1150, rafter: 500, side: 0, rear: 0, column: 0, plate: 0, block: 0 };
    steel.forEach((m, i) => {
      const type = order[i];
      if (!type) { m.visible = false; later(() => { m.visible = true; }); return; }   // the bolts
      const dz = lift[type] || 0; m.userData.type = type;
      if (dz) { m.position.y += dz / 1000; later(() => { m.position.y -= dz / 1000; }); }
    });
    grp.children.forEach((c) => { if (c.userData && c.userData.part === 'module') { c.position.y += 2.1; later(() => { c.position.y -= 2.1; }); } });
    scene.traverse((x) => { if (x.userData && (x.userData.kind === 'la' || x.userData.la) && x.visible) { x.visible = false; later(() => { x.visible = true; }); } });
  }
  const autoDims = {};
  L3.info = () => { const r = res(), g = r.ours[0], h0 = house(); return { foot: g.foot, z: h0.z1, kg: { us: g.kg.us, vF: g.kg.vF, vB: g.kg.vB, low: g.kg.lowEdge, top: g.kg.topEdge }, c: [(g.foot[0][0] + g.foot[2][0]) / 2, (g.foot[0][1] + g.foot[2][1]) / 2], tilt: g.tiltDeg, yaw: heroPose(1100 / 700).yaw }; };
  L3.ready = () => !!(A.state.res && A.state.res.ours && A.state.res.ours.length);
})();

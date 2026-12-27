/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved.
   Developed by Shravan Chaudhary for ST Green Energy, Agra. Proprietary software:
   not for copying or redistribution without his written permission. */
/* Look trials for docs/look-accuracy-proposal.md (11 Dec 2026), run on the app's own page from outside the app (not part of it).
   TRY.shot(view, hour, changes) gives a JPEG of the 3D view only: view hero, near, low or frame; changes light, glass,
   ao (with noBands, r, t), under, focus, trees. Needs window.LAB (build-lab.mjs) for ao. */
(function () {
  const RP = window.RP, T = window.THREE, SC = RP.scene, CAM = RP.cam, VW = RP.views, A = RP.app, SH = RP.shade;
  const { renderer, scene } = SC.three;
  const TRY = (window.TRY = {});
  let sun = null, hemi = null;
  scene.traverse((x) => { if (x.isDirectionalLight) sun = x; if (x.isHemisphereLight) hemi = x; });
  const V = (x, y, z) => new T.Vector3(x / 1000, (z || 0) / 1000, -y / 1000);
  const res = () => A.state.res;

  /* glass: a clear coat over the cells, reflecting the sky, with the sun's glint */
  const glassSwapped = [];
  function glass(on) {
    if (on) scene.traverse((x) => {
      if (x.isMesh && x.userData && x.userData.kind === 'table' && x.userData.part === 'panel' && x.material && x.material.map && !x.userData.g0) {
        const m0 = x.material;
        x.userData.g0 = m0;
        x.material = new T.MeshPhysicalMaterial({ map: m0.map, color: m0.color, roughness: 0.6, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.045, envMap: m0.envMap, envMapIntensity: 1.25, transparent: m0.transparent, opacity: m0.opacity, depthWrite: m0.depthWrite, specularIntensity: 0.6 });
        glassSwapped.push(x);
      }
    });
    else { for (const x of glassSwapped) { x.material = x.userData.g0; delete x.userData.g0; } glassSwapped.length = 0; }
  }
  /* focus: the neighbours a little paler and greyer, as air between them and us */
  const focused = [];
  function focus(on) {
    const W = res().W;
    if (on) scene.traverse((x) => {
      if (!x.isMesh || !x.userData || x.userData.kind !== 'block' || x.userData.f0) return;
      const w = W.by.get(x.userData.id);
      if (!w || w.own) return;
      const m0 = x.material;
      if (!m0 || Array.isArray(m0) || !m0.color) return;
      const m = m0.clone();
      const hsl = {}; m.color.getHSL(hsl); m.color.setHSL(hsl.h, hsl.s * 0.45, Math.min(0.92, hsl.l * 0.82 + 0.16));
      x.userData.f0 = m0; x.material = m; focused.push(x);
    });
    else { for (const x of focused) { x.material = x.userData.f0; delete x.userData.f0; } focused.length = 0; }
  }
  /* sky shade under each table: the roof under the panels sees about half the sky */
  let under = null;
  function underTex() {
    const c = document.createElement('canvas'); c.width = 128; c.height = 128;
    const g = c.getContext('2d'), im = g.createImageData(128, 128);
    for (let j = 0; j < 128; j++) for (let i = 0; i < 128; i++) {
      const u = Math.abs(i / 127 - 0.5) * 2, v = Math.abs(j / 127 - 0.5) * 2;
      const e = Math.max(u, v), a = e < 0.62 ? 1 : Math.max(0, 1 - (e - 0.62) / 0.38);
      im.data[(j * 128 + i) * 4 + 3] = Math.round(255 * a * a * (3 - 2 * a));
    }
    g.putImageData(im, 0, 0);
    const t = new T.CanvasTexture(c); return t;
  }
  function underShade(on) {
    if (under) { scene.remove(under); under = null; }
    if (!on) return;
    under = new T.Group();
    const tex = underTex();
    const mt = new T.MeshBasicMaterial({ map: tex, color: 0x1c1712, transparent: true, opacity: 0.42, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 });
    for (const g of res().ours) {
      const f = g.steelFoot || g.foot, c = f.reduce((a, p) => [a[0] + p[0] / f.length, a[1] + p[1] / f.length], [0, 0]);
      // grown by up to 900 round the steel, kept on the roof the table stands on (its inside face)
      const roof = (g.surf && (g.surf.inner || g.surf.poly)) || null, G = RP.geo;
      const grow = f.map((p) => { const dx = p[0] - c[0], dy = p[1] - c[1], d = Math.hypot(dx, dy) || 1; let k = 900; while (k > 0 && roof && !G.inPoly(roof, p[0] + (dx / d) * k, p[1] + (dy / d) * k)) k -= 50; return [p[0] + (dx / d) * k, p[1] + (dy / d) * k]; });
      const z = g.base + 6, P = grow.map((p) => V(p[0], p[1], z));
      const geo = new T.BufferGeometry();
      geo.setAttribute('position', new T.Float32BufferAttribute([P[0], P[1], P[2], P[0], P[2], P[3]].flatMap((q) => [q.x, q.y, q.z]), 3));
      geo.setAttribute('uv', new T.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1], 2));
      geo.computeVertexNormals();
      const m = new T.Mesh(geo, mt.clone()); m.material.side = T.DoubleSide; m.renderOrder = 3;
      under.add(m);
    }
    scene.add(under);
  }

  /* trees: a crown of leaf clusters (cards with a picture of leaves, cut out), lit as one round mass,
     throwing a dappled shadow; a few branches inside; the crown's outline and density as the plan's */
  let treeBits = [];
  function leafTex() {
    const c = document.createElement('canvas'); c.width = 256; c.height = 256;
    const g = c.getContext('2d'); const r = (() => { let n = 4242; return () => { n = (Math.imul(n, 1664525) + 1013904223) >>> 0; return n / 4294967296; }; })();
    const cols = ['#2F5524', '#3C6A2B', '#4A7C33', '#5A8C3C', '#6B9A46', '#7DA851'];
    for (let i = 0; i < 70; i++) {
      const x = 30 + r() * 196, y = 30 + r() * 196, a = r() * Math.PI, L = 16 + r() * 18, W = 6 + r() * 6;
      if (Math.hypot(x - 128, y - 128) > 112) continue;
      g.save(); g.translate(x, y); g.rotate(a);
      g.fillStyle = cols[Math.floor(r() * cols.length)];
      g.beginPath(); g.ellipse(0, 0, L, W, 0, 0, Math.PI * 2); g.fill();
      g.strokeStyle = 'rgba(20,40,15,.35)'; g.lineWidth = 1; g.beginPath(); g.moveTo(-L, 0); g.lineTo(L, 0); g.stroke();
      g.restore();
    }
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t;
  }
  function trees(on) {
    for (const b of treeBits) { if (b.mesh) b.parent.remove(b.mesh); if (b.hid) for (const x of b.hid) x.visible = true; }
    treeBits = [];
    if (!on) return;
    const W = res().W, tex = leafTex();
    const mt = new T.MeshStandardMaterial({ map: tex, alphaTest: 0.45, side: T.DoubleSide, roughness: 0.85, metalness: 0 });
    const depth = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, map: tex, alphaTest: 0.45, side: T.DoubleSide });
    const bark = new T.MeshStandardMaterial({ color: '#5B4636', roughness: 0.95 });
    scene.traverse((grp) => {
      if (!grp.isGroup || !grp.userData || grp.userData.kind !== 'block') return;
      const w = W.by.get(grp.userData.id);
      if (!w || w.shape !== 'tree' || grp.userData.treeDone) return;
      const tr = RP.plan.treeOf(w.b, w.h);
      if (tr.form === 'palm') return;
      grp.userData.treeDone = true;
      const hid = [];
      grp.children.forEach((x) => { if (x.isMesh && x.material && /crown/.test(x.material.name || '') ) {} });
      // the lathe and the clumps are the meshes with the crown's green; hide them
      grp.traverse((x) => { if (x.isMesh && x.material && x.material.color && x.material.color.g > x.material.color.r * 1.25 && x.material.color.g > x.material.color.b * 1.25) { x.visible = false; hid.push(x); } });
      const cx = w.c[0] / 1000, cz = -w.c[1] / 1000, base = (w.z0 + tr.trunk) / 1000, R = tr.R / 1000, H = tr.crownH / 1000;
      let n = 9001 + (w.id.length * 97);
      const rnd = () => { n = (Math.imul(n, 1664525) + 1013904223) >>> 0; return n / 4294967296; };
      const pos = [], nor = [], uv = [];
      const count = Math.round(Math.min(1400, 220 + R * R * H * 26) * (tr.op < 0.6 ? 0.55 : 1));
      const midY = base + H * 0.5;
      for (let k = 0; k < count; k++) {
        // a point in the crown, more of them near its skin
        const q = 0.06 + 0.88 * rnd(), rr = R * tr.F.r(q), a = rnd() * Math.PI * 2, d = rr * Math.pow(rnd(), 0.35) * 0.98;
        const px = cx + Math.cos(a) * d, py = base + q * H + (rnd() - 0.5) * 0.25, pz = cz + Math.sin(a) * d;
        // its outward direction, from a point a little below the middle of the crown
        let ox = px - cx, oy = (py - midY) * (R / Math.max(0.3, H / 2)) + 0.35 * R, oz = pz - cz;
        const ol = Math.hypot(ox, oy, oz) || 1; ox /= ol; oy /= ol; oz /= ol;
        const s2 = (0.42 + rnd() * 0.36) * Math.max(0.8, Math.min(1.4, R / 2.2));
        // the card: a square turned at random
        const u = new T.Vector3(rnd() - 0.5, rnd() - 0.5, rnd() - 0.5).normalize(), v = new T.Vector3(rnd() - 0.5, rnd() - 0.5, rnd() - 0.5);
        v.sub(u.clone().multiplyScalar(v.dot(u))).normalize();
        const P = (i, j) => [px + (u.x * i + v.x * j) * s2 / 2, py + (u.y * i + v.y * j) * s2 / 2, pz + (u.z * i + v.z * j) * s2 / 2];
        const A = P(-1, -1), B = P(1, -1), C = P(1, 1), D = P(-1, 1);
        for (const Q of [A, B, C, A, C, D]) { pos.push(Q[0], Q[1], Q[2]); nor.push(ox, oy, oz); }
        uv.push(0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1);
      }
      const geo = new T.BufferGeometry();
      geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
      geo.setAttribute('normal', new T.Float32BufferAttribute(nor, 3));
      geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
      const mesh = new T.Mesh(geo, mt); mesh.castShadow = true; mesh.receiveShadow = true; mesh.customDepthMaterial = depth;
      // branches from the top of the trunk into the crown
      const bg = [];
      for (let k = 0; k < 5; k++) {
        const a = (k / 5) * Math.PI * 2 + rnd(), L = R * (0.55 + 0.3 * rnd()), up = H * (0.25 + 0.3 * rnd());
        const c = new T.CylinderGeometry(0.03, 0.07, Math.hypot(L, up), 6);
        c.translate(0, Math.hypot(L, up) / 2, 0);
        c.rotateZ(-Math.atan2(L, up)); c.rotateY(a);
        c.translate(cx, base + H * 0.05, cz);
        bg.push(c);
      }
      const all = new T.Group(); all.add(mesh);
      for (const c of bg) { const b = new T.Mesh(c, bark); b.castShadow = true; all.add(b); }
      grp.add(all);
      treeBits.push({ parent: grp, mesh: all, hid });
    });
  }

  function pose(view, aspect) {
    const r = res();
    const g0 = r.ours.find((k) => k.kg) || r.ours[0];
    if (view === 'hero') return VW.best(r, { aspect, margin: 0.05 });
    if (view === 'near') return VW.best(r, { box: VW.box(r, { tables: true, pad: 700 }), table: g0, pitch: 0.5, aspect, margin: 0.05 });
    if (view === 'low') return VW.best(r, { aspect, margin: 0.05, pitch: 0.42 });
    if (view === 'frame') {
      const L = (g0.fit && g0.fit.legs && g0.fit.legs.list) || [];
      const two = L.filter((l) => l.name === 'F1' || l.name === 'B1' || l.name === 'F2' || l.name === 'B2');
      const xs = two.map((l) => l.x), ys = two.map((l) => l.y);
      const box = [Math.min(...xs) - 500, Math.min(...ys) - 900, g0.base, Math.max(...xs) + 500, Math.max(...ys) + 900, g0.base + 2900];
      return VW.best(r, { box, table: g0, pitch: 0.3, aspect, margin: 0.02 });
    }
    return null;
  }
  TRY.shot = function (view, hour, ch, w, h) {
    ch = ch || {}; w = w || 1100; h = h || 700;
    const saved = CAM.state(), pr = renderer.getPixelRatio(), cam = SC.camera, aspect = cam.aspect, k = 2;
    glass(!!ch.glass); focus(!!ch.focus); underShade(!!ch.under); trees(!!ch.trees);
    let data = null;
    try {
      renderer.setPixelRatio(1); renderer.setSize(w * k, h * k, false);
      cam.aspect = w / h; cam.updateProjectionMatrix();
      SC.shotMode(true);
      SC.setSun(SH.sunAt(A.S.location, res().W.faces, '12-21', hour));
      if (ch.light) { sun.intensity *= 1.2; hemi.intensity *= 0.74; }
      CAM.go(pose(view, w / h), { now: true, keepOut: false });
      cam.updateMatrixWorld(true);
      const looks = []; if (ch.ao && ch.noBands) scene.traverse((x) => { if (x.isMesh && x.userData && x.userData.look && x.visible) { x.visible = false; looks.push(x); } });
      if (ch.ao) {
        const comp = new LAB.EffectComposer(renderer);
        comp.setPixelRatio(1); comp.setSize(w * k, h * k);
        comp.addPass(new LAB.RenderPass(scene, cam));
        const ao = new LAB.GTAOPass(scene, cam, w * k, h * k);
        ao.output = ch.aoOnly ? LAB.GTAOPass.OUTPUT.Denoise : LAB.GTAOPass.OUTPUT.Default;
        ao.blendIntensity = 1;
        ao.updateGtaoMaterial({ radius: ch.r || 0.9, distanceExponent: 1.4, thickness: ch.t || 1.2, scale: 1.0, samples: 16, distanceFallOff: 1.0 });
        ao.updatePdMaterial({ lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 6, rings: 2, samples: 16 });
        comp.addPass(ao);
        comp.addPass(new LAB.OutputPass());
        comp.render();
        comp.dispose && comp.dispose();
      } else renderer.render(scene, cam);
      for (const x of looks) x.visible = true;
      const out = document.createElement('canvas'); out.width = w; out.height = h;
      const c2 = out.getContext('2d'); c2.imageSmoothingEnabled = true; c2.imageSmoothingQuality = 'high';
      c2.drawImage(renderer.domElement, 0, 0, w * k, h * k, 0, 0, w, h);
      data = out.toDataURL('image/jpeg', 0.92);
    } finally {
      glass(false); focus(false); underShade(false); trees(false); res().W && SC.three.scene.traverse((g) => { if (g.userData) delete g.userData.treeDone; });
      SC.shotMode(false);
      renderer.setPixelRatio(pr); cam.aspect = aspect; SC.resize();
      CAM.setState(saved);
    }
    return data;
  };
  TRY.ready = () => !!(A.state.res && A.state.res.ours && A.state.res.ours.length);
})();

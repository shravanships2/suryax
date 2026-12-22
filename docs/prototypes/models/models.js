/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved.
   Developed by Shravan Chaudhary for ST Green Energy, Agra. Proprietary software:
   not for copying or redistribution without his written permission. */
/* The tenth paper (docs/models-proposal.md), 23 Dec 2026: models tried on the app's own 3D scene. Nothing of this is in
   the app. run.cjs opens a plan in the app as it is, takes the picture ("now"), then calls window.MODELS.all(), which
   hides the model of 5.3 to 6.11 of each kind it has a new one for and draws the new one in its place, with the app's
   own light, shadows and look A ("proposed"). Each new model keeps the size the plan gives the object, and a tree keeps
   the outline the engine shades with (RP.plan.treeOf), so the picture and the shade stay one thing.
   The leaves are the trial of 12 Dec (look3-page.js), which never went into a build. */
(function () {
  const RP = window.RP, T = window.THREE, SC = RP.scene, PL = RP.plan;
  const { renderer, scene } = SC.three;
  const M = (window.MODELS = {});
  const res = () => RP.app.state.res;
  const V = (x, y, z) => new T.Vector3(x / 1000, (z || 0) / 1000, -y / 1000);
  const std = (color, rough, metal, more) => new T.MeshStandardMaterial(Object.assign({ color, roughness: rough == null ? 0.8 : rough, metalness: metal || 0 }, more || {}));
  const groups = () => { const g = []; scene.traverse((x) => { if (x.isGroup && x.userData && x.userData.kind === 'block') g.push(x); }); return g; };
  const put = (grp, geo, mat, cast, recv) => { const m = new T.Mesh(geo, mat); m.castShadow = cast !== false; m.receiveShadow = recv !== false; grp.add(m); return m; };
  const hide = (grp, test) => grp.traverse((x) => { if ((x.isMesh || x.isLineSegments || x.isLine) && (!test || test(x))) x.visible = false; });
  // a bar between two points (metres), round or square
  const bar = (a, b, r, sides) => { const d = b.clone().sub(a), L = d.length(); const g = new T.CylinderGeometry(r, r, L, sides || 8); g.translate(0, L / 2, 0); const q = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize()); g.applyQuaternion(q); g.translate(a.x, a.y, a.z); return g; };
  const rndOf = (seed) => { let n = seed >>> 0; return () => { n = (Math.imul(n, 1664525) + 1013904223) >>> 0; return n / 4294967296; }; };
  const WHITE = '#EEF0F1';   // the surroundings in look A

  /* ---------- trees: leaves on the engine's own outline ---------- */
  function leafTex() {
    const c = document.createElement('canvas'); c.width = 256; c.height = 256;
    const g = c.getContext('2d'), r = rndOf(4242);
    const cols = ['#2F5524', '#3C6A2B', '#4A7C33', '#5A8C3C', '#6B9A46', '#7DA851'];
    for (let i = 0; i < 70; i++) {
      const x = 30 + r() * 196, y = 30 + r() * 196, a = r() * Math.PI, L = 16 + r() * 18, Wd = 6 + r() * 6;
      if (Math.hypot(x - 128, y - 128) > 112) continue;
      g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = cols[Math.floor(r() * cols.length)];
      g.beginPath(); g.ellipse(0, 0, L, Wd, 0, 0, Math.PI * 2); g.fill(); g.restore();
    }
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t;
  }
  M.trees = function () {
    const W = res().W, tex = leafTex(); let n = 0;
    const mt = new T.MeshStandardMaterial({ map: tex, alphaTest: 0.45, side: T.DoubleSide, roughness: 0.85, metalness: 0 });
    const depth = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, map: tex, alphaTest: 0.45, side: T.DoubleSide });
    const bark = std('#5B4636', 0.95), core = std('#27481F', 0.95);
    for (const grp of groups()) {
      const w = W.by.get(grp.userData.id);
      if (!w || w.shape !== 'tree') continue;
      const tr = PL.treeOf(w.b, w.h);
      if (tr.form === 'palm') continue;
      const cx = w.c[0] / 1000, cz = -w.c[1] / 1000, base = (w.z0 + tr.trunk) / 1000, R = tr.R / 1000, H = tr.crownH / 1000;
      const green = (x) => x.isMesh && x.visible && x.material && x.material.color && x.material.color.g > x.material.color.r * 1.25 && x.material.color.g > x.material.color.b * 1.25;
      const olds = []; grp.traverse((x) => { if (green(x)) olds.push(x); });
      for (const x of olds) {
        x.visible = false;
        const g2 = x.geometry.clone(); g2.translate(-cx, -(base + H * 0.5), -cz); g2.scale(0.74, 0.82, 0.74); g2.translate(cx, base + H * 0.5, cz);
        put(grp, g2, core, true, false);
      }
      const rnd = rndOf(9001 + w.id.length * 97 + Math.round(R * 100));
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
      const mesh = put(grp, geo, mt); mesh.customDepthMaterial = depth;
      for (let k = 0; k < 5; k++) {
        const a = (k / 5) * Math.PI * 2 + rnd(), L = R * (0.55 + 0.3 * rnd()), up = H * (0.25 + 0.3 * rnd());
        put(grp, bar(new T.Vector3(cx, base + H * 0.05, cz), new T.Vector3(cx + Math.cos(a) * L, base + H * 0.05 + up, cz + Math.sin(a) * L), 0.05, 6), bark, true, false);
      }
      n++;
    }
    return n;
  };

  /* ---------- the palm: fronds with their leaflets ---------- */
  function frondTex() {
    const c = document.createElement('canvas'); c.width = 256; c.height = 96;
    const g = c.getContext('2d'); g.lineCap = 'round';
    g.strokeStyle = '#56803A'; g.lineWidth = 4; g.beginPath(); g.moveTo(2, 48); g.lineTo(252, 48); g.stroke();
    for (let x = 14; x < 250; x += 7) {
      const t = x / 256, len = 44 * Math.sin(Math.PI * Math.min(1, 0.12 + t * 0.95)) + 4;
      for (const s of [-1, 1]) { g.strokeStyle = ['#3F6E2A', '#4C7D31', '#5E9140'][(x + (s > 0 ? 1 : 0)) % 3]; g.lineWidth = 3.2; g.beginPath(); g.moveTo(x, 48); g.lineTo(x + 16, 48 + s * len); g.stroke(); }
    }
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t;
  }
  M.palms = function () {
    const W = res().W, tex = frondTex(); let n = 0;
    const mt = new T.MeshStandardMaterial({ map: tex, alphaTest: 0.4, side: T.DoubleSide, roughness: 0.8 });
    const depth = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, map: tex, alphaTest: 0.4, side: T.DoubleSide });
    for (const grp of groups()) {
      const w = W.by.get(grp.userData.id);
      if (!w || w.shape !== 'tree') continue;
      const tr = PL.treeOf(w.b, w.h);
      if (tr.form !== 'palm') continue;
      hide(grp, (x) => x.isMesh && x.material && x.material.color && x.material.color.g > x.material.color.r * 1.2 && x.geometry.attributes.position.count > 60);
      const cx = w.c[0] / 1000, cz = -w.c[1] / 1000, R = tr.R / 1000, top = (w.z0 + tr.trunk) / 1000 + (tr.crownH / 1000) * 0.45, rnd = rndOf(77 + w.id.length * 31);
      for (let k = 0; k < 18; k++) {
        const a = (k / 18) * Math.PI * 2 + rnd() * 0.25, up = k % 3 === 0, L = R * (up ? 0.8 : 0.98 + 0.12 * rnd()), wd = Math.max(0.55, R * 0.5), droop = up ? 0.2 : 0.55 + 0.4 * rnd(), rise = up ? 0.75 : 0.28;
        const g = new T.PlaneGeometry(L, wd, 8, 1); g.translate(L / 2, 0, 0); g.rotateX(-Math.PI / 2);
        const pos = g.attributes.position;
        for (let i = 0; i < pos.count; i++) { const x = pos.getX(i); pos.setY(i, -droop * (x * x) / L + rise * x); }
        g.computeVertexNormals(); g.rotateY(a); g.translate(cx, top, cz);
        const m = put(grp, g, mt, true, false); m.customDepthMaterial = depth;
      }
      n++;
    }
    return n;
  };

  /* ---------- the dish: an offset dish on its mast, its arm and LNB, aimed as a DTH dish in Agra is (south-east) ---------- */
  M.dishes = function () {
    const W = res().W; let n = 0;
    const shell = std('#D9DCDF', 0.55, 0.1, { side: T.DoubleSide }), steel = std('#8E959C', 0.5, 0.5), dark = std('#3B3F44', 0.6, 0.2);
    for (const grp of groups()) {
      const w = W.by.get(grp.userData.id);
      if (!w || w.kind !== 'dish') continue;
      hide(grp);
      const R = Math.max(0.25, Math.min(0.6, (w.bb[2] - w.bb[0]) / 2000)), top = Math.min(w.h / 1000, 1.0);
      const foot = V(w.c[0], w.c[1], w.z0), head = foot.clone().add(new T.Vector3(0, top * 0.72, 0));
      put(grp, bar(foot, head, 0.022, 10), steel);
      const plate = new T.CylinderGeometry(0.09, 0.09, 0.012, 12); plate.translate(foot.x, foot.y + 0.006, foot.z); put(grp, plate, steel);
      const d2 = PL.vecOf(W, 150), dir = new T.Vector3(d2[0], 0, -d2[1]).normalize(), el = 38 * Math.PI / 180;
      const axis = dir.clone().multiplyScalar(Math.cos(el)).add(new T.Vector3(0, Math.sin(el), 0)).normalize();
      const upv = new T.Vector3(0, 1, 0).sub(axis.clone().multiplyScalar(axis.y)).normalize();
      const f = R * R / (4 * R * 0.2), pts = [];
      for (let i = 0; i <= 10; i++) { const r = R * i / 10; pts.push(new T.Vector2(Math.max(0.001, r), r * r / (4 * f))); }
      const dish = new T.LatheGeometry(pts, 28); dish.scale(0.93, 1, 1);
      const q = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), axis);
      const vtx = head.clone().add(axis.clone().multiplyScalar(0.06)).add(upv.clone().multiplyScalar(R * 0.35));
      dish.applyQuaternion(q); dish.translate(vtx.x, vtx.y, vtx.z); put(grp, dish, shell);
      const rim = new T.TorusGeometry(R * 0.965, 0.008, 6, 28); rim.rotateX(Math.PI / 2); rim.scale(0.93, 1, 1); rim.applyQuaternion(q);
      const rc = vtx.clone().add(axis.clone().multiplyScalar(R * R / (4 * f))); rim.translate(rc.x, rc.y, rc.z); put(grp, rim, steel);
      put(grp, bar(head, vtx, 0.03, 8), steel);
      const low = rc.clone().add(upv.clone().multiplyScalar(-R * 0.96)), lnb = vtx.clone().add(axis.clone().multiplyScalar(f * 0.92)).add(upv.clone().multiplyScalar(-R * 0.55));
      put(grp, bar(low, lnb, 0.011, 6), steel);
      put(grp, bar(lnb.clone().add(axis.clone().multiplyScalar(0.05)), lnb.clone().add(axis.clone().multiplyScalar(-0.07)), 0.03, 10), dark);
      n++;
    }
    return n;
  };

  /* ---------- the solar water heater: evacuated tubes under an insulated tank, on its stand ---------- */
  M.heaters = function () {
    const W = res().W; let n = 0;
    const tank = std('#E9E9E4', 0.45, 0.25), cap = std('#55657A', 0.5, 0.2), tube = std('#101C36', 0.22, 0.35), alu = std('#B4BAC1', 0.45, 0.6);
    for (const grp of groups()) {
      const w = W.by.get(grp.userData.id);
      if (!w || w.kind !== 'heater' || !w.poly || w.poly.length !== 4) continue;
      hide(grp);
      // the long side carries the tank; the tubes run down to the side that faces the front of the house
      const p = w.poly, e01 = Math.hypot(p[1][0] - p[0][0], p[1][1] - p[0][1]), e12 = Math.hypot(p[2][0] - p[1][0], p[2][1] - p[1][1]);
      const a0 = e01 >= e12 ? [p[0], p[1], p[3]] : [p[1], p[2], p[0]];
      let o = a0[0], lx = [a0[1][0] - o[0], a0[1][1] - o[1]], ly = [a0[2][0] - o[0], a0[2][1] - o[1]];
      if (ly[1] < 0) { o = [o[0] + ly[0], o[1] + ly[1]]; ly = [-ly[0], -ly[1]]; }      // ly runs to the rear
      const L = Math.hypot(lx[0], lx[1]), D = Math.hypot(ly[0], ly[1]), ux = [lx[0] / L, lx[1] / L], uy = [ly[0] / D, ly[1] / D];
      const at = (s, t, z) => V(o[0] + ux[0] * s + uy[0] * t, o[1] + ux[1] * s + uy[1] * t, w.z0 + z);
      const Hh = w.h, r = Math.min(230, Hh * 0.17), zc = Hh - r - 20, tb = D - r - 60;
      put(grp, bar(at(40, tb, zc), at(L - 40, tb, zc), r / 1000, 20), tank);
      for (const s of [40, L - 40]) put(grp, bar(at(s - 12, tb, zc), at(s + 12, tb, zc), (r + 6) / 1000, 20), cap);
      const nT = Math.max(6, Math.round((L - 260) / 115)), s0 = (L - (nT - 1) * 115) / 2;
      for (let i = 0; i < nT; i++) put(grp, bar(at(s0 + i * 115, tb - r * 0.55, zc - r * 0.75), at(s0 + i * 115, 90, 150), 0.029, 8), tube);
      put(grp, bar(at(60, 80, 130), at(L - 60, 80, 130), 0.022, 4), alu);
      for (const s of [90, L - 90]) {
        put(grp, bar(at(s, tb, 0), at(s, tb, zc - r), 0.016, 4), alu); put(grp, bar(at(s, 80, 0), at(s, 80, 130), 0.016, 4), alu);
        put(grp, bar(at(s, 80, 130), at(s, tb, zc - r), 0.016, 4), alu); put(grp, bar(at(s, 80, 20), at(s, tb, 20), 0.014, 4), alu);
      }
      put(grp, bar(at(90, tb, zc * 0.45), at(L - 90, tb, zc - r), 0.012, 4), alu);
      n++;
    }
    return n;
  };

  /* ---------- the AC outdoor unit: the guard over its fan, on the face the app already gives the fan ---------- */
  M.acs = function () {
    const W = res().W; let n = 0;
    const wire = std('#D5D8DB', 0.5, 0.4), hub = std('#C4C8CC', 0.5, 0.3);
    for (const grp of groups()) {
      const w = W.by.get(grp.userData.id);
      if (!w || w.kind !== 'ac') continue;
      let fan = null; grp.traverse((x) => { if (x.isMesh && x.material && x.material.color && x.material.color.r < 0.25 && x.material.color.g < 0.25) fan = x; });
      if (!fan) continue;
      fan.geometry.computeBoundingBox(); const bb = fan.geometry.boundingBox, c = bb.getCenter(new T.Vector3()), sz = bb.getSize(new T.Vector3());
      const r = Math.max(sz.x, sz.y, sz.z) / 2, nrm = new T.Vector3(sz.x < 0.01 ? 1 : 0, 0, sz.z < 0.01 ? 1 : 0);
      const body = V(w.c[0], w.c[1], (w.z0 + w.z1) / 2); if (c.clone().sub(body).dot(nrm) < 0) nrm.negate();
      const q = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 0, 1), nrm), at = c.clone().add(nrm.clone().multiplyScalar(0.012));
      for (const k of [1, 0.72, 0.44]) { const t = new T.TorusGeometry(r * k, 0.006, 5, 28); t.applyQuaternion(q); t.translate(at.x, at.y, at.z); put(grp, t, wire, false, false); }
      for (let i = 0; i < 4; i++) { const a = i * Math.PI / 4, d = new T.Vector3(Math.cos(a), Math.sin(a), 0).applyQuaternion(q).multiplyScalar(r); put(grp, bar(at.clone().sub(d), at.clone().add(d), 0.005, 4), wire, false, false); }
      const h2 = new T.CylinderGeometry(r * 0.2, r * 0.2, 0.012, 14); h2.rotateX(Math.PI / 2); h2.applyQuaternion(q); h2.translate(at.x, at.y, at.z); put(grp, h2, hub, false, false);
      n++;
    }
    return n;
  };

  /* ---------- the pole: its cross arm with three insulators, a street light on its arm ---------- */
  M.poles = function () {
    const W = res().W; let n = 0;
    const mat = std(WHITE, 0.9), grey = std('#C9CCD0', 0.8);
    for (const grp of groups()) {
      const w = W.by.get(grp.userData.id);
      if (!w || w.kind !== 'pole') continue;
      const top = V(w.c[0], w.c[1], w.z1), d2 = PL.vecOf(W, 90), ax = new T.Vector3(d2[0], 0, -d2[1]).normalize(), side = new T.Vector3(-ax.z, 0, ax.x);
      const y = top.y - 0.35, c = new T.Vector3(top.x, y, top.z);
      put(grp, bar(c.clone().add(ax.clone().multiplyScalar(-0.8)), c.clone().add(ax.clone().multiplyScalar(0.8)), 0.045, 4), mat);
      for (const k of [-0.7, 0, 0.7]) { const b = c.clone().add(ax.clone().multiplyScalar(k)); put(grp, bar(b, b.clone().add(new T.Vector3(0, 0.2, 0)), 0.035, 8), grey); }
      const a0 = new T.Vector3(top.x, top.y - 1.6, top.z), a1 = a0.clone().add(side.clone().multiplyScalar(1.1)).add(new T.Vector3(0, 0.35, 0));
      put(grp, bar(a0, a1, 0.025, 6), mat);
      const lamp = new T.BoxGeometry(0.42, 0.07, 0.16); lamp.lookAt(side); lamp.rotateY(Math.PI / 2); lamp.translate(a1.x + side.x * 0.15, a1.y, a1.z + side.z * 0.15); put(grp, lamp, grey);
      n++;
    }
    return n;
  };

  /* ---------- the street at the front of the house: a road, its two edges, the plot's edge ---------- */
  M.street = function (o) {
    o = o || {};
    const W = res().W, H = W.house, bb = H.bb, g = new T.Group();
    let x0 = bb[0], x1 = bb[2];
    for (const w of W.list) if (w.kind === 'neighbour' && w.bb) { x0 = Math.min(x0, w.bb[0]); x1 = Math.max(x1, w.bb[2]); }
    x0 -= 9000; x1 += 9000;
    const y1 = bb[1] - (o.set || 1500), y0 = y1 - (o.width || 6000);
    const quad = (xa, xb, ya, yb, z, mat) => { const ge = new T.PlaneGeometry((xb - xa) / 1000, (yb - ya) / 1000); ge.rotateX(-Math.PI / 2); ge.translate((xa + xb) / 2000, z / 1000, -(ya + yb) / 2000); const m = new T.Mesh(ge, mat); m.receiveShadow = true; g.add(m); return m; };
    quad(x0, x1, y0, y1, 12, std('#B9B7B1', 0.95));
    for (const y of [y0, y1]) quad(x0, x1, y - 90, y + 90, 16, std('#E6E3DC', 0.9));
    const dash = std('#EDEBE5', 0.9), ym = (y0 + y1) / 2;
    for (let x = x0 + 800; x < x1 - 2000; x += 4500) quad(x, x + 2200, ym - 55, ym + 55, 15, dash);
    scene.add(g);
    return 1;
  };

  M.all = function (o) {
    o = o || {};
    const out = { trees: M.trees(), palms: M.palms(), dishes: M.dishes(), heaters: M.heaters(), acs: M.acs(), poles: M.poles(), street: o.street ? M.street(o.street === true ? {} : o.street) : 0 };
    SC.request();
    return out;
  };
  // what one frame costs: draw calls and triangles
  M.cost = () => { renderer.info.autoReset = true; SC.request(); return new Promise((ok) => setTimeout(() => ok({ calls: renderer.info.render.calls, triangles: renderer.info.render.triangles }), 700)); };
})();

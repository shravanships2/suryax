/* runs inside the app's page: the reference house as a plan of the app, its camera, one picture as the live view draws it */
window.LAB = (() => {
  const RP = window.RP, A = RP.app;
  const T = window.THREE;
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const ready = async () => { for (let i = 0; i < 2400 && (A.state.busy || !A.state.res); i++) await wait(50); };
  // the house of the website's pictures (house.py), to the millimetre
  function refPlan(o) {
    o = o || {};
    const PL = RP.plan, S = A.S, p = PL.newPlan(S, { faces: 180, l: 12000, w: 9000, floors: 1, measured: true });
    p.id = 'lab'; p.site.customer = 'Lab';
    const H = p.blocks[0]; H.par = { h: 900, t: 230 };
    const add = (k, at, q) => { const b = PL.makeBlock(p, k, at, q); p.blocks.push(b); return b; };
    const m = add('mumty', [1500, 1800], { on: H.id, l: 3000, w: 3600, h: 2700 });
    m.par = { h: 0, t: 115 };
    const t = add('tank', [1250, 1550], { on: m.id }); t.d = 1120; t.h = 1300; t.look = 'black';
    p.solar.target = { kw: 6 }; Object.assign(p.solar, { watt: 625, L: 2382, W: 1134, T: 30 });
    const tb = RP.solar.makeTable(p, H.id, [8800, 6400], 0, null, null, '2x5'); tb.locked = 'pos'; p.tables.push(tb); p.solar.mode = 'hand';
    p.view = { day: '12-21', time: o.time || 12 };
    if (o.next) for (const f of o.next) f(p, add, H);
    return p;
  }
  let nth = 0;
  async function open(p) { p.id = 'lab' + ++nth; await RP.store.savePlan(p); await A.openPlan(p.id); await ready(); await wait(300); return A.state.res; }
  async function openRef(o) {
    const p = refPlan(o); await open(p);
    // the table's back edge 300 inside the north parapet, its east edge 325 inside the east one
    const g = A.state.res.tables.find((t) => t.ours); const bb = (q) => [Math.min(...q.map((c) => c[0])), Math.min(...q.map((c) => c[1])), Math.max(...q.map((c) => c[0])), Math.max(...q.map((c) => c[1]))];
    const b = bb(g.foot), dx = 12000 - 325 - b[2], dy = 9000 - 300 - b[3];
    A.change((q) => { const x = q.tables[0]; if (x.at) x.at = [x.at[0] + dx, x.at[1] + dy]; else { x.cx += dx; x.cy += dy; } }, { keepPanels: true }); await ready(); await wait(300);
    const b2 = bb(A.state.res.tables.find((t) => t.ours).foot);
    return { b, b2, z: A.state.res.W.house.z1, floors: A.state.res.W.house.b.floors };
  }
  function hour(day, t) { A.setDay(day || '12-21'); A.setTime(t); }
  // Blender's camera(): perspective, looking along -dir, so that all points fit. Points in mm of the app's world (z up)
  function blenderCam(pts, dir, lens, aspect, margin, deg) {
    const unit = (v) => { const l = Math.hypot(...v); return v.map((x) => x / l); }, dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
    const d = unit(dir), P = pts.map((p) => p.map((x) => x / 1000));
    let c = [0, 1, 2].map((k) => P.reduce((s, p) => s + p[k], 0) / P.length);
    const right = unit(cross([0, 0, 1], d)), up = cross(d, right);
    let tx, ty; if (aspect >= 1) { tx = 18 / lens; ty = tx / aspect; } else { ty = 18 / lens; tx = ty * aspect; }
    let dist = 10;
    for (let i = 0; i < 40; i++) {
      const cam = c.map((x, k) => x + d[k] * dist); let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
      for (const p of P) { const v = p.map((x, k) => x - cam[k]), dep = -dot(v, d), X = dot(v, right) / dep / tx, Y = dot(v, up) / dep / ty; x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y); }
      const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, ext = Math.max(x1 - x0, y1 - y0) / 2;
      c = c.map((x, k) => x + right[k] * cx * tx * dist + up[k] * cy * ty * dist); dist *= ext / (1 - margin);
    }
    const eye = c.map((x, k) => x + d[k] * dist);
    return { eye, at: c, fovY: 2 * Math.atan(ty) * 180 / Math.PI, turn: deg || 0 };
  }
  // the ring of roof7.py: its middle is the middle of the roof
  function spinCam(deg, aspect, z) {
    const pts = [], zr = z;
    for (const h of [-1500, 900]) for (let i = 0; i < 24; i++) { const a = i / 24 * 2 * Math.PI; pts.push([6000 + 7822 * Math.cos(a), 4500 + 7822 * Math.sin(a), zr + h]); }
    for (let i = 0; i < 24; i++) { const a = i / 24 * 2 * Math.PI; pts.push([6000 + 5700 * Math.cos(a), 4500 + 5700 * Math.sin(a), zr + 4100]); }
    const c = blenderCam(pts, [0.60, -0.64, 0.52], 55, aspect, 0);
    const t = deg * Math.PI / 180, rot = (p) => { const x = p[0] - 6, y = p[1] - 4.5; return [6 + x * Math.cos(t) - y * Math.sin(t), 4.5 + x * Math.sin(t) + y * Math.cos(t), p[2]]; };
    return { eye: rot(c.eye), at: rot(c.at), fovY: c.fovY };
  }
  function shot(w, h, cam, o) {
    o = o || {}; window.SURYAX_GATHER = o.gather || window.LABG || 1;
    const SC = RP.scene, cm = SC.camera, keep = { f: cm.fov, p: cm.position.clone(), r: cm.quaternion.clone(), n: cm.near };
    if (o.before) o.before(SC);
    const c = SC.shot(w, h, () => {
      cm.fov = cam.fovY; cm.position.set(cam.eye[0], cam.eye[2], -cam.eye[1]); cm.up.set(0, 1, 0); cm.lookAt(cam.at[0], cam.at[2], -cam.at[1]);
      cm.updateProjectionMatrix(); cm.updateMatrixWorld(true);
    });
    cm.fov = keep.f; cm.position.copy(keep.p); cm.quaternion.copy(keep.r); cm.updateProjectionMatrix();
    return c.toDataURL('image/png');
  }
  return { refPlan, open, openRef, hour, blenderCam, spinCam, shot, wait, ready };
})();
/* the deep green of the references behind everything, the far ground and the sky away */
LAB.green = () => { const T = THREE, sc = RP.scene.three.scene; sc.background = new T.Color().setRGB(15 / 255, 53 / 255, 20 / 255, T.SRGBColorSpace); sc.fog = null; sc.traverse((x) => { if (x.isMesh && x.geometry.type === 'SphereGeometry' && x.geometry.parameters.radius === 1400) x.visible = false; if (x.isMesh && x.geometry.type === 'PlaneGeometry' && x.geometry.parameters.width === 1200) x.visible = false; }); };
/* the scene as it stands, for Blender: every lit mesh with its colour and shine (no pictures on it) */
LAB.dump = (hide) => {
  const T = THREE, sc = RP.scene.three.scene, out = []; sc.updateMatrixWorld(true);
  sc.traverse((x) => {
    if (!x.isMesh || !x.geometry.attributes.position) return; let v = true; for (let p = x; p; p = p.parent) if (p.visible === false) v = false; if (!v) return;
    const ms = Array.isArray(x.material) ? x.material : [x.material]; if (!ms[0].isMeshStandardMaterial) return; if (x.geometry.parameters && x.geometry.parameters.width === 1200) return;
    const g = x.geometry.index ? x.geometry.toNonIndexed() : x.geometry, P = g.attributes.position, w = new T.Vector3(), groups = g.groups.length && ms.length > 1 ? g.groups : [{ start: 0, count: P.count, materialIndex: 0 }];
    for (const q of groups) { const m = ms[q.materialIndex] || ms[0]; if (m.visible === false) continue; const pos = []; for (let i = q.start; i < Math.min(P.count, q.start + q.count); i++) { w.fromBufferAttribute(P, i).applyMatrix4(x.matrixWorld); pos.push(+w.x.toFixed(4), +(-w.z).toFixed(4), +w.y.toFixed(4)); } out.push({ k: m.userData.key || '', c: m.color.toArray().map((v) => +v.toFixed(4)), r: m.roughness, m: m.metalness, o: m.transparent ? m.opacity : 1, a: m.alphaTest || 0, p: pos }); }
  });
  return JSON.stringify(out);
};
/* the scene for Blender, with the app's own finishes: every lit mesh, its texture coordinates, the pictures as raw numbers, the unevenness */
LAB.isEarth = (x) => !!(x.userData && x.isMesh && (x.userData.ground || (x.userData.nobake && x.material && x.material.isMeshStandardMaterial && x.geometry.boundingSphere && x.geometry.boundingSphere.radius > 200)));
/* the colour of the ground itself, seen from above without sun and shade: R metres round the middle of the site, n points wide */
LAB.earth = (R, n) => {
  const T = THREE, SC = RP.scene, t = SC.three, sc = t.scene, r = t.renderer, W = RP.app.state.res.W, c = [(W.bb[0] + W.bb[2]) / 2000, (W.bb[1] + W.bb[3]) / 2000], off = [], lights = [], keep = r.toneMapping, vis = [];
  sc.traverse((x) => { if (x.isMesh && x.geometry.boundingSphere == null) x.geometry.computeBoundingSphere(); });
  sc.traverse((x) => { if ((x.isMesh || x.isSprite || x.isLine || x.isLineSegments || x.isPoints) && !LAB.isEarth(x) && x.visible) { off.push(x); x.visible = false; } if (x.isLight) { lights.push([x, x.intensity, x.color.clone(), x.groundColor && x.groundColor.clone()]); if (x.isDirectionalLight) x.intensity = 0; else { x.intensity = 1; x.color.setRGB(Math.PI, Math.PI, Math.PI); if (x.groundColor) x.groundColor.setRGB(Math.PI, Math.PI, Math.PI); } } });
  const cam = new T.OrthographicCamera(-R, R, R, -R, 1, 200); cam.rotation.order = 'YXZ'; cam.position.set(c[0], 100, -c[1]); cam.rotation.set(-Math.PI / 2, 0, 0); cam.updateMatrixWorld(true);
  const rt = new T.WebGLRenderTarget(n, n, { type: T.UnsignedByteType }), px = new Uint8Array(n * n * 4), bg = sc.background; sc.background = new T.Color(0, 0, 0); r.toneMapping = T.NoToneMapping;
  r.setRenderTarget(rt); r.clear(); r.render(sc, cam); r.readRenderTargetPixels(rt, 0, 0, n, n, px); r.setRenderTarget(null); r.toneMapping = keep; sc.background = bg;
  for (const x of off) x.visible = true; for (const [x, i, a, b] of lights) { x.intensity = i; x.color.copy(a); if (b) x.groundColor.copy(b); } rt.dispose();
  let s = ''; for (let i = 0; i < px.length; i += 32768) s += String.fromCharCode.apply(null, px.subarray(i, i + 32768));
  return { R, n, c, d: btoa(s) };
};
LAB.dump2 = () => {
  const T = THREE, sc = RP.scene.three.scene, out = [], pics = {}; sc.updateMatrixWorld(true);
  const b64 = (a) => { const u = new Uint8Array(a.buffer, a.byteOffset, a.byteLength); let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode.apply(null, u.subarray(i, i + 32768)); return btoa(s); };
  const pic = (t) => {
    if (!t || !t.image) return null; const id = 't' + t.id; if (pics[id]) return id; const im = t.image; let w = im.width, h = im.height, d = im.data, up = 1;
    if (!d) { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.drawImage(im, 0, 0); d = new Uint8Array(x.getImageData(0, 0, w, h).data.buffer); up = t.flipY ? -1 : 1; }
    if (!(d instanceof Uint8Array || d instanceof Uint8ClampedArray)) return null;
    pics[id] = { w, h, up, srgb: t.colorSpace === T.SRGBColorSpace, d: b64(new Uint8Array(d.buffer, d.byteOffset, d.byteLength)), rep: [t.repeat.x, t.repeat.y], off: [t.offset.x, t.offset.y] }; return id;
  };
  sc.traverse((x) => {
    if (!x.isMesh || !x.geometry.attributes.position) return; const earth = LAB.isEarth(x); if (earth && !x.visible) return; let v = true; for (let p = x; p; p = p.parent) if (p.visible === false) v = false; if (!v) return;
    const ms = Array.isArray(x.material) ? x.material : [x.material]; if (!ms[0].isMeshStandardMaterial) return;
    const g = x.geometry.index ? x.geometry.toNonIndexed() : x.geometry, P = g.attributes.position, U = g.attributes.uv, C = g.attributes.color, w = new T.Vector3(), groups = g.groups.length && ms.length > 1 ? g.groups : [{ start: 0, count: P.count, materialIndex: 0 }];
    const N = x.isInstancedMesh ? x.count : 1, M4 = new T.Matrix4();
    for (const q of groups) {
      const m = ms[q.materialIndex] || ms[0]; if (m.visible === false) continue; const a = q.start, b = Math.min(P.count, q.start + q.count), n = Math.max(0, b - a); if (!n) continue;
      const pos = new Float32Array(n * N * 3), tile = (m.joints && m.joints.value.x > 0 && RP.look.surface.TILE[m.userData.key]) || null, uv = U && (m.map || tile) ? new Float32Array(n * N * 2) : null, col = C && m.vertexColors ? new Float32Array(n * N * 3) : null;
      for (let k = 0; k < N; k++) {
        if (x.isInstancedMesh) { x.getMatrixAt(k, M4); M4.premultiply(x.matrixWorld); } else M4.copy(x.matrixWorld);
        for (let i = 0; i < n; i++) { const o = (k * n + i); w.fromBufferAttribute(P, a + i).applyMatrix4(M4); pos[o * 3] = w.x; pos[o * 3 + 1] = -w.z; pos[o * 3 + 2] = w.y; if (uv) { uv[o * 2] = U.getX(a + i); uv[o * 2 + 1] = U.getY(a + i); } if (col) { col[o * 3] = C.getX(a + i); col[o * 3 + 1] = C.getY(a + i); col[o * 3 + 2] = C.getZ(a + i); } }
      }
      const key = earth ? 'earth' : m.userData.key || '', W = RP.look && RP.look.surface && RP.look.surface.WEAR, wear = m.worn && W ? W[key] || W[key.replace(/\d+$/, '')] || W[key.replace(/[-:].*$/, '')] || null : null;
      out.push({ k: key, c: m.color.toArray(), r: m.roughness, m: m.metalness, o: m.transparent ? m.opacity : 1, a: m.alphaTest || 0, em: m.emissiveMap ? m.emissive.toArray().map((v) => v * m.emissiveIntensity) : null, t: pic(m.map), wear, tile, p: b64(pos), uv: uv && b64(uv), col: col && b64(col) });
    }
  });
  const S = RP.look && RP.look.surface; let worn = null; if (S && S.wornTex) { const t = S.wornTex(null); worn = pic(t); }
  const v = RP.app.state.plan.view, sun = RP.shade.sunAt(RP.app.S.location, RP.app.state.res.W.faces, v.day, v.time);
  let earth = null; try { earth = LAB.earth(45, 2048); } catch (e) { console.log('LAB earth ' + e.message); }
  return JSON.stringify({ sun: sun.s, el: sun.el, meshes: out, pics, worn, earth });
};

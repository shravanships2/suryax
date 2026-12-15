/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved.
   Developed by Shravan Chaudhary for ST Green Energy, Agra. Proprietary software:
   not for copying or redistribution without his written permission. */
/* Trial for the fifth paper (docs/fixes-plan-proposal.md, 15 Dec 2026): the hat purlin drawn so that it reads as a hat
   purlin. Not part of the app. The sheet at a display thickness (the true 0.9 mm is under a pixel on a phone), the
   inside darker, a line on every fold, two bolts on the feet at each rafter. With window.HAT set it replaces the
   purlins of 6.13.1's true steel while look3-page.js makes a picture (it hooks SC.shotMode). */
(function () {
  const RP = window.RP, T = window.THREE, SC = RP.scene, A = RP.app;
  const { scene } = SC.three;
  const V = (p) => new T.Vector3(p[0] / 1000, p[2] / 1000, -p[1] / 1000);
  let grp = null, hidden = [];
  function make() {
    const g = A.state.res.tables.find((x) => x.ours), kg = g.kg, f = kg.kit.frame;
    const purl = RP.kit.members(kg).filter((m) => m.type === 'purlin');
    const c = kg.cos, s = kg.sin, U = [g.u[0], g.u[1], 0], Vd = [g.v[0], g.v[1], 0];
    const S = [Vd[0] * c, Vd[1] * c, s], N = [-Vd[0] * s, -Vd[1] * s, c];
    const P = (q) => { const xy = g.at(q[0], q[1]); return [xy[0], xy[1], g.base + q[2]]; };
    const d = (window.HATD || { H: 70, A: 40, B: 56, F: 20, L: 6 }), t = window.HATT || 2.6, h2 = d.H / 2;
    const line = [[-d.B / 2 - d.F, -h2 + d.L], [-d.B / 2 - d.F, -h2], [-d.B / 2, -h2], [-d.A / 2, h2], [d.A / 2, h2], [d.B / 2, -h2], [d.B / 2 + d.F, -h2], [d.B / 2 + d.F, -h2 + d.L]];
    // the two faces of the sheet: the path moved t / 2 to each side, the corners mitred
    const off = (k) => line.map((p, i) => {
      const a = line[Math.max(0, i - 1)], b = line[Math.min(line.length - 1, i + 1)];
      const n1 = i > 0 ? norm([-(p[1] - a[1]), p[0] - a[0]]) : null, n2 = i < line.length - 1 ? norm([-(b[1] - p[1]), b[0] - p[0]]) : null;
      let n = n1 && n2 ? norm([n1[0] + n2[0], n1[1] + n2[1]]) : n1 || n2;
      const m = n1 && n2 ? 1 / Math.max(0.35, n[0] * n1[0] + n[1] * n1[1]) : 1;
      return [p[0] + n[0] * k * m, p[1] + n[1] * k * m];
    });
    function norm(v) { const l = Math.hypot(v[0], v[1]) || 1; return [v[0] / l, v[1] / l]; }
    const outer = off(t / 2), inner = off(-t / 2);
    // the purlins the page drew itself: the steel mesh as long as a purlin line; its material is the galvalume
    const want = purl[0].len / 1000;
    let base = null;
    scene.traverse((x) => {
      if (!x.isMesh || !x.userData || x.userData.kind !== 'table' || x.userData.id !== g.id || x.userData.part !== 'steel' || !x.visible) return;
      x.geometry.computeBoundingBox(); const b = x.geometry.boundingBox, dx = b.max.x - b.min.x, dy = b.max.y - b.min.y;
      if (Math.abs(dx - want) < 0.02 && dy < 1.2) { (window.HATH = []).push({ id: x.userData.id, part: x.userData.part, dx: +dx.toFixed(3), dy: +dy.toFixed(3), dz: +(b.max.z - b.min.z).toFixed(3), col: (Array.isArray(x.material) ? x.material[0] : x.material).color.getHexString(), minx: +b.min.x.toFixed(3), miny: +b.min.y.toFixed(3) }); x.visible = false; hidden.push(x); if (!base) base = Array.isArray(x.material) ? x.material[0] : x.material; }
    });
    const bm = base || {};
    window.HATBASE = base ? { type: base.type, color: base.color && base.color.getHexString(), metalness: base.metalness, roughness: base.roughness, env: !!base.envMap, envI: base.envMapIntensity, map: !!base.map, sceneEnv: !!scene.environment } : null;
    const mOut = new T.MeshStandardMaterial({ color: '#D3D8DD', metalness: bm.metalness != null ? bm.metalness : 0.1, roughness: bm.roughness != null ? bm.roughness : 0.5, envMap: bm.envMap || null, envMapIntensity: bm.envMapIntensity != null ? bm.envMapIntensity : 1, side: T.DoubleSide });
    const mIn = new T.MeshStandardMaterial({ color: '#59626B', metalness: 0.05, roughness: 0.8, side: T.DoubleSide });
    const mBolt = new T.MeshStandardMaterial({ color: '#9AA2AA', metalness: bm.metalness != null ? bm.metalness : 0.1, roughness: 0.45, envMap: bm.envMap || null });
    const mLine = new T.LineBasicMaterial({ color: '#4E565E', transparent: true, opacity: 0.85 });
    grp = new T.Group();
    const at = (o, sv, nv, uv) => [o[0] + S[0] * sv + N[0] * nv + U[0] * uv, o[1] + S[1] * sv + N[1] * nv + U[1] * uv, o[2] + S[2] * sv + N[2] * nv + U[2] * uv];
    for (const m of purl) {
      const a = P(m.a), len = m.len;
      const quad = (pos, p0, p1, p2, p3) => { for (const q of [p0, p1, p2, p0, p2, p3]) { const v = V(q); pos.push(v.x, v.y, v.z); } };
      const posO = [], posI = [], lines = [];
      for (let i = 0; i + 1 < line.length; i++) {
        quad(posO, at(a, outer[i][0], outer[i][1], 0), at(a, outer[i + 1][0], outer[i + 1][1], 0), at(a, outer[i + 1][0], outer[i + 1][1], len), at(a, outer[i][0], outer[i][1], len));
        quad(posI, at(a, inner[i][0], inner[i][1], 0), at(a, inner[i][0], inner[i][1], len), at(a, inner[i + 1][0], inner[i + 1][1], len), at(a, inner[i + 1][0], inner[i + 1][1], 0));
        // the cut ends: the thickness of the sheet
        for (const u of [0, len]) quad(posO, at(a, outer[i][0], outer[i][1], u), at(a, inner[i][0], inner[i][1], u), at(a, inner[i + 1][0], inner[i + 1][1], u), at(a, outer[i + 1][0], outer[i + 1][1], u));
      }
      // the edges of the lips
      for (const i of [0, line.length - 1]) quad(posO, at(a, outer[i][0], outer[i][1], 0), at(a, outer[i][0], outer[i][1], len), at(a, inner[i][0], inner[i][1], len), at(a, inner[i][0], inner[i][1], 0));
      for (let i = 0; i < line.length; i++) for (const ring of [outer, inner]) { const p0 = V(at(a, ring[i][0], ring[i][1], 0)), p1 = V(at(a, ring[i][0], ring[i][1], len)); lines.push(p0.x, p0.y, p0.z, p1.x, p1.y, p1.z); }
      for (const u of [0, len]) for (const ring of [outer, inner]) for (let i = 0; i + 1 < line.length; i++) { const p0 = V(at(a, ring[i][0], ring[i][1], u)), p1 = V(at(a, ring[i + 1][0], ring[i + 1][1], u)); lines.push(p0.x, p0.y, p0.z, p1.x, p1.y, p1.z); }
      const mk = (pos, mat) => { const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.computeVertexNormals(); const me = new T.Mesh(geo, mat); me.castShadow = true; me.receiveShadow = true; grp.add(me); };
      mk(posO, mOut); mk(posI, mIn);
      const lg = new T.BufferGeometry(); lg.setAttribute('position', new T.Float32BufferAttribute(lines, 3));
      grp.add(new T.LineSegments(lg, mLine));
      // two bolts on the feet at each rafter (the rafter stands 50 beside the column line)
      for (const u of kg.us) for (const sv of [-(d.B / 2 + d.F / 2), d.B / 2 + d.F / 2]) {
        const uAlong = u - kg.us[0] + (kg.span != null ? (len - kg.span) / 2 : 0) + 50;
        const o = at(a, sv, -h2 + t / 2 + 4, uAlong);
        const head = new T.CylinderGeometry(0.0085, 0.0085, 0.007, 6), wash = new T.CylinderGeometry(0.011, 0.011, 0.0018, 16);
        for (const [geo, up] of [[head, 0], [wash, -4]]) {
          const q = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), new T.Vector3(N[0], N[2], -N[1]));
          const me = new T.Mesh(geo, mBolt); me.quaternion.copy(q); me.position.copy(V([o[0] + N[0] * up, o[1] + N[1] * up, o[2] + N[2] * up])); me.castShadow = true; grp.add(me);
        }
      }
    }
    scene.add(grp);
    window.HATLOG = { purlins: purl.length, hidden: hidden.length, base: window.HATBASE, h: window.HATH };
  }
  function clear() { if (grp) { scene.remove(grp); grp = null; } for (const x of hidden) x.visible = true; hidden = []; }
  const sm = SC.shotMode;
  SC.shotMode = function (on) { if (on && window.HAT) { try { make(); } catch (e) { console.error('hat', e && e.stack); } } const r = sm.apply(SC, arguments); if (!on) clear(); return r; };
})();

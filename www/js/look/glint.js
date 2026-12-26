/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved.
   Developed by Shravan Chaudhary for ST Green Energy, Agra. Proprietary software:
   not for copying or redistribution without his written permission. */
/* 6.21.0, the look (Bharat, 26 Dec: "Subtle bloom on bright glints only, never a hazy glow"): where the glass of a table mirrors the sun
   into the camera, the glare has a small soft halo, as in a lens. Nothing else glows. Its place is worked out, not chosen: the one point
   of the glass from which the sun, thrown back, meets the eye; no such point on the glass, no halo. One small square a table, drawn only
   when it is there. */
(function (root) {
  const RP = root.RP || (root.RP = {}), T = root.THREE; RP.look = RP.look || {};
  const GT = (RP.look.glint = {});
  const N = (GT.N = { wide: 2.1, most: 0.34, edge: 0.25 });   // the halo's radius in degrees, its strength, metres from the edge of the glass over which it goes
  let planes = [], sprites = [], tex = null, scene = null;
  function halo() {
    const n = 64, d = new Uint8Array(n * n * 4);
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const r = Math.min(1, Math.hypot(x - n / 2 + 0.5, y - n / 2 + 0.5) / (n / 2)), v = Math.pow(1 - r, 3) * 0.75 + 0.25 * Math.exp(-r * r * 60), i = (y * n + x) * 4; d[i] = d[i + 1] = d[i + 2] = 255; d[i + 3] = Math.round(255 * v * (r < 1 ? 1 : 0)); }
    const t = new T.DataTexture(d, n, n, T.RGBAFormat, T.UnsignedByteType); t.minFilter = t.magFilter = T.LinearFilter; t.needsUpdate = true; return t;
  }
  GT.make = function (o) { scene = o.scene; };
  /* the glass of our tables: a corner, the two edges in metres, the way up */
  GT.site = function (res, K) {
    planes = [];
    for (const g of (res && res.tables) || []) {
      const ps = g.ours && g.panels ? g.panels.filter((p) => !p.skip) : []; if (!ps.length) continue;
      const V = K.V, a = ps[0].corners.map((c) => V(...c)), X = a[1].clone().sub(a[0]).normalize(), Y = a[3].clone().sub(a[0]).normalize(), n = V(ps[0].n[0] * 1000, ps[0].n[1] * 1000, ps[0].n[2] * 1000).normalize();
      let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
      for (const p of ps) for (const c of p.corners) { const q = V(...c).sub(a[0]), x = q.dot(X), y = q.dot(Y); x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
      planes.push({ o: a[0], X, Y, n, x0, x1, y0, y1 });
    }
  };
  const P = new T.Vector3(), v = new T.Vector3(), q = new T.Vector3();
  /* before each picture: dir towards the sun, light its colour (sun.color times its strength) */
  GT.frame = function (camera, dir, light, on) {
    if (!scene) return;
    let k = 0;
    if (on) for (const g of planes) {
      const c = g.n.dot(dir); if (c <= 0.02) continue;
      v.copy(g.n).multiplyScalar(2 * c).sub(dir);                               // from the glass to where the sun is thrown
      const h = q.copy(camera.position).sub(g.o).dot(g.n); if (h <= 0.02) continue;
      const t = h / v.dot(g.n); P.copy(camera.position).addScaledVector(v, -t); q.copy(P).sub(g.o);
      const x = q.dot(g.X), y = q.dot(g.Y), in0 = Math.min(x - g.x0, g.x1 - x, y - g.y0, g.y1 - y); if (in0 <= 0) continue;
      let s = sprites[k];
      if (!s) { tex = tex || halo(); s = sprites[k] = new T.Sprite(new T.SpriteMaterial({ map: tex, blending: T.AdditiveBlending, transparent: true, depthWrite: false, toneMapped: false, fog: false })); s.raycast = () => {}; s.renderOrder = 9; s.userData = { decor: true }; scene.add(s); }
      k++;
      s.position.copy(P).addScaledVector(v, Math.min(0.25, t * 0.2)); s.scale.setScalar(2 * t * Math.tan((N.wide * Math.PI) / 180));
      const m = Math.max(light.r, light.g, light.b, 1e-6), w = Math.min(1, in0 / N.edge) * Math.min(1, m / 2) * N.most;
      s.material.color.setRGB(light.r / m, light.g / m, light.b / m); s.material.opacity = w; s.visible = w > 0.01;
    }
    for (; k < sprites.length; k++) sprites[k].visible = false;
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);

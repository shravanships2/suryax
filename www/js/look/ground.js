/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved.
   Developed by Shravan Chaudhary for ST Green Energy, Agra. Proprietary software:
   not for copying or redistribution without his written permission. */
/* 6.21.0, the look (docs/look/style-guide.md, 8): what is behind the site and what it stands on. Behind it one deep green,
   the same everywhere: no sky, no horizon, no fog. Under it one slab with round corners, as under an architect's model: our
   house, what is round it and the road are on it. Its top is the ground (z = 0); a long shadow ends where the slab ends.
   For the eye only: the engine, the picking and the measuring know nothing of it. */
(function (root) {
  const RP = root.RP || (root.RP = {}), T = root.THREE;
  RP.look = RP.look || {};
  const GR = (RP.look.ground = {});
  /* the numbers: what is behind as the screen shows it (0 to 255), the slab linear, lengths in mm. The slab of the website's
     picture, measured: 1,300 round the house, corners of 1,000, 260 thick. A wide site has a little more of each */
  const N = (GR.N = {
    green: [15, 53, 20], dusk: [12, 42, 20], night: [7, 25, 17],   // the sun 10 degrees up and more; on the horizon; 8 below it
    paper: [246, 244, 239],                                        // under a picture that is printed
    slab: [0.435, 0.428, 0.398], rough: 0.85, rim: 0.40,             // its edge a step darker than its top: a base, not a card
    margin: [1300, 2000], thick: [260, 400], wide: [15000, 45000], // for a site as wide as the first of `wide`, and as the second
    round: 0.085, corner: [1000, 3000], arc: 16,                   // a corner: its radius as a share of the shorter side, the least and the most, its steps
    thing: 1200, crown: 0.75, over: 500, verge: 1100, map: 400,    // round a pole or a tower; the share of a tree's crown; past a chajja; past a road; round a map
    far: [25000, 12000], stub: 1500,                               // a building, another thing with more empty ground than this before it: a slab of its own; the shortest line on a road
  });
  GR.PAST = 60000;          // how far scene.js lays a road past the buildings: always over the edge of the slab, which cuts it
  let S = null, slab = null, plate = null, slabs = [], pads = new Map(), thick = 0.26, box = null, onPaper = false, high = 40;

  /* ---------- what is behind ---------- */
  const mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k), part = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x), smooth = (x) => { const k = part(x); return k * k * (3 - 2 * k); };
  GR.colour = (el) => (onPaper ? N.paper : el >= 0 ? mix(N.dusk, N.green, smooth(el / 10)) : mix(N.night, N.dusk, smooth((el + 8) / 8)));
  function back() {
    if (!S) return;
    const c = GR.colour(high);
    // a plain colour is not put through the tone curve: the screen shows these very numbers
    S.scene.background = S.back.setRGB(c[0] / 255, c[1] / 255, c[2] / 255, T.SRGBColorSpace);
  }
  /* the mood of the hour: with a low sun the green holds a breath of its light, low over the horizon and on the side where it stands; by day
     and by night, over a plan and on paper it is one plain green. Added to it on the screen, 0 to 255: the sun 5 degrees up, on the horizon, 5 below */
  GR.GLOW = [[5, [36, 38, 10]], [0, [42, 34, 14]], [-5, [12, 20, 26]]];
  let veil = null; const near = new T.Vector3(0, 0, 1);
  function glow() {
    if (!veil) return;
    const g = GR.GLOW, k = onPaper ? 0 : high >= 5 ? 1 - smooth((high - 5) / 11) : high >= -5 ? 1 : 1 - smooth((-high - 5) / 5), c = high >= 5 ? g[0][1] : high >= 0 ? mix(g[1][1], g[0][1], high / 5) : high >= -5 ? mix(g[2][1], g[1][1], (high + 5) / 5) : g[2][1], b = GR.colour(high), u = veil.material.uniforms;
    veil.visible = k > 0.004;
    u.green.value.set(b[0], b[1], b[2]).multiplyScalar(1 / 255); u.glow.value.set(c[0], c[1], c[2]).multiplyScalar(k / 255); u.to.value.copy(near);
  }
  function makeVeil(scene) {
    const tri = new T.BufferGeometry(); tri.setAttribute('position', new T.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
    veil = new T.Mesh(tri, new T.ShaderMaterial({
      uniforms: { green: { value: new T.Vector3() }, glow: { value: new T.Vector3() }, to: { value: new T.Vector3(0, 0, 1) } }, depthTest: false, depthWrite: false, toneMapped: false,
      vertexShader: `varying vec3 vWay;
        void main() {
          vec3 v = isOrthographic ? vec3( 0.0, 0.0, - 1.0 ) : vec3( ( position.x + projectionMatrix[ 2 ][ 0 ] ) / projectionMatrix[ 0 ][ 0 ], ( position.y + projectionMatrix[ 2 ][ 1 ] ) / projectionMatrix[ 1 ][ 1 ], - 1.0 );
          vWay = v * mat3( viewMatrix ); gl_Position = vec4( position.xy, 1.0, 1.0 );
        }`,
      fragmentShader: `uniform vec3 green, glow, to; varying vec3 vWay;
        void main() {
          vec3 d = normalize( vWay ); float s = 0.5 + 0.5 * dot( d.xz / max( length( d.xz ), 1e-4 ), to.xz );
          vec3 c = green + glow * exp( - 6.0 * abs( d.y ) ) * ( 0.12 + 0.88 * s * s * s );
          // half a step of the screen, up or down, in a fixed pattern: no bands
          gl_FragColor = vec4( c + ( fract( 52.9829189 * fract( dot( gl_FragCoord.xy, vec2( 0.06711056, 0.00583715 ) ) ) ) - 0.5 ) / 255.0, 1.0 );
        }` }));
    veil.frustumCulled = false; veil.raycast = () => {}; veil.renderOrder = -1000; veil.castShadow = veil.receiveShadow = false; veil.visible = false;
    veil.userData = { decor: true, nobake: true, noocc: true };
    scene.add(veil);
  }
  /* the sun is el degrees high; o.dir: towards it, in the scene */
  GR.sky = function (el, o) { high = el; if (o && o.dir) { near.set(o.dir.x, 0, o.dir.z); if (near.lengthSq() > 1e-6) near.normalize(); } back(); glow(); };
  /* on: a light, even background for the pictures of the design document, whatever the hour; the slab stays */
  GR.paper = function (on) { onPaper = !!on; back(); glow(); };

  /* ---------- the slab ---------- */
  GR.make = function (o, K) {
    S = { scene: o.scene, back: new T.Color() };
    for (const x of [o.dome, o.ground]) if (x) x.visible = false;
    if (o.scene.fog) { o.scene.fog.near = 1e6; o.scene.fog.far = 2e6; }
    slab = new T.Mesh(new T.BufferGeometry(), K.mat('ground', () => K.std('#FFFFFF', { roughness: N.rough, vertexColors: true })));
    slab.material.color.setRGB(N.slab[0], N.slab[1], N.slab[2]);
    slab.receiveShadow = true; slab.castShadow = false; slab.visible = false;
    slab.renderOrder = 1;       // the last of the solid things: what the houses hide of it costs nothing
    slab.userData = { ground: true };
    plate = new T.Mesh(new T.BufferGeometry(), slab.material);
    plate.receiveShadow = true; plate.castShadow = false; plate.visible = false; plate.renderOrder = 1; plate.position.y = -0.002;
    slab.raycast = plate.raycast = () => {};
    o.scene.add(slab, plate);
    makeVeil(o.scene);
    back(); glow();
  };
  /* the meshes that take the light of the sky (bake.js) */
  GR.lit = () => (slab && slab.visible ? [slab] : []);
  /* the box round the slab, mm: [x0, y0, x1, y1, its underside], or null */
  GR.box = () => box;

  /* the map picture, when one is shown under the site: its box */
  function mapOf(plan) {
    const p = plan && plan.picture;
    if (!p || !p.key || p.show === false || !(p.w * p.h * p.mpp > 0)) return null;
    const a = ((p.rot || 0) * Math.PI) / 180, c = Math.abs(Math.cos(a)), s = Math.abs(Math.sin(a)), w = (p.w * p.mpp) / 2, h = (p.h * p.mpp) / 2, x = w * c + h * s, y = w * s + h * c;
    return [p.ox - x, p.oy - y, p.ox + x, p.oy + y];
  }
  /* the slab a site needs: list, its box b and the radius r of its corners (the first carries our house; a tower far off
     stands on a small one of its own), its thickness t. roads: { o, d, n, len, wide, past } */
  GR.shape = function (res, plan, roads) {
    const W = res.W, all = [], list = W.list.filter((w) => !w.parent && w.shape !== 'zone' && w.shape !== 'hole');
    const grow = (q, x) => (q ? [Math.min(q[0], x[0]), Math.min(q[1], x[1]), Math.max(q[2], x[2]), Math.max(q[3], x[3])] : x.slice());
    // q: a box, m: the room round it, far: the empty ground that parts it from the rest; c: how far it stays off a round corner
    const put = (q, m, far, id) => { all.push({ q, b: [q[0] - m, q[1] - m, q[2] + m, q[3] + m], far, c: 400 }); if (id) by.set(id, { q, m }); }, by = new Map();
    const rooms = list.filter((w) => w.k.room).reduce((q, w) => grow(q, w.bb), null);
    const k = rooms ? part((Math.max(rooms[2] - rooms[0], rooms[3] - rooms[1]) - N.wide[0]) / (N.wide[1] - N.wide[0])) : 0, m = N.margin[0] + (N.margin[1] - N.margin[0]) * k;
    list.sort((p, q) => (q === W.house) - (p === W.house));
    for (const w of list) {
      if (w.k.room) put(w.bb, m, N.far[0], w.id);
      else if (w.shape === 'tree') put([w.c[0], w.c[1], w.c[0], w.c[1]], Math.max(N.thing, RP.plan.treeOf(w.b, w.h).R * N.crown), N.far[1], w.id);
      else put(w.bb, N.thing, N.far[1], w.id);
    }
    if (!all.length) put(W.bb, m, 0);
    // what hangs over the ground: a chajja, a balcony; an earthing pit in it
    for (const w of (W.extra || []).concat(W.list.filter((x) => x.b && x.b.att))) put(w.bb, N.over, N.far[0]);
    for (const p of (res.elec && res.elec.parts) || []) if (p.kind === 'pit' && p.xyz && !p.gone) put([p.xyz[0], p.xyz[1], p.xyz[0], p.xyz[1]], N.over + 300, N.far[0]);
    const map = mapOf(plan), out = [];
    while (all.length) {
      const first = !out.length, on = [all.shift()];
      let b = on[0].b;
      if (first) {
        // a road runs from one edge of the slab to the other: it makes the slab wider across it, not longer along it
        for (const r of roads || []) for (const s of [Math.min(r.past, r.len / 2), Math.max(r.len - r.past, r.len / 2)]) {
          const q = [0, 1].map((i) => r.o[i] + r.d[i] * s + r.n[i] * (r.wide + N.verge));
          b = grow(b, [q[0], q[1], q[0], q[1]]);
        }
        if (map) { b = grow(b, map.map((v, i) => v + (i < 2 ? -N.map : N.map))); on.push({ q: map, c: 0 }); }
      }
      for (let i = 0; i < all.length; i++) {
        const x = all[i];
        if (Math.max(x.b[0] - b[2], b[0] - x.b[2], x.b[1] - b[3], b[1] - x.b[3]) > x.far) continue;
        b = grow(b, x.b); on.push(x); all.splice(i, 1); i = -1;
      }
      // the corners: never so round that a thing would stand over the edge
      const short = Math.min(b[2] - b[0], b[3] - b[1]);
      let r = Math.min(short / 2, Math.max(N.corner[0], Math.min(N.corner[1], N.round * short)));
      for (const { q, c } of on) for (const x of [q[0], q[2]]) for (const y of [q[1], q[3]]) {
        const dx = Math.min(x - b[0], b[2] - x), dy = Math.min(y - b[1], b[3] - y);
        while (r > 200 && dx < r && dy < r && Math.hypot(r - dx, r - dy) > r - c) r *= 0.92;
      }
      out.push({ b, r });
    }
    return { list: out, by, t: N.thick[0] + (N.thick[1] - N.thick[0]) * k, margin: m, map: !!map };
  };
  /* its outline, against the clock from the front left corner: points, and the way each looks out */
  function outline(b, r) {
    const out = [];
    for (const [x, y, a0] of [[b[0] + r, b[1] + r, 180], [b[2] - r, b[1] + r, 270], [b[2] - r, b[3] - r, 0], [b[0] + r, b[3] - r, 90]])
      for (let i = 0; i <= N.arc; i++) { const a = ((a0 + (90 * i) / N.arc) * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a); out.push({ p: [x + c * r, y + s * r], n: [c, s] }); }
    return out;
  }
  /* the top and the sides (nothing ever looks at it from below) */
  function solid(list, thick) {
    const pos = [], nor = [], uv = [], col = [], foot = -thick / 1000;
    const add = (q, y, x, u, z) => { pos.push(q[0] / 1000, y, -q[1] / 1000); nor.push(x, u, z); uv.push(q[0] / 1000, q[1] / 1000); const c = u ? 1 : N.rim; col.push(c, c, c); };
    for (const o of list) {
      // the top in strips from side to side, from the front edge to the back one
      const n = o.length, at = (i) => o[(i + N.arc + 1 + n) % n].p;      // 0: where the front edge ends at the right
      for (let i = 0; i + 1 < n / 2; i++) for (const q of [at(i), at(i + 1), at(n - 2 - i), at(i), at(n - 2 - i), at(n - 1 - i)]) add(q, 0, 0, 1, 0);
      for (let i = 0; i < n; i++) {
        const a = o[i], c = o[(i + 1) % n];
        for (const [q, y] of [[a, 0], [a, foot], [c, foot], [a, 0], [c, foot], [c, 0]]) add(q.p, y, q.n[0], 0, -q.n[1]);
      }
    }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3));
    return g;
  }

  /* a site was built: the slab for it, and its road cut where the slab ends */
  GR.site = function (res, plan, K) {
    if (!slab) return;
    const road = RP.scene.group ? RP.scene.group('road') : null, roads = road ? roadsOf(road, res.W.house ? res.W.house.c : [0, 0]) : [], F = GR.shape(res, plan, roads), lines = F.list.map((x) => outline(x.b, x.r));
    slab.geometry.dispose();
    slab.geometry = solid(lines, F.t);
    slab.visible = true; plate.visible = false;
    slabs = F.list; pads = F.by; thick = F.t;
    const b = F.list.map((x) => x.b);
    box = [Math.min(...b.map((q) => q[0])), Math.min(...b.map((q) => q[1])), Math.max(...b.map((q) => q[2])), Math.max(...b.map((q) => q[3])), -F.t];
    // a board under a whole map is too wide to be counted among what stands in the way of the sky
    slab.userData.noocc = Math.max(box[2] - box[0], box[3] - box[1]) > 70000;
    // on a map the road is in the picture
    if (road) { cut(road, roads, lines[0].map((q) => q.p), K.G); road.visible = !F.map; }
  };

  /* while a finger drags or stretches a thing past the edge, a piece of slab goes along under it, till the next build makes
     the slab anew. keys, dx, dy: as SC.shift has them (no keys: let go); w: a block as it is stretched */
  GR.move = function (keys, dx, dy, w) {
    if (!plate) return;
    let id = null;
    for (const k of pads.keys()) if (keys && keys.includes('b:' + k)) id = k;
    const p = pads.get(id), q = p && (w && w.shape !== 'tree' ? w.bb : p.q), b = q ? [q[0] - p.m + dx, q[1] - p.m + dy, q[2] + p.m + dx, q[3] + p.m + dy] : null;
    plate.visible = !!b && !slabs.some((s) => b[0] > s.b[0] - 5 && b[1] > s.b[1] - 5 && b[2] < s.b[2] + 5 && b[3] < s.b[3] + 5);
    if (!plate.visible) return;
    plate.geometry.dispose();
    const g = (plate.geometry = solid([outline(b, Math.min(N.corner[0], (b[2] - b[0]) / 2, (b[3] - b[1]) / 2))], thick)), l = slab.geometry.attributes.uv1;
    // under the open sky all over: the light of the slab's own front edge
    if (l) { const n = g.attributes.position.count, a = new Float32Array(n * 2); for (let i = 0; i < n; i++) { a[i * 2] = l.getX(0); a[i * 2 + 1] = l.getY(0); } g.setAttribute('uv1', new T.BufferAttribute(a, 2)); }
  };

  /* ---------- the road ----------
     scene.js lays each road as a strip that runs PAST the buildings at both ends, 12 mm over the ground, its lines a
     little higher: each piece two triangles */
  const strip = (P, i) => { const c = []; for (let k = i; k < i + 6; k++) { const v = [P.getX(k) * 1000, -P.getZ(k) * 1000]; if (!c.some((q) => Math.hypot(q[0] - v[0], q[1] - v[1]) < 0.5)) c.push(v); } return c; };
  const middle = (c) => [0, 1].map((k) => c.reduce((s, q) => s + q[k], 0) / c.length);
  // the short and the long side of a strip, from its first corner
  const sides = (c) => c.slice(1).map((v) => ({ v: [v[0] - c[0][0], v[1] - c[0][1]], l: Math.hypot(v[0] - c[0][0], v[1] - c[0][1]) })).sort((a, b) => a.l - b.l);
  /* the strips of a road: a corner o, the way it runs d, the way across n, from our house (at) outwards */
  function roadsOf(grp, at) {
    const g = grp.children[0] && grp.children[0].geometry, out = [];
    if (!g || !g.attributes.position) return out;
    for (let i = 0; i + 5 < g.attributes.position.count; i += 6) {
      const c = strip(g.attributes.position, i);
      if (c.length !== 4) continue;
      const e = sides(c), wide = e[0].l, len = e[1].l, mid = middle(c), d = e[1].v.map((x) => x / len), s = (mid[0] - at[0]) * -d[1] + (mid[1] - at[1]) * d[0] < 0 ? -1 : 1, n = [-d[1] * s, d[0] * s];
      out.push({ o: [0, 1].map((k) => mid[k] - (d[k] * len) / 2 - (n[k] * wide) / 2), d, n, len, wide, past: GR.PAST });
    }
    return out;
  }
  /* the part of the road that is on the slab; where two roads meet it bends round the corner, with the slab's edge outside it.
     It takes the light of the sky as the slab does and hides none of it */
  function cut(grp, roads, shape, G) {
    grp.children.forEach((x, j) => {
      if (!x.geometry || x.userData.cut) return;
      const P = x.geometry.attributes.position, pos = [], nor = [], list = [];
      for (let i = 0; i + 5 < P.count; i += 6) list.push({ c: strip(P, i), y: P.getY(i) });
      // the line along the outer side goes on to the corner (scene.js leaves out all lines where two roads meet)
      if (j) for (const r of roads) for (const o of roads) {
        const k = r.d[0] * o.n[0] + r.d[1] * o.n[1], f = [0, 1].reduce((s, i) => s + (r.o[i] + r.n[i] * r.wide - o.o[i]) * o.n[i], 0);
        if (Math.abs(k) > 0.3) list.push({ c: [[0, -90], [o.wide + 90, -90], [o.wide + 90, 90], [0, 90]].map(([u, t]) => [0, 1].map((i) => r.o[i] + (r.d[i] * (u - f)) / k + r.n[i] * (r.wide + t))), y: 0.016 });
      }
      for (const { c, y } of list) {
        const m = middle(c), e = sides(c)[1];
        let q = G.clipConvex(c.sort((a, b) => Math.atan2(a[1] - m[1], a[0] - m[0]) - Math.atan2(b[1] - m[1], b[0] - m[0])), shape);
        for (const r of roads) if (Math.abs(e.v[0] * r.d[1] - e.v[1] * r.d[0]) > 0.3 * e.l) q = G.clipHalf(q, r.o, r.n, r.wide + 90 * j);
        // no stub of a line where the slab ends
        if (j && q.every((v) => Math.hypot(v[0] - q[0][0], v[1] - q[0][1]) < N.stub)) continue;
        for (let k = 1; k + 1 < q.length; k++) for (const v of [q[0], q[k], q[k + 1]]) { pos.push(v[0] / 1000, y, -v[1] / 1000); nor.push(0, 1, 0); }
      }
      x.geometry.dispose();
      x.geometry = new T.BufferGeometry();
      x.geometry.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); x.geometry.setAttribute('normal', new T.Float32BufferAttribute(nor, 3));
      Object.assign(x.userData, { cut: true, ground: true, noocc: true });
      x.renderOrder = 1;
      // a few millimetres over the slab: seen flat from far off, the lines stay over the road and the road over the slab
      Object.assign(x.material, { polygonOffset: true, polygonOffsetFactor: -1 - j, polygonOffsetUnits: -4 * (1 + j) });
    });
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);

/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved.
   Developed by Shravan Chaudhary for ST Green Energy, Agra. Proprietary software:
   not for copying or redistribution without his written permission. */
/* 6.21.0, the look (docs/look/plan.md): the light of the sky and of the ground, worked out once for the whole site and
   kept in one picture (the atlas). What makes the website's pictures soft is that every corner, every wall under a
   ledge and the roof under a table sees less of the sky. That does not change when the camera moves, so it is counted
   once: for each of some directions round the site one small shadow picture is drawn, and every point of every
   surface adds what it sees in that direction. The view then reads one point of the atlas for each pixel.
   A point of the atlas holds: r the sky it sees, g the ground it sees (from below), b the light thrown back by what
   stands in the way, a 1 where it is worked out. The colours of the three come from the lights of the scene (the
   hemisphere light: sky and ground; the ambient light: thrown back), so the time of day changes without counting again.
   For the eye only: the engine and the shade do not read anything here. */
(function (root) {
  const RP = root.RP || (root.RP = {}), T = root.THREE;
  RP.look = RP.look || {};
  const BK = (RP.look.bake = { size: 1024, dirs: 128, first: 24, batch: 6, map: 1024, ours: 11, others: 6, ground: 3.2, done: 0, total: 0, ok: null, stats: {} });
  let R = null, out = null, acc = null, depth = null, posT = null, nrmT = null, occ = null, occScene = null, cam = null, q = null, C = new T.Vector3(), rad = 30, state = 'none', onMore = null;

  /* the light of the atlas in every lit material: in place of the even light of the sky and the ground */
  const PATCH = 'irradiance += lightMapIrradiance;';
  function patch() {
    const ch = T.ShaderChunk;
    if (ch.lights_fragment_maps.indexOf('skySeen') >= 0) return;
    ch.lights_fragment_maps = ch.lights_fragment_maps.replace(PATCH, `
      float skySeen = 1.0;
      #if NUM_HEMI_LIGHTS > 0
        if ( lightMapTexel.a > 0.5 ) {
          irradiance = lightMapTexel.r * hemisphereLights[ 0 ].skyColor + lightMapTexel.g * hemisphereLights[ 0 ].groundColor + lightMapTexel.b * ambientLightColor;
          skySeen = clamp( lightMapTexel.r + 0.35 * lightMapTexel.g, 0.0, 1.0 );
        }
      #endif`) + `
      #if defined( USE_LIGHTMAP ) && defined( RE_IndirectDiffuse )
        #if defined( USE_ENVMAP ) && defined( STANDARD ) && defined( ENVMAP_TYPE_CUBE_UV )
          if ( lightMapTexel.a > 0.5 ) iblIrradiance = vec3( 0.0 );
        #endif
      #endif`;
    ch.lights_fragment_end = `
      #if defined( USE_LIGHTMAP ) && defined( RE_IndirectDiffuse ) && defined( RE_IndirectSpecular )
        radiance *= 0.18 + 0.82 * skySeen;
      #endif
      ` + ch.lights_fragment_end;
  }

  BK.init = function (renderer, more) {
    R = renderer; onMore = more || null;
    const ex = R.extensions;
    BK.ok = !!(R.capabilities.isWebGL2 && (ex.has('EXT_color_buffer_float') || ex.has('EXT_color_buffer_half_float'))) && root.SURYAX_BAKE !== 0;
    if (!BK.ok) return false;
    patch();
    const N = BK.size, half = (o) => new T.WebGLRenderTarget(N, N, Object.assign({ type: T.HalfFloatType, format: T.RGBAFormat, depthBuffer: false, magFilter: T.NearestFilter, minFilter: T.NearestFilter, generateMipmaps: false }, o || {}));
    acc = half(); out = half({ magFilter: T.LinearFilter, minFilter: T.LinearFilter });
    out.texture.channel = 1;
    BK.tex = out.texture;
    const dt = new T.DepthTexture(BK.map, BK.map, T.UnsignedIntType);
    dt.compareFunction = T.LessEqualCompare; dt.magFilter = dt.minFilter = T.LinearFilter;
    depth = new T.WebGLRenderTarget(BK.map, BK.map, { depthTexture: dt, depthBuffer: true });
    cam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 2);
    occScene = new T.Scene();
    occ = new T.Mesh(new T.BufferGeometry(), new T.MeshBasicMaterial({ colorWrite: false, side: T.DoubleSide, toneMapped: false }));
    occ.frustumCulled = false; occScene.add(occ);
    const vs = 'out vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';
    const one = (m) => { const sc = new T.Scene(), x = new T.Mesh(new T.PlaneGeometry(2, 2), m); x.frustumCulled = false; sc.add(x); return sc; };
    const add = new T.ShaderMaterial({
      glslVersion: T.GLSL3, depthTest: false, depthWrite: false, toneMapped: false, transparent: true, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneFactor, blendSrcAlpha: T.OneFactor, blendDstAlpha: T.OneFactor, blendEquation: T.AddEquation,
      uniforms: { tPos: { value: null }, tNrm: { value: null }, tDepth: { value: null }, m: { value: new T.Matrix4() }, d: { value: new T.Vector3() }, w: { value: new T.Vector3() } },
      vertexShader: vs,
      fragmentShader: `precision highp float; precision highp sampler2DShadow;
        uniform sampler2D tPos; uniform sampler2D tNrm; uniform sampler2DShadow tDepth; uniform mat4 m; uniform vec3 d; uniform vec3 w; in vec2 vUv; layout(location = 0) out vec4 o;
        void main(){
          vec4 n4 = texture(tNrm, vUv); if (n4.a < 0.5) discard;
          vec3 n = normalize(n4.xyz * 2.0 - 1.0); float c = dot(n, d); if (c <= 0.0) discard;
          vec3 p = texture(tPos, vUv).xyz + n * 0.022 + d * 0.03;
          vec3 s = (m * vec4(p, 1.0)).xyz * 0.5 + 0.5; s.z -= 0.0004;
          float v = texture(tDepth, s);
          // w: the light of this direction where the sky is seen, where the ground is seen, where something stands in the way
          o = vec4(v * w.x, v * w.y, (1.0 - v) * w.z, 1.0) * c;
        }`,
    });
    // what was counted, evened over neighbours of the same surface; a point inside a wall takes its neighbours' light
    const res = new T.ShaderMaterial({
      glslVersion: T.GLSL3, depthTest: false, depthWrite: false, toneMapped: false, blending: T.NoBlending,
      uniforms: { tAcc: { value: null }, tPos: { value: null }, tNrm: { value: null }, px: { value: 1 / N } },
      vertexShader: vs,
      fragmentShader: `precision highp float; uniform sampler2D tAcc; uniform sampler2D tPos; uniform sampler2D tNrm; uniform float px; in vec2 vUv; layout(location = 0) out vec4 o;
        void main(){
          float id = texture(tPos, vUv).a; if (id < 0.5) { o = texture(tAcc, vUv); o = o.a > 0.0 ? vec4(o.rgb / o.a, 1.0) : vec4(0.0); return; }
          vec4 sum = vec4(0.0); float far = 0.0; vec4 wide = vec4(0.0);
          for (int y = -2; y <= 2; y++) for (int x = -2; x <= 2; x++) {
            vec2 u = vUv + vec2(float(x), float(y)) * px;
            if (abs(texture(tPos, u).a - id) > 0.1 || texture(tNrm, u).a < 0.5) continue;
            vec4 a = texture(tAcc, u); if (a.a <= 0.0) continue; a /= a.a;
            if (a.r + a.g < 0.006) continue;
            float r2 = float(x * x + y * y);
            float k = exp(-r2 * 0.9); sum += vec4(a.rgb, 1.0) * k; wide += vec4(a.rgb, 1.0) * exp(-r2 * 0.35);
          }
          vec4 me = texture(tAcc, vUv); bool good = me.a > 0.0 && (me.r + me.g) / me.a >= 0.006;
          vec4 t = good ? sum : wide;
          o = t.a > 0.0 ? vec4(t.rgb / t.a, 1.0) : vec4(0.02, 0.02, 0.9, 1.0);
        }`,
    });
    q = { add, res, sAdd: one(add), sRes: one(res), cam: new T.OrthographicCamera(-1, 1, 1, -1, 0, 1) };
    clearOut();
    return true;
  };
  function clearOut() { const c = R.getClearColor(new T.Color()), a = R.getClearAlpha(), t = R.getRenderTarget(); R.setClearColor(0x000000, 0); R.setRenderTarget(out); R.clear(true, false, false); R.setRenderTarget(t); R.setClearColor(c, a); }

  /* ---------- the surfaces laid out in the atlas ---------- */
  const skip = (x) => {
    const u = x.userData || {}, mt = Array.isArray(x.material) ? x.material[0] : x.material;
    return !x.isMesh || x.isInstancedMesh || !mt || !mt.isMeshStandardMaterial || mt.visible === false || u.nobake || !x.geometry || !x.geometry.attributes.position || !x.geometry.attributes.normal;
  };
  /* one pass over the meshes: triangles in the world, those of one plane together when they make a surface worth a
     picture of its own (a chart), the small ones each with four points */
  function layout(list, oursOf) {
    const N = BK.size, charts = [], small = []; let occN = 0;
    for (const x of list) {
      let g = x.geometry;
      if (g.index) { const k = g.toNonIndexed(); k.userData = g.userData; x.geometry = k; g.dispose(); g = k; }
      x.updateWorldMatrix(true, false);
      const P = g.attributes.position, Q = g.attributes.normal, n = P.count, m = x.matrixWorld.elements, wp = new Float32Array(n * 3), wn = new Float32Array(n * 3);
      for (let i = 0; i < n; i++) {
        const a = P.getX(i), b = P.getY(i), c = P.getZ(i), d = Q.getX(i), e = Q.getY(i), f = Q.getZ(i);
        wp[i * 3] = m[0] * a + m[4] * b + m[8] * c + m[12]; wp[i * 3 + 1] = m[1] * a + m[5] * b + m[9] * c + m[13]; wp[i * 3 + 2] = m[2] * a + m[6] * b + m[10] * c + m[14];
        wn[i * 3] = m[0] * d + m[4] * e + m[8] * f; wn[i * 3 + 1] = m[1] * d + m[5] * e + m[9] * f; wn[i * 3 + 2] = m[2] * d + m[6] * e + m[10] * f;
      }
      const rho = (x.userData.ground ? BK.ground : oursOf(x) ? BK.ours : BK.others), uv = new Float32Array(n * 2);
      const planes = new Map(), rec = { x, g, wp, wn, uv, n, occ: !x.userData.ground && !x.userData.noocc };
      if (rec.occ) occN += n;
      for (let t = 0; t < n; t += 3) {
        const i = t * 3, ax = wp[i], ay = wp[i + 1], az = wp[i + 2], ux = wp[i + 3] - ax, uy = wp[i + 4] - ay, uz = wp[i + 5] - az, vx = wp[i + 6] - ax, vy = wp[i + 7] - ay, vz = wp[i + 8] - az;
        let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const l = Math.hypot(nx, ny, nz);
        if (l < 1e-9) { small.push(rec, t); continue; }
        nx /= l; ny /= l; nz /= l;
        // a rounded surface keeps the soft normals of its corners: its triangles stay small ones
        const flat = Math.abs(wn[i] * nx + wn[i + 1] * ny + wn[i + 2] * nz) > 0.999 && Math.abs(wn[i + 3] * nx + wn[i + 4] * ny + wn[i + 5] * nz) > 0.999 && Math.abs(wn[i + 6] * nx + wn[i + 7] * ny + wn[i + 8] * nz) > 0.999;
        if (!flat || l < 0.004) { small.push(rec, t); continue; }
        // the side that is lit is the one the normals look to
        if (wn[i] * nx + wn[i + 1] * ny + wn[i + 2] * nz < 0) { nx = -nx; ny = -ny; nz = -nz; }
        const key = Math.round(nx * 120) + ',' + Math.round(ny * 120) + ',' + Math.round(nz * 120) + ',' + Math.round((nx * ax + ny * ay + nz * az) * 250);
        let p = planes.get(key); if (!p) planes.set(key, (p = { rec, n: [nx, ny, nz], tris: [], area: 0 }));
        p.tris.push(t); p.area += l / 2;
      }
      for (const p of planes.values()) {
        // the plane's own axes: level and upright for a wall; along the longest edge for a floor
        const [nx, ny, nz] = p.n; let ux, uy, uz;
        if (Math.abs(ny) < 0.9) { const h = Math.hypot(nx, nz); ux = nz / h; uy = 0; uz = -nx / h; }
        else { let best = 0; ux = 1; uy = 0; uz = 0; for (const t of p.tris) for (let k = 0; k < 3; k++) { const i = (t + k) * 3, j = (t + ((k + 1) % 3)) * 3, dx = wp[j] - wp[i], dy = wp[j + 1] - wp[i + 1], dz = wp[j + 2] - wp[i + 2], L = Math.hypot(dx, dy, dz); if (L > best) { best = L; ux = dx / L; uy = dy / L; uz = dz / L; } } }
        const vx = ny * uz - nz * uy, vy = nz * ux - nx * uz, vz = nx * uy - ny * ux;
        let u0 = 1e9, u1 = -1e9, v0 = 1e9, v1 = -1e9;
        for (const t of p.tris) for (let k = 0; k < 3; k++) { const i = (t + k) * 3, a = wp[i] * ux + wp[i + 1] * uy + wp[i + 2] * uz, b = wp[i] * vx + wp[i + 1] * vy + wp[i + 2] * vz; if (a < u0) u0 = a; if (a > u1) u1 = a; if (b < v0) v0 = b; if (b > v1) v1 = b; }
        const w = u1 - u0, h = v1 - v0;
        if (w * h < 0.05 || Math.min(w, h) < 0.05 || p.area < 0.25 * w * h * 0.2) { for (const t of p.tris) small.push(rec, t); continue; }
        p.u = [ux, uy, uz]; p.v = [vx, vy, vz]; p.box = [u0, v0, w, h]; p.rho = rho; p.d = nx * wp[p.tris[0] * 3] + ny * wp[p.tris[0] * 3 + 1] + nz * wp[p.tris[0] * 3 + 2];
        charts.push(p);
      }
      x.userData.bk = rec;
    }
    return { charts, small, occN };
  }
  /* the charts on shelves, the highest first; when all of it does not fit, coarser */
  function pack(L) {
    const N = BK.size, cells = L.small.length / 2, rowsSmall = Math.ceil(cells / (N / 2)) * 2;
    for (let k = 1; k > 0.15; k *= 0.82) {
      const list = L.charts.map((p) => { const r = p.rho * k; p.W = Math.max(2, Math.ceil(p.box[2] * r)) + 3; p.H = Math.max(2, Math.ceil(p.box[3] * r)) + 3; if (p.W > N - 2) p.W = N - 2; if (p.H > N - 2) p.H = N - 2; p.turn = p.H > p.W; if (p.turn) { const t = p.W; p.W = p.H; p.H = t; } return p; }).sort((a, b) => b.H - a.H);
      let x = 0, y = 2, shelf = 0, ok = true;
      for (const p of list) { if (x + p.W > N) { x = 0; y += shelf; shelf = 0; } if (!shelf) shelf = p.H; p.X = x; p.Y = y; x += p.W; if (y + p.H > N - rowsSmall) { ok = false; break; } }
      if (ok) { L.top = y + shelf; L.k = k; L.rowsSmall = rowsSmall; return true; }
    }
    return false;
  }
  function samples(L) {
    const N = BK.size, pos = new Float32Array(N * N * 4), nrm = new Uint8Array(N * N * 4);
    const put = (at, x, y, z, id, nx, ny, nz) => { const i = at * 4; pos[i] = x; pos[i + 1] = y; pos[i + 2] = z; pos[i + 3] = id; nrm[i] = Math.round((nx * 0.5 + 0.5) * 255); nrm[i + 1] = Math.round((ny * 0.5 + 0.5) * 255); nrm[i + 2] = Math.round((nz * 0.5 + 0.5) * 255); nrm[i + 3] = 255; };
    let id = 1;
    for (const p of L.charts) {
      const [u0, v0, w, h] = p.box, a = p.turn ? h : w, b = p.turn ? w : h, sa = (p.W - 3) / a, sb = (p.H - 3) / b, U = p.turn ? p.v : p.u, V = p.turn ? p.u : p.v, a0 = p.turn ? v0 : u0, b0 = p.turn ? u0 : v0, n = p.n, o = [n[0] * p.d, n[1] * p.d, n[2] * p.d];
      for (let j = 0; j < p.H; j++) for (let i = 0; i < p.W; i++) {
        const s = a0 + Math.max(0, Math.min(a, (i - 1) / sa)), t = b0 + Math.max(0, Math.min(b, (j - 1) / sb));
        put((p.Y + j) * N + p.X + i, o[0] + U[0] * s + V[0] * t, o[1] + U[1] * s + V[1] * t, o[2] + U[2] * s + V[2] * t, id, n[0], n[1], n[2]);
      }
      const { wp, uv } = p.rec;
      for (const t of p.tris) for (let k = 0; k < 3; k++) { const c = t + k, i = c * 3, s = wp[i] * U[0] + wp[i + 1] * U[1] + wp[i + 2] * U[2], e = wp[i] * V[0] + wp[i + 1] * V[1] + wp[i + 2] * V[2]; uv[c * 2] = (p.X + 1.5 + (s - a0) * sa) / N; uv[c * 2 + 1] = (p.Y + 1.5 + (e - b0) * sb) / N; }
      id++;
    }
    // the small triangles: two by two points each, its corners at three of them, so that the light runs evenly across it
    const row0 = N - L.rowsSmall; let c = 0;
    for (let i = 0; i < L.small.length; i += 2, c++) {
      const { wp, wn, uv } = L.small[i], t = L.small[i + 1], X = (c % (N / 2)) * 2, Y = row0 + Math.floor(c / (N / 2)) * 2, A = t * 3, B = A + 3, D = A + 6;
      put(Y * N + X, wp[A], wp[A + 1], wp[A + 2], 0, wn[A], wn[A + 1], wn[A + 2]); put(Y * N + X + 1, wp[B], wp[B + 1], wp[B + 2], 0, wn[B], wn[B + 1], wn[B + 2]); put((Y + 1) * N + X, wp[D], wp[D + 1], wp[D + 2], 0, wn[D], wn[D + 1], wn[D + 2]);
      put((Y + 1) * N + X + 1, (wp[B] + wp[D]) / 2, (wp[B + 1] + wp[D + 1]) / 2, (wp[B + 2] + wp[D + 2]) / 2, 0, (wn[B] + wn[D]) / 2, (wn[B + 1] + wn[D + 1]) / 2, (wn[B + 2] + wn[D + 2]) / 2);
      uv[t * 2] = (X + 0.5) / N; uv[t * 2 + 1] = (Y + 0.5) / N; uv[t * 2 + 2] = (X + 1.5) / N; uv[t * 2 + 3] = (Y + 0.5) / N; uv[t * 2 + 4] = (X + 0.5) / N; uv[t * 2 + 5] = (Y + 1.5) / N;
    }
    return { pos, nrm };
  }

  /* a site was built: lay it out and count the first directions at once, the rest a few at a time */
  BK.start = function (world, o) {
    if (!BK.ok) return;
    const t0 = performance.now(), list = [];
    world.updateMatrixWorld(true);
    world.traverse((x) => { if (skip(x)) return; let v = true; for (let p = x; p; p = p.parent) if (p.visible === false) v = false; if (v) list.push(x); });
    for (const x of (o && o.extra) || []) if (!skip(x)) list.push(x);
    const L = layout(list, (o && o.ours) || (() => true));
    if (!pack(L)) { state = 'none'; return; }
    const S = samples(L), N = BK.size;
    const tex = (data, type) => { const t = new T.DataTexture(data, N, N, T.RGBAFormat, type); t.magFilter = t.minFilter = T.NearestFilter; t.generateMipmaps = false; t.needsUpdate = true; return t; };
    if (posT) { posT.dispose(); nrmT.dispose(); }
    posT = tex(S.pos, T.FloatType); nrmT = tex(S.nrm, T.UnsignedByteType);
    // what stands in the way: every triangle of the site in one piece
    const arr = new Float32Array(L.occN * 3); let k = 0; const box = new T.Box3(), v = new T.Vector3();
    for (const x of list) { const r = x.userData.bk; r.g.setAttribute('uv1', new T.BufferAttribute(r.uv, 2)); if (r.occ) { arr.set(r.wp, k); k += r.wp.length; } x.userData.bk = null; for (const m of Array.isArray(x.material) ? x.material : [x.material]) if (m.lightMap !== BK.tex) { m.lightMap = BK.tex; m.needsUpdate = true; } }
    for (let i = 0; i < arr.length; i += 9) box.expandByPoint(v.set(arr[i], arr[i + 1], arr[i + 2]));
    occ.geometry.dispose(); occ.geometry = new T.BufferGeometry(); occ.geometry.setAttribute('position', new T.BufferAttribute(arr, 3));
    box.getCenter(C); rad = Math.max(4, box.getSize(v).length() / 2 + 0.5);
    cam.left = -rad; cam.right = rad; cam.top = rad; cam.bottom = -rad; cam.near = 0; cam.far = rad * 2 + 1; cam.updateProjectionMatrix();
    BK.done = 0; BK.total = BK.dirs; state = 'open';
    BK.stats = { meshes: list.length, charts: L.charts.length, small: L.small.length / 2, k: L.k, rows: L.top + L.rowsSmall, occ: L.occN / 3, rad: Math.round(rad), lay: Math.round(performance.now() - t0) };
    wipe = true; count(Math.min(BK.first, BK.total));
    BK.stats.first = Math.round(performance.now() - t0);
  };
  let wipe = false;
  // the directions: evenly over the whole ball for any count (Roberts' sequence); above: the sky, brighter towards the
  // horizon as the sky of the references is (measured: a wall facing away from the sun gets 0.69 of what a roof gets)
  const A1 = 0.7548776662466927, A2 = 0.5698402909980532, SKY = (z) => 0.73 + 1.62 * (1 - z) * (1 - z);
  function dirOf(i) { const z = 1 - 2 * ((0.5 + A1 * (i + 1)) % 1), a = 2 * Math.PI * ((0.5 + A2 * (i + 1)) % 1), s = Math.sqrt(1 - z * z); return new T.Vector3(s * Math.cos(a), z, s * Math.sin(a)); }
  function count(n) {
    const keep = { t: R.getRenderTarget(), auto: R.autoClear, c: R.getClearColor(new T.Color()), a: R.getClearAlpha(), sh: R.shadowMap.enabled, su: R.shadowMap.autoUpdate };
    R.shadowMap.autoUpdate = false;
    const u = q.add.uniforms; u.tPos.value = posT; u.tNrm.value = nrmT; u.tDepth.value = depth.depthTexture;
    R.setClearColor(0x000000, 0);
    if (wipe) { R.setRenderTarget(acc); R.clear(true, false, false); wipe = false; }
    for (let i = 0; i < n && BK.done < BK.total; i++, BK.done++) {
      const d = dirOf(BK.done);
      cam.up.set(Math.abs(d.y) > 0.9 ? 1 : 0, Math.abs(d.y) > 0.9 ? 0 : 1, 0); cam.position.copy(C).addScaledVector(d, rad); cam.lookAt(C); cam.updateMatrixWorld(true);
      R.autoClear = true; R.setRenderTarget(depth); R.render(occScene, cam);
      u.m.value.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); u.d.value.copy(d);
      if (d.y >= 0) u.w.value.set(SKY(d.y), 0, BK.back || 0.45); else u.w.value.set(0, 1, 1);
      R.autoClear = false; R.setRenderTarget(acc); R.render(q.sAdd, q.cam);
    }
    const r = q.res.uniforms; r.tAcc.value = acc.texture; r.tPos.value = posT; r.tNrm.value = nrmT;
    R.autoClear = true; R.setRenderTarget(out); R.render(q.sRes, q.cam);
    R.setRenderTarget(keep.t); R.autoClear = keep.auto; R.setClearColor(keep.c, keep.a); R.shadowMap.autoUpdate = keep.su;
    if (BK.done >= BK.total) state = 'done';
  }
  /* a few more directions; true while there are more to count */
  BK.step = function (n) { if (!BK.ok || state !== 'open') return false; count(n || BK.batch); if (state === 'open' && onMore) onMore(); return state === 'open'; };
  BK.finish = function () { while (BK.ok && state === 'open') count(16); };
  BK.state = () => state;
  BK.lost = function () { state = 'none'; };
})(typeof globalThis !== 'undefined' ? globalThis : this);

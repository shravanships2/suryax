/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved.
   Developed by Shravan Chaudhary for ST Green Energy, Agra. Proprietary software:
   not for copying or redistribution without his written permission. */
/* The 3D site. Every block and every table is its own group, built from the plan in metres
   (world X = x, Y = height, Z = -y). The sun lights it and throws real shadows; the view is drawn
   only when something changes. */
(function (root) {
  const RP = root.RP;
  const T = root.THREE;
  const SC = (RP.scene = { ok: false });
  if (!T) return;
  const G = RP.geo;

  let renderer, scene, el, sun, hemi, lift = null, ground, world, overlay, picGroup = null, zoneGroup = null;
  let camera = null;
  // the flat plan (the Top button): a camera with no perspective, looking straight down, so a high
  // thing is drawn where it stands. flatV: { half, lift } while it is on (half: half the height of the
  // view, metres; lift: the height it looks down from, over everything)
  let ortho = null, flatV = null;
  const groups = new Map(); // 'b:id' / 't:id' -> group
  let pickables = [];
  let frames = 0, queued = false, paused = false, lastW = null;
  const listeners = [];
  const V = (x, y, z) => new T.Vector3(x / 1000, (z || 0) / 1000, -y / 1000);
  SC.V = V;

  /* ---------- materials ---------- */
  const mats = {};
  /* 6.21.0, the look (docs/look): the files of js/look, each with one job; what is not there leaves the older look. Every
     material goes past the colours (palette) and the finishes (surface) by its name */
  const LK = RP.look || (RP.look = {});
  function mat(key, make) {
    if (!mats[key]) {
      const x = (mats[key] = make());
      x.userData.key = key;
      if (LK.palette) LK.palette.paint(key, x);
      if (LK.surface) LK.surface.dress(key, x, K);
    }
    return mats[key];
  }
  // what the files of js/look may use of this one (filled at the end)
  const K = {};
  // 6.7: the sky's light on what shines (glass, steel, copper), so the walls keep their own colour
  let ENV = null;
  /* 6.21.0: leaves on cards. Lit as the outside of the crown is, from either side (three.js turns the light round on the back of a sheet:
     every second card stood black in the crown), and round it by half, as light goes through leaves. From far a leaf is smaller than a point of
     the screen: a point is leaf or air by how much of it the leaves cover, by a pattern that stands on the tree; a view at rest takes another one
     for each of its frames (LK.still.turn), so the crown ends as softly as leaves do. wide (metres): what stands nearer to the sun than the crown is
     wide throws its shade on it; its own leaves throw none on it (a crown shading itself showed stripes on a phone, 5.3.0) */
  const AIR = `
    float leafAir( const in vec3 at ) {
      float px = max( length( dFdx( vMapUv * vec2( textureSize( map, 0 ) ) ) ), length( dFdy( vMapUv * vec2( textureSize( map, 0 ) ) ) ) ), cell = exp2( floor( log2( 1.0 / max( 1e-4, max( length( dFdx( at ) ), length( dFdy( at ) ) ) ) ) ) );
      vec3 c = floor( at * cell ); float h = fract( sin( dot( mod( c, 289.0 ), vec3( 12.9898, 78.233, 37.719 ) ) ) * 43758.5453 );
      return mix( 0.5, 0.02 + 0.96 * fract( h + 0.6180340 * leafTurn ), smoothstep( 0.9, 2.2, px ) );
    }`;
  const leafTurn = { value: 0 };
  /* for its shadow picture three.js gives a depth material the map and the alpha test of what the crown is drawn with at that moment. In See-through that is a plain
     glass: the shader of the leaves was made anew without its picture, did not compile, and the shade of the trees was gone. These two keep their own */
  const ownPicture = (m) => { for (const k of ['map', 'alphaTest']) { const v = m[k]; Object.defineProperty(m, k, { get: () => v, set() { /* stays */ } }); } return m; };
  const inAir = (m, key) => {
    if (!LK.bake) return m;
    const depth = !!m.isMeshDepthMaterial;
    m.onBeforeCompile = (s) => {
      s.uniforms.leafTurn = (LK.still && LK.still.turn) || leafTurn;
      s.vertexShader = 'varying vec3 vLeaf;' + (depth ? '' : ' attribute float wide; varying float vWide;') + '\n' + s.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n\tvLeaf = ( modelMatrix * vec4( transformed, 1.0 ) ).xyz;' + (depth ? '' : ' vWide = wide;'));
      s.fragmentShader = 'uniform float leafTurn; varying vec3 vLeaf;' + (depth ? '' : ' varying float vWide;') + '\n' + s.fragmentShader
        .replace('void main() {', () => AIR + '\nvoid main() {')
        .replace('#include <alphatest_fragment>', 'if ( smoothstep( 0.26, 0.58, diffuseColor.a ) < leafAir( vLeaf ) ) discard; diffuseColor.a = 1.0;')
        .replace('#include <normal_fragment_begin>', `#include <normal_fragment_begin>
          normal = normalize( vNormal );
          #if NUM_DIR_LIGHTS > 0
            normal = normalize( normal + 0.28 * directionalLights[ 0 ].direction );
          #endif`)
        .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
          // light that comes through the leaves, on the side away from the sun: greener than what they throw back
          #if NUM_DIR_LIGHTS > 0
            reflectedLight.directDiffuse += material.diffuseColor * RECIPROCAL_PI * directionalLights[ 0 ].color * vec3( 0.95, 1.1, 0.6 ) * 0.34 * saturate( 0.35 - dot( normalize( vNormal ), directionalLights[ 0 ].direction ) );
          #endif
          #if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
            { // the edge of that shade lies soft on leaves: read a hand's width aside, for each leaf and each frame of a view at rest another way
              vec3 q = vDirectionalShadowCoord[ 0 ].xyz, c = floor( vLeaf * 24.0 ); vec2 t = fract( sin( vec2( dot( mod( c, 289.0 ), vec3( 12.9898, 78.233, 37.719 ) ), dot( mod( c, 289.0 ), vec3( 39.346, 11.135, 83.155 ) ) ) ) * 43758.5453 + leafTurn * vec2( 0.7548777, 0.5698403 ) ) * 0.44 - 0.22;
              float s = textureLod( sunDepth, vec3( q.xy + vec2( vSunBox.x * t.x, vSunBox.y * t.x + vSunBox.z * t.y ), q.z - ( vWide + 0.3 ) / vSunBox.w ), 0.0 ); reflectedLight.directDiffuse *= s; reflectedLight.directSpecular *= s;
              reflectedLight.indirectDiffuse += material.diffuseColor * hemisphereLights[ 0 ].skyColor * RECIPROCAL_PI * 0.30; }
          #endif`);
    };
    m.customProgramCacheKey = () => 'leaves' + key;
    return m;
  };
  const std = (color, o) => {
    const x = Object.assign({ color, roughness: 0.92, metalness: 0 }, o || {});
    // 6.21.0: the baked light from the start, so that no material is compiled twice (without uv1 it reads "not counted")
    if (LK.bake && LK.bake.ok) x.lightMap = LK.bake.tex;
    if (ENV && !x.envMap && (x.metalness > 0.3 || x.roughness < 0.5)) { x.envMap = ENV; x.envMapIntensity = x.metalness > 0.3 ? 0.85 : 1.1; }
    return new T.MeshStandardMaterial(x);
  };
  function canvasTex(w, h, draw, repeat) {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    draw(c.getContext('2d'), w, h);
    const t = new T.CanvasTexture(c);
    t.colorSpace = T.SRGBColorSpace;
    if (repeat) { t.wrapS = t.wrapT = T.RepeatWrapping; }
    t.anisotropy = 4;
    return t;
  }
  // 6.21.0: the older drawn textures are not made where the look has finishes of its own (look/surface.js takes them off again)
  const plain = () => !!(LK.surface && LK.surface.dress);
  function noiseTex(base, amp) {
    if (plain()) return null;
    return canvasTex(128, 128, (g, w, h) => {
      g.fillStyle = base; g.fillRect(0, 0, w, h);
      const im = g.getImageData(0, 0, w, h);
      for (let i = 0; i < im.data.length; i += 4) { const n = (Math.random() - 0.5) * amp; im.data[i] += n; im.data[i + 1] += n; im.data[i + 2] += n; }
      g.putImageData(im, 0, 0);
    }, true);
  }
  /* a half-cut mono panel as it looks on a roof: 6 cells across and 24 (144 cells) or 22 (132 cells) half
     cells down in two halves, fine busbars, its frame, a soft sheen. 6.7: by its model (RP.kit.lookOf): the
     gaps between the cells clear glass (the shaded roof under the panel shows through), a white or a black
     backsheet; TOPCon cells dark blue, HJT cells a deeper blue-black with cut corners; a silver or a black frame */
  const FRAME = { silver: '#B4BCC4', black: '#1F2226' }, REAR = { glass: '#737C85', white: '#DDE2E7', black: '#14161A' };
  const lookKey = (L) => [L.frame, L.rear, L.cells, L.rows].join('-');
  function panelTex(look) {
    const L = look || { frame: 'silver', rear: 'white', cells: 'topcon', rows: 24 };
    return canvasTex(512, 1024, (g, w, h) => {
      g.fillStyle = FRAME[L.frame] || FRAME.silver; g.fillRect(0, 0, w, h);    // the frame
      const f = 13;
      g.fillStyle = REAR[L.rear] || REAR.white; g.fillRect(f, f, w - 2 * f, h - 2 * f);   // between the cells
      if (L.rear === 'glass') {
        // through clear glass: the roof under the panel, darker in the middle where the panel's own shade is deepest
        const rg = g.createRadialGradient(w / 2, h / 2, 40, w / 2, h / 2, h * 0.62);
        rg.addColorStop(0, 'rgba(40,44,50,.32)'); rg.addColorStop(1, 'rgba(40,44,50,0)');
        g.fillStyle = rg; g.fillRect(f, f, w - 2 * f, h - 2 * f);
      }
      // 6.18.0: 'poly', an older module: full cells of blue polycrystalline silicon, wider gaps, three busbars a cell
      const hjt = L.cells === 'hjt', poly = L.cells === 'poly', cols = 6, rows = L.rows || 24, gap = poly ? 7 : 3, mid = poly ? 0 : 9;
      const c0 = poly ? '#2E5AA6' : hjt ? '#131B2E' : '#1A2944', c1 = poly ? '#1D3F7C' : hjt ? '#0A1020' : '#101B2E', bus = poly ? 'rgba(226,233,244,.70)' : hjt ? 'rgba(150,162,182,.16)' : 'rgba(165,182,205,.30)';
      const cw = (w - 2 * f - (cols + 1) * gap) / cols, ch = (h - 2 * f - (rows + 1) * gap - mid) / rows;
      for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
        const x = f + gap + i * (cw + gap), y = f + gap + j * (ch + gap) + (j >= rows / 2 ? mid : 0);
        const gr = g.createLinearGradient(x, y, x + cw, y + ch);
        gr.addColorStop(0, c0); gr.addColorStop(1, c1);
        g.fillStyle = gr;
        if (hjt) {
          // the cut corners of a heterojunction cell: a half cell has them on the side that was the cell's edge
          const k = Math.min(cw, ch) * 0.16;
          g.beginPath();
          if (j % 2 === (j >= rows / 2 ? 1 : 0)) { g.moveTo(x, y); g.lineTo(x + cw, y); g.lineTo(x + cw, y + ch - k); g.lineTo(x + cw - k, y + ch); g.lineTo(x + k, y + ch); g.lineTo(x, y + ch - k); }
          else { g.moveTo(x + k, y); g.lineTo(x + cw - k, y); g.lineTo(x + cw, y + k); g.lineTo(x + cw, y + ch); g.lineTo(x, y + ch); g.lineTo(x, y + k); }
          g.closePath(); g.fill();
        } else g.fillRect(x, y, cw, ch);
        g.fillStyle = bus;
        if (poly) for (let k = 1; k <= 3; k++) g.fillRect(x + (cw * k) / 4 - 1, y, 2, ch);
        else for (let k = 1; k <= 4; k++) g.fillRect(x + (cw * k) / 5 - 0.5, y, 1, ch);
      }
      const sh = g.createLinearGradient(0, 0, w, h);
      sh.addColorStop(0, 'rgba(255,255,255,.12)'); sh.addColorStop(0.42, 'rgba(255,255,255,0)'); sh.addColorStop(1, 'rgba(255,255,255,.06)');
      g.fillStyle = sh; g.fillRect(f, f, w - 2 * f, h - 2 * f);
    });
  }
  /* 6.15.0: a panel seen from below. 6.15.1 (Bharat, 17 Dec, 22:46: "i don't want this mono panel look from backside"):
     the back of a bifacial module as the sixth paper's board 4 drew it. The glass at the back over the backs of the
     cells (slate, with their fine rear busbars and the ribbons across the middle), and the sky's light through the
     clear glass between them (`panelGapMask`, an emissive map). The texture covers the glass inside the frame's lip,
     1,112 x 2,256 mm of a 1,134 x 2,278 panel; 1,024 px across, so a gap of 2 mm is two pixels (512 on Fast) */
  const BACK_MM = { w: 1112, h: 2256, ex: 5, ey: 7, gap: 2, mid: 14 };
  function backCells(L, W, H, each) {
    const rows = L.rows || 24, cols = 6, B = BACK_MM, mx = W / B.w, my = H / B.h;
    const cw = (B.w - 2 * B.ex - (cols - 1) * B.gap) / cols, ch = (B.h - 2 * B.ey - (rows - 2) * B.gap - B.mid) / rows;
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) each((B.ex + i * (cw + B.gap)) * mx, (B.ey + j * (ch + B.gap) + (j >= rows / 2 ? B.mid - B.gap : 0)) * my, cw * mx, ch * my, i, j);
    return { mx, my, ch, rows };
  }
  let maxAniso = 4;
  function panelBackTex(L, W) {
    const t = canvasTex(W, W * 2, (g, w, h) => {
      g.fillStyle = '#B9C4CF'; g.fillRect(0, 0, w, h);                          // the clear glass between the cells
      let n = 77; const rnd = () => { n = (Math.imul(n, 1664525) + 1013904223) >>> 0; return n / 4294967296; };
      const hjt = L.cells === 'hjt', lines = Math.max(6, Math.round(w / 64));
      const r = backCells(L, w, h, (x, y, cw, ch) => {
        const k = (rnd() - 0.5) * 7, col = (a, b, c) => 'rgb(' + Math.round(a + k) + ',' + Math.round(b + k) + ',' + Math.round(c + k * 1.4) + ')';
        const gr = g.createLinearGradient(x, y, x + cw, y + ch);
        if (hjt) { gr.addColorStop(0, col(52, 58, 70)); gr.addColorStop(1, col(42, 47, 58)); } else { gr.addColorStop(0, col(66, 76, 92)); gr.addColorStop(1, col(54, 63, 78)); }
        g.fillStyle = gr; g.fillRect(x, y, cw, ch);
        g.fillStyle = 'rgba(190,200,214,.30)';                                    // the fine busbars on the cell's back
        for (let q = 0; q < lines; q++) g.fillRect(x + (cw * (q + 0.5)) / lines - 0.5, y, 1, ch);
      });
      // the ribbons that join the two halves, across the middle
      g.fillStyle = 'rgba(205,212,222,.7)';
      const B = BACK_MM, ym = (B.ey + (r.rows / 2) * (r.ch + B.gap) - B.gap + B.mid / 2) * r.my;
      g.fillRect(B.ex * r.mx, ym - 0.9, (B.w - 2 * B.ex) * r.mx, 1.8);
    });
    t.anisotropy = maxAniso;
    return t;
  }
  /* white where the sky's light comes through the glass between the cells, black over each cell */
  function panelGapMask(L, W) {
    const c = document.createElement('canvas');
    c.width = W; c.height = W * 2;
    const g = c.getContext('2d');
    g.fillStyle = '#FFFFFF'; g.fillRect(0, 0, c.width, c.height); g.fillStyle = '#000000';
    backCells(L, c.width, c.height, (x, y, cw, ch) => g.fillRect(x - 0.2, y - 0.2, cw + 0.4, ch + 0.4));
    const t = new T.CanvasTexture(c);
    t.anisotropy = maxAniso;
    return t;
  }
  /* the maker's label on the back of a module, near its junction boxes: a dark band, lines of print, a bar code */
  function moduleLabelTex() {
    return canvasTex(256, 160, (g) => {
      g.fillStyle = '#F4F4F1'; g.fillRect(0, 0, 256, 160); g.fillStyle = '#2B2F36'; g.fillRect(10, 10, 236, 22);
      g.fillStyle = '#8A9099'; for (let i = 0; i < 7; i++) g.fillRect(10, 44 + i * 13, 150 - (i % 3) * 22, 5);
      g.fillStyle = '#2B2F36'; for (let i = 0; i < 22; i++) g.fillRect(176 + i * 3, 46, i % 3 ? 1 : 2, 60);
    });
  }
  // the glow of the glass between the cells follows the sky: full by day, none at night (SC.setSun)
  const GLOW = 0.85, glowMats = new Set();
  let glowK = 1;
  const backW = () => (qualityNow === 'fast' ? 512 : 1024);
  /* the glass, the frame and the underside of a panel of this look */
  function lookMats(L) {
    const k = lookKey(L), own = LK.surface && LK.surface.panel && LK.surface.panel(L, k, K);
    if (own) { if (own.back && own.back.emissiveMap) glowMats.add(own.back); return own; }
    return {
      glass: mat('glass:' + k, () => std('#FFFFFF', { map: panelTex(L), roughness: 0.32, metalness: 0.15 })),
      see: mat('glassSee:' + k, () => std('#FFFFFF', { map: panelTex(L), roughness: 0.32, metalness: 0.15, transparent: true, opacity: 0.28, depthWrite: false })),
      frame: mat('frame:' + L.frame, () => std(FRAME[L.frame] || FRAME.silver, { roughness: L.frame === 'black' ? 0.5 : 0.38, metalness: 0.65, side: T.DoubleSide })),
      back: L.rear === 'glass' && LOOK.arch ? mat('backCells:' + k + ':' + backW(), () => {
        const W = backW(), x = std('#FFFFFF', { map: panelBackTex(L, W), roughness: 0.3, emissive: new T.Color('#DCE7F4'), emissiveMap: panelGapMask(L, W / 2), emissiveIntensity: GLOW * glowK });
        x.envMapIntensity = 0.5;
        glowMats.add(x);
        return x;
      })
        : mat('back:' + L.rear, () => std(L.rear === 'glass' ? '#39424D' : L.rear === 'black' ? '#1B1D21' : '#EDEDEA', { roughness: L.rear === 'glass' ? 0.4 : 0.8 })),
    };
  }
  /* the same cells on white, for colouring a panel by its sun */
  function panelTexLight() {
    return canvasTex(128, 256, (g, w, h) => {
      g.fillStyle = '#E6E8EB'; g.fillRect(0, 0, w, h);
      const f = 5;
      g.fillStyle = '#FFFFFF'; g.fillRect(f, f, w - 2 * f, h - 2 * f);
      g.strokeStyle = 'rgba(0,0,0,.16)'; g.lineWidth = 1;
      for (let i = 1; i < 6; i++) { const x = f + ((w - 2 * f) * i) / 6; g.beginPath(); g.moveTo(x, f); g.lineTo(x, h - f); g.stroke(); }
      for (let j = 1; j < 12; j++) { const y = f + ((h - 2 * f) * j) / 12; g.beginPath(); g.moveTo(f, y); g.lineTo(w - f, y); g.stroke(); }
    });
  }
  function stripes(bg, fg, n, vertical) {
    if (plain()) return null;
    return canvasTex(128, 128, (g, w, h) => {
      g.fillStyle = bg; g.fillRect(0, 0, w, h); g.fillStyle = fg;
      for (let i = 0; i < n; i++) { if (vertical) g.fillRect((i * w) / n, 0, w / n / 2, h); else g.fillRect(0, (i * h) / n, w, h / n / 2); }
    }, true);
  }
  function hatch(color) {
    return canvasTex(64, 64, (g, w, h) => {
      g.clearRect(0, 0, w, h); g.strokeStyle = color; g.lineWidth = 6;
      for (let i = -1; i < 3; i++) { g.beginPath(); g.moveTo(i * 32 - 4, h + 4); g.lineTo(i * 32 + h + 4, -4); g.stroke(); }
    }, true);
  }
  /* the tattar: an iron grill over the duct */
  function grill() {
    if (plain()) return null;
    return canvasTex(64, 64, (g, w, h) => {
      g.clearRect(0, 0, w, h); g.strokeStyle = '#33383E'; g.lineWidth = 4;
      for (const k of [0, 0.5]) { g.beginPath(); g.moveTo(w * k + 2, 0); g.lineTo(w * k + 2, h); g.moveTo(0, h * k + 2); g.lineTo(w, h * k + 2); g.stroke(); }
    }, true);
  }
  /* the fine flowers of zinc on galvanised steel, very faint */
  function spangle() {
    if (plain()) return null;
    return canvasTex(128, 128, (g, w, h) => {
      g.fillStyle = '#FFFFFF'; g.fillRect(0, 0, w, h);
      const r = seeded(9173);
      for (let i = 0; i < 70; i++) { const x = r() * w, y = r() * h, s2 = 6 + r() * 16, v = 226 + Math.round(r() * 29); g.fillStyle = 'rgb(' + v + ',' + v + ',' + (v + 2 > 255 ? 255 : v + 2) + ')'; g.beginPath(); for (let k = 0; k < 6; k++) { const a = (k / 6) * Math.PI * 2 + r() * 0.4; g.lineTo(x + Math.cos(a) * s2, y + Math.sin(a) * s2); } g.closePath(); g.fill(); }
    }, true);
  }
  function weave() {
    if (plain()) return null;
    return canvasTex(64, 64, (g, w, h) => {
      g.fillStyle = '#C8A566'; g.fillRect(0, 0, w, h);
      g.fillStyle = 'rgba(120,85,40,.35)';
      for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) if ((i + j) % 2) g.fillRect(i * 8, j * 8, 8, 8);
    }, true);
  }
  /* ---------- the look (proposal of 10 Dec 2026: drawing only, nothing here is counted) ---------- */
  /* 6.15.0 (look A, decided on 16 Dec): arch, the architect's look: our house and all of ours in colour and as made,
     every other building and what stands on it in one plain white with its edges drawn; windows on the neighbours
     no more (Bharat, 12 Dec: no windows on the neighbours) */
  const LOOK = { roof: 'tiles', ao: true, windows: false, arch: true };
  const rep = (t, metres) => { if (t) t.repeat.set(1 / metres, 1 / metres); return t; };
  /* plaster that is not one flat colour: soft patches a metre or so across and a fine grain; 4 m to a picture,
     drawn across its own edges so it repeats without a seam */
  const texCache = {};
  function plaster(seed, grain, soft) {
    if (plain()) return null;
    const key = seed + ':' + grain + ':' + soft;
    if (texCache[key]) return texCache[key].clone();
    return (texCache[key] = canvasTex(512, 512, (g, w, h) => {
      g.fillStyle = '#FFFFFF'; g.fillRect(0, 0, w, h);
      const r = seeded(seed);
      for (let i = 0; i < 46; i++) {
        const x = r() * w, y = r() * h, rad = 50 + r() * 170, dark = r() < 0.6, a = (dark ? 0.04 : 0.05) * (soft || 1), c = dark ? '60,50,40' : '255,255,255';
        for (const ox of [-w, 0, w]) for (const oy of [-h, 0, h]) {
          const gr = g.createRadialGradient(x + ox, y + oy, 0, x + ox, y + oy, rad);
          gr.addColorStop(0, 'rgba(' + c + ',' + a + ')'); gr.addColorStop(1, 'rgba(' + c + ',0)');
          g.fillStyle = gr; g.fillRect(x + ox - rad, y + oy - rad, rad * 2, rad * 2);
        }
      }
      const im = g.getImageData(0, 0, w, h);
      for (let i = 0; i < im.data.length; i += 4) { const n = (r() - 0.5) * grain; im.data[i] += n; im.data[i + 1] += n; im.data[i + 2] += n; }
      g.putImageData(im, 0, 0);
    }, true));
  }
  /* the finish of a roof, 2.4 m to a picture: 'tiles' grey cement terrace tiles of 300 with their joints,
     'terracotta' red clay tiles of 300 in lime, 'mosaic' broken white china, 'plain' cement weathered in patches */
  /* 6.11: corrugation across a sheet, one ridge every 76 (the texture repeats once a ridge: u is in ridges) */
  function corrugate(clear) {
    if (plain()) return null;
    const c = document.createElement('canvas'); c.width = 32; c.height = 4;
    const x = c.getContext('2d');
    for (let i = 0; i < 32; i++) { const s = Math.sin((i / 32) * Math.PI * 2), l = clear ? 222 + s * 24 : 170 + s * 46; x.fillStyle = clear ? 'rgb(' + (l - 16) + ',' + (l - 4) + ',' + l + ')' : 'rgb(' + l + ',' + (l + 3) + ',' + (l + 6) + ')'; x.fillRect(i, 0, 1, 4); }
    const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4;
    return t;
  }
  function roofTex(kind) {
    if (plain()) return null;
    return canvasTex(512, 512, (g, w, h) => {
      const r = seeded(kind === 'terracotta' ? 77 : kind === 'mosaic' ? 91 : kind === 'plain' ? 23 : 53);
      g.fillStyle = '#FFFFFF'; g.fillRect(0, 0, w, h);
      const px = w / 2400;     // pixels a mm
      if (kind === 'tiles' || kind === 'terracotta') {
        const n = 8, s = w / n, joint = kind === 'terracotta' ? 7 * px * 1.4 : 5 * px * 1.2;
        for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
          const v = kind === 'terracotta' ? 232 + Math.round(r() * 23) : 238 + Math.round(r() * 17);
          g.fillStyle = 'rgb(' + v + ',' + v + ',' + v + ')'; g.fillRect(i * s, j * s, s, s);
          if (kind === 'tiles') {
            // the grooves of a chequered terrace tile: four by four
            g.fillStyle = 'rgba(0,0,0,0.05)';
            for (let k = 1; k < 4; k++) { g.fillRect(i * s + (k * s) / 4 - 0.5, j * s + 2, 1, s - 4); g.fillRect(i * s + 2, j * s + (k * s) / 4 - 0.5, s - 4, 1); }
          }
        }
        g.fillStyle = kind === 'terracotta' ? 'rgba(255,250,240,0.9)' : 'rgba(70,64,58,0.45)';
        for (let i = 0; i <= n; i++) { g.fillRect(i * s - joint / 2, 0, joint, h); g.fillRect(0, i * s - joint / 2, w, joint); }
      } else if (kind === 'mosaic') {
        // broken white china, packed close: pieces of 30 to 70 mm in a thin grey joint
        g.fillStyle = '#C4C2BB'; g.fillRect(0, 0, w, h);
        const c = 11;
        for (let i = 0; i < w / c; i++) for (let j = 0; j < h / c; j++) {
          const v = 238 + Math.round(r() * 17), x0 = i * c, y0 = j * c;
          g.fillStyle = 'rgb(' + v + ',' + v + ',' + Math.min(255, v + 2) + ')';
          g.beginPath();
          g.moveTo(x0 + 1 + r() * 2, y0 + 1 + r() * 2); g.lineTo(x0 + c - 1 - r() * 2, y0 + 1 + r() * 2);
          g.lineTo(x0 + c - 1 - r() * 2, y0 + c - 1 - r() * 2); g.lineTo(x0 + 1 + r() * 2, y0 + c - 1 - r() * 2);
          g.closePath(); g.fill();
        }
      } else {
        for (let i = 0; i < 60; i++) {
          const x = r() * w, y = r() * h, rad = 60 + r() * 160, gr = g.createRadialGradient(x, y, 0, x, y, rad);
          gr.addColorStop(0, 'rgba(40,40,40,' + (0.012 + r() * 0.022) + ')'); gr.addColorStop(1, 'rgba(40,40,40,0)');
          g.fillStyle = gr; g.fillRect(x - rad, y - rad, rad * 2, rad * 2);
        }
      }
      const im = g.getImageData(0, 0, w, h);
      for (let i = 0; i < im.data.length; i += 4) { const n = (r() - 0.5) * 14; im.data[i] += n; im.data[i + 1] += n; im.data[i + 2] += n; }
      g.putImageData(im, 0, 0);
    }, true);
  }
  /* 6.11: the finish of the roof floor of our building (the house's for what stands on it). 7.0.0: from its appearance (RP.looks: seven finishes); a stair room
     without one of its own has a plain light slab ('cap') */
  // (7.0.0: a roof of stone slabs shows them, until its appearance says otherwise)
  function slabFor(w, W) { const k = RP.looks.of(w, W).floor || (w.kind === 'mumty' ? 'cap' : RP.plan.roofOf(w.b) === 'stone' ? 'stone' : LOOK.roof); return mat('slab-' + k, () => roofMat(k)); }
  function roofMat(kind) {
    const f = RP.looks.floor(kind);
    return std(f ? f.swatch : '#D8D1C1', { map: rep(roofTex(kind), 2.4), roughness: kind === 'mosaic' ? 0.55 : 0.9 });
  }
  /* tiles and slabs begin at the foot of the parapet, in the front corner of the house, and run along its front wall, however the plot lies (their places were
     counted along the plan's own axes: on a slanted plot the joints ran across the walls). The texture of a roof lies in metres: u, v of its level faces */
  function layFloor(g, w, W) {
    const R = (W && w.root && W.by.get(w.root)) || w, p = R.inner && R.inner.length ? R.inner : R.poly; if (!p || p.length < 3 || !g.groups) return g;
    const e = G.edge(p, 0), x0 = e.a[0] / 1000, y0 = e.a[1] / 1000, U = g.attributes.uv; if (!U || (Math.abs(x0) + Math.abs(y0) < 1e-4 && Math.abs(e.d[1]) < 1e-5 && e.d[0] > 0)) return g;
    for (const q of g.groups) if (q.materialIndex === 0) for (let i = q.start; i < q.start + q.count; i++) { const x = U.getX(i) - x0, y = U.getY(i) - y0; U.setXY(i, x * e.d[0] + y * e.d[1], y * e.d[0] - x * e.d[1]); }
    return g;
  }
  /* contact shade: where a wall meets the ground or a roof the light from the sky is less, and the corner is
     darker (ambient occlusion). A band from the foot of the wall, dark at the wall and gone d out. */
  function aoTex() {
    return canvasTex(4, 128, (g, w, h) => {
      const im = g.createImageData(w, h);
      for (let y = 0; y < h; y++) { const a = Math.pow(1 - y / (h - 1), 2.2); for (let x = 0; x < w; x++) im.data[(y * w + x) * 4 + 3] = Math.round(255 * a); }
      g.putImageData(im, 0, 0);
    });
  }
  const aoMat = (op) => mat('ao' + op, () => new T.MeshBasicMaterial({ map: aoTex(), color: 0x2a2018, transparent: true, opacity: op, depthWrite: false, side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -4 }));
  const convex = (p) => { let sg = 0; for (let i = 0; i < p.length; i++) { const a = G.edge(p, i), b = G.edge(p, (i + 1) % p.length), c = a.d[0] * b.d[1] - a.d[1] * b.d[0]; if (Math.abs(c) < 1e-6) continue; if (sg && Math.sign(c) !== sg) return false; sg = Math.sign(c); } return true; };
  /* the band along the outline p, d wide (out, or in when inward), at height z; kept inside the outline clip
     when given (a block on a roof: the band stays on the roof); skip(i): no band along wall i */
  function aoBand(p, d, z, inward, clip, skip) {
    const q = G.inset(p, inward ? d : -d);
    if (!q) return null;
    const pos = [], uv = [], n = p.length, cv = clip && convex(clip);
    for (let i = 0; i < n; i++) {
      if (skip && skip(i)) continue;
      const j = (i + 1) % n, e = G.edge(p, i), quad = [p[i], p[j], q[j], q[i]];
      const vOf = (pt) => Math.max(0, 1 - Math.abs((pt[0] - e.a[0]) * e.n[0] + (pt[1] - e.a[1]) * e.n[1]) / d);
      let polys = [quad];
      if (clip && cv) polys = [G.clipConvex(G.ccw(quad), clip)];
      else if (clip) {
        // an outline that is not convex: the band in short pieces, each kept when its middle is on the roof
        polys = [];
        const pr = quad.map((v) => (v[0] - e.a[0]) * e.d[0] + (v[1] - e.a[1]) * e.d[1]), s0 = Math.min(...pr), s1 = Math.max(...pr), k = Math.max(1, Math.ceil((s1 - s0) / 120));
        for (let t = 0; t < k; t++) {
          const a0 = s0 + ((s1 - s0) * t) / k, a1 = s0 + ((s1 - s0) * (t + 1)) / k;
          let c = G.clipHalf(quad, e.a, [-e.d[0], -e.d[1]], -a0);
          if (c.length > 2) c = G.clipHalf(c, e.a, e.d, a1);
          if (c.length < 3) continue;
          const m = G.centroid(c);
          if (G.inPoly(clip, m[0], m[1])) polys.push(c);
        }
      }
      for (const P of polys) {
        if (!P || P.length < 3) continue;
        for (let t = 1; t + 1 < P.length; t++) for (const v of [P[0], P[t], P[t + 1]]) { const x = V(v[0], v[1], z); pos.push(x.x, x.y, x.z); uv.push(0.5, vOf(v)); }
      }
    }
    if (!pos.length) return null;
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
    g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
    return g;
  }
  function contact(w, W, add) {
    if (!LOOK.ao || !W || w.b.att || w.virtual || (LK.bake && LK.bake.ok)) return;
    const put = (g, op) => { if (!g) return; const x = add(new T.Mesh(g, aoMat(op))); x.raycast = () => {}; x.castShadow = false; x.receiveShadow = false; x.userData.look = true; x.renderOrder = 2; };
    const P = w.parent ? W.by.get(w.parent) : null, clip = P ? P.inner : null;
    const prism = w.shape === 'prism' && !w.round;
    const lifted = (w.b.lift || 0) > 150 || w.kind === 'stand';
    if (prism && w.k.room) put(aoBand(w.body || w.poly, P ? 480 : 900, w.base + 3, false, clip), P ? 0.32 : 0.38);
    else if (!lifted && (w.kind === 'tank' || w.kind === 'ac' || w.kind === 'box' || w.kind === 'pots' || w.kind === 'wall')) put(aoBand(w.poly, w.kind === 'tank' ? 300 : 220, w.base + 3, false, clip), 0.36);
    // the foot of the parapet, inside
    if (prism && w.par && w.inner && w.inner.length === w.poly.length) put(aoBand(w.inner, 420, w.z1 + 3, true, null, (i) => !(w.par.edges[i] && w.par.edges[i].h > 0)), 0.26);
  }
  /* windows on a neighbour's walls, drawn for the eye: a frame, dark glass, a grill and a small chajja over
     each, a window to about 2.8 m of wall on every floor; none on a wall another building stands close to */
  function windows(w, W, add, m, wallM) {
    if (!LOOK.windows || w.own || !w.k.room || w.round || w.kind === 'mumty' || w.h < 2600 || !W) return;
    const floors = Math.max(1, w.b.floors || Math.round(w.h / 3200)), fh = w.h / floors;
    const near = W.list.filter((x) => x !== w && x.shape === 'prism' && !x.round && !x.b.att && (x.k.room || x.k.item));
    const fr = [], gl = [], gr = [], hd = [];
    const walls = w.body || w.poly;
    for (let i = 0; i < walls.length; i++) {
      const e = G.edge(walls, i);
      if (e.len < 2400) continue;
      const n = Math.max(1, Math.floor((e.len - 800) / 2800)), step = e.len / n, a = Math.atan2(e.d[1], e.d[0]);
      const ww = Math.min(1200, step - 700);
      if (ww < 600) continue;
      for (let f = 0; f < floors; f++) {
        const zf = w.z0 + f * fh, zs = zf + 900, zt = Math.min(zf + 2100, zf + fh - 450);
        if (zt - zs < 700) continue;
        for (let k = 0; k < n; k++) {
          const s = step * (k + 0.5);
          const at = (o, al) => [e.a[0] + e.d[0] * (s + (al || 0)) + e.n[0] * o, e.a[1] + e.d[1] * (s + (al || 0)) + e.n[1] * o];
          const pr = at(1200);
          if (near.some((x) => x.z0 < zt && x.top > zs && G.inPoly(x.poly, pr[0], pr[1]))) continue;
          const h = zt - zs, t = 60;
          let q = at(t / 2, -(ww + t) / 2); fr.push(boxAt(q[0], q[1], zs, t, t, h, a));
          q = at(t / 2, (ww + t) / 2); fr.push(boxAt(q[0], q[1], zs, t, t, h, a));
          q = at(t / 2); fr.push(boxAt(q[0], q[1], zt, ww + 2 * t, t, t, a));
          q = at(55); fr.push(boxAt(q[0], q[1], zs - 60, ww + 2 * t + 80, 110, 60, a));
          q = at(8); gl.push(boxAt(q[0], q[1], zs, ww, 12, h, a));
          const nb = Math.max(2, Math.round(ww / 130));
          for (let b = 1; b < nb; b++) { q = at(34, -ww / 2 + (ww * b) / nb); gr.push(boxAt(q[0], q[1], zs, 14, 14, h, a)); }
          for (const zz of [zs + h * 0.36, zs + h * 0.7]) { q = at(34); gr.push(boxAt(q[0], q[1], zz, ww, 14, 14, a)); }
          q = at(225); hd.push(boxAt(q[0], q[1], zt + 150, ww + 400, 450, 75, a));
        }
      }
    }
    if (fr.length) add(mesh(merge(fr), m.winFrame, false));
    if (gl.length) add(mesh(merge(gl), m.winGlass, false));
    if (gr.length) add(mesh(merge(gr), m.gate, false));
    if (hd.length) add(mesh(merge(hd), wallM));
  }
  function M() {
    return {
      wall: mat('wall', () => std('#EBDDC2', { map: rep(plaster(4021, 14, 0.45), 4) })),
      slab: mat('slab-' + LOOK.roof, () => roofMat(LOOK.roof)),
      coping: mat('coping', () => std('#CFC3AE')),
      nWall: mat('nWall', () => std('#C3C9CF', { map: noiseTex('#FFFFFF', 10) })),
      nSlab: mat('nSlab', () => std('#AEB6BE', { map: rep(roofTex('plain'), 3) })),
      nCoping: mat('nCoping', () => std('#B5BCC3')),
      tank: mat('tank', () => std('#2B2F33', { roughness: 0.6 })),
      lid: mat('lid', () => std('#4A5058', { roughness: 0.6 })),
      steel: mat('steel', () => std('#9AA3AB', { roughness: 0.45, metalness: 0.55 })),
      // 6.7, as the coatings look when new (read on 9 Dec 2026): hot dip galvanised after it is made, a bright,
      // slightly spangled silver that weathers to matte grey; ZAM (zinc, aluminium, magnesium) a naturally dark
      // grey, smooth and without spangle; the hat purlins galvalume, a fine spangled silvery matt
      hdg: mat('hdg', () => std('#B6BEC4', { map: spangle(), roughness: 0.4, metalness: 0.62 })),
      zam: mat('zam', () => std('#7C858C', { roughness: 0.6, metalness: 0.45 })),
      gal: mat('gal', () => std('#C9D0D5', { map: spangle(), roughness: 0.34, metalness: 0.66 })),
      copper: mat('copper', () => std('#B87A4B', { roughness: 0.34, metalness: 0.75 })),
      gate: mat('gate', () => std('#2F353B', { roughness: 0.55, metalness: 0.35 })),
      gateSheet: mat('gateSheet', () => std('#5B636B', { roughness: 0.5, metalness: 0.35, side: T.DoubleSide })),
      pick: mat('pick', () => new T.MeshBasicMaterial({ visible: false })),
      civil: mat('civil', () => std('#BDB5A6')),
      ac: mat('ac', () => std('#E2E5E8', { roughness: 0.6 })),
      white: mat('white', () => std('#F2F2F0', { roughness: 0.7 })),
      tin: mat('tin', () => std('#B5BEC7', { map: stripes('#FFFFFF', '#D2D8DE', 16, true), roughness: 0.5, metalness: 0.3, side: T.DoubleSide })),
      mat: mat('mat', () => std('#FFFFFF', { map: weave(), side: T.DoubleSide })),
      pot: mat('pot', () => std('#B4653C')),
      leaf: mat('leaf', () => std('#5F8E48')),
      trunk: mat('trunk', () => std('#6B4A2F')),
      crown: mat('crown', () => std('#5E8C4A', { roughness: 1 })),
      crownThin: mat('crownThin', () => std('#7FA668', { roughness: 1, transparent: true, opacity: 0.72 })),
      zone: mat('zone', () => new T.MeshBasicMaterial({ map: hatch('rgba(46,125,50,.8)'), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 })),
      grill: mat('grill', () => std('#FFFFFF', { map: grill(), transparent: true, alphaTest: 0.4, side: T.DoubleSide })),
      dark: mat('dark', () => std('#2A2A2A')),
      edge: mat('edge', () => new T.LineBasicMaterial({ color: 0x1c1c1e, transparent: true, opacity: 0.28 })),
      nEdge: mat('nEdge', () => new T.LineBasicMaterial({ color: 0x1c1c1e, transparent: true, opacity: 0.2 })),
      gold: mat('gold', () => new T.MeshBasicMaterial({ color: 0xf9b233, depthTest: false, transparent: true })),
      ok: mat('ok', () => new T.MeshBasicMaterial({ color: 0x2e7d32, transparent: true, opacity: 0.9, depthTest: false })),
      bad: mat('bad', () => new T.MeshBasicMaterial({ color: 0xc4261d, transparent: true, opacity: 0.9, depthTest: false })),
      // 6.3: an empty place of a set while panels are added or taken off: a green outline and a light fill
      slotLine: mat('slotLine', () => new T.LineBasicMaterial({ color: 0x2e7d32, transparent: true, opacity: 0.9 })),
      slotFill: mat('slotFill', () => new T.MeshBasicMaterial({ color: 0x2e7d32, transparent: true, opacity: 0.18, depthWrite: false, side: T.DoubleSide })),
      leafOk: mat('leafOk', () => new T.MeshBasicMaterial({ color: 0x2e7d32, transparent: true, opacity: 0.3, depthWrite: false, side: T.DoubleSide })),
      leafBad: mat('leafBad', () => new T.MeshBasicMaterial({ color: 0xc4261d, transparent: true, opacity: 0.36, depthWrite: false, side: T.DoubleSide })),
      leafLineOk: mat('leafLineOk', () => new T.LineBasicMaterial({ color: 0x2e7d32 })),
      leafLineBad: mat('leafLineBad', () => new T.LineBasicMaterial({ color: 0xc4261d })),
      okFill: mat('okFill', () => new T.MeshBasicMaterial({ color: 0x2e7d32, transparent: true, opacity: 0.16, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3 })),
      badFill: mat('badFill', () => new T.MeshBasicMaterial({ color: 0xc4261d, transparent: true, opacity: 0.22, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3 })),
      bestLine: mat('bestLine', () => new T.MeshBasicMaterial({ color: 0xffffff, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -4 })),
      zoneLine: mat('zoneLine', () => new T.MeshBasicMaterial({ color: 0xf9b233, transparent: true, opacity: 0.35, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 })),
      alu: mat('alu', () => std('#AEB6BE', { roughness: 0.38, metalness: 0.65 })),
      band: mat('band', () => std('#DCCCAE', { map: noiseTex('#FFFFFF', 10) })),
      plinth: mat('plinth', () => std('#B9A88E', { map: noiseTex('#FFFFFF', 16) })),
      nBand: mat('nBand', () => std('#B7BEC5')),
      door: mat('door', () => std('#56616C', { roughness: 0.55, metalness: 0.35 })),
      doorFrame: mat('doorFrame', () => std('#3E464E', { roughness: 0.6 })),
      grille: mat('grille', () => std('#3B4148', { roughness: 0.7 })),
      tankBlack: mat('tankBlack', () => std('#1D2125', { roughness: 0.55 })),
      pole: mat('pole', () => std('#A8A79F', { map: noiseTex('#FFFFFF', 12) })),
      insul: mat('insul', () => std('#EDEDE6', { roughness: 0.4 })),
      crown2: mat('crown2', () => std('#4F7F3E', { roughness: 1 })),
      crown2Thin: mat('crown2Thin', () => std('#6F9A58', { roughness: 1, transparent: true, opacity: 0.72 })),
      frond: mat('frond', () => std('#5C8A3C', { roughness: 1, side: T.DoubleSide })),
      // 6.17.2 (Models 1): leaves and fronds as cut-out cards, the dark core behind the leaves; the water heater's
      // tank, end caps and tubes; the dish; the guard of an AC's fan; the road
      leaves: mat('leaves', () => inAir(std('#FFFFFF', { vertexColors: true, map: leafTex(), alphaTest: 0.45, side: T.DoubleSide, roughness: 0.85 }), '')),
      leavesDepth: mat('leavesDepth', () => inAir(ownPicture(new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, map: leafTex(), alphaTest: 0.45, side: T.DoubleSide })), 'Depth')),
      fronds: mat('fronds', () => inAir(std('#FFFFFF', { map: frondTex(), alphaTest: 0.4, side: T.DoubleSide, roughness: 0.8 }), '')),
      frondsDepth: mat('frondsDepth', () => inAir(ownPicture(new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, map: frondTex(), alphaTest: 0.4, side: T.DoubleSide })), 'Depth')),
      core: mat('core', () => std('#1F3B19', { roughness: 1 })),
      heaterTank: mat('heaterTank', () => std('#E9E9E4', { roughness: 0.45, metalness: 0.25 })),
      heaterCap: mat('heaterCap', () => std('#55657A', { roughness: 0.5, metalness: 0.2 })),
      heaterTube: mat('heaterTube', () => std('#101C36', { roughness: 0.22, metalness: 0.35 })),
      dish: mat('dish', () => std('#D9DCDF', { roughness: 0.55, metalness: 0.1, side: T.DoubleSide })),
      wire: mat('wire', () => std('#D5D8DB', { roughness: 0.5, metalness: 0.4 })),
      road: mat('road', () => { const r = std('#B9B7B1', { roughness: 0.95 }); return LK.palette && LK.palette.lift ? LK.palette.lift(r, 0.16) : r; }),   // the lit fronts beside it throw light on its shade
      roadEdge: mat('roadEdge', () => std('#E6E3DC', { roughness: 0.9 })),
      // the worker
      skin: mat('skin', () => std('#B47C58', { roughness: 0.75 })),
      helmet: mat('helmet', () => std('#F4C21B', { roughness: 0.35 })),
      jacket: mat('jacket', () => std('#2D5DAE', { roughness: 0.85 })),
      hivis: mat('hivis', () => std('#E4E9EC', { roughness: 0.3, metalness: 0.2, emissive: '#5A5F62' })),
      trousers: mat('trousers', () => std('#2C333D', { roughness: 0.9 })),
      boots: mat('boots', () => std('#3A2A1F', { roughness: 0.7 })),
      belt: mat('belt', () => std('#1E2227', { roughness: 0.6 })),
      // the look (10 Dec proposal): windows on the neighbours
      winFrame: mat('winFrame', () => std('#E9E6DF', { roughness: 0.6 })),
      winGlass: mat('winGlass', () => std('#2E3B46', { roughness: 0.12, metalness: 0.55 })),
      // 6.11: a corrugated tin sheet, a polycarbonate sheet, the pipe of a tank
      tinC: mat('tinC', () => std('#FFFFFF', { map: corrugate(false), roughness: 0.5, metalness: 0.12, side: T.DoubleSide })),
      poly: mat('poly', () => std('#FFFFFF', { map: corrugate(true), roughness: 0.25, transparent: true, opacity: 0.6, side: T.DoubleSide, depthWrite: false })),
      pipe: mat('pipe', () => std('#D9DCDF', { roughness: 0.45 })),
    };
  }

  /* ---------- geometry helpers ---------- */
  function shapeOf(poly, holes) {
    const s = new T.Shape(poly.map((p) => new T.Vector2(p[0] / 1000, p[1] / 1000)));
    for (const h of holes || []) s.holes.push(new T.Path(h.map((p) => new T.Vector2(p[0] / 1000, p[1] / 1000))));
    return s;
  }
  /* an upright extrusion of an outline from z0 to z1 (mm); groups: 0 the top and bottom, 1 the sides */
  function extrude(poly, z0, z1, holes) {
    const g = new T.ExtrudeGeometry(shapeOf(poly, holes), { depth: Math.max(0.002, (z1 - z0) / 1000), bevelEnabled: false, curveSegments: 4 });
    g.rotateX(-Math.PI / 2);
    g.translate(0, z0 / 1000, 0);
    return g;
  }
  function ring(outer, inner, z0, z1) { return extrude(outer, z0, z1, [inner]); }
  /* 6.21.0: the openings in the walls of a building, for its windows, doors and gates: [{ i: the wall (edge of the outline), s0, s1 along
     it, z0, z1 above the ground }], mm. look/details.js and look/doors.js say where; what is set into them and the sides of the
     opening are theirs too. For the eye only: the engine and the measuring see a whole wall */
  function cutsOf(w, W) {
    const out = [];
    for (const x of [LK.details, LK.doors]) if (x && x.holes) for (const q of x.holes(w, W) || []) if (q.s1 - q.s0 > 50 && q.z1 - q.z0 > 50) out.push(q);
    return out;
  }
  /* the same extrusion with its sides made anew, each wall a sheet with its openings left out */
  function wallsCut(g, poly, z0, z1, cut, holes) {
    const P = g.attributes.position.array, N = g.attributes.normal.array, U = g.attributes.uv.array, top = g.groups.find((q) => q.materialIndex === 0), n0 = top.start, n1 = top.start + top.count;
    const pos = Array.from(P.slice(n0 * 3, n1 * 3)), nor = Array.from(N.slice(n0 * 3, n1 * 3)), uv = Array.from(U.slice(n0 * 2, n1 * 2)), flat0 = pos.length / 3;
    for (let i = 0; i < poly.length; i++) {
      const e = G.edge(poly, i), mine = cut.filter((q) => q.i === i).map((q) => ({ s0: Math.max(0, q.s0), s1: Math.min(e.len, q.s1), z0: Math.max(z0, q.z0), z1: Math.min(z1, q.z1) }));
      const S = [...new Set([0, e.len, ...mine.flatMap((q) => [q.s0, q.s1])])].sort((a, b) => a - b), Z = [...new Set([z0, z1, ...mine.flatMap((q) => [q.z0, q.z1])])].sort((a, b) => a - b);
      for (let a = 0; a + 1 < S.length; a++) {
        // the pieces of one strip that lie over one another without an opening between them are one sheet
        let from = null;
        for (let b = 0; b < Z.length; b++) {
          const open = b + 1 >= Z.length || mine.some((q) => q.s0 < S[a + 1] - 0.5 && q.s1 > S[a] + 0.5 && q.z0 < Z[b + 1] - 0.5 && q.z1 > Z[b] + 0.5);
          if (!open && from == null) from = Z[b];
          if (open && from != null) {
            const c = [[S[a], from], [S[a + 1], from], [S[a + 1], Z[b]], [S[a], Z[b]]]; from = null;
            for (const k of [0, 1, 2, 0, 2, 3]) { const x = e.a[0] + e.d[0] * c[k][0], y = e.a[1] + e.d[1] * c[k][0]; pos.push(x / 1000, c[k][1] / 1000, -y / 1000); nor.push(e.n[0], 0, -e.n[1]); uv.push(c[k][0] / 1000, c[k][1] / 1000); }
          }
        }
      }
    }
    // 7.0.0: the walls of a duct. From 6.21 they were missing in a house with windows: one looked down the opening into the hollow house, black in the sun
    for (const H of holes || []) {
      const h = G.ccw(H);
      for (let i = 0; i < h.length; i++) {
        const e = G.edge(h, i), c = [[e.b, z0], [e.a, z0], [e.a, z1], [e.b, z1]], s = [0, e.len, e.len, 0];
        for (const k of [0, 1, 2, 0, 2, 3]) { pos.push(c[k][0][0] / 1000, c[k][1] / 1000, -c[k][0][1] / 1000); nor.push(-e.n[0], 0, e.n[1]); uv.push(s[k] / 1000, c[k][1] / 1000); }
      }
    }
    const out = new T.BufferGeometry();
    out.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); out.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); out.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
    out.addGroup(0, flat0, 0); out.addGroup(flat0, pos.length / 3 - flat0, 1);
    g.dispose();
    return out;
  }
  function flat(poly, z, holes) {
    const g = new T.ShapeGeometry(shapeOf(poly, holes));
    g.rotateX(-Math.PI / 2);
    g.translate(0, z / 1000, 0);
    // texture space in metres so a hatch keeps its size
    const uv = g.attributes.uv, pos = g.attributes.position;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, pos.getX(i) * 2, -pos.getZ(i) * 2);
    return g;
  }
  /* a box from point a to point b (mm, 3D), w wide and t thick */
  function beam(a, b, w, t) {
    const A = V(a[0], a[1], a[2]), B = V(b[0], b[1], b[2]);
    const d = new T.Vector3().subVectors(B, A), len = d.length();
    const g = new T.BoxGeometry(len, t / 1000, w / 1000).toNonIndexed();
    const q = new T.Quaternion().setFromUnitVectors(new T.Vector3(1, 0, 0), d.normalize());
    g.applyMatrix4(new T.Matrix4().compose(A.clone().add(B).multiplyScalar(0.5), q, new T.Vector3(1, 1, 1)));
    g.deleteAttribute('uv');
    return g;
  }
  /* a stick from a to b (mm, 3D) that is not upright: w wide (level) and t deep (in the upright
     plane of the stick), the way a rafter or a purlin lies */
  function stick(a, b, w, t) {
    const A = V(a[0], a[1], a[2]), B = V(b[0], b[1], b[2]);
    const ex = new T.Vector3().subVectors(B, A), len = ex.length();
    ex.normalize();
    const ez = new T.Vector3().crossVectors(ex, new T.Vector3(0, 1, 0));
    if (ez.lengthSq() < 1e-8) return beam(a, b, w, t);
    ez.normalize();
    const ey = new T.Vector3().crossVectors(ez, ex);
    const g = new T.BoxGeometry(len, t / 1000, w / 1000).toNonIndexed();
    const mx = new T.Matrix4().makeBasis(ex, ey, ez);
    mx.setPosition(A.clone().add(B).multiplyScalar(0.5));
    g.applyMatrix4(mx);
    g.deleteAttribute('uv');
    return g;
  }
  function boxAt(x, y, z0, sx, sy, sz, a) {
    const g = new T.BoxGeometry(sx / 1000, sz / 1000, sy / 1000).toNonIndexed();
    g.rotateY(a || 0);
    g.translate(x / 1000, (z0 + sz / 2) / 1000, -y / 1000);
    g.deleteAttribute('uv');
    return g;
  }
  function merge(list) {
    let n = 0;
    for (const g of list) n += g.attributes.position.count;
    const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3);
    let o = 0;
    for (const g of list) { pos.set(g.attributes.position.array, o * 3); nor.set(g.attributes.normal.array, o * 3); o += g.attributes.position.count; g.dispose(); }
    const out = new T.BufferGeometry();
    out.setAttribute('position', new T.BufferAttribute(pos, 3));
    out.setAttribute('normal', new T.BufferAttribute(nor, 3));
    return out;
  }
  function mesh(geo, m, cast) {
    const x = new T.Mesh(geo, m);
    x.castShadow = cast !== false; x.receiveShadow = true;
    return x;
  }
  function edges(geo, m) { if (LK.shapes) return new T.Group(); const e = new T.LineSegments(new T.EdgesGeometry(geo, 25), m); e.raycast = () => {}; return e; }

  /* ---------- blocks ---------- */
  // neighbours in quiet colours of their own, so our house stands out and each building reads as one
  const NCOL = ['#C9CFD4', '#D5CBBB', '#CEC5B6', '#C6CDC1', '#D3C7BE', '#C2C9D1'];
  const hash = (x) => { let h = 7; for (const ch of String(x)) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return h; };
  const seeded = (n) => () => { n = (Math.imul(n, 1664525) + 1013904223) >>> 0; return n / 4294967296; };
  function nWallOf(w) { const i = hash(w.root || w.id) % NCOL.length; return mat('nWall' + i, () => std(NCOL[i], { map: rep(plaster(911, 12, 0.7), 4) })); }
  /* what makes a building read as one: a plinth at its foot, the edge of every floor slab and of the
     roof slab, a coping on the parapet; a mumty gets its door to the roof and a slab that projects.
     Drawing only: the engine and the shade do not see these. */
  function details(w, W, add, m, ours) {
    if (w.kind === 'wall' && LK.shapes && LK.shapes.wall) { LK.shapes.wall(w, W, add, m, ours, K); return; }
    if (!w.k.room || w.round || w.h < 1800) return;
    if (LK.shapes && LK.shapes.house) { LK.shapes.house(w, W, add, m, ours, K); if (LK.details && LK.details.house) LK.details.house(w, W, add, m, ours, K); return; }
    const wc = ours ? wallsOf(W, m, w) : null, bandM = ours ? wc.band : m.nBand, out = (d) => G.inset(w.poly, -d);
    // 6.14.1: the plinth and the floor bands go round the walls. Under a parapet on the chajja edge the walls stand in
    // (w.body); bands left on the line of the parapet looked like a chajja on every floor (Bharat, 15 Dec)
    const walls = w.body || w.poly, outW = (d) => G.inset(walls, -d);
    const put = (g, mt) => { if (g) add(mesh(g, mt)); };
    const mumty = w.kind === 'mumty';
    if (w.z0 < 1) { const p = outW(18); if (p) put(extrude(p, w.z0, w.z0 + 450), ours ? wc.plinth : bandM); }
    const floors = w.b.floors || Math.round(w.h / 3200);
    for (let i = 1; i < floors; i++) { const z = w.z0 + (w.h * i) / floors, p = outW(30); if (p) put(extrude(p, z - 70, z + 80), bandM); }
    const chajja = ((W && W.extra) || []).some((c) => c.of === w.id);
    // the slab edges are rings round the walls: a top face over the roof would fight with it
    if (mumty && !chajja) { const p = out(110); if (p) put(ring(p, w.poly, w.z1 - 110, w.z1), ours ? slabFor(w, W) : m.nSlab); }
    else { const p = out(30); if (p) put(ring(p, w.poly, w.z1 - 140, w.z1), bandM); }
    if (w.par && w.inner && w.par.h > 0 && (w.par.same !== false || w.inner.length !== w.poly.length)) {
      const o = out(25), i = G.inset(w.inner, 25);
      if (o && i) put(ring(o, i, w.z1 + w.par.h - 50, w.z1 + w.par.h + 12), bandM);
    }
    if (mumty) {
      // the door: on the longest wall that looks onto the roof it stands on, or (6.10) where its card puts it,
      // with its handle on the side away from the hinges
      const D = RP.plan.doorOf(w, W);
      if (D) {
        const e = D.e, a = Math.atan2(e.d[1], e.d[0]);
        const at = (s, o) => [e.a[0] + e.d[0] * s + e.n[0] * o, e.a[1] + e.d[1] * s + e.n[1] * o];
        const mid = D.at + D.w / 2, f = at(mid, 12), d = at(mid, 26), k = at(D.hinge === 'l' ? D.at + D.w - 110 : D.at + 110, 52);
        put(boxAt(f[0], f[1], w.z0, D.w + 120, 24, D.h + 60, a), m.doorFrame);
        put(boxAt(d[0], d[1], w.z0, D.w, 22, D.h, a), m.door);
        put(boxAt(k[0], k[1], w.z0 + 960, 34, 30, 150, a), m.steel);
      }
    }
  }
  /* 6.11: a railing on the base wall of a roof edge: posts about every 1,500, a top rail, a bottom rail, and bars
     every 120 (Steel bars) or three rails between (Steel pipes); drawing only, its shade is counted by the engine */
  function railing(list, add, m) {
    const parts = [];
    for (const r of list) {
      const e = r.e, a = Math.atan2(e.d[1], e.d[0]), L = r.s1 - r.s0, h = r.z1 - r.z0;
      const at = (sv) => [e.a[0] + e.d[0] * sv - e.n[0] * (r.t / 2), e.a[1] + e.d[1] * sv - e.n[1] * (r.t / 2)];
      const np = Math.max(1, Math.round(L / 1500));
      for (let k = 0; k <= np; k++) { const q = at(r.s0 + Math.min(L - 20, Math.max(20, (L * k) / np))); parts.push(boxAt(q[0], q[1], r.z0, 40, 40, h, a)); }
      const mid = at(r.s0 + L / 2);
      parts.push(boxAt(mid[0], mid[1], r.z1 - 40, L, 50, 40, a));
      parts.push(boxAt(mid[0], mid[1], r.z0 + 40, L, 30, 30, a));
      if (r.type === 'pipes') for (const f of [0.35, 0.65]) parts.push(boxAt(mid[0], mid[1], r.z0 + h * f, L, 34, 34, a));
      else for (let sv = 60; sv < L - 30; sv += 120) { const q = at(r.s0 + sv); parts.push(boxAt(q[0], q[1], r.z0 + 70, 16, 16, h - 110, a)); }
    }
    if (parts.length) add(mesh(merge(parts), list[0].type === 'pipes' ? m.steel : m.gate));
  }
  /* 6.11: a sheet roof by its slope (a tin shed, a bamboo shade, the shade over a duct): the sheet as one sloped
     face, its frame and its posts; posts: where they stand ([x, y, z of the sheet there]), from z0 */
  function sheetRoof(w, sh, add, m, posts, z0) {
    const P = w.poly.map((q) => [q[0], q[1], sh.z(q)]);
    const sm = sh.sheet === 'poly' ? m.poly : sh.sheet === 'bamboo' ? m.mat : m.tinC;
    const g = new T.BufferGeometry(), v = [], uv = [], e = sh.e;
    const tri = (i, j, k) => { for (const q of [P[i], P[j], P[k]]) { v.push(q[0] / 1000, q[2] / 1000, -q[1] / 1000); uv.push(((q[0] - e.a[0]) * e.d[0] + (q[1] - e.a[1]) * e.d[1]) / 76, -((q[0] - e.a[0]) * e.n[0] + (q[1] - e.a[1]) * e.n[1]) / 1000); } };
    for (let i = 1; i + 1 < P.length; i++) tri(0, i, i + 1);
    g.setAttribute('position', new T.Float32BufferAttribute(v, 3));
    g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
    g.computeVertexNormals();
    add(mesh(g, sm));
    const parts = [];
    for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length]; parts.push(stick([a[0], a[1], a[2] - 45], [b[0], b[1], b[2] - 45], 40, 40)); }
    for (const q of posts) parts.push(beam([q[0], q[1], z0], [q[0], q[1], q[2] - 60], 75, 75));
    add(mesh(merge(parts), m.gate));
  }
  /* ---------- 7.0.0: a roof that slopes (engine/plan.js, pitchOf) ----------
     A metal sheet with its ribs or clay tiles in rows, running down each slope; a cap on the ridge and the hips, a board along the edges, the gables closed on the walls,
     the eaves past them. The tops of the ribs lie in the planes the shade is counted with, everything else under them.
     p: from rib to rib, h: their height, prof: one of them across ([part of p, part of h]), edge: the board, cap: the ridge, mm (for the eye; the engine knows the planes only) */
  const RIBS = {
    sheet: { p: 250, h: 28, edge: 50, cap: 55, prof: [[0, 0], [0.6, 0], [0.68, 1], [0.92, 1], [1, 0]] },
    tile: { p: 230, h: 52, edge: 90, cap: 100, smooth: true, course: 320, prof: [[0, 0], [0.09, 0.48], [0.25, 0.87], [0.42, 1], [0.58, 1], [0.75, 0.87], [0.91, 0.48], [1, 0]] },
  };
  let tileMap = null;
  // eight tiles by eight courses: each a little lighter or darker than the next, the foot of a course dark on the one below it
  function tileTex() {
    if (tileMap) return tileMap;
    tileMap = canvasTex(256, 256, (g, w) => {
      const r = seeded(77), c = w / 8;
      for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { const v = Math.round(214 + 41 * r()); g.fillStyle = 'rgb(' + v + ',' + Math.round(v * (0.95 + 0.05 * r())) + ',' + Math.round(v * (0.92 + 0.08 * r())) + ')'; g.fillRect(i * c, j * c, c, c); g.fillStyle = 'rgba(46,20,10,0.5)'; g.fillRect(i * c, (j + 1) * c - 3, c, 3); g.fillStyle = 'rgba(46,20,10,0.16)'; g.fillRect(i * c, (j + 1) * c - 7, c, 4); }
    }, true);
    return tileMap;
  }
  function pitchRoof(P, w, add, ours, wallM, bandM) {
    const R = RIBS[P.key] || RIBS.sheet, pos = [], nor = [], uv = [], n = R.prof.length, slope = [], at = [];
    const roofM = P.key === 'tile' ? mat(ours ? 'roof-tile' : 'nRoof-tile', () => std(ours ? '#A2674F' : '#B08A78', { map: tileTex(), roughness: 0.92, side: T.DoubleSide })) : mat(ours ? 'roof-sheet' : 'nRoof-sheet', () => std(ours ? '#AEB7BD' : '#BFC3C4', { roughness: 0.46, metalness: 0.18, side: T.DoubleSide }));
    for (let k = 0; k + 1 < n; k++) slope.push(((R.prof[k + 1][1] - R.prof[k][1]) * R.h) / ((R.prof[k + 1][0] - R.prof[k][0]) * R.p));
    for (let k = 0; k < n; k++) at.push(k === 0 ? slope[0] : k === n - 1 ? slope[n - 2] : (slope[k - 1] + slope[k]) / 2);
    const clip = (p, u, s) => { const out = []; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length], x = s * (a[0] - u), y = s * (b[0] - u); if (x <= 0) out.push(a); if ((x < 0 && y > 0) || (x > 0 && y < 0)) { const t = x / (x - y); out.push([u, a[1] + (b[1] - a[1]) * t]); } } return out; };
    for (const f of P.faces.tops) {
      const F = P.planes.find((x) => x.i === f.i), d = [F.n[1], -F.n[0]], U = (q) => q[0] * d[0] + q[1] * d[1], u0 = U(F.a), long = Math.hypot(1, F.k);
      const pts = f.pts.map((q) => [U(q), (q[0] - F.a[0]) * F.n[0] + (q[1] - F.a[1]) * F.n[1]]), lo = Math.min(...pts.map((q) => q[0])), hi = Math.max(...pts.map((q) => q[0]));
      for (let i = Math.floor(lo / R.p); i * R.p < hi; i++) for (let k = 0; k + 1 < n; k++) {
        const a = (i + R.prof[k][0]) * R.p, b = (i + R.prof[k + 1][0]) * R.p;
        if (b <= lo + 0.5 || a >= hi - 0.5) continue;
        const p = clip(clip(pts, a, -1), b, 1), ha = (R.prof[k][1] - 1) * R.h, hb = (R.prof[k + 1][1] - 1) * R.h;
        for (let t = 1; t + 1 < p.length; t++) for (const q of [p[0], p[t], p[t + 1]]) {
          const e = (q[0] - a) / (b - a), g = R.smooth ? at[k] + (at[k + 1] - at[k]) * e : slope[k], du = q[0] - u0, x = F.a[0] + d[0] * du + F.n[0] * q[1], y = F.a[1] + d[1] * du + F.n[1] * q[1], z = F.z + F.k * q[1] + ha + (hb - ha) * e;
          const nx = -(g * d[0] + F.k * F.n[0]), ny = -(g * d[1] + F.k * F.n[1]), l = Math.hypot(nx, ny, 1);
          pos.push(x / 1000, z / 1000, -y / 1000); nor.push(nx / l, 1 / l, -ny / l); uv.push(q[0] / (8 * R.p), (-q[1] * long) / (8 * (R.course || 1000)));
        }
      }
    }
    const top = new T.BufferGeometry();
    top.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); top.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); top.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
    add(mesh(top, roofM));
    // the lines where two slopes meet, and the lines where the roof ends
    const same = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]) < 5, caps = [], boards = [], tops = P.faces.tops;
    tops.forEach((f, i) => f.pts.forEach((a, j) => {
      const b = f.pts[(j + 1) % f.pts.length];
      if (Math.hypot(a[0] - b[0], a[1] - b[1]) < 20) return;
      const with1 = tops.findIndex((h, k) => k !== i && h.pts.some((c, l) => { const e = h.pts[(l + 1) % h.pts.length]; return (same(a, e) && same(b, c)) || (same(a, c) && same(b, e)); }));
      if (with1 < 0) boards.push(stick([a[0], a[1], a[2] - R.h * 0.55 - R.edge / 2], [b[0], b[1], b[2] - R.h * 0.55 - R.edge / 2], 30, R.edge));
      else if (with1 > i && tops[with1].i !== f.i) caps.push(rod(V(a[0], a[1], a[2] - R.cap * 0.72), V(b[0], b[1], b[2] - R.cap * 0.72), R.cap / 1000, R.smooth ? 10 : 6));
    }));
    if (caps.length) { const g = merge(caps); g.setAttribute('uv', new T.BufferAttribute(new Float32Array(g.attributes.position.count * 2).fill(0.06), 2)); add(mesh(g, roofM)); }
    if (boards.length) add(mesh(merge(boards), bandM));
    // the gables on the walls, up to the slopes, and the underside of the roof, seen under its eaves
    const v = [], under = [], tri = (l, a, b, c) => { for (const q of [a, b, c]) l.push(q[0] / 1000, q[2] / 1000, -q[1] / 1000); }, flat = (l, mt) => { if (!l.length) return; const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(l, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array((l.length / 3) * 2), 2)); g.computeVertexNormals(); add(mesh(g, mt)); };
    for (const e of P.faces.gables) { const foot = w.z1 - 70, q = e.map((x, i) => [x[0], x[1], i < 2 ? foot : Math.max(foot, x[2] - R.h - 2)]); for (let i = 1; i + 1 < q.length; i++) tri(v, q[0], q[i], q[i + 1]); }
    for (const f of tops) { const dz = R.h * 0.55 + R.edge - 4, q = f.pts.map((x) => [x[0], x[1], x[2] - dz]); for (let i = 1; i + 1 < q.length; i++) tri(under, q[0], q[i + 1], q[i]); }
    flat(v, wallM); flat(under, bandM);
  }
  /* 7.0.0: a perforated parapet (the shade counts its open share, plan.js openOf): square openings in rows between a solid foot, solid ends and its coping */
  function lattice(a, b, bi, ai, z0, z1, open, add, wallM) {
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]), d = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], H = z1 - z0, foot = Math.min(120, H * 0.2), end = Math.min(180, L * 0.2), s = (q) => (q[0] - a[0]) * d[0] + (q[1] - a[1]) * d[1];
    const s0 = Math.max(0, s(ai)) + end, s1 = Math.min(L, s(bi)) - end, t = Math.abs((ai[0] - a[0]) * d[1] - (ai[1] - a[1]) * d[0]), h = H - foot;
    if (s1 - s0 < 400 || h < 200) return false;
    const at = (x, o) => [a[0] + d[0] * x + (o * (ai[0] - a[0] - d[0] * s(ai))) / Math.max(1, t), a[1] + d[1] * x + (o * (ai[1] - a[1] - d[1] * s(ai))) / Math.max(1, t)], ang = Math.atan2(d[1], d[0]);
    const share = Math.min(0.8, (open * L * H) / ((s1 - s0) * h)), nx = Math.max(1, Math.round((s1 - s0) / 230)), nz = Math.max(1, Math.round(h / 230)), cx = (s1 - s0) / nx, cz = h / nz, bx = cx * (1 - Math.sqrt(share)), bz = cz * (1 - Math.sqrt(share)), parts = [], mid = at((s0 + s1) / 2, t / 2);
    parts.push(boxAt(mid[0], mid[1], z0, s1 - s0, t, foot, ang));
    for (let i = 0; i <= nx; i++) { const c = at(s0 + i * cx, t / 2); parts.push(boxAt(c[0], c[1], z0 + foot, bx, t - 6, h, ang)); }
    for (let k = 1; k <= nz; k++) parts.push(boxAt(mid[0], mid[1], z0 + foot + k * cz - (k === nz ? bz / 2 : bz / 2), s1 - s0, t - 2, k === nz ? bz / 2 : bz, ang));
    add(mesh(merge(parts), wallM));
    // its two ends are solid, cut as the corners of the wall are
    const p0 = at(s0, 0), q0 = at(s0, t), p1 = at(s1, 0), q1 = at(s1, t);
    for (const q of [[a, p0, q0, ai], [p1, b, bi, q1]]) add(mesh(extrude(G.ccw(q.map((x) => x.slice())), z0, z1), [wallM, wallM]));
    return true;
  }
  /* ---------- 6.17.2, Models 1 (the tenth paper, docs/archive/models-proposal.md) ----------
     Trees with leaves, the palm with its fronds, the water heater with its tubes, the dish, the guard of an AC's fan,
     the light on a pole, the road. Each keeps the size the plan gives the object: the engine counts the shade from
     the same volume as before, and a tree's leaves lie inside the outline it shades with (RP.plan.treeOf). Drawing
     only. In 3D quality Fast a tree keeps its plain crown and a palm its plain strips (leaves are cut-out cards, the
     dearest thing to draw, and they throw shade). */
  /* a round bar from a to b (points of the scene, metres), r its radius: without an index and without uv, as merge()
     takes it */
  function rod(a, b, r, sides, rTop) {
    const d = new T.Vector3().subVectors(b, a), L = d.length() || 0.001;
    const g = new T.CylinderGeometry(rTop == null ? r : rTop, r, L, sides || 8, 1).toNonIndexed();
    g.translate(0, L / 2, 0);
    g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), d.multiplyScalar(1 / L)));
    g.translate(a.x, a.y, a.z);
    g.deleteAttribute('uv');
    return g;
  }
  // any geometry as merge() takes it: no index, no uv
  function plainGeo(g) { const x = g.index ? g.toNonIndexed() : g; if (x !== g) g.dispose(); x.deleteAttribute('uv'); return x; }
  let leafMap = null, frondMap = null;
  // a card of leaves: small leaves (60 to 90 mm on a card of 550) in a loose round patch, thinner towards its rim, clear between them. The colour
  // goes on where there is air (else each leaf had a dark rim from far)
  function leafTex() {
    if (leafMap) return leafMap;
    const n = 256, r = seeded(4242), c = document.createElement('canvas'); c.width = c.height = n;
    const g = c.getContext('2d', { willReadFrequently: true });
    for (let i = 0; i < 150; i++) {
      const a = r() * Math.PI * 2, d = 112 * Math.pow(r(), 0.62), L = 14 + r() * 8, wd = 4.6 + r() * 2.4, v = Math.round(255 * r());
      g.save(); g.translate(128 + Math.cos(a) * d, 128 + Math.sin(a) * d); g.rotate(r() * Math.PI); g.fillStyle = 'rgb(' + v + ',255,0)';
      g.beginPath(); g.moveTo(-L, 0); g.quadraticCurveTo(-L * 0.2, -wd * 1.5, L, 0); g.quadraticCurveTo(-L * 0.2, wd * 1.5, -L, 0); g.fill(); g.restore();
    }
    const q = g.getImageData(0, 0, n, n).data, d = new Uint8Array(n * n * 4);
    for (let i = 0; i < d.length; i += 4) {
      const air = q[i + 3] < 8, k = air ? 0.5 : q[i] / 255, t = 0.90 + 0.20 * k;   // the leaves of one card: 10 % darker to 10 % lighter
      d[i] = Math.round(93 * t); d[i + 1] = Math.round(108 * t); d[i + 2] = Math.round(79 * t); d[i + 3] = q[i + 3];
    }
    const t = new T.DataTexture(d, n, n, T.RGBAFormat, T.UnsignedByteType);
    t.colorSpace = T.SRGBColorSpace; t.minFilter = T.LinearMipmapLinearFilter; t.magFilter = T.LinearFilter; t.generateMipmaps = true; t.anisotropy = 2; t.needsUpdate = true;
    return (leafMap = t);
  }
  // a palm frond: its rib and the leaflets off it, longest in the middle
  function frondTex() {
    if (frondMap) return frondMap;
    frondMap = canvasTex(256, 96, (g) => {
      g.lineCap = 'round';
      g.strokeStyle = '#586D4D'; g.lineWidth = 4; g.beginPath(); g.moveTo(2, 48); g.lineTo(252, 48); g.stroke();
      for (let x = 14; x < 250; x += 7) {
        const t = x / 256, len = 44 * Math.sin(Math.PI * Math.min(1, 0.12 + t * 0.95)) + 4;
        for (const sd of [-1, 1]) { g.strokeStyle = ['#43573B', '#4C6143', '#556A4B'][(x + (sd > 0 ? 1 : 0)) % 3]; g.lineWidth = 3.2; g.beginPath(); g.moveTo(x, 48); g.lineTo(x + 16, 48 + sd * len); g.stroke(); }
      }
    });
    return frondMap;
  }
  /* the crown of a tree in leaves: a dark core well inside the outline, cards of leaves on the outline, each lit as
     the outside of the crown is, and five branches into it. Leaves throw shade and take none (a crown shading itself
     showed stripes on a phone, 5.3.0). o: cx, cz, base (the foot of the crown), r, crownH (metres), thin. */
  function leafy(w, tr, add, m, o) {
    const cx = o.cx, cz = o.cz, base = o.base, R = o.r, H = o.crownH, thin = o.thin, rnd = seeded(hash(w.id) + 9001);
    const k = LK.bake ? (thin ? 0.24 : 0.5) : thin ? 0.42 : 0.6, pts = [];
    for (let i = 0; i <= 12; i++) { const q = i / 12; pts.push(new T.Vector2(Math.max(0.001, R * k * tr.F.r(q)), (0.12 + 0.74 * q) * H)); }
    pts[0].x = 0.001; pts[12].x = 0.001;
    const core = new T.LatheGeometry(pts, 12);
    core.translate(cx, base, cz);
    const heart = add(mesh(core, m.core)); heart.receiveShadow = false; heart.userData.noocc = true;
    // as many cards as cover the crown's surface about five deep: a tall thin crown as well as a wide one
    const scale = Math.max(0.8, Math.min(1.4, R / 2.2));
    const n = Math.round(Math.max(320, Math.min(1900, (2 * Math.PI * R * H * 0.7 * 24) / (scale * scale))) * (thin ? 0.55 : 1)), midY = base + H * 0.5;
    const pos = new Float32Array(n * 18), nor = new Float32Array(n * 18), uv = new Float32Array(n * 12), col = new Float32Array(n * 18), wd = new Float32Array(n * 6).fill(2 * R);
    /* 6.21.0: the crown has soft lumps: a slow noise in space (lump, 0 to 1, a lump 0.7 m or so) that pushes leaves out and in, lights them and turns their light.
       It is asked at every corner of a card, so that two cards beside each other are lit alike and none is seen as a plate */
    const dice = new Float32Array(4096); for (let i = 0; i < 4096; i++) dice[i] = rnd();
    const at3 = (i, j, k) => dice[(((i * 73) ^ (j * 157) ^ (k * 311)) >>> 0) & 4095], sm = (t) => t * t * (3 - 2 * t), F = 1.5 / Math.max(0.8, Math.min(1.5, R / 1.8));
    const lump = (x, y, z) => { x = x * F + 64; y = y * F + 64; z = z * F + 64; const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z), a = sm(x - i), b = sm(y - j), c = sm(z - k), l = (p, q, t) => p + (q - p) * t; return l(l(l(at3(i, j, k), at3(i + 1, j, k), a), l(at3(i, j + 1, k), at3(i + 1, j + 1, k), a), b), l(l(at3(i, j, k + 1), at3(i + 1, j, k + 1), a), l(at3(i, j + 1, k + 1), at3(i + 1, j + 1, k + 1), a), b), c); };
    const edge = (y) => R * tr.F.r(Math.max(0.02, Math.min(0.98, (y - base) / H)));
    const u = new T.Vector3(), v = new T.Vector3(), o3 = new T.Vector3(), UV = [0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1], C = [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]];
    for (let i = 0; i < n; i++) {
      // evenly round the crown (it was by chance: here three cards on one another, there a hole)
      const q = 0.04 + (0.92 * (i + rnd())) / n, a = i * 2.39996 + rnd() * 0.7, sz = ((0.46 + rnd() * 0.30) * scale) / 2, deep = Math.pow(rnd(), 1.6);
      const y0 = base + q * H, rr = R * tr.F.r(q), up = lump(Math.cos(a) * rr, y0, Math.sin(a) * rr);
      // most of them near the crown's skin, which goes in where there is no lump; the middle of a card stays inside the outline by most of its half size
      const d = Math.max(0, Math.min(rr - sz * 0.6, rr * (1 - 0.42 * deep) - sz * 0.5 - (1 - up) * 0.30 * Math.min(1.6, rr)));
      const px = Math.cos(a) * d, pz = Math.sin(a) * d, py = Math.max(base + 0.04 * H, Math.min(base + 0.97 * H, y0));
      // a card looks out of the crown, more or less
      o3.set(px, (py - midY) * (R / Math.max(0.3, H / 2)) * 0.9 + 0.25 * R, pz).normalize(); o3.x += (rnd() - 0.5) * 1.5; o3.y += (rnd() - 0.5) * 1.5; o3.z += (rnd() - 0.5) * 1.5; o3.normalize();
      u.set(rnd() - 0.5, rnd() - 0.5, rnd() - 0.5); u.addScaledVector(o3, -u.dot(o3)).normalize(); v.crossVectors(o3, u);
      for (let j = 0; j < 6; j++) {
        const at = i * 18 + j * 3, e = C[j][0] * sz, f = C[j][1] * sz, x = px + u.x * e + v.x * f, y = py + u.y * e + v.y * f, z = pz + u.z * e + v.z * f;
        pos[at] = cx + x; pos[at + 1] = y; pos[at + 2] = cz + z;
        // lit as the crown's skin there, turned by the slope of the lumps; darker between two of them, inside and underneath
        const l0 = lump(x, y, z), h = 0.16, gx = lump(x + h, y, z) - l0, gy = lump(x, y + h, z) - l0, gz = lump(x, y, z + h) - l0;
        let ox = x, oy = (y - midY) * (R / Math.max(0.3, H / 2)) + 0.30 * R, oz = z; let l = Math.hypot(ox, oy, oz) || 1; ox = ox / l - gx * 1.5; oy = oy / l - gy * 1.5; oz = oz / l - gz * 1.5; l = Math.hypot(ox, oy, oz) || 1;
        nor[at] = ox / l; nor[at + 1] = oy / l; nor[at + 2] = oz / l;
        const er = edge(y), inn = Math.max(0, Math.min(1, (er - Math.hypot(x, z)) / Math.max(0.25, 0.5 * er))), tone = (0.50 + 0.62 * sm(Math.max(0, Math.min(1, l0 * 1.7 - 0.32)))) * (1 - 0.45 * sm(inn)) * (0.80 + 0.20 * Math.max(0, Math.min(1, (y - base) / (0.45 * H))));
        col[at] = tone; col[at + 1] = tone; col[at + 2] = tone * 0.97 + 0.03;
      }
      uv.set(UV, i * 12);
    }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.BufferAttribute(pos, 3));
    g.setAttribute('normal', new T.BufferAttribute(nor, 3));
    g.setAttribute('uv', new T.BufferAttribute(uv, 2));
    g.setAttribute('color', new T.BufferAttribute(col, 3));
    g.setAttribute('wide', new T.BufferAttribute(wd, 1));
    const lv = add(mesh(g, m.leaves));
    lv.receiveShadow = false; lv.customDepthMaterial = m.leavesDepth; lv.userData.leaves = n;
    lv.userData.noocc = true;   // 6.21.0: a card is mostly air: it would take the sky from the leaves behind it (the core does, look/bake.js)
    const br = [], fork = new T.Vector3(cx, base + H * 0.05, cz);
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2 + rnd(), L = R * (0.55 + 0.3 * rnd()), up = H * (0.25 + 0.3 * rnd());
      br.push(rod(fork, new T.Vector3(cx + Math.cos(a) * L, fork.y + up, cz + Math.sin(a) * L), Math.max(0.03, tr.trunkR / 1000 * 0.4), 6, 0.02));
    }
    add(mesh(merge(br), m.trunk)).receiveShadow = false;
  }
  /* a palm: eighteen fronds with their leaflets from the top of the trunk, every third one upright */
  function palmFronds(w, tr, add, m, o) {
    const cx = o.cx, cz = o.cz, R = o.r, top = o.base + o.crownH * 0.45, rnd = seeded(hash(w.id) + 77), parts = [];
    for (let k = 0; k < 18; k++) {
      const a = (k / 18) * Math.PI * 2 + rnd() * 0.25, up = k % 3 === 0, L = R * (up ? 0.8 : 0.98 + 0.12 * rnd()), wd = Math.max(0.55, R * 0.5), droop = up ? 0.2 : 0.55 + 0.4 * rnd(), rise = up ? 0.75 : 0.28;
      const g = new T.PlaneGeometry(L, wd, 8, 1);
      g.translate(L / 2, 0, 0);
      g.rotateX(-Math.PI / 2);
      const pos = g.attributes.position;
      for (let i = 0; i < pos.count; i++) { const x = pos.getX(i); pos.setY(i, (-droop * (x * x)) / L + rise * x); }
      g.computeVertexNormals();
      g.rotateY(a);
      g.translate(cx, top, cz);
      parts.push(g.toNonIndexed());
      g.dispose();
    }
    const f = add(mesh(mergeUV(parts), m.fronds));
    f.receiveShadow = false; f.customDepthMaterial = m.frondsDepth; f.userData.fronds = 18; f.userData.noocc = true;
    const knob = new T.IcosahedronGeometry(Math.max(0.14, R * 0.09), 2);
    knob.scale(1, 1.5, 1); knob.translate(cx, top - 0.05, cz);
    add(mesh(knob, m.core)).receiveShadow = false;
  }
  /* a dish as fitted for television: an offset dish on its mast, the arm and the LNB at its focus. Aimed for the eye at
     azimuth 150 and 38 up (open point 398), not from a satellite's place. Within the object's height and diameter. */
  function dishModel(w, W, add, m) {
    const R = Math.max(0.25, Math.min(0.6, (w.b.d || 1000) / 2000)), top = Math.min(w.h / 1000, 1.0);
    const foot = V(w.c[0], w.c[1], w.z0), head = foot.clone().add(new T.Vector3(0, top * 0.72, 0));
    const steel = [rod(foot, head, 0.022, 10)];
    const plate = new T.CylinderGeometry(0.09, 0.09, 0.012, 12);
    plate.translate(foot.x, foot.y + 0.006, foot.z);
    steel.push(plainGeo(plate));
    const d2 = W ? RP.plan.vecOf(W, 150) : [0.5, -0.866], dir = new T.Vector3(d2[0], 0, -d2[1]).normalize(), el = (38 * Math.PI) / 180;
    const axis = dir.clone().multiplyScalar(Math.cos(el)).add(new T.Vector3(0, Math.sin(el), 0)).normalize();
    const upv = new T.Vector3(0, 1, 0).sub(axis.clone().multiplyScalar(axis.y)).normalize();
    const f = (R * R) / (4 * R * 0.2), pts = [];
    for (let i = 0; i <= 10; i++) { const r = (R * i) / 10; pts.push(new T.Vector2(Math.max(0.001, r), (r * r) / (4 * f))); }
    const dish = new T.LatheGeometry(pts, 28);
    dish.scale(0.93, 1, 1);
    const q = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), axis);
    const vtx = head.clone().add(axis.clone().multiplyScalar(0.06)).add(upv.clone().multiplyScalar(R * 0.35));
    dish.applyQuaternion(q);
    dish.translate(vtx.x, vtx.y, vtx.z);
    add(mesh(dish, m.dish)).userData.dish = true;
    const rim = new T.TorusGeometry(R * 0.965, 0.008, 6, 28);
    rim.rotateX(Math.PI / 2); rim.scale(0.93, 1, 1); rim.applyQuaternion(q);
    const rc = vtx.clone().add(axis.clone().multiplyScalar((R * R) / (4 * f)));
    rim.translate(rc.x, rc.y, rc.z);
    steel.push(plainGeo(rim), rod(head, vtx, 0.03, 8));
    const low = rc.clone().add(upv.clone().multiplyScalar(-R * 0.96)), lnb = vtx.clone().add(axis.clone().multiplyScalar(f * 0.92)).add(upv.clone().multiplyScalar(-R * 0.55));
    steel.push(rod(low, lnb, 0.011, 6));
    add(mesh(merge(steel), m.steel));
    add(mesh(rod(lnb.clone().add(axis.clone().multiplyScalar(0.05)), lnb.clone().add(axis.clone().multiplyScalar(-0.07)), 0.03, 10), m.grille));
  }
  /* the guard over an AC's fan: three rings, four wires across and the hub, on the face the fan is on. c: the middle
     of the fan (mm), zc its height (metres), r its radius (mm), n the face's outward direction. */
  function acGuard(add, m, c, zc, r, n) {
    const R = r / 1000, at = new T.Vector3((c[0] + n[0] * 14) / 1000, zc, -(c[1] + n[1] * 14) / 1000);
    const q = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 0, 1), new T.Vector3(n[0], 0, -n[1]).normalize()), parts = [];
    for (const k of [0.7, 0.4]) { const t = new T.TorusGeometry(R * k, 0.004, 5, 28); t.applyQuaternion(q); t.translate(at.x, at.y, at.z); parts.push(plainGeo(t)); }
    const hub = new T.CylinderGeometry(R * 0.2, R * 0.2, 0.012, 14);
    hub.rotateX(Math.PI / 2); hub.applyQuaternion(q); hub.translate(at.x, at.y, at.z);
    parts.push(plainGeo(hub));
    const g = add(mesh(merge(parts), m.wire, false));
    g.receiveShadow = false; g.userData.soft = true; g.userData.guard = true;
  }
  /* 7.0.0: how a building of ours is painted (RP.looks: its own look, or that of the house it stands on or beside): the wall; the band: the edge of its slabs in the
     border colour, a light trim without one; the coping, in a colour of its own where the parapet's top has one (clay, stone). top: that top (look/shapes.js).
     To 6.21 (6.17.2, M15): one of five wall colours, kept on the house (b.wall: still read). Display only. */
  const tone = (hex, k) => '#' + [1, 3, 5].map((i) => Math.round(Math.min(255, parseInt(hex.slice(i, i + 2), 16) * k)).toString(16).padStart(2, '0')).join('');
  function wallsOf(W, m, w) {
    const LS = RP.looks, x = w || (W && W.house), L = x ? LS.of(x, W) : {}, top = LS.top(L.cop || 'flat'), C = LS.wall(L.wall || 'cream'), E = L.edge && LS.edge(L.edge);
    const wall = L.wall ? mat('wall-' + L.wall, () => std(C.swatch)) : m.wall, band = E ? mat('band-e-' + E.id, () => std(E.swatch)) : L.wall ? mat('band-' + L.wall, () => std(tone(C.swatch, 1.06))) : m.band;
    return { wall, band, plinth: wall, coping: E || L.wall ? band : m.coping, top };
  }
  function blockGroup(w, W) {
    const m = M(), grp = new T.Group();
    grp.userData = { kind: 'block', id: w.id };
    const ours = w.own;
    const wc = ours ? wallsOf(W, m, w) : null;
    const wallM = ours ? wc.wall : nWallOf(w), slabM = ours || RP.plan.roofOf(w.b) === 'stone' ? slabFor(w, W) : m.nSlab, copeM = ours ? wc.coping : m.nCoping, edgeM = ours ? m.edge : m.nEdge;
    // 7.0.0: a parapet without a coping is plaster to its top
    const parM = RP.looks.of(w, W).cop === 'none' ? wallM : copeM;
    const add = (o) => { o.userData = { kind: 'block', id: w.id }; grp.add(o); return o; };
    const holes = (w.holes || []).map((h) => G.ccw(h.poly));
    if (w.shape === 'prism') {
      const k = w.kind;
      // 7.0.0: a concrete tank on its four columns
      if ((w.b.lift || 0) > 150 && RP.plan.concreteTank(w.b)) {
        const q = G.inset(G.ccw(w.poly), 150) || w.poly, e = G.edge(G.ccw(w.poly), 0), a = Math.atan2(e.d[1], e.d[0]);
        add(mesh(merge(q.map((v) => boxAt(v[0], v[1], w.base, 230, 230, w.z0 - w.base, a))), m.pole));
      }
      if (k === 'ac') {
        const g = extrude(w.poly, w.z0, w.z1); add(mesh(g, m.ac)); add(edges(g, edgeM));
        // the fan behind its grille, on the long face
        let e = G.edge(w.poly, 0);
        for (let i = 1; i < w.poly.length; i++) { const x = G.edge(w.poly, i); if (x.len > e.len + 1) e = x; }
        // 6.18.2: on a wall face the fan looks away from the wall (the unit's first side lies on the wall)
        if (w.b.att && w.poly.length === 4) e = G.edge(w.poly, 2);
        const fd = Math.min(e.len * 0.5, w.h * 0.72), b = Math.atan2(e.n[0], -e.n[1]);
        const c = [e.a[0] + e.d[0] * e.len * 0.38 + e.n[0] * 6, e.a[1] + e.d[1] * e.len * 0.38 + e.n[1] * 6], zc = (w.z0 + w.h * 0.5) / 1000;
        const disk = new T.CylinderGeometry(fd / 2000, fd / 2000, 0.01, 24);
        disk.rotateX(Math.PI / 2); disk.rotateY(b); disk.translate(c[0] / 1000, zc, -c[1] / 1000);
        add(mesh(disk, m.grille, false));
        const rim = new T.TorusGeometry(fd / 2000, 0.012, 6, 24);
        rim.rotateY(b); rim.translate((c[0] + e.n[0] * 6) / 1000, zc, -(c[1] + e.n[1] * 6) / 1000);
        add(mesh(rim, m.white, false));
        // 6.17.2: the wire guard over the fan
        acGuard(add, m, c, zc, fd / 2, e.n);
      } else if (k === 'gate') gate(w, add, m, W);
      else if (k === 'heater') heater(w, add, m, W);
      else if (k === 'pots') pots(w, add, m);
      else if (k === 'cooler') coolerModel(w, add, m, edgeM);
      else if (k === 'piperun') pipeRunModel(w, add, m);
      else if (k === 'stub') stubModel(w, add, m, edgeM);
      else if (k === 'powerline') powerLineModel(w, add, m);
      else if (k === 'hoarding') {
        const g = extrude(w.poly, w.z0, w.z1); add(mesh(g, [m.white, m.white])); add(edges(g, edgeM));
        // 6.3: the steel legs it stands on, each on a base plate, as the engine counts them for the shade
        const legs = RP.plan.legsOf(w), a = Math.atan2(G.edge(w.poly, 0).d[1], G.edge(w.poly, 0).d[0]);
        if (legs.length) {
          const parts = [];
          for (const L of legs) { parts.push(beam([L.c[0], L.c[1], L.z0], [L.c[0], L.c[1], L.z1], RP.plan.LEG, RP.plan.LEG)); parts.push(boxAt(L.c[0], L.c[1], L.z0, 420, 420, 20, a)); }
          add(mesh(merge(parts), m.steel));
        }
      } else {
        // 6.14: under a parapet on the chajja edge the walls stand in from it (w.body); the chajja strip fills the slab
        // 6.21.0: where a coping is drawn (look/shapes.js) it is the top of the wall: the wall under it ends where it begins
        // 7.0.0: under a roof that slopes the walls end below its tiles
        const over = ((W && W.extra) || []).find((c) => c.of === w.id && c.kind === 'pitch');
        const under = (h) => (LK.shapes && LK.shapes.under ? LK.shapes.under(w, h, W) : 0), z1 = w.kind === 'wall' ? w.z1 - under() : over ? w.z1 - 65 : w.z1;
        const cut = cutsOf(w, W), g = cut.length ? wallsCut(extrude(w.body || w.poly, w.z0, z1, holes), w.body || w.poly, w.z0, z1, cut, holes) : extrude(w.body || w.poly, w.z0, z1, holes);
        if (ours) layFloor(g, w, W);
        // (7.0.0: only a roof and a balcony have a floor; the top of a sunshade, a wall or a box has none)
        add(mesh(g, [w.k.room || w.kind === 'balcony' ? slabM : w.kind === 'wall' ? parM : copeM, wallM])); add(edges(g, edgeM));
        if (w.par && w.inner) {
          if (w.par.same !== false || w.inner.length !== w.poly.length) { const p = ring(w.poly, w.inner, w.z1, w.z1 + w.par.h - under(w.par.h)); add(mesh(p, [parM, wallM])); add(edges(p, edgeM)); }
          else {
            // each wall its own height; a wall runs on through the corner where its neighbour is lower or absent.
            // 6.11: a wall in pieces (sections of another height), a railing on its low base wall
            const n = w.poly.length, PP = [];
            for (let i = 0; i < n; i++) PP.push(RP.plan.parPieces(w, i));
            const endSolid = (i, first) => { const L = PP[(i + n) % n]; return L.length ? (first ? L[0].solid : L[L.length - 1].solid) : 0; };
            const rails = [];
            // 6.21.0: at an inside corner (an L shaped roof) both walls are cut on its slant: a square end left a hole there
            const bent = (k) => { const x = G.edge(w.poly, (k + n - 1) % n).d, y = G.edge(w.poly, k % n).d; return x[0] * y[1] - x[1] * y[0] < 0; };
            for (let i = 0; i < n; i++) {
              const e = G.edge(w.poly, i), t = w.par.edges[i].t, L = e.len, ps = PP[i];
              const at = (sv, o) => [e.a[0] + e.d[0] * sv - e.n[0] * o, e.a[1] + e.d[1] * sv - e.n[1] * o];
              ps.forEach((pc, k) => {
                const A = pc.s0 < 1 ? e.a : at(pc.s0, 0), B = pc.s1 > L - 1 ? e.b : at(pc.s1, 0);
                const a = pc.s0 < 1 && (endSolid(i - 1, false) >= pc.solid || bent(i)) ? w.inner[i] : at(pc.s0, t);
                const b = pc.s1 > L - 1 && (endSolid(i + 1, true) >= pc.solid || bent(i + 1)) ? w.inner[(i + 1) % n] : at(pc.s1, t);
                if (pc.solid > 0 && pc.open && lattice(A, B, b, a, w.z1, w.z1 + pc.solid - under(pc.solid), pc.open, add, wallM)) return;
                if (pc.solid > 0) { const p = extrude(G.ccw([A, B, b, a]), w.z1, w.z1 + pc.solid - under(pc.solid)); add(mesh(p, [parM, wallM])); add(edges(p, edgeM)); }
                // 6.21.0: a railing ends at a higher wall round the corner (it ran on through it, its last post on the outer face)
                const r0 = pc.s0 < 1 && !bent(i) && endSolid(i - 1, false) > pc.solid ? w.par.edges[(i + n - 1) % n].t : pc.s0, r1 = pc.s1 > L - 1 && !bent(i + 1) && endSolid(i + 1, true) > pc.solid ? L - w.par.edges[(i + 1) % n].t : pc.s1;
                if (pc.rail && pc.h > pc.solid && r1 - r0 > 200) rails.push({ e, s0: r0, s1: r1, t, z0: w.z1 + pc.solid, z1: w.z1 + pc.h, type: w.par.edges[i].type });
              });
            }
            if (rails.length) railing(rails, add, m);
          }
        }
        // its chajjas: thin slabs out from the walls
        // 6.14.1: the top of a chajja outside the parapet is plain (plaster, as the coping); only the strip of the roof under a
        // parapet on the chajja edge has the roof's finish
        if (over) pitchRoof(over.pitch, w, add, ours, wallM, ours ? wc.band : m.nBand);
        for (const c of (W && W.extra) || []) if (c.of === w.id && c.kind !== 'pitch') { const p = extrude(c.poly, c.z0, c.z1); if (ours && c.edge) layFloor(p, w, W); add(mesh(p, [c.edge ? slabM : copeM, ours ? wc.band : m.nBand])); add(edges(p, edgeM)); }
        details(w, W, add, m, ours);
        windows(w, W, add, m, wallM);
      }
    } else if (w.shape === 'round') {
      const r = (w.b.d || 1000) / 2000, h = w.h / 1000;
      if (w.kind === 'tank' || w.kind === 'stand' || w.kind === 'ohtank') {
        const drawn = LK.shapes && LK.shapes.tank && LK.shapes.tank(w, W, add, m, K);
        if (!drawn) {
        // a moulded tank: rounded at the foot, a dome on top with its lid, ribs round it; the big
        // overhead tank is concrete with a flatter top
        const big = w.kind === 'ohtank', prof = big ? [[0, 0], [1, 0], [1, 0.9], [0.92, 0.97], [0.001, 1]] : [[0, 0], [0.9, 0], [0.985, 0.012], [1, 0.04], [1, 0.86], [0.975, 0.93], [0.86, 0.975], [0.6, 0.995], [0.001, 1]];
        const c = new T.LatheGeometry(prof.map(([a, b]) => new T.Vector2(Math.max(0.001, a * r), b * h)), 32);
        c.translate(w.c[0] / 1000, w.z0 / 1000, -w.c[1] / 1000);
        add(mesh(c, big ? m.pole : m.tankBlack));
        const lid = new T.CylinderGeometry(r * 0.34, r * 0.37, 0.07, 20);
        lid.translate(w.c[0] / 1000, w.z1 / 1000 + 0.02, -w.c[1] / 1000);
        add(mesh(lid, big ? m.steel : m.lid));
        if (!big) for (const y of [0.22, 0.42, 0.62, 0.8]) { const band = new T.TorusGeometry(r * 1.004, 0.011, 4, 32); band.rotateX(Math.PI / 2); band.translate(w.c[0] / 1000, (w.z0 + w.h * y) / 1000, -w.c[1] / 1000); add(mesh(band, m.lid, false)); }
        }
        // 6.11: the air vent pipe beside it, with its cowl
        const pp = RP.plan.pipeOf(w);
        if (pp) {
          const pr = pp.d / 2, x = pp.c[0], y = pp.c[1], cw = pp.top === 'cowl', bend = pp.top === 'bend';
          const top = cw ? pp.z1 - 120 : bend ? pp.z1 - pr * 2 : pp.z1, cyl = (z0, z1, r0, r1, seg) => { const g = new T.CylinderGeometry((r1 == null ? r0 : r1) / 1000, r0 / 1000, (z1 - z0) / 1000, seg || 16); g.translate(x / 1000, (z0 + z1) / 2000, -y / 1000); return g; };
          add(mesh(cyl(pp.z0, top, pr), m.pipe));
          add(mesh(cyl(pp.z0, pp.z0 + 40, pr + 14), m.pipe));
          if (cw) { add(mesh(cyl(top - 10, top + 45, pr + 8), m.pipe)); add(mesh(cyl(top + 45, top + 60, pr + 3), m.pipe)); add(mesh(cyl(top + 60, pp.z1, pr + 55, pr + 8, 14), m.pipe)); }
          if (bend) { const g = new T.TorusGeometry(pr * 2 / 1000, pr / 1000, 8, 12, Math.PI); g.rotateY(-pp.ang); g.translate(x / 1000, top / 1000, -y / 1000); add(mesh(g, m.pipe)); }
        }
        if (w.kind === 'stand' || (w.b.lift || 0) > 150) {
          const l = [];
          for (const a of [45, 135, 225, 315]) { const x = w.c[0] + Math.cos((a * Math.PI) / 180) * r * 900, y = w.c[1] + Math.sin((a * Math.PI) / 180) * r * 900; l.push(beam([x, y, w.base], [x, y, w.z0], Math.max(60, r * 140), Math.max(60, r * 140))); }
          l.push(boxAt(w.c[0], w.c[1], w.z0 - 60, r * 2200, r * 2200, 60));
          add(mesh(merge(l), m.steel));
        }
      } else if (w.kind === 'dish') dishModel(w, W, add, m);
      else if (w.kind === 'vent') ventModel(w, add, m);
      else if (w.kind === 'mast') mastModel(w, add, m);
      else if (w.kind === 'outlet') outletModel(w, add, m);
      else if (w.kind === 'pole') {
        // a concrete pole, thinner at the top, with a cross arm and three insulators
        const c = new T.CylinderGeometry(r * 0.6, r, h, 12);
        c.translate(w.c[0] / 1000, (w.z0 + w.h / 2) / 1000, -w.c[1] / 1000);
        add(mesh(c, m.pole));
        if (w.h > 4000) {
          const zA = w.z1 - 450, arm = [boxAt(w.c[0], w.c[1], zA, 1300, 90, 90, 0)];
          add(mesh(merge(arm), m.steel));
          for (const dx of [-560, 0, 560]) { const k = new T.CylinderGeometry(0.035, 0.045, 0.13, 10); k.translate((w.c[0] + dx) / 1000, (zA + 90 + 65) / 1000, -w.c[1] / 1000); add(mesh(k, m.insul)); }
          // 6.17.2: a street light on its arm, 1.6 m below the top, across the line of the wires
          const sd = W && W.house && w.c[1] > W.house.c[1] ? 1 : -1;   // on the side away from our house
          const a0 = V(w.c[0], w.c[1], w.z1 - 1600), a1 = V(w.c[0], w.c[1] + sd * 1100, w.z1 - 1250);
          const lamp = new T.BoxGeometry(0.16, 0.07, 0.42);
          lamp.translate(a1.x, a1.y - 0.02, a1.z - sd * 0.15);
          add(mesh(merge([rod(a0, a1, 0.025, 6), plainGeo(lamp)]), m.steel)).userData.lamp = true;
        }
      } else {
        const c = new T.CylinderGeometry(r, r, h, 16);
        c.translate(w.c[0] / 1000, (w.z0 + w.h / 2) / 1000, -w.c[1] / 1000);
        add(mesh(c, m.steel));
      }
    } else if (w.shape === 'sheet') {
      // 6.11: by its slope; on its own posts, or fixed to a wall with posts on its open side only
      const sh = RP.plan.sheetOf(w);
      sheetRoof(w, sh, add, m, sh.posts, w.z0);
    } else if (w.shape === 'tree') {
      // the trunk, and the crown turned from the outline of its form
      const tr = RP.plan.treeOf(w.b, w.h), r = tr.R / 1000, trunkH = tr.trunk / 1000, crownH = tr.crownH / 1000, tw = tr.trunkR / 1000;
      const t = new T.CylinderGeometry(tw * 0.8, tw * 1.25, trunkH + crownH * 0.35, 10);
      t.translate(w.c[0] / 1000, w.z0 / 1000 + (trunkH + crownH * 0.35) / 2, -w.c[1] / 1000);
      add(mesh(t, m.trunk));
      const cx = w.c[0] / 1000, cz = -w.c[1] / 1000, base = w.z0 / 1000 + trunkH, thin = tr.op < 0.6, rnd = seeded(hash(w.id));
      const fast = qualityNow === 'fast';
      if (LK.shapes && LK.shapes.tree && LK.shapes.tree(w, tr, add, m, { cx, cz, base, r, crownH, thin, rnd, fast }, K)) { /* drawn */ }
      else if (tr.form === 'palm' && !fast) palmFronds(w, tr, add, m, { cx, cz, base, r, crownH });
      else if (tr.form === 'palm') {
        // fronds from the top of the trunk, bending down
        const top = base + crownH * 0.45, parts = [];
        for (let k = 0; k < 11; k++) {
          const a = (k / 11) * Math.PI * 2 + rnd() * 0.3, L = r * (0.92 + 0.16 * rnd()), wd = Math.max(0.22, r * 0.26), droop = 0.45 + 0.35 * rnd();
          const g = new T.PlaneGeometry(L, wd, 6, 1);
          g.translate(L / 2, 0, 0);
          g.rotateX(-Math.PI / 2);
          const pos = g.attributes.position;
          for (let i = 0; i < pos.count; i++) { const x = pos.getX(i); pos.setY(i, -droop * (x * x) / L + 0.12 * x); pos.setZ(i, pos.getZ(i) * (1 - (x / L) * 0.7)); }
          g.computeVertexNormals();
          g.rotateY(a);
          g.translate(cx, top, cz);
          g.deleteAttribute('uv');
          parts.push(g.toNonIndexed());
          g.dispose();
        }
        // leaves throw shade but take none: a crown shading itself shows stripes on a phone
        add(mesh(merge(parts), m.frond)).receiveShadow = false;
        const knob = new T.IcosahedronGeometry(Math.max(0.18, r * 0.18), 1);
        knob.translate(cx, top, cz);
        add(mesh(knob, m.crown)).receiveShadow = false;
      } else if (!fast) leafy(w, tr, add, m, { cx, cz, base, r, crownH, thin });
      else {
        // the crown turned from the outline of its form, a little inside it, with clumps of leaves on it
        const pts = [];
        for (let i = 0; i <= 14; i++) { const q = i / 14; pts.push(new T.Vector2(Math.max(0.001, r * 0.88 * tr.F.r(q)), q * crownH)); }
        pts[0].x = 0.001; pts[14].x = 0.001;
        const c = new T.LatheGeometry(pts, 14);
        c.translate(cx, base, cz);
        add(mesh(c, thin ? m.crownThin : m.crown)).receiveShadow = false;
        const n = Math.max(7, Math.min(18, Math.round(6 + r * 2.4))), parts = [];
        for (let k = 0; k < n; k++) {
          const q = 0.14 + 0.72 * rnd(), rr = r * tr.F.r(q), a = rnd() * Math.PI * 2;
          const cr = Math.max(0.22, rr * (0.4 + 0.16 * rnd())), d = Math.max(0, rr - cr * 0.9);
          const g = new T.IcosahedronGeometry(cr, 1);   // made without an index already (no toNonIndexed: it only warns)
          g.scale(1, 0.82, 1);
          g.translate(cx + Math.cos(a) * d, base + q * crownH, cz + Math.sin(a) * d);
          g.deleteAttribute('uv');
          parts.push(g);
        }
        add(mesh(merge(parts), thin ? m.crown2Thin : m.crown2)).receiveShadow = false;
      }
    } else if (w.shape === 'tower') {
      const tw = RP.plan.towerOf(w.b, w.h), cx = w.c[0], cy = w.c[1], z0 = w.z0, H = w.h, parts = [];
      const wid = (q) => tw.base + (tw.top - tw.base) * q;
      if (tw.form === 'mono') {
        const g = new T.CylinderGeometry(tw.top / 2000, tw.base / 2000, H / 1000, 14);
        g.translate(cx / 1000, (z0 + H / 2) / 1000, -cy / 1000);
        add(mesh(g, m.steel));
      } else {
        // four legs, a ring and a cross on each face of every stage
        const n = Math.max(4, Math.min(14, Math.round(H / 3000))), leg = Math.max(70, tw.base * 0.035), br = leg * 0.55;
        const corner = (q, k) => { const s = wid(q) / 2; return [cx + (k === 0 || k === 3 ? -s : s), cy + (k < 2 ? -s : s), z0 + H * q]; };
        for (let k = 0; k < 4; k++) parts.push(beam(corner(0, k), corner(1, k), leg, leg));
        for (let i = 0; i < n; i++) for (let k = 0; k < 4; k++) {
          const a = corner(i / n, k), b = corner(i / n, (k + 1) % 4), c2 = corner((i + 1) / n, k), d = corner((i + 1) / n, (k + 1) % 4);
          parts.push(beam(c2, d, br, br), beam(a, d, br, br), beam(b, c2, br, br));
        }
        add(mesh(merge(parts), m.steel));
      }
      // the antennas: three panels round the top and a dish below them
      const ant = [];
      for (const a of [30, 150, 270]) { const s = tw.top / 2 + 260, x = cx + Math.cos((a * Math.PI) / 180) * s, y = cy + Math.sin((a * Math.PI) / 180) * s; ant.push(boxAt(x, y, z0 + H - Math.min(tw.head, 2600), 300, 300, Math.min(tw.head * 0.6, 2200), (a * Math.PI) / 180)); }
      add(mesh(merge(ant), m.white));
      const dish = new T.CylinderGeometry(0.45, 0.45, 0.12, 16);
      dish.rotateZ(Math.PI / 2);
      dish.translate((cx + tw.top / 2 + 200) / 1000, (z0 + H - tw.head) / 1000, -cy / 1000);
      add(mesh(dish, m.white));
    } else if (w.shape === 'zone' && w.k.slab) {
      // 7.0.0: a part of the roof of stone or brick slab, in its own material, flush with the roof; its joints run along the front wall as those of the roof
      const kind = w.k.slab === 'brick' ? 'terracotta' : 'stone', g = flat(w.poly, w.base + 10), R = (W && w.root && W.by.get(w.root)) || w, p = R.inner && R.inner.length ? R.inner : R.poly || w.poly, e = G.edge(p, 0), U = g.attributes.uv, P3 = g.attributes.position;
      for (let i = 0; i < U.count; i++) { const x = P3.getX(i) - e.a[0] / 1000, y = -P3.getZ(i) - e.a[1] / 1000; U.setXY(i, x * e.d[0] + y * e.d[1], y * e.d[0] - x * e.d[1]); }
      add(mesh(g, mat('slab-' + kind, () => roofMat(kind)), false));
      add(edges(g, m.edge));
    } else if (w.shape === 'zone') {
      const z = add(mesh(flat(w.poly, w.base + 8), m.zone, false));
      z.receiveShadow = false;
      const P = G.inset(w.poly, 40);
      if (P) add(mesh(flat(w.poly, w.base + 9, [P]), m.okFill, false));
    } else if (w.shape === 'hole') {
      const inner = w.poly, outer = G.inset(w.poly, -115) || w.poly;
      if (w.h > 0) { const k = ring(outer, inner, w.base, w.base + w.h); add(mesh(k, [copeM, ours ? wallM : m.nWall])); add(edges(k, edgeM)); }
      const cv = w.b.cover || 'tattar';
      if (cv !== 'open') {
        const top = flat(inner, w.base + w.h + 10);
        add(mesh(top, cv === 'tin' ? m.tin : m.grill));
      }
      // 6.11: the shade over the duct, on posts at the corners of the opening
      const ds = W && (W.extra || []).find((x) => x.id === w.id + '~s');
      if (ds) { const sh = RP.plan.sheetOf(ds); sheetRoof(ds, sh, add, m, w.poly.map((q) => [q[0], q[1], sh.z(q)]), w.base + (w.h || 0)); }
    }
    contact(w, W, add);
    finish(w, grp, ours, m, W);
    return grp;
  }
  /* 6.15.0, look A (the sixth paper, 6; board 4): a building that is not ours, and all that stands on it or round the
     house (a tower, a pole, a hoarding, an overhead tank), in one plain white as in an architect's model, its dark
     parts (a tank, a door, a gate) a light grey; a tree keeps its green. Every block's edges then become one set of
     lines: dark on ours, grey on the rest. Drawing only: the engine and the shade do not see any of it. */
  const ARCH = { white: '#EEF0F1', grey: '#C9CCD0', edge: '#2E3338', nEdge: '#8A9097', module: '#A7ADB4' };
  const CURVED = new Set(['CylinderGeometry', 'TorusGeometry', 'SphereGeometry', 'LatheGeometry', 'IcosahedronGeometry', 'TubeGeometry', 'PlaneGeometry', 'ShapeGeometry']);
  const archWhite = () => mat('archWhite', () => std(ARCH.white, { roughness: 0.9 }));
  const archGrey = () => mat('archGrey', () => std(ARCH.grey, { roughness: 0.6 }));
  const lumOf = (c) => 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b;
  SC.ARCH = ARCH;
  function finish(w, grp, ours, m, W) {
    if (!LOOK.arch) return;
    // 6.21.0 (Bharat, 26 Dec: "No grey placeholder objects anywhere"): what is not ours in quiet paints of its own (look/palette.js), and
    // nothing on it that draws the eye from the plant ("we dn't wanna distract the eye from the main thing that is solar")
    if (!ours && w.shape !== 'tree' && LK.palette && LK.palette.next) {
      const p = LK.palette.next(w, W, K), pick = (mt) => (!mt || !mt.color || mt.visible === false || (mt.transparent && mt.opacity < 0.95) ? mt : p(mt.userData.key || '', mt));
      grp.traverse((x) => { if (x.isMesh && !x.userData.look && x.material) x.material = Array.isArray(x.material) ? x.material.map(pick) : pick(x.material); });
    } else if (!ours && w.shape !== 'tree') {
      const white = archWhite(), grey = archGrey();
      const cap = LK.palette ? mat('archCap', () => std(ARCH.white, { roughness: 0.85 })) : white, by = { archCap: cap, archGrey: grey, archWhite: white };
      const pick = (mt) => (!mt || !mt.color || mt.visible === false || (mt.transparent && mt.opacity < 0.95) ? mt : LK.palette ? by[LK.palette.theirs(mt.userData.key, w.kind)] : lumOf(mt.color) < 0.12 ? grey : white);
      grp.traverse((x) => { if (x.isMesh && !x.userData.look && x.material) x.material = Array.isArray(x.material) ? x.material.map(pick) : pick(x.material); });
    }
    if (LK.shapes || w.shape === 'tree' || w.shape === 'round' || w.shape === 'tower' || w.shape === 'zone') return;
    // the lines drawn piece by piece before go; one set for the whole block takes their place
    const old = [];
    grp.traverse((x) => { if (x.isLineSegments && (x.material === m.edge || x.material === m.nEdge)) old.push(x); });
    for (const x of old) { x.parent.remove(x); x.geometry.dispose(); }
    const parts = [];
    let n = 0;
    grp.traverse((x) => {
      // 6.17.2: a part made of thin round bars (soft) takes no lines: each bar would be outlined
      if (!x.isMesh || x.userData.look || x.userData.soft || !x.geometry || !x.geometry.attributes.position || CURVED.has(x.geometry.type)) return;
      const mt = Array.isArray(x.material) ? x.material[0] : x.material;
      if (!mt || mt.visible === false || (mt.transparent && mt.opacity < 0.95) || x.geometry.attributes.position.count > 60000) return;
      const e = new T.EdgesGeometry(x.geometry, 30), a = e.attributes.position.array;
      parts.push(a); n += a.length; e.dispose();
    });
    if (!n) return;
    const pos = new Float32Array(n);
    let o = 0;
    for (const a of parts) { pos.set(a, o); o += a.length; }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.BufferAttribute(pos, 3));
    const lm = ours ? mat('archEdge', () => new T.LineBasicMaterial({ color: ARCH.edge, transparent: true, opacity: 0.4 })) : mat('archNEdge', () => new T.LineBasicMaterial({ color: ARCH.nEdge, transparent: true, opacity: 0.45 }));
    const L = new T.LineSegments(g, lm);
    L.raycast = () => {};
    L.userData = { kind: 'block', id: w.id, edges: true };
    grp.add(L);
  }
  /* 6.17.2: a solar water heater as fitted in Agra: an insulated tank along the high side, evacuated tubes down from
     it at 115 mm, a stand of angle. The tubes face south; their number follows the typed length. Inside the object's
     outline and height, from which the shade is counted as before. */
  function heater(w, add, m, W) {
    const p = w.poly;
    if (!p || p.length !== 4) { const g = extrude(w.poly, w.z0, w.z1); add(mesh(g, m.white)); return; }
    const first = G.edge(p, 0).len >= G.edge(p, 1).len, a0 = first ? [p[0], p[1], p[3]] : [p[1], p[2], p[0]];
    let o = a0[0];
    const lx = [a0[1][0] - o[0], a0[1][1] - o[1]];
    let ly = [a0[2][0] - o[0], a0[2][1] - o[1]];
    // ly runs from the foot of the tubes to the tank: away from the south
    const south = W ? RP.plan.vecOf(W, 180) : [0, -1];
    if (ly[0] * south[0] + ly[1] * south[1] > 0) { o = [o[0] + ly[0], o[1] + ly[1]]; ly = [-ly[0], -ly[1]]; }
    const L = Math.hypot(lx[0], lx[1]), D = Math.hypot(ly[0], ly[1]), ux = [lx[0] / L, lx[1] / L], uy = [ly[0] / D, ly[1] / D];
    const at = (sv, t, z) => V(o[0] + ux[0] * sv + uy[0] * t, o[1] + ux[1] * sv + uy[1] * t, w.z0 + z);
    const r = Math.min(230, w.h * 0.17, D * 0.3), zc = w.h - r - 20, tb = D - r - 60, end = Math.min(40, L * 0.1);
    add(mesh(rod(at(end, tb, zc), at(L - end, tb, zc), r / 1000, 20), m.heaterTank)).userData.tank = true;
    add(mesh(merge([end, L - end].map((sv) => rod(at(sv - 12, tb, zc), at(sv + 12, tb, zc), (r + 6) / 1000, 20))), m.heaterCap));
    const nT = Math.max(2, Math.min(Math.max(6, Math.round((L - 260) / 115)), Math.floor((L - 120) / 115) + 1)), s0 = (L - (nT - 1) * 115) / 2, tubes = [];
    for (let i = 0; i < nT; i++) tubes.push(rod(at(s0 + i * 115, tb - r * 0.55, zc - r * 0.75), at(s0 + i * 115, 90, 150), 0.029, 8));
    const tm = add(mesh(merge(tubes), m.heaterTube));
    tm.userData.soft = true; tm.userData.tubes = nT;
    const fr = [rod(at(60, 80, 130), at(L - 60, 80, 130), 0.022, 4)], in0 = Math.min(90, L * 0.2);
    for (const sv of [in0, L - in0]) {
      fr.push(rod(at(sv, tb, 0), at(sv, tb, zc - r), 0.016, 4), rod(at(sv, 80, 0), at(sv, 80, 130), 0.016, 4));
      fr.push(rod(at(sv, 80, 130), at(sv, tb, zc - r), 0.016, 4), rod(at(sv, 80, 20), at(sv, tb, 20), 0.014, 4));
    }
    fr.push(rod(at(in0, tb, zc * 0.45), at(L - in0, tb, zc - r), 0.012, 4));
    add(mesh(merge(fr), m.alu)).userData.soft = true;
  }
  /* 6.7: a gate on the outside of a wall (Bharat, 9 Dec: "double gate setup or likr single door gate setup only
     for now"): mild steel, painted, each leaf a frame of square tube, a sheet below its middle rail and bars
     above it. Drawing only: it takes no space and throws no shade on the roof. */
  function gate(w, add, m, W) {
    if (LK.doors && LK.doors.gate && LK.doors.gate(w, add, m, W, K)) return;
    const e = G.edge(w.poly, 0), d = e.d, a = Math.atan2(d[1], d[0]), c = G.centroid(w.poly);
    // 6.10 (Bharat, 10 Dec 2026: "when we put front gate there is wall behind it"): the gate closes an opening in the
    // wall, as a gate to the parking or the porch does: dark inside it, a lintel over it, a jamb each side
    const P = W && w.parent ? W.by.get(w.parent) : null;
    if (P && P.poly && w.b.pts) {
      const at = RP.plan.wallOf(P.body || P.poly, w.poly), f = at.e, fa = Math.atan2(f.d[1], f.d[0]), Lg = at.L, Hg = w.h;
      const q = (s, o) => [f.a[0] + f.d[0] * s + f.n[0] * o, f.a[1] + f.d[1] * s + f.n[1] * o];
      const band = w.own ? wallsOf(W, m, w).band : m.nBand, dark = mat('gateIn', () => std('#3A342E', { roughness: 1 })), floor = mat('gateFloor', () => std('#6E665C', { roughness: 1 }));
      let o = q(at.s, 3); add(mesh(boxAt(o[0], o[1], w.z0, Lg, 6, Hg, fa), dark, false));
      o = q(at.s, 4); add(mesh(boxAt(o[0], o[1], w.z0, Lg, 8, 40, fa), floor, false));
      o = q(at.s, 22); add(mesh(boxAt(o[0], o[1], w.z0 + Hg, Lg + 240, 44, 160, fa), band));
      for (const side of [-1, 1]) { o = q(at.s + side * (Lg / 2 + 60), 20); add(mesh(boxAt(o[0], o[1], w.z0, 120, 40, Hg, fa), band)); }
    }
    const L = e.len, H = w.h, z0 = w.z0, T0 = Math.max(30, Math.min(80, G.edge(w.poly, 1).len));
    const at = (q) => [c[0] + d[0] * q, c[1] + d[1] * q];
    const parts = [], sheet = [];
    const box = (s0, s1, zA, zB, dep, list) => { const q = at((s0 + s1) / 2); (list || parts).push(boxAt(q[0], q[1], z0 + zA, Math.max(5, s1 - s0), dep, Math.max(5, zB - zA), a)); };
    const leaves = w.b.leaves === 1 ? 1 : 2, gapL = 16, lw = (L - (leaves - 1) * gapL) / leaves, F = Math.min(70, lw * 0.08 + 30);
    for (let k = 0; k < leaves; k++) {
      const s0 = -L / 2 + k * (lw + gapL), s1 = s0 + lw, mid = H * 0.46;
      box(s0, s1, 0, F, T0); box(s0, s1, H - F, H, T0);
      box(s0, s0 + F, 0, H, T0); box(s1 - F, s1, 0, H, T0);
      box(s0, s1, mid - 28, mid + 28, T0);
      box(s0 + F, s1 - F, F, mid - 28, T0 * 0.35, sheet);
      const n = Math.max(2, Math.round((lw - 2 * F) / 115));
      for (let i = 1; i < n; i++) { const q = s0 + F + ((lw - 2 * F) * i) / n; box(q - 11, q + 11, mid + 28, H - F, Math.min(25, T0)); }
      // the handle and the lock near the meeting edge
      const hs = leaves === 2 ? (k === 0 ? s1 - F - 60 : s0 + F + 60) : s1 - F - 60;
      box(hs - 15, hs + 15, H * 0.42, H * 0.52, T0 + 40);
    }
    add(mesh(merge(parts), m.gate));
    if (sheet.length) add(mesh(merge(sheet), m.gateSheet));
  }
  /* ---------- 6.18.2: the objects of the eleventh paper (section 6) ----------
     Each inside the size the plan gives it: the engine counts the shade and the fit from that size. A mark of the
     working view (the clearance of a power line, the surround of a rainwater outlet) is no part of a document's
     picture: workMarks, hidden as the tags of existing panels are.
     7.0.0 (the fifth improvement round: a red wire frame stood over the road on the customer's page, in its first picture, without a word): nor of the page (SC.bare, stage.js) */
  let workMarks = [], bare = false;
  SC.bare = (v) => { bare = !!v; };
  const workLine = () => mat('workline', () => new T.LineBasicMaterial({ color: '#C8392B', transparent: true, opacity: 0.85 }));
  // a galvanised pipe: darker than the white of a tank's air vent, so that a thin pipe reads on a light roof
  const gi = () => mat('gipipe', () => std('#A3AAB1', { roughness: 0.5, metalness: 0.35 }));
  function workMark(add, obj) { obj.userData.work = true; obj.raycast = () => {}; workMarks.push(obj); add(obj); return obj; }
  /* the frame of a rectangle: its middle, the direction of its length (edge 0) and of its width, both lengths, its turn */
  function frameOf(poly) {
    const e = G.edge(poly, 0), f = G.edge(poly, 1), c = G.centroid(poly);
    return { c, L: e.len, W: f.len, a: Math.atan2(e.d[1], e.d[0]), at: (u, v) => [c[0] + e.d[0] * u + f.d[0] * v, c[1] + e.d[1] * u + f.d[1] * v], n: f.d };
  }
  /* a desert cooler: the body on its stand, a pad of louvres on three sides, the fan's outlet on the fourth */
  function coolerModel(w, add, m, edgeM) {
    const F = frameOf(w.poly), legH = Math.min(300, w.h * 0.22), z = w.z0 + legH, bh = w.h - legH;
    const body = boxAt(F.c[0], F.c[1], z, F.L, F.W, bh, F.a);
    add(mesh(body, m.ac)); add(edges(body, edgeM));
    const legs = [];
    for (const u of [-1, 1]) for (const v of [-1, 1]) { const q = F.at(u * (F.L / 2 - 30), v * (F.W / 2 - 30)); legs.push(boxAt(q[0], q[1], w.z0, 40, 40, legH, F.a)); }
    add(mesh(merge(legs), m.steel));
    const pads = [], pz = z + bh * 0.14, ph = bh * 0.68;
    { const q = F.at(0, -(F.W / 2 + 4)); pads.push(boxAt(q[0], q[1], pz, F.L * 0.8, 8, ph, F.a)); }
    for (const u of [-1, 1]) { const q = F.at(u * (F.L / 2 + 4), 0); pads.push(boxAt(q[0], q[1], pz, 8, F.W * 0.8, ph, F.a)); }
    // the slats of the louvres, as thin light bars over each pad
    const slats = [];
    for (let i = 1; i < 6; i++) {
      const zz = pz + (ph * i) / 6;
      { const q = F.at(0, -(F.W / 2 + 9)); slats.push(boxAt(q[0], q[1], zz, F.L * 0.8, 4, 10, F.a)); }
      for (const u of [-1, 1]) { const q = F.at(u * (F.L / 2 + 9), 0); slats.push(boxAt(q[0], q[1], zz, 4, F.W * 0.8, 10, F.a)); }
    }
    add(mesh(merge(pads), m.grille, false)); add(mesh(merge(slats), m.ac, false));
    const fd = Math.min(F.L, bh) * 0.56, b = Math.atan2(F.n[0], -F.n[1]), q = F.at(0, F.W / 2 + 5), zc = (z + bh * 0.52) / 1000;
    const disk = new T.CylinderGeometry(fd / 2000, fd / 2000, 0.01, 24);
    disk.rotateX(Math.PI / 2); disk.rotateY(b); disk.translate(q[0] / 1000, zc, -q[1] / 1000);
    add(mesh(disk, m.grille, false));
    const rim = new T.TorusGeometry(fd / 2000, 0.014, 6, 24);
    rim.rotateY(b); rim.translate(q[0] / 1000, zc, -q[1] / 1000);
    add(mesh(rim, m.white, false));
  }
  /* a pipe run: the pipe along its length, on a support every 1.5 m or so */
  function pipeRunModel(w, add, m) {
    const F = frameOf(w.poly), long = F.L >= F.W, len = long ? F.L : F.W, wid = long ? F.W : F.L;
    const r = Math.min(wid, w.h) * 0.36, zc = w.z1 - r, pt = (t) => (long ? F.at(t, 0) : F.at(0, t));
    const a = pt(-len / 2), b = pt(len / 2);
    add(mesh(rod(V(a[0], a[1], zc), V(b[0], b[1], zc), r / 1000, 14), gi()));
    const n = Math.max(2, Math.round(len / 1500) + 1), sup = [];
    for (let i = 0; i < n; i++) { const q = pt(-len / 2 + 150 + ((len - 300) * i) / (n - 1)); sup.push(boxAt(q[0], q[1], w.z0, long ? 120 : wid, long ? wid : 120, Math.max(10, w.h - 2 * r + r * 0.3), F.a)); }
    add(mesh(merge(sup), m.pole));
  }
  /* a column stub left for a floor to come: concrete, its bars standing out of it */
  function stubModel(w, add, m, edgeM) {
    const F = frameOf(w.poly), ch = w.h * 0.62;
    const col = boxAt(F.c[0], F.c[1], w.z0, F.L, F.W, ch, F.a);
    add(mesh(col, m.pole)); add(edges(col, edgeM));
    const bars = [];
    for (const u of [-1, 1]) for (const v of [-1, 1]) { const q = F.at(u * Math.max(20, F.L / 2 - 50), v * Math.max(20, F.W / 2 - 50)); bars.push(rod(V(q[0], q[1], w.z0 + ch), V(q[0], q[1], w.z1), 0.008, 6)); }
    add(mesh(merge(bars), mat('rebar', () => std('#7A4A32', { roughness: 0.8 }))));
  }
  /* an overhead power line: its conductors between a pole at each end, at the height of the lowest one; and, in the
     working view, the space no structure is built in (RP.plan.LINES): under the conductors and the horizontal
     clearance beside them, down to the ground */
  function powerLineModel(w, add, m) {
    const F = frameOf(w.poly), long = F.L >= F.W, len = long ? F.L : F.W, spread = long ? F.W : F.L;
    const pt = (t, sgn) => (long ? F.at(t, sgn) : F.at(sgn, t)), L = RP.plan.lineOf(w.b), nW = L.reg === 62 ? 4 : 3;
    const zw = w.z0 + 40, wires = [], poles = [], arms = [], ins = [];
    for (let i = 0; i < nW; i++) {
      const o = nW > 1 ? -spread / 2 + (spread * i) / (nW - 1) : 0, a = pt(-len / 2, o), b = pt(len / 2, o);
      wires.push(rod(V(a[0], a[1], zw), V(b[0], b[1], zw), 0.011, 6));
      for (const q of [a, b]) { const k = new T.CylinderGeometry(0.035, 0.045, 0.12, 8).toNonIndexed(); k.translate(q[0] / 1000, (zw - 70) / 1000, -q[1] / 1000); k.deleteAttribute('uv'); ins.push(k); }
    }
    for (const t of [-len / 2, len / 2]) {
      const c = pt(t, 0), top = w.z0 + 500;
      poles.push(rod(V(c[0], c[1], w.base), V(c[0], c[1], top), 0.14, 10, 0.09));
      const a = pt(t, -spread / 2 - 120), b = pt(t, spread / 2 + 120);
      arms.push(beam([a[0], a[1], zw - 175], [b[0], b[1], zw - 175], 90, 90));
    }
    add(mesh(merge(wires), m.grille)); add(mesh(merge(poles), m.pole)); add(mesh(merge(arms), m.steel)); add(mesh(merge(ins), m.insul));
    // the space no structure is built in: under the conductors and h beside the outer ones, from the ground up
    const side = G.inset(w.poly, -L.h);
    if (side) { const g = extrude(side, w.base, w.z0 + 400); workMark(add, new T.LineSegments(new T.EdgesGeometry(g, 25), workLine())); g.dispose(); }
  }
  /* a vent pipe with its cowl; wider than 200 mm it is a chimney of masonry with a cap */
  function ventModel(w, add, m) {
    const r = (w.b.d || 110) / 2, x = w.c[0] / 1000, y = -w.c[1] / 1000, wide = r >= 100;
    const cyl = (z0, z1, r0, r1, seg) => { const g = new T.CylinderGeometry((r1 == null ? r0 : r1) / 1000, r0 / 1000, Math.max(1, z1 - z0) / 1000, seg || 16); g.translate(x, (z0 + z1) / 2000, y); return g; };
    const cap = Math.min(140, w.h * 0.12);
    const body = wide ? m.pole : gi(), top = wide ? m.steel : gi();
    add(mesh(cyl(w.z0, w.z1 - cap, r), body));
    add(mesh(cyl(w.z0, w.z0 + 40, r + 14), body));
    // the cowl: a short neck and a cone over it, with a gap for the air
    add(mesh(cyl(w.z1 - cap, w.z1 - cap * 0.45, r * 0.55), top));
    add(mesh(cyl(w.z1 - cap * 0.45, w.z1, r + 55, r * 0.3, 14), top));
  }
  /* an antenna mast: a thin pole on its foot, an aerial at its top (a boom with its elements) */
  function mastModel(w, add, m) {
    const r = Math.max(12, (w.b.d || 50) / 2), c = w.c, parts = [];
    parts.push(rod(V(c[0], c[1], w.z0), V(c[0], c[1], w.z1), r / 1000, 8));
    parts.push(plainGeo(new T.CylinderGeometry((r + 50) / 1000, (r + 50) / 1000, 0.012, 12).translate(c[0] / 1000, (w.z0 + 6) / 1000, -c[1] / 1000)));
    if (w.h > 1200) {
      // the boom and its elements as thick as the mast makes them (a mast of 50 mm: 22 and 14 mm)
      const zb = w.z1 - 160, half = Math.min(650, w.h * 0.22), rb = Math.max(9, r * 0.45) / 1000, re = Math.max(5, r * 0.28) / 1000;
      parts.push(rod(V(c[0] - half, c[1], zb), V(c[0] + half, c[1], zb), rb, 6));
      for (let i = 0; i < 6; i++) { const u = -half + (2 * half * i) / 5, el = 300 - i * 28; parts.push(rod(V(c[0] + u, c[1] - el, zb), V(c[0] + u, c[1] + el, zb), re, 5)); }
    }
    add(mesh(merge(parts), m.steel));
  }
  /* a rainwater outlet: its grating flush with the roof, and, in the working view, the surround no civil block is cast in */
  function outletModel(w, add, m) {
    const r = (w.b.d || 150) / 2000, x = w.c[0] / 1000, y = -w.c[1] / 1000, z = w.z0 / 1000;
    const g = new T.CylinderGeometry(r, r, 0.014, 20); g.translate(x, z + 0.007, y);
    add(mesh(g, m.grille, false));
    const rim = new T.TorusGeometry(r, 0.006, 5, 24); rim.rotateX(Math.PI / 2); rim.translate(x, z + 0.014, y);
    add(mesh(rim, m.steel, false));
    const keep = (w.k.keep || 0) / 1000;
    if (keep) {
      const pts = [];
      for (let i = 0; i < 48; i++) { const a = (i / 48) * Math.PI * 2; pts.push(new T.Vector3(x + Math.cos(a) * (r + keep), z + 0.012, y + Math.sin(a) * (r + keep))); }
      workMark(add, new T.LineLoop(new T.BufferGeometry().setFromPoints(pts), workLine()));
    }
  }
  function pots(w, add, m) {
    const e = G.edge(w.poly, 0), f = G.edge(w.poly, 1);
    const n = Math.max(1, Math.round(e.len / 400)), d = Math.min(e.len / n, f.len) * 0.85;
    const list = [], leaves = [];
    for (let i = 0; i < n; i++) {
      const s = (e.len * (i + 0.5)) / n, t = f.len / 2;
      const x = w.poly[0][0] + e.d[0] * s + f.d[0] * t, y = w.poly[0][1] + e.d[1] * s + f.d[1] * t;
      const ph = Math.min(450, w.h * 0.6);
      const c = new T.CylinderGeometry(d / 2000, d / 2600, ph / 1000, 14).toNonIndexed();
      c.translate(x / 1000, (w.z0 + ph / 2) / 1000, -y / 1000); c.deleteAttribute('uv'); list.push(c);
      const l = new T.IcosahedronGeometry(d / 1800, 1);
      l.scale(1, Math.max(0.6, (w.h - ph) / d), 1);
      l.translate(x / 1000, (w.z0 + ph + (w.h - ph) / 2) / 1000, -y / 1000); l.deleteAttribute('uv'); leaves.push(l);
    }
    add(mesh(merge(list), m.pot));
    add(mesh(merge(leaves), m.leaf));
  }

  /* ---------- tables of panels ---------- */
  /* 6.18.0: an existing table on the customer's own house carries a thin outline round its glass, and in the Plan view
     a tag, "Existing · 6 panels". The tag keeps its size on the screen (draw() sets it from the height of the view) */
  let exTags = [], exRes = [];
  function existingMark(grp, g) {
    const pts = [];
    for (const p of g.panels) if (!p.skip) for (const c of p.corners) pts.push([c[0] + p.n[0] * 14, c[1] + p.n[1] * 14, c[2] + p.n[2] * 14]);
    if (pts.length < 3) return;
    // the corners of the table: the hull of its glass in plan
    const srt = pts.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]), cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
    const lo = [], up = [];
    for (const q of srt) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 1) lo.pop(); lo.push(q); }
    for (const q of srt.slice().reverse()) { while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], q) <= 1) up.pop(); up.push(q); }
    const hull = lo.slice(0, -1).concat(up.slice(0, -1));
    if (hull.length < 3) return;
    const lm = mat('existingLine', () => new T.LineBasicMaterial({ color: '#1F3A5F' }));
    const loop = new T.LineLoop(new T.BufferGeometry().setFromPoints(hull.map((q) => V(q[0], q[1], q[2]))), lm);
    loop.userData = { kind: 'table', id: g.id, part: 'mark' };
    grp.add(loop);
    const n = g.panels.filter((p) => !p.skip).length, text = 'Existing · ' + n + (n === 1 ? ' panel' : ' panels');
    const sp = tagSprite(text, '#1F3A5F', exRes);
    const cx = hull.reduce((a, q) => a + q[0], 0) / hull.length, cy = hull.reduce((a, q) => a + q[1], 0) / hull.length, top = Math.max(...hull.map((q) => q[2]));
    sp.position.copy(V(cx, cy, top + 400));
    sp.userData = { ratio: sp.scale.x / sp.scale.y, text };
    sp.visible = false;
    grp.add(sp);
    exTags.push(sp);
  }
  function tableGroup(g, opts) {
    const m = M(), grp = new T.Group();
    grp.userData = { kind: 'table', id: g.id };
    // 6.7: our panels look like the model of the plan; existing panels like the usual older panel (a white backsheet)
    // 6.15.0, look A: the panels of a neighbour in one quiet grey, their steel grey, so ours are the ones the eye finds
    // 6.18.0 (the eleventh paper, section 5; Bharat, 23 Dec: "if there are existing panels on our roof already don't
    // make them just white like we should distinguish them"): the customer's own existing plant is part of the design.
    // On his own house an existing table is drawn as panels, in the look of an older module (blue cells on a white
    // backsheet, a silver frame) on plain grey steel, so it reads as a plant and not as ours. A neighbour's stay quiet
    const own = !g.ours && !!(g.surf && g.surf.own);
    const quiet = LOOK.arch && !g.ours && !own;
    // 6.21.0 (Bharat, 26 Dec: "No grey placeholder objects anywhere"): real modules on a neighbour's roof too, with dark lines and a dull frame, on real steel
    const LM = quiet && LK.surface && LK.surface.panel ? lookMats({ frame: 'dull', rear: 'black', cells: 'topcon', rows: 24 }) : quiet ? { glass: mat('archModule', () => std(ARCH.module, { roughness: 0.6, map: mat('lightCells', panelTexLight) })), see: mat('archModuleSee', () => std(ARCH.module, { roughness: 0.6, transparent: true, opacity: 0.28, depthWrite: false })), frame: mat('archFrame', () => std(ARCH.grey, { roughness: 0.6, side: T.DoubleSide })), back: archGrey() }
      : lookMats(g.ours ? opts.look || { frame: 'silver', rear: 'glass', cells: 'topcon', rows: g.pl < 2330 ? 24 : 22 } : own ? { frame: 'silver', rear: 'white', cells: 'poly', rows: 12 } : { frame: 'silver', rear: 'white', cells: 'topcon', rows: g.pl < 2330 ? 24 : 22 });
    const add = (o, part) => { o.userData = { kind: 'table', id: g.id, part }; grp.add(o); return o; };
    const steelM = (quiet || (own && LOOK.arch)) && !(LK.surface && LK.surface.panel) ? archGrey() : opts.steel === 'hdg' ? m.hdg : m.steel;
    const frames = [], boxes = [], labels = [], labelUV = [];
    // the glass, one mesh a panel so each can be coloured by its sun or picked
    for (const p of g.panels) {
      if (opts.noGlass) break;
      if (p.skip) {
        if (opts.showEmpty) {
          const geo = new T.BufferGeometry().setFromPoints([p.corners[0], p.corners[1], p.corners[2], p.corners[0], p.corners[2], p.corners[3]].map((c) => V(c[0], c[1], c[2] + 5)));
          const e = new T.LineSegments(new T.EdgesGeometry(geo), m.slotLine);
          add(e, 'slot').userData.panel = p.i;
          const hit = mesh(geo, m.slotFill, false);
          add(hit, 'slot').userData.panel = p.i;
        }
        continue;
      }
      const c = p.corners.map((q) => V(q[0], q[1], q[2]));
      const geo = new T.BufferGeometry();
      geo.setAttribute('position', new T.Float32BufferAttribute([...c[0].toArray(), ...c[1].toArray(), ...c[2].toArray(), ...c[0].toArray(), ...c[2].toArray(), ...c[3].toArray()], 3));
      // the picture's short side on the panel's short side: a panel lying on its side has its cells the right way round
      geo.setAttribute('uv', new T.Float32BufferAttribute(g.pw <= g.pl ? [0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1] : [0, 0, 0, 1, 1, 1, 0, 0, 1, 1, 1, 0], 2));
      geo.computeVertexNormals();
      let gm = opts.see ? LM.see : LM.glass;
      const tint = !opts.see && opts.tint && opts.tint(g, p);
      if (tint) gm = mat('glass:' + tint, () => std(tint, { map: mat('lightCells', panelTexLight), roughness: 0.5 }));
      const pm = add(mesh(geo, gm), 'panel');
      pm.userData.panel = p.i;
      if (LK.surface && LK.surface.one && !tint) LK.surface.one(geo, p.corners, hash(g.id) + p.i * 131, K);
      const off = p.n.map((x) => -x * 35);
      const cb = p.corners.map((q) => V(q[0] + off[0], q[1] + off[1], q[2] + off[2]));
      const c0 = p.corners[0], X = [p.corners[1][0] - c0[0], p.corners[1][1] - c0[1], p.corners[1][2] - c0[2]], Y = [p.corners[3][0] - c0[0], p.corners[3][1] - c0[1], p.corners[3][2] - c0[2]];
      const wx = Math.hypot(X[0], X[1], X[2]), ly = Math.hypot(Y[0], Y[1], Y[2]), ux = X.map((v) => v / wx), uy = Y.map((v) => v / ly), n = p.n;
      // a point of the panel: x along corner 0 to 1, y along corner 0 to 3, z square to the glass (down is minus), mm
      const P = (x, y, z) => V(c0[0] + ux[0] * x + uy[0] * y + n[0] * z, c0[1] + ux[1] * x + uy[1] * y + n[1] * z, c0[2] + ux[2] * x + uy[2] * y + n[2] * z);
      const made = LOOK.arch && g.ours;   // 6.15.0 and 6.15.1: our modules as they are made (the sixth paper, 6: the plant real)
      const b = new T.BufferGeometry();
      if (made) {
        // the glass at the back, 6 mm under the front glass, inside the frame's lip; its texture runs along the short side
        const e = 11, q = [P(e, e, -6), P(wx - e, e, -6), P(wx - e, ly - e, -6), P(e, ly - e, -6)];
        const uvAt = (x, y) => (wx <= ly ? [x, y] : [y, x]);
        b.setAttribute('position', new T.Float32BufferAttribute([...q[0].toArray(), ...q[2].toArray(), ...q[1].toArray(), ...q[0].toArray(), ...q[3].toArray(), ...q[2].toArray()], 3));
        b.setAttribute('uv', new T.Float32BufferAttribute([...uvAt(0, 0), ...uvAt(1, 1), ...uvAt(1, 0), ...uvAt(0, 0), ...uvAt(0, 1), ...uvAt(1, 1)], 2));
      } else {
        b.setAttribute('position', new T.Float32BufferAttribute([...cb[0].toArray(), ...cb[2].toArray(), ...cb[1].toArray(), ...cb[0].toArray(), ...cb[3].toArray(), ...cb[2].toArray()], 3));
        b.setAttribute('uv', new T.Float32BufferAttribute([0, 0, 1, 1, 1, 0, 0, 0, 0, 1, 1, 1], 2));
      }
      b.computeVertexNormals();
      if (!opts.see) {
        add(mesh(b, LM.back), 'panel').userData.panel = p.i;
        if (made && !tint) {
          // three junction boxes across the short side at the middle of the length, as on a half cut module
          const short = wx <= ly, A = short ? ux : uy, la = short ? wx : ly, lb = short ? ly : wx, Bp = short ? uy : ux;
          let B = Bp;
          const k3 = cross(A, B);
          if (k3[0] * n[0] + k3[1] * n[1] + k3[2] * n[2] < 0) B = B.map((v) => -v);   // a box turned the right way out
          const at = (a, bb, z) => [0, 1, 2].map((k) => c0[k] + A[k] * a + Bp[k] * bb + n[k] * z);
          for (const f of [0.17, 0.5, 0.83]) boxes.push(obox(at(la * f, lb * 0.5, -16), A, B, n, 70, 52, 20));
          if (qualityNow !== 'fast') {
            // 6.15.1: the two leads from the outer boxes past the sides of the module, each ending in its connector
            for (const sgn of [-1, 1]) {
              const a0 = la * (sgn < 0 ? 0.17 : 0.83) + sgn * 35, a1 = sgn < 0 ? -10 : la + 10, mid = lb / 2;
              const pts = [at(a0, mid, -17), at(a0 + sgn * 60, mid + 8, -22), at((a0 + a1) / 2, mid + 14, -52), at(a1 - sgn * 40, mid + 6, -58), at(a1, mid, -56)].map((v) => V(v[0], v[1], v[2]));
              const tube = new T.TubeGeometry(new T.CatmullRomCurve3(pts), 12, 0.0032, 5, false).toNonIndexed();
              tube.deleteAttribute('uv');
              boxes.push(tube);
              boxes.push(obox(at(a1 - sgn * 46, mid + 6, -58), A, B, n, 18, 18, 18));
            }
            // the maker's label beside the middle box
            const lq = [at(la * 0.5 - 80, lb / 2 + 110, -6.4), at(la * 0.5 - 80, lb / 2 + 210, -6.4), at(la * 0.5 + 80, lb / 2 + 210, -6.4), at(la * 0.5 + 80, lb / 2 + 110, -6.4)].map((v) => V(v[0], v[1], v[2]));
            labels.push(...lq[0].toArray(), ...lq[2].toArray(), ...lq[1].toArray(), ...lq[0].toArray(), ...lq[3].toArray(), ...lq[2].toArray());
            labelUV.push(0, 0, 1, 1, 0, 1, 0, 0, 1, 0, 1, 1);
          }
        }
        // the aluminium frame: the four sides of the panel, as deep as it is
        for (let k = 0; k < 4; k++) { const j = (k + 1) % 4; frames.push(...c[k].toArray(), ...c[j].toArray(), ...cb[j].toArray(), ...c[k].toArray(), ...cb[j].toArray(), ...cb[k].toArray()); }
        if (made) {
          // 6.15.1: and its section seen from below, mitred at the corners: the bottom flange 30 mm in, its edge, its top,
          // and the inner wall 10 mm in up to the glass at the back
          const Q = [[0, 0], [wx, 0], [wx, ly], [0, ly]], sx = [1, -1, -1, 1], sy = [1, 1, -1, -1];
          const ring = (d, z) => Q.map((c2, k) => P(c2[0] + sx[k] * d, c2[1] + sy[k] * d, z));
          const quadRing = (r0, r1) => { for (let k = 0; k < 4; k++) { const j = (k + 1) % 4; frames.push(...r0[k].toArray(), ...r0[j].toArray(), ...r1[j].toArray(), ...r0[k].toArray(), ...r1[j].toArray(), ...r1[k].toArray()); } };
          const o35 = ring(0, -35), f35 = ring(30, -35), f33 = ring(30, -33), w33 = ring(10, -33), w6 = ring(10, -6);
          quadRing(o35, f35); quadRing(f35, f33); quadRing(f33, w33); quadRing(w33, w6);
        }
      }
    }
    if (frames.length) {
      const fg = new T.BufferGeometry();
      fg.setAttribute('position', new T.Float32BufferAttribute(frames, 3));
      fg.computeVertexNormals();
      add(mesh(fg, LM.frame), 'panel');
    }
    // 6.21.0: the strings' cables on the back purlin and their conduit (look/steel.js); the drawing by parts and the electrical layout have none
    if (g.steel && g.ours && boxes.length && LK.steel && LK.steel.wires && !opts.code && !opts.elec && qualityNow !== 'fast') { const pipe = []; LK.steel.wires(g, boxes, K, (q) => P0(g, q), obox, opts.set, pipe); if (pipe.length) add(mesh(merge(pipe), mat('conduit', () => std('#3A3B3D', { roughness: 0.42 }))), 'panel'); }
    if (boxes.length) add(mesh(merge(boxes), mat('jbox', () => std('#16171A', { roughness: 0.62, metalness: 0.05 }))), 'panel');
    if (labels.length) {
      const lg = new T.BufferGeometry();
      lg.setAttribute('position', new T.Float32BufferAttribute(labels, 3));
      lg.setAttribute('uv', new T.Float32BufferAttribute(labelUV, 2));
      lg.computeVertexNormals();
      add(mesh(lg, mat('moduleLabel', () => std('#FFFFFF', { map: moduleLabelTex(), roughness: 0.85, side: T.DoubleSide })), false), 'panel');
    }
    if (g.steel) { kitSteel(g, opts, m, add); return onFloor(grp, g); }
    // the steel: legs, a rafter over each pair, purlins under each row, braces; civil blocks
    const steel = [], civil = [];
    const legs = g.legs || [];
    const UNDER = RP.solar.UNDER;
    for (const L of legs) {
      steel.push(beam([L.x, L.y, L.z0], [L.x, L.y, L.z1], 60, 60));
      if (L.civil) civil.push(boxAt(L.x, L.y, L.z0, RP.solar.CIVIL, RP.solar.CIVIL, RP.solar.CIVIL, g.a));   // 6.4: round the leg's foot
    }
    const pairs = new Map();
    for (const L of legs) { const k = Math.round(L.su); if (!pairs.has(k)) pairs.set(k, []); pairs.get(k).push(L); }
    const zAt = (sv) => g.base + g.front + (sv + g.Dv / 2) * Math.tan(g.tilt) - UNDER / 2;
    for (const [su, two] of pairs) {
      const a = g.at(su, -g.Dv / 2), b = g.at(su, g.Dv / 2);
      steel.push(beam([a[0], a[1], zAt(-g.Dv / 2) - 60], [b[0], b[1], zAt(g.Dv / 2) - 60], 70, 50));
      if (two.length === 2 && opts.braces !== false) {
        const f = two.find((x) => x.front) || two[0], k = two.find((x) => !x.front) || two[1];
        const mid = g.at(su, 0);
        steel.push(beam([f.x, f.y, f.z0 + 150], [mid[0], mid[1], zAt(0) - 80], 40, 40));
        steel.push(beam([k.x, k.y, k.z0 + 150], [mid[0], mid[1], zAt(0) - 80], 40, 40));
      }
    }
    const ct = Math.cos(g.tilt);
    for (let r = 0; r < g.rows; r++) for (const k of [0.2, 0.8]) {
      const s = r * (g.pl + g.gap) + g.pl * k, sv = -g.Dv / 2 + s * ct;
      const a = g.at(-g.Wu / 2, sv), b = g.at(g.Wu / 2, sv);
      steel.push(beam([a[0], a[1], zAt(sv) - 20], [b[0], b[1], zAt(sv) - 20], 45, 45));
    }
    if (steel.length) add(mesh(merge(steel), steelM), 'steel');
    if (civil.length) add(mesh(merge(civil), (quiet || (own && LOOK.arch)) && !(LK.surface && LK.surface.panel) ? archWhite() : m.civil), 'steel');
    if (own && !opts.noGlass && !opts.noMark) existingMark(grp, g);
    return onFloor(grp, g);
  }
  /* 6.21.0: the steel of a table knows its floor and the modules over it: it mirrors both (look/surface.js, SF.table). One value for a whole mesh:
     an attribute that steps by the instance, and the mesh drawn as one instance of itself (the steel of a table has 11,000 points) */
  function onFloor(grp, g) {
    const tb = LK.surface && LK.surface.table && LK.surface.table(g);
    if (tb) for (const x of grp.children) {
      const mt = Array.isArray(x.material) ? x.material[0] : x.material, at = x.geometry && x.geometry.attributes.position;
      if (x.isMesh && !x.isInstancedMesh && at && mt && LK.surface.stands((mt.userData && mt.userData.key) || '')) {
        for (const [k, q] of [['tabC', tb.c], ['tabU', tb.u], ['tabV', tb.v]]) x.geometry.setAttribute(k, new T.InstancedBufferAttribute(new Float32Array(q), q.length));
        x.geometry.isInstancedBufferGeometry = true; x.geometry.instanceCount = 1;
      }
    }
    return grp;
  }

  /* the steel of a kit table, every member at its true size and place: columns on their plates and
     civil blocks, rafters beside the column tops, hat purlins, side and rear bracing.
     6.13.0 (Bharat, 10 Dec, 21:36: "render these type of proper structure on the roof too and in the phtos too. even
     better realistic structure and parts ... with the accurate size"): each member is its true section with round
     bends, from the parts of its structure type (RP.prof, RP.types), run along its length and turned as it is
     fitted: a C column with its back to the rafter and its flanges away from it; the rafter bolted web to web on
     the column top, its flanges outward; a hat purlin on its flanges across the rafters, the panels on its top,
     two pieces lapped one over the other at the middle frame; the angle of the side bracing flat on the column and
     the rafter; the rear bracing on the back faces of the back columns. Each in its own coating: hot dip bright
     with its spangle, ZAM dark grey and smooth, galvalume a fine silver. Base plates with their anchor nuts where
     they show, the bolts of each joint. The design document's colours by part (opts.code) on the same shapes. */
  const P0 = (g, q) => { const xy = g.at(q[0], q[1]); return [xy[0], xy[1], g.base + q[2]]; };
  const CODE = { column: '#1F5FBF', rafter: '#2E7D32', purlin: '#C4261D', side: '#F29A1F', rear: '#7B4BB7', block: '#B9B9B2', plate: '#4A4A50', la: '#B87A4B' };
  const codeMats = {};
  const codeMat = (k) => codeMats[k] || (codeMats[k] = new T.MeshStandardMaterial({ color: CODE[k] || '#888888', roughness: 0.7, metalness: 0.1 }));
  SC.CODE = CODE;
  /* the zinc of each coating: hot dip large crystals, galvalume fine ones, pre-galvanised between; 5 to a metre */
  function zinc(kind) {
    if (plain()) return null;
    const n = kind === 'hdg' ? 150 : kind === 'fine' ? 420 : 240, rr = kind === 'hdg' ? 10 : kind === 'fine' ? 4.5 : 6.5, amp = kind === 'hdg' ? 26 : 16;
    const t = canvasTex(256, 256, (x, w, h) => {
      x.fillStyle = '#ECECEC'; x.fillRect(0, 0, w, h);
      const r = seeded(kind === 'hdg' ? 5501 : 7717);
      for (let i = 0; i < n; i++) {
        const cx = r() * w, cy = r() * h, q = rr * (0.5 + r()), v = Math.round(228 + (r() - 0.5) * amp), k = 5 + Math.floor(r() * 3);
        x.fillStyle = 'rgb(' + v + ',' + v + ',' + Math.min(255, v + 2) + ')'; x.beginPath();
        for (let j = 0; j < k; j++) { const a = (j / k) * Math.PI * 2 + r(), e = q * (0.6 + r() * 0.5); x.lineTo(cx + Math.cos(a) * e, cy + Math.sin(a) * e); }
        x.closePath(); x.fill();
      }
    }, true);
    t.repeat.set(8, 8);
    return t;
  }
  // colour, metalness, roughness, zinc; the sky they show kept low so the steel reads grey, not blue
  const COATM = { hdg: ['#C9CFD4', 0.55, 0.4, 'hdg'], zam: ['#80878D', 0.45, 0.52, null], galvalume: ['#CDD2D6', 0.55, 0.42, 'fine'], pregi: ['#D6DBDF', 0.55, 0.34, 'mid'], alu: ['#DADEE1', 0.5, 0.36, null], paint: ['#5F6B73', 0.08, 0.62, null] };
  const coatMat = (k) => mat('coat:' + k, () => { const c = COATM[k] || COATM.hdg, o = { metalness: c[1], roughness: c[2] }; if (c[3]) o.map = zinc(c[3]); const x = std(c[0], o); x.envMapIntensity = 0.5; return x; });
  const boltMat = () => mat('bolt', () => std('#BFC4C9', { metalness: 0.82, roughness: 0.3 }));
  /* the section of a profile, as a shape in metres (mirrored when the frame it is set in turns the other way) */
  const shapes = new Map();
  function sectionShape(kind, d, mirror) {
    const key = kind + JSON.stringify(d) + (mirror ? 'm' : '');
    if (shapes.has(key)) return shapes.get(key);
    const rg = RP.prof.rings(kind, d), sx = mirror ? -1 : 1, pts = (r) => r.map((q) => new T.Vector2((sx * q[0]) / 1000, q[1] / 1000));
    const sh = new T.Shape(pts(rg[0]));
    for (const hole of rg.slice(1)) sh.holes.push(new T.Path(pts(hole)));
    shapes.set(key, sh);
    return sh;
  }
  const w3 = (v) => new T.Vector3(v[0], v[2], -v[1]);
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const unit = (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
  const plus = (o, ...ts) => { const r = o.slice(); for (const [v, k] of ts) { r[0] += v[0] * k; r[1] += v[1] * k; r[2] += v[2] * k; } return r; };
  /* a length of a profile: its section across X and up Y (unit vectors, world x east, y north, z up), run along Z
     from the point o (mm) for len mm */
  // the same section and length is made once and copied: a table has many columns, rafters and pieces alike
  const runs = new Map();
  function profileGeo(kind, d, o, X, Y, Z, len) {
    const c = cross(X, Y), flip = c[0] * Z[0] + c[1] * Z[1] + c[2] * Z[2] < 0;
    const fast = qualityNow === 'fast', key = kind + JSON.stringify(d) + (flip ? 'm' : '') + Math.round(len * 10) + (fast ? 'f' : '');
    let base = runs.get(key);
    if (!base) {
      if (runs.size > 400) runs.clear();
      let sh = sectionShape(kind, d, flip);
      // 6.15.0 (the build notes, SC.quality): on Fast, for an older phone, each member a plain bar as big as its section
      if (fast) {
        const pts = sh.getPoints(1);
        let a = 1e9, b = -1e9, c = 1e9, e = -1e9;
        for (const q of pts) { a = Math.min(a, q.x); b = Math.max(b, q.x); c = Math.min(c, q.y); e = Math.max(e, q.y); }
        sh = new T.Shape([new T.Vector2(a, c), new T.Vector2(b, c), new T.Vector2(b, e), new T.Vector2(a, e)]);
      }
      base = new T.ExtrudeGeometry(sh, { depth: len / 1000, bevelEnabled: false, steps: 1, curveSegments: 1 });
      runs.set(key, base);
    }
    const g = base.clone();
    const m = new T.Matrix4().makeBasis(w3(flip ? [-X[0], -X[1], -X[2]] : X), w3(Y), w3(Z));
    m.setPosition(V(o[0], o[1], o[2]));
    g.applyMatrix4(m);
    return g;
  }
  /* a box centred on c (mm), its sides along X, Y, Z */
  function obox(c, X, Y, Z, sx, sy, sz) {
    const g = new T.BoxGeometry(sx / 1000, sy / 1000, sz / 1000).toNonIndexed();
    const m = new T.Matrix4().makeBasis(w3(X), w3(Y), w3(Z));
    m.setPosition(V(c[0], c[1], c[2]));
    g.applyMatrix4(m);
    g.deleteAttribute('uv');
    return g;
  }
  /* a bolt's head or nut and its washer on a face: at p, its axis along n out of the face; dia the bolt's size */
  // a bolt's washer and head (or nut and the end of its stud), made once a size, its axis up from 0
  const bolts0 = new Map();
  function boltGeo(dia, nut) {
    const key = dia + (nut ? 'n' : 'h');
    if (bolts0.has(key)) return bolts0.get(key);
    const af = dia === 8 ? 13 : 17, hh = nut ? dia * 0.8 : dia * 0.64, wr = dia === 8 ? 8.5 : 10.5, parts = [];
    const put = (geo, h0) => { geo.translate(0, h0 / 1000, 0); geo.deleteAttribute('uv'); parts.push(geo.toNonIndexed()); };
    put(new T.CylinderGeometry(wr / 1000, wr / 1000, 0.0018, 14), 0.9);
    put(new T.CylinderGeometry(af / Math.sqrt(3) / 1000, af / Math.sqrt(3) / 1000, hh / 1000, 6), 1.8 + hh / 2);
    if (nut) put(new T.CylinderGeometry(dia / 2 / 1000, dia / 2 / 1000, (dia * 0.9) / 1000, 10), 1.8 + hh + dia * 0.45);
    const g = merge(parts);
    bolts0.set(key, g);
    return g;
  }
  function boltAt(list, p, n, dia, nut) {
    const up = unit(n), side = Math.abs(up[2]) > 0.9 ? [1, 0, 0] : [0, 0, 1], X = unit(cross(side, up)), Z = cross(X, up);
    const g = boltGeo(dia, nut).clone(), m = new T.Matrix4().makeBasis(w3(X), w3(up), w3(Z));
    m.setPosition(V(p[0], p[1], p[2]));
    g.applyMatrix4(m);
    list.push(g);
  }
  /* geometries keeping their texture coordinates where all have them */
  /* the inside faces of a hat (those that look at its middle, between its sides) get a darker colour a vertex.
     o, X, Y: where the section sits (o its foot line's middle, X across, Y up), half its width at the foot, its height */
  function tintInside(g, o, X, Y, half, H) {
    const pos = g.attributes.position, nor = g.attributes.normal, col = new Float32Array(pos.count * 3);
    const o3 = V(o[0], o[1], o[2]), x3 = w3(X), y3 = w3(Y), q = new T.Vector3(), nn = new T.Vector3();
    for (let i = 0; i < pos.count; i++) {
      q.fromBufferAttribute(pos, i).sub(o3); nn.fromBufferAttribute(nor, i);
      const x = q.dot(x3) * 1000, y = q.dot(y3) * 1000, nx = nn.dot(x3), ny = nn.dot(y3);
      const inside = Math.abs(x) < half - 0.5 && nx * -x + ny * (H * 0.5 - y) > 0.5;
      const c = inside ? 0.5 : 1;
      col[i * 3] = c; col[i * 3 + 1] = c; col[i * 3 + 2] = c;
    }
    g.setAttribute('color', new T.BufferAttribute(col, 3));
  }
  const tintMat = (k) => mat('coatTint:' + k, () => { const x = coatMat(k).clone(); x.vertexColors = true; return x; });
  function mergeUV(list, colour) {
    const uv = list.every((g) => g.attributes.uv);
    let n = 0;
    for (const g of list) n += g.attributes.position.count;
    const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), tex = uv ? new Float32Array(n * 2) : null, col = colour ? new Float32Array(n * 3).fill(1) : null;
    let o = 0;
    for (const g of list) {
      const q = g.index ? g.toNonIndexed() : g;
      pos.set(q.attributes.position.array, o * 3); nor.set(q.attributes.normal.array, o * 3);
      if (tex) tex.set(q.attributes.uv.array, o * 2);
      if (col && q.attributes.color) col.set(q.attributes.color.array, o * 3);
      o += q.attributes.position.count;
      if (q !== g) q.dispose();
      g.dispose();
    }
    const out = new T.BufferGeometry();
    out.setAttribute('position', new T.BufferAttribute(pos, 3));
    out.setAttribute('normal', new T.BufferAttribute(nor, 3));
    if (tex) out.setAttribute('uv', new T.BufferAttribute(tex, 2));
    if (col) out.setAttribute('color', new T.BufferAttribute(col, 3));
    return out;
  }
  function kitSteel(g, opts, m, add) {
    const kg = g.kg, kit = kg.kit, f = kit.frame, TY = RP.types, PF = RP.prof;
    const parts = TY.partsOf(kit, opts.set), build = TY.buildOf(kit);
    // directions of the table: U along it, Vd across to the back, Up; the slope S up the rafter and N square to it
    const U = [g.u[0], g.u[1], 0], Vd = [g.v[0], g.v[1], 0], Up = [0, 0, 1];
    const dir = (du, dv, dz) => unit([du * U[0] + dv * Vd[0], du * U[1] + dv * Vd[1], dz]);
    const S = dir(0, kg.cos, kg.sin), N = dir(0, -kg.sin, kg.cos);
    const neg = (a) => [-a[0], -a[1], -a[2]];
    const P = (q) => P0(g, q);
    const by = {}, put = (key, geo) => (by[key] || (by[key] = [])).push(geo), bolts = [];
    const mOf = (key, coat) => (opts.code ? codeMat(key) : coatMat(coat));
    const col = parts.column, raf = parts.rafter, cB = TY.widthOf(col), cD = TY.depthOf(col), rB = TY.widthOf(raf), rD = TY.depthOf(raf);
    const purOf = (k) => (parts.lines && parts.lines[k]) || parts.purlin;
    // a member along a to b (in u, v, z), its section placed by kind
    for (const s of g.steel) {
      const a = P(s.a), b = P(s.b), len = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
      if (s.type === 'block') { put('block|civil', LK.steel && LK.steel.block ? LK.steel.block(a[0], a[1], a[2], s.w, s.h, b[2] - a[2], g.a, K) : boxAt(a[0], a[1], a[2], s.w, s.h, b[2] - a[2], g.a)); continue; }
      if (s.type === 'plate') {
        put('plate|' + (parts.plate.coat || 'hdg'), boxAt(a[0], a[1], a[2], s.w, s.h, b[2] - a[2], g.a));
        // the anchors and their nuts, where the plate is not inside its civil block
        if (kg.foot === 'pedestal' || !(kg.civil.h > 0)) {
          const n = (parts.anchors && parts.anchors.n) || 4, du = s.w / 2 - 30, dv = s.h / 2 - 30;
          const spots = n >= 4 ? [[-du, -dv], [du, -dv], [du, dv], [-du, dv]] : [[-du, 0], [du, 0]];
          for (const [x, y] of spots.slice(0, Math.max(2, Math.min(4, n)))) boltAt(bolts, P([s.a[0] + x, s.a[1] + y, s.b[2]]), Up, 10, true);
        }
        continue;
      }
      if (s.type === 'column') {
        const u = s.a[0], v = s.a[1], k = col.kind;
        if (k === 'lipc' || k === 'c' || k === 'angle') put('column|' + col.coat, profileGeo(k, col.d, P([u + cB / 2, v + (k === 'angle' ? -cD / 2 : 0), s.a[2]]), neg(U), Vd, Up, len));
        else if (k === 'strut') put('column|' + col.coat, profileGeo(k, col.d, P([u + cB / 2, v, s.a[2]]), Vd, neg(U), Up, len));
        else put('column|' + col.coat, profileGeo(k, col.d, P([u, v - cD / 2, s.a[2]]), U, Vd, Up, len));
        continue;
      }
      const Z = unit([b[0] - a[0], b[1] - a[1], b[2] - a[2]]);
      if (s.type === 'rafter') {
        const k = raf.kind, o = k === 'lipc' || k === 'c' ? plus(a, [U, -rB / 2]) : plus(a, [N, -rD / 2]);
        put('rafter|' + raf.coat, profileGeo(k, raf.d, o, U, N, Z, len));
        continue;
      }
      if (s.type === 'purlin') {
        const p0 = purOf(s.line || 0), k = p0.kind, thin = (p0.d.t || 1) < 2;
        // 6.14.1 (Bharat, 15 Dec: "the purlins are not correct the hat purlin in the 3d model fix that make it realistic"):
        // a sheet under 2 mm is drawn 2.6 thick so that the section reads on a phone; its numbers stay the type's
        const p = thin ? Object.assign({}, p0, { d: Object.assign({}, p0.d, { t: 2.6 }) }) : p0;
        const H = PF.height(k, p.d), centre = kg.at(f.E[s.line || 0], f.hat.h / 2);
        // the second piece of a lap rides on the first, one sheet higher
        const lifted = s.a[2] - centre[1] > 3, o0 = lifted ? plus(a, [Up, (p.d.t || 1) - (s.a[2] - centre[1])]) : a;
        const o = k === 'lipc' || k === 'c' ? plus(o0, [S, -TY.widthOf(p) / 2]) : k === 'z' ? o0 : plus(o0, [N, -H / 2]);
        const pg = profileGeo(k, p.d, o, S, N, U, len);
        // the inside of a hat darker, so that its open underside reads as a hollow
        if (k === 'hat') { tintInside(pg, o, S, N, (p.d.B || p.d.A) / 2, H); put('hat|' + p.coat, pg); } else put('purlin|' + p.coat, pg);
        continue;
      }
      if (s.type === 'side') {
        const p = parts.side, k = p.kind, Y = unit(cross(Z, U)), face = plus(a, [U, cB / 2 + 0.6]);
        put('side|' + p.coat, profileGeo(k, p.d, k === 'angle' ? plus(face, [Y, -p.d.A / 2]) : face, U, Y, Z, len));
        boltAt(bolts, plus(a, [U, cB / 2 + 0.6 + p.d.t]), U, 10, false);
        boltAt(bolts, plus(b, [U, cB / 2 + 0.6 + p.d.t]), U, 10, false);
        continue;
      }
      if (s.type === 'rear') {
        const p = parts.rear, k = p.kind, back = cD / 2 + 0.6 + (s.second ? TY.widthOf(p) + 1 : 0) - (s.a[1] - kg.vB);
        const a2 = plus(a, [Vd, back]), Y = unit(cross(Z, Vd));
        put('rear|' + p.coat, profileGeo(k, p.d, k === 'angle' ? plus(a2, [Y, -p.d.A / 2]) : a2, Vd, Y, Z, len));
        boltAt(bolts, plus(a2, [Vd, p.d.t]), Vd, 10, false);
        boltAt(bolts, plus(plus(b, [Vd, back]), [Vd, p.d.t]), Vd, 10, false);
        continue;
      }
    }
    // the bolts of the frames: two through the rafter and the column top; two where a purlin crosses a rafter
    const p0 = purOf(0), foot = p0.kind === 'hat' ? (p0.d.B || p0.d.A) / 2 + p0.d.F / 2 : TY.widthOf(p0) / 2 - 10;
    kg.us.forEach((u) => {
      const ru = build.seat === 'cap' ? u : u + (f.colD + f.rafterW) / 2;
      if (build.seat !== 'cap') for (const ac of [f.D, f.D + f.A / kg.cos]) for (const da of [-38, 38]) {
        const q = kg.at(ac + da, -f.rafterDeep / 2 + 10);
        boltAt(bolts, P([ru - rB / 2 + (raf.d.t || 2), q[0], q[1]]), U, 10, false);
      }
      f.E.forEach((e) => { for (const da of [-foot, foot]) { const q = kg.at(e + da, (purOf(0).d.t || 1)); boltAt(bolts, P([ru, q[0], q[1]]), N, 10, false); } });
    });
    // 6.13.0: panels held by clamps: a mid clamp over each joint and an end clamp at each end, on every purlin line
    if (build.fix === 'clamps' && g.panels && g.panels.length) {
      const top = f.hat.h + (kg.panel.T || 35);
      for (const e of f.E) {
        const q = kg.at(e, top), us = [];
        for (let c = 0; c <= g.cols; c++) us.push(c === g.cols ? g.Wu / 2 : -g.Wu / 2 + c * (g.pw + g.gapU) - (c ? g.gapU / 2 : 0));
        us.forEach((u, i) => { const end = i === 0 || i === us.length - 1, du = end ? (i ? 6 : -6) : 0; put('clamp|alu', obox(plus(P([u + du, q[0], q[1]]), [N, 4]), U, N, S, end ? 14 : g.gapU + 16, 8, 42)); });
      }
    }
    for (const key of Object.keys(by)) {
      const [part, coat] = key.split('|');
      if (part === 'hat') { add(mesh(mergeUV(by[key], true), opts.code ? codeMat('purlin') : tintMat(coat)), 'steel'); continue; }
      add(mesh(mergeUV(by[key]), part === 'block' ? (opts.code ? codeMat('block') : m.civil) : part === 'clamp' ? coatMat('alu') : mOf(part === 'plate' ? 'plate' : part, coat)), 'steel');
    }
    if (bolts.length) add(mesh(merge(bolts), opts.code ? codeMat('plate') : boltMat(), false), 'steel');
  }

  /* ---------- a person for scale: a site worker, 1,727 mm (5 ft 8 in) to the top of the helmet ----------
     6.4: Bharat, 8 Dec: "put the person height to 5.8 feet" (read as 5 ft 8 in, as heights are said in India;
     6.3.1 had 5 ft 6 in). The figure is modelled 1,700 tall and drawn at PERSON_H; the side drawing of the
     PDF uses the same number (RP.scene.PERSON_H). */
  const PERSON_H = 1727;
  SC.PERSON_H = PERSON_H;
  let personGrp = null;
  function personGroup(spot) {
    const m = M(), grp = new T.Group();
    const put = (geo, mt, x, y, z, o) => {
      o = o || {};
      if (o.sx || o.sy || o.sz) geo.scale(o.sx || 1, o.sy || 1, o.sz || 1);
      if (o.rz) geo.rotateZ(o.rz);
      if (o.rx) geo.rotateX(o.rx);
      geo.translate(x / 1000, y / 1000, z / 1000);
      const x2 = new T.Mesh(geo, mt);
      x2.castShadow = true; x2.receiveShadow = true;
      grp.add(x2);
    };
    const cyl = (rt, rb, hh, seg) => new T.CylinderGeometry(rt / 1000, rb / 1000, hh / 1000, seg || 14);
    const sph = (rr, cut) => new T.SphereGeometry(rr / 1000, 18, 12, 0, Math.PI * 2, 0, cut || Math.PI);
    // x: the person's right, y: up, z: the way the person faces
    for (const sx of [-1, 1]) {
      put(new T.BoxGeometry(0.11, 0.085, 0.27), m.boots, sx * 95, 42, 30);
      put(cyl(58, 50, 430), m.trousers, sx * 95, 300, 0);
      put(cyl(76, 60, 420), m.trousers, sx * 92, 715, 0);
      put(sph(78), m.jacket, sx * 190, 1392, 0);
      put(cyl(55, 48, 330), m.jacket, sx * 228, 1232, 0, { rz: sx * 0.07 });
      put(cyl(47, 40, 300), m.jacket, sx * 240, 925, 18, { rx: -0.12 });
      put(sph(46), m.skin, sx * 243, 755, 32);
    }
    put(cyl(175, 168, 170), m.trousers, 0, 905, 0, { sz: 0.62 });
    put(cyl(172, 172, 42), m.belt, 0, 990, 0, { sz: 0.62 });
    put(cyl(205, 174, 440), m.jacket, 0, 1225, 0, { sz: 0.6 });
    put(cyl(182, 180, 34, 18), m.hivis, 0, 1085, 0, { sz: 0.62 });
    put(cyl(190, 188, 34, 18), m.hivis, 0, 1165, 0, { sz: 0.62 });
    put(cyl(62, 72, 50), m.jacket, 0, 1462, 0);
    put(cyl(46, 50, 80), m.skin, 0, 1480, 0);
    put(sph(98), m.skin, 0, 1565, 0, { sy: 1.12 });
    put(sph(120, Math.PI / 2), m.helmet, 0, 1598, 0, { sy: 0.85 });
    put(cyl(134, 136, 14, 24), m.helmet, 0, 1598, 0);
    put(new T.BoxGeometry(0.15, 0.012, 0.09), m.helmet, 0, 1596, 120);
    grp.scale.setScalar(PERSON_H / 1700);
    grp.position.copy(V(spot.x, spot.y, spot.z));
    grp.rotation.y = Math.atan2(spot.face[0], -spot.face[1]);
    // 7.0.0: he moves between the pictures of the PDF and in the video, and the light of the sky is counted once: his soft shade stayed on the floor where he had stood. The sun's shadow is his
    grp.traverse((x) => { x.userData.noocc = true; x.userData.nobake = true; });
    return grp;
  }
  /* the worker stands at spot ({ x, y, z, face }), or nowhere (null) */
  SC.setPerson = function (spot) {
    if (personGrp) { clearGroup(personGrp); personGrp = null; }
    if (!SC.ok) return;
    if (spot) { personGrp = personGroup(spot); world.add(personGrp); }
    SC.request();
  };

  /* ---------- the build ---------- */
  function clearGroup(grp) {
    grp.traverse((o) => { if (o.geometry) o.geometry.dispose(); });
    if (grp.parent) grp.parent.remove(grp);
  }
  /* 6.17.2 (the tenth paper, M7): the road along each wall of the house that the plan says has one (plan.site.sides,
     from Quick start or the house's card). For the eye: a strip 6 m wide, 1.5 m off the buildings on that side (both
     assumed, open point 396), with its two edges and a broken centre line; where two roads meet, the lines stop.
     Nothing is cast by it and the engine does not know it. */
  function roadGroup(res, plan) {
    const W = res.W, H = W.house, sides = (plan && plan.site && plan.site.sides) || [];
    if (!H || !sides.some((x) => x && x.kind === 'road')) return null;
    const c = G.centroid(H.poly), roads = [];
    for (const sd of sides) {
      if (!sd || sd.kind !== 'road' || !(sd.wall >= 0 && sd.wall < H.poly.length)) continue;
      const e = G.edge(H.poly, sd.wall), mid = [(e.a[0] + e.b[0]) / 2, (e.a[1] + e.b[1]) / 2];
      const k = (mid[0] + e.n[0] * 10 - c[0]) ** 2 + (mid[1] + e.n[1] * 10 - c[1]) ** 2 > (mid[0] - c[0]) ** 2 + (mid[1] - c[1]) ** 2 ? 1 : -1;
      const n = [e.n[0] * k, e.n[1] * k], d = e.d, o = e.a;
      // along the wall: past everything on the site by 9 m; out from the wall: past what stands on this side
      let s0 = Infinity, s1 = -Infinity, front = 0, across = Infinity;
      const corners = (w) => (w.poly || (w.bb ? [[w.bb[0], w.bb[1]], [w.bb[2], w.bb[1]], [w.bb[2], w.bb[3]], [w.bb[0], w.bb[3]]] : []));
      for (const w of W.list) {
        const big = w.own ? !w.parent : w.kind === 'neighbour';
        const pts = corners(w);
        if (!pts.length) continue;
        let t0 = Infinity, t1 = -Infinity;
        for (const q of pts) {
          const sv = (q[0] - o[0]) * d[0] + (q[1] - o[1]) * d[1], t = (q[0] - o[0]) * n[0] + (q[1] - o[1]) * n[1];
          if (big) { s0 = Math.min(s0, sv); s1 = Math.max(s1, sv); }
          t0 = Math.min(t0, t); t1 = Math.max(t1, t);
        }
        if (!big) continue;
        if (t0 > 1500) across = Math.min(across, t0); else front = Math.max(front, t1);
      }
      if (!isFinite(s0)) { s0 = 0; s1 = e.len; }
      const near = front + 1500;
      let far = near + 6000;
      if (across < far + 1500) far = Math.max(near + 3000, across - 1500);
      const on = WD() && WD().PAST ? WD().PAST : 9000;   // 6.21.0: over the edge of the slab, which cuts it (look/ground.js)
      roads.push({ o, d, n, s0: s0 - on, s1: s1 + on, t0: near, t1: far });
    }
    if (!roads.length) return null;
    const m = M(), grp = new T.Group(), surf = [], lines = [];
    const quad = (r, sa, sb, ta, tb, z) => {
      const P = (sv, t) => V(r.o[0] + r.d[0] * sv + r.n[0] * t, r.o[1] + r.d[1] * sv + r.n[1] * t, z);
      const g = new T.BufferGeometry().setFromPoints([P(sa, ta), P(sb, ta), P(sb, tb), P(sa, ta), P(sb, tb), P(sa, tb)]);
      g.computeVertexNormals();
      // the upper side of a road on the ground: a face that looks down is turned round
      if (g.attributes.normal.getY(0) < 0) { const a = g.attributes.position.array; for (const i of [0, 9]) for (let j = 0; j < 3; j++) { const x = a[i + 3 + j]; a[i + 3 + j] = a[i + 6 + j]; a[i + 6 + j] = x; } g.computeVertexNormals(); }
      return g;
    };
    // the stretch [sa, sb] of a line of road r at t, less what lies on another road
    const clear = (r, sa, sb, t) => {
      let parts = [[sa, sb]];
      for (const x of roads) {
        if (x === r) continue;
        // where the point o + d*s + n*t is inside the rectangle of x: two pairs of linear bounds in s
        let lo = -Infinity, hi = Infinity;
        for (const [ax, a0, a1] of [[x.d, x.s0, x.s1], [x.n, x.t0, x.t1]]) {
          const base = (r.o[0] + r.n[0] * t - x.o[0]) * ax[0] + (r.o[1] + r.n[1] * t - x.o[1]) * ax[1], kk = r.d[0] * ax[0] + r.d[1] * ax[1];
          if (Math.abs(kk) < 1e-6) { if (base < a0 || base > a1) { lo = Infinity; hi = -Infinity; } continue; }
          const u0 = (a0 - base) / kk, u1 = (a1 - base) / kk;
          lo = Math.max(lo, Math.min(u0, u1)); hi = Math.min(hi, Math.max(u0, u1));
        }
        if (lo >= hi) continue;
        parts = parts.flatMap(([p0, p1]) => (hi <= p0 || lo >= p1 ? [[p0, p1]] : [[p0, Math.min(p1, lo)], [Math.max(p0, hi), p1]].filter((q) => q[1] - q[0] > 50)));
      }
      return parts;
    };
    for (const r of roads) {
      surf.push(quad(r, r.s0, r.s1, r.t0, r.t1, 12));
      for (const t of [r.t0, r.t1]) for (const [a, b] of clear(r, r.s0, r.s1, t)) lines.push(quad(r, a, b, t - 90, t + 90, 16));
      const tm = (r.t0 + r.t1) / 2;
      for (let sv = r.s0 + 800; sv < r.s1 - 2400; sv += 4500) for (const [a, b] of clear(r, sv, sv + 2200, tm)) if (b - a > 600) lines.push(quad(r, a, b, tm - 55, tm + 55, 15));
    }
    const sm = new T.Mesh(merge(surf), m.road), lm = new T.Mesh(merge(lines), m.roadEdge);
    for (const x of [sm, lm]) { x.receiveShadow = true; x.castShadow = false; x.raycast = () => {}; grp.add(x); }
    grp.userData = { road: roads.length };
    return grp;
  }
  /* 7.0.0 (the third improvement round: half of a twin house, and nothing on the roof showed where the other half begins): on a roof that two owners share, the line between them, painted on the floor in dashes. Where a
     part of a large roof is mapped its end is no line that anybody knows, and is not drawn */
  function shareLine(res, plan) {
    const H = res.W.house, q = H && H.cont && H.part;
    if (!q || !plan || plan.used !== 'shared') return null;
    const list = [];
    for (let i = 0; i < q.length; i++) {
      if (!H.cont[i]) continue;
      const e = G.edge(q, i), a = Math.atan2(e.d[1], e.d[0]);
      for (let s = 150; s < e.len - 100; s += 480) { const l = Math.min(300, e.len - s), m = [e.a[0] + e.d[0] * (s + l / 2), e.a[1] + e.d[1] * (s + l / 2)]; list.push(boxAt(m[0], m[1], H.top + 1, l, 45, 5, a)); }
    }
    if (!list.length) return null;
    const x = new T.Mesh(merge(list), mat('shareLine', () => std('#9A5B12', { roughness: 0.9 }))), grp = new T.Group();
    x.receiveShadow = true; x.castShadow = false; x.raycast = () => {}; grp.add(x); grp.userData = { share: list.length };
    return grp;
  }
  /* 6.21.0: what the site stands on and what is behind it: one plain slab before the deep green of the website (look/ground.js). A
     real land with grass, plants and a parked car was tried on 26 Dec 2026 and taken out again (Bharat: "it's distracting ... before was
     fine"); it is in the history of the branch, commit "round 3 judged and answered" */
  const WD = () => LK.ground;
  SC.paper = function (on) { if (LK.ground && LK.ground.paper) LK.ground.paper(on); };
  /* 7.0.0: blocks that are not drawn in one picture; their shadows stay. Gives what puts them back */
  SC.unseen = function (ids) {
    const was = [];
    for (const id of ids) { const g = groups.get('b:' + id); if (g) g.traverse((x) => { if (!x.material) return; const many = Array.isArray(x.material), c = (many ? x.material : [x.material]).map((m) => { const k = m.clone(); k.colorWrite = false; k.depthWrite = false; return k; }); was.push([x, x.material]); x.material = many ? c : c[0]; }); }
    return () => { for (const [x, m] of was) { for (const c of [].concat(x.material)) c.dispose(); x.material = m; } };
  };
  SC.build = function (res, plan, opts) {
    if (!SC.ok) return;
    const o = opts || {};
    rising = null;
    for (const grp of groups.values()) clearGroup(grp);
    groups.clear();
    for (const r of exRes) r.dispose();
    exRes = []; exTags = []; workMarks = [];
    res.W.elec = res.elec || null;   // 6.21.0: the meter board and an inverter outside keep the windows of the look away (look/details.js)
    for (const w of res.W.list) {
      if (o.alone && !w.own) continue;   // (7.0.0: our house alone: the picture of the steel in its colours)
      const grp = blockGroup(w, res.W);
      groups.set('b:' + w.id, grp);
      world.add(grp);
    }
    // 6.17.2: the road, where the plan says one runs along a wall of the house
    const road = roadGroup(res, plan);
    if (road) { groups.set('road', road); world.add(road); }
    const share = shareLine(res, plan);
    if (share) { groups.set('share', share); world.add(share); }
    const look = lookFor(plan);
    for (const g of res.tables) {
      const grp = tableGroup(g, { steel: plan.solar.structure.steel, set: plan.solar.structure.set, look, see: o.see, code: o.code, noGlass: o.noGlass, tint: o.tint, showEmpty: !!o.showEmpty && (Array.isArray(o.showEmpty) ? o.showEmpty.includes(g.id) : o.showEmpty === g.id) });
      groups.set('t:' + g.id, grp);
      world.add(grp);
    }
    laBuild(res, o);
    elecBuild(res, o);
    insideBuild(res, o.inside, o);
    if (o.seeHouse) seeHouse(true, res.W);
    pickables = [];
    world.traverse((x) => { if (x.isMesh && x.userData && x.userData.kind) pickables.push(x); });
    // 6.9: nothing taken away by Inside view is picked (a hidden mesh is still hit by a ray)
    pickables = pickables.filter((x) => { for (let q = x; q; q = q.parent) if (q.userData && q.userData.cut) return false; return true; });
    thin = res.W.list.map(thinOf).filter(Boolean); bodies = res.W.list.map(bodyOf).filter(Boolean);
    lastW = res.W;
    fitShadow(res.W);
    if (WD()) WD().site(res, plan, K);
    if (LK.glint) LK.glint.site(res, K);
    if (o.zone) drawZone(res.W, o.zone); else if (zoneGroup) { clearGroup(zoneGroup); zoneGroup = null; }
    // 6.16.0: the Sun map and the sun's path only where the caller asks for them: no picture of the PDF has them
    if (mapGroup) mapGroup.visible = !!o.map;
    if (pathGroup) pathGroup.visible = !!o.path;
    SC.setPerson(o.person || null);
    bakeLight();
    if (LK.doors && LK.doors.rest) LK.doors.rest();   // after the light: a leaf is counted shut
    SC.request();
  };
  /* 6.21.0: the light of the sky for what stands here now (look/bake.js) */
  function bakeLight() {
    if (!LK.bake || !LK.bake.ok) return;
    LK.bake.start(world, { ours: (x) => { for (let p = x; p; p = p.parent) if (p.userData && p.userData.id) { const w = lastW && lastW.by.get(p.userData.id); return !w || w.own !== false; } return true; }, extra: WD() ? WD().lit() : [] });
    if (LK.pace) LK.pace.built();
  }
  // a picture that is kept is drawn with all of that light
  const allLight = (still, points) => { if (LK.sky && LK.sky.finish) LK.sky.finish(); if (LK.pace) LK.pace.finish(still, points); else if (LK.bake) LK.bake.finish(still); };
  /* 6.20.0, for the customer's page: the group of a thing on the site ('b:' and its id, 't:' and a table's id), and the two
     layers of the sun faded in and out without a build: { map, path }, each 0 to 1 */
  SC.group = (key) => groups.get(key) || null;
  SC.layer = function (o) {
    const fade = (grp, v) => {
      if (!grp || v == null) return;
      grp.visible = v > 0.01;
      grp.traverse((x) => { const m = x.material; if (!m) return; if (m.userData.op0 == null) { m.userData.op0 = m.opacity; m.userData.tr0 = m.transparent; } m.opacity = m.userData.op0 * v; m.transparent = v < 0.999 || m.userData.tr0; });
    };
    fade(mapGroup, o.map); fade(pathGroup, o.path);
    SC.request();
  };
  /* one block again (while it is stretched or raised by a finger) */
  SC.rebuildBlock = function (w) {
    const key = 'b:' + w.id, old = groups.get(key);
    riseEnd();
    if (old) clearGroup(old);
    const grp = blockGroup(w, lastW);
    groups.set(key, grp);
    world.add(grp);
    pickables = pickables.filter((x) => !(x.userData.kind === 'block' && x.userData.id === w.id));
    grp.traverse((x) => { if (x.isMesh) pickables.push(x); });
    thin = thin.filter((t) => t.id !== w.id); bodies = bodies.filter((t) => t.id !== w.id); if (bodyOf(w)) bodies.push(bodyOf(w));
    const tw = thinOf(w);
    if (tw) thin.push(tw);
    if (WD() && WD().move) WD().move([key], 0, 0, w);
    if (LK.doors && LK.doors.rest) LK.doors.rest();
    SC.request();
  };
  SC.rebuildTable = function (g, plan, opts) {
    const key = 't:' + g.id, old = groups.get(key);
    if (old) clearGroup(old);
    // (a table rebuilt while a finger moves it: without its outline and tag, which come back with the next full build)
    const grp = tableGroup(g, Object.assign({ steel: plan.solar.structure.steel, set: plan.solar.structure.set, look: lookFor(plan), noMark: true }, opts || {}));
    groups.set(key, grp);
    world.add(grp);
    pickables = pickables.filter((x) => !(x.userData.kind === 'table' && x.userData.id === g.id));
    grp.traverse((x) => { if (x.isMesh) pickables.push(x); });
    SC.request();
  };
  /* while a finger drags: groups moved (dx, dy mm), turned (a radians about c), lifted (dz mm) */
  SC.shift = function (keys, dx, dy, dz, a, c) {
    // 6.7: an LA clamped on a table goes with it; its worked-out shadow waits for the drop
    keys = keys.slice(); riseEnd();
    for (const L of (lastRes && lastRes.la) || []) if (L.on === 'purlin' && keys.includes('t:' + L.t) && !keys.includes('la:' + L.id)) keys.push('la:' + L.id);
    if (laShade) laShade.visible = false;
    for (const k of keys) {
      const grp = groups.get(k);
      if (!grp) continue;
      grp.rotation.set(0, a || 0, 0);
      const C = c ? V(c[0], c[1], 0) : new T.Vector3();
      const rc = C.clone().applyAxisAngle(new T.Vector3(0, 1, 0), a || 0);
      grp.position.set(C.x - rc.x + dx / 1000, (dz || 0) / 1000, C.z - rc.z - dy / 1000);
    }
    if (WD() && WD().move) WD().move(keys, dx, dy);
    SC.request();
  };
  SC.unshift = function () { for (const g of groups.values()) { g.position.set(0, 0, 0); g.rotation.set(0, 0, 0); } if (laShade) laShade.visible = true; if (WD() && WD().move) WD().move(); SC.request(); };

  /* ---------- 6.8: the electrical layout, laid by hand ----------
     The parts on their walls and the ground, each cable as a tube along its runs; where a run is behind a wall
     or under a roof it shows as a dashed line through it (drawn again without the depth test), so nothing laid
     is ever out of sight. A cable not laid yet is a thin dashed line from its start to its end. Drawn only for
     the app's own view and the PDF's Electrical layout page (o.elec). */
  const EL_COL = { dc: '#D32F2F', ac: '#1565C0', earth: '#2E7D32', la: '#B87A4B' };
  const EL_TAG = { dc: 'DC', ac: 'AC', earth: 'Earth', la: 'LA' };
  let elTags = [], elTagRes = [];
  /* 6.9: a length tag on the view ("DC 12.2 m"): the same size on the screen however far it is */
  function tagSprite(text, col, store) {
    const k = 3, f = 15 * k, cv = document.createElement('canvas'), cx = cv.getContext('2d');
    cx.font = '700 ' + f + 'px Inter, Roboto, sans-serif';
    const w = Math.ceil(cx.measureText(text).width + 18 * k), hh = Math.ceil(f + 12 * k);
    cv.width = w; cv.height = hh;
    cx.font = '700 ' + f + 'px Inter, Roboto, sans-serif';
    cx.fillStyle = col; cx.beginPath();
    if (cx.roundRect) cx.roundRect(0, 0, w, hh, hh / 2); else cx.rect(0, 0, w, hh);
    cx.fill();
    cx.fillStyle = '#FFFFFF'; cx.textBaseline = 'middle'; cx.textAlign = 'center';
    cx.fillText(text, w / 2, hh / 2 + k);
    const tex = new T.CanvasTexture(cv);
    tex.colorSpace = T.SRGBColorSpace;
    const mt = new T.SpriteMaterial({ map: tex, depthTest: false, depthWrite: false, transparent: true, sizeAttenuation: false, toneMapped: false });
    const sp = new T.Sprite(mt);
    sp.userData.ratio = w / hh; tagSize(sp);
    sp.renderOrder = 9;
    (store || elTagRes).push(mt, tex);
    return sp;
  }
  function elecBuild(res, o) {
    const old = groups.get('elec');
    if (old) { clearGroup(old); groups.delete('elec'); }
    for (const r of elTagRes) r.dispose();
    elTagRes = []; elTags = [];
    const E = res.elec, X = RP.elec;
    if (!E || !X || !(o && o.elec)) return;
    const grp = new T.Group(), F = E.J.F;
    const solid = (key, col) => mat('el-' + key, () => std(col, { roughness: 0.55, metalness: 0.05 }));
    const dash = (key, col) => mat('el-dash-' + key, () => new T.LineDashedMaterial({ color: col, dashSize: 0.14, gapSize: 0.09, depthTest: false, transparent: true, opacity: 0.75 }));
    const add = (m, id) => { if (!m) return; m.userData = id ? { kind: 'part', id } : {}; m.castShadow = false; m.receiveShadow = true; grp.add(m); return m; };
    // a part on its wall: its back on the face, out from it by its depth
    const onWall = (at, size, mt, id) => {
      const w = res.W.by.get(at.on);
      if (!w || at.wall == null) return;
      const e = F.wall(w, at.wall), a = Math.atan2(e.u[1], e.u[0]);
      const off = at.side === 'out' ? size[2] / 2 : -(F.thick(w, at.wall, at.z) + size[2] / 2);
      const c = F.at(w, at.wall, at.s, off);
      add(new T.Mesh(boxAt(c[0], c[1], at.z - size[1] / 2, size[0], size[2], size[1], a), mt), id);
    };
    for (const P of E.parts) {
      if (!P.at || P.gone) continue;
      if (P.kind === 'pit') {
        const q = P.xyz;
        add(new T.Mesh(boxAt(q[0], q[1], 0, X.PIT + 120, X.PIT + 120, 30, 0), solid('pit', '#9E9E9E')), P.id);
        add(new T.Mesh(boxAt(q[0], q[1], 30, X.PIT, X.PIT, 12, 0), solid('pitlid', '#5D6B73')), P.id);
      } else if (P.kind === 'meter') onWall(P.at, X.METER, solid('meter', '#ECEFF1'), P.id);
      else {
        onWall(P.at, E.size, solid('inv', '#B0BEC5'), P.id);
        if (P.ports) { onWall(P.ports.dcdb, X.BOARD, solid('board', '#F5F5F5'), P.id); onWall(P.ports.acdb, X.BOARD, solid('board', '#F5F5F5'), P.id); }
      }
    }
    // a run as a tube, and again as a dashed line seen through walls
    const tube = (a, b, r, mt) => {
      const A = V(a[0], a[1], a[2]), B = V(b[0], b[1], b[2]), d = B.clone().sub(A), L = d.length();
      if (L < 0.004) return null;
      const g = new T.CylinderGeometry(r, r, L, 8, 1, true);
      g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize()));
      const m = A.add(B).multiplyScalar(0.5);
      g.translate(m.x, m.y, m.z);
      return new T.Mesh(g, mt);
    };
    const line = (pts, mt) => {
      const g = new T.BufferGeometry().setFromPoints(pts.map((q) => V(q[0], q[1], q[2])));
      const l = new T.Line(g, mt);
      l.computeLineDistances();
      l.renderOrder = 6;
      grp.add(l);
    };
    // 6.9: cables on one path drawn side by side, not on top of each other. Each cable has a shift of its own; each
    // point of it moves that much across every run it ends (across the run, in the face or the surface the run is
    // on), so every run stays straight and square. A run on a roof or the ground sits on it, not in it.
    const sel = o.elSel || null, n = E.cables.length;
    const faint = (key, col) => mat('el-faint-' + key, () => std(col, { roughness: 0.6, metalness: 0, transparent: true, opacity: 0.32, depthWrite: false }));
    const shiftOf = (c, k) => {
      const pts = [c.a && c.a.p].concat(c.pts || []).concat(c.state === 'laid' && c.b ? [c.b.p] : []);
      const off = (k - (n - 1) / 2) * 38, legs = c.legs;
      const across = legs.map((g) => {
        const d = [g.to[0] - g.from[0], g.to[1] - g.from[1], g.to[2] - g.from[2]], hl = Math.hypot(d[0], d[1]);
        if (g.kind === 'typed') return null;
        const onWall = g.kind === 'wall-in' || g.kind === 'wall-out';
        if (hl < 1) {
          // up or down: across it along the wall it runs on (a duct: across the plan)
          const p = pts[g.at], q = pts[g.at - 1], ref = p && p.wall != null ? p : q && q.wall != null ? q : null, w = ref && res.W.by.get(ref.on);
          if (w && onWall) { const e = F.wall(w, ref.wall); return [e.u[0], e.u[1], 0]; }
          return [1, 0, 0];
        }
        if (onWall && Math.abs(d[2]) < 1) return [0, 0, 1];   // level along a wall: above or below it
        return [-d[1] / hl, d[0] / hl, 0];                    // level across a roof, the ground, a ceiling
      });
      const lift = (g) => (g.kind === 'roof' || g.kind === 'ground' ? 22 : 0);
      const at = [];
      for (let i = 0; i <= legs.length; i++) {
        const near = [i > 0 ? i - 1 : -1, i < legs.length ? i : -1].filter((j) => j >= 0), seen = [], q = (i ? legs[i - 1].to : legs[0].from).slice();
        let up = 0;
        for (const j of near) {
          const a = across[j];
          up = Math.max(up, lift(legs[j]));
          if (!a || seen.some((b) => Math.abs(a[0] * b[0] + a[1] * b[1] + a[2] * b[2]) > 0.99)) continue;
          seen.push(a);
          q[0] += a[0] * off; q[1] += a[1] * off; q[2] += a[2] * off;
        }
        q[2] += up;
        at.push(q);
      }
      return at;
    };
    E.cables.forEach((c, k) => {
      const col = EL_COL[c.kind] || '#455A64', on = !sel || sel === c.id, mt = on ? solid(c.kind, col) : faint(c.kind, col);
      if (c.legs && c.legs.length) {
        const pts = shiftOf(c, k);
        c.legs.forEach((g, i) => { if (g.kind !== 'typed') add(tube(pts[i], pts[i + 1], sel === c.id ? 0.024 : on ? 0.016 : 0.011, mt)); });
        // a typed run is not on the model: a dashed line between its two ends; the dashed line also shows a
        // run behind a wall or under a roof
        if (on) line(pts, dash(c.kind, col));
        // the points the person tapped, while the cable is laid
        if (c.state !== 'laid') c.legs.forEach((g, i) => { const s = new T.Mesh(new T.SphereGeometry(0.05, 12, 8), mt); s.position.copy(V(pts[i + 1][0], pts[i + 1][1], pts[i + 1][2])); add(s); });
        // its length, at the middle of its route
        if (on && c.state === 'laid' && o.elTags !== false) {
          let half = c.legs.reduce((x, g) => x + g.len, 0) / 2, mid = pts[0];
          for (let i = 0; i < c.legs.length; i++) { const g = c.legs[i]; if (half <= g.len) { const t = g.len ? half / g.len : 0; mid = [0, 1, 2].map((j) => pts[i][j] + (pts[i + 1][j] - pts[i][j]) * t); break; } half -= g.len; }
          const sp = tagSprite(EL_TAG[c.kind] + ' ' + X.mText(c.L), col);
          // two tags near each other: the later one higher, so they do not lie on top of each other
          let z = mid[2] + 180;
          for (let tries = 0; tries < 5 && elTags.some((t) => Math.hypot(t.userData.at[0] - mid[0], t.userData.at[1] - mid[1], t.userData.at[2] - z) < 900); tries++) z += 480;
          sp.userData.at = [mid[0], mid[1], z];
          sp.position.copy(V(mid[0], mid[1], z));
          grp.add(sp); elTags.push(sp);
        }
      } else if (c.ready && c.a && c.b && c.a.xyz && c.b.xyz && on) {
        line([c.a.xyz, c.b.xyz], dash('open', '#78909C'));
      }
    });
    groups.set('elec', grp);
    world.add(grp);
  }
  SC.elecTags = () => elTags.length;

  /* ---------- 6.9: Inside view ----------
     One storey of our house cut open 2,100 above its floor, seen from above: the storeys under it whole, the walls
     of this storey with their thickness, cut, their tops dark; everything above taken away (the roof, the panels,
     what stands on the roof). The neighbours and the things around stay, as faint glass. ins: { root, n }. */
  let inGroup = null;
  SC.CUT = 2100;
  function insideBuild(res, ins, o) {
    if (inGroup) { clearGroup(inGroup); inGroup = null; }
    if (!ins || !res.W) return;
    const W = res.W, root = W.by.get(ins.root) || W.house;
    if (!root) return;
    const KD = RP.plan.KINDS, fh = (root.b && root.b.floorH) || (o && o.floorH) || 3200, base = root.z0 || 0;
    const L = base + ins.n * fh, zc = L + SC.CUT;
    const room = (w) => w.shape === 'prism' && !w.round && KD[w.kind] && KD[w.kind].room;
    const cut = W.list.filter((w) => w.root === root.id && room(w) && w.z0 <= L + 1 && w.top > L + 1);
    const grp = new T.Group();
    const capM = mat('in-cap', () => std('#37474F', { roughness: 0.9 })), sideM = mat('in-side', () => std('#F2EEE6', { roughness: 0.92 }));
    const floorM = mat('in-floor', () => std('#E3DACB', { roughness: 0.8, map: noiseTex('#FFFFFF', 6) }));
    const hide = (g) => { if (g) { g.visible = false; g.userData.cut = true; } };
    const inCut = (w) => cut.some((c) => c !== w && G.inPoly(c.poly, (w.bb[0] + w.bb[2]) / 2, (w.bb[1] + w.bb[3]) / 2));
    for (const w of W.list) {
      if (w.root !== root.id) continue;
      const g = groups.get('b:' + w.id);
      if (cut.includes(w)) {
        hide(g);
        const ud = { kind: 'block', id: w.id }, put = (x) => { x.userData = Object.assign({}, ud); grp.add(x); return x; };
        if (L > w.z0 + 1) put(mesh(extrude(w.poly, w.z0, L), [floorM, M().wall]));
        else put(mesh(flat(w.poly, L + 4), floorM, false));
        const inner = G.inset(w.poly, RP.elec ? RP.elec.WALL : 230);
        // the walls throw no shade into the room: the storey is seen in an even light
        if (inner) put(mesh(ring(w.poly, inner, L, Math.min(w.top, zc)), [capM, sideM], false));
        continue;
      }
      if (w.top <= L + 1) continue;                 // under the floor of the storey: as it is
      if (w.z0 >= zc - 1 || inCut(w)) hide(g);      // above the cut, or inside the storey cut open
    }
    for (const g of res.tables || []) if (g.ours && g.base != null && g.base >= zc - 1) hide(groups.get('t:' + g.id));
    for (const L2 of res.la || []) if (!L2.none && L2.base >= zc - 1) hide(groups.get('la:' + L2.id));
    // the neighbours and the things around: faint, so they never hide the storey
    const fnt = mat('in-faint', () => new T.MeshStandardMaterial({ color: '#CFD8DC', transparent: true, opacity: 0.12, depthWrite: false, side: T.DoubleSide, roughness: 0.4 }));
    for (const [k, g] of groups) {
      if (!k.startsWith('b:')) continue;
      const w = W.by.get(k.slice(2));
      if (!w || w.root === root.id) continue;
      g.traverse((x) => { if (x.isMesh && x.userData.look) { x.visible = false; return; } if (x.isMesh && x.material) { if (!x.userData.mat0) x.userData.mat0 = x.material; x.material = Array.isArray(x.material) ? x.material.map(() => fnt) : fnt; x.castShadow = false; } });
    }
    inGroup = grp;
    world.add(grp);
  }
  /* the storeys of our house that Inside view can cut open: [{ n, word }] */
  SC.look = LOOK;
  SC.storeys = function (res, fh) {
    const W = res.W, root = W.house;
    if (!root) return [];
    const KD = RP.plan.KINDS, base = root.z0 || 0, out = new Set();
    for (const w of W.list) {
      if (w.root !== root.id || w.shape !== 'prism' || w.round || !(KD[w.kind] && KD[w.kind].room)) continue;
      for (let z = w.z0 + 1; z < w.top - 400; z += fh) out.add(Math.floor((z - base) / fh));
    }
    return [...out].sort((a, b) => a - b).map((n) => ({ n, word: n ? 'G+' + n : 'G' }));
  };
  /* 6.8: the buildings as glass (See-through), so the parts and the cables inside show */
  function seeHouse(on, W) {
    const glass = mat('see-glass', () => new T.MeshStandardMaterial({ color: '#CFD8DC', transparent: true, opacity: 0.2, depthWrite: false, side: T.DoubleSide, roughness: 0.4 }));
    const faint = mat('see-faint', () => new T.MeshStandardMaterial({ color: '#CFD8DC', transparent: true, opacity: 0.07, depthWrite: false, side: T.DoubleSide, roughness: 0.4 }));
    for (const [k, grp] of groups) {
      if (!k.startsWith('b:')) continue;
      // our buildings as glass, the neighbours fainter still
      const w = W && W.by.get(k.slice(2)), mt = w && !w.own ? faint : glass;
      grp.traverse((x) => {
        if (!x.isMesh || !x.material) return;
        if (x.userData.look) { x.visible = !on; return; }
        if (on) { if (!x.userData.mat0) x.userData.mat0 = x.material; x.material = Array.isArray(x.material) ? x.material.map(() => mt) : mt; }
        else if (x.userData.mat0) { x.material = x.userData.mat0; delete x.userData.mat0; }
      });
    }
    SC.request();
  }

  /* ---------- 6.7: the lightning arrester ---------- */
  let laShade = null, lastRes = null, laCast = null;
  /* the look of the plan's panel model (Company settings, Panel models) */
  function lookFor(plan) {
    const K = RP.kit, S = RP.app && RP.app.S, sl = (plan && plan.solar) || {};
    const md = (K.panelById(S && S.panels, sl.panel)) || { id: sl.panel, L: sl.L, W: sl.W };
    const L = K.lookOf(md);
    L.rows = (sl.L || md.L || 2278) < 2330 ? 24 : 22;
    return L;
  }
  function laBuild(res, o) {
    for (const k of [...groups.keys()]) if (k.startsWith('la:')) { clearGroup(groups.get(k)); groups.delete(k); }
    lastRes = res; laCast = null;
    const m = M(), X = RP.la;
    if (X && !(o && o.noLA)) for (const L of res.la || []) {
      if (L.none) continue;
      const grp = new T.Group();
      grp.userData = { kind: 'la', id: L.id };
      // drawn true to size; its shadow is worked out (laShadow), as a rod this thin is finer than the shadow map
      const add = (geo, mt) => { const x = new T.Mesh(geo, mt); x.castShadow = false; x.receiveShadow = true; x.userData = { kind: 'la', id: L.id }; grp.add(x); return x; };
      const x = L.foot[0], y = L.foot[1], hz = L.tip[2] - X.HEAD;
      const rod = new T.CylinderGeometry(X.ROD / 2000, X.ROD / 2000, Math.max(0.05, (hz - L.foot[2]) / 1000), 12);
      rod.translate(x / 1000, (L.foot[2] + hz) / 2000, -y / 1000);
      add(rod, m.copper);
      // the spike head: a hub and five points, one straight up and four leaning out
      const hub = new T.CylinderGeometry(0.02, 0.024, 0.07, 12);
      hub.translate(x / 1000, (hz + 35) / 1000, -y / 1000);
      add(hub, m.copper);
      const spike = (lean, a) => { const c = new T.ConeGeometry(0.006, (X.HEAD - 70) / 1000, 8); c.translate(0, (X.HEAD - 70) / 2000, 0); c.rotateZ(lean); c.rotateY(a); c.translate(x / 1000, (hz + 66) / 1000, -y / 1000); return c; };
      add(spike(0, 0), m.copper);
      for (let i = 0; i < 4; i++) add(spike(0.42, (i * Math.PI) / 2 + Math.PI / 4), m.copper);
      if (L.on === 'purlin') {
        // the clamp: a bracket on the end of the purlin and two U bolts round the rod
        const g = res.tables.find((t) => t.id === L.t), a = g ? g.a : 0, zc = L.foot[2] + X.FOOT;
        const lu = g ? g.local(L.foot) : null, pv = g && lu ? g.at(lu[0] - L.side * (X.CLAMP / 2 + 6), lu[1]) : [x, y];
        add(boxAt(pv[0], pv[1], zc - 45, X.CLAMP + 12, 50, 90, a), m.steel);
        for (const dz of [-25, 35]) { const u = new T.TorusGeometry(0.019, 0.004, 6, 12); u.rotateX(Math.PI / 2); u.translate(x / 1000, (zc + dz) / 1000, -y / 1000); add(u, m.steel); }
      } else {
        // the pillar: a GI pipe on a base plate, the rod in a coupler on its top
        const pp = new T.CylinderGeometry(X.PIPE / 2000, X.PIPE / 2000, L.ph / 1000, 16);
        pp.translate(x / 1000, (L.base + L.ph / 2) / 1000, -y / 1000);
        add(pp, m.gal);
        add(boxAt(x, y, L.base, X.PLATE, X.PLATE, 10, 0), m.steel);
        const cp = new T.CylinderGeometry(0.032, 0.032, 0.09, 12);
        cp.translate(x / 1000, (L.foot[2] + 25) / 1000, -y / 1000);
        add(cp, m.steel);
      }
      // to pick it with a finger: an unseen column round it, 300 across
      const z0 = L.on === 'pillar' ? L.base : L.foot[2];
      const pk = new T.CylinderGeometry(0.15, 0.15, (L.tip[2] - z0) / 1000, 8);
      pk.translate(x / 1000, (z0 + L.tip[2]) / 2000, -y / 1000);
      add(pk, m.pick);
      groups.set('la:' + L.id, grp);
      world.add(grp);
    }
    laShadow();
  }
  /* The shadow of the LA, worked out (shade.js): a line on the glass of every panel and on the roof it stands on,
     dark near the rod, softer and wider further from it, as the sun is a disc half a degree across. Only where
     that spot is in the sun at all. */
  const LA_DARK = 0.62;
  function laShadow() {
    if (laShade) { clearGroup(laShade); laShade = null; }
    const res = lastRes, SH = RP.shade;
    if (!SC.ok || !res || !sunInfo || !(sunInfo.el > 0.5) || !(res.la || []).some((L) => !L.none) || !SH || !SH.rodOnPlane || !groups.size) { SC.request(); return; }
    const s = sunInfo.s, surf = [];
    for (const g of res.tables) for (const p of g.panels) if (!p.skip) surf.push({ o: p.o, n: p.n, e1: p.e1, e2: p.e2, lift: 4, self: g.id });
    const roofs = new Set();
    for (const L of res.la) { if (L.none) continue; const g = res.tables.find((t) => t.id === L.t); const id = L.on === 'pillar' ? L.s : g && g.on; if (id) roofs.add(id); }
    for (const id of roofs) { const w = res.W.by.get(id); if (w) surf.push({ o: [0, 0, w.top], n: [0, 0, 1], poly: w.inner || w.poly, lift: 3 }); }
    if (!laCast) laCast = SH.casters(res.W, res.tables);
    const pos = [], col = [];
    const lit = (P) => !SH.blocked(P, s, laCast);
    for (const L of res.la) for (const r of L.rods || []) for (const S of surf) laStrip(S, r, s, SH, lit, pos, col);
    if (!pos.length) { SC.request(); return; }
    const geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
    geo.setAttribute('color', new T.Float32BufferAttribute(col, 4));
    const mt = mat('laShade', () => new T.MeshBasicMaterial({ color: 0xffffff, vertexColors: true, transparent: true, depthWrite: false, fog: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4, side: T.DoubleSide }));
    laShade = new T.Group();
    const x = new T.Mesh(geo, mt);
    x.raycast = () => {};
    x.renderOrder = 3;
    laShade.add(x);
    world.add(laShade);
    SC.request();
  }
  /* one rod's line on one surface (a panel's glass, clipped to it; or a roof, kept inside it), as triangles with a
     darkness at each corner worked out from where that corner is */
  function laStrip(S, r, s, SH, lit, pos, col) {
    const fade = r.d / 2 / (0.1 * SH.SUN_R);
    const sh = SH.rodOnPlane(S.o, S.n, s, r, fade);
    if (!sh) return;
    const hwl = Math.hypot(sh.hw[0], sh.hw[1], sh.hw[2]);
    if (hwl < 1e-6) return;
    const hd = [sh.hw[0] / hwl, sh.hw[1] / hwl, sh.hw[2] / hwl], k = hwl / (r.d / 2);
    const AB = [sh.B[0] - sh.A[0], sh.B[1] - sh.A[1], sh.B[2] - sh.A[2]], ab2 = AB[0] * AB[0] + AB[1] * AB[1] + AB[2] * AB[2];
    // the darkness at a point of the plane
    const dark = (P) => {
      const q = [P[0] - sh.A[0], P[1] - sh.A[1], P[2] - sh.A[2]];
      const l = ab2 > 1e-9 ? Math.max(0, Math.min(1, (q[0] * AB[0] + q[1] * AB[1] + q[2] * AB[2]) / ab2)) : 0;
      const C = [sh.A[0] + AB[0] * l, sh.A[1] + AB[1] * l, sh.A[2] + AB[2] * l], off = Math.abs((P[0] - C[0]) * hd[0] + (P[1] - C[1]) * hd[1] + (P[2] - C[2]) * hd[2]);
      const t = sh.ta + (sh.tb - sh.ta) * l, outer = k * (r.d / 2 + t * SH.SUN_R), inner = k * Math.max(0, r.d / 2 - t * SH.SUN_R);
      const f = SH.cover(r.d / 2 / (Math.max(1, t) * SH.SUN_R));
      const prof = off <= inner ? 1 : off >= outer ? 0 : 1 - (off - inner) / Math.max(1e-6, outer - inner);
      return LA_DARK * f * prof;
    };
    const N = 12, out = (l) => { const t = sh.ta + (sh.tb - sh.ta) * l; return k * (r.d / 2 + t * SH.SUN_R); };
    const inn = (l) => { const t = sh.ta + (sh.tb - sh.ta) * l; return k * Math.max(0, r.d / 2 - t * SH.SUN_R); };
    if (S.e1) {
      // a glass the line does not come near: nothing to work out
      const w1l = Math.hypot(S.e1[0], S.e1[1], S.e1[2]), w2l = Math.hypot(S.e2[0], S.e2[1], S.e2[2]), g = Math.max(out(0), out(1));
      const uv = (P) => { const d = [P[0] - S.o[0], P[1] - S.o[1], P[2] - S.o[2]]; return [(d[0] * S.e1[0] + d[1] * S.e1[1] + d[2] * S.e1[2]) / w1l, (d[0] * S.e2[0] + d[1] * S.e2[1] + d[2] * S.e2[2]) / w2l]; };
      const a = uv(sh.A), b = uv(sh.B);
      if (Math.max(a[0], b[0]) < -g || Math.min(a[0], b[0]) > w1l + g || Math.max(a[1], b[1]) < -g || Math.min(a[1], b[1]) > w2l + g) return;
    }
    const lift = S.lift, nn = S.n;
    const at = (l, w) => [sh.A[0] + AB[0] * l + hd[0] * w + nn[0] * lift, sh.A[1] + AB[1] * l + hd[1] * w + nn[1] * lift, sh.A[2] + AB[2] * l + hd[2] * w + nn[2] * lift];
    // across the line: from its soft edge to the dark core, the middle, the core, the other soft edge
    const across = (l) => { const o = out(l), c = inn(l); return c > 1 ? [-o, -c, 0, c, o] : [-o, 0, o]; };
    for (let i = 0; i < N; i++) {
      const l0 = i / N, l1 = (i + 1) / N;
      const mid = at((l0 + l1) / 2, 0);
      if (!lit(mid)) continue;
      const a0 = across(l0), a1 = across(l1), m = Math.min(a0.length, a1.length);
      const A0 = m === a0.length ? a0 : [a0[0], 0, a0[a0.length - 1]], A1 = m === a1.length ? a1 : [a1[0], 0, a1[a1.length - 1]];
      for (let j = 0; j + 1 < m; j++) laQuad(S, [at(l0, A0[j]), at(l1, A1[j]), at(l1, A1[j + 1]), at(l0, A0[j + 1])], nn, lift, dark, pos, col);
    }
  }
  /* one piece of a line, clipped to the glass or kept inside the roof, as triangles */
  function laQuad(S, quad, nn, lift, dark, pos, col) {
    if (S.e1) {
        // clipped to the glass
        const w1l = Math.hypot(S.e1[0], S.e1[1], S.e1[2]), w2l = Math.hypot(S.e2[0], S.e2[1], S.e2[2]);
        const toUV = (P) => { const d = [P[0] - S.o[0], P[1] - S.o[1], P[2] - S.o[2]]; return [(d[0] * S.e1[0] + d[1] * S.e1[1] + d[2] * S.e1[2]) / w1l, (d[0] * S.e2[0] + d[1] * S.e2[1] + d[2] * S.e2[2]) / w2l]; };
        const fromUV = (u) => [S.o[0] + (S.e1[0] * u[0]) / w1l + (S.e2[0] * u[1]) / w2l + nn[0] * lift, S.o[1] + (S.e1[1] * u[0]) / w1l + (S.e2[1] * u[1]) / w2l + nn[1] * lift, S.o[2] + (S.e1[2] * u[0]) / w1l + (S.e2[2] * u[1]) / w2l + nn[2] * lift];
        let poly = quad.map(toUV);
        for (const [ax, lim, keep] of [[0, 0, 1], [0, w1l, -1], [1, 0, 1], [1, w2l, -1]]) {
          const nx = [];
          for (let j = 0; j < poly.length; j++) {
            const P = poly[j], Q = poly[(j + 1) % poly.length], pin = (P[ax] - lim) * keep >= 0, qin = (Q[ax] - lim) * keep >= 0;
            if (pin) nx.push(P);
            if (pin !== qin) { const tt = (lim - P[ax]) / (Q[ax] - P[ax]); nx.push([P[0] + (Q[0] - P[0]) * tt, P[1] + (Q[1] - P[1]) * tt]); }
          }
          poly = nx;
          if (poly.length < 3) break;
        }
        if (poly.length < 3) return;
        quad = poly.map(fromUV);
    } else if (S.poly && !quad.every((P) => G.inPoly(S.poly, P[0], P[1]))) return;
    for (let j = 1; j + 1 < quad.length; j++) for (const P of [quad[0], quad[j], quad[j + 1]]) { pos.push(P[0] / 1000, P[2] / 1000, -P[1] / 1000); col.push(0, 0, 0, dark(P)); }
  }
  /* 6.7: the LAs while one is moved by a finger: drawn where the finger has it, the worked-out shadow waiting */
  SC.laShadowHide = (on) => { if (laShade) laShade.visible = !on; SC.request(); };
  // for the tests: how many triangles the worked-out shadow has now
  SC.laShadowTris = () => (laShade && laShade.children[0] ? laShade.children[0].geometry.attributes.position.count / 3 : 0);
  SC.laShadowDump = () => { if (!laShade || !laShade.children[0]) return null; const g = laShade.children[0].geometry, P = g.attributes.position, C = g.attributes.color, out = []; for (let i = 0; i < P.count; i++) out.push([Math.round(P.getX(i) * 1000), Math.round(-P.getZ(i) * 1000), Math.round(P.getY(i) * 1000), Math.round(C.getW(i) * 100) / 100]); return out; };

  /* ---------- marks drawn on the site: the picked block's outline, a table's footprint ---------- */
  let marks = null;
  function strip(poly, z, wd) {
    const out = G.inset(poly, -wd / 2), inn = G.inset(poly, wd / 2);
    if (!out || !inn) return null;
    return flat(out, z, [inn]);
  }
  SC.mark = function (list) {
    if (marks) { clearGroup(marks); marks = null; }
    if (!SC.ok || !list || !list.length) { SC.request(); return; }
    marks = new T.Group();
    const m = M();
    for (const k of list) {
      const z = k.z + 12;
      const g = strip(k.poly, z, k.w || 90);
      if (g) { const x = new T.Mesh(g, k.color === 'bad' ? m.bad : k.color === 'ok' ? m.ok : k.color === 'best' ? m.bestLine : m.gold); x.renderOrder = 5; marks.add(x); }
      if (k.fill) { const f = new T.Mesh(flat(k.poly, z - 4), k.color === 'bad' ? m.badFill : m.okFill); marks.add(f); }
      // 6.10: a door leaf standing open (the mumty's door): seen against what is in its way
      if (k.leaf) {
        const L = k.leaf, dx = L.b[0] - L.a[0], dy = L.b[1] - L.a[1], bad = k.color === 'bad';
        const g2 = boxAt((L.a[0] + L.b[0]) / 2, (L.a[1] + L.b[1]) / 2, k.z, Math.hypot(dx, dy), 40, L.h, Math.atan2(dy, dx));
        const x2 = new T.Mesh(g2, bad ? m.leafBad : m.leafOk); x2.renderOrder = 4; marks.add(x2);
        marks.add(edges(g2, bad ? m.leafLineBad : m.leafLineOk));
      }
    }
    world.add(marks);
    SC.request();
  };

  /* the zone where a building taller than our roof can throw shade on it */
  function drawZone(W, z) {
    if (zoneGroup) { clearGroup(zoneGroup); zoneGroup = null; }
    const house = W.house;
    if (!house) return;
    const reach = RP.shade.reach(W.S.location, W.S.checkFrom, W.S.checkTo);
    const c = house.c, rr = Math.sqrt(house.area) * 0.6;
    const pts = [[c[0], c[1]]];
    for (const [b, k] of reach) {
      const th = ((b - W.faces - 180) * Math.PI) / 180;
      const d = rr + k * z.extra;
      pts.push([c[0] + Math.sin(th) * d, c[1] + Math.cos(th) * d]);
    }
    zoneGroup = new T.Group();
    zoneGroup.add(new T.Mesh(flat(G.ccw(pts), 30), M().zoneLine));
    world.add(zoneGroup);
  }

  /* ---------- 6.16.0: the Sun map and the sun's path ---------- */
  /* The Sun map (Bharat, 22 Dec 2026: "we can see the best place to put the panel by some shade ... only when the button
     is toggles"): the roof coloured by the share of the year's light at the height of the panels.
     list: [{ poly, holes, z, bb, step, nx, ny, sun (one number a spot, 0 to 1), on (which spots are on the roof) }];
     color(v) gives [r, g, b]. It is drawn only on the working view (SC.build's o.map), never in a picture of the PDF. */
  let mapGroup = null, pathGroup = null, pathSun = null;
  SC.setSunMap = function (list, color) {
    if (mapGroup) { mapGroup.traverse((o) => { if (o.material) { if (o.material.map) o.material.map.dispose(); o.material.dispose(); } }); clearGroup(mapGroup); mapGroup = null; }
    if (!SC.ok) return;
    if (list && list.length) {
      mapGroup = new T.Group();
      for (const r of list) {
        const cv = document.createElement('canvas');
        cv.width = r.nx; cv.height = r.ny;
        const c = cv.getContext('2d'), im = c.createImageData(r.nx, r.ny);
        for (let j = 0; j < r.ny; j++) for (let i = 0; i < r.nx; i++) {
          const q = j * r.nx + i, k = ((r.ny - 1 - j) * r.nx + i) * 4, v = color(r.sun[q]);
          im.data[k] = v[0]; im.data[k + 1] = v[1]; im.data[k + 2] = v[2]; im.data[k + 3] = 255;
        }
        c.putImageData(im, 0, 0);
        const t = new T.CanvasTexture(cv);
        t.colorSpace = T.SRGBColorSpace; t.magFilter = T.LinearFilter; t.minFilter = T.LinearFilter; t.generateMipmaps = false;
        const g = flat(r.poly, r.z + 14, r.holes), uv = g.attributes.uv, pos = g.attributes.position;
        for (let i = 0; i < uv.count; i++) uv.setXY(i, ((pos.getX(i) * 1000 - r.bb[0]) / r.step + 0.5) / r.nx, ((-pos.getZ(i) * 1000 - r.bb[1]) / r.step + 0.5) / r.ny);
        const x = new T.Mesh(g, new T.MeshBasicMaterial({ map: t, transparent: true, opacity: 0.86, depthWrite: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -3 }));
        x.renderOrder = -1;      // before the glass of the panels, which is see-through over it
        mapGroup.add(x);
      }
      world.add(mapGroup);
    }
    SC.request();
  };
  SC.hasSunMap = () => !!(mapGroup && mapGroup.visible);
  /* The sun's path over the roof (Bharat, 12 and 15 Dec: "show the sun path too"): o: { c: [x, y, z] (mm, the middle of the
     roof), r (mm), days: [{ pts: [[x, y, z]], hours: [[x, y, z]], color, main }], } or null. The sun itself: SC.setPathSun */
  SC.setSunPath = function (o) {
    if (pathGroup) { clearGroup(pathGroup); pathGroup = null; pathSun = null; }
    if (!SC.ok) return;
    if (o) {
      pathGroup = new T.Group();
      const R = o.r / 1000, line = (pts, wd, m) => { const c = new T.CatmullRomCurve3(pts.map((q) => V(q[0], q[1], q[2]))); const x = new T.Mesh(new T.TubeGeometry(c, Math.max(24, pts.length), wd, 6, false), m); x.renderOrder = 3; pathGroup.add(x); };
      const basic = (key, color, op) => mat('path:' + key, () => new T.MeshBasicMaterial({ color, transparent: op < 1, opacity: op, toneMapped: false, fog: false }));
      // the ring of the horizon round the roof
      const ring = [];
      for (let i = 0; i <= 72; i++) ring.push([o.c[0] + Math.cos((i * Math.PI) / 36) * o.r, o.c[1] + Math.sin((i * Math.PI) / 36) * o.r, o.c[2]]);
      line(ring, R * 0.0022, basic('ring', 0x8a9098, 0.55));
      for (const d of o.days) {
        const m = basic(d.color + (d.main ? '' : ':f'), d.color, d.main ? 1 : 0.6);
        if (d.pts.length > 1) line(d.pts, R * (d.main ? 0.0065 : 0.0032), m);
        const dot = new T.SphereGeometry(R * (d.main ? 0.014 : 0.008), 10, 8);
        for (const q of d.hours) { const x = new T.Mesh(dot, d.main ? basic('dot', 0xffffff, 1) : m); x.position.copy(V(q[0], q[1], q[2])); x.renderOrder = 3; pathGroup.add(x); }
      }
      pathSun = new T.Group();
      pathSun.add(new T.Mesh(new T.SphereGeometry(R * 0.036, 24, 16), basic('sun', 0xffc93c, 1)));
      const halo = new T.Mesh(new T.SphereGeometry(R * 0.062, 24, 16), mat('path:halo', () => new T.MeshBasicMaterial({ color: 0xffd76a, transparent: true, opacity: 0.32, depthWrite: false, toneMapped: false, fog: false })));
      halo.renderOrder = 4;
      pathSun.add(halo);
      pathGroup.add(pathSun);
      pathGroup.traverse((x) => { x.raycast = () => {}; });
      world.add(pathGroup);
    }
    SC.request();
  };
  SC.setPathSun = function (q) { if (!pathSun) return; pathSun.visible = !!q; if (q) pathSun.position.copy(V(q[0], q[1], q[2])); SC.request(); };
  SC.hasSunPath = () => !!(pathGroup && pathGroup.visible);

  /* ---------- sun, sky, shadows ---------- */
  /* 6.15.0, look A: a pale sky, deeper blue overhead; the ground one pale tone that runs into the sky at the
     horizon without a line (the fog is the horizon's colour, the dome below the horizon too) */
  const SKY = new T.Color('#E6EEF5'), DUSK = new T.Color('#E8D6BC'), NIGHT = new T.Color('#8C97A8'), GROUND = '#D9D8D4';
  /* 6.7: a sky that is deeper blue overhead and pale at the horizon (the proposal of 9 Dec, the 3D look, step 1).
     A dome round everything, its colours following the sun's height; the fog is the horizon's colour. */
  let dome = null, domeEl = null;
  const ZEN = new T.Color('#7FAEE0'), ZEN_DUSK = new T.Color('#8FA6C8'), ZEN_NIGHT = new T.Color('#3A4558'), LOW = new T.Color(GROUND);
  function skyTo(horizon, el) {
    if (!dome) return;
    const e = Math.round(el * 2) / 2;
    if (domeEl === e) return;
    domeEl = e;
    const zen = el > 18 ? ZEN.clone() : el > 0 ? ZEN_DUSK.clone().lerp(ZEN, el / 18) : ZEN_NIGHT.clone().lerp(ZEN_DUSK, Math.max(0, (el + 8) / 8));
    const pos = dome.geometry.attributes.position, col = dome.geometry.attributes.color, c = new T.Color(), R = dome.geometry.parameters.radius;
    for (let i = 0; i < pos.count; i++) {
      const y = pos.getY(i) / R;
      if (y >= 0) c.copy(horizon).lerp(zen, Math.pow(y, 0.6)); else c.copy(horizon);
      col.setXYZ(i, c.r, c.g, c.b);
    }
    col.needsUpdate = true;
  }
  function makeSky() {
    const geo = new T.SphereGeometry(1400, 40, 20), n = geo.attributes.position.count;
    geo.setAttribute('color', new T.Float32BufferAttribute(new Float32Array(n * 3), 3));
    dome = new T.Mesh(geo, new T.MeshBasicMaterial({ vertexColors: true, side: T.BackSide, fog: false, depthWrite: false }));
    dome.renderOrder = -10;
    dome.raycast = () => {};
    dome.frustumCulled = false;
    dome.onBeforeRender = (r, sc, cam) => { dome.position.copy(cam.position); };
    scene.add(dome);
    skyTo(SKY, 40);
    ENV = skyLight();
  }
  // the light the glass and the steel reflect: the same sky, made once
  function skyLight() {
    if (LK.light && LK.light.env) { const e = LK.light.env(renderer); if (e) return e; }
    try {
      const env = new T.Scene(), g2 = new T.SphereGeometry(60, 32, 16), p2 = g2.attributes.position, cl = [], c = new T.Color();
      for (let i = 0; i < p2.count; i++) { const y = p2.getY(i) / 60; if (y >= 0) c.copy(SKY).lerp(ZEN, Math.pow(y, 0.6)); else c.copy(SKY).lerp(LOW, Math.min(1, -y * 5)); cl.push(c.r, c.g, c.b); }
      g2.setAttribute('color', new T.Float32BufferAttribute(cl, 3));
      env.add(new T.Mesh(g2, new T.MeshBasicMaterial({ vertexColors: true, side: T.BackSide })));
      const pm = new T.PMREMGenerator(renderer);
      const t = pm.fromScene(env, 0.02).texture;
      pm.dispose(); g2.dispose();
      return t;
    } catch (e) { return null; }
  }
  /* 6.21.0: the phone took the drawing away and gave it back. three.js sends its shapes and textures again by itself; what was
     drawn on the graphics chip is gone: the sky in the glass (glass and steel went black) and the light of the atlas */
  function madeAgain() {
    const was = ENV;
    ENV = skyLight();
    for (const m of Object.values(mats)) if (m.envMap && m.envMap === was) m.envMap = ENV;
    if (LK.pace) LK.pace.restored(); else if (LK.bake) LK.bake.lost();
  }
  let sunInfo = null;
  SC.setSun = function (info) {
    sunInfo = info;
    if (!SC.ok) return;
    const el = info.el;
    const s = info.s;
    const dir = new T.Vector3(s[0], s[2], -s[1]).normalize();
    const C = lastW ? V((lastW.bb[0] + lastW.bb[2]) / 2, (lastW.bb[1] + lastW.bb[3]) / 2, 0) : new T.Vector3();
    sun.target.position.copy(C);
    sun.position.copy(C).addScaledVector(dir, 150);
    const k = Math.max(0, Math.min(1, el / 18));
    // 6.7: with the true-colour tone mapping, a little more sun and a little less sky light (tried on the sample site)
    // 6.15.0, look A: the sun 12% stronger and the sky 10% weaker than in 6.7, and a little light thrown up by the floor
    sun.intensity = el > 0 ? (0.5 + 2.4 * k) * 1.1 * 1.12 : 0;
    hemi.intensity = (0.55 + 0.65 * Math.max(0, Math.min(1, (el + 6) / 30))) * 0.93 * 0.9;
    if (lift) lift.intensity = 0.32 * Math.max(0.15, k);
    glowK = Math.max(0, Math.min(1, (el + 6) / 30));
    for (const x of glowMats) x.emissiveIntensity = GLOW * glowK;
    const sky = el > 18 ? SKY.clone() : el > 0 ? DUSK.clone().lerp(SKY, el / 18) : NIGHT.clone().lerp(DUSK, Math.max(0, (el + 8) / 8));
    scene.background = sky;
    scene.fog.color = sky;
    sun.color.set(el > 12 ? 0xfff6e8 : 0xffd9a8);
    if (LK.light) {
      const L = LK.light.at(el), P = Math.PI, set = (c, v, k) => c.setRGB(v[0] * P * k, v[1] * P * k, v[2] * P * k);
      sun.intensity = el > 0 ? k : 0; set(sun.color, L.sun, 1); hemi.intensity = 1; set(hemi.color, L.sky, 1); set(hemi.groundColor, L.ground, 1); if (lift) { lift.isHemisphereLight ? scene.remove(lift) : 0; lift = null; } if (!SC.back) { SC.back = new T.AmbientLight(0xffffff, 1); scene.add(SC.back); } set(SC.back.color, L.back, 1);
    }
    if (LK.light && LK.light.wide) sun.shadow.radius = LK.light.wide(info.half);
    if (lastW) fitShadow(lastW);
    skyTo(sky, el);
    // 6.21.0: a phone that cannot count the sky's light (look/bake.js): about what a wall or a roof in the open gets of the three
    if (LK.light && !(LK.bake && LK.bake.ok)) { hemi.intensity = 0.78; SC.back.intensity = 0.25; }
    if (WD() && WD().sky) WD().sky(el, { scene, dome, ground, dir });
    if (LK.details && LK.details.hour) LK.details.hour(el);
    if (LK.sky) {
      LK.sky.set({ el, dir, light: LK.light ? LK.light.at(el) : null });
      // 6.21.0: a wall that looks to the glow of the sky gets more of it than one that looks away (look/light.js, round; bake.js reads it)
      const w = LK.light && LK.light.round && LK.bake && LK.bake.ok ? LK.light.round(dir) : null;
      if (w) { if (!SC.round) { SC.round = new T.HemisphereLight(0xffffff, 0xffffff, 1); scene.add(SC.round); } SC.round.position.set(dir.x, 0, dir.z).normalize(); SC.round.color.setRGB(...w[0]); SC.round.groundColor.setRGB(...w[1]); }
    }
    laShadow();
    SC.request();
  };
  function fitShadow(W) {
    if (!sun) return;
    const bb = W.bb, pad = 4000;
    const cam = sun.shadow.camera;
    // the shadow box in the sun's own frame, around the site and its tallest blocks
    const pts = [];
    for (const x of [bb[0] - pad, bb[2] + pad]) for (const y of [bb[1] - pad, bb[3] + pad]) for (const z of [0, W.zmax + 3000]) pts.push(V(x, y, z));
    sun.updateMatrixWorld();
    sun.target.updateMatrixWorld();
    const look = new T.Matrix4().lookAt(sun.position, sun.target.position, new T.Vector3(0, 1, 0));
    const inv = look.clone().invert();
    let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
    for (const p of pts) { const q = p.clone().sub(sun.position).applyMatrix4(inv); x0 = Math.min(x0, q.x); x1 = Math.max(x1, q.x); y0 = Math.min(y0, q.y); y1 = Math.max(y1, q.y); }
    cam.left = x0; cam.right = x1; cam.bottom = y0; cam.top = y1;
    cam.near = 1; cam.far = 400;
    cam.updateProjectionMatrix();
  }

  /* ---------- the map picture under the site ---------- */
  SC.setPicture = function (tex, p) {
    if (picGroup) { clearGroup(picGroup); picGroup = null; }
    if (!SC.ok || !tex || !p || p.show === false) { SC.request(); return; }
    const w = (p.w * p.mpp) / 1000, h = (p.h * p.mpp) / 1000;
    const g = new T.PlaneGeometry(w, h);
    g.rotateX(-Math.PI / 2);
    g.rotateY(((p.rot || 0) * Math.PI) / 180);
    g.translate(p.ox / 1000, 0.012, -p.oy / 1000);
    const m = new T.MeshBasicMaterial({ map: tex, transparent: true, opacity: p.opacity == null ? 0.92 : p.opacity, depthWrite: false, toneMapped: false });
    picGroup = new T.Group();
    const x = new T.Mesh(g, m);
    x.renderOrder = -1;
    x.userData = { kind: 'picture' };
    picGroup.add(x);
    world.add(picGroup);
    SC.request();
  };

  /* ---------- looking and picking ---------- */
  /* the camera the screen shows: the flat plan while the view looks straight down, else the 3D one */
  const view = () => (flatV ? ortho : camera);
  SC.view = view;
  SC.isFlat = () => !!flatV;
  function fitOrtho() {
    if (!flatV || !ortho) return;
    const a = camera.aspect || 1, hh = flatV.half;
    ortho.left = -hh * a; ortho.right = hh * a; ortho.top = hh; ortho.bottom = -hh;
    ortho.position.set(camera.position.x, Math.max(camera.position.y, flatV.lift), camera.position.z);
    ortho.quaternion.copy(camera.quaternion);
    ortho.near = 0.05; ortho.far = ortho.position.y + 60;
    ortho.updateProjectionMatrix();
    ortho.updateMatrixWorld(true);
  }
  /* on: the flat plan, half the height of the view (metres) at the roof; lift: the height (metres) it
     looks down from, above everything, so nothing taller than the camera is cut off */
  SC.setFlat = function (on, half, lift) {
    flatV = on && ortho ? { half: Math.max(0.15, half), lift: lift || 0 } : null;
    fitOrtho();
  };
  /* 6.21.0: the lens goes by the shape of the window or of the picture (look/frame.js), and the length tags on the model keep
     their size on the screen. SC.ownLens: the customer's page sets its own (page/stage.js) */
  const tagSize = (t) => { const k = 0.034 / (LK.frame ? LK.frame.far(camera.fov) : 1); t.scale.set(k * t.userData.ratio, k, 1); };
  function setLens(a) {
    camera.aspect = a;
    if (LK.frame && !SC.ownLens) camera.fov = LK.frame.lens(a);
    camera.updateProjectionMatrix();
    for (const t of elTags) tagSize(t);
  }
  const ray = new T.Raycaster();
  function ndc(x, y) { const r = el.getBoundingClientRect(); return new T.Vector2((x / r.width) * 2 - 1, -(y / r.height) * 2 + 1); }
  /* 6.3: thin upright things (a pole, the pole of a dish, a single-pole tower) are hard to hit with a
     finger. A touch within a few pixels of one picks it, unless something solid stands in front of it
     there. Each: its foot and its top (mm). */
  let thin = [];
  /* 7.0.0 (the fourth improvement round: 6 of 18 tries on a solar water heater went between its tubes and took the house): a thing one can see through is taken by its whole body, the box over its outline */
  let bodies = [];
  const bodyOf = (w) => (w.kind === 'heater' && w.poly && w.poly.length === 4 ? { id: w.id, q: w.poly, z0: w.z0, z1: w.z1 } : null);
  function bodyAt(o, first) {
    let best = null;
    const O = ray.ray.origin, D = ray.ray.direction, p = [O.x, -O.z, O.y].map((v) => v * 1000), d = [D.x, -D.z, D.y];
    for (const b of bodies) {
      if (o.skip && o.skip({ kind: 'block', id: b.id })) continue;
      let t0 = 0, t1 = Infinity;
      const slab = (s, v, lo, hi) => { if (Math.abs(v) < 1e-9) { if (s < lo || s > hi) t1 = -1; return; } const a = (lo - s) / v, c = (hi - s) / v; t0 = Math.max(t0, Math.min(a, c)); t1 = Math.min(t1, Math.max(a, c)); };
      for (const k of [1, 3]) { const u = [b.q[k][0] - b.q[0][0], b.q[k][1] - b.q[0][1]], L = Math.hypot(u[0], u[1]) || 1, n = [u[0] / L, u[1] / L]; slab((p[0] - b.q[0][0]) * n[0] + (p[1] - b.q[0][1]) * n[1], d[0] * n[0] + d[1] * n[1], 0, L); }
      slab(p[2], d[2], b.z0, b.z1);
      if (t1 < t0) continue;
      const dist = t0 / 1000;
      if ((!first || dist < first.dist) && (!best || dist < best.dist)) best = { kind: 'block', id: b.id, p: [p[0] + d[0] * t0, p[1] + d[1] * t0, p[2] + d[2] * t0], up: true, dist };
    }
    return best;
  }
  const NEAR_PX = 22;
  function thinOf(w) {
    if (w.shape === 'round' && (w.b.d || 1000) < 800) return { id: w.id, x: w.c[0], y: w.c[1], z0: w.z0, z1: w.z1 };
    if (w.shape === 'tower') { const t = RP.plan.towerOf(w.b, w.h); if (t.form === 'mono' || t.base < 1500) return { id: w.id, x: w.c[0], y: w.c[1], z0: w.z0, z1: w.z1 }; }
    return null;
  }
  function thinNear(x, y, o, first) {
    let best = null;
    for (const t of thin) {
      if (o.skip && o.skip({ kind: 'block', id: t.id })) continue;
      if (first && first.kind === 'block' && first.id === t.id) return null;
      const a = SC.toScreen(t.x, t.y, t.z0), b = SC.toScreen(t.x, t.y, t.z1);
      if (!a || !b) continue;
      const dx = b[0] - a[0], dy = b[1] - a[1], L2 = dx * dx + dy * dy;
      // seen from straight above (the flat plan) a pole is a dot: its top
      const u = L2 > 4 ? Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / L2)) : 1;
      const d = Math.hypot(x - (a[0] + dx * u), y - (a[1] + dy * u));
      if (d > NEAR_PX) continue;
      const z = t.z0 + (t.z1 - t.z0) * u, P = V(t.x, t.y, z);
      // how far along the finger's line of sight it is, as the hit of the ray is measured
      const along = P.sub(ray.ray.origin).dot(ray.ray.direction);
      if (first && first.kind !== 'ground' && first.kind !== 'picture' && first.dist < along - 0.3) continue;
      if (!best || d < best.d) best = { d, r: { kind: 'block', id: t.id, p: [t.x, t.y, z], up: false, dist: along } };
    }
    return best && best.r;
  }
  SC.isThin = (id) => thin.some((t) => t.id === id);
  /* what is under the screen point (view pixels): { kind, id, part, panel, p: [x, y, z] mm, up } */
  SC.pick = function (x, y, opts) {
    if (!SC.ok) return null;
    const o = opts || {};
    ray.setFromCamera(ndc(x, y), view());
    const hits = ray.intersectObjects(pickables, false);
    let first = null;
    for (const h of hits) {
      const u = h.object.userData;
      if (!u || !u.kind) continue;
      if (o.skip && o.skip(u)) continue;
      const n = h.face ? h.face.normal.clone().transformDirection(h.object.matrixWorld) : new T.Vector3(0, 1, 0);
      first = { kind: u.kind, id: u.id, part: u.part, panel: u.panel, p: [h.point.x * 1000, -h.point.z * 1000, h.point.y * 1000], up: n.y > 0.7, dist: h.distance };
      break;
    }
    const near = thin.length && !o.exact ? thinNear(x, y, o, first) : null;
    if (near) return near;
    const body = bodies.length && !o.exact ? bodyAt(o, first) : null;
    if (body) return body;
    if (first) return first;
    const g = SC.planeAt(x, y, 0);
    return g ? { kind: 'ground', p: [g[0], g[1], 0], up: true } : null;
  };
  /* the point on the level plane at height z (mm) under the screen point, or null */
  SC.planeAt = function (x, y, z) {
    const cam = view();
    ray.setFromCamera(ndc(x, y), cam);
    const pl = new T.Plane(new T.Vector3(0, 1, 0), -(z || 0) / 1000);
    const q = new T.Vector3();
    if (!ray.ray.intersectPlane(pl, q)) return null;
    if (q.distanceTo(cam.position) > 2500) return null;
    return [q.x * 1000, -q.z * 1000];
  };
  /* 7.0.0: where the sight through a point of the screen meets the upright plane of a wall, its edge e on the plan (RP.geo.edge): [mm along it, mm above the ground], or null */
  SC.onWall = function (x, y, e) {
    ray.setFromCamera(ndc(x, y), view());
    const q = new T.Vector3(), pl = new T.Plane().setFromNormalAndCoplanarPoint(new T.Vector3(e.n[0], 0, -e.n[1]), V(e.a[0], e.a[1], 0));
    if (!ray.ray.intersectPlane(pl, q)) return null;
    return [(q.x * 1000 - e.a[0]) * e.d[0] + (-q.z * 1000 - e.a[1]) * e.d[1], q.y * 1000];
  };
  SC.toScreen = function (x, y, z) {
    const r = el.getBoundingClientRect();
    const v = V(x, y, z).project(view());
    if (v.z > 1) return null;
    return [(v.x + 1) * 0.5 * r.width, (1 - v.y) * 0.5 * r.height];
  };
  // 6.18.2: how many marks of the working view the scene carries (the clearance of a power line, an outlet's surround)
  SC.workMarks = (seen) => workMarks.filter((t) => t.parent && (!seen || t.visible)).length;
  SC.size = () => { if (shotSize) return shotSize; const r = el.getBoundingClientRect(); return [r.width, r.height]; };
  /* metres on the screen at a point: pixels per mm, for snapping by screen distance */
  SC.pxPerMm = function (x, y, z) {
    const a = SC.toScreen(x, y, z), b = SC.toScreen(x + 1000, y, z), c = SC.toScreen(x, y + 1000, z);
    if (!a || !b || !c) return 0.05;
    return Math.max(Math.hypot(b[0] - a[0], b[1] - a[1]), Math.hypot(c[0] - a[0], c[1] - a[1])) / 1000;
  };

  /* ---------- drawing ---------- */
  // 6.21.0: the halo where a table's glass throws the sun into the camera (look/glint.js): asked before each picture
  const sunAway = new T.Vector3();
  const glint = (cam) => { if (LK.glint && sun) LK.glint.frame(cam, sunAway.copy(sun.position).sub(sun.target.position).normalize(), new T.Color(sun.color.r * sun.intensity, sun.color.g * sun.intensity, sun.color.b * sun.intensity), !!cam.isPerspectiveCamera && !!sunInfo && sunInfo.el > 1); };
  SC.request = function () {
    if (!SC.ok || queued || paused) return;
    queued = true;
    requestAnimationFrame(draw);
  };
  function draw() {
    queued = false;
    if (LK.still) LK.still.stop();
    if (!SC.ok || paused || SC.lost) return;
    // 6.21.0: a door or a gate that swings (look/doors.js) asks for the next picture itself
    if (LK.doors && LK.doors.tick && LK.doors.tick()) SC.request();
    for (const f of listeners) f();
    // 6.9: the length tags keep their size on the screen in 3D; the flat plan has none
    for (const t of elTags) t.visible = !flatV;
    // 6.18.0: the tag of an existing table shows in the Plan view, the same size on the screen at every zoom
    for (const t of workMarks) t.visible = !bare;
    if (exTags.length) { const hh = flatV ? flatV.half * 2 * 0.034 : 0; for (const t of exTags) { t.visible = !!flatV; if (flatV) t.scale.set(hh * t.userData.ratio, hh, 1); } }
    if (rising) riseStep();
    if (LK.pace) LK.pace.frame(view()); else if (LK.bake) LK.bake.step();
    glint(view());
    if (over) { const c = view(), s = renderer.getSize(had); c.setViewOffset(s.x, s.y - over, 0, 0, s.x, s.y); renderer.render(scene, c); c.clearViewOffset(); } else renderer.render(scene, view());
    frames++;
    if (LK.still && !over) LK.still.rest();   // 6.21.0: if nothing else moves, the view at rest is drawn finer (look/still.js)
  }
  /* 7.0.0: the drawing reaches px further down than the window of the view, under the tray that comes up over it (app.js, trayTo). Only the picture is taller: the same camera, its foot further down. The window's size,
     a point of it, the camera's fit know nothing of it. 0: as always */
  let over = 0;
  SC.over = function (px) {
    px = Math.max(0, Math.round(px || 0));
    if (!SC.ok || px === over) return;
    over = px;
    const c = renderer.domElement.style;
    el.style.overflow = px ? 'visible' : '';
    if (px) c.setProperty('height', 'calc(100% + ' + px + 'px)', 'important'); else c.removeProperty('height');
    c.bottom = px ? 'auto' : '';
    resize();
  };
  /* 7.0.0: a thing that was just added comes up out of its footprint to its height (the brief: "adding an object"). keys: its groups. Everything that is worked out or picked has the whole thing from the first moment; a
     finger that takes hold of it, a picture and the next build end it */
  const RISE = 280;
  let rising = null;
  const riseTo = (k) => { for (const r of rising.list) { r.g.scale.y = k; r.g.position.y = r.y0 + r.y * (1 - k); } };
  const riseEnd = () => { if (rising) { riseTo(1); rising = null; } };
  function riseStep() {
    const t = performance.now(), p = rising.t ? Math.min(1, (t - rising.t) / RISE) : 0;
    if (!rising.t) rising.t = t;
    if (p >= 1) { riseEnd(); return; }
    riseTo(0.02 + 0.98 * (1 - Math.pow(1 - p, 3)));
    SC.request();
  }
  SC.rise = function (keys) {
    riseEnd();
    if (!SC.ok || paused || shotSize || root.SURYAX_DOORS === 0 || (RP.motion && RP.motion.calm())) return;
    const box = new T.Box3(), list = keys.map((k) => groups.get(k)).filter(Boolean).map((g) => ({ g, y: box.setFromObject(g).min.y, y0: g.position.y })).filter((r) => isFinite(r.y));
    if (!list.length) return;
    rising = { list, t: 0 };
    riseTo(0.02);
    SC.request();
  };
  /* 6.21.0 (Bharat, 26 Dec: "Smooth, believable open and close motion"): the doors and gates of the site. doorAt: the door at a point that was
     picked (SC.pick), or null; door: open or shut it (no `on`: the other of the two); doorsOf: open those of one block, shut all others */
  SC.doorAt = (h) => (h && h.kind === 'block' && h.p && LK.doors && LK.doors.at ? LK.doors.at(h.id, h.p) : null);
  SC.door = function (key, on) { if (!LK.doors || !LK.doors.set || !SC.ok) return false; const done = LK.doors.set(key, on == null ? !LK.doors.isOpen(key) : !!on); SC.request(); return done; };
  SC.doorsOf = function (id) { if (!LK.doors || !LK.doors.list || !SC.ok) return; for (const d of LK.doors.list()) if (d.type === 'stair' || d.type === 'gate') { const on = d.id === id; if (on !== d.open) SC.door(d.key, on); } };
  SC.doorsShut = () => { if (LK.doors && LK.doors.clear) LK.doors.clear(); };
  SC.onDraw = (f) => listeners.push(f);
  SC.frames = () => frames;
  /* paused: another screen covers the view (the camera, the customer's page): nothing is drawn, no view at rest, no counting of the light (look/pace.js) */
  SC.setPaused = (p) => { paused = !!p; if (paused) { if (LK.still) LK.still.stop(); } else SC.request(); };
  SC.snapshot = function () {
    if (LK.still) LK.still.stop();
    riseEnd(); SC.over(0);
    allLight();
    for (const f of listeners) f();
    glint(view());
    if (marks) marks.visible = false;   // (7.0.0: as SC.shot: the picture that is sent has no outline of the working view)
    renderer.render(scene, view());
    const out = renderer.domElement.toDataURL('image/png');
    if (marks) { marks.visible = true; SC.request(); }
    return out;
  };
  /* A picture of the scene at a size of its own, for the design document: the view is drawn once at
     w by h pixels and copied to a canvas, then the screen view is put back as it was. setup() places
     the camera and the sun once that size is in force. */
  let shotSize = null;
  /* plan: [x0, y0, x1, y1, zTop] in mm draws a true plan instead (no perspective): the camera looks
     straight down at every point, the front of the house at the bottom, the area fitted to w by h. */
  SC.shot = function (w, h, setup, plan) {
    if (!SC.ok || SC.lost) return null;
    if (LK.still) LK.still.stop();
    riseEnd(); SC.over(0);
    const pr = renderer.getPixelRatio(), aspect = camera.aspect;
    // drawn at twice the size and made smaller: smooth edges on thin steel and panel lines. 6.15.0: with the light
    // gathered over many frames each frame is moved by a part of a pixel, which smooths the edges at the true size
    const many = gatherN() > 1;
    const cap = Math.min(renderer.capabilities.maxTextureSize || 4096, 4096);
    const k = many ? 1 : Math.max(1, Math.min(2, Math.floor(cap / Math.max(w, h))));
    let out = null;
    shotSize = [w, h];
    for (const t of exTags) t.visible = false;   // 6.18.0: a picture of the document carries no tag of the screen
    for (const t of workMarks) t.visible = false;   // 6.18.2: nor a mark of the working view
    if (marks) marks.visible = false;   // 7.0.0: nor an outline of it (what is picked, the line round the part of a roof in use): the site as built
    try {
      renderer.setPixelRatio(1);
      renderer.setSize(w * k, h * k, false);
      setLens(w / h);
      if (setup) setup();
      allLight(false, w * h);
      let cam = camera;
      if (plan) {
        const cx = (plan[0] + plan[2]) / 2000, cy = (plan[1] + plan[3]) / 2000;
        let hw = (plan[2] - plan[0]) / 2000, hh = (plan[3] - plan[1]) / 2000;
        if (hw / hh < w / h) hw = (hh * w) / h; else hh = (hw * h) / w;
        const up = (plan[4] || 0) / 1000 + 60;
        cam = new T.OrthographicCamera(-hw, hw, hh, -hh, 1, up + 40);
        cam.rotation.order = 'YXZ';
        cam.position.set(cx, up, -cy);
        cam.rotation.set(-Math.PI / 2, 0, 0);
        cam.updateProjectionMatrix();
        cam.updateMatrixWorld(true);
      }
      glint(cam);
      if (!many || !atRest(cam, w, h, gatherN()) && !gather(cam, w, h, gatherN())) renderer.render(scene, cam);
      out = document.createElement('canvas');
      out.width = w; out.height = h;
      const c = out.getContext('2d');
      c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high';
      c.drawImage(renderer.domElement, 0, 0, w * k, h * k, 0, 0, w, h);
    } finally {
      shotSize = null;
      if (marks) marks.visible = true;
      renderer.setPixelRatio(pr);
      setLens(aspect);
      resize();
    }
    return out;
  };
  /* ---------- 6.15.0: the light of a picture gathered over many frames ----------
     (the sixth paper, 6; the build notes, 6.15.0 SC.shot). Each frame the sun shines from another point of its disc
     (0.27 degrees of radius: the soft edge every real shadow has), the light of the sky comes from another point of
     the sky with shadows of its own (the soft dark under a table and where a wall meets the roof), and the picture is
     moved by a part of a pixel (smooth edges); the frames are added in a picture of half floats and averaged. Only
     for pictures (the design document): the screen and the video stay one frame. The same picture every time: the
     points follow a fixed sequence. A phone that cannot draw into half floats gets the one frame, as before 6.15. */
  // the points: a sequence that covers six numbers at once evenly for any count of frames (Roberts' R sequence)
  const RSEQ = (() => { let g = 1; for (let i = 0; i < 40; i++) g = Math.pow(1 + g, 1 / 7); return [1, 2, 3, 4, 5, 6].map((k) => Math.pow(1 / g, k)); })();
  const rq = (i, d) => { const x = 0.5 + RSEQ[d] * (i + 1); return x - Math.floor(x); };
  let gq = null, gatherOk = null;
  SC.GATHER = { normal: 20, sharp: 32, fast: 1 };
  // root.SURYAX_GATHER: a number of frames that stands for all (the finger tests draw one frame, as a phone on Fast)
  const gatherN = () => (root.SURYAX_GATHER != null ? Number(root.SURYAX_GATHER) || 1 : LOOK.gather === false ? 1 : SC.GATHER[qualityNow === 'auto' ? 'normal' : qualityNow] || SC.GATHER.normal);
  function canGather() {
    if (gatherOk != null) return gatherOk;
    const ex = renderer.extensions;
    gatherOk = !!(renderer.capabilities.isWebGL2 && (ex.has('EXT_color_buffer_float') || ex.has('EXT_color_buffer_half_float')));
    return gatherOk;
  }
  function quads() {
    if (gq) return gq;
    const vs = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';
    const add = new T.ShaderMaterial({ uniforms: { t: { value: null }, k: { value: 1 } }, vertexShader: vs, fragmentShader: 'uniform sampler2D t; uniform float k; varying vec2 vUv; void main(){ gl_FragColor = texture2D(t, vUv) * k; }', blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneFactor, depthTest: false, depthWrite: false, toneMapped: false });
    const show = new T.ShaderMaterial({ uniforms: { t: { value: null }, k: { value: 1 }, back: { value: new T.Vector3() } }, vertexShader: vs, fragmentShader: 'uniform sampler2D t; uniform float k; uniform vec3 back; varying vec2 vUv; void main(){ vec4 c = texture2D(t, vUv) * k; gl_FragColor = vec4(c.rgb / max(c.a, 0.001), 1.0);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\ngl_FragColor.rgb = mix(back, gl_FragColor.rgb, min(c.a, 1.0)); }', depthTest: false, depthWrite: false });
    const one = (m) => { const sc = new T.Scene(), q = new T.Mesh(new T.PlaneGeometry(2, 2), m); q.frustumCulled = false; sc.add(q); return sc; };
    // 6.18.2, build 158: a quad that writes nothing (no colour, no cover) and the far depth into every point of a
    // picture: a picture emptied by a drawing, where a clear alone does not empty it (SC.thumbOf). For the check of
    // that (SC.thumbProbe): a quad that sets a plain state and draws nothing, and a scene with nothing in it
    const fs0 = 'void main(){ gl_FragColor = vec4(0.0); }';
    const zero = new T.ShaderMaterial({ vertexShader: 'void main(){ gl_Position = vec4(position.xy, 0.999, 1.0); }', fragmentShader: fs0, blending: T.NoBlending, depthTest: true, depthFunc: T.AlwaysDepth, depthWrite: true, toneMapped: false });
    const none = new T.ShaderMaterial({ vertexShader: 'void main(){ gl_Position = vec4(2.0, 2.0, 2.0, 1.0); }', fragmentShader: fs0, blending: T.NoBlending, depthTest: false, depthWrite: false, toneMapped: false });
    gq = { add, show, zero, sAdd: one(add), sShow: one(show), sZero: one(zero), sNone: one(none), sEmpty: new T.Scene(), cam: new T.OrthographicCamera(-1, 1, 1, -1, 0, 1) };
    return gq;
  }
  /* what the picture shows: the points of a grid over the site and the ground round it (from the ground to the top of
     the highest thing) that fall inside the picture; a point behind a wall counts too, so the box is never too small */
  function seen(cam, W) {
    const B = WD() && WD().box && WD().box(), bb = B || W.bb, pad = B ? 0 : 6000, x0 = bb[0] - pad, x1 = bb[2] + pad, y0 = bb[1] - pad, y1 = bb[3] + pad;
    const step = Math.max(400, Math.max(x1 - x0, y1 - y0) / 70), top = W.zmax + 1500, pts = [], q = new T.Vector3();
    cam.updateMatrixWorld(true);
    // at each height the box of the points seen: its four corners
    for (let k = 0; k <= 6; k++) {
      const z = (top * k) / 6;
      let a = 1e12, b = -1e12, c = 1e12, d = -1e12;
      for (let x = x0; x <= x1 + 1; x += step) for (let y = y0; y <= y1 + 1; y += step) {
        q.copy(V(x, y, z)).project(cam);
        if (q.z > -1 && q.z < 1 && Math.abs(q.x) <= 1.08 && Math.abs(q.y) <= 1.08) { a = Math.min(a, x); b = Math.max(b, x); c = Math.min(c, y); d = Math.max(d, y); }
      }
      if (a > b) continue;
      a -= step; b += step; c -= step; d += step;
      pts.push(V(a, c, z), V(b, c, z), V(b, d, z), V(a, d, z));
    }
    return pts;
  }
  /* a light's shadow box round the points it must cover (focus) and deep enough for all that can shade them */
  function fitLight(light, dir, focus, depth, map) {
    const c = new T.Vector3();
    for (const p of focus) c.add(p);
    c.multiplyScalar(1 / focus.length);
    light.target.position.copy(c); light.position.copy(c).addScaledVector(dir, 220);
    light.updateMatrixWorld(); light.target.updateMatrixWorld();
    const inv = new T.Matrix4().lookAt(light.position, c, new T.Vector3(0, 1, 0)).invert(), q = new T.Vector3();
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9, n0 = 1e9, n1 = -1e9;
    for (const p of focus) { q.copy(p).sub(light.position).applyMatrix4(inv); x0 = Math.min(x0, q.x); x1 = Math.max(x1, q.x); y0 = Math.min(y0, q.y); y1 = Math.max(y1, q.y); }
    for (const p of depth) { q.copy(p).sub(light.position).applyMatrix4(inv); n0 = Math.min(n0, -q.z); n1 = Math.max(n1, -q.z); }
    const cam = light.shadow.camera, pad = 0.4;
    cam.left = x0 - pad; cam.right = x1 + pad; cam.bottom = y0 - pad; cam.top = y1 + pad; cam.near = Math.max(0.5, n0 - 3); cam.far = n1 + 3;
    cam.updateProjectionMatrix();
    return { texel: Math.max(x1 - x0, y1 - y0) / map, range: cam.far - cam.near };
  }
  SC.gathered = 0;
  /* 6.21.0: where the light of the sky is counted (look/bake.js), a picture is the mean of a view that stands still (look/still.js), as the screen
     itself: about 1.2 s a picture on a slow phone */
  function atRest(cam, w, h, N) {
    if (!lastW || !LK.still || !LK.still.can() || !(LK.bake && LK.bake.ok && LK.bake.state() !== 'none')) return false;
    const fixed = root.SURYAX_GATHER != null, n = LK.still.picture(cam, w, h, N, fixed ? 0 : 1200);
    if (n) { SC.gathered = LK.still.stats.ms; SC.gatheredN = n; }
    return !!n;
  }
  /* the sun over what a camera sees, by its direction: for each frame of a view at rest */
  function aimAt(cam) {
    const W = lastW, focus = W ? seen(cam, W) : [], depth = [];
    if (focus.length < 3) return null;
    for (const x of [W.bb[0] - 4000, W.bb[2] + 4000]) for (const y of [W.bb[1] - 4000, W.bb[3] + 4000]) for (const z of [0, W.zmax + 3000]) depth.push(V(x, y, z));
    return (dir) => fitLight(sun, dir, focus, depth, sun.shadow.mapSize.x);
  }
  function gather(cam, w, h, N) {
    if (!lastW || !canGather()) return false;
    const W = lastW, focus = seen(cam, W);
    if (focus.length < 3) return false;
    const depth = [];
    for (const x of [W.bb[0] - 4000, W.bb[2] + 4000]) for (const y of [W.bb[1] - 4000, W.bb[3] + 4000]) for (const z of [0, W.zmax + 3000]) depth.push(V(x, y, z));
    const t0 = performance.now(), Q = quads();
    const opt = { type: T.HalfFloatType, depthBuffer: true, magFilter: T.NearestFilter, minFilter: T.NearestFilter };
    const rtF = new T.WebGLRenderTarget(w, h, opt), rtA = new T.WebGLRenderTarget(w, h, Object.assign({}, opt, { depthBuffer: false }));
    const sky = new T.DirectionalLight(hemi.color.clone(), 1);
    sky.castShadow = true; sky.shadow.mapSize.set(512, 512);
    const baked = false;   // 6.21.0: only for a phone that cannot count the light of the sky (atRest above)
    if (!baked) scene.add(sky, sky.target);
    const keep = { pos: sun.position.clone(), tgt: sun.target.position.clone(), map: sun.shadow.mapSize.x, bias: sun.shadow.bias, nb: sun.shadow.normalBias, hi: hemi.intensity, auto: renderer.autoClear, cc: renderer.getClearColor(new T.Color()), ca: renderer.getClearAlpha() };
    const sunMap = 2048;
    if (keep.map !== sunMap) { sun.shadow.mapSize.set(sunMap, sunMap); if (sun.shadow.map) { sun.shadow.map.dispose(); sun.shadow.map = null; } }
    const sunDir = keep.pos.clone().sub(keep.tgt).normalize(), ax = new T.Vector3(0, 1, 0).cross(sunDir), ay = new T.Vector3();
    if (ax.lengthSq() < 1e-8) ax.set(1, 0, 0);
    ax.normalize(); ay.copy(sunDir).cross(ax).normalize();
    const fill = baked ? 1 : 0.4, skyAll = keep.hi, lit = sun.intensity > 0, back = scene.background;
    hemi.intensity = keep.hi * fill;
    let ok = true, done = 0;
    // a slow phone draws fewer frames: the second frame is timed and the frames kept to about 1.2 s a picture, at least
    // 4 (the tests give their own number, root.SURYAX_GATHER, and it stands)
    const fixed = root.SURYAX_GATHER != null, gl = renderer.getContext();
    let tA = 0;
    try {
      renderer.setRenderTarget(rtA); renderer.setClearColor(0x000000, 0); renderer.clear(true, false, false);
      // 6.21.0: what is behind the site is no part of the light that is added up: it goes behind the finished picture, in the very
      // colour it has on the screen (the tone curve would change it)
      if (back) { scene.background = null; Q.show.uniforms.back.value.setFromColor(back.clone().convertLinearToSRGB()); }
      Q.add.uniforms.k.value = 1;
      // waits for the drawing done so far: reading one pixel back is the only sure way (gl.finish may not wait)
      const px = new Uint16Array(4), sync = () => { try { renderer.readRenderTargetPixels(rtA, 0, 0, 1, 1, px); } catch (e) { gl.finish(); } };
      for (let i = 0; i < N; i++) {
        if (!fixed && i === 1) { sync(); tA = performance.now(); }
        if (!fixed && i === 2) { sync(); const f = performance.now() - tA; N = Math.max(4, Math.min(N, Math.floor(1200 / Math.max(1, f)))); if (i >= N) break; }
        // the sun from a point of its disc
        const rr = Math.sqrt(rq(i, 0)) * 0.00465, an = rq(i, 1) * Math.PI * 2;
        const d = sunDir.clone().addScaledVector(ax, Math.cos(an) * rr).addScaledVector(ay, Math.sin(an) * rr).normalize();
        if (lit) { const fs = fitLight(sun, d, focus, depth, sunMap); sun.shadow.normalBias = Math.max(0.002, fs.texel * 1.6); sun.shadow.bias = (-fs.texel * 0.7) / fs.range; }
        // the sky from a point of the dome, every point as bright
        if (!baked) {
          const ct = 0.02 + 0.96 * rq(i, 2), ph = rq(i, 3) * Math.PI * 2, st = Math.sqrt(1 - ct * ct);
          const fk = fitLight(sky, new T.Vector3(st * Math.cos(ph), ct, st * Math.sin(ph)), focus, depth, 512);
          sky.shadow.normalBias = Math.max(0.004, fk.texel * 1.8); sky.shadow.bias = (-fk.texel * 0.8) / fk.range;
          sky.intensity = 2 * skyAll * (1 - fill);
        }
        cam.setViewOffset(w, h, rq(i, 4) - 0.5, rq(i, 5) - 0.5, w, h);
        cam.updateMatrixWorld(true);
        renderer.autoClear = true;
        renderer.setRenderTarget(rtF); renderer.render(scene, cam);
        renderer.autoClear = false;
        Q.add.uniforms.t.value = rtF.texture;
        renderer.setRenderTarget(rtA); renderer.render(Q.sAdd, Q.cam);
        done++;
      }
      renderer.autoClear = true;
      Q.show.uniforms.t.value = rtA.texture; Q.show.uniforms.k.value = 1 / Math.max(1, done);
      renderer.setRenderTarget(null); renderer.render(Q.sShow, Q.cam);
    } catch (e) { ok = false; console.log('ROOFAPP error gather ' + (e && e.message)); }
    finally {
      cam.clearViewOffset(); cam.updateMatrixWorld(true); scene.background = back;
      renderer.autoClear = keep.auto; renderer.setClearColor(keep.cc, keep.ca); renderer.setRenderTarget(null);
      scene.remove(sky, sky.target); if (sky.shadow.map) sky.shadow.map.dispose(); sky.dispose();
      hemi.intensity = keep.hi; sun.shadow.bias = keep.bias; sun.shadow.normalBias = keep.nb;
      sun.position.copy(keep.pos); sun.target.position.copy(keep.tgt); sun.updateMatrixWorld(); sun.target.updateMatrixWorld();
      if (keep.map !== sunMap) { sun.shadow.mapSize.set(keep.map, keep.map); if (sun.shadow.map) { sun.shadow.map.dispose(); sun.shadow.map = null; } }
      fitShadow(W);
      rtF.dispose(); rtA.dispose();
    }
    if (ok) { SC.gathered = Math.round(performance.now() - t0); SC.gatheredN = done; }
    return ok;
  }
  /* The frames of a video (6.2): the view is drawn at w by h pixels for as long as the film runs, a frame
     at a time, and the screen view is put back at the end. draw(setup) draws one frame once setup() has
     placed the camera and the sun, and gives the canvas it is on (k times the size, for smooth edges:
     the caller makes it smaller). While a film runs the screen itself is not drawn. */
  SC.film = function (w, h) {
    if (!SC.ok || SC.lost || shotSize) return null;
    const pr = renderer.getPixelRatio(), aspect = camera.aspect, was = paused;
    if (LK.still) LK.still.stop();
    const cap = Math.min(renderer.capabilities.maxTextureSize || 4096, 4096);
    const k = qualityNow === 'fast' ? 1 : Math.max(1, Math.min(2, Math.floor(cap / Math.max(w, h))));
    shotSize = [w, h];
    paused = true;
    renderer.setPixelRatio(1);
    renderer.setSize(w * k, h * k, false);
    setLens(w / h);
    let open = true;
    return {
      k,
      draw(setup) {
        if (!open || SC.lost) return null;
        if (setup) setup();
        allLight(true);
        for (const t of exTags) t.visible = false;
        for (const t of workMarks) t.visible = false;
        if (marks) marks.visible = false;
        renderer.render(scene, camera);
        return renderer.domElement;
      },
      end() {
        if (!open) return;
        open = false;
        shotSize = null;
        paused = was;
        if (marks) marks.visible = true;
        renderer.setPixelRatio(pr);
        setLens(aspect);
        resize();
      },
    };
  };
  /* the design document: a finer shadow map while its pictures are made */
  let qualityNow = 'auto';
  // how many points a side the sun's picture has (root.SURYAX_SUN: the finger tests, on a computer without a graphics chip)
  const sunPoints = (fine) => Number(root.SURYAX_SUN) || (fine ? Math.min(4096, renderer.capabilities.maxTextureSize || 2048) : qualityNow === 'fast' ? 1024 : 2048);
  SC.shotMode = function (on) {
    if (!SC.ok) return;
    const ms = sunPoints(on);
    if (sun.shadow.mapSize.x !== ms) { sun.shadow.mapSize.set(ms, ms); if (sun.shadow.map) { sun.shadow.map.dispose(); sun.shadow.map = null; } }
  };
  SC.quality = function (q) {
    if (!SC.ok) return;
    qualityNow = q;
    if (LK.pace) LK.pace.quality(q);
    const dpr = root.devicePixelRatio || 1;
    const pr = q === 'fast' ? 1 : q === 'sharp' ? Math.min(dpr, 2.5) : Math.min(dpr, 2);
    renderer.setPixelRatio(pr);
    const ms = sunPoints();
    if (sun.shadow.mapSize.x !== ms) { sun.shadow.mapSize.set(ms, ms); if (sun.shadow.map) { sun.shadow.map.dispose(); sun.shadow.map = null; } }
    resize();
  };
  SC.resize = () => resize();
  const had = new T.Vector2();
  /* A new size empties the drawing. seen: the size was seen to be another after this frame's drawing (ResizeObserver): a picture asked for would come one
     frame later and the view stand empty for that frame, so it is drawn at once. The same size once more changes nothing (it emptied the drawing too: at every
     lowering of the tray the house was gone for a frame) */
  function resize(seen) {
    // a picture or a film at a size of its own is being drawn: the screen's size waits for its end
    if (shotSize) return;
    const r = el.getBoundingClientRect();
    if (!r.width || !r.height) return;
    renderer.getSize(had);
    const c = renderer.domElement, pr = renderer.getPixelRatio(), high = r.height + over, other = had.x !== r.width || had.y !== high || c.width !== Math.floor(r.width * pr) || c.height !== Math.floor(high * pr);
    if (other) renderer.setSize(r.width, high, false);
    setLens(r.width / r.height);
    fitOrtho();
    if (SC.onSize) SC.onSize();
    if (other && seen === true && lastW) draw(); else SC.request();
  }

  /* ---------- 6.17.1: a picture of an object's own model (the ninth paper, 4: objects by their picture) ----------
     The blocks named (ids of the site W) are built as the 3D view builds them and drawn alone, off the screen, at px
     by px, from the front left and a little above, on a clear ground: the Add sheet and the tiles of Build show a
     kind by this picture where they showed an icon typed by hand. Drawn into a picture of its own with lights of its
     own, so the view on the screen, its size and its shadows are not touched. Returns a canvas, or null where the
     3D view is not there. The colours are the materials' own, in plain light: no tone curve, no shadow. */
  let thumbScene = null, thumbCam = null, thumbRT = null, thumbHalf = false;
  const toSRGB = (v) => { const x = v <= 0 ? 0 : v >= 1 ? 1 : v; return x <= 0.0031308 ? x * 12.92 : 1.055 * Math.pow(x, 1 / 2.4) - 0.055; };
  SC.thumbOf = function (W, ids, px, o) {
    if (!SC.ok || SC.lost) return null;
    const n = Math.max(32, Math.round(px || 128)), opt = o || {};
    if (!thumbScene) {
      thumbScene = new T.Scene();
      thumbScene.add(new T.HemisphereLight(0xffffff, 0xb4aea6, 1.8));
      const key = new T.DirectionalLight(0xfff6e8, 2.8);
      key.position.set(-4, 7, 6);
      thumbScene.add(key, key.target);
      thumbCam = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 2000);
      thumbHalf = canGather();
      // 6.18.2, build 158: the first thing drawn in every picture is a quad over the whole of it that writes nothing
      // (no colour, no cover, the far depth) into every sample: see below
      const z = new T.Mesh(new T.PlaneGeometry(2, 2), quads().zero);
      z.frustumCulled = false; z.renderOrder = -1e9;
      thumbScene.add(z);
    }
    if (!thumbRT || thumbRT.width !== n) {
      if (thumbRT) thumbRT.dispose();
      thumbRT = new T.WebGLRenderTarget(n, n, { samples: renderer.capabilities.isWebGL2 ? 4 : 0, depthBuffer: true, type: thumbHalf ? T.HalfFloatType : T.UnsignedByteType });
    }
    // o.focus: the blocks the picture is fitted to (a chajja on its wall); the others are drawn as far as they are in it
    const grp = new T.Group(), fit = new T.Group();
    // (6.18.2: a mark of the working view is no part of a picture, and is not kept with the marks of the plan's own scene)
    const marks0 = workMarks;
    workMarks = [];
    for (const id of ids) { const w = W.by.get(id); if (w) (opt.focus && !opt.focus.includes(id) ? grp : fit).add(blockGroup(w, W)); }
    for (const t of workMarks) { if (t.parent) t.parent.remove(t); if (t.geometry) t.geometry.dispose(); }
    workMarks = marks0;
    // 6.17.3: a whole plan (a sample plan's card): its tables too, ours with their structure (o.tables: the tables of
    // the plan's result, o.plan: the plan)
    if (opt.tables && opt.plan) for (const g of opt.tables) (g.ours ? fit : grp).add(tableGroup(g, { steel: opt.plan.solar.structure.steel, set: opt.plan.solar.structure.set, look: lookFor(opt.plan), noMark: true }));
    if (!fit.children.length) return null;
    grp.add(fit);
    thumbScene.add(grp);
    let out = null;
    const keep = { rt: renderer.getRenderTarget(), cc: renderer.getClearColor(new T.Color()), ca: renderer.getClearAlpha(), auto: renderer.shadowMap.autoUpdate, clear: renderer.autoClear };
    try {
      grp.updateMatrixWorld(true);
      const box = new T.Box3().setFromObject(fit);
      // 6.17.3, o.fromY (mm above the ground): the picture is fitted to what is above it (a plan by its roof, not by
      // its walls down to the ground)
      if (opt.fromY != null) box.min.y = Math.min(Math.max(box.min.y, opt.fromY / 1000), box.max.y - 0.2);
      const c = box.getCenter(new T.Vector3());
      // the camera: from the front left, a little above (the yaw and pitch of the app's opening view), far enough
      const yaw = ((opt.yaw != null ? opt.yaw : -32) * Math.PI) / 180, pitch = ((opt.pitch != null ? opt.pitch : 26) * Math.PI) / 180;
      const dir = new T.Vector3(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch));
      thumbCam.position.copy(c).addScaledVector(dir, 600);
      thumbCam.up.set(0, 1, 0);
      thumbCam.lookAt(c);
      thumbCam.updateMatrixWorld(true);
      // the box as the camera sees it: the picture is fitted to it, with a margin
      let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
      const inv = thumbCam.matrixWorldInverse.copy(thumbCam.matrixWorld).invert(), q = new T.Vector3();
      for (let i = 0; i < 8; i++) {
        q.set(i & 1 ? box.max.x : box.min.x, i & 2 ? box.max.y : box.min.y, i & 4 ? box.max.z : box.min.z).applyMatrix4(inv);
        x0 = Math.min(x0, q.x); x1 = Math.max(x1, q.x); y0 = Math.min(y0, q.y); y1 = Math.max(y1, q.y);
      }
      const half = (Math.max(x1 - x0, y1 - y0, 0.2) / 2) * (1 + 2 * (opt.margin != null ? opt.margin : 0.03)), mx = (x0 + x1) / 2, my = (y0 + y1) / 2;
      thumbCam.left = mx - half; thumbCam.right = mx + half; thumbCam.bottom = my - half; thumbCam.top = my + half;
      thumbCam.near = 1; thumbCam.far = 1400;
      thumbCam.updateProjectionMatrix();
      renderer.shadowMap.autoUpdate = false;
      renderer.setRenderTarget(thumbRT);
      renderer.setClearColor(0x000000, 0);
      /* 6.18.2, build 158: the picture is emptied by a drawing, not by a clear alone. On the build machine's emulator
         (the phone's own browser of 2023, Chrome 113, on the emulator's software 3D) the clear emptied one sample of
         the four of this multisampled picture: a picture kept three quarters of what the pictures before it had
         drawn (a vent pipe with a desert cooler behind it, a tank on a stand with a balcony behind it); in the
         emulator's pictures of the Add sheet since 6.17.1, never in a browser here. So the picture's scene holds a
         quad over the whole picture that is drawn first, after the clear, and writes nothing into every sample
         (quads().zero); the objects are drawn over it in the same drawing. Where a clear works the picture is the
         same as before, point for point. */
      const Q = quads(), N = n * n * 4, raw = thumbHalf ? new Uint16Array(N) : new Uint8Array(N);
      renderer.autoClear = true;
      if (SC.thumbProbe === true) {
        // asked for by RP.thumbs.probe (the emulator's check): how many points of the picture before are left by a
        // clear with the state as that picture left it, by a clear with a plain state, and by the quad.
        // (After a picture is read, three.js leaves its resolved copy as the place drawn into, not the multisampled
        // one: the picture is set again before anything more is drawn into it.)
        const left = () => { renderer.readRenderTargetPixels(thumbRT, 0, 0, n, n, raw); renderer.setRenderTarget(thumbRT); let c = 0; for (let i = 3; i < N; i += 4) if (raw[i] !== 0 && raw[i] !== 0x8000) c++; return c; };
        const r = { points: n * n, before: left() };
        renderer.render(Q.sEmpty, Q.cam); r.clear = left();
        renderer.render(Q.sNone, Q.cam); r.plain = left();
        renderer.render(Q.sZero, Q.cam); r.quad = left();
        SC.thumbProbe = r;
      }
      renderer.render(thumbScene, thumbCam);
      renderer.readRenderTargetPixels(thumbRT, 0, 0, n, n, raw);
      // to a canvas: the rows the other way up, the colour taken out of its alpha, linear light to the screen's curve
      const cv = document.createElement('canvas');
      cv.width = n; cv.height = n;
      const ctx = cv.getContext('2d'), img = ctx.createImageData(n, n), d = img.data;
      const val = thumbHalf ? (i) => T.DataUtils.fromHalfFloat(raw[i]) : (i) => raw[i] / 255;
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
        const i = ((n - 1 - y) * n + x) * 4, j = (y * n + x) * 4, al = Math.min(1, Math.max(0, val(i + 3)));
        if (al <= 0.003) { d[j] = d[j + 1] = d[j + 2] = d[j + 3] = 0; continue; }
        d[j] = Math.round(toSRGB(val(i) / al) * 255); d[j + 1] = Math.round(toSRGB(val(i + 1) / al) * 255); d[j + 2] = Math.round(toSRGB(val(i + 2) / al) * 255); d[j + 3] = Math.round(al * 255);
      }
      ctx.putImageData(img, 0, 0);
      out = cv;
    } catch (e) {
      console.log('ROOFAPP error thumb ' + (e && e.stack));
    } finally {
      renderer.autoClear = keep.clear;
      renderer.setRenderTarget(keep.rt);
      renderer.setClearColor(keep.cc, keep.ca);
      renderer.shadowMap.autoUpdate = keep.auto;
      thumbScene.remove(grp);
      grp.traverse((x) => { if (x.geometry) x.geometry.dispose(); });
      SC.request();
    }
    return out;
  };

  Object.assign(K, { T, G, V, LOOK, mat, std, rep, mesh, merge, extrude, ring, flat, beam, stick, boxAt, rod, plainGeo, canvasTex, noiseTex, plaster, seeded, hash, tone, M, wallsOf, slabFor, FRAME, lookKey, panelTex, panelBackTex, panelGapMask, backW, cross, unit, quality: () => qualityNow, aniso: () => maxAniso, env: () => ENV });
  SC.init = function (viewEl) {
    el = viewEl;
    try {
      renderer = new T.WebGLRenderer({ antialias: true, preserveDrawingBuffer: false, powerPreference: 'high-performance' });
    } catch (e) { SC.ok = false; return false; }
    renderer.setPixelRatio(Math.min(root.devicePixelRatio || 1, 2));
    try { maxAniso = Math.max(1, Math.min(16, renderer.capabilities.getMaxAnisotropy() || 4)); } catch (e) { maxAniso = 4; }
    renderer.outputColorSpace = T.SRGBColorSpace;
    // 6.7: tone mapping that keeps colours true and holds the bright sky and the white walls back from glare
    if (T.NeutralToneMapping != null) { renderer.toneMapping = T.NeutralToneMapping; renderer.toneMappingExposure = 1; }
    if (LK.light) LK.light.tone(renderer);
    if (LK.bake) LK.bake.init(renderer, () => SC.request());
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = T.PCFSoftShadowMap;
    el.insertBefore(renderer.domElement, el.firstChild);
    // a phone may take the 3D drawing away when the app goes to the back; it is built again on return
    renderer.domElement.addEventListener('webglcontextlost', (e) => { e.preventDefault(); SC.lost = true; if (LK.pace) LK.pace.lost(); if (LK.still) LK.still.lost(); }, false);
    renderer.domElement.addEventListener('webglcontextrestored', () => { SC.lost = false; madeAgain(); if (SC.onRestore) SC.onRestore(); SC.request(); }, false);
    scene = new T.Scene();
    scene.background = SKY.clone();
    scene.fog = new T.Fog(SKY.clone(), 90, 480);
    camera = new T.PerspectiveCamera(45, 1, 0.05, 3000);
    camera.rotation.order = 'YXZ';
    ortho = new T.OrthographicCamera(-1, 1, 1, -1, 0.05, 3000);
    ortho.rotation.order = 'YXZ';
    hemi = new T.HemisphereLight(0xeef4ff, 0xa9a6a1, 1.1);
    scene.add(hemi);
    // 6.15.0: the light the floor throws up, warm, under the tables and on the undersides
    lift = new T.HemisphereLight(0x000000, 0xfff0dc, 0.32);
    scene.add(lift);
    sun = new T.DirectionalLight(0xfff6e8, 2.6);
    sun.castShadow = true;
    sun.shadow.mapSize.set(sunPoints(), sunPoints());
    sun.shadow.bias = -0.0004;
    sun.shadow.normalBias = 0.03;
    sun.shadow.radius = 2.5;
    scene.add(sun, sun.target);
    if (LK.light && LK.light.setup) LK.light.setup({ renderer, sun, scene });
    const gg = new T.PlaneGeometry(1200, 1200);
    gg.rotateX(-Math.PI / 2);
    ground = new T.Mesh(gg, std(GROUND, { roughness: 0.95 }));
    ground.receiveShadow = true;
    scene.add(ground);
    world = new T.Group();
    scene.add(world);
    makeSky();
    if (WD()) WD().make({ scene, renderer, dome, ground, world }, K);
    if (LK.glint) LK.glint.make({ scene });
    if (LK.sky) LK.sky.make({ scene, renderer, dome, world, unseen: true, request: () => SC.request(), glass: (tex) => { const was = ENV; ENV = tex; for (const m of Object.values(mats)) if (m.envMap && m.envMap === was) m.envMap = tex; } }, K);
    if (LK.pace) LK.pace.init({ renderer, scene, sun, el, request: () => SC.request(), covered: () => paused });
    // the tests and Fast draw one frame: root.SURYAX_GATHER, root.SURYAX_STILL (1: also in the tests)
    if (LK.still) LK.still.init({ renderer, scene, sun, view, aim: aimAt, day: () => sunInfo && sunInfo.half, request: () => SC.request(), calm: () => SC.ok && !SC.lost && !paused && !shotSize && !!lastW && qualityNow !== 'fast' && LOOK.gather !== false && (root.SURYAX_STILL != null ? !!root.SURYAX_STILL : root.SURYAX_GATHER == null) });
    SC.camera = camera;
    SC.three = { renderer, scene };
    SC.ok = true;
    try { new ResizeObserver(() => resize(true)).observe(el); } catch (e) { root.addEventListener('resize', () => resize()); }
    resize();
    return true;
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);

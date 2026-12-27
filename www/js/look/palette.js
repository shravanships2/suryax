/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved.
   Developed by Shravan Chaudhary for ST Green Energy, Agra. Proprietary software:
   not for copying or redistribution without his written permission. */
/* 6.21.0, the look (docs/look/style-guide.md, 4 and 11): the colour of every material by its name. One family: a warm grey
   (our plaster, its trim, the floor), a cool grey (steel, plastic), one navy (the cells), one near black (tank, iron), one brown
   (door, clay), one green (leaves). Nothing else is loud: the warmth of a picture comes from the sun, not from the paint. The
   buildings round ours have a quiet grey plaster, cooler than our walls and a step darker, so that the eye finds our house at once, and on it the plant.
   The numbers are what the paint is, linear 0 to 1; what a picture shows is that times the light (light.js) through its
   tone curve. A texture (surface.js) is neutral and only takes a little away. A metal's number is what it mirrors. */
(function (root) {
  const RP = root.RP || (root.RP = {});
  RP.look = RP.look || {};
  const P = (RP.look.palette = {});

  /* ---------- the family ---------- */
  const WALL = [0.60, 0.58, 0.535], TRIM = [0.68, 0.665, 0.62], FLOOR = [0.485, 0.472, 0.449];      // the references' house, from its own scene
  const COOL = [0.28, 0.315, 0.355], COOLTRIM = [0.335, 0.37, 0.41];                               // the houses round ours, where a part has no paint of its own
  /* the walls next door. 27 Dec (7.0.0: "make them slightly different from ours, so the eye goes to our house first"): plain grey plaster, cool beside our warm one and a
     step darker, each a trace another; their edges a little lighter, their roofs of old cement. (To build 180: stone, sand, faded clay, of one family with ours:
     next door and ours were one building in two paints.) No marks of the trowel, no joints: surface.js, WEAR */
  const NEXT = [[0.345, 0.359, 0.373], [0.352, 0.362, 0.370], [0.332, 0.348, 0.362], [0.340, 0.350, 0.357]], CEMENT = [0.305, 0.314, 0.322];
  const STONE = [0.37, 0.374, 0.372], ZINC = [0.56, 0.575, 0.59], ALU = [0.80, 0.81, 0.82];          // concrete, dull galvanised steel, aluminium
  const SHELL = [0.66, 0.685, 0.70], WHITE = [0.86, 0.855, 0.835];                                 // white plastic and enamel, fresh white paint
  const DARK = [0.021, 0.022, 0.026], IRON = [0.055, 0.057, 0.061], NAVY = [0.018, 0.028, 0.055];  // a tank, painted iron, the tubes of a water heater
  const BROWN = [0.23, 0.15, 0.10], LEAF = [0.08, 0.125, 0.06];

  P.C = {
    /* our house. Cream is the wall of the references; all other paints, borders and floors are those of RP.looks (engine/looks.js), below. slab-cap: the
       roof of a stair room without a finish of its own */
    wall: WALL, plinth: WALL, band: TRIM, coping: TRIM, 'slab-tiles': FLOOR, 'slab-cap': TRIM,
    sill: [0.42, 0.405, 0.375], sash: [0.105, 0.078, 0.060],
    door: BROWN, doorFrame: TRIM, winFrame: TRIM, winGlass: [0.07, 0.10, 0.12],
    gate: IRON, gateSheet: [0.11, 0.113, 0.118], gateIn: [0.03, 0.029, 0.028], gateFloor: [0.15, 0.145, 0.135],

    /* theirs: one cool plaster, its edges and roofs a little lighter, what is dark on it, their panels */
    archWhite: COOL, archCap: COOLTRIM, archGrey: [0.095, 0.115, 0.138], nWall: COOL, nBand: COOLTRIM, nCoping: COOLTRIM, nSlab: COOLTRIM,
    archModule: [0.062, 0.072, 0.092], archModuleSee: [0.062, 0.072, 0.092], archFrame: [0.42, 0.43, 0.44],
    nextRoof: CEMENT, nextStone: [0.335, 0.342, 0.345],

    /* steel and aluminium. Zinc a step cooler than the references': by a floor in the sun it was the colour of the floor */
    'coat:zam': [0.43, 0.485, 0.545], 'coat:galvalume': [0.74, 0.75, 0.76], 'coat:hdg': [0.64, 0.685, 0.73], 'coat:pregi': [0.70, 0.71, 0.72],
    'coat:alu': ALU, 'coat:paint': [0.12, 0.125, 0.13], zam: [0.43, 0.485, 0.545], hdg: [0.62, 0.665, 0.71], gal: [0.69, 0.70, 0.71],
    steel: ZINC, gipipe: ZINC, wire: [0.62, 0.63, 0.64], alu: ALU, bolt: ALU, copper: [0.36, 0.205, 0.13], rebar: [0.17, 0.12, 0.09],
    // the frame and the back of a panel; its glass is surface.js's
    'frame:silver': [0.62, 0.66, 0.70], 'frame:dull': [0.26, 0.27, 0.285], 'frame:black': [0.03, 0.031, 0.034], 'back:white': [0.68, 0.68, 0.665], 'back:black': DARK, 'back:glass': [0.05, 0.06, 0.08], jbox: DARK,

    /* what stands on a roof */
    civil: STONE, pole: STONE, tankBlack: DARK, tank: DARK, lid: DARK, dark: DARK, pipe: [0.62, 0.635, 0.64], insul: SHELL,
    ac: SHELL, white: SHELL, dish: SHELL, grille: [0.08, 0.083, 0.088], grill: IRON,
    heaterTank: SHELL, heaterCap: [0.20, 0.21, 0.22], heaterTube: NAVY,
    tin: [0.50, 0.515, 0.53], tinC: [0.50, 0.515, 0.53], poly: [0.66, 0.72, 0.75], mat: [0.33, 0.28, 0.205], pot: [0.27, 0.172, 0.12],

    /* round the house. leaves and fronds are drawn in their own greens (leafTex and frondTex in scene.js); here a little deeper */
    leaf: LEAF, crown: [0.095, 0.145, 0.072], crown2: LEAF, crownThin: [0.12, 0.18, 0.10], crown2Thin: [0.10, 0.155, 0.085], frond: [0.085, 0.135, 0.065], leaves: [0.33, 0.45, 0.42], fronds: [0.60, 0.72, 0.72], core: [0.034, 0.054, 0.034],
    conduit: [0.040, 0.041, 0.044],                                  // the pipe the cables of a table go down in
    trunk: [0.14, 0.112, 0.088], ground: FLOOR, road: [0.166, 0.176, 0.190], roadEdge: [0.52, 0.525, 0.52],

    /* the worker: in colour, but quiet */
    skin: [0.33, 0.20, 0.135], helmet: [0.58, 0.42, 0.14], jacket: [0.05, 0.085, 0.15], hivis: [0.62, 0.64, 0.64], trousers: [0.035, 0.038, 0.045], boots: [0.06, 0.042, 0.03], belt: DARK,

    /* Inside view, See-through and the parts of the electrical layout (the cables keep the colours of their kind) */
    'in-side': WALL, 'in-floor': FLOOR, 'in-cap': [0.055, 0.06, 0.066], 'in-faint': [0.60, 0.65, 0.68], 'see-glass': [0.60, 0.65, 0.68], 'see-faint': [0.60, 0.65, 0.68],
    'el-inv': [0.42, 0.44, 0.46], 'el-meter': SHELL, 'el-board': SHELL, 'el-pit': STONE, 'el-pitlid': [0.10, 0.11, 0.12],
  };

  /* ---------- lines and marks over the scene ----------
     As the screen shows them, past the tone curve (it made the gold brown). Their meaning stays: green good, red bad, gold
     chosen. Each reads on the deep green, on the grey ground and floor in the sun, and on that floor in the shade */
  const OK = '#28963B', BAD = '#E03A2E', GOLD = '#F9B233';
  P.MARK = {
    ok: OK, okFill: OK, slotLine: OK, slotFill: OK, leafOk: OK, leafLineOk: OK, bad: BAD, badFill: BAD, leafBad: BAD, leafLineBad: BAD,
    gold: GOLD, zoneLine: GOLD, bestLine: '#FFFFFF', workline: '#F0604F', existingLine: '#5B8FCB',
    'el-dash-dc': '#E8493F', 'el-dash-ac': '#4A93E6', 'el-dash-earth': '#3FB052', 'el-dash-la': '#D0935C', 'el-dash-open': '#8FA1AB',
  };

  /* ---------- by name ---------- */
  /* what a part of a building that is not ours is painted with: archCap for edges and roofs, archGrey for what is dark on it,
     archWhite for all the rest. A power line is light, or its wires are lost before the green */
  const EDGES = new Set(['archCap', 'nCoping', 'nSlab', 'nBand']);
  const DEEP = new Set(['archGrey', 'door', 'gate', 'gateSheet', 'gateIn', 'tank', 'tankBlack', 'lid', 'dark', 'jbox', 'grille', 'grill', 'heaterTube', 'heaterCap', 'winGlass', 'rebar']);
  P.theirs = (key, kind) => (EDGES.has(key) || kind === 'powerline' ? 'archCap' : DEEP.has(key) ? 'archGrey' : 'archWhite');

  NEXT.forEach((c, i) => { P.C['nextWall' + i] = c; P.C['nextTrim' + i] = c.map((v) => v * 1.05); });
  /* 7.0.0, House appearance: a paint of RP.looks by its name: wall-<id>, its light trim band-<id>, a border colour band-e-<id>, slab-<id>, the copings with a
     colour of their own cop-<id>; and the same next door (nextWall-<id> ...), a step darker and with two thirds of the colour, so that no house beside ours comes before it */
  const lum = (c) => 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  P.quiet = (c) => { const l = lum(c); return c.map((v) => (l + (v - l) * 0.66) * 0.74); };
  // white beside white, grey and all that is darker than a wall mostly is: that, and not a darker grey, tells a grey house from the one next door
  P.trim = (q) => (lum(q.paint) > 0.75 || lum(q.paint) < 0.45 ? WHITE : TRIM);
  { const LS = RP.looks || {}, put = (list, name, next) => { for (const q of list || []) { const k = name + q.id; if (!P.C[k]) P.C[k] = q.paint; P.C[next + q.id] = P.quiet(q.paint); } };
    for (const q of LS.WALLS || []) { P.C['band-' + q.id] = P.trim(q); P.C['nextTrim-' + q.id] = P.quiet(P.trim(q)); }
    put(LS.WALLS, 'wall-', 'nextWall-'); put(LS.EDGES, 'band-e-', 'nextTrim-e-'); put(LS.FLOORS, 'slab-', 'nextRoof-');
    for (const k in LS.FIXED || {}) { P.C['cop-' + k] = LS.FIXED[k]; P.C['nextCop-' + k] = P.quiet(LS.FIXED[k]); } }
  /* the paints of a building that is not ours: a function that gives for the name of a material the one it has here. What stands on it
     keeps its own (a tank is black, a door is painted, steel is steel); only walls, edges and roofs are changed */
  const by = new WeakMap();
  /* a material that keeps only a part k of the colour of the light: at four in the afternoon the houses next door were more golden than ours.
     o.rim: only its upright faces (the edge of the base faced a low sun and was the loudest colour of the evening); o.fill: the light that the base and the
     road throw on its shaded side, more of it low on a wall: without it the dark side of a tall neighbour was the heaviest thing in the picture */
  P.dull = (m, k, o) => {
    o = o || {};
    m.onBeforeCompile = (s) => {
      s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', `
        ${o.rim || o.fill ? 'float upright = 1.0 - smoothstep( 0.3, 0.7, abs( inverseTransformDirection( normal, viewMatrix ).y ) );' : ''}
        ${o.fill ? `float lies = 1.0;   // as much of it as this place lies open: none on a wall that is seen through the duct of our roof, or deep between two houses
        #ifdef USE_LIGHTMAP
          if ( lightMapTexel.a > 0.5 ) lies = smoothstep( 0.02, 0.30, lightMapTexel.r + lightMapTexel.g );
        #endif
        outgoingLight += diffuseColor.rgb * ambientLightColor * RECIPROCAL_PI * ${o.fill.toFixed(3)} * lies * upright * ( 1.6 - smoothstep( 0.0, 4.0, vAt.y ) );` : ''}
        outgoingLight = mix( vec3( dot( outgoingLight, vec3( 0.2126, 0.7152, 0.0722 ) ) ), outgoingLight, ${o.rim ? `mix( 1.0, ${k.toFixed(2)}, upright )` : k.toFixed(2)} );
        #include <opaque_fragment>`);
    };
    m.customProgramCacheKey = () => 'dull' + k + (o.rim ? 'r' : '') + (o.fill || '');
    return m;
  };
  /* wood and dark metal in a deep opening: the light that the sill, the reveal and the ground in the sun throw into it. Without it the shade under each
     lintel was a black bar */
  P.lift = (m, k) => {
    const was = m.onBeforeCompile, key = m.customProgramCacheKey ? m.customProgramCacheKey() : '';
    m.onBeforeCompile = function (s, r) { if (was) was.call(this, s, r); s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', `outgoingLight += diffuseColor.rgb * ambientLightColor * RECIPROCAL_PI * ${k.toFixed(3)};\n#include <opaque_fragment>`); };
    m.customProgramCacheKey = () => key + ':lift' + k;
    return m;
  };
  P.next = function (w, W, K) {
    let x = w; for (let i = 0; i < 9 && x.parent && W && W.by.get(x.parent); i++) x = W.by.get(x.parent);
    let list = W && by.get(W); if (W && !list) by.set(W, (list = W.list.filter((q) => !q.own && !q.parent).map((q) => q.id)));
    const at = list ? list.indexOf(x.id) : -1, i = ((at < 0 ? 0 : at) + (W && W.house ? K.hash(W.house.id) : 0)) % NEXT.length;
    const own = (name, r) => K.mat(name, () => P.dull(K.std('#B0A898', { roughness: r }), 0.72, { fill: 0.80 }));
    // 7.0.0: how it is set to look (RP.looks); what is not set stays the quiet grey
    const L = RP.looks && RP.looks.of && w.k && w.k.room ? RP.looks.of(w, W) : {};
    const wall = 'nextWall' + (L.wall ? '-' + L.wall : i), trim = L.edge ? 'nextTrim-e-' + L.edge : L.wall ? 'nextTrim-' + L.wall : 'nextTrim' + i, roof = 'nextRoof' + (L.floor ? '-' + L.floor : '');
    return (key, mt) => {
      if (/^(nWall|arch(White))/.test(key)) return own(wall, 0.9);
      if (key === 'nBand' || key === 'nCoping' || key === 'archCap') return own(trim, 0.85);
      if (key === 'nSlab') return own(roof, 0.9);
      if (key.startsWith('cop-')) return own('nextCop-' + key.slice(4), 0.85);
      if (key === 'pole' || (key === 'white' && w.kind === 'hoarding')) return own('nextStone', 0.9);
      return mt;
    };
  };

  /* called once for each new material. A name that is not here keeps the colour it was made with (glass:..., path:..., a
     cable), and a coating with darker insides (coatTint:zam) has the colour of the coating */
  P.paint = function (key, m) {
    if (!m || !m.color) return;
    if (P.MARK[key]) { m.color.set(P.MARK[key]); m.toneMapped = false; return; }
    if (key === 'zone') { m.color.setScalar(1.9); m.toneMapped = false; return; }        // the hatching of a walkway: its picture is a dark green
    const c = P.C[key] || (/^(coping|plinth)-/.test(key) && P.C[key.replace(/^coping/, 'band').replace(/^plinth/, 'wall')]) || (key.startsWith('coatTint:') && P.C['coat:' + key.slice(9)]) || (/^nWall\d$/.test(key) && P.C.nWall);
    if (!c) return;
    m.color.setRGB(c[0], c[1], c[2]);
    if (key === 'hivis' && m.emissive) m.emissive.setScalar(0.04);
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);

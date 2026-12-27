/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved.
   Developed by Shravan Chaudhary for ST Green Energy, Agra. Proprietary software:
   not for copying or redistribution without his written permission. */
/* 7.0.0: how a building looks (Bharat, 27 Dec 2026: "House appearance: add settings to change how a house looks, for ours and for neighbours"): its wall and
   border colours, the finish of its roof floor, the top of its parapet, the ready looks, where its windows and doors are. Data and functions only; drawn by
   js/look (palette.js, surface.js, shapes.js, details.js), set by js/appear.js. For the eye only: no size, no shade and no number comes from here.

   In a plan, all of it optional:
     block.look = { wall, edge, floor, cop, ready }   ids of the lists below, on the building that stands on the ground; a floor on a building may have
                                                      a roof floor of its own. ready: the ready look it has now
     block.wall, block.finish                         plans made before 7.0.0: read where look says nothing
     block.open = 'auto'                              windows and doors by rule (look/details.js), on this building and on all that stands on it
     block.openings = [{ id, k, i, s, w, h, sill, f }]   one by one: k window, vent or door; i the wall; s its middle, mm along the wall from the wall's first
                                                      corner; w, h its size; f the storey (0 the lowest of this block); sill above that storey's floor
     none of the two: none is drawn (27 Dec: "They show only if someone adds them") */
(function (root) {
  const RP = root.RP || (root.RP = {}), LS = (RP.looks = {});

  /* ---------- the paints ----------
     paint: what the wall sends back, linear 0 to 1 (as in look/palette.js); swatch: about what the view shows of it in the sun. Paints of Indian houses as the
     makers' cards and the facades of the cities have them (docs/look/looks.md), none of them loud: the plant stays the first thing one sees */
  const row = (id, name, paint, swatch) => ({ id, name, paint, swatch });
  LS.WALLS = [
    row('cream', 'Cream', [0.60, 0.58, 0.535], '#D0C7BA'), row('white', 'White', [0.82, 0.815, 0.795], '#DCD6CD'), row('ivory', 'Ivory', [0.72, 0.675, 0.56], '#D8CEBD'),
    row('yellow', 'Light yellow', [0.635, 0.555, 0.365], '#D4C4A7'), row('sand', 'Sand', [0.47, 0.40, 0.30], '#C6B49A'), row('peach', 'Peach', [0.615, 0.48, 0.39], '#D2BEAA'),
    row('pink', 'Light pink', [0.625, 0.415, 0.395], '#D3B7AA'), row('terracotta', 'Terracotta pink', [0.475, 0.285, 0.215], '#C7A186'), row('green', 'Light green', [0.405, 0.555, 0.355], '#BFC4A4'),
    row('sage', 'Sage green', [0.255, 0.335, 0.235], '#A4A88A'), row('blue', 'Light blue', [0.315, 0.505, 0.665], '#B2C2C5'), row('grey', 'Grey', [0.42, 0.435, 0.445], '#BFB9AF'),
    row('dark', 'Dark grey', [0.125, 0.13, 0.137], '#7D766C'), row('brown', 'Brown', [0.25, 0.165, 0.115], '#A58062'),
  ];
  /* the slab edges, the coping and the border of the parapet. Without one (Standard): a light trim, white beside white and grey */
  LS.EDGES = [
    row('white', 'White', [0.86, 0.855, 0.835], '#DBD4CC'), row('ivory', 'Ivory', [0.72, 0.675, 0.56], '#D5CBBA'), row('sandstone', 'Sandstone', [0.47, 0.375, 0.265], '#C3AD90'),
    row('terracotta', 'Terracotta', [0.30, 0.158, 0.105], '#AE7C5D'), row('oxide', 'Red oxide', [0.165, 0.060, 0.044], '#95513B'), row('maroon', 'Maroon', [0.088, 0.027, 0.026], '#6F342B'),
    row('brown', 'Brown', [0.135, 0.086, 0.060], '#856045'), row('green', 'Dark green', [0.055, 0.105, 0.068], '#556A4A'), row('grey', 'Grey', [0.34, 0.352, 0.36], '#B1AAA0'), row('dark', 'Dark grey', [0.062, 0.066, 0.072], '#5A544D'),
  ];
  LS.FLOORS = [
    row('tiles', 'Cement tiles', [0.485, 0.472, 0.449], '#B6AC9E'), row('terracotta', 'Clay tiles', [0.325, 0.202, 0.146], '#A27A5D'), row('mosaic', 'China mosaic', [0.70, 0.69, 0.665], '#C6BDB2'),
    row('plain', 'Plain concrete', [0.40, 0.393, 0.372], '#ACA293'), row('stone', 'Stone slabs', [0.30, 0.303, 0.262], '#988F7B'), row('oxide', 'Red oxide', [0.225, 0.092, 0.066], '#965239'), row('white', 'White coating', [0.80, 0.80, 0.785], '#D0C9BF'),
  ];
  /* the top of the parapet. Each ends at the parapet's own height and none stands in over the roof. layers: slabs from the top down, mm: t how thick,
     out how far out of the wall; fall: how much lower its outer edge is (clay tiles); fixed: a colour of its own, not the border's; under: how much lower the wall below it is drawn */
  LS.TOPS = [
    { id: 'flat', name: 'Flat coping', layers: [{ t: 45, out: 25 }], under: 45 },
    { id: 'none', name: 'No coping', layers: [], under: 0 },
    { id: 'band', name: 'Border band', layers: [{ t: 45, out: 50 }, { t: 255, out: 28 }], under: 45 },
    { id: 'cornice', name: 'Cornice', layers: [{ t: 60, out: 110 }, { t: 50, out: 75 }, { t: 50, out: 40 }], under: 60 },
    { id: 'tile', name: 'Clay tile coping', layers: [{ t: 40, out: 130, fall: 80 }], fixed: 'clay', under: 95 },
    { id: 'stone', name: 'Stone coping', layers: [{ t: 60, out: 60 }], fixed: 'stone', under: 60 },
  ];
  LS.FIXED = { clay: [0.30, 0.145, 0.095], stone: [0.36, 0.262, 0.205] };

  /* ---------- the ready looks ---------- as such homes are most often painted and finished (what each is taken from: docs/look/looks.md). Windows and
     doors stay as they are set */
  LS.READY = [
    { id: 'standard', name: 'Standard', short: 'Standard', look: {} },
    { id: 'north', name: 'North Indian home', short: 'North Indian', look: { wall: 'yellow', edge: 'oxide', floor: 'tiles', cop: 'band' } },
    { id: 'south', name: 'South Indian home', short: 'South Indian', look: { wall: 'white', edge: 'terracotta', floor: 'terracotta', cop: 'tile' } },
    { id: 'modern', name: 'Modern home', short: 'Modern', look: { wall: 'white', edge: 'dark', floor: 'plain', cop: 'flat' } },
    { id: 'rajasthan', name: 'Rajasthan home', short: 'Rajasthan', look: { wall: 'terracotta', edge: 'ivory', floor: 'stone', cop: 'cornice' } },
    { id: 'west', name: 'West Indian home', short: 'West Indian', look: { wall: 'ivory', edge: 'brown', floor: 'mosaic', cop: 'flat' } },
  ];

  const of = (list) => (id) => list.find((x) => x.id === id) || null;
  LS.wall = of(LS.WALLS); LS.edge = of(LS.EDGES); LS.floor = of(LS.FLOORS); LS.top = of(LS.TOPS); LS.ready = of(LS.READY);
  const PART = ['wall', 'edge', 'floor', 'cop'], LIST = { wall: LS.wall, edge: LS.edge, floor: LS.floor, cop: LS.top };
  // an id that this version does not know is read as if it were not there (it stays in the plan)
  const known = (part, id) => (id != null && LIST[part](id) ? id : null);

  /* ---------- how a building looks ---------- */
  const rootOf = (w, W) => (W && W.by && w.root && W.by.get(w.root)) || w;
  /* a building of our own beside the house (a shed of brick, a second block) looks as the house does until it is given a look */
  const like = (R, W) => { const H = W && W.house; return R.own && H && H.id !== R.id && !(R.b && (R.b.look || R.b.wall || R.b.finish)) ? H : R; };
  /* { wall, edge, floor, cop, set }: ids; null: nothing set (Standard); set: does any of them stand in the plan. floor: of this block's own roof */
  LS.of = function (w, W) {
    const R = like(rootOf(w, W), W), L = (R.b && R.b.look) || {}, own = (w.b && w.b.look) || {}, at = w !== R && w.id !== R.id;
    const wall = known('wall', L.wall) || known('wall', R.b && R.b.wall), edge = known('edge', L.edge), cop = known('cop', L.cop);
    const mine = at ? known('floor', own.floor) || known('floor', w.b && w.b.finish) : null;
    // the roof of a stair room is a plain slab unless it has a finish of its own
    const floor = mine || (at && w.kind === 'mumty' ? null : known('floor', L.floor) || known('floor', R.b && R.b.finish));
    return { wall, edge, floor, cop, set: !!(wall || edge || floor || cop) };
  };
  /* the ready look a building has now, by what is set and not by what was tapped, or null */
  LS.readyOf = function (w, W) {
    const L = LS.of(rootOf(w, W), W), eq = (part, a, b) => (a || STD[part]) === (b || STD[part]);
    return LS.READY.find((r) => PART.every((k) => eq(k, L[k], r.look[k]))) || null;
  };
  const STD = { wall: 'cream', edge: 'light', floor: 'tiles', cop: 'flat' };
  LS.STANDARD = STD;

  /* change what is set on block b of a plan: patch { wall, edge, floor, cop }, null: Standard. The old keys of a plan made before go over into look */
  LS.set = function (b, patch) {
    const L = Object.assign({}, b.look);
    if (L.wall == null && known('wall', b.wall)) L.wall = b.wall;
    if (L.floor == null && known('floor', b.finish)) L.floor = b.finish;
    delete b.wall; delete b.finish; delete L.ready;
    for (const k of PART) if (k in patch) { if (patch[k] == null) delete L[k]; else L[k] = patch[k]; }
    // a stair room without a finish of its own is plain: tiles on it are a choice, on a house they are the standard
    if (L.wall === STD.wall) delete L.wall;
    if (L.cop === STD.cop) delete L.cop;
    if (L.floor === STD.floor && !b.on) delete L.floor;
    const r = LS.READY.find((x) => PART.every((k) => (L[k] || STD[k]) === (x.look[k] || STD[k])));
    if (r && r.id !== 'standard' && !b.on) L.ready = r.id;
    if (Object.keys(L).length) b.look = L; else delete b.look;
    return b;
  };
  LS.setReady = function (b, id) { const r = LS.ready(id); if (!r) return b; const p = {}; for (const k of PART) p[k] = r.look[k] || null; return LS.set(b, p); };

  /* ---------- windows and doors ---------- */
  /* mm. sizes: the usual ones (width by height): 3 by 4 ft to 6 by 4 ft; a ventilator 2 ft wide over head height; a door 3, 3.5 or 4 ft by 7 ft */
  LS.OPEN = {
    window: { name: 'Window', w: 1200, h: 1200, sill: 900, sizes: [[900, 1200], [1200, 1200], [1500, 1200], [1800, 1200]] },
    door: { name: 'Door', w: 1050, h: 2100, sill: 0, sizes: [[900, 2100], [1050, 2100], [1200, 2100]] },
    vent: { name: 'Ventilator', w: 600, h: 450, sill: 2100, sizes: [[450, 450], [600, 450], [900, 450]] },
  };
  // corner: from a corner of the wall, gap: between two, top: under the slab of the storey, least: the smallest
  const LIM = (LS.LIMIT = { corner: 150, gap: 150, top: 150, least: 300 });
  const ROOMS = { house: 1, floor: 1, part: 1, room: 1, mumty: 1, neighbour: 1 };
  /* can this block have windows and doors? */
  LS.canOpen = (w) => !!(w && w.shape === 'prism' && !w.round && ROOMS[w.kind] && w.b && w.b.pts && w.h >= 1800);
  /* how they are set on the building w belongs to: 'auto', 'list' (at least one on this block) or 'none' */
  LS.openOf = function (w, W) {
    if (!LS.canOpen(w)) return 'none';
    const R = rootOf(w, W); if ((R.b && R.b.open === 'auto') || w.b.open === 'auto') return 'auto';
    return Array.isArray(w.b.openings) && w.b.openings.length ? 'list' : 'none';
  };
  LS.storeys = (w) => { const n = Math.max(1, (w.b && w.b.floors) || Math.round(w.h / 3200)); return { n, h: w.h / n }; };
  /* an opening inside its storey and its wall: the same object with s, w, h, sill and f that fit, or null where the wall is too short for it */
  LS.fit = function (o, len, st) {
    const q = Object.assign({}, o), K = LS.OPEN[o.k] || LS.OPEN.window;
    q.f = Math.max(0, Math.min(st.n - 1, Math.round(q.f || 0)));
    q.w = Math.max(LIM.least, Math.min(q.w || K.w, len - 2 * LIM.corner)); q.h = Math.max(LIM.least, Math.min(q.h || K.h, st.h - LIM.top - (o.k === 'door' ? 0 : 50)));
    if (len < LIM.least + 2 * LIM.corner || st.h < 900) return null;
    q.s = Math.max(LIM.corner + q.w / 2, Math.min(len - LIM.corner - q.w / 2, q.s));
    q.sill = Math.max(0, Math.min(st.h - LIM.top - q.h, q.sill == null ? K.sill : q.sill));
    return q;
  };
  const box = (q, st, z0) => ({ s0: q.s - q.w / 2, s1: q.s + q.w / 2, z0: z0 + q.f * st.h + q.sill, z1: z0 + q.f * st.h + q.sill + q.h });
  const cross = (a, b, g) => a.s0 < b.s1 + g && a.s1 > b.s0 - g && a.z0 < b.z1 + g && a.z1 > b.z0 - g;
  /* what stands on block w, as rectangles on its walls: [{ o: the entry of the plan, i, f, k, s0, s1, z0, z1 }]. One that finds no place any more (the wall was
     made shorter, a gate stands there now) is left out, not taken from the plan. taken: [per wall: rectangles nothing may cross] */
  LS.rects = function (w, taken) {
    if (!LS.canOpen(w)) return [];
    const G = RP.geo, walls = RP.plan.wallsOf(w), st = LS.storeys(w), out = [];
    for (const o of Array.isArray(w.b.openings) ? w.b.openings : []) {
      if (!o || !LS.OPEN[o.k] || !(o.i >= 0 && o.i < walls.length)) continue;
      const q = LS.fit(o, G.edge(walls, o.i).len, st); if (!q) continue;
      const r = Object.assign({ o, i: o.i, f: q.f, k: o.k }, box(q, st, w.z0));
      if (out.some((x) => x.i === r.i && cross(x, r, 0)) || ((taken && taken[o.i]) || []).some((x) => cross(x, r, 0))) continue;
      out.push(r);
    }
    return out;
  };
  /* the free place nearest to where an opening is wanted: o { k, i, s, w, h, sill, f }; skip: the id of the one that is moved; the opening with its s, sill and f,
     or null: no place on this storey of the wall. It never crosses another one, a corner or a slab */
  LS.spot = function (w, o, taken, skip) {
    if (!LS.canOpen(w)) return null;
    const G = RP.geo, walls = RP.plan.wallsOf(w), st = LS.storeys(w); if (!(o.i >= 0 && o.i < walls.length)) return null;
    const len = G.edge(walls, o.i).len, q = LS.fit(o, len, st); if (!q) return null;
    const list = LS.rects(w, taken).filter((r) => r.i === o.i && r.o.id !== skip).concat(((taken && taken[o.i]) || []).map((r) => Object.assign({ hard: true }, r)));
    const hits = (s) => { const b = box(Object.assign({}, q, { s }), st, w.z0); return list.filter((r) => cross(r, b, r.hard ? 60 : LIM.gap)); };
    if (!hits(q.s).length) return q;
    const lo = LIM.corner + q.w / 2, hi = len - LIM.corner - q.w / 2, tries = [];
    for (const r of list) { const g = r.hard ? 60 : LIM.gap; tries.push(r.s0 - g - q.w / 2, r.s1 + g + q.w / 2); }
    let best = null; for (const s of tries) if (s >= lo - 0.5 && s <= hi + 0.5 && !hits(s).length && (best == null || Math.abs(s - o.s) < Math.abs(best - o.s))) best = s;
    return best == null ? null : Object.assign(q, { s: best });
  };
  /* the storey and the height above its floor of a height z (mm above the ground) */
  LS.at = function (w, z) { const st = LS.storeys(w), f = Math.max(0, Math.min(st.n - 1, Math.floor((z - w.z0) / st.h))); return { f, up: z - w.z0 - f * st.h }; };
  const tidy = (q) => ({ id: q.id, k: q.k, i: q.i, s: Math.round(q.s), w: Math.round(q.w), h: Math.round(q.h), sill: Math.round(q.sill), f: q.f });
  LS.tidy = tidy;
  LS.newId = (b) => { let n = 0; for (const o of b.openings || []) { const v = /^o(\d+)$/.exec(o.id || ''); if (v) n = Math.max(n, Number(v[1])); } return 'o' + (n + 1); };
  /* take all windows and doors off a building: its id and those of all that stands on it */
  LS.clear = function (plan, ids) { for (const b of plan.blocks) if (ids.includes(b.id)) { delete b.open; delete b.openings; } };
  /* a list with one more or one changed (by its id), empty lists not kept */
  LS.put = function (b, o) { const q = tidy(o); b.openings = (b.openings || []).filter((x) => x.id !== q.id).concat([q]); return b; };
  LS.drop = function (b, id) { b.openings = (b.openings || []).filter((x) => x.id !== id); if (!b.openings.length) delete b.openings; return b; };
  /* the same opening on every other storey of this wall where it finds its place straight over or under the first; the new ones, tidy */
  LS.storeysOf = function (w, o, taken) {
    const st = LS.storeys(w), out = []; let b = w.b;
    for (let f = 0; f < st.n; f++) {
      if (f === o.f) continue;
      const x = Object.assign({ id: w.id }, w, { b: Object.assign({}, b) }), q = LS.spot(x, Object.assign({}, o, { f, id: null }), taken);
      if (!q || Math.abs(q.s - o.s) > 1) continue;
      q.id = LS.newId(b); out.push(tidy(q)); b = Object.assign({}, b, { openings: (b.openings || []).concat([tidy(q)]) });
    }
    return out;
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);

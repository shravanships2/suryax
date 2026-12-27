/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved.
   Developed by Shravan Chaudhary for ST Green Energy, Agra. Proprietary software:
   not for copying or redistribution without his written permission. */
/* The panels we fit and the prefabricated kit they stand on.
   Panels: sizes from the makers' sheets (looked up 5 Dec 2026). Panels of one size form a size group.
   Kit: the numbers of ASK Solar Structures' drawings (side view 5 Dec 2026, top views of the 2x4 and
   the 2x5) with the two purchase invoices. Every number can be changed in Settings; a plan keeps
   the kit it was drawn with. Lengths in mm.
   One frame is a front column, a back column and a rafter. In the frame's own plane `a` runs along
   the rafter from its low end and `m` is the height above the rafter top, square to it. */
(function (root) {
  const RP = root.RP || (root.RP = {});

  const PANELS = [
    { id: 'waaree-144', make: 'Waaree', name: '144 cell', watts: [580, 585], L: 2278, W: 1134, T: 35 },
    { id: 'waaree-g12r', make: 'Waaree', name: 'G12R', watts: [605, 615, 620, 630], L: 2382, W: 1134, T: 35 },
    { id: 'adani-g12r', make: 'Adani', name: 'G12R', watts: [615, 620, 625, 630], L: 2382, W: 1134, T: 30 },
    { id: 'premier-g12r', make: 'Premier', name: 'G12R', watts: [600, 620], L: 2382, W: 1134, T: 35 },
    { id: 'avaada-g12', make: 'Avaada', name: 'G12', watts: [720], L: 2384, W: 1303, T: 35 },
    { id: 'reliance-hjt', make: 'Reliance', name: 'HJT', watts: [710], L: 2384, W: 1303, T: 35, check: true },
    { id: 'waaree-hjt', make: 'Waaree', name: 'HJT', watts: [705], L: 2384, W: 1303, T: 35 },
    { id: 'waaree-g12-dcr', make: 'Waaree', name: 'G12 DCR', watts: [710, 720], L: 2384, W: 1303, T: 35 },
  ];

  /* 6.7: how a panel model looks (Bharat, 9 Dec: "the color of listed panels we have already in the app like some
     are bit more black some are less"). From the makers' sheets and sellers' pages read on 9 Dec 2026: every model
     listed is a bifacial panel with glass on both sides and an anodised aluminium frame (silver); the gaps between
     its cells are clear glass, so they show the shaded roof under the panel, not a white backsheet. TOPCon cells
     are dark blue; HJT cells are a deeper, more even blue-black. 144-cell panels have 24 half cells down their
     length, 132-cell panels 22. frame: 'silver' or 'black'; rear: 'glass', 'white' (a white backsheet) or 'black';
     cells: 'topcon' or 'hjt'. A model changed in Company settings keeps its own (p.look). The Reliance and Waaree HJT
     frames are not stated on the pages read: silver taken. */
  const LOOKS = {
    'waaree-144': { frame: 'silver', rear: 'glass', cells: 'topcon' },       // Elite BiN-08: framed dual glass bifacial
    'waaree-g12r': { frame: 'silver', rear: 'glass', cells: 'topcon' },      // Elite R BiN-21: framed dual glass bifacial
    'adani-g12r': { frame: 'silver', rear: 'glass', cells: 'topcon' },       // ELAN SHINE G12R: dual glass bifacial, anodised frame
    'premier-g12r': { frame: 'silver', rear: 'glass', cells: 'topcon' },     // G12R TOPCon bifacial glass to glass (not the all-black NeoBlack)
    'avaada-g12': { frame: 'silver', rear: 'glass', cells: 'topcon' },       // ENLUME AVN66G12G: glass to glass
    'reliance-hjt': { frame: 'silver', rear: 'glass', cells: 'hjt' },        // bifacial heterojunction
    'waaree-hjt': { frame: 'silver', rear: 'glass', cells: 'hjt' },          // Plexus: dual glass HJT
    'waaree-g12-dcr': { frame: 'silver', rear: 'glass', cells: 'topcon' },   // G12 TOPCon bifacial, 2384 × 1303 × 35
  };
  function lookOf(p) {
    const b = (p && (p.look || LOOKS[p.id])) || {}, L = (p && p.L) || 2278;
    return { frame: b.frame === 'black' ? 'black' : 'silver', rear: ['white', 'black'].includes(b.rear) ? b.rear : 'glass', cells: b.cells === 'hjt' || (!b.cells && /hjt/i.test((p && p.name) || '')) ? 'hjt' : 'topcon', rows: L < 2330 ? 24 : 22 };
  }

  /* panels of the same size, within a few mm, together: [{ L, W, panels: [...] }], most used first */
  function groups(list) {
    const out = [];
    for (const p of list || PANELS) {
      let g = out.find((x) => Math.abs(x.L - p.L) <= 8 && Math.abs(x.W - p.W) <= 8);
      if (!g) { g = { L: p.L, W: p.W, panels: [] }; out.push(g); }
      g.panels.push(p);
    }
    const used = (g) => g.panels.reduce((n, p) => n + (p.watts ? p.watts.length : 1), 0);   // how many of our panels have this size
    out.sort((a, b) => used(b) - used(a) || a.L * a.W - b.L * b.W);
    out.forEach((g, i) => { g.key = String.fromCharCode(65 + i); g.label = g.L + ' × ' + g.W; });
    return out;
  }
  const panelById = (list, id) => (list || PANELS).find((p) => p.id === id) || null;

  const KIT = {
    id: 'prefab-1800-2400', label: 'Prefab 6 × 8', source: 'ASK Solar Structures, 5 Dec 2026',
    frame: {
      colFront: 1800, colBack: 2400, colW: 150, colD: 60,
      rafter: 4000, rafterDeep: 75, rafterW: 40,
      A: 2732,                      // front column to back column on the floor
      D: 600,                       // rafter low end to the front column, along the rafter
      seat: 15,                     // rafter top above the column top
      E: [100, 1500, 2500, 3900],   // purlin centres from the rafter low end
      hat: { h: 70, top: 40, flange: 20, lip: 6, t: 0.9 },
      side: { sec: 'L 32×32×3', colDown: 700, rafterBack: 700 },
      plate: [200, 200, 5],
    },
    panelGapX: 25,                  // between panels, side by side
    lap: 150,                       // two purlins on the middle rafter, and at the joint of two sets
    rearTop: 200,                   // rear bracing: its top bolt below the column top (worked out, look only)
    rearHole: 25,                   // its bolt holes from its ends
    anchors: 4,                     // chemical anchors through each base plate
    sizes: {
      // 6.6 (Bharat, 8 Dec: "can we use that single purlin for 2 kw structure"): one bay of the 4 kW set, two
      // frames 2,320 apart and one purlin of 2,470 a line, a single span with no lap. ask: ASK is to confirm
      // that purlin before it is installed, so the set is offered only once Company settings say so. 6.16.0 (Bharat,
      // 22 Dec: "we can join or combine this to make upto 20 panels one"): joined with the other sets like any of them.
      '2x2': { label: '4-panel', kw: 2, J: [2320], K: 75, purlin: [2470], rear: 2575, ask: true },
      '2x3': { label: '6-panel', kw: 3, J: [2180], K: 725, purlin: [3630], rear: 2440, derived: true },
      '2x4': { label: '8-panel', kw: 4, J: [2320, 2320], K: 75, purlin: [2470, 2470], rear: 2575, joint: 'lap' },
      '2x5': { label: '10-panel', kw: 5, J: [2250, 2250], K: 725, purlin: [3050, 3050], rear: 2500, joint: 'lap' },
    },
    sets: {
      hdg: { label: 'Hot dip', sizes: ['2x3', '2x4', '2x5'], column: 'C 150×60×15×2 hot dip', rafter: 'C 75×40×15×2 hot dip', side: 'hot dip', rear: 'C 75×40×15×1.6 ZAM', purlin: 'hat 70, galvalume 0.9' },
      zam: { label: 'ZAM', sizes: ['2x3', '2x4', '2x5'], column: 'C 160×60×2 ZAM', rafter: 'C 75×40×15×1.6 ZAM', side: 'hot dip', rear: 'C 75×40×15×1.6 ZAM', purlin: 'hat 70, galvalume 0.9' },
    },
    bolts: { m10: { colTop: 2, braceEnd: 1, purlinOnRafter: 2 }, m8: { panel: 4, purlinJoint: 4 } },
  };
  const CIVIL = { l: 300, w: 300, h: 300 };
  const sum = (a) => a.reduce((x, y) => x + y, 0);

  /* A set by its key, or sets joined by their purlins into one table: '2x3+2x3' (12 panels as two 6-panel
     sets). The purlins of two sets lap by kit.lap at the joint (the three holes at each purlin end), so
     the columns on the two sides of a joint stand lead + lead - lap apart, where lead is the purlin past
     the end column of a set: 1,300 between two sets with 725 of lead (6 and 10 panels), 650 between one of
     them and an 8-panel set (lead 75). Where that leaves no room for two frames (under SHARE: two 8-panel
     sets, or an 8 and a 4-panel set, 0) the sets share one frame, their purlins lapped over it.
     6.16.0 (Bharat, 22 Dec 2026: "we can join or combine this to make upto 20 panels one so yeah also in zam
     too"): any of the sets one after the other, up to 20 panels (MAX_COLS columns of panels); before, two to
     four sets whose two ends matched, never the 4-panel one. A table whose ends differ has its frames off its
     middle: us and umid of geom. */
  const MAX_COLS = 10, MAX_SETS = 5, SHARE = 300, MIN_LAP = 100;
  const partsOf = (key) => String(key || '').split('+');
  const kwOf = (z) => (z && (z.kw || (/kW\s*$/.test(z.label || '') ? parseFloat(z.label) : 0))) || 0;
  /* 6.14 (Bharat, 11 Dec): a table is named by the panels it carries, not by kW. A set's key is its rows x columns
     of panels: "6-panel table (2 × 3)"; sets joined by their purlins: "12-panel table (two 6-panel sets joined)".
     The system keeps its kW. */
  const panelsOfKey = (key) => partsOf(key).reduce((a, k) => { const m = /^(\d+)x(\d+)$/.exec(k); return a + (m ? +m[1] * +m[2] : 0); }, 0);
  const COUNT = ['', 'one', 'two', 'three', 'four', 'five'];
  const listOf = (a) => (a.length < 2 ? a[0] : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]);
  /* 6.16.0: the sets a joined table is made of, in words: "two 6-panel sets", "10-panel and 8-panel sets", "two
     8-panel sets and one 4-panel set" */
  function setsWords(key) {
    const n = {}, order = [];
    for (const v of partsOf(key).map(panelsOfKey)) { if (!n[v]) order.push(v); n[v] = (n[v] || 0) + 1; }
    if (order.length < 2) return COUNT[n[order[0]]] + ' ' + order[0] + '-panel sets';
    if (order.every((v) => n[v] === 1)) return listOf(order.map((v) => v + '-panel')) + ' sets';
    return listOf(order.map((v) => COUNT[n[v]] + ' ' + v + '-panel ' + (n[v] > 1 ? 'sets' : 'set')));
  }
  function setName(key, o) {
    const ks = partsOf(key), n = panelsOfKey(key);
    if (!n) return String(key || '');
    const short = n + '-panel';
    if (o && o.short) return short;
    if (ks.length < 2) { const m = /^(\d+)x(\d+)$/.exec(ks[0]); return short + ' table (' + m[1] + ' × ' + m[2] + ')'; }
    return short + ' table (' + setsWords(key) + ' joined)';
  }
  /* The sets a steel (hot dip, ZAM) is sold in: the kit's own list, and any set this app gives that steel
     which a kit saved earlier does not list. 6.6.2 (Bharat, 9 Dec: "where is the 4k.w set in the table
     section only 3 and 5"): until then the ZAM kit had the 3 and 5 kW sets only, and a plan keeps the kit
     it was made with, so the list is made whole here, where it is read, and no plan is changed for it.
     A set on trial (ask: the 2 kW set) is only in a list it was put into by Company settings. */
  function setSizes(kit, setKey) {
    // 6.13.0: the kit of a structure type has the one set of its type, as Company settings list it: nothing added
    if (kit.type) { const one = (kit.sets && (kit.sets[setKey] || Object.values(kit.sets)[0])) || {}; return (one.sizes || []).filter((k) => kit.sizes[k]).sort((x, y) => kwOf(kit.sizes[x]) - kwOf(kit.sizes[y])); }
    const set = (kit.sets && (kit.sets[setKey] || kit.sets.hdg)) || {}, own = (set.sizes || []).filter((k) => kit.sizes[k]);
    const std = (KIT.sets[kit.sets && kit.sets[setKey] ? setKey : 'hdg'] || {}).sizes || [];
    const more = std.filter((k) => kit.sizes[k] && !kit.sizes[k].ask && !own.includes(k));
    return more.length ? own.concat(more).sort((x, y) => kwOf(kit.sizes[x]) - kwOf(kit.sizes[y])) : own;
  }
  /* 6.14 (Bharat, 11 Dec): how the pieces of a purlin line meet: 'one' (one piece), 'lap' (lapped over a frame and
     bolted, as ASK's 8 and 10-panel sets: kit.lap), 'splice' (end to end, a splice plate bolted over the joint) */
  const JOINTS = { one: 'One piece', lap: 'Lapped over a frame', splice: 'Spliced, end to end' };
  const jointOf = (z) => (z && JOINTS[z.joint] ? z.joint : z && z.purlin && z.purlin.length > 1 ? 'lap' : 'one');
  const lineOfSet = (kit, z) => (z.line != null ? z.line : sum(z.purlin) - (jointOf(z) === 'lap' ? (z.purlin.length - 1) * kit.lap : 0));
  const leadOf = (kit, z) => (lineOfSet(kit, z) - sum(z.J)) / 2;
  const colsOfKey = (key) => panelsOfKey(key) / 2;
  function sizeOf(kit, key) {
    const one = kit.sizes[key];
    if (one) return one;
    const keys = partsOf(key);
    if (keys.length < 2 || keys.length > MAX_SETS || !keys.every((k) => kit.sizes[k]) || colsOfKey(key) > MAX_COLS) return null;
    const zs = keys.map((k) => kit.sizes[k]);
    const J = [], purlin = [], bays = [], joints = [];
    let line = lineOfSet(kit, zs[0]);
    for (let i = 0; i < zs.length; i++) {
      const z = zs[i];
      if (i) {
        const over = leadOf(kit, zs[i - 1]) + leadOf(kit, z), gap = over - kit.lap;
        // no room for two frames side by side: the two sets share one, their purlins lapped over it
        const shared = gap < SHARE, lap = shared ? over : kit.lap;
        if (lap < Math.min(MIN_LAP, kit.lap)) return null;        // purlins too short to meet over the frame
        if (!shared) { J.push(gap); bays.push({ rear: 0, joint: true }); }
        joints.push({ shared, lap, after: J.length });
        line += lineOfSet(kit, z) - lap;
      }
      z.J.forEach((j, b) => { J.push(j); bays.push({ rear: z.rear, at: b, of: z.J.length }); });
      purlin.push(...z.purlin);
    }
    return { label: setName(key, { short: true }), kw: zs.reduce((a, z) => a + kwOf(z), 0), J, purlin, rear: zs[0].rear, bays, joined: keys, joints, line, lead: leadOf(kit, zs[0]),
      spareFrames: joints.filter((x) => x.shared).length };
  }
  /* the bays of a set, one between each two frames: { rear (length of its rear bracing, 0: none), at, of } */
  const baysOf = (z) => z.bays || z.J.map((j, b) => ({ rear: z.rear, at: b, of: z.J.length }));
  const joinKey = (kit, keys) => { const k = keys.join('+'); return keys.length > 1 && sizeOf(kit, k) ? k : null; };

  const lineOf = (kit, key) => { const z = sizeOf(kit, key); return z ? lineOfSet(kit, z) : 0; };
  /* panels side by side on a table size: as many as the purlin line carries */
  const across = (kit, key, pw) => Math.max(0, Math.floor((lineOf(kit, key) + kit.panelGapX) / (pw + kit.panelGapX)));
  const slots = (kit, key, pw) => 2 * across(kit, key, pw);
  /* how many panels of a width the tables of a set carry, each number once, smallest first: [4, 6, 8, 10] */
  const carried = (kit, setKey, pw) => [...new Set(setSizes(kit, setKey).map((k) => slots(kit, k, pw)).filter((n) => n > 0))].sort((a, b) => a - b);
  const framesOf = (z) => z.J.length + 1;

  /* 6.16.0 (Bharat, 22 Dec: "we have 4,6 and 10 panels tables like 2x2, 2x3, 2x5 and we can make anything from this the
     most commong is 2x4 ... and we can join or combine this to make upto 20 panels one so yeah also in zam too"): every
     table the sets of a type make, 4 to 20 panels, smallest first: [{ key, cols, slots, ways: [keys] }]. ways: the sets it
     can be made of, the one to take first at the front: the fewest sets, then sets of one size, then the fewest frames,
     then the one with more of the 8-panel set (the commonest). Two 4-panel sets side by side are the 8-panel set, so they
     are not listed where that one is offered. */
  const mixedKey = (key) => new Set(partsOf(key)).size > 1;
  function tablesOf(kit, setKey, pw) {
    const base = setSizes(kit, setKey).filter((k) => across(kit, k, pw) > 0).sort((a, b) => colsOfKey(b) - colsOfKey(a));
    const by = new Map(), put = (key) => { const c = colsOfKey(key); if (!by.has(c)) by.set(c, []); by.get(c).push(key); };
    for (const k of base) put(k);
    const twin = base.includes('2x4');
    const walk = (i, list, cols) => {
      if (list.length >= 2 && !(twin && list.filter((k) => k === '2x2').length > 1)) { const key = list.join('+'); if (sizeOf(kit, key)) put(key); }
      if (list.length >= MAX_SETS) return;
      for (let j = i; j < base.length; j++) { const c = cols + colsOfKey(base[j]); if (c <= MAX_COLS) { list.push(base[j]); walk(j, list, c); list.pop(); } }
    };
    walk(0, [], 0);
    const eights = (key) => partsOf(key).filter((k) => k === '2x4').length;
    const out = [];
    for (const [cols, ways] of [...by.entries()].sort((a, b) => a[0] - b[0])) {
      ways.sort((a, b) => partsOf(a).length - partsOf(b).length || (mixedKey(a) ? 1 : 0) - (mixedKey(b) ? 1 : 0) || framesOf(sizeOf(kit, a)) - framesOf(sizeOf(kit, b)) || eights(b) - eights(a));
      const n = slots(kit, ways[0], pw);
      // wide panels: a longer table that carries no more of them is not listed
      if (out.length && n <= out[out.length - 1].slots) continue;
      out.push({ key: ways[0], cols, slots: n, ways });
    }
    return out;
  }

  /* 6.4.1 (Bharat, 8 Dec, 13:37: "let us decrease a little bit height also if we wanna ... by default no
     increase no decrease"): the column height adjustment, both columns longer or shorter than the kit's,
     from 600 shorter to 3,000 longer. 600 shorter keeps the front column 1,200 long and the low bolt of
     the rear bracing about 600 above the roof, clear of a 300 civil block. */
  const ADJUST = { min: -600, max: 3000 };
  const adjust = (v) => Math.min(ADJUST.max, Math.max(ADJUST.min, Math.round(Number(v) || 0)));

  /* One table of the kit for a panel and a civil block: every size the engine and the screens need.
     v runs on the roof from the middle of the glass towards the high edge, u along the rows,
     z up from the roof the table stands on.
     6.4 (Bharat, 8 Dec: "the pillar baseplate is stuck to the roof"): the base plate is anchored on the
     roof and the civil block is cast round the foot of the column, so the block raises nothing; the
     column stands on its plate. extra: both columns that much longer than the kit's, or shorter below
     zero (Company settings, Defaults for new plans, Column height adjustment; a plan's own in Solar,
     Structure), 0 by default.
     6.13.0 (Bharat, 10 Dec, 21:41: "anchored on the top of civil if someone chooses that you put it like that on
     the roof with correct height"): foot 'pedestal', the plate anchored on top of the civil block, raises the
     columns and all on them by the block's height; 'roof' (the plate on the roof, the block cast round it, as
     ASK's kits are fitted) raises nothing. The foot is the plan's own (Solar, Structure), else its type's. */
  function geom(kit, key, P, civil, extra, foot) {
    const f = kit.frame, z = sizeOf(kit, key);
    if (!z) return null;
    const cv = Object.assign({}, CIVIL, civil || {});
    const ext = adjust(extra);
    const th = Math.atan((f.colBack - f.colFront) / f.A), c = Math.cos(th), s = Math.sin(th);
    const ft = (foot || kit.foot) === 'pedestal' ? 'pedestal' : 'roof';
    const lift = ft === 'pedestal' ? Math.max(0, cv.h || 0) : 0;
    const base = lift + f.plate[2];
    const R0 = base + f.colFront + ext + f.seat;
    const hat = f.hat.h, T = P.T || 35;
    const c0 = (f.E[0] + f.E[1]) / 2, c1 = (f.E[2] + f.E[3]) / 2;
    const lo = c0 - P.L / 2, hi = c1 + P.L / 2, rowGap = c1 - c0 - P.L;
    const X = (a, m) => (a - f.D) * c - m * s, Z = (a, m) => R0 + (a - f.D) * s + m * c;
    const xl = X(lo, hat + T), xh = X(hi, hat + T), xm = (xl + xh) / 2;
    const cols = across(kit, key, P.W), gx = kit.panelGapX;
    const glassW = cols * P.W + Math.max(0, cols - 1) * gx;
    const line = lineOf(kit, key), span = sum(z.J), frames = z.J.length + 1;
    // the frames along the purlin line, which lies even about the middle of the glass; sets with different ends joined
    // into one table (6.16.0) put them off that middle by umid
    const us = [z.lead != null ? z.lead - line / 2 : -span / 2];
    for (const j of z.J) us.push(us[us.length - 1] + j);
    const umid = (us[0] + us[us.length - 1]) / 2;
    // the rear bracing of a bay falls from one column to the next: the biggest fall of the table
    const rise = Math.max(0, ...baysOf(z).map((b, i) => (b.rear ? Math.sqrt(Math.max(0, (b.rear - 2 * (kit.rearHole || 0)) ** 2 - z.J[i] * z.J[i])) : 0)));
    const g = {
      key, label: setName(key, { short: true }), joined: z.joined || null, Js: z.J.slice(), kit, civil: cv, panel: P, th, tilt: th, tiltDeg: (th * 180) / Math.PI, cos: c, sin: s, foot: ft, lift,
      rows: 2, cols, count: 2 * cols, glassW, line, span, frames, us, umid,
      Ls: hi - lo, Dv: xh - xl, rowGap, lo, hi,
      vF: -xm, vB: f.A - xm,
      at: (a, m) => [X(a, m) - xm, Z(a, m)],       // [v, z] of a point of the frame
      base, colTopF: base + f.colFront + ext, colTopB: base + f.colBack + ext,
      extra: ext, colF: f.colFront + ext, colB: f.colBack + ext,   // the columns' own lengths
      front0: Z(lo, hat + T), back0: Z(hi, hat + T),          // the glass top at its low and high edge
      lowEdge: Z(lo, hat), topEdge: Z(hi, hat + T),            // the lowest and the highest point of the glass
      pastFront: -xl, pastBack: X(hi, hat) - f.A,              // the furthest points of the glass past the column centres
      underDrop: (hat + T + f.rafterDeep) / c,                 // from the glass top down to the rafter underside
      rearRise: rise, purlinPast: (line - glassW) / 2,
      blocksU: span + cv.l, blocksV: f.A + cv.w, diagBay: Math.hypot(z.J[0], f.A),
      bad: rowGap < 5 ? 'Panel too long for this kit: the two rows would overlap by ' + Math.round(5 - rowGap) + ' mm' : cols < 1 ? 'Panel too wide for this table' : '',
    };
    return g;
  }

  /* the steel, plates and blocks of one table, as sticks from a to b in (u, v, z):
     { type, a, b, w (across the stick, level), h (its depth), fin, len } */
  function members(g) {
    const kit = g.kit, f = kit.frame, out = [];
    const add = (type, a, b, w, h, fin, extra) => out.push(Object.assign({ type, a, b, w, h, fin, len: Math.round(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2])) }, extra || {}));
    const cv = g.civil, pl = f.plate, lift = g.lift || 0;
    g.us.forEach((u, i) => {
      for (const [v, top, len, front] of [[g.vF, g.colTopF, g.colF, true], [g.vB, g.colTopB, g.colB, false]]) {
        // the plate on the roof, the column on the plate, the civil block cast round them both; on a pedestal
        // (6.13.0) the plate is anchored on top of the block
        add('plate', [u, v, lift], [u, v, lift + pl[2]], pl[0], pl[1], 'steel', { front, frame: i });
        add('column', [u, v, g.base], [u, v, top], f.colD, f.colW, 'main', { front, frame: i, nominal: len });
        if (cv.h > 0) add('block', [u, v, 0], [u, v, cv.h], cv.l, cv.w, 'concrete', { front, frame: i });
      }
      // the rafter is bolted to the side of the column tops; 6.13.0: or sits on a cap plate on them
      const ru = kit.seat === 'cap' ? u : u + (f.colD + f.rafterW) / 2;
      const p0 = g.at(0, -f.rafterDeep / 2), p1 = g.at(f.rafter, -f.rafterDeep / 2);
      add('rafter', [ru, p0[0], p0[1]], [ru, p1[0], p1[1]], f.rafterW, f.rafterDeep, 'main', { frame: i, nominal: f.rafter });
      // side bracing: the back column, below its top, to the rafter before that column
      if (kit.sideKind !== 'none') {
        const along = f.D + f.A / g.cos - f.side.rafterBack, q = g.at(along, -f.rafterDeep / 2);
        add('side', [u, g.vB, g.colTopB - f.side.colDown], [u, q[0], q[1]], 32, 32, 'side', { frame: i });
      }
    });
    // purlins: four lines, each drawn as one length (6.14, Bharat, 11 Dec): its pieces and how they meet are in the
    // parts list and the bolts, not in the 3D
    const z = sizeOf(kit, g.key);
    for (let k = 0; k < f.E.length; k++) {
      const p = g.at(f.E[k], f.hat.h / 2);
      add('purlin', [-g.line / 2, p[0], p[1]], [g.line / 2, p[0], p[1]], f.hat.top + 2 * f.hat.flange, f.hat.h, 'purlin', { line: k, nominal: Math.round(g.line), pieces: z.purlin.slice() });
    }
    // rear bracing: between the back columns, high at one and low at the next; with three frames the
    // two meet high on the middle column
    // (a set of three frames); the bay at the joint of two sets has none
    const zt = g.colTopB - (kit.rearTop || 200), bays = baysOf(z);
    for (let i = 0; i + 1 < g.us.length && kit.rearKind !== 'none'; i++) {
      const bay = bays[i];
      if (!bay || !bay.rear) continue;
      const hole = bay.rear - 2 * (kit.rearHole || 0), zb = zt - Math.sqrt(Math.max(0, hole * hole - z.J[i] * z.J[i]));
      const hiLeft = bay.of === 2 ? bay.at === 1 : true;
      const a = [g.us[i], g.vB + 40, hiLeft ? zt : zb], b = [g.us[i + 1], g.vB + 40, hiLeft ? zb : zt];
      add('rear', a, b, 40, 75, 'rear', { bay: i, nominal: bay.rear });
      // 6.13.0: a cross in the bay, the second one the other way
      if (kit.rearKind === 'cross') add('rear', [a[0], a[1], b[2]], [b[0], b[1], a[2]], 40, 75, 'rear', { bay: i, nominal: bay.rear, second: true });
    }
    return out;
  }

  /* what one table needs from the store: { columns: {1800: n, 2400: n}, rafters, purlins: {len: n},
     side, rear: {len: n}, plates, blocks, anchors, m10, m8, panels, concrete (cubic metres), spare }.
     6.16.0: sets joined into one table are counted as they stand: a frame two sets share is counted once (before,
     twice, so the list held two columns, a rafter and two blocks more than the 3D and the marking), and spare says
     how many frames of the sets are left over. */
  function bom(kit, key, opts) {
    const o = opts || {}, f = kit.frame, z = sizeOf(kit, key);
    const frames = framesOf(z), braced = baysOf(z).filter((b) => b.rear), lines = f.E.length;
    const cv = Object.assign({}, CIVIL, o.civil || {});
    const panels = o.panels != null ? o.panels : 0;
    const B = kit.bolts, ext = adjust(o.extra);
    // 6.13.0: a type without side or rear bracing, or with a cross in each bay
    const sides = kit.sideKind === 'none' ? 0 : frames, each = kit.rearKind === 'none' ? 0 : kit.rearKind === 'cross' ? 2 : 1, rears = braced.length * each;
    const out = {
      columns: { [f.colFront + ext]: frames, [f.colBack + ext]: frames }, rafters: frames,
      purlins: {}, side: sides, rear: {},
      plates: 2 * frames, blocks: cv.h > 0 ? 2 * frames : 0, anchors: 2 * frames * (kit.anchors || 0),
      panels,
      m10: frames * 2 * B.m10.colTop + sides * 2 * B.m10.braceEnd + rears * 2 * B.m10.braceEnd + lines * frames * B.m10.purlinOnRafter,
      m8: panels * B.m8.panel + (z.purlin.length - 1) * lines * B.m8.purlinJoint,
      concrete: cv.h > 0 ? (2 * frames * cv.l * cv.w * cv.h) / 1e9 : 0,
      spare: z.spareFrames || 0,
    };
    if (each) for (const b of braced) out.rear[b.rear] = (out.rear[b.rear] || 0) + each;
    for (const len of z.purlin) out.purlins[len] = (out.purlins[len] || 0) + lines;
    return out;
  }
  function bomSum(list) {
    const out = { columns: {}, rafters: 0, purlins: {}, side: 0, rear: {}, plates: 0, blocks: 0, anchors: 0, panels: 0, m10: 0, m8: 0, concrete: 0, spare: 0 };
    for (const b of list) for (const k of Object.keys(out)) {
      if (typeof out[k] === 'number') out[k] += b[k] || 0;
      else for (const [len, n] of Object.entries(b[k] || {})) out[k][len] = (out[k][len] || 0) + n;
    }
    return out;
  }

  /* The ways to carry n panels, the one to try first at the top:
     [{ tables: [keys of the tables], sets: [the sets they are made of], joined, slots, spare }].
     6.16.0: the fewest empty places first, then the fewest tables (the sets joined into one, up to 20 panels), then the
     fewest sets, sets of one size, the fewest frames. Until then the sets whose names added up to the kW came first: 8 kW
     of 620 W stood on two 4 kW sets with three places empty; now its 13 panels go on a 14-panel table, an 8 and a 6-panel
     set joined. As he had it for 6 kW on 6 Dec: ten panels on the 10-panel set, not on two 6-panel ones. */
  function options(kit, setKey, pw, n, kw, maxTables) {
    const T = tablesOf(kit, setKey, pw);
    if (!T.length || !(n > 0) || n === Infinity) return [];
    const small = T[0].slots, big = T.slice().reverse(), out = [], seen = new Set();
    const cap = Math.min(maxTables || 6, Math.ceil(n / big[0].slots) + 3);
    const push = (tables, total) => {
      const id = tables.join(',');
      if (seen.has(id)) return;
      seen.add(id);
      const sets = [].concat(...tables.map(partsOf));
      out.push({ tables, sizes: tables, sets, joined: tables.length === 1 && sets.length > 1, slots: total, spare: total - n, frames: tables.reduce((a, k) => a + framesOf(sizeOf(kit, k)), 0) });
    };
    // one table, by each of the sets it can be made of
    for (const t of big) if (t.slots >= n && t.slots - n < small) for (const k of t.ways) push([k], slots(kit, k, pw));
    // two tables and more, each by the sets it is made of first
    const walk = (i, list, total) => {
      if (total >= n) { if (total - n < small && list.length > 1) push(list.slice(), total); return; }
      if (list.length >= cap) return;
      for (let j = i; j < big.length; j++) { list.push(big[j].key); walk(j, list, total + big[j].slots); list.pop(); }
    };
    walk(0, [], 0);
    const kinds = (o) => new Set(o.sets).size, eights = (o) => o.sets.filter((k) => k === '2x4').length;
    out.sort((a, b) => a.spare - b.spare || a.tables.length - b.tables.length || a.sets.length - b.sets.length || kinds(a) - kinds(b) || a.frames - b.frames || eights(b) - eights(a));
    return out;
  }
  /* the same ways as separate sets, no table joined: [{ sizes, slots, spare }] */
  const mixes = (kit, setKey, pw, n, maxTables) => options(kit, setKey, pw, n, null, maxTables).filter((o) => o.tables.every((k) => partsOf(k).length === 1)).map((o) => ({ sizes: o.tables, slots: o.slots, spare: o.spare }));

  RP.kit = { PANELS, LOOKS, lookOf, KIT, CIVIL, ADJUST, adjust, groups, panelById, lineOf, across, slots, carried, geom, members, bom, bomSum, mixes, options, tablesOf, sizeOf, partsOf, baysOf, joinKey, kwOf, setSizes, setName, setsWords, panelsOfKey, leadOf, framesOf, mixedKey, JOINTS, jointOf, MAX_COLS, SHARE };
  if (typeof module !== 'undefined' && module.exports) module.exports = RP.kit;
})(typeof globalThis !== 'undefined' ? globalThis : this);

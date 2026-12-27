/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved.
   Developed by Shravan Chaudhary for ST Green Energy, Agra. Proprietary software:
   not for copying or redistribution without his written permission. */
/* 6.13.0: structure types (Bharat, 10 Dec 2026, 21:03 and 21:36: "categorization of the structure ... we are
   working with only prefab ... names for these structure like for now we have 150mm hot dip and 160mm zam";
   "build this one now").
   Category: prefabricated kits, bought in sets from a supplier, every piece cut and punched at the factory.
   A structure type is one product of one supplier in one coating, named (6.18.0) by the supplier, the height of
   its columns in feet and the coating: ASK 6 × 8 ft · HDG, ASK 6 × 8 ft · ZAM (to 6.17.5 by the depth of its
   column section: ASK 150 Hot dip, ASK 160 ZAM). It holds its parts (each a profile with its sizes
   and its coating), how it is built, its frame, its sets and how the panels are fixed. A type is Ready when
   every check passes; a Draft is not offered in plans. The types live in Company settings (S.types); a plan keeps
   a copy of its type as its kit (plan.solar.kit, made by toKit), as it kept the kit before, so a type changed
   later changes no plan by itself.
   His two types: the numbers of ASK's drawings (2P side view 1800-2400 of 5 Dec 2026, the 2x4 and 2x5 top
   views) and the two purchase invoices, as read on 5 Dec, with his word on the 9 and 10 Dec. What is not on
   them is marked in the notes and kept in the open points of the handover. */
(function (root) {
  const RP = root.RP || (root.RP = {});
  const PF = RP.prof, K = RP.kit;
  const clone = (x) => JSON.parse(JSON.stringify(x));

  const COATS = {
    hdg: { label: 'Hot dip galvanised', short: 'Hot dip', abbr: 'HDG', doc: 'hot-dip galvanised' },
    zam: { label: 'ZAM (zinc, aluminium, magnesium)', short: 'ZAM', abbr: 'ZAM', doc: 'ZAM coated' },
    galvalume: { label: 'Galvalume', short: 'Galvalume', abbr: 'Galvalume', doc: 'galvalume' },
    pregi: { label: 'Pre-galvanised', short: 'Pre-GI', abbr: 'Pre-GI', doc: 'pre-galvanised' },
    alu: { label: 'Aluminium', short: 'Aluminium', abbr: 'Aluminium', doc: 'aluminium' },
    paint: { label: 'Painted mild steel', short: 'Painted', abbr: 'Painted', doc: 'painted mild steel' },
  };
  /* 6.18.0 (the eleventh paper, section 2; Bharat, 23 Dec: "the ask structure is already raised we only have 6x8
     height ... why isn't the ask 6x8??"): a structure is named as the trade asks for it, its height first: the front
     column by the rear column in feet, then the coating: ASK 6 × 8 ft · HDG. Three groups: Elevated (the front column
     1.5 m and more), Low, Site-cut. Availability on each type, on each site-cut size and on the column extension:
     In stock, To order, Not offered. A plan offers what is in stock and, tagged, what is to order */
  const GROUPS = { elevated: 'Elevated', low: 'Low', sitecut: 'Site-cut' };
  const ELEVATED = 1500;
  const STOCK = { stock: 'In stock', order: 'To order', none: 'Not offered' };
  /* the parts of a frame and a set: what each is, the profiles it may be */
  const PARTS = {
    column: { label: 'Column', what: 'The upright parts of a frame, front and rear', kinds: ['lipc', 'c', 'shs', 'rhs', 'strut', 'angle'] },
    rafter: { label: 'Rafter', what: 'On the two columns, up the slope', kinds: ['lipc', 'c', 'rhs', 'shs', 'strut'] },
    purlin: { label: 'Purlin', what: 'Along the table, on the rafters. The panels are fixed on it', kinds: ['hat', 'lipc', 'c', 'strut', 'z', 'rhs'] },
    side: { label: 'Side bracing', what: 'In each frame, from the rear column to the rafter', kinds: ['angle', 'lipc', 'c'] },
    rear: { label: 'Rear bracing', what: 'Between the rear columns, in each bay', kinds: ['lipc', 'c', 'angle'] },
  };
  const FROM = { drawing: "Supplier's drawing", invoice: 'Purchase invoice', measured: 'Measured on the parts', datasheet: "Supplier's datasheet" };
  const SEAT = { side: 'Bolted to the side of the column tops', cap: 'On a cap plate on the column tops' };
  const FIX = { bolts: 'Bolts through the panel frame', clamps: 'Mid and end clamps' };
  const SIDE = { angle: 'Angle', lipc: 'Lipped C channel', c: 'Plain C channel', none: 'None' };
  const REAR = { one: 'One diagonal a bay', cross: 'Cross (X) in each bay', none: 'None' };
  const FOOT = { roof: 'Anchored plate in a civil block', pedestal: 'Anchored plate on a civil pedestal' };
  const ANCHOR = { chemical: 'Chemical anchors', expansion: 'Expansion anchors', jbolt: 'J bolts cast in the block' };
  /* 7.0.0: how the structure is held on the roof, in the words of the customer's page ("Anchoring: Chemical anchoring"); '' where the type stands on no anchors */
  const ANCHORING = { chemical: 'Chemical anchoring', expansion: 'Expansion anchors', jbolt: 'J bolts cast in the block' };

  /* his hot dip type. Letters of the notes: P printed on the drawing, M measured on the drawing, PI the
     invoice, B his word, D worked out, A assumed */
  const ASK_HDG = {
    id: 'ask-150-hdg', cat: 'prefab', supplier: 'ASK Solar Structures', short: 'ASK', coat: 'hdg', name: 'ASK 6 × 8 ft · HDG', named: false, stock: 'stock',
    source: { from: 'drawing', date: '2026-12-05', note: 'Supplier drawings: 2P side view 1800-2400, 2x4 and 2x5 top views. Invoices of the hot dip and the ZAM kit' },
    build: { seat: 'side', fix: 'bolts', side: 'angle', rear: 'one', foot: 'roof', lines: 'one' },
    parts: {
      column: { kind: 'lipc', d: { D: 150, B: 60, C: 15, t: 2 }, coat: 'hdg', note: 'Supplier side view: C-150x60x15x2mm. Invoice: 150x60x2. Lipped section, confirmed by the owner on 10 Dec 2026.' },
      rafter: { kind: 'lipc', d: { D: 75, B: 40, C: 15, t: 2 }, coat: 'hdg', note: 'Supplier side view: C-75x40x15x2mm, 4,000 long.' },
      purlin: { kind: 'hat', d: { H: 70, A: 40, B: 56, F: 20, L: 6, lip: 'up', t: 0.9 }, coat: 'galvalume', note: 'Supplier side view: 70HAT-40x20x06, 0.6 thick; 0.9 confirmed by the owner. Lips turned up, as on the photo of 10 Dec 2026. Bottom width, 56, read from that photo: to be measured.' },
      side: { kind: 'angle', d: { A: 32, B: 32, t: 3 }, coat: 'hdg', note: 'Supplier side view: A-32x32x3mm.' },
      rear: { kind: 'lipc', d: { D: 75, B: 40, C: 15, t: 1.6 }, coat: 'zam', note: 'Invoice: C 75x40x15x1.6 ZAM.' },
    },
    lines: null,                                     // each purlin line its own part, when build.lines is 'each'
    plate: { l: 200, w: 200, t: 5, coat: 'hdg', note: 'Supplier side view: Flat-200x200x5mm.' },
    anchors: { n: 4, kind: 'chemical', note: 'Chemical anchors, confirmed by the owner. Four a plate: assumed.' },
    bolts: { frame: 'M10 × 20', panel: 'M8 × 20', grade: 'SS 304', m10: { colTop: 2, braceEnd: 1, purlinOnRafter: 2 }, m8: { panel: 4, purlinJoint: 4 } },
    frame: { colFront: 1800, colBack: 2400, A: 2732, D: 600, seat: 15, rafter: 4000, E: [100, 1500, 2500, 3900], side: { colDown: 700, rafterBack: 700 }, rearTop: 200, rearHole: 25 },
    sets: {
      // 6.14.2 (Bharat, 11 Dec, 18:53: "switch it on we can install 4 panels plant too"): offered, not on trial
      '2x2': { label: '4-panel', kw: 2, J: [2320], purlin: [2470], rear: 2575, offered: true, note: 'One bay of the 8-panel set, one purlin of 2,470 a line on a single span. Not on the supplier drawings: confirmed by the owner on 11 Dec 2026.' },
      '2x3': { label: '6-panel', kw: 3, J: [2180], purlin: [3630], rear: 2440, offered: true, note: 'Purlin 3,630 and rear bracing 2,440 from the invoice; the bay calculated from them.' },
      '2x4': { label: '8-panel', kw: 4, J: [2320, 2320], purlin: [2470, 2470], rear: 2575, joint: 'lap', offered: true, note: 'Supplier 2x4 top view: bays 2,320, purlins 2,470 lapped 150 over the middle frame, 75 past the end frames.' },
      '2x5': { label: '10-panel', kw: 5, J: [2250, 2250], purlin: [3050, 3050], rear: 2500, joint: 'lap', offered: true, note: 'Supplier 2x5 top view: bays 2,250, purlins 3,050 lapped 150 over the middle frame, 725 past the end frames.' },
    },
    lap: 150,                                        // two purlins over the middle frame, and at the joint of two sets (B)
    gap: 25,                                         // panels side by side (P)
    // 6.13.0 (Bharat, 21:41: "in 4kw purlin on the overlapping holes it has the plates holes on both side but for
    // 5kw purlin only one side"): the purlins come punched for the panel fixing bolts, for panels of one width
    holes: { punched: true, panelW: 1134, from: 15, note: 'Punched for panels 1,134 wide, as on the supplier top views. First hole 15 in from the side of a panel: assumed, to be measured on a purlin.' },
    // 6.14.2 (sixth paper, 2.3): where each number comes from, by its path; the most exact path wins, then its
    // parents, then '*'. From the notes above: his to confirm
    src: { '*': 'drawing', 'parts.purlin.d.t': 'word', 'parts.purlin.d.B': 'photo', 'parts.purlin.d.lip': 'photo', 'parts.rear': 'invoice', 'sets.2x3': 'invoice', 'sets.2x3.J': 'assumed', 'sets.2x2': 'assumed', 'anchors.n': 'assumed', 'anchors.kind': 'word', 'holes.from': 'assumed' },
  };
  const ASK_ZAM = Object.assign(clone(ASK_HDG), {
    id: 'ask-160-zam', coat: 'zam', name: 'ASK 6 × 8 ft · ZAM',
    source: { from: 'invoice', date: '2026-12-05', note: 'Invoice of the ZAM kit. The frame as the hot dip kit, on the same holes: confirmed by the owner.' },
  });
  ASK_ZAM.parts.column = { kind: 'c', d: { D: 160, B: 60, t: 2 }, coat: 'zam', note: 'Invoice: 160x60x2, no lip.' };
  ASK_ZAM.parts.rafter = { kind: 'lipc', d: { D: 75, B: 40, C: 15, t: 1.6 }, coat: 'zam', note: 'Invoice: C 75x40x15x1.6 ZAM.' };
  // 6.14.2 (Bharat, 11 Dec, 21:40: "2.yes"): the 4-panel table in ZAM too, with the hot dip's numbers
  ASK_ZAM.sets['2x2'].note = 'As the hot dip set. The 4-panel table in ZAM: confirmed by the owner on 11 Dec 2026, not on the supplier drawings.';
  ASK_ZAM.sets['2x4'].note = 'As the hot dip set. The 8-panel set in ZAM: confirmed by the owner on 9 Dec 2026.';
  Object.assign(ASK_ZAM.src, { 'parts.column': 'invoice', 'parts.rafter': 'invoice', frame: 'word', 'sets.2x4': 'word' });
  const DEFAULTS = [ASK_HDG, ASK_ZAM];

  /* ---------- reading a type ---------- */
  const partOf = (type, key, line) => (key === 'purlin' && type.build && type.build.lines === 'each' && type.lines && type.lines[line]) || type.parts[key];
  /* the depth of a part along the frame (a column: along the rafter's run; a rafter: square to the slope) and its
     width across the frame */
  const depthOf = (p) => (!p ? 0 : p.kind === 'rhs' ? p.d.H : p.kind === 'shs' ? p.d.A : p.kind === 'strut' ? p.d.W : p.kind === 'angle' ? p.d.A : p.d.D);
  const widthOf = (p) => (!p ? 0 : p.kind === 'rhs' ? p.d.W : p.kind === 'shs' ? p.d.A : p.kind === 'strut' ? p.d.H : p.d.B);
  const coatShort = (k) => (COATS[k] || COATS.hdg).short;
  const coatAbbr = (k) => (COATS[k] || COATS.hdg).abbr;
  /* a column height as the trade says it: to the half foot (1,800 is 6, 2,400 is 8, 2,286 is 7½) */
  const ftHalf = (mm) => { const v = Math.round((mm / 304.8) * 2) / 2; return v % 1 ? Math.floor(v) + '½' : String(v); };
  const heightText = (front, back) => (front > 0 && back > 0 ? ftHalf(front) + ' × ' + ftHalf(back) + ' ft' : '');
  const shortOf = (t) => t.short || (t.supplier || '').split(/\s+/)[0] || 'Kit';
  /* the product a type is one coating of: the supplier and the height, "ASK 6 × 8 ft" */
  const productOf = (t) => [shortOf(t), heightText(t.frame && t.frame.colFront, t.frame && t.frame.colBack)].filter(Boolean).join(' ');
  const madeName = (t) => productOf(t) + ' · ' + coatAbbr(t.coat);
  const nameOf = (t) => (t.named && t.name ? t.name : madeName(t));
  /* the name a type had before 6.18.0: the supplier, the depth of its column section, the coating */
  const oldName = (short, colW, coat) => [short, Math.round(colW || 0), coatShort(coat)].filter(Boolean).join(' ');
  const groupOf = (front) => (front >= ELEVATED ? 'elevated' : 'low');
  const stockOf = (t) => (t && STOCK[t.stock] ? t.stock : 'stock');
  const columnsText = (front, back) => 'Columns ' + Math.round(front).toLocaleString('en-IN') + ' / ' + Math.round(back).toLocaleString('en-IN') + ' mm';
  /* a site-cut structure by its two heights, and the five sizes with their availability (Company settings, S.siteCut) */
  const siteName = (st) => ['Site-cut', heightText(st && st.front, st && st.back)].filter(Boolean).join(' ');
  const siteStock = (S, key) => { const v = S && S.siteCut && S.siteCut[key]; return STOCK[v] ? v : 'none'; };
  const extStock = (S) => (S && STOCK[S.colExt] ? S.colExt : 'order');
  /* the types as a list shows them: by group, then by height, then by product, the coatings of one product together.
     [{ group, key, name, front, back, types: [type] }] */
  function products(S, only) {
    const out = [];
    for (const t of list(S)) {
      if (only && !only(t)) continue;
      // a type with a name of its own is a row of its own
      const f = t.frame || {}, named = !!(t.named && t.name), name = named ? t.name : productOf(t), group = groupOf(f.colFront || 0);
      let p = named ? null : out.find((x) => !x.named && x.name === name && x.group === group);
      if (!p) out.push((p = { group, key: named ? 'type:' + t.id : group + ':' + name, name, named, front: f.colFront || 0, back: f.colBack || 0, types: [] }));
      p.types.push(t);
    }
    const go = Object.keys(GROUPS);
    return out.sort((a, b) => go.indexOf(a.group) - go.indexOf(b.group) || a.front - b.front || a.back - b.back || a.name.localeCompare(b.name));
  }
  const sortSets = (t) => Object.keys(t.sets || {}).sort((a, b) => (t.sets[a].kw || 0) - (t.sets[b].kw || 0) || a.localeCompare(b));
  const offered = (t) => sortSets(t).filter((k) => t.sets[k].offered);
  const setText = (t) => { const on = offered(t), trial = sortSets(t).filter((k) => !t.sets[k].offered && t.sets[k].trial); return (on.length ? 'Tables of ' + on.map((k) => String(K.panelsOfKey(k) || t.sets[k].label)).join(', ') + ' panels' : 'No table offered') + (trial.length ? ' · ' + trial.map((k) => K.setName(k, { short: true })).join(', ') + ' on trial' : ''); };

  /* the kit the engine reads (RP.kit), from a type: the frame, the sizes and the one set of this type, as the
     kit has always had them, with the parts and how it is built for the 3D, the PDF and the parts list */
  function toKit(type) {
    const t = type, f = t.frame, col = t.parts.column, raf = t.parts.rafter, pur = partOf(t, 'purlin', 0);
    const hatH = PF.height(pur.kind, pur.d);
    const sizes = {};
    for (const k of sortSets(t)) {
      const z = t.sets[k], jt = K.jointOf(z), line = z.purlin.reduce((a, b) => a + b, 0) - (jt === 'lap' ? (z.purlin.length - 1) * t.lap : 0), span = z.J.reduce((a, b) => a + b, 0);
      sizes[k] = { label: z.label, kw: z.kw, J: z.J.slice(), K: Math.round((line - span) / 2), purlin: z.purlin.slice(), rear: z.rear, joint: jt };
      if (z.trial) sizes[k].ask = true;
    }
    const set = { label: nameOf(t), sizes: offered(t), column: PF.code(col.kind, col.d) + ' ' + coatShort(col.coat).toLowerCase(), rafter: PF.code(raf.kind, raf.d) + ' ' + coatShort(raf.coat).toLowerCase(),
      side: t.build.side === 'none' ? 'none' : coatShort(t.parts.side.coat).toLowerCase(), rear: t.build.rear === 'none' ? 'none' : PF.code(t.parts.rear.kind, t.parts.rear.d) + ' ' + coatShort(t.parts.rear.coat), purlin: PF.code(pur.kind, pur.d) + ', ' + coatShort(pur.coat).toLowerCase() };
    return {
      id: t.id, label: nameOf(t), source: t.supplier + (t.source && t.source.date ? ', ' + t.source.date : ''),
      type: { id: t.id, name: nameOf(t), supplier: t.supplier, coat: t.coat, cat: t.cat || 'prefab', named: !!t.named, short: shortOf(t) },
      frame: {
        colFront: f.colFront, colBack: f.colBack, colW: depthOf(col), colD: widthOf(col),
        rafter: f.rafter, rafterDeep: depthOf(raf), rafterW: widthOf(raf),
        A: f.A, D: f.D, seat: f.seat, E: f.E.slice(),
        hat: { h: hatH, top: pur.kind === 'hat' ? pur.d.A : PF.width(pur.kind, pur.d), flange: pur.kind === 'hat' ? pur.d.F : 0, lip: pur.d.L || pur.d.C || 0, t: pur.d.t, foot: pur.kind === 'hat' ? pur.d.B || pur.d.A : 0 },
        side: { sec: t.build.side === 'none' ? 'none' : PF.code(t.parts.side.kind, t.parts.side.d), colDown: f.side.colDown, rafterBack: f.side.rafterBack },
        plate: [t.plate.l, t.plate.w, t.plate.t],
      },
      panelGapX: t.gap, lap: t.lap, rearTop: f.rearTop, rearHole: f.rearHole, anchors: t.anchors.n,
      sizes, sets: { [t.coat]: set },
      bolts: clone(t.bolts.m10 && t.bolts.m8 ? { m10: t.bolts.m10, m8: t.bolts.m8 } : ASK_HDG.bolts),
      // 6.13.0: what the 3D, the PDF and the parts list read
      seat: t.build.seat, fix: t.build.fix, sideKind: t.build.side, rearKind: t.build.rear, foot: t.build.foot,
      parts: Object.assign(clone(t.parts), { lines: t.build.lines === 'each' && t.lines ? clone(t.lines) : null, plate: clone(t.plate), anchors: clone(t.anchors), bolts: clone(t.bolts) }),
      holes: clone(t.holes || { punched: false }),
    };
  }

  /* settings kept before 6.13.0 hold one kit with the two steels: his two types take its numbers, so a
     number changed in Company settings before is kept */
  function fromKit(kit) {
    const out = DEFAULTS.map(clone);
    if (!kit || !kit.frame) return out;
    const f = kit.frame;
    for (const t of out) {
      Object.assign(t.frame, { colFront: f.colFront, colBack: f.colBack, A: f.A, D: f.D, seat: f.seat, rafter: f.rafter, E: (f.E || t.frame.E).slice(),
        side: { colDown: (f.side || {}).colDown != null ? f.side.colDown : 700, rafterBack: (f.side || {}).rafterBack != null ? f.side.rafterBack : 700 },
        rearTop: kit.rearTop != null ? kit.rearTop : 200, rearHole: kit.rearHole != null ? kit.rearHole : 25 });
      if (kit.lap != null) t.lap = kit.lap;
      if (kit.panelGapX != null) t.gap = kit.panelGapX;
      if (kit.anchors != null) t.anchors.n = kit.anchors;
      if (Array.isArray(f.plate)) Object.assign(t.plate, { l: f.plate[0], w: f.plate[1], t: f.plate[2] });
      if (f.hat) Object.assign(t.parts.purlin.d, { H: f.hat.h, A: f.hat.top, F: f.hat.flange, L: f.hat.lip, t: f.hat.t });
      if (f.rafterDeep && f.rafterDeep !== 75) t.parts.rafter.d.D = f.rafterDeep;
      if (kit.bolts) Object.assign(t.bolts, { m10: clone(kit.bolts.m10), m8: clone(kit.bolts.m8) });
      const setKey = t.coat, list = (kit.sets && kit.sets[setKey] && kit.sets[setKey].sizes) || [];
      const sets = {};
      for (const k of Object.keys(kit.sizes || {})) {
        const z = kit.sizes[k], had = t.sets[k] || {};
        const on = list.includes(k) || (!z.ask && K.KIT.sets[setKey] && K.KIT.sets[setKey].sizes.includes(k));
        if (!on && !had.label && !(setKey === 'hdg' && z.ask)) continue;
        sets[k] = { label: z.label || had.label || k, kw: z.kw || had.kw || RP.kit.kwOf(z) || 0, J: z.J.slice(), purlin: z.purlin.slice(), rear: z.rear, offered: !!on };
        if (z.ask) sets[k].trial = true;
        if (had.note) sets[k].note = had.note;
      }
      if (Object.keys(sets).length) t.sets = sets;
    }
    return out;
  }

  /* ---------- the types in Company settings ---------- */
  const list = (S) => (S && Array.isArray(S.types) && S.types.length ? S.types : DEFAULTS);
  const byId = (S, id) => list(S).find((t) => t.id === id) || null;
  /* the type of new plans: the default when Ready, else the first Ready one, else his hot dip type */
  function defaultType(S) {
    const all = list(S), d = byId(S, S && S.typeId);
    // 6.18.0: a type that is Not offered is not the type of a new plan
    const can = (t) => ready(t, S) && stockOf(t) !== 'none';
    if (d && can(d)) return d;
    return all.find(can) || (d && ready(d, S) ? d : all.find((t) => ready(t, S))) || ASK_HDG;
  }
  const kitFor = (S, id) => toKit((id && byId(S, id)) || defaultType(S));
  /* a free id for a new type */
  function newId(S, base) {
    const b = String(base || 'type').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'type';
    let id = b, n = 2;
    while (byId(S, id)) id = b + '-' + n++;
    return id;
  }

  /* ---------- a plan and its type ---------- */
  /* the parts a kit is drawn with: its own (6.13.0 on), or for a plan made before, his type of its steel with the
     plan's own frame numbers */
  function partsOf(kit, set) {
    if (kit && kit.parts) return kit.parts;
    const t = set === 'zam' ? ASK_ZAM : ASK_HDG, p = Object.assign(clone(t.parts), { lines: null, plate: clone(t.plate), anchors: clone(t.anchors), bolts: clone(t.bolts) });
    const f = kit && kit.frame;
    if (f && f.hat) Object.assign(p.purlin.d, { H: f.hat.h, A: f.hat.top, F: f.hat.flange, L: f.hat.lip, t: f.hat.t });
    if (f && Array.isArray(f.plate)) Object.assign(p.plate, { l: f.plate[0], w: f.plate[1], t: f.plate[2] });
    return p;
  }
  /* how a kit is built: its own, else his */
  const buildOf = (kit) => ({ seat: (kit && kit.seat) || 'side', fix: (kit && kit.fix) || 'bolts', side: (kit && kit.sideKind) || 'angle', rear: (kit && kit.rearKind) || 'one', foot: (kit && kit.foot) || 'roof' });
  /* a plan's structure: { prefab, id, name, supplier, coat, old (made before 6.13.0), type (in Company settings), changed
     (the type in Company settings differs from the plan's copy) } */
  function ofPlan(plan, S) {
    const so = (plan && plan.solar) || {}, st = so.structure || {}, kit = so.kit;
    if (st.kind && st.kind !== 'prefab') return { prefab: false, name: siteName(st), group: groupOf(st.front || 0) };
    let id, name, coat, supplier, old = false;
    if (kit && kit.type) ({ id, coat, supplier } = kit.type);
    else { old = true; id = st.set === 'zam' ? 'ask-160-zam' : 'ask-150-hdg'; coat = st.set === 'zam' ? 'zam' : 'hdg'; supplier = 'ASK Solar Structures'; }
    const info = kitInfo(kit && kit.frame ? kit : K.KIT, st.set);
    name = info.name;
    const type = byId(S, id);
    const changed = !!(type && kit && kit.type && !sameKit(toKit(type), kit));
    const f = (kit && kit.frame) || K.KIT.frame;
    // the group by the height the lowest table stands at; front and back: the kit's own
    return { prefab: true, id, name, coat, supplier, old, type, changed, group: groupOf(Math.min(...standing(plan).map((x) => x.front))), front: f.colFront, back: f.colBack, short: info.short, named: info.named };
  }
  /* 6.20.0 (Bharat, 25 Dec 2026, of the sample whose columns are 900 longer and that was still called 6 × 8 ft:
     "labeling it like that was wrong ... mention the true height"): the columns of a plan's own tables as they stand,
     the kit's with the extension of each table (its own, else the plan's): [{ front, back, extra }], equal ones once;
     before a table is placed, the plan's own */
  function standing(plan) {
    const so = (plan && plan.solar) || {}, st = so.structure || {};
    if (st.kind && st.kind !== 'prefab') return [{ front: st.front || 0, back: st.back || 0, extra: 0 }];
    const f = (so.kit && so.kit.frame) || K.KIT.frame, sys = K.adjust(st.extra), ours = (plan.tables || []).filter((t) => t.ours !== false);
    const ext = ours.length ? ours.map((t) => (t.extra != null ? K.adjust(t.extra) : sys)) : [sys];
    return [...new Set(ext)].map((e) => ({ front: f.colFront + e, back: f.colBack + e, extra: e }));
  }
  /* that height in feet, as the trade says it: "9 × 11 ft"; tables of two heights "6 × 8 ft and 9 × 11 ft" */
  const standText = (plan) => [...new Set(standing(plan).map((x) => heightText(x.front, x.back)).filter(Boolean))].join(' and ');
  /* where the height comes from, when it is not the kit's own: "6 × 8 ft kit, columns +900 mm"; else '' */
  function extText(plan) {
    const all = standing(plan), ext = all.filter((x) => x.extra);
    if (!ext.length) return '';
    const o = all[0];
    return heightText(o.front - o.extra, o.back - o.extra) + ' kit, columns ' + ext.map((x) => RP.units.mmSigned(x.extra)).join(' and ') + ' mm';
  }
  /* the name of a plan's structure at the height it stands: "ASK 9 × 11 ft · HDG"; a name of its own stays */
  function nowName(plan, S) {
    const o = ofPlan(plan, S);
    if (!o.prefab || o.named || !extText(plan)) return o.name;
    return [o.short, standText(plan)].filter(Boolean).join(' ') + ' · ' + coatAbbr(o.coat);
  }
  /* a plan's structure as a document writes it, the mm beside it in the column heights of the same line (his rule):
     "Prefabricated kit, elevated, 6 × 8 ft, hot-dip galvanised". 7.0.0: the customer reads the document: never the supplier's name, nor a name somebody gave the type (it said "ASK
     prefabricated kit" on the cover, in Project details and under the colour coding). team: for the lead in Arka, with it */
  function docText(plan, S, team) {
    const o = ofPlan(plan, S), st = (plan && plan.solar && plan.solar.structure) || {}, ext = extText(plan);
    if (!o.prefab) return 'Site-cut structure, ' + GROUPS[o.group].toLowerCase() + ', ' + heightText(st.front, st.back) + ', ' + (st.steel === 'hdg' ? 'hot-dip galvanised' : 'GI');
    if (team && o.named) return 'Prefabricated kit, ' + o.name + (ext ? ', ' + standText(plan) : '');
    return [team ? o.short + ' prefabricated kit' : 'Prefabricated kit', GROUPS[o.group].toLowerCase(), standText(plan), (COATS[o.coat] || COATS.hdg).doc].filter(Boolean).join(', ');
  }
  /* 6.18.2, build 161 (Bharat, 24 Dec: "in video don't say ask structure say zam or hot dip na with it's height and
     all"): a plan's structure as a client is told it, by its coating and its height, without the supplier:
     "Hot-dip galvanised, elevated, 6 × 8 ft", "ZAM coated, elevated, 6 × 8 ft" */
  /* t: a plan's structure (ofPlan). A prefabricated kit from before the types (6.13) has the four chemical anchors a plate of kit.js */
  function anchoring(t) {
    if (!t || !t.prefab) return '';
    const an = t.type && t.type.anchors;
    return an && !(an.n > 0) ? '' : ANCHORING[an && an.kind] || ANCHORING.chemical;
  }
  function clientText(plan, S) {
    const o = ofPlan(plan, S), st = (plan && plan.solar && plan.solar.structure) || {};
    const cap = (t) => t.charAt(0).toUpperCase() + t.slice(1), grp = (GROUPS[o.group] || '').toLowerCase();
    if (!o.prefab) return [st.steel === 'hdg' ? 'Hot-dip galvanised' : 'GI', grp, heightText(st.front, st.back)].filter(Boolean).join(', ');
    return [cap((COATS[o.coat] || COATS.hdg).doc), grp, standText(plan)].filter(Boolean).join(', ');
  }
  /* the name of a plan's copy of its type (its kit), by today's rule. A copy made before 6.18.0 carries the name of
     that day ("ASK 150 Hot dip"): where that name is the generated one it is made again from the copy's own columns;
     a name someone entered stays. A plan made before 6.13.0 has no type: it is his kit in its steel */
  function kitInfo(kit, set) {
    if (!kit) return { name: '', short: '', named: false };
    const ty = kit.type, f = kit.frame || {}, ht = heightText(f.colFront, f.colBack);
    const made = (short, coat) => ({ name: [short, ht].filter(Boolean).join(' ') + ' · ' + coatAbbr(coat), short, named: false });
    if (!ty) return made('ASK', set === 'zam' ? 'zam' : 'hdg');
    if (ty.named === true) return { name: ty.name, short: ty.short || '', named: true };
    if (ty.named === false) return made(ty.short || (ty.supplier || '').split(/\s+/)[0] || 'Kit', ty.coat);
    const tail = ' ' + oldName('', f.colW, ty.coat), nm = String(ty.name || '');
    return nm.endsWith(tail) ? made(nm.slice(0, -tail.length), ty.coat) : { name: nm, short: '', named: true };
  }
  const kitName = (kit, set) => kitInfo(kit, set).name;
  /* two kits the same in every number that counts */
  // (a kit kept before 6.16.0 marks its 4-panel set `alone`, never joined: no number of it changed)
  // (6.18.0: nor is a name a number: a kit copied before carries the name of that day)
  // (7.0.0: nor is a note)
  const unnoted = (x) => { if (x && typeof x === 'object') { delete x.note; Object.values(x).forEach(unnoted); } return x; };
  const strip = (k) => { const x = unnoted(clone(k || {})); delete x.source; delete x.label; if (x.type) { delete x.type.name; delete x.type.named; delete x.type.short; } for (const z of Object.values(x.sets || {})) delete z.label; for (const z of Object.values(x.sizes || {})) delete z.alone; return JSON.stringify(x); };
  const sameKit = (a, b) => strip(a) === strip(b);
  /* the foot of a plan's columns: its own (Solar, Structure), else its type's */
  const footOf = (plan) => { const so = (plan && plan.solar) || {}; return (so.structure && so.structure.foot) || (so.kit && so.kit.foot) || 'roof'; };

  /* ---------- the checks ---------- */
  /* [{ id, state: 'ok' | 'warn' | 'bad', title, sub, value, go }]: go names the part of the form to open */
  function checks(type, S) {
    const t = type, out = [], f = t.frame, add = (id, state, title, value, sub, go) => out.push({ id, state, title, value: value || '', sub: sub || '', go: go || null });
    // 6.14.2: a type started blank, its numbers typed one by one: what is still to fill comes first
    const miss = missing(t);
    if (miss.frame || miss.distances) add('frame', 'bad', 'Frame dimensions', (FRAME_KEYS.length - miss.frame) + ' of ' + FRAME_KEYS.length + (miss.distances ? ' · frame span not filled' : ''), '', 'frame');
    // the parts
    const keys = ['column', 'rafter', 'purlin'].concat(t.build.side === 'none' ? [] : ['side'], t.build.rear === 'none' ? [] : ['rear']);
    const bad = [];
    for (const k of keys) {
      const p = t.parts[k];
      if (!p || !PF.KINDS[p.kind] || PF.problems(p.kind, p.d).length || !COATS[p.coat]) bad.push(k);
    }
    if (t.build.lines === 'each') for (let i = 0; i < f.E.length; i++) { const p = partOf(t, 'purlin', i); if (!p || PF.problems(p.kind, p.d).length) bad.push('purlin' + (i + 1)); }
    const plateOk = t.plate && t.plate.l >= 50 && t.plate.w >= 50 && t.plate.t >= 2 && t.plate.t <= 40;
    if (!plateOk) bad.push('plate');
    const n = keys.length + 1;
    add('parts', bad.length ? 'bad' : 'ok', 'Sizes and coating of every part', (n - bad.length) + ' of ' + n, bad.length ? 'To fill: ' + bad.map((k) => (PARTS[k] ? PARTS[k].label : k === 'plate' ? 'base plate' : k)).join(', ') : '', bad.length ? 'parts' : null);
    // a type started from the usual sizes, or a part changed to another profile: its numbers to be checked
    const todo = keys.filter((k) => t.parts[k] && t.parts[k].unconfirmed).map((k) => PARTS[k].label).concat(f.unconfirmed ? ['the frame'] : [], sortSets(t).filter((k) => t.sets[k].unconfirmed).map((k) => 'the ' + t.sets[k].label + ' set'));
    if (todo.length) add('confirm', 'warn', "Dimensions checked against the supplier's drawing", todo.length + ' to check', 'To check: ' + todo.join(', '), keys.some((k) => t.parts[k] && t.parts[k].unconfirmed) ? 'parts' : f.unconfirmed ? 'frame' : 'sets');
    if (bad.includes('column') || bad.includes('rafter') || bad.includes('purlin') || miss.frame || miss.distances) return out;
    // the frame
    const th = Math.atan2(f.colBack - f.colFront, f.A), tilt = (th * 180) / Math.PI;
    add('stands', f.colBack > f.colFront && tilt >= 3 && tilt <= 35 && f.A > 300 ? 'ok' : 'bad', 'Rear column taller than the front column', 'Tilt ' + (Math.round(tilt * 10) / 10) + '°', 'Tilt between 3° and 35°', 'frame');
    const past = f.rafter - (f.D + f.A / Math.cos(th));
    add('rafter', past >= 50 ? 'ok' : 'bad', 'Rafter past the rear column', Math.round(past) + ' mm', past < 50 ? 'At least 50 mm, for its bolts' : '', 'frame');
    const ordered = f.E.length === 4 && f.E.every((e, i) => e >= 0 && e <= f.rafter && (!i || e > f.E[i - 1]));
    add('lines', ordered ? 'ok' : 'bad', 'Four purlin lines on the rafter, low to high', f.E.map((e) => Math.round(e)).join(', '), 'Two rows of panels in portrait, two lines each', 'frame');
    if (t.build.side !== 'none') {
      const at = f.D + f.A / Math.cos(th) - f.side.rafterBack;
      add('side', at > 0 && at < f.rafter && f.side.colDown > 0 && f.side.colDown < f.colBack ? 'ok' : 'bad', 'Side bracing on the column and the rafter', Math.round(f.side.colDown) + ' · ' + Math.round(f.side.rafterBack), '', 'frame');
    }
    if (t.build.lines === 'each') {
      const hs = f.E.map((e, i) => { const p = partOf(t, 'purlin', i); return PF.height(p.kind, p.d); });
      add('heights', hs.every((x) => Math.abs(x - hs[0]) < 0.5) ? 'ok' : 'bad', 'Purlin lines of the same height', hs.map((x) => Math.round(x)).join(' · '), 'For panels that lie flat', 'parts');
    }
    if (!ordered) return out;
    // the panels on it
    const kit = toKit(t), panels = (S && S.panels) || K.PANELS;
    const longest = panels.reduce((a, p) => (p.L > a.L ? p : a), panels[0] || { L: 2384, W: 1303, T: 35 });
    const key0 = sortSets(t)[0];
    if (key0) {
      const g = K.geom(kit, key0, { L: longest.L, W: longest.W, T: longest.T || 35 }, K.CIVIL, 0);
      add('rows', g && g.rowGap >= 5 ? 'ok' : 'bad', 'Gap between the two rows of panels', g ? Math.round(g.rowGap) + ' mm apart' : '', 'With the longest panel listed, ' + longest.L.toLocaleString('en-IN'), 'frame');
    }
    // the sets
    const on = offered(t), w = (S && S.panel && S.panel.W) || 1134;
    const places = on.map((k) => K.slots(kit, k, w));
    if (!sortSets(t).length) add('sets', 'bad', 'At least one set', 'None', '', 'sets');
    else add('sets', on.length && places.every((x) => x > 0) ? 'ok' : 'bad', 'Purlins as long as the panels of each set', on.length ? places.join(' · ') + ' slots' : 'No set offered', 'Panels ' + w.toLocaleString('en-IN') + ' wide', 'sets');
    if (t.build.rear !== 'none') {
      const short = [];
      for (const k of sortSets(t)) { const z = t.sets[k], hole = z.rear - 2 * (f.rearHole || 0); z.J.forEach((j) => { if (hole < j) short.push(z.label); }); }
      const lens = sortSets(t).map((k) => t.sets[k].rear);
      add('rear', short.length ? 'bad' : 'ok', 'Rear bracing as long as each bay', lens.length ? Math.min(...lens).toLocaleString('en-IN') + ' to ' + Math.max(...lens).toLocaleString('en-IN') : '', short.length ? 'Shorter than its bay: ' + short.join(', ') : '', 'sets');
    }
    // 6.16.0: the tables made of its sets joined by their purlins, up to 20 panels
    if (on.length) {
      const more = K.tablesOf(kit, t.coat, w).filter((x) => K.partsOf(x.key).length > 1).map((x) => K.panelsOfKey(x.key));
      if (more.length) add('join', 'ok', 'Joined sets, up to 20 panels', more.join(', ') + ' panels', 'Their purlins lap ' + t.lap + ' mm at the joint and are bolted', 'sets');
    }
    for (const k of sortSets(t)) if (t.sets[k].trial) add('trial-' + k, 'warn', t.sets[k].label + ' set on trial', t.sets[k].offered ? 'Offered' : 'Not offered', t.sets[k].note || 'To be confirmed by the supplier', 'sets');
    if (t.holes && t.holes.punched) {
      add('holes', 'ok', 'Purlins punched for the panel bolts', 'Panels ' + t.holes.panelW.toLocaleString('en-IN') + ' wide', 'Other panel widths need holes drilled on site', 'fixing');
      // the holes as measured on a piece: where a panel of that width is bolted with no hole there, said
      const lens = Object.keys(t.holes.measured || {}).filter((k) => (t.holes.measured[k] || []).length);
      if (lens.length) {
        const off = [];
        for (const k of sortSets(t)) { const hl = holesOf(t, k, t.holes.panelW); for (const p of hl.pieces) if (p.measured && p.miss.length && !off.includes(p.len)) off.push(p.len); }
        add('measured', off.length ? 'warn' : 'ok', 'Holes as measured on the purlins', off.length ? 'Not at the panel bolts' : lens.map((k) => Number(k).toLocaleString('en-IN')).join(', ') + ' measured', off.length ? 'Pieces ' + off.map((x) => x.toLocaleString('en-IN')).join(', ') + ': a panel ' + t.holes.panelW.toLocaleString('en-IN') + ' wide needs a hole that was not measured' : 'A hole for each panel bolt', 'sets');
      }
    }
    return out;
  }
  const ready = (type, S) => !!type && checks(type, S).every((c) => c.state !== 'bad');

  /* ---------- 6.14.2: where each number comes from, a blank type, the column distances ---------- */
  /* the sources a number can have (sixth paper, 2.3), with Bharat's own word, which several of ASK's numbers rest on */
  const SRC = { measured: 'Measured', drawing: "Supplier's drawing", invoice: 'Invoice', photo: 'Read from a photo', word: 'Confirmed by the owner', assumed: 'Assumed' };
  const SRC_SHORT = { measured: 'Measured', drawing: 'Drawing', invoice: 'Invoice', photo: 'Photo', word: 'Owner', assumed: 'Assumed' };
  const UNSURE = { photo: true, assumed: true };
  function srcOf(t, path) {
    const m = (t && t.src) || {};
    for (let p = path; p; p = p.lastIndexOf('.') < 0 ? '' : p.slice(0, p.lastIndexOf('.'))) if (m[p]) return m[p];
    return m['*'] || null;
  }
  /* a number marked: the parents keep theirs, so the most exact path is set */
  function setSrc(t, path, k) { t.src = t.src || {}; if (SRC[k]) t.src[path] = k; }
  /* the frame's numbers, as the type's page lists them (the front to back distance is in Column distances) */
  const FRAME_KEYS = ['colFront', 'colBack', 'rafter', 'D', 'seat', 'E.0', 'E.1', 'E.2', 'E.3', 'side.colDown', 'side.rafterBack'];
  const FRAME_NAMES = { colFront: 'front column', colBack: 'rear column', rafter: 'rafter length', D: 'rafter past the front column', seat: 'rafter top above the column top', 'E.0': 'purlin line 1', 'E.1': 'purlin line 2', 'E.2': 'purlin line 3', 'E.3': 'purlin line 4', 'side.colDown': 'side bracing, lower bolt', 'side.rafterBack': 'side bracing, upper bolt' };
  const getPath = (o, path) => path.split('.').reduce((x, k) => (x == null ? x : x[k]), o);
  const typed = (v) => v != null && isFinite(v);
  const steelKeys = (t) => ['column', 'rafter', 'purlin'].concat(t.build.side === 'none' ? [] : ['side'], t.build.rear === 'none' ? [] : ['rear']);
  /* what a type still lacks: the frame's numbers not typed, the front to back distance, the parts without every size,
     the tables. All nothing for a type that can be used */
  function missing(t) {
    const f = t.frame || {}, frame = FRAME_KEYS.filter((k) => (k.startsWith('side.') && t.build.side === 'none' ? false : !typed(getPath(f, k)))).length;
    const steel = steelKeys(t).filter((k) => { const p = t.parts[k]; return !p || !PF.KINDS[p.kind] || PF.KINDS[p.kind].dims.some((L) => !(p.d && p.d[L] > 0) && !(p.kind === 'hat' && L === 'L')); }).length
      + (t.plate && t.plate.l > 0 && t.plate.w > 0 && t.plate.t > 0 ? 0 : 1);
    return { frame, distances: !(f.A > 0), steel, steelOf: steelKeys(t).length + 1, tables: !TY_offered(t).length };
  }
  const TY_offered = (t) => Object.keys(t.sets || {}).filter((k) => t.sets[k].offered);
  /* the line under a type's name: what is still to fill, else the numbers not from a drawing, an invoice, a
     measurement or his word, with where they come from */
  function unsure(t) {
    const out = [], src = (path) => srcOf(t, path);
    const add = (path, what) => { const k = src(path); if (UNSURE[k]) out.push({ path, what, src: k }); };
    for (const key of steelKeys(t)) { const p = t.parts[key]; if (p && PF.KINDS[p.kind]) for (const L of PF.KINDS[p.kind].dims) if (p.d && p.d[L] > 0) add('parts.' + key + '.d.' + L, (PARTS[key] ? PARTS[key].label.toLowerCase() : key) + ' ' + L); }
    for (const k of ['l', 'w', 't']) add('plate.' + k, 'base plate ' + ({ l: 'length', w: 'width', t: 'thickness' })[k]);
    add('anchors.n', 'anchors a plate');
    add('frame.A', 'frame span');
    for (const k of FRAME_KEYS) if (!(k.startsWith('side.') && t.build.side === 'none')) add('frame.' + k, FRAME_NAMES[k]);
    for (const k of sortSets(t)) {
      const z = t.sets[k], name = 'the ' + (z.label || k) + ' table', n0 = out.length;
      z.J.forEach((_, i) => add('sets.' + k + '.J.' + i, name + ', bay spacing' + (z.J.length > 1 ? ' ' + (i + 1) : '')));
      z.purlin.forEach((_, i) => add('sets.' + k + '.purlin.' + i, name + ', purlin' + (z.purlin.length > 1 ? ' ' + (i + 1) : '')));
      if (t.build.rear !== 'none') add('sets.' + k + '.rear', name + ', rear bracing');
      // a table all of whose numbers are of one kind is said once
      const mine = out.slice(n0);
      if (mine.length > 1 && mine.every((x) => x.src === mine[0].src)) out.splice(n0, mine.length, { path: 'sets.' + k, what: name, src: mine[0].src });
    }
    return out;
  }
  function sourceLine(t, S) {
    const m = missing(t);
    if (m.frame || m.distances || m.steel || m.tables) {
      const bits = [];
      if (m.frame) bits.push('frame ' + m.frame + ' of ' + (t.build.side === 'none' ? 9 : FRAME_KEYS.length));
      if (m.distances) bits.push('column spacing');
      if (m.steel) bits.push('steel ' + m.steel + ' of ' + m.steelOf);
      if (m.tables) bits.push('a table offered');
      return { state: 'bad', text: 'To fill: ' + bits.join(', ') + '.' };
    }
    const u = unsure(t);
    if (!u.length) return { state: 'ok', text: 'Complete. Every value from a drawing, an invoice, a measurement or the owner.' };
    return { state: 'warn', text: 'Complete. To measure: ' + u.map((x) => x.what + ' (' + SRC[x.src].toLowerCase() + ')').join(', ') + '.' };
  }
  /* a type with no numbers, for another kit than ASK's (Bharat, 11 Dec, 21:40: "if i hand out ths app to someone else
     with their structure"): every size and length empty, its parts of the usual profiles; not offered until filled */
  function blank(S) {
    const t = {
      id: newId(S, 'new type'), cat: 'prefab', supplier: '', short: '', coat: 'hdg', name: 'New structure type', named: true, blank: true,
      source: { from: 'drawing', date: '', note: '' },
      build: { seat: 'side', fix: 'bolts', side: 'angle', rear: 'one', foot: 'roof', lines: 'one' },
      parts: { column: { kind: 'lipc', d: {}, coat: 'hdg' }, rafter: { kind: 'lipc', d: {}, coat: 'hdg' }, purlin: { kind: 'hat', d: { lip: 'up' }, coat: 'galvalume' }, side: { kind: 'angle', d: {}, coat: 'hdg' }, rear: { kind: 'lipc', d: {}, coat: 'hdg' } },
      lines: null,
      plate: { l: 0, w: 0, t: 0, coat: 'hdg' },
      anchors: { n: 4, kind: 'chemical' },
      bolts: { frame: 'M10 × 20', panel: 'M8 × 20', grade: 'SS 304', m10: { colTop: 2, braceEnd: 1, purlinOnRafter: 2 }, m8: { panel: 4, purlinJoint: 4 } },
      frame: { colFront: null, colBack: null, A: null, D: null, seat: null, rafter: null, E: [null, null, null, null], side: { colDown: null, rafterBack: null }, rearTop: 200, rearHole: 25 },
      sets: {}, lap: 150, gap: 25, holes: null, src: {},
    };
    return t;
  }
  /* settings kept before 6.14.2 (version 14): his two types offer the 4-panel table, not on trial (Bharat, 11 Dec, 18:53:
     "switch it on we can install 4 panels plant too"; 21:40, "2.yes" for ZAM), and each number says where it comes
     from. A type of his own or a copy keeps what it has. Changes the list given and gives it back */
  function upgrade14(types) {
    for (const t of Array.isArray(types) ? types : []) {
      const d = DEFAULTS.find((x) => x.id === t.id);
      if (!d || !t.sets) continue;
      if (!t.src) t.src = clone(d.src);
      const z = t.sets['2x2'];
      if (!z) t.sets['2x2'] = clone(d.sets['2x2']);
      else if (z.trial) { z.offered = true; delete z.trial; z.note = d.sets['2x2'].note; }
    }
    return types;
  }
  /* settings kept before 6.16.0 (version 15; Bharat, 22 Dec: "we have 4,6 and 10 panels tables ... the most commong is 2x4
     ... these tables are for both zam and hot dip"): his two types offer the four sets, and any of them can be joined with
     the others. The numbers he typed stay as they are; a set deleted comes back with ASK's numbers */
  function upgrade15(types) {
    for (const t of Array.isArray(types) ? types : []) {
      for (const z of Object.values(t.sets || {})) delete z.alone;
      const d = DEFAULTS.find((x) => x.id === t.id);
      if (!d || !t.sets) continue;
      for (const k of Object.keys(d.sets)) {
        if (!t.sets[k]) t.sets[k] = clone(d.sets[k]);
        else { t.sets[k].offered = true; delete t.sets[k].trial; }
      }
    }
    return types;
  }
  /* settings kept before 7.0.0 (version 18): the notes on where a number is from named persons and the supplier's papers in the words of a letter; the notes of his two types, and of the copies made
     of them, take today's words. A note somebody typed stays */
  function upgrade18(types) {
    const old = /\bBharat\b|^ASK's |^The (ZAM )?invoice writes |^The ZAM invoice; /;
    for (const t of Array.isArray(types) ? types : []) {
      const d = DEFAULTS.find((x) => x.id === t.id) || (t.coat === 'zam' ? ASK_ZAM : ASK_HDG);
      const go = (x, y) => { if (!x || typeof x !== 'object') return; if (typeof x.note === 'string' && old.test(x.note)) { if (y && y.note) x.note = y.note; else delete x.note; } for (const k of Object.keys(x)) go(x[k], y && y[k]); };
      go(t, d);
    }
    return types;
  }
  /* the four columns of each bay of a table seen from above (fifth paper, 3.8): front to back is the type's, front to
     front each bay's, back to back the same (the frames stand parallel); the diagonal worked out, and a diagonal
     measured on a built table beside it, agreeing within 5 */
  const DIAG_OK = 5;
  function columns(t, key) {
    const z = t.sets[key];
    if (!z) return null;
    const fb = t.frame.A, meas = Array.isArray(z.diag) ? z.diag : [];
    const bays = z.J.map((j, i) => {
      const d = typed(fb) && typed(j) ? Math.hypot(fb, j) : null, m = meas[i] > 0 ? meas[i] : null;
      return { i, ff: j, bb: j, diag: d, meas: m, off: d != null && m != null ? m - d : null, agrees: d != null && m != null ? Math.abs(m - d) <= DIAG_OK : null };
    });
    return { fb, bays, tilt: typed(fb) && fb > 0 && typed(t.frame.colBack) && typed(t.frame.colFront) ? (Math.atan2(t.frame.colBack - t.frame.colFront, fb) * 180) / Math.PI : null };
  }

  /* ---------- the parts list and the weight ---------- */
  /* what one set needs, and the weight of its steel worked out from the sizes: [{ key, label, code, n, len, kg }] */
  function partsList(type, key, P) {
    const t = type, kit = toKit(t), f = t.frame, z = t.sets[key];
    if (!z) return { rows: [], kg: 0 };
    const frames = z.J.length + 1, bays = z.J.length, pan = P || { L: 2278, W: (t.holes && t.holes.panelW) || 1134, T: 35 };
    const g = K.geom(kit, key, pan, K.CIVIL, 0), rows = [];
    const kgOf = (p, len, n) => (PF.kgm(p.kind, p.d) * len * n) / 1000;
    const row = (k, label, p, n, len) => rows.push({ k, label, code: p ? PF.code(p.kind, p.d) : '', coat: p ? coatShort(p.coat) : '', n, len, kg: p ? kgOf(p, len, n) : 0 });
    row('column', 'Columns, front', t.parts.column, frames, f.colFront);
    row('column', 'Columns, rear', t.parts.column, frames, f.colBack);
    row('rafter', 'Rafters', t.parts.rafter, frames, f.rafter);
    const pieces = {};
    for (const len of z.purlin) pieces[len] = (pieces[len] || 0) + f.E.length;
    for (const [len, n] of Object.entries(pieces)) row('purlin', 'Purlins', partOf(t, 'purlin', 0), n, Number(len));
    if (t.build.side !== 'none' && g) {
      const q = g.at(f.D + f.A / g.cos - f.side.rafterBack, -kit.frame.rafterDeep / 2), len = Math.round(Math.hypot(q[0] - g.vB, q[1] - (g.colTopB - f.side.colDown)));
      row('side', 'Side bracing', t.parts.side, frames, len);
    }
    if (t.build.rear !== 'none') row('rear', 'Rear bracing', t.parts.rear, bays * (t.build.rear === 'cross' ? 2 : 1), z.rear);
    const plateKg = (t.plate.l * t.plate.w * t.plate.t * PF.STEEL) / 1e9;
    rows.push({ k: 'plate', label: 'Base plates', code: t.plate.l + ' × ' + t.plate.w + ' × ' + t.plate.t, coat: coatShort(t.plate.coat), n: 2 * frames, len: 0, kg: plateKg * 2 * frames });
    rows.push({ k: 'anchors', label: (ANCHOR[t.anchors.kind] || 'Anchors'), code: t.anchors.n + ' a plate', n: 2 * frames * t.anchors.n, len: 0, kg: 0 });
    const b = K.bom(kit, key, { panels: 2 * K.across(kit, key, pan.W) });
    rows.push({ k: 'bolts', label: 'Bolts ' + (t.bolts.frame || 'M10'), code: t.bolts.grade || '', n: b.m10, len: 0, kg: 0 });
    rows.push({ k: 'bolts', label: 'Bolts ' + (t.bolts.panel || 'M8'), code: t.bolts.grade || '', n: b.m8, len: 0, kg: 0 });
    return { rows, kg: rows.reduce((a, r) => a + r.kg, 0), frames, bays };
  }
  /* 6.14.2 (sixth paper, 2.3): a table's parts list in one line, as the top of a type's page and the plan's Parts list
     show it: { steel (pieces), kg, plates, anchors, bolts, text } */
  function summary(type, key, P) {
    const r = partsList(type, key, P), n = (k) => r.rows.filter((x) => x.k === k).reduce((a, x) => a + x.n, 0);
    const steel = r.rows.filter((x) => x.len > 0).reduce((a, x) => a + x.n, 0), bolts = n('bolts');
    const z = type.sets[key], name = (z && z.label) || key;
    return { steel, kg: r.kg, plates: n('plate'), anchors: n('anchors'), bolts, text: steel + ' steel parts, ' + Math.round(r.kg).toLocaleString('en-IN') + ' kg, ' + n('plate') + ' base plates, ' + n('anchors') + ' anchors, ' + bolts + ' bolts', name };
  }

  /* ---------- the panel holes of the purlins ---------- */
  /* where the holes of one purlin line of a set fall, along the line from its left end: { line, pieces: [{ a, b, len,
     holes, measured, worked, miss }], rafters: [u], laps: [[a, b]], panels: [u], W (the panel width they are for) }.
     Worked out as the drawings show the set: the panels side by side in the middle of the line, each bolted at its
     two sides. 6.13.0 (Bharat, 22:40: "main measurements we gotta take from distributor ... keep it real accurate"):
     a piece's holes as measured (`holes.measured[length]`, each hole from the end of the piece that laps; a single
     piece from either end) take the place of the worked-out ones; `miss` lists the worked-out panel holes with no
     measured hole within 10 mm (panels of that width would need a hole drilled there) */
  function holesOf(type, key, panelW) {
    const t = type, kit = toKit(t), z = t.sets[key];
    if (!z) return null;
    const W = panelW || (t.holes && t.holes.panelW) || 1134, gap = t.gap, from = (t.holes && t.holes.from) || 15;
    const line = z.purlin.reduce((a, b) => a + b, 0) - (z.purlin.length - 1) * t.lap, span = z.J.reduce((a, b) => a + b, 0);
    const pieces = [], laps = [];
    let a = 0;
    z.purlin.forEach((len, i) => { pieces.push({ a, b: a + len }); if (i) laps.push([a, pieces[i - 1].b]); a += len - t.lap; });
    const us = [(line - span) / 2];
    for (const j of z.J) us.push(us[us.length - 1] + j);
    const ru = (u) => u + (t.build.seat === 'cap' ? 0 : (widthOf(t.parts.column) + widthOf(t.parts.rafter)) / 2);
    const n = K.across(kit, key, W), glass = n * W + Math.max(0, n - 1) * gap, panels = [];
    for (let i = 0; i < n; i++) { const e0 = (line - glass) / 2 + i * (W + gap); panels.push(e0 + from, e0 + W - from); }
    const meas = (t.holes && t.holes.measured) || {};
    pieces.forEach((p, j) => {
      const len = Math.round(p.b - p.a), far = pieces.length > 1 && j === 0;
      const dist = (u) => Math.round(far ? p.b - u : u - p.a), at = (x) => (far ? p.b - x : p.a + x);
      const worked = panels.filter((u) => u > p.a + 0.5 && u < p.b - 0.5);
      const list = Array.isArray(meas[len]) ? meas[len].filter((x) => x >= 0 && x <= len) : [];
      Object.assign(p, { len, end: far ? 'right' : 'left', worked: worked.map(dist).sort((x, y) => x - y) });
      if (list.length) { const holes = list.map(at); Object.assign(p, { holes, measured: true, miss: worked.filter((u) => !holes.some((x) => Math.abs(x - u) <= 10)) }); }
      else Object.assign(p, { holes: worked, measured: false, miss: [] });
    });
    return { line, pieces, laps, frames: us, rafters: us.map(ru), panels, n, W };
  }
  /* the numbers of a piece's holes typed as a supplier writes them: "47, 102, 1206" (spaces, commas or slashes) */
  const readHoles = (text, len) => (String(text || '').match(/\d+(?:\.\d+)?/g) || []).map(Number).filter((x) => x >= 0 && x <= len).sort((x, y) => x - y);

  /* ---------- a type as a file, to move it to another phone ---------- */
  const fileOf = (type) => JSON.stringify({ suryax: 'structure-type', v: 1, made: new Date().toISOString(), type }, null, 1);
  /* a type read from a file, with an id and a name free on this phone; null when it is not one */
  function fromFile(text, S) {
    let o;
    try { o = typeof text === 'string' ? JSON.parse(text) : text; } catch (e) { return null; }
    const t = o && o.suryax === 'structure-type' ? o.type : null;
    if (!t || !t.parts || !t.frame || !t.sets || !t.build) return null;
    const x = clone(t);
    x.id = newId(S, x.id || nameOf(x));
    if (list(S).some((y) => nameOf(y) === nameOf(x))) { x.name = nameOf(x) + ' (from file)'; x.named = true; }
    return x;
  }

  RP.types = { COATS, GROUPS, STOCK, ELEVATED, PARTS, FROM, SEAT, FIX, SIDE, REAR, FOOT, ANCHOR, DEFAULTS, ASK_HDG, ASK_ZAM, partOf, depthOf, widthOf, coatShort, coatAbbr, heightText, shortOf, productOf, oldName, groupOf, stockOf, columnsText, siteName, siteStock, extStock, products, kitName, kitInfo, standing, standText, extText, nowName, docText, clientText, anchoring, madeName, nameOf, sortSets, offered, setText, toKit, fromKit, list, byId, defaultType, kitFor, newId, partsOf, buildOf, ofPlan, sameKit, footOf, checks, ready, partsList, summary, holesOf, readHoles, fileOf, fromFile, clone,
    SRC, SRC_SHORT, UNSURE, srcOf, setSrc, FRAME_KEYS, FRAME_NAMES, missing, unsure, sourceLine, blank, columns, DIAG_OK, upgrade14, upgrade15, upgrade18 };
  if (typeof module !== 'undefined' && module.exports) module.exports = RP.types;
})(typeof globalThis !== 'undefined' ? globalThis : this);

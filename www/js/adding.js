/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved.
   Developed by Shravan Chaudhary for ST Green Energy, Agra. Proprietary software:
   not for copying or redistribution without his written permission. */
/* 7.0.0 (Bharat, 27 Dec 2026: "anyone in our team should be able to build a plan quickly and easily on any Indian roof, in any of our cities"): a plan built in three steps, the
   tray of the Build tab (RP.adding): Roof, On the roof, Surroundings. On a new plan they lead: the next question comes by itself and one filled button ends a step; on a plan that is
   made they are the way to any part of it, the same screens for building and for correcting. The order is that of the walk over the roof and that of the printed form.
   Counted against build 180 on three houses: docs/next/build-process.md.

   An object is chosen, then its place is tapped (the way with the fewest taps and mistakes of five that were tried: tools/dev/process-adding.cjs). A dot stands in every free corner
   for what is built in; a tank or a dish goes onto the staircase headroom at once. Then only the numbers are asked that are not known yet: a thing set in a corner has its
   distances. Its two distances stand on the model and are changed there.

   plan.made = { t (the roof type taken), r, o, a (the steps gone through) }: on a plan begun with these steps; a plan without it is made. plan.used: 'whole', 'part', 'beside'
   (existing panels), 'shared' (a shared terrace). plan.scope 'roof': RP.plan, roof only. */
(function (root) {
  const RP = root.RP, A = RP.app, SC = RP.scene, CAM = RP.cam, PL = RP.plan, G = RP.geo, U = RP.units, K = PL.KINDS;
  const { h, ic, icon, sheet, toast, pick, pad } = RP.ui;
  const AD = (RP.adding = {});
  const st = A.state, B = () => RP.build;
  const plan = () => st.plan, world = () => st.res.W, house = () => st.res && st.res.W.house, home = () => st.res && st.res.W.home;
  const mm = (v) => U.mm(Math.round(v));

  /* ---------- the objects ----------
     Every kind once, in groups. Its name and the words it is also known by stand in the word list (engine/words.js): the screen says one common word everywhere, the search knows the others.
     '@': not an object but a number or a sheet of the roof, found by its name too */
  const GROUPS = [
    ['Rooms and roofs', ['mumty', 'room', 'liftroom', 'part', 'slope', 'shed', 'tattar', 'wall', 'stub', 'duct']],
    ['Water', ['tank', 'stand', 'mtank', 'heater', 'piperun', 'outlet']],
    ['Electrical and air', ['ac', 'cooler', 'dish', 'mast', 'vent']],
    ['Use of the roof', ['dry', 'sit', 'pray', 'pots', 'walk', 'free', 'box']],
    ['Outside of the walls', ['chajja', 'balcony', 'gate2', 'gate1', 'floor']],
    ['Surroundings', ['neighbour', 'tree', 'palm', 'tower', 'powerline', 'pole', 'ohtank', 'hoarding']],
    ['Solar', ['theirs', 'table']],
    ['Roof edge and roof type', ['@par', '@open', '@rail', '@faces', '@concrete', '@brick', '@stone', '@sheet', '@tile', 'slabstone', 'slabbrick']],
  ];
  const kindOf = (kind) => { const pre = PL.PRESETS[kind]; return pre ? K[pre.kind] : kind === 'palm' ? K.tree : /^gate[12]$/.test(kind) ? K.gate : K[kind] || null; };
  // (the metal sheet roof of the house beside the one on posts over a part of the roof)
  const nameOf = (kind) => { const e = RP.words.of(kind); return kind === '@sheet' ? 'Metal sheet roof of the house' : (e && e.w) || (K[kind] && K[kind].label) || kind; };
  AD.nameOf = nameOf; AD.GROUPS = GROUPS;
  // how it lands: built in (against the walls), a floor along a wall, on the outside of a wall, on the ground, a table, or free on the roof
  // (along: an upper floor, and an area of stone or brick slab, along a wall of the roof as deep as is typed)
  const ALONG = new Set(['part', 'slabstone', 'slabbrick']);
  const BUILT = new Set(['mumty', 'room', 'liftroom', 'duct', 'slope']), WALLS = new Set(['chajja', 'balcony', 'gate2', 'gate1']), TABLES = new Set(['theirs', 'table']);
  const NOT_ON_TOP = new Set(['mumty', 'liftroom', 'duct', 'part', 'cooler', 'slope', 'floor']), ON_HEAD = new Set(['tank', 'dish', 'mast']);
  const onGround = (kind) => { const k = kindOf(kind); return !!k && k.group === 'around'; };
  /* the pictures in sight: the seven most used, by the city (docs/next/indian-roofs.md, 1): the words never change */
  const MOST = ['mumty', 'tank', 'duct', 'ac', 'heater', 'room', 'part'];
  const BY_CITY = { bengaluru: ['heater'], kolkata: ['slope'], nagpur: ['slope'], indore: ['shed'], pune: ['shed'], bhopal: ['shed'], ahmedabad: ['shed'], mumbai: ['shed'], surat: ['shed'], jaipur: ['shed'] };
  AD.first = function (p) {
    const c = RP.cities.of(p, A.S) || RP.cities.home(A.S), more = (p.used === 'beside' ? ['theirs'] : []).concat((c && BY_CITY[c.id]) || []);
    const rest = MOST.filter((k) => !more.includes(k)), out = rest.slice(0, 2).concat(more, rest.slice(2));
    return out.slice(0, 7);
  };

  /* ---------- where a plan is ---------- */
  const made = (p) => p.made || null;
  // a new plan on its first way through the steps
  const first = () => { const m = plan() && made(plan()); return !!m && !m.a; };
  const doneStep = (i) => { const m = made(plan()); return !m || !!m[['r', 'o', 'a'][i]]; };
  AD.first1 = first;
  AD.begin = function (p) {
    const m = made(p);
    st.step = !m ? 1 : !m.r ? 0 : !m.o ? 1 : !m.a ? 2 : 1;
    st.bare = null; st.ask = null; st.side = null; st.gapOf = null; st.add = null; st.more = false;
  };
  /* the proposed tables are not drawn while a new plan is built up (they would lie over the places, and they are laid out again with every number: the result comes with the
     end of the third step, or with the Solar tab) nor while a place on the roof is asked for, nor while the required measurements are entered (st.measuring: a headroom behind the tables was marked where nobody could see it) */
  AD.hide = () => !!(plan() && st.tab === 'build' && (first() || st.measuring || (st.mode === 'add' && st.add && !onGround(st.add.kind))));
  const quietly = { keepPanels: true, noFrame: true };
  const go = (n) => { st.step = n; st.ask = null; st.more = false; st.bare = null; if (n === 2) st.side = first() ? nextSide(-1) : null; if (st.sel) st.sel = null; if (st.mode) A.setMode(null); A.sceneSync(); A.redraw(); look(n); };
  AD.go = go;
  /* the view of each step: the roof as it is, from above for the places (64 degrees: a third of the mistakes of the usual view), a little lower for what stands around */
  function look(n, o) {
    if (!SC.ok || !st.res || !house()) return;
    if (n === 0 || n === 3) { RP.views.go({ now: o && o.now }); return; }
    // 4: a place on the ground is asked for: the ground 7 m round the house is in sight. While a place on the roof is asked for, all of the roof that is drawn: of a part of a large roof the headroom and
    // the tanks that shade it stand past that part (from 28 Dec, morning, only the part was in sight, and the far headroom could not be tapped)
    const s = CAM.state(), box = RP.views.box(st.res, n === 4 ? { pad: 7000 } : { walls: 900, rest: n === 1 && st.mode === 'add' });
    if (n === 2) { CAM.go(aroundPose(box, s.yaw), { ms: 420, now: o && o.now }); return; }
    CAM.go(CAM.frame(box, { yaw: s.yaw, pitch: n === 1 ? 1.12 : 1.05, margin: n === 1 ? 0.14 : 0.02 }), { ms: 420, now: o && o.now });
  }
  /* the view of Around. A tall building between the camera and our roof hides what is worked on: when more than half of the roof in use is hidden the view turns, or stands
     steeper, as little as it takes */
  function aroundPose(box, yaw0) {
    const hid = RP.views.hidden(st.res), make = (yaw, pitch) => CAM.frame(box, { yaw, pitch, margin: pitch > 1 ? 0.18 : 0.24 }), now = make(yaw0, 0.92);
    if (hid(now) <= 0.5) return now;
    let best = now, least = Infinity;
    for (const pitch of [0.92, 1.12, 1.3]) for (let k = 0; k < 8; k++) { const turn = (k % 2 ? 1 : -1) * Math.ceil(k / 2) * (Math.PI / 4), p = make(yaw0 + turn, pitch), cost = hid(p) * 3 + Math.abs(turn) * 0.35 + (pitch - 0.92) * 1.2; if (cost < least) { least = cost; best = p; } }
    return best;
  }

  /* the corners of the roof, for a view that shows a number on it: the part we use, where that is what is mapped */
  AD.roofPoints = () => { const H = st.tab === 'build' && house(); return H ? (H.part || H.poly).map((v) => [v[0], v[1], H.top + 600]) : []; };

  /* ---------- the tray ---------- */
  AD.tray = function (t) {
    if (!st.res) return;
    if (st.step == null) AD.begin(plan());
    t.appendChild(head());
    (st.mode === 'add' ? addStep : [roofStep, onStep, aroundStep][st.step])(t);
  };
  function head() {
    const need = AD.required();
    return h('div', { class: 'ad-h' },
      h('div', { class: 'seg', data: { steps: 1 } }, ['Roof', 'On the roof', 'Surroundings'].map((x, i) => h('button', { class: (st.step === i ? 'on' : '') + (made(plan()) && doneStep(i) ? ' dn' : ''), data: { step: i }, 'aria-current': st.step === i ? 'step' : null, onclick: () => go(i) }, made(plan()) && doneStep(i) && st.step !== i && !need ? ic('check', 15) : null, h('span', { text: x })))),
      need ? h('button', { class: 'ad-req', data: { act: 'required' }, 'aria-label': (plan().told ? 'Details by phone: ' : '') + need + (need === 1 ? ' measurement' : ' measurements') + ' required', onclick: () => AD.measure() }, ic(plan().told ? 'phone' : 'ruler', 18), h('b', { class: 'num', text: String(need) })) : null);
  }
  // (with the way on in it, it stays at the foot of the tray however long the step is)
  const foot = (...list) => h('div', { class: 'ad-f' + (list.some((x) => x && x.dataset && x.dataset.next) ? ' stick' : '') }, list.filter(Boolean));
  // where the last step leads: to the panels, or, on a roof that takes none, to the line that says so
  const toPanels = () => (RP.report.roofText(plan(), A.S, st.res) ? 'Done' : 'Next: Panels');
  const next = (text, fn, key) => h('button', { class: 'bt f', data: { next: key || 1 }, text, onclick: fn });
  const title = (text, right) => h('div', { class: 'ad-t' }, h('span', { text }), right || null);
  /* choices side by side: [{ label, on, run, key, pic, sub }] */
  const cells = (list, o) => h('div', { class: 'ad-c' + (o && o.cls ? ' ' + o.cls : ''), data: { ask: 1 } }, list.map((x) => h('button', { class: (x.on ? 'on' : '') + (x.pic ? ' pic' : ''), data: { pick: x.key }, 'aria-pressed': x.on ? 'true' : 'false', onclick: x.run }, x.pic ? h('i', { html: x.pic }) : null, h('span', { text: x.label }))));
  const cell = (label, value, fn, cls, key) => h('button', { class: 'cd' + (cls ? ' ' + cls : ''), data: key ? { cell: key } : {}, onclick: fn }, h('small', { text: label }), h('b', { text: value }));

  /* ---------- 1: the roof ---------- */
  // what of All objects has no picture of its own: its sign; a roof type by its picture
  const SIGN = { theirs: 'panel', table: 'table', '@faces': 'compass', '@par': 'wall', '@open': 'openwall', '@rail': 'railing' }, ROOFPIC = { '@concrete': 'concrete', '@brick': 'brick', '@stone': 'stone', '@sheet': 'sheet', '@tile': 'tile' };
  const roofPic = (k) => '<img src="img/kinds/roof-' + k + '.webp" width="58" height="40" alt="">';   // rendered with the objects: tools/kinds
  const USED = [['whole', 'Whole roof'], ['part', 'A part'], ['beside', 'Existing panels'], ['shared', 'Shared roof']];
  const usedOf = (p) => p.used || (p.scope === 'roof' ? 'part' : 'whole');
  const pitched = (b) => !!PL.ROOFS[PL.roofOf(b)].pitched;
  // 7.0.0: front, right, rear, left, as one sees the house from the road, for a roof of any shape (n, the number of walls, is no longer asked)
  const sideWord = (i) => (home() ? PL.sideWord(home().poly, i) : ['front', 'right', 'rear', 'left'][i % 4]);
  const cap = (t) => t.charAt(0).toUpperCase() + t.slice(1);
  // the word alone, with the number of the wall where two walls look to one side: "right 2"
  const sideTag = (w, i) => PL.wallName(w, i).replace(' wall', '');

  function roofStep(t) {
    const p = plan(), H = house(), m = made(p);
    if (!H) { t.appendChild(foot(next('Add the house', () => { A.change((q) => { const b = PL.makeBlock(q, 'house', [4500, 6000]); b.pts = [[0, 0], [9000, 0], [9000, 12000], [0, 12000]]; q.blocks.unshift(b); }); }))); return; }
    if (st.ask === 'cont') return contTray(t);
    if (st.ask === 'much') return muchTray(t);
    if (m && !m.t) {
      t.appendChild(title('Roof used'));
      t.appendChild(cells(USED.map(([k, l]) => ({ key: k, label: l, on: usedOf(p) === k, run: () => setUsed(k) })), { cls: 'low' }));
      t.appendChild(title('Roof type'));
      t.appendChild(cells(PL.ROOF_KEYS.map((k) => ({ key: k, label: PL.ROOFS[k].label, pic: roofPic(k), run: () => (AREA[k] ? howMuch(k, () => takeType(k), () => takeType('concrete', AREA[k])) : takeType(k)) })), { cls: 'five' }));
      return;
    }
    const line = RP.report.roofText(p, A.S, st.res), type = PL.roofOf(H.b), city = RP.cities.of(p, A.S), own = RP.cities.home(A.S);   // own: a plan made before 7.0.0 is counted for the company's own city
    const nums = numbers();
    t.appendChild(h('div', { class: 'ad-s' + (nums.length > 6 ? ' many four' : nums.length > 4 ? ' many' : ''), data: { row: 'roof' } }, nums.map((x) => h('button', { class: x.usual ? 'usual' : '', data: { strip: x.key }, onclick: () => runRoof(x.key, true) }, h('small', { text: x.label }), h('b', { class: 'num', text: x.value })))));
    if (line) t.appendChild(h('div', { class: 'nt gold ad-n', data: { note: 'roof' } }, h('span', { text: line })));
    t.appendChild(h('div', { class: 'cards', data: { row: 'roofmore' } },
      cell('Roof used', USED.find((x) => x[0] === usedOf(p))[1], usedSheet, '', 'used'), cell('Roof type', PL.ROOFS[type].label, () => typeSheet(), '', 'type'),
      pitched(H.b) ? cell('Slopes', slopeWord(H), () => AD.slopes(H), '', 'slopes') : cell('Shape', shapeWord(H.b), shapeSheet, '', 'shape'), cell('Floors', floorsWord(H.b.floors || 1), floorsSheet, '', 'floors'),
      p.scope === 'roof' && H.cont ? cell('Roof continues', H.cont.map((c, i) => (c ? cap(sideWord(i, H.poly.length)) : '')).filter(Boolean).join(', '), () => ask('cont'), '', 'cont') : null,
      cell('City', city ? city.name : p.site.city || (own || {}).name || 'Not set', () => AD.citySheet(), city || (own && (!p.site.city || (RP.cities.match(p.site.city, A.S) || {}).id === own.id)) ? '' : 'ask1', 'city'),
      cell('Floor height', mm(A.floorH()), () => B().floorHeight(), '', 'floorh'),
      cell('Satellite image', p.picture ? (p.picture.show === false ? 'Hidden' : 'On') : 'Add', () => RP.picture.menu(), '', 'picture'), cell('Trace', 'Buildings', () => RP.picture.startTrace(), '', 'trace')));
    if (first()) t.appendChild(foot(next('Next: On the roof', endRoof, 'on')));
  }
  const ask = (k) => { st.ask = k; A.redraw(); if (k === 'cont') look(2); };
  const floorsWord = (n) => (n === 1 ? 'G' : 'G+' + (n - 1));
  const shapeWord = (b) => { const N = parts(b); return N ? (N.k === 'l' ? 'L-shaped' : 'Slanted') : b.pts.length === 4 ? 'Rectangle' : b.pts.length + ' walls'; };
  function setUsed(k, quiet) {
    A.change((p) => {
      p.used = k;
      const H = PL.houseBlock(p);
      if (k === 'whole') { if (p.scope === 'roof' && !(H && H.cont)) PL.toFullHouse(p, A.S); }
      // before the roof is measured there is nothing to draw the part round; after it the part goes round the tables
      else if (p.scope !== 'roof') { if (p.made && !p.made.r) p.scope = 'roof'; else PL.toRoofOnly(p, A.S); }
      if (k === 'whole' && p.made && !p.made.r) { delete p.scope; if (H) delete H.cont; }
    }, quiet ? { keepPanels: true } : undefined);
  }
  /* the type of the roof: the numbers follow at once; a type without panels of ours says so first, in one line */
  function takeType(k, area) {
    A.change((p) => { const H = PL.houseBlock(p); if (k === 'concrete') delete H.roof; else H.roof = k; p.made.t = 1; }, { keepPanels: true });
    st.area = area || null;      // (an area of stone or brick slab: its wall is asked as soon as the roof has its sizes)
    if (PL.ROOFS[k].panels) runRoof(); else A.redraw();
  }
  /* 7.0.0 (the second improvement round): stone and brick slab, the whole roof or a part of it. Of the whole roof the plan says that no panels are placed; of a part the rest is concrete and carries the columns */
  const AREA = { stone: 'slabstone', brick: 'slabbrick' };
  const howMuch = (k, whole, part) => pick({ title: PL.ROOFS[k].label, options: [
    { label: 'Whole roof', sub: 'No structure available, no panels placed.', value: 0, art: roofPic(k) }, { label: 'A part of the roof', sub: 'Concrete elsewhere: columns on the concrete only.', value: 1, art: '<img src="img/kinds/' + AREA[k] + '.webp" width="58" height="40" alt="">' }], onPick: (v) => (v ? part() : whole()) });
  function usedSheet() { pick({ title: 'Roof used', sub: 'A part: the area in use and the objects that can shade it.', options: USED.map(([k, l]) => ({ label: l, value: k, on: usedOf(plan()) === k })), onPick: (k) => (k === 'whole' && plan().scope === 'roof' && house().cont ? toFull() : (setUsed(k), k !== 'whole' && !house().cont && !plan().use ? ask('cont') : A.redraw())) }); }
  // of our house, or of another building (w: a neighbour, an upper floor, a room)
  function typeSheet(w0) {
    const w = w0 && w0.b ? w0 : house();
    pick({ title: 'Roof type', sub: w.id === house().id ? null : w.label, options: PL.ROOF_KEYS.map((k) => ({ label: PL.ROOFS[k].name, sub: PL.ROOFS[k].panels || !w.own ? null : 'Shade calculated, no panels placed.', value: k, on: PL.roofOf(w.b) === k })),
      onPick: (k) => {
        const put = (to) => A.change((p) => { const b = p.blocks.find((x) => x.id === w.id); if (to === 'concrete') delete b.roof; else b.roof = to; }, w.own ? { placeAgain: true } : { keepPanels: first(), fitAgain: true });
        if (AREA[k] && w.id === house().id) howMuch(k, () => put(k), () => { if (PL.roofOf(w.b) !== 'concrete') put('concrete'); go(1); setTimeout(() => AD.choose(AREA[k]), 60); }); else put(k);
      } });
  }
  AD.roofType = typeSheet;
  function floorsSheet() { pick({ title: 'Floors of the house', sub: 'Buildings around the house are entered from this roof: their shade does not change.', options: [1, 2, 3, 4, 5, 6].map((n) => ({ label: floorsWord(n), value: n, on: house().b.floors === n })), onPick: (n) => B().setBlock(house().id, (x) => { x.floors = n; delete x.h; }, { keepPanels: true }) }); }
  /* the full house from a part: how far the roof goes past each side of it that is no edge */
  function toFull() {
    const H = house(), sides = H.cont.map((c, i) => (c ? i : -1)).filter((i) => i >= 0), past = H.cont.map(() => null), n = H.poly.length;
    B().runOf(sides.map((i) => ({ name: 'Area in use to the roof edge, ' + sideWord(i, n), short: cap(sideWord(i, n)), open: (run) => pad({ run, title: 'To the roof edge, ' + sideWord(i, n), sub: 'From the area in use to the inside face of the parapet.', known: !!(H.contBy && H.contBy[i]), value: Math.round(H.contBy ? H.contBy[i] : 6000), min: 0, max: 100000, onDone: (v) => { past[i] = v; run.then(); } }) })),
      { end: () => { A.change((p) => { PL.toFullHouse(p, A.S, past); p.used = 'whole'; }); look(0); } });
  }

  /* the numbers of the roof: the four of a rectangle; its outline by more numbers where it is an L or slanted */
  // 7.0.0 (the fourth improvement round: the four numbers of an L stood nowhere once they were typed, "Outline, 6 walls", and one wrong one meant all four again): an L and a slanted roof by the numbers they are
  // made of (PL.partsOf)
  const parts = PL.partsOf, HOW = { l: ['wall to wall', 'front to rear', 'Along the front', 'Front to rear'], quad: ['corner to corner', 'corner to corner', 'corner to corner', 'corner to corner', 'Front left corner to rear right corner'] };
  function numbers() {
    const p = plan(), H = house(), b = H.b, m = b.m || {}, pts = G.ccw(b.pts), n = pts.length, part = p.scope === 'roof', f = p.site.faces, len = (i) => G.edge(pts, i).len;
    const side = (i, key, label, name) => ({ key, label, name, i, value: mm(len(i)), usual: !m['e' + i], now: Math.round(len(i)) });
    const out = [], N = parts(b);
    if (N) N.v.forEach((v, i) => { const [key, label, name] = PL.PARTS[N.k][i]; out.push({ key, label, name, num: i, value: mm(v), usual: !N.t[i], now: v }); });
    else if (n === 4) out.push(side(0, 'l', 'Front', part ? 'Front of the area in use' : 'Front of the roof'), side(1, 'w', 'Side', 'Front to rear'));
    else out.push({ key: 'shape', label: 'Outline', name: 'Outline', value: n + ' walls', now: null });
    if (pitched(b)) { const P = PL.pitchOf(H, world()); out.push({ key: 'rise', label: 'Ridge', name: 'Ridge height', value: P ? mm(P.rise) : '...', usual: !(b.pitch && b.pitch.rise), now: P && P.rise }); }
    else out.push({ key: 'par', label: 'Parapet', name: 'Parapet height', value: H.par && !H.par.same ? 'Per wall' : b.par ? mm(b.par.h) : m.par ? 'None' : mm(A.S.parapetH), usual: !m.par, now: b.par ? b.par.h : m.par ? 0 : A.S.parapetH });
    out.push({ key: 'faces', label: 'Facing', name: 'House facing', value: f == null ? '...' : Math.round(f) + '\u00b0', usual: f == null || p.site.facesHow === 'chip', now: f == null ? null : Math.round(f) });
    return out;
  }
  /* one pad after the other, all of them in the strip over the keys. from: the key to begin with; alone: this one only (a number corrected) */
  function runRoof(from, alone) {
    const keys = numbers().map((x) => x.key), start = Math.max(0, from ? keys.indexOf(from) : 0);
    let over = false;
    const open = (at) => {
      if (over) return;
      const list = numbers(), x = list[at], H = house();
      if (!x) return endRun();
      if (x.key === 'shape') { if (alone) shapeSheet(); else open(at + 1); return; }
      const step = (to) => RP.ui.later(() => open(to), 60), then = alone ? () => A.redraw() : () => step(at + 1), nx = list[at + 1];
      const run = alone ? null : { at: at + 1, of: list.length, name: '', next: nx ? nx.label : null, peek: nx ? { name: nx.name, next: (list[at + 2] || {}).label || null, keys: nx.key === 'faces' ? DEGREES : null } : null, then, skip: () => step(at + 1), stop: () => { over = true; A.redraw(); } };
      const strip = () => numbers().map((y, k) => ({ key: y.key, label: y.label, value: y.value, usual: y.usual, on: k === at, go: () => step(k) }));
      const len = (i) => ({ dim: () => B().dims.side(house(), i), min: 500, max: 300000, usual: [2000, 40000], usualName: 'a side of the roof', value: x.now, set: (v) => setLen(i, v) });
      const o = x.num != null ? partOpts(x.num, then) :
        x.i != null ? Object.assign(len(x.i), { title: x.name, hint: (usedOf(plan()) === 'whole' ? '' : 'Area in use, ') + (H.par ? (usedOf(plan()) === 'whole' ? 'Inside the parapet, wall to wall' : 'inside the parapet') : usedOf(plan()) === 'whole' ? 'Edge to edge' : 'to the edge of the roof') }) :
        x.key === 'par' ? { title: x.name, hint: 'Roof surface to its top. 0: no parapet', value: x.now, min: 0, max: 3000, usual: [0, 1800], usualName: 'a parapet height', dim: () => parDim(), set: setPar } :
        x.key === 'rise' ? { dim: () => B().dims.ridge(house()), title: x.name, hint: 'Top of the walls to the ridge', value: x.now, min: 50, max: 8000, set: (v) => B().setBlock(H.id, (y) => { y.pitch = Object.assign({}, y.pitch, { rise: v }); }, { keepPanels: true }) } :
        facesPad(then, step, at, () => { over = false; });
      if (at === 0 && !alone) o.link = shapeLink;
      // 7.0.0 (the first improvement round): one side with a railing or without an edge is set from here; it stood on the card of the house only. The height of the other walls is asked after it
      if (x.key === 'par') o.link = () => ({ text: '', label: 'Per wall \u203a', run: (api) => { B().roofEdge(house(), () => { over = false; const m = house().b.m || {}; if (alone) A.redraw(); else RP.ui.later(() => open(m.par ? at + 1 : at), 60); }); setTimeout(() => api.close(), 0); } });
      // (set keeps a number and stays, for a tap on another cell; onDone goes on after it)
      if (!o.onDone) o.onDone = (v) => { o.set(v); then(); };
      pad(Object.assign({ run, strip, known: !x.usual }, o));
    };
    const endRun = () => { if (!alone) endRoof(); };
    open(start);
  }
  // another shape: at the first number of the outline, whatever its shape is now
  const shapeLink = () => ({ text: '', label: shapeWord(house().b) + ' \u203a', run: (api) => { shapeSheet(); setTimeout(() => api.close(), 0); } });
  AD.runRoof = runRoof;
  function parDim() { const H = house(), v = G.ccw(H.poly)[0], c = CAM.state().pos, q = H.poly.reduce((a, x) => (Math.hypot(x[0] - c[0] * 1000, x[1] + c[2] * 1000) < Math.hypot(a[0] - c[0] * 1000, a[1] + c[2] * 1000) ? x : a), v), hh = (H.par && H.par.h) || A.S.parapetH; return { a: [q[0], q[1], H.top], b: [q[0], q[1], H.top + hh], frame: H.poly.map((x) => [x[0], x[1], H.top]) }; }
  function setLen(i, v) { B().setBlock(house().id, (x, p) => { const old = x.pts.map((q) => q.slice()), rect = PL.isRect(x.pts); x.pts = PL.edgeLenPts(x.pts, i, v); x.m = Object.assign({}, x.m, { ['e' + i]: 1 }, rect ? { ['e' + (i + 2) % 4]: 1 } : {}); PL.followWalls(p, x.id, old); }, first() ? { keepPanels: true } : undefined); }
  /* one of the numbers of an L or of a slanted roof put right: the others stay as they were typed */
  function partOpts(i, then) {
    const N = parts(house().b), now = N.v[i], how = HOW[N.k][i];
    return { title: PL.PARTS[N.k][i][2], hint: i < (N.k === 'l' ? 2 : 4) ? inside(how) : how, dim: () => partDim(i), min: 200, max: 300000, usual: [1000, 40000], usualName: 'a side of the roof', value: now,
      check: (v) => (v == null || !isFinite(v) || v === now ? '' : RP.shapefit.withNumber(G.ccw(house().b.pts), parts(house().b), i, v).why || ''), set: (v) => setPart(i, v), onDone: (v) => { setPart(i, v); then(); } };
  }
  AD.partPad = (i, run) => pad(Object.assign({ run: run && run.then ? run : null, known: !!parts(house().b).t[i] }, partOpts(i, () => { if (run && run.then) RP.ui.later(run.then, 120); })));
  function setPart(i, v) {
    B().setBlock(house().id, (x, p) => {
      const old = G.ccw(x.pts).map((q) => q.slice()), N = parts(x), r = RP.shapefit.withNumber(old, N, i, v);
      if (!r.pts) return;
      const t = N.t.slice(); t[i] = 1; x.pts = r.pts; x.nums = Object.assign({ k: N.k, v: r.v, t }, N.k === 'l' ? { c: N.c } : {}); x.m = Object.assign({}, x.m, PL.partMarks(x.nums, x.pts.length)); PL.followWalls(p, x.id, old);
    }, first() ? { keepPanels: true } : undefined);
  }
  // where each of them lies on the model
  function partDim(i) {
    const H = house(), N = parts(H.b), q = G.ccw(H.b.pts), z = H.top + (H.par ? H.par.h : 0) + 40, frame = H.poly.map((x) => [x[0], x[1], H.top]);
    if (N.k === 'l') return lSpan(N.v, N.c, ['l', 'w', 'cl', 'cw'][i]);
    const a = q[i < 4 ? i : 0], b = q[i < 4 ? (i + 1) % 4 : 2]; return { a: [a[0], a[1], z], b: [b[0], b[1], z], frame };
  }
  function lSpan(v, corner, key) {
    const H = house(), [x0, y0, x1, y1] = G.bbox(H.b.pts), z = H.top + (H.par ? H.par.h : 0) + 40, rx = corner === 1 || corner === 2, fr = corner < 2, xi = rx ? x1 - v[2] : x0 + v[2], yi = fr ? y0 + v[3] : y1 - v[3];
    const [a, b] = key === 'l' ? [[x0, fr ? y1 : y0], [x1, fr ? y1 : y0]] : key === 'w' ? [[rx ? x0 : x1, y0], [rx ? x0 : x1, y1]] : key === 'cl' ? [[xi, yi], [rx ? x1 : x0, yi]] : [[xi, yi], [xi, fr ? y0 : y1]];
    return { a: a.concat(z), b: b.concat(z), frame: H.poly.map((q) => [q[0], q[1], H.top]) };
  }
  function setPar(v) { B().setBlock(house().id, (x) => { const none = ((x.par && x.par.hs) || []).map((q) => (q === 0 ? 0 : null)), rail = x.par && (x.par.ks || []).some((q) => q === 'rail'); if (!v && !rail) x.par = null; else { x.par = Object.assign({ t: A.S.parapetT }, x.par || {}, { h: v }); if (v && none.some((q) => q === 0)) x.par.hs = none; else delete x.par.hs; } x.m = Object.assign({}, x.m, { par: 1 }); }, first() ? { keepPanels: true } : undefined); }
  const DEGREES = (AD.DEGREES = { kind: 'int', unit: '\u00b0', fn: { label: 'Compass', icon: 'compass' } });
  // the facing as one of the numbers still to be measured
  AD.facing = (run) => pad(Object.assign({ run }, facesPad(() => run.then(), () => AD.facing(run), 0, () => {})));
  /* the way the front looks out: degrees typed, or read with the phone, or one of eight directions (rough: it stays to measure) */
  function facesPad(then, step, at, on) {
    const back = () => step(at);
    return { kind: 'int', unit: '\u00b0', title: 'House facing', known: plan().site.faces != null && plan().site.facesHow !== 'chip', dim: frontDim, value: plan().site.faces == null ? null : Math.round(plan().site.faces), min: 0, max: 360,
      hint: '0 north, 90 east, 180 south, 270 west', live: (v) => (v == null ? '' : Math.round(v) + '\u00b0 \u00b7 ' + RP.sun.compass(v % 360)),
      fn: { label: 'Compass', icon: 'compass', run: () => RP.tools.compass({ title: 'House facing', sub: 'Hold the phone flat, away from steel. Point its top edge straight out from the front of the house.', onDone: (v) => { setFaces(v, 'compass'); then(); }, onCancel: back }) },
      // the eight directions, the shadow of the sun, the satellite image
      link: () => ({ text: '', label: 'Other ways \u203a', run: (api) => { B().direction({ then, skip: then, stop: back }); setTimeout(() => { api.close(); on(); }, 0); } }),
      set: (v) => setFaces(v % 360, 'typed'), onDone: (v) => { setFaces(v % 360, 'typed'); then(); } };
  }
  // the front wall and an arrow out of it: the direction that is asked
  function frontDim() { const H = house(), e = G.edge(H.poly, 0), m = [(e.a[0] + e.b[0]) / 2, (e.a[1] + e.b[1]) / 2], z = H.top + (H.par ? H.par.h : 0), at = (d) => [m[0] + e.n[0] * d, m[1] + e.n[1] * d, z]; return { a: at(150), b: at(2100), arrow: true, wall: { a: [e.a[0], e.a[1], z], b: [e.b[0], e.b[1], z] }, frame: H.poly.map((x) => [x[0], x[1], H.top]) }; }
  function setFaces(v, how) { A.change((p) => { PL.setFaces(p, Math.round(v * 10) / 10, A.S); p.site.facesHow = how; }, first() ? { keepPanels: true } : { placeAgain: true }); }
  AD.setFaces = setFaces;

  /* the outline by its numbers (the brief: L-shaped and slanted plots), or drawn wall by wall */
  function shapeSheet() {
    const H = house(), word = shapeWord(H.b), art = (out, taped, more) => '<svg width="46" height="38" viewBox="0 0 46 38" aria-hidden="true"><path class="o" d="' + out + 'z"/>' + (more || '') + '<path class="m" d="' + taped + '"/></svg>';
    pick({ title: 'Roof shape', options: [
      { label: 'Rectangle', sub: 'Front and side', value: 'rect', on: word === 'Rectangle', art: art('M6 5h34v28H6', 'M6 33h34V5') },
      { label: 'L-shaped', sub: 'Front, side and the missing corner', value: 'l', on: word === 'L-shaped', art: art('M6 5h34v16H27v12H6', 'M6 33V5h34M27 33V21h13') },
      { label: 'Slanted', sub: 'Four sides and one diagonal', value: 'quad', on: word === 'Slanted', art: art('M9 7l29-3 3 24-36 5', 'M9 7l29-3 3 24-36 5z', '<path class="d" d="M9 7l32 21"/>') },
      { label: 'Any outline', sub: 'Drawn wall by wall with its lengths', value: 'draw', on: /walls$/.test(word), art: art('M5 8h15V4h21v17h-8v12H12V24H5', 'M5 8h15V4h21v17h-8v12H12V24H5z') }], onPick: (v) => {
      const bb = G.bbox(H.b.pts), l = Math.round(bb[2] - bb[0]), w = Math.round(bb[3] - bb[1]);
      if (v === 'rect') { shape([[0, 0], [l, 0], [l, w], [0, w]], {}); after(); }
      else if (v === 'draw') { A.select({ kind: 'block', id: H.id }); RP.draw.start(H); }
      else if (v === 'l') cornerSheet((c) => lRun(l, w, c)); else quadRun(l, w);
    } });
    const after = () => { if (first()) setTimeout(() => runRoof('l'), 60); };
  }
  function shape(pts, m, nums) {
    B().setBlock(house().id, (x, p) => { if (nums) x.nums = nums; else delete x.nums; const old = x.pts, o = G.bbox(old), q = pts.map((v) => [v[0] + o[0], v[1] + o[1]]); x.pts = G.round(G.ccw(q)); const keep = Object.assign({}, x.m); for (const k of Object.keys(keep)) if (/^e\d$/.test(k)) delete keep[k]; x.m = Object.assign(keep, m); if (x.par) delete x.par.secs; PL.reWall(p, x.id, G.ccw(old)); if (old.length === x.pts.length) PL.followWalls(p, x.id, old); }, first() ? { keepPanels: true } : undefined);
  }
  function cornerSheet(done) {
    const pic = (c) => { const P = RP.shapefit.cutCorner(44, 34, 18, 15, c); return '<svg width="58" height="46" viewBox="-3 -3 50 40"><path d="M' + [[[18, 0], [44, 0], [44, 34], [0, 34], [0, 15], [18, 15]], [[0, 0], [26, 0], [26, 15], [44, 15], [44, 34], [0, 34]], [[0, 0], [44, 0], [44, 19], [26, 19], [26, 34], [0, 34]], [[0, 0], [44, 0], [44, 34], [18, 34], [18, 19], [0, 19]]][c].map((q) => q[0] + ' ' + (34 - q[1])).join('L') + 'Z" fill="#E4DFD6" stroke="#8A8F98" stroke-width="1.6"/></svg>' + (P ? '' : ''); };
    sheet({ title: 'Missing corner', sub: 'View from above, front of the house at the bottom.', content: (api) => h('div', { class: 'ad-c pics', data: { ask: 1 } }, [[3, 'Rear left'], [2, 'Rear right'], [0, 'Front left'], [1, 'Front right']].map(([c, l]) => h('button', { class: 'pic', data: { corner: c }, onclick: () => { api.close(); done(c); } }, h('i', { html: pic(c) }), h('span', { text: l })))) });
  }
  /* numbers that make an outline together: asked one by one with all of them in the strip; the outline follows each */
  function shapeRun(list, draw, done, word) {
    let over = false;
    const roof = pitched(house().b) ? ['rise', 'Ridge'] : ['par', 'Parapet'];
    const open = (at) => {
      if (over) return;
      const x = list[at], step = (k) => RP.ui.later(() => open(k), 60), nx = list[at + 1];
      const then = () => { if (over) return; if (nx) step(at + 1); else done(); };
      pad({ run: { at: at + 1, of: list.length, name: '', next: nx ? nx.label : roof[1], peek: { name: nx ? nx.name : roof[1], cell: nx ? nx.key : roof[0], next: (list[at + 2] || {}).label || (nx ? roof[1] : 'Facing') }, then, skip: then, stop: () => { over = true; A.redraw(); } },
        strip: () => list.map((y, k) => ({ key: y.key, label: y.label, value: mm(y.v), usual: !y.typed, on: k === at, go: () => step(k) })),
        link: at ? null : () => Object.assign(shapeLink(), { label: word + ' \u203a' }), known: !!x.typed, title: x.name, hint: x.hint, value: x.v, min: 200, max: 300000, dim: x.dim ? () => x.dim() : null, check: (v) => { const o = x.v; x.v = v; const r = draw(false); x.v = o; return r || ''; }, set: (v) => { x.v = Math.round(v); x.typed = true; draw(true); }, onDone: (v) => { x.v = Math.round(v); x.typed = true; draw(true); then(); } });
    };
    open(0);
  }
  // where a roof with a parapet is measured
  const inside = (t) => (house().par ? 'Inside the parapet, ' + t : t.charAt(0).toUpperCase() + t.slice(1));
  const last4 = () => runRoof(pitched(house().b) ? 'rise' : 'par');
  function lRun(l, w, corner) {
    const cut = [Math.round(l / 30) * 10, Math.round(w / 30) * 10], v = [['l', 'Front', 'Whole front', l, inside('wall to wall')], ['w', 'Side', 'Whole side', w, inside('front to rear')], ['cl', 'Cut front', 'Missing corner along the front', cut[0], 'Along the front'], ['cw', 'Cut side', 'Missing corner along the side', cut[1], 'Front to rear']].map(([key, label, name, val, hint]) => ({ key, label, name, v: val, hint, dim: () => span(key) }));
    // where each number lies: the whole front and side, the two walls of the missing corner
    const span = (key) => lSpan(v.map((x) => x.v), corner, key);
    const draw = (keep) => { const r = RP.shapefit.cutCorner(v[0].v, v[1].v, v[2].v, v[3].v, corner); if (keep && r.pts) { const N = { k: 'l', c: corner, v: v.map((x) => x.v), t: v.map((x) => (x.typed ? 1 : 0)) }; shape(r.pts, PL.partMarks(N, 6), N); } return r.why; };
    draw(true); shapeRun(v, draw, last4, 'L-shaped');
  }
  function quadRun(l, w) {
    const v = [['f', 'Front', 'Front side', l], ['r', 'Right', 'Right side', w], ['b', 'Rear', 'Rear side', l], ['e', 'Left', 'Left side', w], ['d', 'Diagonal', 'Diagonal, front left to rear right', Math.round(Math.hypot(l, w))]].map(([key, label, name, val], i) => ({ key, label, name, v: val, hint: i < 4 ? inside('corner to corner') : 'Front left corner to rear right corner', dim: () => { const H = house(), q = G.ccw(H.b.pts), a = q[i < 4 ? i : 0], b = q[i < 4 ? (i + 1) % 4 : 2]; return { a: [a[0], a[1], H.top + 40], b: [b[0], b[1], H.top + 40], frame: q.map((x) => [x[0], x[1], H.top]) }; } }));
    const draw = (keep) => { const S = RP.shapefit, d = v[4].typed ? v[4].v : S.squareDiag(v[0].v, v[1].v, v[2].v, v[3].v), r = d ? S.slanted(v[0].v, v[1].v, v[2].v, v[3].v, d) : { why: 'The four sides do not close' }; if (r.pts && !v[4].typed) v[4].v = d; if (keep && r.pts) { const N = { k: 'quad', v: v.map((x) => x.v), t: v.map((x) => (x.typed ? 1 : 0)) }; shape(r.pts, PL.partMarks(N, 4), N); } return v[4].typed || !d ? r.why : ''; };
    draw(true); shapeRun(v, draw, last4, 'Slanted');
  }
  /* the rows of a sloping roof on the card of its building, in the place of its parapet: which way it falls, the ridge, the eaves */
  AD.slopeCells = (w, make) => { const P = PL.pitchOf(w, world()); return !P ? null : [make('Slopes', slopeWord(w), () => AD.slopes(w)), make('Ridge height', mm(P.rise), () => risePad(w)), make('Eaves', mm(P.eave), () => pad({ title: 'Eaves of ' + PL.theName(w.label), hint: 'Overhang past the walls', value: P.eave, min: 0, max: 2000, onDone: (v) => B().setBlock(w.id, (x) => { x.pitch = Object.assign({}, x.pitch, { eave: v }); }) }))]; };
  const slopeWord = (H) => { const P = PL.pitchOf(H, world()); return !P ? '' : P.form === 'one' ? 'To the ' + sideTag(H, P.dir) : P.form === 'four' ? 'Four sides' : P.dir % 2 ? 'Left and right' : 'Front and rear'; };
  /* the slopes of a roof that slopes: how many, and which way they fall */
  AD.slopes = function (w) {
    const n = w.poly.length, P = PL.pitchOf(w, world()) || {}, on = (f, d) => P.form === f && (d == null || P.dir === d), four = n === 4 && G.convex(w.poly);
    pick({ title: 'Slopes of the roof', options: (four ? [{ label: 'Two, to the front and the rear', value: ['two', 0], on: on('two', 0) || on('two', 2) }, { label: 'Two, to the left and the right', value: ['two', 1], on: on('two', 1) || on('two', 3) }, { label: 'Four', value: ['four', 0], on: on('four') }] : []).concat(w.poly.map((_, i) => ({ label: 'One, down to the ' + sideTag(w, i), value: ['one', i], on: on('one', i) }))),
      onPick: ([form, dir]) => B().setBlock(w.id, (x) => { x.pitch = Object.assign({}, x.pitch, { form, dir }); }) });
  };

  /* the end of the first step: where the roof goes on past the part; whether a part would do; else on to what stands on it */
  function endRoof() {
    const p = plan(), H = house();
    if (!H) return;
    if (p.scope === 'roof' && !p.use && !H.b.cont && made(p) && !p.made.r) return ask('cont');
    const area = H.ins || H.use ? Math.abs(G.area(H.inner)) / 1e6 : H.area / 1e6, want = RP.solar.panelsWanted(p), much = PL.scopeFor({ use: 'whole', area, panels: want === Infinity ? 0 : want, L: p.solar.L, W: p.solar.W });
    if (first() && !p.made.r && p.scope !== 'roof' && much.scope === 'roof' && st.ask !== 'much' && PL.roofOf(H.b) === 'concrete') { st.much = { area: Math.round(area), kw: p.solar.target && p.solar.target.kw }; return ask('much'); }
    stepDone('r', 1);
  }
  function stepDone(k, to) {
    st.ask = null;
    if (made(plan()) && !plan().made[k]) A.change((p) => { p.made[k] = 1; }, quietly);
    if (to < 3) { go(to); if (to === 1 && st.area) { const k = st.area; st.area = null; setTimeout(() => AD.choose(k), 60); } return; }
    A.setTab('solar'); look(3);
  }
  function muchTray(t) {
    t.appendChild(h('div', { class: 'ad-t two' }, h('span', { text: st.much.area + ' m\u00b2 of roof for ' + (st.much.kw ? st.much.kw + ' kW' : 'this system') }), h('small', { text: 'The area in use and the objects that can shade it are enough: the result is the same.' })));
    t.appendChild(foot(h('button', { class: 'bt tn', data: { act: 'full', ask: 1 }, text: 'Whole roof', onclick: () => stepDone('r', 1) }), next('Map a part', () => { st.ask = null; A.change((p) => { p.used = 'part'; p.scope = 'roof'; const H = PL.houseBlock(p); if (H.m) { delete H.m.e0; delete H.m.e1; delete H.m.e2; delete H.m.e3; } }, quietly); runRoof('l'); }, 'part')));
  }
  function contTray(t) {
    const H = house(), n = (H.part || H.inner).length;
    // (7.0.0, the third improvement round: a shared roof went on without its line, and a parapet stood in its place)
    const share = usedOf(plan()) === 'shared', none = !(H.cont && H.cont.some(Boolean));
    t.appendChild(h('div', { class: 'ad-t two' }, h('span', { text: share ? 'Side of the other owner' : 'Sides where the roof continues' }), h('small', { text: 'All other sides: roof edge with parapet' })));
    t.appendChild(cells(Array.from({ length: n }, (_, i) => ({ key: 's' + i, label: (i + 1) + ' ' + cap(sideWord(i, n)), on: !!(H.cont && H.cont[i]), run: () => toggleCont(i) })), { cls: 'low' }));
    const go1 = next(made(plan()) && !doneStep(0) ? 'Next: On the roof' : 'Done', () => (made(plan()) && !doneStep(0) ? stepDone('r', 1) : (st.ask = null, A.redraw(), look(0))), 'on');
    if (share && none) { go1.disabled = true; go1.textContent = 'Select the side'; }
    t.appendChild(foot(go1));
  }
  function toggleCont(i) { B().setBlock(house().id, (x) => { const c = Array.isArray(x.cont) && x.cont.length === x.pts.length ? x.cont.slice() : x.pts.map(() => 0); c[i] = c[i] ? 0 : 1; if (c.some(Boolean)) x.cont = c; else delete x.cont; }, { keepPanels: true }); A.redraw(); }

  /* the city of the plan: its sun and its units per kW */
  AD.citySheet = function (o) {
    o = o || {};
    const now = o.id || (plan() && plan().site.cityId);
    let q = '';
    const list = h('div', { class: 'g', data: { list: 'cities' } });
    const draw = () => { list.innerHTML = ''; for (const c of RP.cities.find(q, A.S)) list.appendChild(h('button', { class: 'c', data: { city: c.id }, onclick: () => { api.close(); o.onPick ? o.onPick(c) : A.change((p) => RP.cities.put(p, c), { placeAgain: true }); } }, h('div', { class: 'm' }, h('div', { class: 't', text: c.name }), h('div', { class: 's', text: [c.state, c.units ? U.num(c.units) + ' units per kW a year' : 'Units per kW not set'].filter(Boolean).join(' \u00b7 ') })), c.id === now ? h('span', { class: 'ck on', html: icon('check', 14, 3.2) }) : null)); };
    const api = sheet({ title: 'City', tall: true, content: () => [finder('City or state', (v) => { q = v.trim(); draw(); }), list] });
    draw();
    return api;
  };
  const finder = (ph, fn) => h('div', { class: 'field', style: { marginTop: '4px' } }, h('div', { class: 'inp lg-find' }, h('span', { class: 'i', html: icon('search', 18) }), h('input', { type: 'search', placeholder: ph, 'aria-label': ph, oninput: (e) => fn(e.target.value) })));

  /* ---------- 2: on the roof ---------- */
  // (a lift room is a room by its kind and has a tile of its own by its name: it is not counted at Room)
  const NAMED = new Set(Object.values(PL.PRESETS).map((x) => x.label));
  const countOf = (kind) => { const W = world(); if (kind === 'theirs') return st.res.tables.filter((g) => !g.ours && (W.by.get(g.on) || {}).own).length; const pre = PL.PRESETS[kind]; return W.list.filter((w) => (w.own || onGround(kind)) && (kind === 'tank' ? w.kind === 'tank' || w.kind === 'stand' : kind === 'palm' ? w.kind === 'tree' && w.b.form === 'palm' : kind === 'tree' ? w.kind === 'tree' && w.b.form !== 'palm' : pre ? w.b.name === pre.label : w.kind === kind && !NAMED.has(w.b.name)) && !(kind === 'neighbour' && w.parent)).length; };
  const tile = (kind, o) => { const n = countOf(kind); return h('button', { class: 'tile' + (o && o.on ? ' on' : ''), data: { kind }, onclick: () => (o && o.on ? A.setMode(null) : AD.choose(kind)) }, kind === 'theirs' || kind === 'table' ? h('i', { class: 'th', html: icon(SIGN[kind], 26) }) : RP.thumbs.el(kind, 36), h('span', { text: nameOf(kind) }), n ? h('i', { class: 'n num', text: String(n) }) : null); };
  const allTile = (o) => h('button', { class: 'tile', data: { kind: 'all' }, onclick: () => AD.all(o) }, ic('search', 24), h('span', { text: 'All objects' }));
  function onStep(t) {
    t.appendChild(h('div', { class: 'ad-g', data: { ask: 1 } }, AD.first(plan()).map((k) => tile(k)), allTile()));
    // the filled button is for a new plan on its way; a plan that is made shows what is there in its place
    if (first()) t.appendChild(foot(next('Next: Surroundings', () => stepDone('o', 2), 'around')));
    placed(t, (w) => w.own && w.id !== (house() || {}).id);
  }
  /* what is there already, by its name: a thing under the panels or behind a wall is found here */
  function placed(t, keep) {
    const list = world().list.filter(keep), old = st.step === 1 ? st.res.tables.filter((g) => !g.ours) : [];
    if (!list.length && !old.length) return;
    t.appendChild(h('div', { class: 'row ad-l', data: { row: 'placed' } }, list.map((w) => h('button', { class: 'chip' + (st.bare === w.id ? ' on' : ''), data: { obj: w.id }, text: w.label, onclick: () => A.select({ kind: 'block', id: w.id }) })), old.map((g) => h('button', { class: 'chip', data: { obj: g.id }, text: g.name, onclick: () => { A.setTab('solar'); A.select({ kind: 'table', id: g.id }); } }))));
  }
  /* a kind chosen, its place asked for */
  function addStep(t) {
    const P = st.add, k = P.kind, tiles = onGround(k) ? AROUND.slice(0, 3) : AD.first(plan());
    t.appendChild(h('div', { class: 'ad-g', data: { ask: 1 } }, tiles.map((x) => tile(x, { on: x === k })), allTile(onGround(k) ? { ground: 1 } : null)));
    t.appendChild(h('div', { class: 'ad-say', data: { say: 1 } }, h('span', { text: P.moving ? 'New position of ' + (A.block(P.moving) ? PL.theName(A.block(P.moving).label).replace(/(\d) L\b/, '$1\u00a0L').replace(/ (\d+)$/, '\u00a0$1') : 'the existing panels') : tiles.includes(k) ? askText(k) : nameOf(k) + ': ' + askText(k).toLowerCase() }), h('button', { class: 'bt pl', text: 'Cancel', onclick: () => A.setMode(null) })));
  }
  const askText = (k) => (k === 'part' ? 'Tap the side it is built along' : ALONG.has(k) ? 'Tap the wall it runs along' : BUILT.has(k) ? 'Tap its corner, or its position' : WALLS.has(k) ? 'Tap the wall' : onGround(k) ? 'Tap its position on the ground' : k === 'theirs' ? 'Tap their position on the roof' : 'Tap its position on the roof');

  /* every object in groups, with a search that knows the local words too: "mumty" finds Staircase headroom */
  const FOUND = new Set([].concat(...GROUPS.map((g) => g[1])));
  AD.find = (q) => RP.words.find(q, FOUND);
  AD.all = function (o) {
    let q = '';
    const box = h('div', { class: 'ad-all' });
    const one = (k) => h('button', { class: 'adt', data: { kind: k }, onclick: () => { api.close(); AD.choose(k); } }, ROOFPIC[k] ? h('i', { class: 'th', data: { kind: k }, html: roofPic(ROOFPIC[k]) }) : SIGN[k] ? h('i', { class: 'th', data: { kind: k }, html: icon(SIGN[k], 30) }) : RP.thumbs.el(k, 56), h('span', { text: nameOf(k) }));
    const draw = () => {
      const hit = AD.find(q);
      box.innerHTML = '';
      if (hit) { box.appendChild(hit.length ? h('div', { class: 'adds' }, hit.map(one)) : h('p', { class: 'cap', text: 'No object with this name. Other object: a block of any size.' })); if (!hit.length) box.appendChild(h('div', { class: 'adds' }, one('box'))); return; }
      const gs = o && o.ground ? GROUPS.filter((g) => g[0] === 'Surroundings') : GROUPS.slice(0, -1);
      for (const [name, list] of gs) box.append(h('div', { class: 'lbl', text: name }), h('div', { class: 'adds' }, list.map(one)));
    };
    const api = sheet({ title: 'All objects', tall: true, content: () => [finder('Search objects', (v) => { q = v; draw(); }), box] });
    draw();
    return api;
  };

  /* ---------- choosing and placing ---------- */
  AD.choose = function (kind, o) {
    if (kind[0] === '@') return special(kind);
    if (!st.res || !house()) return;
    if (kind === 'table') { RP.solarui.addTable(); return; }
    if (st.tab !== 'build') A.setTab('build');
    if (kind === 'floor') { place('floor', { on: topOf(), c: house().c.slice() }); return; }
    const headroom = ON_HEAD.has(kind) && !(o && o.moving) ? world().list.find((w) => w.kind === 'mumty' && w.own && w.round !== true && !world().list.some((x) => x.parent === w.id && x.kind === kind)) : null;
    st.sel = null; st.bare = null;
    st.add = { kind, moving: (o && o.moving) || null, fresh: !!(o && o.fresh) };
    st.step = onGround(kind) ? 2 : 1;
    if (headroom) { place(kind, { on: headroom.id, c: headroom.c.slice(), once: true }); return; }
    A.setMode('add'); A.sceneSync(); look(onGround(kind) ? 4 : 1);
  };
  const topOf = () => { let w = house(); for (;;) { const f = world().list.find((x) => x.parent === w.id && x.kind === 'floor'); if (!f) return w.id; w = f; } };
  function special(k) {
    if (k === '@faces') { st.step = 0; A.select(null); return runRoof('faces', true); }
    if (k === '@par') { st.step = 0; A.select(null); return runRoof('par', true); }
    if (k === '@open' || k === '@rail') return B().roofEdge(house());
    st.step = 0; A.select(null); typeSheet();
  }
  const holds = (w, kind) => !!(w && w.shape === 'prism' && w.k.room && !w.round && !pitched(w.b) && !(w.b && w.b.att)), inner = (w) => G.ccw(w.inner || w.poly);
  const sizeOf = (kind) => { const pre = PL.PRESETS[kind], k = kindOf(kind) || K.box; return k.d ? [k.d, k.d] : [pre ? pre.l : k.l, pre ? pre.w : k.w]; };
  const fits = (w, kind) => { const [l, d] = sizeOf(kind), q = inner(w), a = G.edge(q, 0).len, b = G.edge(q, 1).len; return Math.min(l, d) <= Math.min(a, b) && Math.max(l, d) <= Math.max(a, b); };
  /* the dots: the free corners of our roofs for what is built in, the middle of each side for a floor along it */
  function dots() {
    const P = st.add, out = [], W = world();
    if (!P || !(BUILT.has(P.kind) || ALONG.has(P.kind))) return out;
    for (const w of W.list) {
      if (!holds(w) || !w.own || !(w.kind === 'house' || w.kind === 'part' || w.kind === 'floor') || W.list.some((x) => x.parent === w.id && x.kind === 'floor')) continue;
      const z = w.top + (w.par ? w.par.h : 0), q = w.part ? G.ccw(w.part) : inner(w);
      q.forEach((v, i) => {
        if (ALONG.has(P.kind)) { const e = G.edge(q, i); if (w.kind !== 'house' || (w.cont && w.cont[i]) || e.len < 2000) return; const m = [(e.a[0] + e.b[0]) / 2, (e.a[1] + e.b[1]) / 2], s = SC.toScreen(m[0], m[1], z); if (s) out.push({ w, side: i, c: m, s }); return; }
        if (w.cont && (w.cont[i] || w.cont[(i + q.length - 1) % q.length])) return;
        if (W.list.some((y) => y.parent === w.id && y.id !== P.moving && y.poly && (G.inPoly(y.poly, v[0], v[1]) || G.distToPoly(y.poly, v) < 60))) return;
        const s = SC.toScreen(v[0], v[1], z); if (s) out.push({ w, corner: i, c: v.slice(), s });
      });
      if (!ALONG.has(P.kind)) for (const c of nooks(W, w, q, P.moving)) { const s = SC.toScreen(c[0], c[1], w.top + 60); if (s) out.push({ w, corner: 'n', c, s }); }
    }
    // two dots under one finger: the one of the lower roof stays (the other place is tapped on its roof, or the view turned)
    return out.filter((o, i) => !out.some((x, j) => j < i && Math.hypot(o.s[0] - x.s[0], o.s[1] - x.s[1]) < 30));
  }
  /* 7.0.0 (the first improvement round, a corner house in Jaipur): the corners beside what has walls of its own on this roof: where a headroom, a room or an upper floor meets a wall of the roof, or another
     room. Most headrooms stand in one: beside the upper floor. q: the roof's outline, moving: the thing that is being moved */
  function nooks(W, w, q, moving) {
    const out = [], rooms = (w.rooms || []).filter((y) => y.id !== moving), full = W.list.filter((x) => x.parent === w.id && x.id !== moving && x.poly && !PL.soft(x));
    const lines = q.map((_, i) => (w.cont && w.cont[i] ? null : { of: null, e: G.edge(q, i) })).filter(Boolean).concat(...rooms.map((y) => PL.wallsOf(y).map((_, k) => ({ of: y, e: PL.refEdge(w, y.id + ':' + k) }))));
    for (const y of rooms) { const p = PL.wallsOf(y); p.forEach((v, k) => { for (const l of lines) {
      if (l.of === y) continue;
      const e = l.e, t = (v[0] - e.a[0]) * e.d[0] + (v[1] - e.a[1]) * e.d[1], off = -((v[0] - e.a[0]) * e.n[0] + (v[1] - e.a[1]) * e.n[1]);
      if (off > 60 || off < -400 || t < -10 || t > e.len + 10) continue;
      // the wall of the room that runs away from that line here: the corner is on its free side
      for (const j of [k, (k + p.length - 1) % p.length]) {
        const f = G.edge(p, j); if (Math.abs(f.d[0] * e.n[0] + f.d[1] * e.n[1]) < 0.7) continue;
        const c = [e.a[0] + e.d[0] * t, e.a[1] + e.d[1] * t], at = [c[0] + (f.n[0] - e.n[0]) * 400, c[1] + (f.n[1] - e.n[1]) * 400];
        if (G.inPoly(q, at[0], at[1]) && !full.some((x) => G.inPoly(x.poly, at[0], at[1])) && !out.some((o) => Math.hypot(o[0] - c[0], o[1] - c[1]) < 300)) out.push(c);
      }
    } }); }
    return out;
  }
  /* the top a finger points at and the point on it: a wall, a parapet or the ground close by counts as the nearest place inside; past the part we use the roof goes on */
  function spot(x, y, kind) {
    const W = world(), hit = SC.pick(x, y, { skip: (u) => u.kind === 'table' || (st.add && st.add.moving && u.id === st.add.moving) });
    let w = hit && hit.kind === 'block' ? W.by.get(hit.id) : null;
    // on a neighbour's roof only by pointing at its top (its own headroom, its tank, a tower)
    while (w && (!holds(w) || (!w.own && !hit.up))) w = w.parent ? W.by.get(w.parent) : null;
    while (w && w.parent && (!fits(w, kind) || (NOT_ON_TOP.has(kind) && w.kind !== 'part' && w.kind !== 'floor'))) w = W.by.get(w.parent);
    if (!w || (!w.own && WALLS.has(kind))) w = W.house;
    const p = SC.planeAt(x, y, w.top), q = inner(w);
    if (!p) return null;
    let c = p.slice(0, 2);
    if (w.cont && !G.inPoly(q, c[0], c[1]) && G.inPoly(w.farIn, c[0], c[1])) return { on: w.id, c };
    if (!G.inPoly(q, c[0], c[1])) { let best = null; q.forEach((_, i) => { const e = G.edge(q, i), s = Math.max(0, Math.min(e.len, (c[0] - e.a[0]) * e.d[0] + (c[1] - e.a[1]) * e.d[1])), f = [e.a[0] + e.d[0] * s, e.a[1] + e.d[1] * s], d = Math.hypot(f[0] - c[0], f[1] - c[1]); if (!best || d < best.d) best = { d, f }; }); if (best.d > 4000) return null; c = best.f; }
    return { on: w.id, c };
  }
  function pointAt(x, y, kind) {
    const W = world();
    if (onGround(kind)) {
      const hit = SC.pick(x, y, { skip: (u) => u.kind === 'table' }), w = hit && hit.kind === 'block' ? W.by.get(hit.id) : null;
      // a tower on the roof of a neighbour; everything else on the ground
      if (kind === 'tower' && w && !w.own && hit.up && holds(w)) return { on: w.id, c: hit.p.slice(0, 2) };
      const g = SC.planeAt(x, y, 0); return g ? { on: null, c: g.slice(0, 2) } : null;
    }
    const d = dots().map((o) => ({ o, d: Math.hypot(o.s[0] - x, o.s[1] - y) })).sort((a, b) => a.d - b.d)[0];
    if (d && d.d < 30) return { on: d.o.w.id, c: d.o.c.slice(), corner: d.o.corner, side: d.o.side };
    const at = spot(x, y, kind);
    if (at && ALONG.has(kind)) { const w = W.house, q = inner(w), k = PL.onWall(q, at.c); return { on: w.id, c: at.c, side: k.i }; }
    return at;
  }
  /* 7.0.0 (the fifth improvement round: a tap on the tank that stands there put the third one into it): what of that kind is tapped, to be corrected; nothing where a corner's dot is meant */
  const FAMILY = [['tank', 'stand']];
  function standing(x, y, kind) {
    if (dots().some((o) => Math.hypot(o.s[0] - x, o.s[1] - y) < 30)) return null;
    const hit = SC.pick(x, y, { skip: (u) => u.kind === 'table' }), w = hit && hit.kind === 'block' ? world().by.get(hit.id) : null, pre = PL.PRESETS[kind], real = pre ? pre.kind : kind === 'palm' ? 'tree' : kind;
    if (!w || w.virtual || !(w.kind === real || FAMILY.some((f) => f.includes(w.kind) && f.includes(real)))) return null;
    return pre && w.b.name !== pre.label && !(kind === 'mtank' && PL.concreteTank(w.b)) ? null : w.id;
  }
  RP.modes.add = {
    tap(hit, f) { const P = st.add, old = P && !P.moving && standing(f.x, f.y, P.kind); if (old) { A.setMode(null); A.select({ kind: 'block', id: old }); return; } const at = P && pointAt(f.x, f.y, P.kind); if (!at) { RP.edit.buzz(20); return; } place(P.kind, at); },
    labels(label, scr) {
      for (const d of dots()) label(d.s, '', 'pdot');
      // (7.0.0: which side is the front, at the moment a place is looked for)
      // (and on the ground every side by its name: a tree behind the house was looked for on a model that did not say where the rear is)
      const H = home(), P = st.add; if (!H || !P) return true;
      const z = H.top + (H.par ? H.par.h : 0); for (const x of onGround(P.kind) ? sides().filter((y) => y.all.length < 2) : [{ i: 0, e: G.edge(H.poly, 0), all: [0] }]) { const c = sideMid(H, x.all), out = ALONG.has(P.kind) ? 1500 : 120, s = scr(c[0] + x.e.n[0] * out, c[1] + x.e.n[1] * out, z); if (s) label([s[0], s[1] + 6], sideName(x.all), 'fr').setAttribute('aria-hidden', 'true'); }
      return true;
    },
    marks() { const P = st.add, w = P && P.moving ? A.block(P.moving) : null, H = house(); return (w ? [{ poly: w.poly, z: w.z1, w: 80 }] : []).concat(H && H.part && H.cont ? [{ poly: H.part, z: H.top + 14, w: 55 }] : []); },
    tray(t) { if (!st.add) return false; AD.tray(t); return true; },
    stop() { A.setMode(null); },
  };
  AD.modeOff = () => { st.add = null; };

  const wallAng = (P, c) => { const q = inner(P), k = PL.onWall(q, c), e0 = G.edge(q, 0), near = Math.atan2(k.e.d[1], k.e.d[0]), a0 = Math.atan2(e0.d[1], e0.d[0]); let a = near; while (a - a0 > Math.PI / 4 + 1e-9) a -= Math.PI / 2; while (a - a0 < -Math.PI / 4 - 1e-9) a += Math.PI / 2; return a; };
  /* 7.0.0 (the second improvement round): a quarter turn more for what has a back or a front: an outdoor unit stands with its back to the wall next to it (at the left wall it stood crosswise and every one needed
     Rotate), a solar water heater with its length across the south, as near as the walls of the roof allow */
  function turnFor(kind, P, W, c) {
    if (kind !== 'ac' && kind !== 'heater') return 0;
    const a = wallAng(P, c), d = [Math.cos(a), Math.sin(a)];
    if (kind === 'heater') { if (plan().site.faces == null) return 0; const s = PL.vecOf(W, 180); return Math.abs(d[0] * s[0] + d[1] * s[1]) > 0.72 ? Math.PI / 2 : 0; }
    const q = inner(P), walls = q.map((_, i) => ({ e: G.edge(q, i), line: P.cont && P.cont[i] })).filter((x) => !x.line).concat(...(P.rooms || []).map((y) => PL.wallsOf(y).map((_, k) => ({ e: PL.refEdge(P, y.id + ':' + k) }))));
    const near = walls.map((x) => ({ e: x.e, d: G.distSeg(c, x.e.a, x.e.b) })).sort((x, y) => x.d - y.d)[0];
    return near && near.d < 1500 && Math.abs(d[0] * near.e.d[0] + d[1] * near.e.d[1]) < 0.7 ? Math.PI / 2 : 0;
  }
  /* the thing put there: square to the wall next to it, a built part against the walls its sides come within 900 of; then its numbers */
  function place(kind, at) {
    const W = world(), P = at.on ? W.by.get(at.on) : null, moving = st.add && st.add.moving, fresh = !!(st.add && st.add.fresh), pre = PL.PRESETS[kind], real = pre ? pre.kind : kind === 'palm' ? 'tree' : kind;
    if (kind === 'theirs') return putPanels(at);
    if (WALLS.has(kind)) { calm(); st.add = null; A.setMode(null); const id = B().onWallAt(kind, P || W.house, at.c); if (id) after(id, []); return; }
    let id = null, walls = [];
    A.change((p) => {
      let b;
      if (moving) { b = p.blocks.find((x) => x.id === moving); b.on = at.on; }
      else {
        b = PL.makeBlock(p, real, at.c, Object.assign({ on: at.on }, pre ? { l: pre.l, w: pre.w, h: pre.h } : {}));
        if (pre) b.name = pre.label;
        if (kind === 'mtank') b.tank = 1;
        // (a solar water heater comes as the 200 LPD one, the usual size of a house)
        if (kind === 'heater') { B().toUsual(b, B().heaterOf(200)); b.m = {}; delete b.usual; }
        if (kind === 'palm') { b.form = 'palm'; b.h = PL.TREES.palm.h; b.trunk = Math.round(b.h * PL.TREES.palm.trunk); b.d = 4000; }
        p.blocks.push(b);
      }
      id = b.id;
      if (K[kind] && K[kind].slab) { const q0 = inner(P), d0 = PL.gapTo(W, { poly: [at.c], parent: P.id }, at.side); b.pts = PL.upperAt({ poly: q0 }, at.side, Math.max(1500, Math.round((d0 ? d0.d : 3000) / 100) * 100 || 3000), 0) || PL.upperAt({ poly: q0 }, at.side, 3000, 0) || b.pts; b.along = at.side; walls = []; b.m = Object.assign({}, b.m, { pos: 1, ['e' + acrossOf(b, P, at.side)]: 1 }); return; }
      if (kind === 'part') { const t = P.par ? P.par.t : 0, d0 = PL.gapTo(W, { poly: [G.centroid(inner(P))], parent: P.id }, at.side), clear = (d) => { const q = PL.upperAt(P, at.side, d, t); return !q || !PL.clash(W, q, P.id, [id], { room: true }); }; let depth = Math.round((d0 ? d0.d : 3000) / 10) * 10; for (let d = depth; d >= 1500; d -= 50) if (clear(d)) { depth = d; break; } b.pts = PL.upperAt(P, at.side, depth, t) || b.pts; b.floors = 1; delete b.h; if (P.b.par) b.par = { h: P.b.par.h, t: P.b.par.t }; b.along = at.side; walls = []; b.m = Object.assign({}, b.m, { pos: 1, ['e' + acrossOf(b, P, at.side)]: 1 }); return; }
      if (kind === 'floor') { b.pts = G.round(P.inner.map((v) => v.slice())); return; }
      if (!P) { if (real === 'powerline') lineAt(p, W, b, at.c); else if (real === 'neighbour') { b.how = 'floors'; b.above = 1; delete b.floors; b.par = { h: A.S.parapetH, t: A.S.parapetT }; } if (b.pts && real !== 'powerline') square(b, W.house, at.c); if (real === 'neighbour') outside(b, W, at.c); return; }
      const q = inner(P), a = wallAng(P, at.c) + (moving ? 0 : turnFor(kind, P, W, at.c));
      let [l, d] = b.pts ? [G.edge(G.ccw(b.pts), 0).len, G.edge(G.ccw(b.pts), 1).len] : [b.d, b.d];
      if (!moving && b.pts) { const bb = G.bbox(q.map((v) => G.rot(v, [0, 0], -a))), s = Math.min(1, ((bb[2] - bb[0]) * 0.7) / l, ((bb[3] - bb[1]) * 0.7) / d); l = Math.round((l * s) / 10) * 10; d = Math.round((d * s) / 10) * 10; }
      const u = [Math.cos(a), Math.sin(a)], half = (n) => (Math.abs(n[0] * u[0] + n[1] * u[1]) * l + Math.abs(-n[0] * u[1] + n[1] * u[0]) * d) / 2, built = BUILT.has(kind), flush = [];
      let c = at.c.slice();
      // the walls near it, the nearest first; past the part we use nothing is taken for a wall
      // (a wall counts only where it faces the thing and runs beside it: the wall of the cut of an L is none for a room in the far corner, which went to the line of that wall)
      const beside = (e) => { const s = (c[0] - e.a[0]) * e.d[0] + (c[1] - e.a[1]) * e.d[1], r = half(e.d); return s > -r && s < e.len + r && (c[0] - e.a[0]) * e.n[0] + (c[1] - e.a[1]) * e.n[1] < half(e.n); };
      // (7.0.0: and the walls of a headroom, a room or an upper floor beside it, from nearer by: between two rooms a person walks)
      const from = (e) => -((c[0] - e.a[0]) * e.n[0] + (c[1] - e.a[1]) * e.n[1]) - half(e.n), faces = (P.rooms || []).filter((y) => y.id !== id).map((y) => PL.wallsOf(y).map((_, k) => ({ i: y.id + ':' + k, e: PL.refEdge(P, y.id + ':' + k), room: true }))).flat().filter((x) => { const s = (c[0] - x.e.a[0]) * x.e.d[0] + (c[1] - x.e.a[1]) * x.e.d[1], r = half(x.e.d) * 0.6, k = Math.max(200, Math.min(x.e.len - 200, s)); return s > -r && s < x.e.len + r && G.inPoly(q, x.e.a[0] + x.e.d[0] * k - x.e.n[0] * 300, x.e.a[1] + x.e.d[1] * k - x.e.n[1] * 300); });
      const gaps = q.map((_, i) => { const e = G.edge(q, i); return { i, e, line: !!(P.cont && P.cont[i]) }; }).concat(faces).filter((x) => !x.line && beside(x.e)).map((x) => Object.assign(x, { g: from(x.e) })).sort((x, y) => x.g - y.g);
      for (const x of gaps) if (x.g < (built ? (x.room ? 500 : 900) : 0) && !flush.some((y) => Math.abs(y.e.n[0] * x.e.n[0] + y.e.n[1] * x.e.n[1]) > 0.7)) { const g = -((c[0] - x.e.a[0]) * x.e.n[0] + (c[1] - x.e.a[1]) * x.e.n[1]) - half(x.e.n); c = [c[0] + x.e.n[0] * g, c[1] + x.e.n[1] * g]; if (built) flush.push(x); }
      // (two walls that are not square to each other: the point where it touches both)
      if (flush.length > 1) { const [m, n] = flush.map((x) => x.e), D = m.n[0] * n.n[1] - m.n[1] * n.n[0], k = m.n[0] * m.a[0] + m.n[1] * m.a[1] - half(m.n), j = n.n[0] * n.a[0] + n.n[1] * n.a[1] - half(n.n); if (Math.abs(D) > 0.3) c = [(k * n.n[1] - j * m.n[1]) / D, (m.n[0] * j - n.n[0] * k) / D]; }
      if (b.pts) {
        b.pts = G.round(G.rect(c[0], c[1], l, d, a));
        // (whole millimetres at an angle: the usual 3,000 stood as 3,001)
        for (const [i, v] of [[0, Math.round(l)], [1, Math.round(d)]]) if (Math.round(G.edge(G.ccw(b.pts), i).len) !== v) b.pts = PL.edgeLenPts(b.pts, i, v);
      } else { b.cx = Math.round(c[0]); b.cy = Math.round(c[1]); }
      const w2 = PL.world(p, A.S), me = w2.by.get(id);
      // two walls for its place: those it is set against have their distance, the others are asked
      const near = PL.wallDists(w2, me).slice(0, 2).map((x) => x.i), known = flush.map((x) => x.i), two = known.concat(near.filter((i) => !known.includes(i))).slice(0, 2);
      walls = two.filter((i) => !known.includes(i));
      b.m = Object.assign({}, b.m, { at: known.slice() }); if (!walls.length) b.m.pos = 1; else delete b.m.pos;
      if (!PL.soft(me) && free(p, id, known)) {
        // (the corner was taken: it stands beside what is there, and the walls it no longer touches are asked)
        const w3 = PL.world(p, A.S), m3 = w3.by.get(id);
        walls = two.filter((i) => { const g = PL.gapTo(w3, m3, i); return !g || Math.abs(g.d) > 30; });
        if (walls.length) { delete b.m.pos; b.m.at = known.filter((i) => !walls.includes(i)); }
      }
    }, { keepPanels: first(), fitAgain: true });
    calm(); st.add = null; A.setMode(null);
    // put onto the headroom without asking: the first pad has the way out of it; a place taken there asks for all of its numbers
    if (id) { RP.edit.buzz(12); after(id, walls, !!moving && !fresh, at.once ? { label: 'Other position', anew: true, run: (api) => { api.close(); setTimeout(() => { if (A.block(id)) AD.choose(kind, { moving: id, fresh: true }); }, 80); } } : null); }
  }
  AD.place = place;
  /* while a place on the model is asked for, the controls over the view are out of the way; for a moment after the tap too, or the same tap would press the one that comes back
     under the finger */
  let calmT = 0;
  const calm = () => { calmT = Date.now() + 380; setTimeout(() => { const e = document.getElementById('edit'); if (e) e.classList.toggle('asking', AD.asking()); }, 400); };
  AD.asking = () => st.mode === 'add' || Date.now() < calmT || !!(st.tab === 'build' && !st.sel && st.ask === 'cont');
  // which side of a floor along wall i of the roof below runs along that wall: its length is known by it
  const acrossOf = (b, P, i) => { const d = G.edge(P.inner, i).d, q = G.ccw(b.pts); let best = 0, m = -1; q.forEach((_, k) => { const e = G.edge(q, k), x = Math.abs(e.d[0] * d[0] + e.d[1] * d[1]); if (x > m) { m = x; best = k; } }); return best % 2; };
  /* never in the place of another thing: the free place nearest to it, along the walls it is set against */
  function free(p, id, known) {
    const W = PL.world(p, A.S), w = W.by.get(id), o = { room: !!w.k.room, wallsOnly: PL.soft(w), step: 100 }, ids = [id].concat(PL.descendants(p, id)), foot = PL.wallsOf(w).map((v) => v.slice());
    if (!PL.clash(W, foot, w.parent, ids, o)) return false;
    let d = null;
    if (known.length === 1) { const e = PL.refEdge(W.by.get(w.parent), known[0]); for (let k = 1; k < 80 && !d; k++) for (const s of [1, -1]) { const t = [e.d[0] * s * k * 100, e.d[1] * s * k * 100]; if (!d && !PL.clash(W, foot.map((v) => [v[0] + t[0], v[1] + t[1]]), w.parent, ids, o)) d = t; } }
    d = d || PL.freeSpot(W, foot, w.parent, ids, o);
    if (d) PL.moveBy(p, ids, Math.round(d[0]), Math.round(d[1]));
    return !!d;
  }
  // a thing on the ground: its long side along the wall of the house next to it
  function square(b, H, c) { if (!H) return; const e = PL.onWall(H.poly, c).e, q = G.ccw(b.pts); b.pts = G.round(G.rect(c[0], c[1], G.edge(q, 0).len, G.edge(q, 1).len, Math.atan2(e.d[1], e.d[0]))); }
  /* 7.0.0 (the fourth improvement round: a second building at a side, put down by a tap, stood 4 m inside our own house): it is set at the wall of ours that is nearest to the tap, its near side where it does not
     reach into our house, and has the numbers of a building at a side: its gap, its length, from our corner */
  function outside(b, W, c) {
    const H = W.home; if (!H) return;
    const at = PL.onWall(H.poly, c), q = G.ccw(b.pts), L = Math.round(G.edge(q, 0).len), D = Math.round(G.edge(q, 1).len), t = (c[0] - at.e.a[0]) * at.e.n[0] + (c[1] - at.e.a[1]) * at.e.n[1], s = (c[0] - at.e.a[0]) * at.e.d[0] + (c[1] - at.e.a[1]) * at.e.d[1];
    const r = (v) => Math.round(v / 10) * 10, end = Math.round(at.e.len), gap = Math.max(0, r(t - D / 2));
    // beside another one at that side it takes the stretch that is left between it and our corner; alone it begins or ends at our corner where it comes near it
    const line = W.roots.filter((x) => !x.own && x.b.side && x.b.side.i === at.i && x.poly).map((x) => { const q2 = x.poly.map((v) => (v[0] - at.e.a[0]) * at.e.d[0] + (v[1] - at.e.a[1]) * at.e.d[1]); return [Math.min(...q2), Math.max(...q2)]; });
    const lo = Math.max(...line.filter((x) => x[1] <= s).map((x) => x[1]), -Infinity), hi = Math.min(...line.filter((x) => x[0] >= s).map((x) => x[0]), Infinity);
    let s0 = r(s - L / 2), s1 = s0 + L;
    if (isFinite(lo) || isFinite(hi)) { s0 = isFinite(lo) ? Math.round(lo) : Math.min(0, r(hi - 3000)); s1 = isFinite(hi) ? Math.round(hi) : Math.max(end, r(lo + 3000)); }
    else if (Math.abs(s0) < 1500) { s0 = 0; s1 = L; } else if (Math.abs(s1 - end) < 1500) { s1 = end; s0 = end - L; }
    b.side = { i: at.i, gap, deep: D, len: s1 - s0, off: PL.toCorner(H.poly, at.i) ? end - s1 : s0 }; b.pts = PL.besideWall(W, at.i, gap, D, b.side) || b.pts;
  }
  function lineAt(p, W, b, c) { const H = W.house, e = H ? PL.onWall(H.poly, c).e : { d: [1, 0], len: 8000 }; b.pts = G.round(G.rect(c[0], c[1], Math.max(K.powerline.l, Math.round(e.len + 4000)), K.powerline.w, Math.atan2(e.d[1], e.d[0]))); }
  /* existing panels: a plain raised table where it was tapped; its rows, columns and distances follow */
  function putPanels(at) {
    const W = world(), P = W.by.get(at.on) || W.house, moving = st.add && st.add.moving;
    let id = moving || null;
    if (moving) A.change((p) => { const t = p.tables.find((x) => x.id === moving); if (t) { t.on = P.id; t.cx = Math.round(at.c[0]); t.cy = Math.round(at.c[1]); RP.solar.holdIn(p, t, W, 300); } }, { keepPanels: first(), fitAgain: true });
    else A.change((p) => { const az = RP.layout.directions(p, P, W)[0] || 0, t = RP.solar.theirNew(p, P.id, at.c, az, 4); RP.solar.holdIn(p, t, W, 300); p.tables.push(t); id = t.id; }, { keepPanels: first(), fitAgain: true });
    calm(); st.add = null; A.setMode(null);
    if (!id) return;
    A.select({ kind: 'table', id }, { bare: true });
    setTimeout(() => RP.solarui.theirRun(id, back, !!moving), 220);
  }

  /* placed: it is selected, its two distances and what can be done with it stand on the model, the objects stay in the tray; the numbers not known yet are asked */
  function after(id, walls, moved, link) {
    st.bare = id; st.sel = { kind: 'block', id };
    A.sceneSync(); A.redraw();
    const list = steps(id, walls, moved);
    if (list.length) setTimeout(() => { if (A.block(id)) B().runOf(list, { end: () => { back(); seeBoth(id); }, link }); }, 240);
  }
  const back = () => { A.redraw(); };
  /* 7.0.0: what stands on the ground, once its numbers are in: the house and the whole of it in one view (of a mobile tower 45 m away only the foot was seen) */
  function seeBoth(id) {
    const w = A.block(id); if (!w || w.parent || w.kind === 'powerline' || !SC.ok || st.sel == null) return;
    const b = RP.views.box(st.res, { walls: 900 }), r = G.bbox(w.poly && w.poly.length > 2 ? w.poly : G.circle(w.c[0], w.c[1], (w.b.d || 1000) / 2, 8)), s = CAM.state();
    CAM.go(CAM.frame([Math.min(b[0], r[0]), Math.min(b[1], r[1]), Math.min(b[2], w.base || 0), Math.max(b[3], r[2]), Math.max(b[4], r[3]), Math.max(b[5], w.z1)], { yaw: s.yaw, pitch: Math.min(s.pitch, 0.75), margin: 0.1 }), { ms: 420 });
  }
  /* the numbers of a thing just placed, in the order a tape gives them. walls: the walls its distance is asked from; moved: only its place */
  function steps(id, walls, moved) {
    const w = A.block(id), b = w.b, P = B().pads, out = [], of = ' of ' + PL.theName(w.label), one = () => A.block(id);
    // keys: what the pad needs to know of a number before it is its turn, where it is no length in mm
    const add = (short, open, name, keys, how) => out.push({ name: name || short + of, short, keys, how, open: (run) => (one() ? open(one(), run) : false) });
    const P0 = w.parent ? world().by.get(w.parent) : null, side = (i) => PL.sideName({ i, line: !!(P0 && P0.cont && P0.cont[i]) }, P0);
    // the second distance: from the wall the pad before has named, also when the opposite one is nearer by now (a duct in the middle of a roof: "From the rear wall" was read, and the number went
    // to the front wall; found by tools/dev/process.cjs, 28 Dec). Only where that wall does not face the thing any more, on a roof with a cut, from the nearest one that does
    const dist = (i0, nth) => add('From ' + side(i0), (x, run) => { const at = (x.b.m && x.b.m.at) || [], cur = nth && at.length && !PL.faces(world(), x, i0) ? PL.wallDists(world(), x).find((z) => !at.includes(z.i) && at.every((k) => { const g = PL.gapTo(world(), x, k); return g && Math.abs(g.e.n[0] * z.e.n[1] - g.e.n[1] * z.e.n[0]) > 0.2; })) : null, i = cur ? cur.i : i0, d = PL.gapTo(world(), x, i); return d ? P.dist(x, Object.assign({ i, d: Math.round(d.d), e: d.e, inside: d.inside }, P0 && P0.cont && P0.cont[i] ? { line: true } : {}), run) : false; }, 'From ' + side(i0) + ' to ' + PL.theName(w.label), null, P0 && P0.id !== (house() || {}).id ? 'on ' + (P0.kind === 'mumty' ? 'the headroom' : PL.theName(P0.label)) : '');
    // (which way it runs stands under the name: "Length" of a headroom was taken for its longer side, and it stood across the roof)
    const runs = (i) => { const e = w.poly && home() && G.edge(G.ccw(b.pts || w.poly), i), f = home() && G.edge(home().poly, 0), c = e && f ? Math.abs(e.d[0] * f.d[0] + e.d[1] * f.d[1]) : 0.5; return c > 0.94 ? 'along the front' : c < 0.34 ? 'front to rear' : ''; };
    const size = (a, c) => { add(a || 'Length', (x, run) => P.side(x, 0, null, run), null, null, runs(0)); add(c || 'Width', (x, run) => P.side(x, 1, null, run), null, null, runs(1)); }, tall = () => add('Height', (x, run) => P.height(x, run), B().seenFromRoof(w) ? cap(PL.low(w.label)) + ' above this roof' : null);
    if (!moved) {
      if (w.kind === 'part' || w.k.slab) { const k = (Number(Object.keys(b.m).find((q) => /^e[01]$/.test(q)).slice(1)) + 1) % 2; add('Depth', (x, run) => P.side(x, k, 'Depth', run), null, null, w.ins ? 'inside its parapet' : ''); if (!w.k.slab) tall(); }
      else if (w.kind === 'tank' || w.kind === 'stand') { add('Capacity', (x, run) => litresPad(x, run)); if (w.parent === (house() || {}).id || w.kind === 'stand' || (A.block(w.parent) || {}).kind === 'part') add('Stand height', (x, run) => standPad(x, run)); }
      else if (w.kind === 'heater') add('Capacity', (x, run) => B().heaterPad(x, run));
      else if (['mumty', 'room', 'liftroom', 'slope', 'shed', 'tattar', 'box', 'mtank', 'wall', 'cooler', 'stub'].includes(w.kind)) { size(); tall(); if (w.kind === 'slope') add('Ridge', (x, run) => risePad(x, run)); if (PL.concreteTank(b)) add('Stand height', (x, run) => standPad(x, run)); }
      else if (w.kind === 'duct' || w.shape === 'zone' || w.kind === 'pots' || w.kind === 'piperun') size();
      else if (['dish', 'mast', 'vent', 'tree', 'tower', 'pole', 'ohtank', 'hoarding'].includes(w.kind)) { tall(); if (w.kind === 'tree') add('Crown width', (x, run) => P.dia(x, run)); }
      else if (w.kind === 'neighbour' && !w.parent) { tall(); if (b.side && home()) { add('Length', (x, run) => P.side(x, 0, null, run), null, null, 'along ' + PL.theWall(home(), b.side.i)); add('From the ' + PL.cornerWord(home().poly, b.side.i) + ' corner', (x, run) => P.corner(x, run), P.cornerName(w)); } }
    }
    if (w.parent && !b.att && w.kind !== 'part' && !w.k.slab) { if (w.own || w.shape === 'tower') walls.forEach((i, n) => dist(i, n > 0 || walls.length === 1)); }
    else if (w.kind === 'neighbour') { const d = PL.wallDists(world(), w)[0]; if (d) add('Gap to ' + PL.wallName(home(), d.i, d.line), (x, run) => { const y = PL.wallDists(world(), x)[0]; return y ? P.dist(x, y, run) : false; }, PL.distName(d, home(), w.label)); }
    else if (w.kind === 'powerline') { add('Distance', (x, run) => P.distance(x, PL.fromHouse(world(), x), run), PL.farName(w.label), { unit: 'm' }); if (!moved) add('Voltage', (x, run) => P.voltage(x, run)); }
    else if (!w.parent && w.k.group === 'around') { add('Distance', (x, run) => P.distance(x, PL.fromHouse(world(), x), run), PL.farName(w.label), { unit: 'm' }); add('Direction', (x, run) => bearingPad(x, run), PL.dirName(w.label), DEGREES); }
    // the other columns stand where this one has its place: the grid is asked last
    if (w.kind === 'stub' && !moved && !b.set) add('Grid', (x, run) => gridPad(x, run), 'Columns in a grid');
    return out;
  }
  AD.steps = steps;
  /* a tank by its litres: the four usual sizes by a chip, any other worked out between them */
  const TANK = [500, 1000, 1500, 2000];
  const tankOf = (v) => PL.LITRES[v] || [1100, 1250].map((x) => Math.round((x * Math.cbrt(v / 1000)) / 10) * 10);
  function litresPad(w, run) {
    pad({ run, known: !!w.b.litresPicked, dim: () => { const x = A.block(w.id); return x && B().dims.dia(x); }, kind: 'int', unit: 'L', title: 'Capacity of ' + PL.theName(w.label), value: w.b.litres || 1000, min: 100, max: 20000, grid: true, presets: TANK.map((v) => ({ label: U.num(v), value: v, on: (w.b.litres || 1000) === v })),
      onDone: (v) => B().setBlock(w.id, (x, p) => { const held = PL.heldBy(world(), w), s = tankOf(v); x.litres = v; x.litresPicked = 1; x.d = s[0]; x.h = s[1]; if (x.m) { delete x.m.d; delete x.m.h; } inTop(p, x.id, held); }, { after: run && run.then }) });
  }
  /* a round thing on a small top stays inside it when it grows */
  function inTop(p, id, held) { if (held.length) PL.holdTo(p, A.S, id, held.map((q) => ({ i: q.i, d: Math.max(0, q.d) }))); }
  function standPad(w, run) {
    const up = () => { const x = A.block(w.id); if (!x) return null; const r = (x.b.d || (x.b.pts ? G.edge(G.ccw(x.b.pts), 0).len : 1000)) / 2, a = CAM.state().yaw, q = [x.c[0] - Math.cos(a) * (r + 150), x.c[1] - Math.sin(a) * (r + 150)]; return { a: [q[0], q[1], x.base], b: [q[0], q[1], x.base + Math.max(1, x.b.lift || 0)] }; };
    pad({ run, dim: up, title: 'Stand height of ' + PL.theName(w.label), hint: 'Roof to the underside of the tank. 0: no stand', value: w.b.lift || 0, min: 0, max: 6000, grid: true, presets: [['None', 0], ['600', 600], ['1,000', 1000], ['1,500', 1500]].map(([label, value]) => ({ label, value, on: (w.b.lift || 0) === value })),
      onDone: (v) => B().setBlock(w.id, (x) => { x.lift = v; if (x.kind === 'tank' || x.kind === 'stand') x.kind = v > 0 ? 'stand' : 'tank'; }, { after: run && run.then }) });
  }
  function risePad(w, run) { const P = PL.pitchOf(w, world()); pad({ run, known: !!(w.b.pitch && w.b.pitch.rise), dim: () => B().dims.ridge(A.block(w.id)), title: 'Ridge height', sub: w.label, hint: 'Top of the walls to the ridge', value: P ? P.rise : 800, min: 50, max: 8000, onDone: (v) => B().setBlock(w.id, (x) => { x.pitch = Object.assign({}, x.pitch, { rise: v }); }, { after: run && run.then }) }); }
  AD.risePad = risePad;
  /* columns left for a floor to come stand in a grid: how many each way, and how far apart */
  function gridPad(w, run) {
    const v = { nx: 3, ny: 2, sx: 3000, sy: 3500 };
    let kept = false;
    sheet({ title: 'Columns in a grid', sub: 'Same size, starting from this column.', onClose: () => { if (!kept && run && run.stop) run.stop(); }, content: (api) => {
      const num = (k, label, o) => h('button', { class: 'kv', data: { kv: k }, onclick: () => pad(Object.assign({ back: api, title: label, value: v[k], onDone: (x) => { v[k] = x; } }, o)) }, h('span', { class: 'k', text: label }), h('span', { class: 'vv', text: k[0] === 'n' ? String(v[k]) : mm(v[k]) + ' mm' }));
      const skip = () => { kept = true; api.close(); if (run) run.skip(); };
      return [h('div', { class: 'g' }, num('nx', 'Columns along the front', { kind: 'int', min: 1, max: 8 }), num('ny', 'Columns front to rear', { kind: 'int', min: 1, max: 8 }), v.nx > 1 ? num('sx', 'Spacing along the front', { min: 500, max: 12000 }) : null, v.ny > 1 ? num('sy', 'Spacing front to rear', { min: 500, max: 12000 }) : null),
        h('div', { class: 'acts pad', style: { marginTop: '14px' } }, h('button', { class: 'bt f bl', data: { act: 'grid' }, text: 'Place the grid', onclick: () => { kept = true; api.close(); grid(w.id, v); if (run) run.then(); } }), h('button', { class: 'bt gy bl', data: { act: 'one' }, text: 'This column only', onclick: skip }))];
    } });
  }
  function grid(id, v) {
    A.change((p) => {
      const b = p.blocks.find((x) => x.id === id), W = PL.world(p, A.S), w = W.by.get(id), P = W.by.get(w.parent), q = G.ccw(b.pts), e = G.edge(q, 0), f = G.edge(q, 1);
      // into the roof from the corner it stands at
      const mid = P.c, sg = (d) => ((mid[0] - w.c[0]) * d[0] + (mid[1] - w.c[1]) * d[1] >= 0 ? 1 : -1), sx = sg(e.d), sy = sg(f.d), out = [];
      for (let j = 0; j < v.ny; j++) for (let i = 0; i < v.nx; i++) { if (!i && !j) continue; const t = [e.d[0] * sx * i * v.sx + f.d[0] * sy * j * v.sy, e.d[1] * sx * i * v.sx + f.d[1] * sy * j * v.sy], pts = G.round(q.map((z) => [z[0] + t[0], z[1] + t[1]])); if (!G.inside(pts, P.inner, 5)) continue; const c = PL.clone(b); c.id = PL.newId(p, 'b'); c.pts = pts; p.blocks.push(c); out.push(c.id); }
      for (const x of p.blocks) if (x.id === id || out.includes(x.id)) { if (out.length) x.set = id; }
    }, { keepPanels: first(), fitAgain: true });
  }
  /* a compass direction from the house by degrees or the phone's compass; it is kept when the facing is corrected (b.dir) */
  function bearingPad(w, run) {
    const at = PL.fromHouse(world(), w), t = PL.low(w.label), set = (v) => { AD.placeFrom(w, PL.fromHouse(world(), w).d, v % 360, true); if (run && run.then) RP.ui.later(run.then, 120); };
    pad({ run, known: B().known(w, 'fb'), kind: 'int', unit: '\u00b0', title: PL.dirName(w.label), hint: 'Compass direction from the centre of the roof', live: (v) => (v == null ? '' : Math.round(v) + '\u00b0 \u00b7 ' + RP.sun.compass(v % 360) + ' of the house'), value: Math.round(at.bearing), min: 0, max: 360, dim: () => B().dims.gap(A.block(w.id) || w),
      fn: { label: 'Compass', icon: 'compass', run: () => RP.tools.compass({ title: PL.dirName(w.label), sub: 'Stand at the centre of the roof. Hold the phone flat, at arm\u2019s length from steel. Point its top edge at the centre of the ' + t + '.', onDone: set, onCancel: () => { const b = A.block(w.id); if (b) bearingPad(b, run); else if (run && run.stop) run.stop(); } }) }, onDone: set });
  }
  AD.bearingPad = bearingPad;
  AD.placeFrom = function (w, d, b, dir) {
    const at = PL.atFromHouse(world(), d, b, w);
    if (!at) return;
    A.change((p) => { const x = p.blocks.find((q) => q.id === w.id), had = x.dir; PL.moveBy(p, [w.id].concat(PL.descendants(p, w.id)), at[0] - w.c[0], at[1] - w.c[1]); if (dir || had) x.dir = { d, b };
      // (its distance and its direction are two numbers: its place is known when both are)
      x.m = Object.assign({}, x.m, { [dir ? 'fb' : 'fd']: 1 }); if (x.kind === 'powerline' || (x.m.fd && x.m.fb)) { x.m.pos = 1; delete x.m.fd; delete x.m.fb; } }, { keepPanels: first(), fitAgain: true });
  };

  /* ---------- 3: around ---------- */
  const AROUND = ['tree', 'palm', 'tower', 'powerline', 'pole', 'ohtank', 'hoarding', 'neighbour'];
  /* the sides a person sees from the roof: each wall, and the walls round a cut of the house (an L, a T, a U) together as one: they look at one open corner (PL.cutOf). all: the walls of the side */
  const sides = () => { const H = home(); return H && H.poly ? H.poly.map((_, i) => ({ i, e: G.edge(H.poly, i), all: PL.cutOf(H.poly, i, house() && house().cont) })).filter((x) => x.all[0] === x.i && x.all.some((k) => G.edge(H.poly, k).len >= 1000)) : []; };
  const wallsAt = (i) => { const x = sides().find((y) => y.all.includes(i)); return x ? x.all : [i]; };
  // its number and its name, as one sees the house from the road: "1", "Front"; "2, 3", "Corner"; "2 to 4", "Cut-out"
  const sideNo = (all) => (all.length < 2 ? String(all[0] + 1) : all.length < 3 ? (all[0] + 1) + ', ' + (all[1] + 1) : (all[0] + 1) + ' to ' + (all[all.length - 1] + 1));
  const sideName = (all) => (all.length < 2 ? cap(sideWord(all[0])) : all.length < 3 ? 'Corner' : 'Cut-out');
  // in a title: "Front side", "Front right corner", "Rear cut-out"; with its number on the model only where two sides have one name: "Right side 2"
  const sideText = (all) => (all.length < 2 ? sideWord(all[0]) + ' side' : all.length < 3 ? [...new Set(all.map((k) => sideWord(k)))].sort((a, b) => (/front|rear/.test(b) ? 1 : 0) - (/front|rear/.test(a) ? 1 : 0)).join(' ') + ' corner' : sideWord(all[1]) + ' cut-out');
  const sideTitle = (i) => { const all = wallsAt(i), t = sideText(all); return cap(t) + (sides().filter((x) => sideText(x.all) === t).length > 1 ? ' ' + sideNo(all) : ''); };
  // the middle of a side on the plan: of its wall, or of the open corner
  const sideMid = (H, all) => { const a = G.edge(H.poly, all[0]).a, b = G.edge(H.poly, all[all.length - 1]).b; return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; };
  /* what stands at wall i (at any wall of its side): { kind: 'road' | 'open' | 'building', w, text, gap } or null when nobody has said */
  function sideAt(i) {
    const W = world(), H = house(), all = wallsAt(i);
    const w = W.roots.find((x) => x.b.side && all.includes(x.b.side.i)) || W.roots.filter((x) => !x.own && x.kind === 'neighbour' && !x.b.side).find((x) => { const d = PL.wallDists(W, x)[0]; return d && all.includes(d.i) && d.d < 9000; });
    if (w) { const up = w.z1 - H.top, fh = A.fhOf(w.b), n = Math.round(up / fh), d = PL.gapTo(W, w, i); return { kind: 'building', w, n: Math.abs(up - n * fh) < 60 ? n : null, text: Math.abs(up - n * fh) < 60 ? upWord(n) : ((v) => (v > 0 ? '+' : '\u2212') + mm(Math.abs(v)))(PL.topOver(w, H)), gap: d ? Math.max(0, Math.round(d.d)) : 0 }; }
    const s = all.map((k) => PL.sideOf(plan(), k)).find(Boolean);
    return s && s.kind !== 'building' ? { kind: s.kind, text: s.kind === 'road' ? 'Road' : 'Open plot' } : null;
  }
  const upWord = (n) => (n === 0 ? 'Same height' : n < 0 ? 'Lower' : '+' + n + (n === 1 ? ' floor' : ' floors'));
  const nextSide = (after) => { const l = sides(); for (let k = 1; k <= l.length; k++) { const x = l[(l.findIndex((y) => y.i === after) + k + l.length) % l.length]; if (x && !sideAt(x.i)) return x.i; } return null; };
  function aroundStep(t) {
    const list = sides(), i = st.side;
    if (i != null && list.some((x) => x.i === i)) {
      const at = sideAt(i), e = list.find((x) => x.i === i).e, on = (k, v) => !!at && at.kind === k && (v === undefined || at.n === v || (v === -1 && at.n < 0));
      t.appendChild(title(sideTitle(i) + (wallsAt(i).length > 1 ? '' : ', faces ' + RP.sun.compass(PL.bearingOf(world(), e.n))) + (house().cont && house().cont[i] ? ', beyond the roof' : ''),
        // the distance to the building of this side, typed here as well as on its mark on the model (which nobody takes for a button at first)
        sideAt(i) && sideAt(i).w ? h('button', { class: 'gap', data: { act: 'gap' }, onclick: () => gapPad(i) }, 'Gap: ' + (sideAt(i).gap > 30 ? mm(sideAt(i).gap) : 'Adjoining') + ' \u203a') : null));
      t.appendChild(cells([['Road', 'road', 'road'], ['Open plot', 'open', 'open'], ['Lower building', -1], ['Same height', 0], ['1 floor above', 1], ['2 floors above', 2], ['3 floors above', 3], ['Enter height', 'mm']].map(([label, v, k]) => ({ label, key: k || (v === 'mm' ? 'mm' : 'f' + v), on: k ? on(k) : v === 'mm' ? !!(at && at.kind === 'building' && at.n == null) : on('building', v), run: () => (v === 'mm' ? heightAt(i) : k ? answer(i, { kind: k }) : answer(i, { kind: 'building', above: v })) }))));
      t.appendChild(foot(h('button', { class: 'bt tn', data: { act: 'things' }, text: first() ? 'Trees, towers, lines' : 'All sides', onclick: () => { st.side = null; A.redraw(); } }), first() ? next(toPanels(), () => stepDone('a', 3), 'panels') : null));
      return;
    }
    t.appendChild(h('div', { class: 'ad-c low', data: { row: 'sides' } }, list.map((x) => { const a = sideAt(x.i); return h('button', { class: a ? '' : 'todo', data: { side: x.i }, onclick: () => { st.side = x.i; A.redraw(); } }, h('small', { text: sideNo(x.all) + ' ' + sideName(x.all) }), h('span', { text: a ? a.text : 'Not entered' })); })));
    t.appendChild(h('div', { class: 'ad-g', data: { ask: 1 } }, AROUND.slice(0, 3).map((k) => tile(k)), allTile({ ground: 1 })));
    if (first()) t.appendChild(foot(next(toPanels(), () => stepDone('a', 3), 'panels')));
    placed(t, (w) => !w.own);
  }
  /* a side answered by one tap; the next one that is not answered comes by itself. A building there stands against the wall until its gap is typed on the model */
  function answer(i, what) {
    const old = sideAt(i), had = old && old.w ? old.w.b : null, all = wallsAt(i);
    A.change((p) => {
      const same = had && what.kind === 'building' ? p.blocks.find((b) => b.id === had.id) : null;
      if (had && !same) drop(p, had.id);
      if (what.kind === 'building') {
        const b = same || PL.makeBlock(p, 'neighbour', [0, 0]);
        // (beyond a side where the roof goes on: at the end of the roof as it is drawn, not in it)
        const past = PL.reachOf(p, world(), i, b.id);
        if (!same) { b.pts = PL.besideWall(world(), i, past) || b.pts; b.side = Object.assign({ i, gap: past }, past ? { auto: 1 } : {}); b.par = { h: A.S.parapetH, t: A.S.parapetT }; p.blocks.push(b); }
        delete b.floors; delete b.h; delete b.above; delete b.over;
        if (what.over != null) { b.over = what.over; b.how = 'typed'; b.m = Object.assign({}, b.m, { h: 1 }); } else { b.above = what.above; b.how = 'floors'; if (b.m) delete b.m.h; }
        PL.syncAbove(p, A.S);
      }
      for (const k of all) PL.setSide(p, k, what.kind);
      closed(p);
    }, { keepPanels: first(), fitAgain: true });
    st.side = first() || !old ? nextSide(i) : null;
    // the gap of the building just answered is named on the model until the next answer: one tap for a lane
    st.gapOf = what.kind === 'building' ? i : null;
    // (the building just entered may stand before the roof now)
    if (RP.views.hidden(st.res)(CAM.state()) > 0.5) look(2);
    if (house().cont && house().cont[i] && what.kind === 'building' && (what.over > 0 || what.above > 0) && !(had && had.m && had.m.pos)) { gapPad(i); return; }
    A.redraw();
  }
  function drop(p, id) { const ids = [id].concat(PL.descendants(p, id)); p.blocks = p.blocks.filter((b) => !ids.includes(b.id)); p.tables = p.tables.filter((t) => !ids.includes(t.on)); }
  // every side answered and nothing around: that is an answer too (the check "Surroundings not entered")
  function closed(p) { const said = new Set(((p.site && p.site.sides) || []).map((x) => x.wall)); if (sides().every((x) => x.all.some((k) => said.has(k))) && !p.blocks.some((b) => b.own === false && !b.on)) p.site.open = true; else delete p.site.open; }
  const low1 = (t) => t.charAt(0).toLowerCase() + t.slice(1);
  // (as on its card: to the top of its parapet, the usual one until it is said)
  function heightAt(i) {
    const at = sideAt(i), H = house(), par = at && at.w ? (at.w.par ? at.w.par.h : 0) : A.S.parapetH, now = at && at.w ? PL.topOver(at.w, H) : 3200 + par;
    pad({ title: 'Top of building above roof, ' + low1(sideTitle(i)), sub: 'This roof to the top of its parapet' + (par ? ', its parapet ' + mm(par) : '') + '. Below this roof: minus.', known: !!(at && at.w && at.w.b.m && at.w.b.m.h), signed: true, minus: !!(at && at.w && (at.w.b.above || 0) < 0), value: Math.round(now), min: -H.top, max: 100000, onDone: (v) => answer(i, { kind: 'building', over: v - par }) });
  }
  function gapPad(i) {
    const at = sideAt(i);
    if (!at || !at.w) return;
    pad({ known: !!(at.w.b.m && at.w.b.m.pos) || (!at.gap && !(house().cont && house().cont[i])), title: 'Gap, ' + low1(sideTitle(i)), sub: house().cont && house().cont[i] ? 'Edge of the area in use to the building.' : 'Wall of the house to the building.', value: at.gap, min: 0, max: 100000, grid: true, presets: [['Adjoining', 0], ['Lane 3 m', 3000], ['Road 6 m', 6000]].map(([label, value]) => ({ label, value, on: at.gap === value && (!(house().cont && house().cont[i]) || !!(at.w.b.m && at.w.b.m.pos)) })), dim: () => { const w = A.block(at.w.id), d = w && PL.gapTo(world(), w, i); return d ? B().dims.dist(w, { i, e: d.e, inside: false, d: d.d }) : null; },
      onDone: (v) => { A.change((p) => { const b = p.blocks.find((x) => x.id === at.w.id); b.m = Object.assign({}, b.m, { pos: 1 }); if (b.side) { b.side = Object.assign({}, b.side, { gap: v }); PL.keepSides(p, A.S); } else { PL.holdTo(p, A.S, b.id, [{ i, d: v }]); } }, { keepPanels: first(), fitAgain: true }); A.redraw(); } });
  }

  /* ---------- on the model ---------- */
  /* the sides of the house with what stands there; the one that is asked is marked. A tap on a gap changes it */
  AD.labels = function (tools) {
    const { label, scr: scr0, size } = tools;
    if (st.tab !== 'build' || st.mode || st.sel || !st.res || !home()) return;
    // a side whose middle is just past the edge of the view keeps its label at that edge
    const scr = (x, y, z, r) => { const s = scr0(x, y, z); if (!s || !size) return s; if (s[0] < -90 || s[0] > size[0] + 90 || s[1] < -50 || s[1] > size[1] + 50) return null; const m = r || 46; return [Math.max(m, Math.min(size[0] - m, s[0])), Math.max(18, Math.min(size[1] - 18, s[1]))]; };
    const H = home(), W = world(), z = W.house.top + (W.house.par ? W.house.par.h : 0);
    if (st.step === 0 && st.ask === 'cont') { const q = W.house.part || W.house.inner; q.forEach((_, i) => { const e = G.edge(q, i), s = scr((e.a[0] + e.b[0]) / 2, (e.a[1] + e.b[1]) / 2, z); if (s) label(s, (i + 1) + (W.house.cont && W.house.cont[i] ? ' Continues' : ' Edge'), 'sd' + (W.house.cont && W.house.cont[i] ? '' : ' w'), () => toggleCont(i)); }); return; }
    // 7.0.0: which side is the front, while things are put on the roof: they are placed as one stands there
    if (st.step === 1 && (!made(plan()) || made(plan()).r)) { const e = G.edge(H.poly, 0), s = scr((e.a[0] + e.b[0]) / 2 + e.n[0] * 120, (e.a[1] + e.b[1]) / 2 + e.n[1] * 120, z); if (s) label(clearOf(s, 24, 12, tools), 'Front', 'fr').setAttribute('aria-hidden', 'true'); }
    if (st.step !== 2) return;
    for (const { i, e, all } of sides()) {
      // (the number of an open corner stands over it)
      const c = sideMid(H, all), o = all.length > 1 ? 0 : 120, a = sideAt(i), s = scr(c[0] + e.n[0] * o, c[1] + e.n[1] * o, z), no = sideNo(all);
      if (!s) continue;
      // the full label at the side that is asked only: at rest a small number, or the labels would lie over the panels
      const n = label(clearOf(s, i === st.side ? 46 : 12, 14, tools), i === st.side ? '<small>' + no + '</small>' + (a ? a.text : '') : no, i === st.side ? 'sd' : 'sn' + (all.length > 1 ? ' wide' : ''), () => { st.side = i; A.redraw(); }); n.dataset.side = i; n.setAttribute('aria-label', sideTitle(i) + (a ? ', ' + a.text : ', not entered'));
      // a building beside the side that is open: how far it stands off, typed there. A row house adjoins: that is no warning, and at rest nothing is said of it
      // (how far a building beyond the roof stands off is not known until it is typed: gold, and only while its side is open)
      const seen = a && a.w && (!(W.house.cont && W.house.cont[i]) || !!(a.w.b.m && a.w.b.m.pos));
      if (a && a.w && (i === st.side || (seen && i === st.gapOf && !(st.side != null && sideAt(st.side))))) { const off = all.length > 1 ? 0 : Math.max(1400, a.gap / 2 + 700), m = scr(c[0] + e.n[0] * off, c[1] + e.n[1] * off, z); if (m) { if (Math.hypot(m[0] - s[0], m[1] - s[1]) < 34) m[1] = s[1] + ((m[1] < s[1] && s[1] > 48) || s[1] > tools.size[1] - 48 ? -30 : 30); const g = label(clearOf(m, 40, 14, tools), a.gap ? mm(a.gap) : 'Adjoining', 'dd sm' + (seen ? '' : ' g'), () => gapPad(i)); g.dataset.gap = i; } }
    }
  };
  AD.marks = function () {
    if (st.tab !== 'build' || st.mode || !st.res || !home()) return [];
    const H = home(), W = world(), z = W.house.top + (W.house.par ? W.house.par.h : 0) + 12, strip = (i) => { const e = G.edge(H.poly, i), t = 170; return { poly: [e.a, e.b, [e.b[0] - e.n[0] * t, e.b[1] - e.n[1] * t], [e.a[0] - e.n[0] * t, e.a[1] - e.n[1] * t]], z, w: t }; };
    // where the roof goes on past the mapped part, the edge of the part is a line on the roof
    const out = W.house.part && W.house.cont ? [{ poly: W.house.part, z: W.house.top + 14, w: 55 }] : [];
    if (st.step === 2 && st.side != null && !st.sel && H.poly[st.side]) out.push(...wallsAt(st.side).map(strip));
    return out;
  };
  /* a label is never under a button of the view: moved out from under it by the shortest way. hw, hh: half its width and height */
  function clearOf(s, hw, hh, tools) {
    const list = tools.busy ? tools.busy() : [], [vw, vh] = tools.size;
    for (let k = 0; k < 3; k++) {
      const r = list.find((b) => s[0] + hw > b[0] - 4 && s[0] - hw < b[2] + 4 && s[1] + hh > b[1] - 4 && s[1] - hh < b[3] + 4);
      if (!r) break;
      const to = [[r[0] - 5 - hw, s[1]], [r[2] + 5 + hw, s[1]], [s[0], r[1] - 5 - hh], [s[0], r[3] + 5 + hh]].filter((q) => q[0] - hw >= 1 && q[0] + hw <= vw - 1 && q[1] - hh >= 1 && q[1] + hh <= vh - 1).sort((p, q) => Math.hypot(p[0] - s[0], p[1] - s[1]) - Math.hypot(q[0] - s[0], q[1] - s[1]))[0];
      if (!to) break;
      s = to;
    }
    return s;
  }
  /* a thing that is picked: its two distances as lines with their numbers, each to be typed there; what can be done with it in one bar, clear of the thing and of its distances.
     tools: { label, handle, scr, line } of edit.js; quiet: no line (its number is on the pad) */
  AD.onModel = function (w, tools) {
    const { scr } = tools, W = world(), keep = [], m = w.b.m || {}, thing = box(w, scr), at = [scr(w.c[0], w.c[1], w.z1), scr(w.c[0], w.c[1], (w.z0 + w.z1) / 2)].filter(Boolean);
    if (!w.b.att && w.onPar == null && w.id !== (W.house || {}).id) {
      if (w.parent || w.kind === 'neighbour') for (const d of PL.wallDists(W, w).slice(0, 2)) distOn(d, B().dims.dist(w, d), { at, thing, of: PL.refOf(W, w) }, !!m.pos || (m.at || []).includes(d.i), () => B().pads.dist(w, d), keep, tools);
    }
    bar(w.id, acts(w), thing, keep, tools, at[0]);
  };
  /* one distance on the model: its line and its number, which is typed there. it: { at (the middle of the thing on the screen, of its top and of its body), thing (its outline), of (what it is
     measured from) }.
     The thing and its handles stay free for the finger: the number stands on its line or beside it, at the wall more than at the thing, a finger's width (44 px) from the middle of
     the thing, over no handle, no other number and no button of the view. Where there is no such place it is left out: the nearer wall comes first, its number has the better one.
     keep: the places that are taken */
  function distOn(d, f, it, known, type, keep, tools) {
    const { label, scr, line, size } = tools, a = scr(...f.a), b = scr(...f.b);
    if (!a || !b) return;
    const long = Math.hypot(a[0] - b[0], a[1] - b[1]), beside = !d.inside && d.d <= 0, text = beside ? 'Adjoining' : mm(Math.max(0, d.d));
    if (d.d <= 0 && d.inside) return;
    const mid = it.at[0] || b, hw = (22 + text.length * 7.6) / 2, hh = 15, u = long > 6 ? [(a[0] - b[0]) / long, (a[1] - b[1]) / long] : (() => { const v = [a[0] - mid[0], a[1] - mid[1]], l = Math.hypot(v[0], v[1]) || 1; return [v[0] / l, v[1] / l]; })(), n = [-u[1], u[0]];
    const hands = (tools.handles ? tools.handles() : []).concat(tools.busy ? tools.busy() : []), cross = (r, k) => Math.min(r[2], k[2]) - Math.max(r[0], k[0]) > 0 && Math.min(r[3], k[3]) - Math.max(r[1], k[1]) > 0;
    let best = null, least = Infinity;
    // along the line, from its middle to its wall and past it; on the line, then beside it
    for (const t of [0, 0.25, 0.5, 0.5 + 26 / Math.max(1, long), 0.5 + 46 / Math.max(1, long), 0.5 + 66 / Math.max(1, long), -0.2, -0.35]) for (const o of [0, 28, -28, 48, -48]) {
      const q = [Math.max(hw + 4, Math.min(size[0] - hw - 4, (a[0] + b[0]) / 2 + u[0] * long * t + n[0] * o)), Math.max(hh + 4, Math.min(size[1] - hh - 4, (a[1] + b[1]) / 2 + u[1] * long * t + n[1] * o))], r = [q[0] - hw, q[1] - hh, q[0] + hw, q[1] + hh];
      if (it.at.some((c) => Math.hypot(q[0] - c[0], q[1] - c[1]) < 44 || Math.hypot(Math.max(r[0] - 4 - c[0], 0, c[0] - r[2] - 4), Math.max(r[1] - 8 - c[1], 0, c[1] - r[3] - 8)) < 12)) continue;
      if (hands.some((k) => cross(r, k)) || keep.some((k) => cross(r, k))) continue;
      // (the foot of the view between the mark and the Turn pad is the bar's first place)
      const cost = Math.abs(t) * long * 0.6 + Math.abs(o) * 0.9 + (it.thing ? under(it.thing, r) / 12 : 0) + (r[3] > size[1] - 60 && r[2] > 72 && r[0] < size[0] - 66 ? 80 : 0);
      if (cost < least) { least = cost; best = q; }
    }
    if (d.d > 0 && long > 6) line(a, b, known ? '' : 'gd');
    if (!best) return;
    const el = label(best, text, 'dd num' + (beside ? ' sm' : known ? '' : ' g'), type); el.dataset.dist = d.i; el.setAttribute('aria-label', (d.inside ? 'From ' : 'Gap to ') + PL.sideName(d, it.of));
    keep.push([best[0] - hw - 2, best[1] - hh - 3, best[0] + hw + 2, best[1] + hh + 3]);
  }
  AD.onTable = function (g, tools) {
    const keep = [], thing = boxOf([].concat(...g.panels.map((p) => p.corners)), tools.scr), at = [tools.scr(g.t.cx, g.t.cy, g.base + ((g.front0 || 0) + (g.back0 || 0)) / 2 + (g.dz || 0))].filter(Boolean);
    if (!g.ours && g.surf) for (const d of PL.fromWalls(g.foot, g.surf).slice(0, 2)) distOn(d, B().dims.table(g, d), { at, thing, of: g.surf }, true, () => RP.solarui.typeDist(g, d), keep, tools);
    // the mark of the optimised position is tapped to move the table there: the bar keeps clear of it, and where there is no room for both the mark stands right beside the bar (half of it lay under the bar)
    const v = document.getElementById('view').getBoundingClientRect(), best = document.querySelector('[data-best]'), at4 = (n) => { const r = n.getBoundingClientRect(); return [r.left - v.left, r.top - v.top, r.right - v.left, r.bottom - v.top]; };
    if (best) { const r = at4(best); keep.push([r[0] - 3, r[1] - 3, r[2] + 3, r[3] + 3]); }
    bar(g.id, RP.solarui.acts(g), thing, keep, tools, at[0]);
    const q = best && document.querySelector('.ad-q');
    if (q) { const a = at4(q), r = at4(best); if (r[2] > a[0] && r[0] < a[2] && r[3] > a[1] - 4 && r[1] < a[3] + 4) best.style.top = parseFloat(best.style.top) + (a[1] + a[3] > tools.size[1] ? a[1] - 5 - r[3] : a[3] + 5 - r[1]) + 'px'; }
  };
  /* the outline of a thing on the screen: the hull of its corners, a little wider */
  function boxOf(pts, scr) {
    const s = pts.map((q) => scr(q[0], q[1], q[2])).filter(Boolean).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    if (s.length < 3) return null;
    const half = (l) => { const o = []; for (const p of l) { while (o.length > 1 && (o[o.length - 1][0] - o[o.length - 2][0]) * (p[1] - o[o.length - 2][1]) - (o[o.length - 1][1] - o[o.length - 2][1]) * (p[0] - o[o.length - 2][0]) <= 0) o.pop(); o.push(p); } o.pop(); return o; };
    const q = half(s).concat(half(s.slice().reverse())), c = [q.reduce((a, v) => a + v[0], 0) / q.length, q.reduce((a, v) => a + v[1], 0) / q.length];
    return q.map((v) => { const l = Math.hypot(v[0] - c[0], v[1] - c[1]) || 1; return [v[0] + ((v[0] - c[0]) / l) * 12, v[1] + ((v[1] - c[1]) / l) * 12]; });
  }
  const box = (w, scr) => boxOf(G.bbox(w.poly).length ? [].concat(...w.poly.map((v) => [[v[0], v[1], w.z0], [v[0], v[1], w.z1]])) : [], scr);
  function acts(w) {
    if (w.id === (house() || {}).id) return [];
    const b = B(), out = [];
    if (w.b.pts && !w.b.att && w.onPar == null && w.kind !== 'floor') out.push(['rotate', 'Rotate 90\u00b0', () => AD.turn(w), 'turn90']);
    if (!w.b.att && w.kind !== 'floor' && w.kind !== 'powerline') out.push(['move', 'Move', () => AD.choose(w.kind === 'tree' && w.b.form === 'palm' ? 'palm' : w.kind, { moving: w.id }), 'move']);
    out.push(['copy', 'Duplicate', () => b.copy(w), 'copy'], ['trash', 'Delete', () => b.del(w), 'delete']);
    return out;
  }
  AD.acts = acts;
  // how much of a rectangle of the screen lies over an outline: counted on a grid of points
  function under(poly, r) { let n = 0; for (let i = 0; i < 12; i++) for (let j = 0; j < 4; j++) if (G.inPoly(poly, r[0] + ((i + 0.5) / 12) * (r[2] - r[0]), r[1] + ((j + 0.5) / 4) * (r[3] - r[1]))) n++; return (n / 48) * (r[2] - r[0]) * (r[3] - r[1]); }
  /* the bar stands at the foot of the view, else at its head, where it lies over neither the thing nor its two distances. Over a button of the view last of all: a tap on the one would be a
     tap on the other */
  function bar(id, list, thing, keep, tools, mid) {
    if (!list.length || !tools.put) return;
    const vw = tools.size[0], vh = tools.size[1], more = st.bare === id, items = more ? list.concat([['more', 'More', () => { st.bare = null; A.redraw(); }, 'more']]) : list, tight = vw < 400;
    // with five of them, and on a narrow phone, "Rotate" is without its degrees (a screen reader hears them). 7.0.0: at 360 px the four stand between the mark of the result and the Turn pad
    const short = (t) => (items.length > 4 || tight ? t.replace(/ \d+\u00b0$/, '') : t), wide = (x) => (tight ? Math.max(44, Math.round(short(x[1]).length * 6.1) + 11) : Math.max(46, Math.round(short(x[1]).length * 6.4) + 14)), w = items.reduce((a, x) => a + wide(x), 8), hh = 52, turn = (tools.busy ? tools.busy() : []).find((r) => r.turn), L = A.mainLine && A.mainLine(), mark = 72 + 9 * (L && L.n ? String(L.n).length + String(st.res.count).length : 0), busy = (tools.busy ? tools.busy() : []).filter((r) => !r.pill).concat(first() ? [] : [[10, vh - 56, mark, vh - 10]]), hands = tools.handles ? tools.handles() : [];   // (the mark of the result comes and goes: its place stays free, wide enough for its "2/7". While a new plan is entered there is none, and its five actions stood across the middle of the roof)
    const xs = [6, mark + 3, turn ? turn[0] - 3 - w : 76, (vw - w) / 2, vw - w - 6].filter((x) => x >= 0), spots = [].concat(...[vh - hh - 8, 8, 62, vh - hh - 72].map((y) => xs.map((x) => [x, y]))), over = (q) => { const r = [q[0], q[1], q[0] + w, q[1] + hh], hit = (k, m) => (k ? Math.max(0, Math.min(r[2], k[2]) - Math.max(r[0], k[0])) * Math.max(0, Math.min(r[3], k[3]) - Math.max(r[1], k[1])) * m : 0); return (mid && mid[0] > r[0] - 24 && mid[0] < r[2] + 24 && mid[1] > r[1] - 24 && mid[1] < r[3] + 24 ? 1e5 : 0) + (thing ? under(thing, r) : 0) + keep.reduce((a, k) => a + hit(k, 4), 0) + hands.reduce((a, k) => a + hit(k, 4), 0) + busy.reduce((a, k) => a + hit(k, 60), 0); };
    let best = spots[0], least = Infinity;
    const look = (l) => { for (const q of l) { const v = over(q); if (v < least - 1) { least = v; best = q; } } };
    look(spots);
    // each of the usual places lies over a distance or a handle: the lines between them as well
    if (least > 300) for (let y = vh - hh - 22; y > 58 && least > 300; y -= 14) look(xs.map((x) => [x, y]));
    const el = h('div', { class: 'ad-q', data: { quick: id, over: Math.round(least), foot: best[1] > vh / 2 ? Math.round(vh - best[1] - 2) : 0 }, style: { left: best[0] + 'px', top: best[1] + 'px' } }, items.map((x) => { const n = h('button', { data: { act: x[3] }, 'aria-label': x[1], style: { width: wide(x) + 'px' } }, ic(x[0], 20), h('span', { text: short(x[1]) })); RP.edit.press(n, () => x[2]()); return n; }));
    el.addEventListener('pointerdown', (e) => e.stopPropagation());
    tools.put(el);
  }
  /* a quarter round, its distances kept: against its walls it stays there */
  AD.turn = function (w) {
    const W = world(), held = PL.heldBy(W, w), change = (p) => { PL.turnBy(p, [w.id].concat(PL.descendants(p, w.id)), w.c, Math.PI / 2); const b = p.blocks.find((x) => x.id === w.id); if (b.m && (b.m.e0 || b.m.e1)) { const a = b.m.e0; b.m = Object.assign({}, b.m, { e0: b.m.e1, e1: a, e2: b.m.e1, e3: a }); for (const k of ['e0', 'e1', 'e2', 'e3']) if (!b.m[k]) delete b.m[k]; b.pts = b.pts.slice(3).concat(b.pts.slice(0, 3)); } else if (b.pts) b.pts = b.pts.slice(3).concat(b.pts.slice(0, 3)); if (held.length) PL.holdTo(p, A.S, w.id, held); };
    if (!PL.misfit(W, w)) { const q = PL.clone(plan()); change(q); const W2 = PL.world(q, A.S), bad = PL.misfit(W2, W2.by.get(w.id)); if (bad) { toast('Does not fit when rotated: ' + PL.misfitText(bad, { short: true }) + '.'); return; } }
    A.change(change, { keepPanels: first(), fitAgain: true });
  };

  /* ---------- what is still to be measured ---------- */
  /* the numbers that can change the shade or a fit (the engine decides: RP.report.pending), as one small count; 0 until the roof is entered or while it is being worked out */
  AD.required = function () {
    const p = plan(), P = st.res && st.res.pending;
    return !P || st.temp || first() || !st.res.count ? 0 : P.n;
  };
  AD.measure = function () {
    // 7.0.0: a plan from a phone call is measured from its first number: said once, then its numbers are asked as on any roof
    if (plan().told) {
      const n = AD.required();
      sheet({ title: 'Measure on site', sub: 'The numbers of this plan were given by phone. On site each of them is measured.', low: true, content: (api) => h('div', { class: 'acts pad', style: { marginTop: '10px' } },
        h('button', { class: 'bt f bl', data: { act: 'onsite' }, onclick: () => { api.close(); const P = st.res.pending; A.change((p) => PL.untold(p), { keepPanels: true }); if (P && st.res && !st.res.pending) st.res.pending = P;   /* (the same list: nothing was measured before either) */ setTimeout(() => { if (st.plan && !st.plan.told) AD.measure(); }, 220); } }, ic('ruler', 18), 'Start measuring' + (n ? ' · ' + n + ' required' : '')),
        h('button', { class: 'bt gy bl', text: 'Later', onclick: () => api.close() })) });
      return;
    }
    // (what is a question and no number opens its step: nothing entered on the roof, or around it)
    const P = RP.report.pending(plan(), A.S, st.res), l = P.required.filter((x) => x.what !== 'open' && x.what !== 'bare');
    if (!l.length) { if (P.required.length) { A.setTab('build'); go(P.required.some((x) => x.what === 'bare') ? 1 : 2); } return; }
    B().runMeasure(l);
  };

  /* the start of a new plan: with a lead at once; without one its customer's name and the city are asked, nothing else */
  AD.start = function (o) {
    const S = A.S, L = o.lead || null, f = L ? RP.arka.form(L) : {}, city = L ? RP.cities.match([L.city, L.area, L.address], S) || (L.lat != null && L.lng != null ? RP.cities.nearest(L.lat, L.lng, S).city : null) : null;
    const make = (name, c) => A.newPlan(Object.assign({ customer: name, mobile: '', address: '', floors: 2 }, f, name ? { customer: name } : {}, { floors: f.floors || 2, city: c }), { lead: L, told: o.told });
    if (L && city) return make('', city);
    let c = city || RP.settings.city(), name = f.customer || '';
    const s = sheet({ title: 'New plan', sub: L ? 'Lead ' + (L.code || '') + ': the city is not entered in Arka.' : null, content: (api) => [
      L ? null : h('div', { class: 'field' }, h('label', { text: 'Customer name' }), h('input', { class: 'inp', type: 'text', placeholder: 'Name', value: name, data: { f: 'name' }, oninput: (e) => { name = e.target.value; } })),
      h('div', { class: 'g', style: { marginTop: '6px' } }, h('button', { class: 'kv', data: { f: 'city' }, onclick: () => AD.citySheet({ id: c && c.id, onPick: (x) => { c = x; api.refresh(); } }) }, h('span', { class: 'k', text: 'City' }), h('span', { class: 'vv', text: c ? c.name : 'Select' }))),
      h('div', { class: 'acts pad', style: { marginTop: '16px' } }, h('button', { class: 'bt f bl', data: { act: 'start' }, text: 'Start', onclick: () => { if (!c) { AD.citySheet({ onPick: (x) => { c = x; api.refresh(); } }); return; } api.close(); make(name.trim(), c); } }))] });
    return s;
  };
  /* the screens by a name, for the checks and the emulator's pictures (index.html?demo=1&sheet=...): quick, a new plan's first question; step-roof, step-on, step-around; place-<kind>,
     a place asked for; newplan, the start of a plan without a lead */
  AD.demo = function (name) {
    if (name === 'newplan') return AD.start({});
    if (name === 'quick') { A.change((p) => { p.made = {}; }, quietly); st.tab = 'build'; AD.begin(plan()); A.sceneSync(); A.redraw(); return; }
    const i = ['step-roof', 'step-on', 'step-around'].indexOf(name);
    if (i >= 0) { A.setTab('build'); go(i); } else if (name.indexOf('place-') === 0) { A.setTab('build'); AD.choose(name.slice(6)); }
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);

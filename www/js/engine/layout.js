/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved.
   Developed by Shravan Chaudhary for ST Green Energy, Agra. Proprietary software:
   not for copying or redistribution without his written permission. */
/* Placing the panels by themselves. For the size asked (kW, a number of panels, or all that fit)
   the app tries every spot of every roof of our house where panels may go, along the walls or
   square to the south, and keeps the one with the most sun and no shade on 21 December 9 to 3.
   A size that does not fit as one table is split over two or more. */
(function (root) {
  const RP = root.RP || (root.RP = {});
  const G = RP.geo, PL = RP.plan, SO = RP.solar, SH = RP.shade, K = RP.kit;
  const rad = (d) => (d * Math.PI) / 180;

  /* the ways a table may run on a roof: along its walls, the one facing nearest the south (and a
     second when a roof is not square), or square to the south */
  // 7.0.0: laid out by the sun of the plan's city (S itself for a plan without one and for the company's own place)
  const own = (plan, S) => (RP.cities && RP.cities.settings ? RP.cities.settings(plan, S) : S);
  function wallWays(surf, W) {
    const cand = new Map();
    for (let i = 0; i < surf.inner.length; i++) {
      const e = G.edge(surf.inner, i);
      if (e.len < 1200) continue;
      const a = G.angDeg(e.d);
      for (let k = 0; k < 4; k++) {
        const az = G.norm360(a + 90 * k), off = Math.abs(G.norm180(G.norm360(W.faces - az) - 180));
        const key = Math.round(az) % 360;
        if (!cand.has(key) || cand.get(key).len < e.len) cand.set(key, { az, off, len: e.len });
      }
    }
    return [...cand.values()].sort((a, b) => a.off - b.off || b.len - a.len);
  }
  function directions(plan, surf, W) {
    if (plan.solar.facing === 'south') return [G.norm360(W.faces - 180)];
    const list = wallWays(surf, W);
    if (!list.length) return [G.norm360(W.faces - 180)];
    return list.filter((x) => x.off <= list[0].off + 10).slice(0, 2).map((x) => x.az);
  }
  /* 7.0.0 (the fifth improvement round: a house in Lucknow that faces 40: 6 panels to the south-west and 3 to the south-east, one table turned for 4% more units, and nobody told that each direction needs an input of
     its own at the inverter): THE TABLES OF A SYSTEM LOOK ONE WAY, the one in which it makes the most; two ways only where one leaves panels out. Where two walls at a right angle lie nearly alike to the south
     (directions gives both): those ways, each as directions would give it alone; null where there is one */
  const ASIDE = 45, sameWay = (a, b) => Math.abs(G.norm180((a || 0) - (b || 0))) < ASIDE;
  function waysApart(plan, surfs, W) {
    const all = [];
    for (const s of surfs) for (const a of directions(plan, s, W)) if (!all.some((b) => sameWay(a, b))) all.push(a);
    return all.length < 2 ? null : all.map((a) => Object.assign((s) => { const d = directions(plan, s, W), m = d.filter((x) => sameWay(x, a)); return m.length ? m : d.slice(0, 1); }, { az: a }));
  }
  // the ways the tables of ours look, each with its panels, the most first: [{ deg (from north), n }]
  function waysNow(gs) {
    const out = [];
    for (const g of gs) { if (g.ours === false) continue; const x = out.find((y) => sameWay(y.az, g.t.az)); if (x) x.n += g.count; else out.push({ az: g.t.az || 0, deg: Math.round(G.norm360(g.facing)), n: g.count }); }
    return out.sort((a, b) => b.n - a.n);
  }
  /* 7.0.0 (the first improvement round: a row house in Pune that faces 250: "5 kW does not fit, space for 8 of 9 panels", while a 10-panel table stands along the other wall with 7,860 units instead of 6,180): the
     other ways, for a size that comes short along the wall nearest the south. First along the other walls, then true south; then the best of these stands and what is still missing is looked for in any of the ways.
     None that looks more than TURN from the south: tilted away from the sun. Only then is it said that a size does not fit. At a tilt of 12 degrees a table that looks west makes about 5% less than one that looks
     south; a table that is not there makes nothing. Of 80 row houses 8 came short of 5 kW before and 3 do now, one of them had no table at all */
  const FEW = 5000;      // places looked at for one table one way: about a tenth of a second on a phone
  const TURN = 112, GAIN = 0.03;     // (GAIN: 3% more units a year, or the tables stay along the wall nearest the south. Claude's numbers, open points)
  function otherWays(plan, surfs, W) {
    const south = G.norm360(W.faces - 180), first = new Map(), rest = new Map(), near = (a, b, d) => Math.abs(G.norm180(a - b)) < d;
    for (const s of surfs) { const d = directions(plan, s, W); first.set(s.id, d); rest.set(s.id, wallWays(s, W).map((x) => (x.off <= TURN ? x.az : null)).filter((a, i, l) => a != null && !d.some((b) => near(a, b, 0.6)) && !l.slice(0, i).some((b) => b != null && near(a, b, 0.6))).slice(0, 4)); }
    const of = (m) => (s) => m.get(s.id) || [], off = surfs.some((s) => !of(first)(s).concat(of(rest)(s)).some((a) => near(a, south, 10)));
    return { ways: (surfs.some((s) => rest.get(s.id).length) ? [of(rest)] : []).concat(off ? [() => [south]] : []), all: (s) => of(first)(s).concat(of(rest)(s)) };
  }

  /* the roofs of our house where panels may go */
  // 7.0.0: of a roof-only plan the part that was mapped (w.use): the places are looked for in it alone
  const partOf = (w) => (w && w.use ? Object.assign({}, w, { inner: w.use, c: G.centroid(w.use), area: Math.abs(G.area(w.use)) }) : w);
  function roofs(W) {
    // (7.0.0: concrete roofs only: RP.plan.ROOFS)
    return W.ours.filter((w) => PL.takesPanels(w)).map(partOf).filter((w) => w.area > 3e6);
  }
  /* 7.0.0: why a plan has no roof for panels of ours: the one line of its roof type, or that no roof is set for them */
  function noRoof(W) {
    const w = W.house && PL.roofLine(PL.roofOf(W.house.b)) ? W.house : W.ours.find((x) => x.k.solar && PL.roofLine(PL.roofOf(x.b)));
    return w ? PL.roofLine(PL.roofOf(w.b)) : 'No roof of the house is set for panels. Select a roof and enable Panels on top.';
  }

  /* The panel columns of each set of a table, left to right: a table of joined sets ('2x3+2x3') is
     split where the purlins of two sets lap (or at the frame they share); any other table is one set. */
  function setsOf(g) {
    const all = [];
    for (let c = 0; c < g.cols; c++) all.push(c);
    const kg = g.kg;
    if (!kg || !kg.joined) return [all];
    const z = K.sizeOf(kg.kit, kg.key);
    const bays = z ? K.baysOf(z) : [];
    const cuts = [];
    bays.forEach((b, i) => {
      if (b.joint) cuts.push((kg.us[i] + kg.us[i + 1]) / 2);
      else if (i > 0 && b.at === 0 && !bays[i - 1].joint) cuts.push(kg.us[i]);
    });
    if (!cuts.length) return [all];
    const uOf = (c) => -g.Wu / 2 + c * (g.pw + g.gapU) + g.pw / 2;
    // a panel over a joint (5 wide panels on two 3 kW sets): the sets do not split the columns
    if (all.some((c) => cuts.some((x) => Math.abs(uOf(c) - x) < g.pw / 2))) return [all];
    const sets = cuts.map(() => []).concat([[]]);
    for (const c of all) {
      let k = 0;
      while (k < cuts.length && uOf(c) >= cuts[k]) k++;
      sets[k].push(c);
    }
    return sets.filter((x) => x.length);
  }

  /* The empty places of a table that has more places than panels. how (Settings):
     'front' (default) the middle of each set, front (low) row first (Bharat, 6 Dec);
     'back'  the middle of each set, back (high) row first;
     'end'   whole columns from the end with less sun, so the panels that stay are together.
     With 'front' and 'back' a place in shade on the check day (21 December) stays empty first,
     since a panel there loses units, and the sets of a joined table take turns. Returns the slot
     numbers, i = row * cols + column, row 0 the front row. */
  function emptyPlaces(g, extra, sunOf, shadeOf, how) {
    const R = g.rows, C = g.cols;
    if (how === 'end') {
      const col = (c) => { const ids = []; for (let r = 0; r < R; r++) ids.push(r * C + c); return ids; };
      const pickFrom = (ids, n) => ids.slice().sort((a, b) => sunOf(a) - sunOf(b) || b - a).slice(0, n);
      const sum = (ids) => ids.reduce((a, i) => a + sunOf(i), 0);
      let lo = 0, hi = C - 1, todo = extra, skip = [];
      while (todo > 0 && lo <= hi) {
        const n = Math.min(R, todo), left = pickFrom(col(lo), n), right = pickFrom(col(hi), n);
        const takeLeft = lo === hi || sum(left) < sum(right);
        skip = skip.concat(takeLeft ? left : right);
        if (n === R) { if (takeLeft) lo++; else hi--; }
        todo -= n;
      }
      return skip.sort((a, b) => a - b);
    }
    const sets = setsOf(g);
    const order = sets.map((cols) => {
      const mid = (cols[0] + cols[cols.length - 1]) / 2, ids = [];
      for (const c of cols) for (let r = 0; r < R; r++) ids.push({ i: r * C + c, d: Math.abs(c - mid), row: how === 'back' ? R - 1 - r : r });
      ids.sort((a, b) => shadeOf(b.i) - shadeOf(a.i) || a.d - b.d || a.row - b.row || sunOf(a.i) - sunOf(b.i) || a.i - b.i);
      return ids.map((x) => x.i);
    });
    const took = sets.map(() => 0), skip = [];
    for (let n = 0; n < extra; n++) {
      // a place in shade first, then the set with the fewest empty places, then the one with less sun
      let k = -1;
      for (let s = 0; s < sets.length; s++) {
        if (took[s] >= order[s].length) continue;
        if (k < 0) { k = s; continue; }
        const a = order[s][took[s]], b = order[k][took[k]];
        const better = shadeOf(a) !== shadeOf(b) ? shadeOf(a) > shadeOf(b) : took[s] !== took[k] ? took[s] < took[k] : sunOf(a) < sunOf(b);
        if (better) k = s;
      }
      if (k < 0) break;
      skip.push(order[k][took[k]++]);
    }
    return skip.sort((a, b) => a - b);
  }

  async function place(plan, S0, opts) {
    const S = own(plan, S0);
    const o = opts || {};
    // 7.0.0: with a floor planned on an upper floor of ours the tables stand where they make the most once it stands (RP.plan.withPlanned)
    const later = o.later ? null : PL.withPlanned(plan, S);
    if (later) { const r = await place(later, S0, Object.assign({}, o, { later: true })); if (r) { plan.tables = later.tables; plan.solar.mode = later.solar.mode; } return r; }
    const pause = o.pause || null, cancelled = o.cancelled || (() => false);
    // 6.17.0: a table the person locked stays where it is; the rest is laid out round it, for the panels still wanted.
    // o.all: every table of ours is laid out again (Layout options, Auto)
    plan.tables = plan.tables.filter((t) => t.ours === false || (!o.all && t.locked));
    const held = plan.tables.some((t) => t.ours !== false);
    plan.solar.mode = held ? 'hand' : 'auto';
    const want0 = SO.panelsWanted(plan);
    const W = PL.world(plan, S);
    const surfs = roofs(W);
    if (!surfs.length) return { placed: 0, want: want0, why: noRoof(W) };
    const st = plan.solar.structure;
    const built = SO.build(plan, W, S), theirs = built.filter((g) => !g.ours), fixed = built.filter((g) => g.ours);
    const have = fixed.reduce((a, g) => a + g.count, 0), want = want0 === Infinity ? Infinity : Math.max(0, want0 - have);
    if (!want) return { placed: have, want: want0, why: '' };
    const maps = new Map(), base = { pause, cancelled, st, theirs, trace: o.trace || null, weigh: !!o.weigh, out: !!o.out, bare: fixed.concat(theirs) };
    // one layout, as the search found it: { list: [{ t, g, count, score }], n, ... }. azs: the ways the tables may run (none: along the wall nearest the south); on: tables that stand already
    // trial: looked for in wider steps; the layout that is taken is moved to its best places afterwards (refine)
    const lay = async (azs, on, left, trial, only) => {
      const ctx = Object.assign({}, base, { azs, trial, only, fixed: fixed.concat(on), have: have + on.reduce((x, g) => x + g.count, 0), want0 }), r = await (st.kind === 'prefab' ? placeKit : placeCut)(plan, S, W, surfs, left, maps, ctx);
      return r && !cancelled() ? Object.assign(r, { ctx, n: r.list.reduce((x, y) => x + y.count, 0) }) : null;
    };
    const apart = o.azs || plan.solar.facing === 'south' ? null : waysApart(plan, surfs, W);
    let r = null;
    if (apart) {
      // one way after the other, first the way of the tables that are locked; both together only for panels that find no place in one
      const own1 = fixed.length ? apart.findIndex((f) => fixed.every((g) => sameWay(g.t.az, f.az))) : -1, val = (x) => (x.cand ? worth(x.cand) : x.list.reduce((s, y) => s + y.score, 0));
      for (const azs of own1 >= 0 ? [apart[own1]] : apart) {
        // the size stands in the first way: the other one is worked out only where it could make more, were it without any shade
        if (r && r.cand && r.n >= want) {
          const y = r.cand.y, g = r.list[0].g, f = (az) => SH.directionFactor(Math.round(g.tiltDeg * 10) / 10, G.norm360(W.faces - az), S.location), at = azs(surfs.find((q) => q.id === r.list[0].t.on) || surfs[0]);
          if (!above((Math.max(...at.map(f)) * y.full) / f(g.t.az || 0), worth(r.cand), NEAR)) continue;
        }
        const x = await lay(azs, [], want, want === Infinity);
        if (!x) return null;
        if (!r || x.n > r.n || (x.n === r.n && x.n && above(val(x), val(r), NEAR))) r = x;
      }
      if (want === Infinity || r.n < want) { const x = await lay(null, [], want, want === Infinity); if (!x) return null; if (x.n > r.n) r = x; }
    } else r = await lay(o.azs || null, [], want, want === Infinity);
    if (!r) return null;
    const first = r.n, short = () => want === Infinity || r.n < want;
    let more = 0;
    // 7.0.0: before a size is called too big: the other walls, true south, and the rest in any way (otherWays). Nothing of a layout that loses is worked out further than its places
    if (short() && !r.stop && !o.azs && plan.solar.facing !== 'south') {
      const { ways, all } = otherWays(plan, surfs, W), sum = (x) => x.list.reduce((s, y) => s + y.score, 0);
      for (const azs of ways) {
        if (!short() || (want === Infinity && r.n && azs === ways[ways.length - 1] && ways.length > 1)) break;     // (true south across a roof: for all that fits only where nothing else does)
        const x = await lay(azs, [], want, true);
        if (!x) return null;
        if (x.n > r.n || (x.n && x.n === r.n && sum(x) > sum(r) * (1 + NEAR))) r = x;
      }
      // what is still missing, beside the tables that stand; not for one panel, whose table would be all but empty
      if (short() && r.n && (want === Infinity || want - r.n > 1)) {
        const x = await lay(all, r.list.map((y) => y.g), want === Infinity ? want : want - r.n, true);
        if (!x) return null;
        if (x.n > 1) r = Object.assign({}, r, { list: r.list.concat(x.list), n: r.n + x.n, cands: null, mixed: true });
      }
    }
    // and where the size stands, but in more shade than a turn costs: the other walls make more on some roofs (that house in Pune: 780 units a panel towards the south, 797 towards the west)
    else if (!short() && r.cand && !r.early && !o.azs && plan.solar.facing !== 'south') {
      const { ways } = otherWays(plan, surfs, W), y = r.cand.y, g = r.list[0].g, f = (az) => SH.directionFactor(Math.round(g.tiltDeg * 10) / 10, G.norm360(W.faces - az), S.location), at = ways.length ? ways[0](r.list[0].t.on === surfs[0].id ? surfs[0] : surfs.find((s) => s.id === r.list[0].t.on)) : [];
      // (or where the tables stand over a wall that is shared with the house next door, or before the door to the roof)
      if (at.length && (y.shared || y.tight || y.shut || Math.max(...at.map(f)) * y.full > made(y) * f(g.t.az || 0) * (1 + GAIN))) {
        // first the option that won, in wide steps; the others only where that makes more
        const better = (x) => x.cand && x.n >= r.n && above(worth(x.cand), worth(r.cand), GAIN);
        let x = await lay(ways[0], [], want, true, r.cand.mix);
        if (x && better(x)) x = await lay(ways[0], [], want);
        if (!x) return null;
        if (better(x)) { more = made(x.cand.y) / made(y) - 1; r = x; }
      }
    }
    const list = await roomier(plan, S, W, await clearDays(plan, S, W, await refine(plan, S, W, surfs, r.list, maps, Object.assign({}, r.ctx, { fixed, trial: false }), r.mixed ? { azs: (surf, t) => [t.az] } : null), Object.assign({}, r.ctx, { fixed })), Object.assign({}, r.ctx, { fixed }));
    if (!list) return null;
    // 7.0.0: whatever the search did, a table that does not stand beside the others is not laid (the smallest of those goes first)
    for (let bad = 1; bad && list.length; ) {
      const all = fixed.concat(list.map((b) => b.g), theirs);
      bad = list.filter((b) => !SO.fits(plan, b.g, W, S, all.filter((g) => g !== b.g)).ok).sort((a, b) => a.count - b.count)[0];
      if (bad) list.splice(list.indexOf(bad), 1);
    }
    for (const b of list) plan.tables.push(b.t);
    const n = list.reduce((x, b) => x + b.count, 0), out = { placed: n + have, want: want0, why: !n && r.why ? r.why : want !== Infinity && n < want ? (n + have ? (n + have) + ' of ' + want0 + ' panels placed.' : 'No table size fits on this roof.') : r.note || '' };
    // the options weighed, the one taken first and as it stands now: [{ sizes, spare, tables, chosen }]; null when the search ended at the first good one (there may be more: the sheet weighs them all)
    if (r.cands && r.cands.length && !r.early) { const mine = JSON.parse(JSON.stringify(list.map((b) => b.t))); out.options = r.cands.slice().sort((a, b) => (a === r.cand ? -1 : b === r.cand ? 1 : worth(b) - worth(a) || order(a, b))).map((c) => ({ sizes: c.mix.sizes.slice(), spare: c.mix.spare, chosen: c === r.cand, tables: c === r.cand ? mine : c.got.map((x) => JSON.parse(JSON.stringify(x.t))) })); }
    // where they do not run along the wall nearest the south: the ways they look, and how many panels that wall would take
    const byWall = new Map(surfs.map((s) => [s.id, directions(plan, s, W)])), odd = list.filter((b) => !(byWall.get(b.t.on) || []).some((a) => Math.abs(G.norm180(a - (b.t.az || 0))) < 0.6));
    if (odd.length && !o.azs) out.turned = { ways: [...new Set(odd.map((b) => Math.round(G.norm360(W.faces - b.t.az))))], first: first + have, more };
    return out;
  }
  /* a structure cut to size at the site: one table after the other, the biggest that fits */
  async function placeCut(plan, S, W, surfs, want, maps, ctx) {
    const list = [];
    let left = want;
    for (let round = 0; round < 6 && left > 0; round++) {
      const best = await bestTable(plan, S, W, surfs, left, ctx.fixed.concat(list.map((x) => x.g)), maps, ctx);
      if (ctx.cancelled()) return null;
      if (!best) break;
      list.push(best);
      left -= best.count;
      if (want === Infinity && best.count <= 1) break;
    }
    return { list, why: 'The panels do not fit on the roof.' };
  }

  /* 6.17.0: the locked tables that cannot stay when the plan's size is laid out: their panels are more than the size
     takes. The last locked first. [{ id, count }], and the panels the size takes */
  function lockedOver(plan, S) {
    const want = SO.panelsWanted(plan);
    if (want === Infinity) return { over: [], want };
    const W = PL.world(plan, S), gs = SO.build(plan, W, S).filter((g) => g.ours && g.t.locked);
    let have = gs.reduce((a, g) => a + g.count, 0);
    const over = [];
    for (let i = gs.length - 1; i >= 0 && have > want; i--) { over.push({ id: gs[i].id, count: gs[i].count }); have -= gs[i].count; }
    return { over, want };
  }

  /* The prefabricated kit: its tables come in fixed sizes, and joined ones up to 20 panels. For a number of panels
     every way of making it is tried in the order of K.options (the fewest empty places, then the fewest tables), each
     table at its best place; the first that fits whole is kept, and then moved to where the system makes the most units
     a year (refine). "All that fit": the biggest table that fits, again and again. Glass is never put past the outside
     of the house by the app itself.
     6.16.0: where that way loses much to shade, the next ones with no more empty places are tried too, and one that
     makes 1.5% more in a year is taken: two tables on two sides of a mumty where one long table stood in its shade. */
  async function placeKit(plan, S, W, surfs, want, maps, ctx) {
    const so = plan.solar, kit = so.kit || K.KIT, sizes = SO.sizesOf(plan).slice().reverse();   // biggest first
    if (!sizes.length) return { list: [], stop: true, why: 'This panel does not fit the kit. Select another panel or structure.' };
    const cap = (k) => K.slots(kit, k, so.W);
    const memo = new Map(), room = new Map(), fx = ctx.fixed || [], have = ctx.have || 0;
    const one = async (size, count, placed, pull) => {
      const key = size + ':' + count + ':' + (pull || '') + '|' + sig(placed);
      if (memo.has(key)) return memo.get(key);
      let best = null;
      // a joined table with two different ends stands either way round
      for (const k of K.mixedKey(size) ? [size, K.partsOf(size).reverse().join('+')] : [size]) {
        const b = await search(plan, S, W, surfs, { size: k }, count, placed, maps, Object.assign({}, ctx, { pull }));
        if (ctx.cancelled()) return null;
        if (b && (!best || b.score > best.score + 1e-4)) best = b;
      }
      memo.set(key, best);
      return best;
    };
    // a size with no room of its own anywhere is not tried again with others
    const hasRoom = async (size) => {
      if (!room.has(size)) {
        let ok = false;
        for (const k of K.mixedKey(size) ? [size, K.partsOf(size).reverse().join('+')] : [size]) if (!ok) ok = !!(await search(plan, S, W, surfs, { size: k }, cap(k), fx, maps, Object.assign({ any: true }, ctx)));
        room.set(size, ok);
      }
      return room.get(size);
    };
    // a table alone goes to the middle of the best place; several are packed towards one side or
    // corner so that the next one finds room: each way is tried until all of them fit
    const PULLS = [null, [0, 0.5], [1, 0.5], [0.5, 0], [0.5, 1], [0, 0], [1, 0], [0, 1], [1, 1]];
    /* all that fit: the biggest table that fits, again and again. 7.0.0: begun with the next smaller one too, for a table of 6 in the middle left no room beside it where two of 4 stand ("Maximum 6", with 8 panels
       at 5 kW). What finds no place beside some tables finds none beside more of them */
    const none = new Set(), count = (l) => l.reduce((a, b) => a + b.count, 0);
    const fill = async () => {
      let top = null, tries = 0;
      for (let s = 0; s < sizes.length && tries < 2; s++) {
        if (none.has(sizes[s])) continue;
        const placed = [], dead = new Set(none);
        for (let round = 0; round < 8; round++) {
          let b = null;
          for (const k of round ? sizes : [sizes[s]]) {
            if (dead.has(k)) continue;
            b = await one(k, cap(k), fx.concat(placed.map((x) => x.g))); if (ctx.cancelled()) return null;
            if (b) break;
            dead.add(k); if (!placed.length) none.add(k);
          }
          if (!b) break;
          placed.push(b);
        }
        if (!placed.length) continue;
        tries++;
        if (!top || count(placed) > count(top)) top = placed;
      }
      return top || [];
    };
    if (want === Infinity) { const list = await fill(); return list && { list, why: 'No table size fits on this roof.' }; }
    const tryMix = async (mix) => {
      let part = null;
      for (const k of new Set(mix.sizes)) { const ok = await hasRoom(k); if (ctx.cancelled()) return null; if (!ok) return { got: [], n: 0 }; }
      for (const pull of mix.sizes.length > 1 ? PULLS : PULLS.slice(0, 1)) {
        const got = [];
        for (let i = 0; i < mix.sizes.length; i++) {
          const k = mix.sizes[i], last = i === mix.sizes.length - 1;
          const b = await one(k, cap(k) - (last ? mix.spare : 0), fx.concat(got.map((x) => x.g)), pull);
          if (ctx.cancelled()) return null;
          if (!b) break;
          got.push(b);
        }
        const n = got.reduce((a, b) => a + b.count, 0);
        if (got.length === mix.sizes.length) return { got, n, whole: true, score: got.reduce((a, b) => a + b.score, 0) };
        if (n && (!part || n > part.n)) part = { got, n };
        if (!got.length) break;          // not even the first table: no other way of packing helps
      }
      return part || { got: [], n: 0 };
    };
    let best = null, part = null;
    // the sets chosen in Layout options are tried first; the app's own choice follows if they do not fit.
    // With locked tables on the roof, the chosen sets less theirs are what is still to place
    const opts = K.options(kit, so.structure.set, so.W, want, so.target && so.target.kw && !have ? so.target.kw : null, 6);
    const canon = (k) => K.partsOf(k).slice().sort().join('+');
    let pick = Array.isArray(so.sets) && so.sets.length && so.sets.every((k) => K.sizeOf(kit, k) && K.partsOf(k).every((x) => sizes.includes(x))) ? so.sets.slice() : null;
    if (pick) for (const g of fx) { const i = pick.findIndex((k) => canon(k) === canon(g.t.size)); if (i < 0) { pick = null; break; } pick.splice(i, 1); }
    if (pick && pick.length) pick.sort((a, b) => cap(b) - cap(a)); else pick = null;
    const total = pick ? pick.reduce((a, k) => a + cap(k), 0) : 0;
    // the chosen sets stand only while they are what the size needs: a smaller size is not put on their frames
    const small = Math.min(...sizes.map(cap));
    if (pick && total >= want && total - want < small) { const r = await tryMix({ sizes: pick, spare: total - want }); if (!r) return null; if (r.whole) best = r; else if (r.n) part = r; }
    /* 6.17.0 (Bharat, 22 Dec, 23:39: "about more steel for now is coz it's prefab structure so we don't need to worry
       more about that for now"): the option that makes the most units a year. Options within 0.5% of the most count
       as equal, and among them: no panel shaded on 21 December, then the fewest empty places, then the fewest tables,
       then the order of the trade (K.options). Bharat asked on 6 Dec for the fewest empty places (8 kW of 620 W on
       two 8-panel sets with three places empty), so an empty slot counts against an option: 5% of one panel's year,
       about 40 units (open point 402). Up to MOST options that fit whole are weighed, each at its optimised
       position (a quick pass of refine: a first raw place can lose 5% that one move wins back), with the year counted
       by the shade (yearOf). The search ends as soon as the option the rule would take is shadow-free and within 0.5%
       of the full sun: no option after it can be more than 0.5% better, and it is ahead of them in every tie-break.
       An option that leaves a table less than half full (one panel on a 4-panel table) is weighed only when no
       other fits whole (open point 401). The options weighed are given back for the Layout options sheet. */
    const halfFull = (mix) => { const k = mix.sizes[mix.sizes.length - 1]; return (cap(k) - mix.spare) * 2 >= cap(k); };
    const rule = (cands) => {
      const top = Math.max(...cands.map(worth));
      return cands.filter((c) => worth(c) >= top - Math.abs(top) * NEAR).sort(order)[0];
    };
    const cands = [];
    let early = false;
    if (!best) {
      let tried = 0, at = 0;
      const quick = Object.assign({}, ctx, { coarse: true });
      for (const mix of ctx.only ? [ctx.only] : opts.filter(halfFull).concat(opts.filter((m) => !halfFull(m)))) {
        // enough options tried on the roof itself; those with a table there is no room for cost nothing
        if (tried >= 14 || cands.length >= MOST) break;
        if (!halfFull(mix) && cands.length) break;
        const r = await tryMix(mix);
        if (!r) return null;
        if (r.got.length) tried++;
        if (r.whole) {
          const got = await refine(plan, S, W, surfs, r.got, maps, quick, { rounds: 1 });
          if (!got) return null;
          cands.push({ raw: r.got, got, n: r.n, whole: true, mix, y: got.year, at: at++, note: so.sets && so.sets.length ? 'The selected layout option does not fit on this roof. Another option is used.' : '' });
          if (ctx.trace) ctx.trace.push({ sizes: mix.sizes.join(','), spare: mix.spare, sum: Math.round(made(got.year) * 1000) / 1000, full: Math.round(got.year.full * 1000) / 1000, dec: got.year.dec });
          // ctx.weigh (the Layout options sheet): every option is weighed, to be shown
          const w = rule(cands);
          if (!ctx.weigh && !w.y.dec && !w.y.shared && !w.y.tight && made(w.y) >= w.y.full * (1 - NEAR)) { early = true; break; }
        } else if (r.n && (!part || r.n > part.n)) part = r;
        if (ctx.pause) { await ctx.pause(); if (ctx.cancelled()) return null; }
      }
      // the option taken is laid out as it is when chosen by hand: from its first places, with the full search
      if (cands.length) { const w = rule(cands); best = { got: w.raw, n: w.n, whole: true, note: w.note, cand: w }; }
      if (!best && ctx.only) return { list: [] };
    }
    if (!best) {
      // 6.17.0 (the eighth paper, A5): no way fits whole. All that fit is laid out too, so that a bigger size asked never
      // places fewer panels than a smaller one; never more than asked
      let mx = await fill();
      if (!mx) return null;
      let n = mx.reduce((a, b) => a + b.count, 0);
      while (mx.length && n > want) {
        const last = mx[mx.length - 1], over = n - want;
        mx = mx.slice(0, -1); n -= last.count;
        if (over < last.count) { const b = await one(last.t.size, last.count - over, fx.concat(mx.map((x) => x.g))); if (ctx.cancelled()) return null; if (b) { mx.push(b); n += b.count; } break; }
      }
      if (n && (!part || n > part.n)) part = { got: mx, n };
      best = part;
    }
    if (!best) {
      // not even one table of a way fits: the biggest single table that does
      for (const k of sizes) { const b = await one(k, Math.min(cap(k), want), fx); if (ctx.cancelled()) return null; if (b) { best = { got: [b], n: b.count }; break; } }
    }
    if (!best) return { list: [], why: 'No table size fits on this roof.' };
    return { list: best.got, note: best.note, cands, cand: best.cand || null, early };
  }
  const NEAR = 0.005, MOST = 6, SLOT = 0.05;   // the ninth paper, open points 379 and 402: Claude's numbers
  // the units of the house: ours and what the customer's old panels keep
  const made = (y) => y.sum + y.kept;
  // an empty slot counts as SLOT of a panel's year (about 40 units): a bigger table is not put up for a few units
  // 7.0.0 (the fourth improvement round: at 8 kW the option that was taken hung a table before the door to the roof, four others left it free): and what each place of a table is weighed by: the door it shuts, the
  // water heater it shades
  const worth = (c) => made(c.y) - SLOT * c.mix.spare - (c.y.over || 0) - ((c.y.tight || 0) + (c.y.close || 0)) * TIGHT - (c.y.dark || 0) - (c.y.shut || 0) * DOOR;
  // more than b by the share k of it (what is weighed can be under nothing: four panels before the only door)
  const above = (a, b, k) => a > b + Math.abs(b) * k;
  const order = (a, b) => (a.y.dec ? 1 : 0) - (b.y.dec ? 1 : 0) || a.mix.spare - b.mix.spare || a.mix.sizes.length - b.mix.sizes.length || a.at - b.at;

  const sig = (placed) => placed.map((g) => (g.size || g.rows + 'x' + g.cols) + '@' + g.t.on + ',' + g.t.cx + ',' + g.t.cy + ',' + g.t.az).join(';');

  async function bestTable(plan, S, W, surfs, n, placed, maps, ctx) {
    const st = ctx.st;
    const rowsFirst = Math.max(1, Math.min(3, st.rows || 2));
    const rowsList = [];
    for (let r = rowsFirst; r >= 1; r--) rowsList.push(r);
    // 1. the whole size as one table, with the rows asked or fewer
    if (n !== Infinity) {
      for (const R of rowsList) {
        const C = Math.ceil(n / R);
        const b = await search(plan, S, W, surfs, { rows: R, cols: C }, n, placed, maps, ctx);
        if (b) return b;
        if (ctx.cancelled()) return null;
      }
    }
    // 2. the biggest table that fits, for a split or for "all that fit"
    let best = null;
    for (const R of rowsList.slice(0, 1).concat(rowsList.slice(1))) {
      let lo = 1, hi = n === Infinity ? 40 : Math.ceil(n / R) - 1, found = null;
      if (hi < 1) continue;
      while (lo <= hi) {
        const mid = Math.floor((lo + hi) / 2);
        const b = await search(plan, S, W, surfs, { rows: R, cols: mid }, Math.min(n, R * mid), placed, maps, Object.assign({ any: true }, ctx));
        if (ctx.cancelled()) return null;
        if (b) { found = mid; lo = mid + 1; } else hi = mid - 1;
      }
      if (found) {
        const b = await search(plan, S, W, surfs, { rows: R, cols: found }, Math.min(n, R * found), placed, maps, ctx);
        if (b && (!best || b.count > best.count)) best = b;
        if (best && best.count >= R * 2) break;
      }
    }
    return best;
  }

  /* 6.15.0: the shade a new table would cast on the glass of our tables already placed, on 21 December from 9 am to
     3 pm. Found while laying out 25 kW on a school roof: the second table stood 30 mm in front of the first and kept five
     of its panels in shade all day; the sun map only asked how much sun the new table gets. Five points of each panel
     (its corners and its middle); a point is shaded when the ray from it to the sun meets the new table's glass. */
  function guard(W, S, placed, old) {
    // 6.16.0: and the panels the customer already has on this house
    const own = placed.filter((g) => g && g.ours !== false && g.panels && g.panels.length).concat((old || []).filter((g) => g.panels && g.panels.length));
    if (!own.length) return null;
    const suns = [];
    // 7.0.0: south of the tropic on 21 June as well, when the sun passes north of the zenith
    for (const day of RP.cities && RP.cities.south(S.location) ? ['12-21', '6-21'] : ['12-21']) for (let h = 9; h <= 15; h++) { const x = SH.sunAt(S.location, W.faces, day, h); if (x.el > 3) suns.push(x.s); }
    if (!suns.length) return null;
    const pts = [];
    let zLow = Infinity, x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (const g of own) for (const p of g.panels) {
      if (p.skip) continue;
      for (const q of p.corners.concat([p.mid])) { pts.push(q); zLow = Math.min(zLow, q[2]); x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]); x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]); }
    }
    const flat = Math.max(...suns.map((v) => Math.hypot(v[0], v[1]) / Math.max(1e-6, v[2])));
    return { suns, pts, zLow, bb: [x0, y0, x1, y1], flat };
  }
  // how many of the guarded points the table with these panels shades at one of the hours at least
  function shadeOn(gd, ps) {
    const live = ps.filter((p) => !p.skip);
    if (!live.length) return 0;
    const p0 = live[0], n = p0.n, l1 = Math.hypot(...p0.e1) || 1, l2 = Math.hypot(...p0.e2) || 1;
    const e1 = p0.e1.map((v) => v / l1), e2 = p0.e2.map((v) => v / l2), O = p0.o;
    let a0 = Infinity, a1 = -Infinity, b0 = Infinity, b1 = -Infinity, top = -Infinity, fx0 = Infinity, fy0 = Infinity, fx1 = -Infinity, fy1 = -Infinity;
    for (const p of live) for (const q of p.corners) {
      const d = [q[0] - O[0], q[1] - O[1], q[2] - O[2]], a = d[0] * e1[0] + d[1] * e1[1] + d[2] * e1[2], b = d[0] * e2[0] + d[1] * e2[1] + d[2] * e2[2];
      a0 = Math.min(a0, a); a1 = Math.max(a1, a); b0 = Math.min(b0, b); b1 = Math.max(b1, b); top = Math.max(top, q[2]);
      fx0 = Math.min(fx0, q[0]); fy0 = Math.min(fy0, q[1]); fx1 = Math.max(fx1, q[0]); fy1 = Math.max(fy1, q[1]);
    }
    // too far to reach them: the longest shadow of its top over their lowest glass
    const reach = Math.max(0, top - gd.zLow) * gd.flat, bb = gd.bb;
    if (fx0 - reach > bb[2] || fx1 + reach < bb[0] || fy0 - reach > bb[3] || fy1 + reach < bb[1] || top <= gd.zLow) return 0;
    let hit = 0;
    for (const X of gd.pts) {
      if (X[2] >= top) continue;
      for (const v of gd.suns) {
        const den = v[0] * n[0] + v[1] * n[1] + v[2] * n[2];
        if (Math.abs(den) < 1e-9) continue;
        const t = ((O[0] - X[0]) * n[0] + (O[1] - X[1]) * n[1] + (O[2] - X[2]) * n[2]) / den;
        if (t <= 1) continue;
        const d = [X[0] + v[0] * t - O[0], X[1] + v[1] * t - O[1], X[2] + v[2] * t - O[2]];
        const a = d[0] * e1[0] + d[1] * e1[1] + d[2] * e1[2], b = d[0] * e2[0] + d[1] * e2[1] + d[2] * e2[2];
        if (a >= a0 && a <= a1 && b >= b0 && b <= b1) { hit++; break; }
      }
    }
    return hit;
  }

  /* the points of a panel that say how much of the year it would keep at a place: the middle of each of its three
     strings of cells at the low and at the high edge (a string gives what its darkest cell passes) */
  function probes(ps, t0) {
    const out = [];
    for (const p of ps) {
      const long = Math.hypot(...p.e2) >= Math.hypot(...p.e1);
      for (const c of [1 / 6, 0.5, 5 / 6]) for (const e of [1 / 48, 47 / 48]) {
        const a = long ? c : e, b = long ? e : c;
        out.push([p.o[0] + p.e1[0] * a + p.e2[0] * b - t0.cx, p.o[1] + p.e1[1] * a + p.e2[1] * b - t0.cy, p.o[2] + p.e1[2] * a + p.e2[2] * b]);
      }
    }
    return out;
  }
  /* the Sun map of a roof at the height of a table that faces `az`, once per roof, facing and tables round it */
  async function mapOf(plan, S, W, surf, g0, others, maps, ctx) {
    const key = surf.id + ':' + Math.round((g0.t.az || 0) * 10) + ':' + Math.round(g0.front0) + ':' + Math.round(g0.back0) + ':' + sig(others);
    if (!maps.has(key)) {
      const tilt = g0.tilt, a = g0.a, normal = [Math.sin(tilt) * Math.sin(a), -Math.sin(tilt) * Math.cos(a), Math.cos(tilt)];
      const map = await SH.roofMap(W, others, surf, { S, normal, zLo: g0.base + g0.front0, zHi: g0.base + g0.back0, step: Math.max(150, Math.round(Math.sqrt(surf.area / 3000))), pause: ctx.pause, cancelled: ctx.cancelled });
      if (!map) return null;
      maps.set(key, map);
    }
    return maps.get(key);
  }

  /* the best place for one table (spec: { rows, cols }, or { size } of the kit; like: a table of the plan whose column
     height, block and empty places it keeps; azs: the ways it may face) holding `count` panels, on any of the roofs.
     6.16.0 (Bharat, 22 Dec 2026: "put the panels in the best position where they generate the most"): best is the most
     units a year: the light each place of the roof gets over the year, on the strings of cells of every panel, with the
     tilt and the facing. Before, no shade on 21 December came before everything; now it decides between places that make
     nearly the same (DEC). ctx.top: the best places at least 400 mm apart, as a list */
  const DEC = 0.02;      // a panel in shade on 21 December, 9 to 3, weighs as much as 2% of its year,
  const DEC_MOST = 0.01; // but all of them together never more than 1% of what the system makes: between places that make
  // about the same, the one free of shade on the shortest day is taken; a place that makes clearly more wins
  // 7.0.0: a solar water heater in the shade of our panels from 9 to 3 on the check day weighs as much as the year of four panels; up to an eighth of those hours costs nothing (a corner of
  // it for an hour on the shortest day is no hot water lost). Both are assumptions: Claude, 27 Dec 2026, open points
  const HEATER = 4, FREE = 0.12, darkCost = (share) => (share <= FREE ? 0 : (HEATER * (Math.min(1, share) - FREE)) / (1 - FREE));
  // 7.0.0: a door of the staircase headroom that a table keeps from opening weighs as much: the family would stoop under the steel each time it goes up (an assumption, open points)
  const DOOR = 4;
  // 7.0.0: a table whose steel has less than 20 mm of room beside a headroom, a room or a tank (SO.roomOf) goes in only where the tape was right to the mm: a quarter of a panel (Claude's number, open
  // points). A civil block that near to something costs nothing here: the finished layout goes aside for it where it can (roomier)
  const TIGHT = 0.25;
  /* 7.0.0 (the third improvement round): how far a table stands past the outside of the house, in mm. Bharat, 5 Dec: "Overhang past a wall is shown as it is, never done on purpose": no layout of the app has any. Where
     it would make clearly more, Layout options shows one such layout beside the others with its mm (ctx.out, place: o.out), and a person takes it or not: on a roof of 5,800 before a headroom one table of 8 that
     reaches 465 mm over the front parapet makes 6,740 units, two tables of 4 inside the walls 5,470. PAST: a metre of it weighs as much as half a panel, so that no more of it is used than needed */
  const PAST = 0.5, past = (fit) => ((fit && fit.out) || []).reduce((a, x) => a + x.mm, 0);
  async function search(plan, S, W, surfs, spec, count, placed, maps, ctx) {
    const found = [], like = spec.like || null, gd = ctx.any ? null : guard(W, S, placed, oldOn(W, ctx.theirs)), hs = SO.heaters(W, S), ds = ctx.any ? [] : SO.doors(W);
    const others = placed.concat(ctx.theirs || []);
    for (const surf of surfs) {
      const azs = spec.azs ? spec.azs(surf) : ctx.azs ? ctx.azs(surf) : directions(plan, surf, W);
      for (const az of azs) {
        const t0 = SO.makeTable(plan, surf.id, surf.c, az, spec.rows, spec.cols, spec.size);
        if (like) for (const k of ['extra', 'civil', 'raise', 'front', 'back', 'kind', 'portrait']) if (like[k] !== undefined) t0[k] = like[k];
        const g0 = SO.shape(plan, t0, W), kg = g0.kg;
        if (kg && kg.bad) continue;
        const gapW = plan.solar.wallGap != null ? plan.solar.wallGap : S.wallGap;
        // a cut table keeps the wall gap all round; a kit table may come near a low wall, so its
        // blocks only have to stand inside the walls and the check decides the rest
        // (7.0.0: and the clearance typed for this plan from the walls)
        const free = kg ? Math.max(0, Number(plan.solar.wallGap) || 0) : 0;
        const usable = kg ? (free ? G.insetEdges(surf.inner, surf.inner.map((_, i) => (surf.cont && surf.cont[i] ? 0 : free))) : surf.inner) : surf.cont ? G.insetEdges(surf.inner, surf.cont.map((c) => (c ? 0 : gapW))) : G.inset(surf.inner, gapW);
        if (!usable) continue;
        // the spots the middle of the table may take, on a grid along the table's own axes
        const loc = usable.map((q) => g0.local(q));
        const bb = G.bbox(loc);
        const hu = kg ? kg.blocksU / 2 : g0.Wu / 2, hv = kg ? kg.blocksV / 2 : g0.Dv / 2;
        // the middle of its civil blocks, front to rear and (joined sets with different ends) along the table
        if (kg) { const mid = (kg.vF + kg.vB) / 2; bb[1] -= mid; bb[3] -= mid; bb[0] -= kg.umid; bb[2] -= kg.umid; }
        if (bb[2] - bb[0] < 2 * hu - 1 || bb[3] - bb[1] < 2 * hv - 1) continue;
        const span = Math.max(bb[2] - bb[0], bb[3] - bb[1]);
        const map = ctx.any ? null : await mapOf(plan, S, W, surf, g0, others, maps, ctx);
        if (!ctx.any && !map) return null;
        const ps0 = SO.panels(g0, 0), pts = probes(ps0, t0), n = ps0.length, glass0 = hs.length ? SO.glassOf(ps0) : null;
        const factor = ctx.any ? 1 : SH.directionFactor(Math.round(g0.tiltDeg * 10) / 10, g0.facing, S.location);
        // where a table is drawn to when places are equally good: the middle of the roof, or a side of it
        const centre = ctx.pull ? [bb[0] + hu + (bb[2] - bb[0] - 2 * hu) * ctx.pull[0], bb[1] + hv + (bb[3] - bb[1] - 2 * hv) * ctx.pull[1]] : g0.local(surf.c);
        // the corners of its frames, round the middle of the table: outside the walls, no need to look further
        const feet = kg ? [kg.us[0], kg.us[kg.us.length - 1]].reduce((a, u) => a.concat([kg.vF, kg.vB].map((v) => { const q = g0.at(u, v); return [q[0] - t0.cx, q[1] - t0.cy]; })), []) : g0.foot.map((q) => [q[0] - t0.cx, q[1] - t0.cy]);
        // one place looked at: null where the table does not fit, else { t, score, fit, surf, su, sv }
        const no = SO.refused(g0, others, S);
        const look = (su, sv) => {
          const xy = g0.at(su, sv), cx = Math.round(xy[0]), cy = Math.round(xy[1]);
          if (no(cx, cy)) return null;
          for (const q of feet) if (!G.inPoly(usable, cx + q[0], cy + q[1])) return null;
          const g = SO.movedTo(g0, cx, cy), fit = SO.fits(plan, g, W, S, others);
          // 6.11: nor a civil block nearer a tank than App settings keep (it is allowed by hand, with a warning)
          // (7.0.0: nor a place over a solar water heater)
          if (!fit.ok || (!ctx.out && past(fit)) || (fit.near && fit.near.length) || (fit.sunless && fit.sunless.length)) return null;
          if (ctx.any) return { t: g.t, g, count, score: 0 };
          // how good: the year's light on each string of cells, no shade on the check day, not lifted, near the middle
          const dz = fit.dz || 0;
          let score = 0;
          for (let i = 0; i < n; i++) {
            let lost = 0, dec = 0;
            for (let k = 0; k < 3; k++) {
              const a = pts[i * 6 + k * 2], b = pts[i * 6 + k * 2 + 1];
              const la = 1 - map.sunAt(cx + a[0], cy + a[1], a[2]), lb = 1 - map.sunAt(cx + b[0], cy + b[1], b[2]);
              lost += la > lb ? la : lb;
              if (!dec) dec = map.decAt(cx + a[0], cy + a[1], a[2]) || map.decAt(cx + b[0], cy + b[1], b[2]);
            }
            score += (1 - lost / 3) * factor - (dec ? DEC : 0);
          }
          // 6.15.0: less for each panel of ours it would put in shade
          if (gd) score -= (0.25 * shadeOn(gd, ps0.map((p) => moved(p, cx - t0.cx, cy - t0.cy, dz)))) / 5;
          for (const h of hs) score -= darkCost(SO.darkOf(h, glass0, [cx - t0.cx, cy - t0.cy, dz]).share);
          for (const x of ds) if (SO.shuts(g, x)) score -= DOOR;
          score -= (dz / 1000) * 0.03 * n;
          if (ctx.out) score -= (past(fit) / 1000) * PAST;
          score -= SO.wallCost(fit);      // glass over a wall only when the roof leaves no other place, over a shared one last
          score -= Math.hypot(su - centre[0], sv - centre[1]) / 1e6;
          return { t: g.t, score, fit, surf, su, sv, look, step: grid, u: g0.u, v: g0.v };
        };
        // every 100 mm of a house's roof (150 or 200 of a bigger one); a kit table often has one small pocket to stand in,
        // so where that finds nothing every 50 is tried
        let grid = 0;
        // 6.17.0, ctx.coarse (the options weighed against each other): twice the step first, the usual ones where that finds nothing
        const usual = kg ? (span > 24000 ? [200, 100] : span > 14000 ? [150, 50] : [100, 50]) : [span > 20000 ? 250 : span > 10000 ? 150 : 100];
        // (7.0.0: trial, the other walls and all that fits: not every 50 as well, most of the time went there for tables there is no room for)
        // (but where the middle of the table has little room to move, as the biggest one on a small roof, every 50 too: 10 panels that stand in a pocket 60 mm wide were missed, and Maximum was 6 beside "5 kW, 9 panels")
        const fine = usual[usual.length - 1], few = (Math.max(0, bb[2] - bb[0] - 2 * hu) / fine + 1) * (Math.max(0, bb[3] - bb[1] - 2 * hv) / fine + 1) < FEW;
        const steps = ctx.trial ? [usual[0] * 2, usual[0]].concat(few && fine < usual[0] ? [fine] : []) : ctx.coarse ? [usual[0] * 2].concat(usual) : usual;
        const had = found.length;
        let tick = Date.now();
        /* 7.0.0: where a table of this size can stand on this roof at all is asked once for a layout (ctx.bare: what stands there before it): beside more tables it finds no other places, only fewer. The places and
           their order are the same as before, a layout takes a third to a half of the time */
        const others0 = ctx.bare || others, more = others.length > others0.length, name = like || !ctx.bare ? null : ['at', surf.id, Math.round(az * 100), spec.size || spec.rows + 'x' + spec.cols].join(':');
        const no0 = SO.refused(g0, others0, S);
        const stands = (su, sv) => {
          const xy = g0.at(su, sv), cx = Math.round(xy[0]), cy = Math.round(xy[1]);
          if (no0(cx, cy)) return false;
          for (const q of feet) if (!G.inPoly(usable, cx + q[0], cy + q[1])) return false;
          const fit = SO.fits(plan, SO.movedTo(g0, cx, cy), W, S, others0);
          return fit.ok && !((!ctx.out && past(fit)) || (fit.near && fit.near.length) || (fit.sunless && fit.sunless.length));
        };
        const rest = async () => { if (ctx.pause && Date.now() - tick > 40) { await ctx.pause(); tick = Date.now(); return !ctx.cancelled(); } return true; };
        for (grid of steps) {
          const id = name && name + ':' + grid, known = id ? maps.get(id) : null, keep = id && !known && !ctx.any ? [] : null;
          let n0 = 0;
          if (known) for (const [su, sv] of known) { const f = look(su, sv); if (f) { if (ctx.any) return f; found.push(f); } if (++n0 % 16 === 0 && !(await rest())) return null; }
          else {
            for (let sv = bb[1] + hv; sv <= bb[3] - hv + 0.5; sv += grid) {
              for (let su = bb[0] + hu; su <= bb[2] - hu + 0.5; su += grid) {
                if (keep && more) { if (!stands(su, sv)) continue; keep.push([su, sv]); }
                const f = look(su, sv);
                if (!f) continue;
                if (ctx.any) return f;
                if (keep && !more) keep.push([su, sv]);
                found.push(f);
              }
              if (!(await rest())) return null;
            }
            if (keep) maps.set(id, keep); else if (id && !more) maps.set(id, []);
          }
          if (found.length > had) break;
        }
      }
    }
    if (!found.length) return ctx.top ? [] : null;
    found.sort((a, b) => b.score - a.score);
    // round the best places, between the points of the grid
    const close = (f) => {
      let b = f;
      // 7.0.0: over the wall shared with the next house: first back to our half of it, further than the steps below reach
      for (const w of ((f.fit && f.fit.walls) || []).filter((x) => x.by)) {
        const n = G.edge(f.surf.poly, w.i).n, s = w.over - ((f.surf.par && f.surf.par.t) || 0) / 2, x = f.look(b.su - s * (n[0] * f.u[0] + n[1] * f.u[1]), b.sv - s * (n[0] * f.v[0] + n[1] * f.v[1]));
        if (x && x.score > b.score) b = x;
      }
      for (let d = f.step / 2; d >= 12; d /= 2) {
        let c = b;
        for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]]) { const x = f.look(b.su + i * d, b.sv + j * d); if (x && x.score > c.score + 1e-7) c = x; }
        b = c;
      }
      return b;
    };
    if (!ctx.top) return finish(plan, S, W, close(found[0]), count, others, maps, ctx);
    const out = [];
    for (const f of found) {
      if (out.length >= ctx.top) break;
      if (out.some((x) => x.t.on === f.t.on && x.t.az === f.t.az && Math.hypot(x.t.cx - f.t.cx, x.t.cy - f.t.cy) < 400)) continue;
      out.push(await finish(plan, S, W, close(f), count, others, maps, ctx));
    }
    return out;
  }
  // a panel's corners moved with its table, for the shade it throws
  const moved = (p, dx, dy, dz) => ({ skip: p.skip, n: p.n, e1: p.e1, e2: p.e2, o: [p.o[0] + dx, p.o[1] + dy, p.o[2] + dz], corners: p.corners.map((c) => [c[0] + dx, c[1] + dy, c[2] + dz]) });

  /* 7.0.0 (the first improvement round: a civil block 10 mm from the headroom, one at 0 from the solar water heater; of 60 row houses 9 had one nearer than 20): the finished layout once more. A table with a
     block nearer than 50 mm to a wall or a thing goes a little aside, 100 mm at the most, to where its blocks have that room, or more of it than now. Only where that costs nothing: no panel more in shade on
     21 December, the same units (0.1%), and in the year no day where there was none, else a week more at the most. So a wall that is 20 mm off does not undo the design */
  async function roomier(plan, S, W, list, ctx) {
    if (!list || !list.length || ctx.st.kind !== 'prefab') return list;
    const fx = ctx.fixed || [], theirs = ctx.theirs || [], all = (l) => fx.concat(l.map((x) => x.g)), year = (l) => SH.yearCheck(W, theirs.concat(all(l)), S, {}), room = (g) => { const r = SO.roomOf(g, W); return r ? r.d : SO.ROOM; };
    let out = list, now = null, y = null;
    for (let i = 0; i < out.length; i++) {
      const x = out[i];
      let had = room(x.g), got = null;
      if (had >= SO.ROOM) continue;
      if (!now) { now = yearOf(plan, S, W, all(out), theirs); y = year(out); }
      const put = putter(plan, S, W, x, fx.concat(out.filter((_, k) => k !== i).map((q) => q.g), theirs));
      for (const d of [20, 40, 60, 80, 100]) {
        const list1 = WAYS.map(([a, b]) => { const q = x.g.at(a * d, b * d), c = put(Object.assign({}, x.t, { cx: Math.round(q[0]), cy: Math.round(q[1]) })); return c && { c, r: room(c.g) }; }).filter((q) => q && q.r > had + 4).sort((a, b) => b.r - a.r);
        for (const { c, r } of list1.slice(0, 3)) {
          const l = out.slice(); l[i] = c;
          const z = yearOf(plan, S, W, all(l), theirs); if (z.dec > now.dec || z.shut > now.shut || z.worth < now.worth - now.full * 0.001) continue;
          const v = year(l); if (v && y && (v.days > (y.days ? y.days + 7 : 0) || v.panels > y.panels)) continue;
          got = { l, z, v }; had = r; break;
        }
        if (ctx.pause) { await ctx.pause(); if (ctx.cancelled()) return null; }
        if (had >= SO.ROOM) break;
      }
      if (got) { out = got.l; now = got.z; y = got.v; }
    }
    return out;
  }
  /* a place found, as a table: which of its places stay empty when it has more than panels (App settings, or as they are
     on the table it is made like), its panels in 3D */
  async function finish(plan, S, W, f, count, others, maps, ctx) {
    const t = Object.assign({}, f.t);
    let g = SO.shape(plan, t, W);
    const R = g.rows, C = g.cols, extra = R * C - count;
    if (extra > 0) {
      const map = await mapOf(plan, S, W, f.surf, g, others, maps, ctx), ps = SO.panels(g, f.fit.dz || 0);
      const v = ps.map((p) => (map ? map.look(p.mid[0], p.mid[1], p.mid[2] - (f.fit.dz || 0)) : { sun: 1, dec: 0 }));
      t.skip = emptyPlaces(g, extra, (i) => (v[i] ? v[i].sun - (v[i].dec ? 1 : 0) : 0), (i) => (v[i] && v[i].dec ? 1 : 0), S.emptyAt);
    }
    g = SO.shape(plan, t, W);
    g.fit = SO.fits(plan, g, W, S, others);
    g.dz = (g.fit && g.fit.dz) || 0;
    g.panels = SO.panels(g, g.dz);
    return { t, g, count: R * C - (t.skip || []).length, score: f.score };
  }

  /* 6.16.0: what our tables make together in a year where they stand, as panels in full sun facing the usual way: the
     same count as the units (RP.shade.panelsShade), with each table's tilt and facing. kept: what the panels the customer
     already has on this house still make beside them (a place that shades the old plant is worth less); full: both with
     no shade at all */
  const oldOn = (W, theirs) => (theirs || []).filter((g) => { const w = g.surf || W.by.get(g.on); return !!(w && w.own); });
  const factorOf = (g, S) => SH.directionFactor(Math.round(g.tiltDeg * 10) / 10, g.facing, S.location);
  function yearOf(plan, S0, W, gs, theirs) {
    const S = own(plan, S0);
    const sh = SH.panelsShade(W, (theirs || []).concat(gs), plan, S, { check: true }), old = oldOn(W, theirs);
    let sum = 0, dec = 0, kept = 0, full = 0, all = 0;
    for (const g of gs) {
      const f = factorOf(g, S);
      for (const x of sh.panels.get(g.id) || []) { sum += (1 - x.loss) * f; full += f; if (x.decAt.length) dec++; }
    }
    if (old.length) {
      const flip = old.map((g) => Object.assign({}, g, { ours: true }));
      const so = SH.panelsShade(W, theirs.filter((g) => !old.includes(g)).concat(gs.map((g) => Object.assign({}, g, { ours: false })), flip), plan, S, {});
      for (const g of flip) { const f = factorOf(g, S); for (const x of so.panels.get(g.id) || []) { kept += (1 - x.loss) * f; all += f; } }
    }
    // 7.0.0: what our glass takes from a solar water heater of the customer
    let dark = 0;
    for (const h of SO.heaters(W, S)) dark += darkCost(gs.reduce((a, g) => a + SO.darkOf(h, g.panels).share, 0));
    const shut = SO.doors(W).filter((x) => gs.some((g) => SO.shuts(g, x))).length, over = gs.reduce((a, g) => a + SO.wallCost(g.fit), 0), rooms = gs.map((g) => [g, SO.roomOf(g, W, SO.TAPE - 0.5)]).filter((x) => x[1]), tight = rooms.filter((x) => x[1].steel).length;
    // (the fourth improvement round: a civil block at 0 mm from the parapet, on a table that cannot be shifted, was taken before two tables that stand free and make 2% less)
    const close = rooms.filter((x) => !x[1].steel && !SO.shiftable(plan, x[0], W, S, gs.concat(theirs || []))).length;
    return { sum, dec, kept, old: all, full: full + all, dark, shut, over, tight, close, shared: gs.filter((g) => ((g.fit && g.fit.walls) || []).some((x) => x.by)).length, worth: sum + kept - Math.min(dec * DEC, full * DEC_MOST) - dark - shut * DOOR - over - (tight + close) * TIGHT - gs.reduce((a, g) => a + (past(g.fit) / 1000) * PAST, 0) };
  }

  /* 6.16.0: each table in turn moved to the place where the system makes the most in a year, the others where they are.
     The Sun map finds the places, the full count of the shade decides between the best few of them. Twice round when a
     table moved. `list`: [{ t, g, count }]; gives a new list, or null when cancelled */
  async function refine(plan, S, W, surfs, list, maps, ctx, o) {
    const out = list.slice(), opt = o || {}, fx = ctx.fixed || [];
    if (!out.length) return out;
    const each = (x) => (x.t.size ? (K.mixedKey(x.t.size) ? [x.t.size, K.partsOf(x.t.size).reverse().join('+')] : [x.t.size]).map((size) => ({ size })) : [{ rows: x.t.rows, cols: x.t.cols }]);
    let now = yearOf(plan, S, W, fx.concat(out.map((x) => x.g)), ctx.theirs);
    out.year = now;      // 6.17.0: the year of the list as it is given back
    // nothing round the roof takes any of the year: every place is as good, and the middle was chosen
    if (!opt.always && now.worth >= now.full * 0.9995) return out;
    for (let round = 0; round < (opt.rounds || 2); round++) {
      let moves = 0;
      for (let i = 0; i < out.length; i++) {
        const rest = out.filter((_, k) => k !== i), x = out[i];
        for (const spec of each(x)) {
          if (opt.like) Object.assign(spec, { like: x.t });
          if (opt.azs) spec.azs = (surf) => opt.azs(surf, x.t);
          const spots = await search(plan, S, W, surfs, spec, x.count, fx.concat(rest.map((q) => q.g)), maps, Object.assign({}, ctx, { top: 5 }));
          if (!spots || (ctx.cancelled && ctx.cancelled())) return null;
          for (const c of spots) {
            c.t.id = x.t.id; c.g.id = x.t.id;
            const y = yearOf(plan, S, W, fx.concat(rest.map((q) => q.g)).concat([c.g]), ctx.theirs);
            if (y.worth > now.worth + Math.max(0.004, now.worth * 0.0005)) { now = y; out.year = y; out[i] = c; moves++; }
            if (ctx.pause) { await ctx.pause(); if (ctx.cancelled()) return null; }
          }
        }
      }
      if (!moves || out.length < 2) break;
    }
    /* 7.0.0: steel that stands without room beside a headroom (tight): the grid of the search is wider than such a gap, so the table is tried a little aside as well, before this option is weighed against one
       with two tables: 6 panels on one table 60 from the headroom and 10 over our half of the parapet, in place of two tables */
    if (now.tight) for (let i = 0; i < out.length; i++) {
      const x = out[i], rest = fx.concat(out.filter((_, k) => k !== i).map((q) => q.g));
      if (!(SO.roomOf(x.g, W, SO.TAPE - 0.5) || {}).steel) continue;
      for (const d of [20, 40, 60, 80, 100]) for (const [a, b] of WAYS.slice(0, 4)) {
        const q = x.g.at(a * d, b * d), t = Object.assign({}, x.t, { cx: Math.round(q[0]), cy: Math.round(q[1]) }), g = SO.shape(plan, t, W), fit = SO.fits(plan, g, W, S, rest.concat(ctx.theirs || []));
        if (!fit.ok || past(fit) > past(x.g.fit) || (fit.near && fit.near.length) || (fit.sunless && fit.sunless.length)) continue;
        g.fit = fit; g.dz = fit.dz || 0; g.panels = SO.panels(g, g.dz);
        const y = yearOf(plan, S, W, rest.concat([g]), ctx.theirs);
        if (y.worth > now.worth + 0.004) { now = y; out.year = y; out[i] = { t, g, count: x.count, score: x.score }; }
      }
      if (ctx.pause) { await ctx.pause(); if (ctx.cancelled()) return null; }
    }
    return out;
  }

  /* 7.0.0: the last step. The places are weighed on the check day, the result is said of the year, and by the clock the sun stands lowest at 9 am not on 21 December but in the
     first weeks of January, at 3 pm in the first of December (sun and clock differ by up to 16 minutes over the year). One layout in ten that was clear on the check day so read
     "1 panel shaded, 12 December to 28 January", for ten minutes a day, where a few centimetres more had kept it clear. A table with a panel in such shade goes to the nearest
     place, a metre at the most, where no panel of ours is in shade on any day; where there is none its empty place goes to that panel. Only where the check day is clear, and only for
     the same units a year (0.1%). list: as in refine; gives such a list, null when cancelled */
  // the table x as t, where it stands there no worse than now: over no wall more, before no door more, not lifted; null where it does not
  function putter(plan, S, W, x, others) {
    const g = x.g, doors = SO.doors(W), shut = doors.filter((d) => SO.shuts(g, d)).length, walls = SO.wallCost(g.fit);
    return (t) => {
      const g1 = SO.shape(plan, t, W), fit = SO.fits(plan, g1, W, S, others);
      if (!fit.ok || past(fit) > past(g.fit) || (fit.near && fit.near.length) || (fit.sunless && fit.sunless.length)) return null;
      if ((fit.dz || 0) > (g.dz || 0) + 0.5 || SO.wallCost(fit) > walls + 1e-6 || doors.filter((d) => SO.shuts(g1, d)).length > shut) return null;
      g1.fit = fit; g1.dz = fit.dz || 0; g1.panels = SO.panels(g1, g1.dz);
      return { t, g: g1, count: x.count, score: x.score };
    };
  }
  const SHIFTS = [40, 80, 120, 160, 200, 250, 300, 400, 500, 600, 800, 1000], WAYS = [[0, 1], [0, -1], [1, 0], [-1, 0], [0.7, 0.7], [-0.7, 0.7], [0.7, -0.7], [-0.7, -0.7]];
  async function clearDays(plan, S, W, list, ctx) {
    if (!list || !list.length) return list;
    const fx = ctx.fixed || [], theirs = ctx.theirs || [], year = (l, o) => SH.yearCheck(W, theirs.concat(fx, l.map((x) => x.g)), S, o), sum = (l) => yearOf(plan, S, W, fx.concat(l.map((x) => x.g)), theirs);
    let out = list, y = year(out, { list: true }), now = null;
    for (let i = 0; i < out.length && y && y.days; i++) {
      const x = out[i], g = x.g, mine = [...y.by.keys()].filter((k) => k.slice(0, k.lastIndexOf(':')) === String(g.id)).map((k) => Number(k.slice(k.lastIndexOf(':') + 1)));
      if (!mine.length) continue;
      if (!now) { now = sum(out); if (now.dec) return out; }
      const put = putter(plan, S, W, x, fx.concat(out.filter((_, k) => k !== i).map((q) => q.g), theirs));
      // first at the suns that have a shadow today, then the whole year
      const good = (c) => {
        const l = out.slice(); l[i] = c;
        const a = year(l, { at: y.suns }); if (a.by.size >= y.by.size) return null;
        const b = year(l, { list: true }); if (b.by.size >= y.by.size || b.days > y.days) return null;
        const z = sum(l);
        return z.dec || z.worth < now.worth - now.full * 0.001 ? null : { l, y: b, now: z };
      };
      let got = null;
      for (const d of SHIFTS) {
        for (const [a, b] of WAYS) {
          const q = g.at(a * d, b * d), c = put(Object.assign({}, x.t, { cx: Math.round(q[0]), cy: Math.round(q[1]) })), r = c && good(c);
          if (r && (!got || r.y.by.size < got.y.by.size)) got = r;
          if (got && !got.y.days) break;
        }
        if (ctx.pause) { await ctx.pause(); if (ctx.cancelled()) return null; }
        if (got) break;
      }
      const skip = x.t.skip || [];
      if (!got && skip.length && mine.length <= skip.length) { const c = put(Object.assign({}, x.t, { skip: mine.concat(skip.slice(0, skip.length - mine.length)).sort((a, b) => a - b) })); got = c && good(c); }
      if (got) { out = got.l; y = got.y; now = got.now; }
    }
    return out;
  }

  /* 6.16.0 (Bharat, 22 Dec 2026: "can we have button to put the panels in the best position where they generate the
     most"): our tables as they are (their sets, their column height, their panels), each moved to its best place on our
     roofs. ids: only these tables, the others stay. A table that does not fit where it stands is placed first.
     Gives { tables: [{ id, on, cx, cy, az, size, skip }], moved (how many), before, after (in panels in full sun),
     why } or null when cancelled */
  async function best(plan, S0, o) {
    const S = own(plan, S0);
    const opt = o || {}, W = PL.world(plan, S), all = SO.build(plan, W, S), theirs = all.filter((g) => !g.ours), ours = all.filter((g) => g.ours), maps = new Map();
    const surfs = opt.surfs ? opt.surfs.map((id) => partOf(W.by.get(id))).filter(Boolean) : roofs(W), ids = opt.ids ? new Set(opt.ids) : null;
    const ctx = { pause: opt.pause || null, cancelled: opt.cancelled || (() => false), st: plan.solar.structure };
    const move = ours.filter((g) => !ids || ids.has(g.id)), stay = ours.filter((g) => ids && !ids.has(g.id));
    if (!move.length || !surfs.length) return { tables: [], moved: 0, before: 0, after: 0, why: surfs.length ? 'No table to move.' : 'No roof of the house is set for panels. Select a roof and enable Panels on top.' };
    ctx.theirs = theirs;
    const row = (g) => ({ t: g.t, g, count: g.count });
    // (7.0.0: tables that look one way together go on doing so)
    const alike = ours.length > 1 && ours.every((g) => sameWay(g.t.az, ours[0].t.az));
    const azs = (surf, t) => { const d0 = directions(plan, surf, W), d = t.on === surf.id && !d0.some((a) => Math.abs(G.norm180(a - (t.az || 0))) < 0.6) ? d0.concat([t.az || 0]) : d0, m = alike ? d.filter((a) => sameWay(a, t.az)) : d; return m.length ? m : [t.az || 0]; };
    // the tables that stay are part of what the system makes, and are never moved
    const fixed = stay.map(row);
    const total = (list) => yearOf(plan, S, W, fixed.concat(list).map((x) => x.g), theirs);
    const okNow = move.every((g) => g.fit.ok && !(g.fit.out && g.fit.out.length)), before = total(move.map(row));
    // what shade still takes from the system: with next to nothing left to gain there is nothing to look for
    const little = (y) => y.full - y.worth < y.full * 0.002, many = move.length > 2;
    const run = async (start) => {
      const list = start.slice();
      let now = total(list);
      for (let round = 0; round < 2 && !little(now); round++) {
        let moves = 0;
        for (let i = 0; i < list.length; i++) {
          const rest = fixed.concat(list.filter((_, k) => k !== i)), x = list[i], keys = x.t.size && K.mixedKey(x.t.size) ? [x.t.size, K.partsOf(x.t.size).reverse().join('+')] : [x.t.size];
          for (const size of keys) {
            const spec = Object.assign(size ? { size } : { rows: x.t.rows, cols: x.t.cols }, { like: x.t, azs: (surf) => azs(surf, x.t) });
            const spots = await search(plan, S, W, surfs, spec, x.count, rest.map((q) => q.g), maps, Object.assign({}, ctx, { top: many ? 4 : 6 }));
            if (!spots || ctx.cancelled()) return null;
            for (const c of spots) {
              c.t.id = x.t.id; c.g.id = x.t.id; c.g.name = x.g.name;
              const y = total(list.map((q, k) => (k === i ? c : q)));
              if (y.worth > now.worth + Math.max(0.004, now.worth * 0.0005)) { now = y; list[i] = c; moves++; }
              if (ctx.pause) { await ctx.pause(); if (ctx.cancelled()) return null; }
            }
          }
        }
        if (!moves || list.length < 2) break;
      }
      return { list, now };
    };
    // where they stand, one after the other to a better place
    let res = okNow ? await run(move.map(row)) : null;
    if (ctx.cancelled()) return null;
    // and from an empty roof, the biggest first: two tables can stand in each other's way
    if (!okNow || (move.length > 1 && !little(res.now) && (!many || res.now.full - res.now.worth > res.now.full * 0.01))) {
      const big = move.slice().sort((a, b) => b.panels.length - a.panels.length), list = [];
      let whole = true;
      for (const g of big) {
        const spec = Object.assign(g.t.size ? { size: g.t.size } : { rows: g.t.rows, cols: g.t.cols }, { like: g.t, azs: (surf) => azs(surf, g.t) });
        const b = await search(plan, S, W, surfs, spec, g.count, fixed.concat(list).map((q) => q.g), maps, ctx);
        if (ctx.cancelled()) return null;
        if (!b) { whole = false; break; }
        b.t.id = g.id; b.g.id = g.id; b.g.name = g.name; list.push(b);
      }
      if (whole) {
        const r2 = await run(list);
        if (!r2) return null;
        if (!res || r2.now.worth > res.now.worth + Math.max(0.004, res.now.worth * 0.0005)) res = r2;
      }
    }
    if (!res) return { tables: [], moved: 0, before: before.sum, after: before.sum, why: move.length > 1 ? 'Not all tables fit on the roofs. See Sizes that fit, or select smaller tables.' : 'No free space for this table. See Sizes that fit, or select a smaller table or longer columns.' };
    const was = new Map(move.map((g) => [g.id, g.t]));
    const far = (t) => { const a = was.get(t.id); return a.on !== t.on || Math.hypot(a.cx - t.cx, a.cy - t.cy) > 60 || Math.abs(G.norm180((a.az || 0) - (t.az || 0))) > 0.6 || a.size !== t.size; };
    const list = res.list.filter((x) => far(x.t));
    return { tables: list.map((x) => ({ id: x.t.id, on: x.t.on, cx: x.t.cx, cy: x.t.cy, az: x.t.az, size: x.t.size, skip: x.t.skip || [] })), moved: list.length, before: before.sum, after: res.now.sum, dec: res.now.dec, decBefore: before.dec, old: before.old ? [before.kept / before.old, res.now.kept / res.now.old] : null, why: '' };
  }

  /* 6.16.0: the best place for a new table on these roofs, beside the tables there: its middle, its facing, the share of
     the year it would keep; null when there is no room. keys: the sizes to try, the first that fits is taken; each a key, or
     { key, count } when it is to hold fewer panels than its places */
  async function spot(plan, S0, W, keys, o) {
    const S = own(plan, S0);
    const opt = o || {}, all = opt.tables || SO.build(plan, W, S), theirs = all.filter((g) => !g.ours), ours = all.filter((g) => g.ours && !(opt.without && opt.without.has(g.id)));
    const surfs = opt.surfs ? opt.surfs.map((id) => partOf(W.by.get(id))).filter(Boolean) : roofs(W), maps = opt.maps || new Map();
    const ctx = { pause: opt.pause || null, cancelled: opt.cancelled || (() => false), st: plan.solar.structure, theirs };
    const kit = plan.solar.kit || K.KIT;
    // 7.0.0: a table beside others looks where they look; the other way only where it finds no place in that one
    const theirsWay = !opt.azs && ours.length && ours.every((g) => sameWay(g.t.az, ours[0].t.az)) && surfs.some((s) => { const d = directions(plan, s, W); return d.some((a) => sameWay(a, ours[0].t.az)) && d.some((a) => !sameWay(a, ours[0].t.az)); }) ? (s) => { const d = directions(plan, s, W), m = d.filter((a) => sameWay(a, ours[0].t.az)); return m.length ? m : d; } : null;
    for (const x of keys) for (const way of theirsWay ? [theirsWay, null] : [null]) {
      const key = typeof x === 'string' ? x : x.key, places = K.slots(kit, key, plan.solar.W), n = Math.max(1, typeof x === 'string' ? places : Math.min(places, x.count || places)), base = ours.length ? yearOf(plan, S, W, ours, theirs) : { worth: 0, sum: 0 };
      let bestOne = null;
      for (const size of K.mixedKey(key) ? [key, K.partsOf(key).reverse().join('+')] : [key]) {
        const spots = await search(plan, S, W, surfs, { size, like: opt.like || null, azs: opt.azs || way }, n, ours, maps, Object.assign({}, ctx, { top: opt.top || 4 }));
        if (!spots || ctx.cancelled()) return null;
        for (const c of spots) {
          c.g.id = c.t.id = '_new';
          const y = yearOf(plan, S, W, ours.concat([c.g]), theirs);
          if (!bestOne || y.worth > bestOne.worth + 0.004) bestOne = { t: c.t, g: c.g, key: size, count: c.count, worth: y.worth, access: (y.sum - base.sum) / (c.count * SH.directionFactor(Math.round(c.g.tiltDeg * 10) / 10, c.g.facing, S.location)) };
          if (ctx.pause) { await ctx.pause(); if (ctx.cancelled()) return null; }
        }
      }
      if (bestOne) return bestOne;
    }
    return null;
  }

  /* What fits here: one table size of the kit on one roof, facing one way, beside the tables already
     there. Every place of its middle on a 50 mm grid is checked on the steel. Returns { ok, at (the
     middle of the biggest pocket), playU, playV (how far it can still move, along the rows and
     front to back), out (mm of glass outside the house when it fits no other way) } or
     { ok: false, why } with the one reason and its mm. */
  function fitsHere(plan, S0, W, surf0, size, az, others, extra) {
    const S = own(plan, S0), surf = partOf(surf0);
    const mm = (v) => Math.round(v).toLocaleString('en-IN');
    // 6.5: a table with its own column height is tried with it
    const t0 = Object.assign(SO.makeTable(plan, surf.id, surf.c, az, null, null, size), { id: '_probe' }, extra != null ? { extra } : {});
    const g0 = SO.shape(plan, t0, W), kg = g0.kg;
    if (!kg) return { ok: false, why: 'not a table of the kit' };
    if (kg.bad) return { ok: false, why: kg.bad };
    const bb = G.bbox(surf.inner.map((q) => g0.local(q)));
    const hu = kg.blocksU / 2, hv = kg.blocksV / 2, mid = (kg.vF + kg.vB) / 2;
    if (bb[2] - bb[0] < 2 * hu) return { ok: false, why: 'civil blocks need ' + mm(2 * hu) + ' across, roof has ' + mm(bb[2] - bb[0]) };
    if (bb[3] - bb[1] < 2 * hv) return { ok: false, why: 'civil blocks need ' + mm(2 * hv) + ' front to rear, roof has ' + mm(bb[3] - bb[1]) };
    const step = 50, u0 = bb[0] - kg.umid + hu, v0 = bb[1] - mid + hv;
    const nu = Math.floor((bb[2] - kg.umid - hu - u0) / step) + 1, nv = Math.floor((bb[3] - mid - hv - v0) / step) + 1;
    const cell = new Int8Array(nu * nv), outMm = new Float32Array(nu * nv);
    let near = null, any = 0;
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
      const xy = g0.at(u0 + i * step, v0 + j * step);
      const g = SO.shape(plan, Object.assign({}, t0, { cx: Math.round(xy[0]), cy: Math.round(xy[1]) }), W);
      const fit = SO.fits(plan, g, W, S, others);
      if (fit.ok && !(fit.near && fit.near.length) && !(fit.sunless && fit.sunless.length)) { const o = fit.out && fit.out.length ? fit.out[0].mm : 0; cell[j * nu + i] = o ? 2 : 1; outMm[j * nu + i] = o; any |= o ? 2 : 1; }
      else if (!near || (fit.mm > 0 && (near.mm <= 0 || fit.mm < near.mm))) near = { why: fit.why || (fit.sunless && fit.sunless.length ? 'Over the solar water heater' : 'Civil block too close to the water tank'), mm: fit.mm };
    }
    if (!any) return { ok: false, why: near ? near.why.charAt(0).toLowerCase() + near.why.slice(1) : 'no space for the civil blocks' };
    const want = any & 1 ? 1 : 2;       // places with all the glass inside the house first
    const seen = new Uint8Array(nu * nv);
    let best = null;
    for (let s0 = 0; s0 < nu * nv; s0++) {
      if (cell[s0] !== want || seen[s0]) continue;
      const q = [s0], c = { n: 0, i0: nu, i1: -1, j0: nv, j1: -1, si: 0, sj: 0, cells: [] };
      seen[s0] = 1;
      while (q.length) {
        const k = q.pop(), i = k % nu, j = (k - i) / nu;
        c.n++; c.si += i; c.sj += j; c.cells.push(k);
        c.i0 = Math.min(c.i0, i); c.i1 = Math.max(c.i1, i); c.j0 = Math.min(c.j0, j); c.j1 = Math.max(c.j1, j);
        for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const a = i + di, b = j + dj; if (a < 0 || b < 0 || a >= nu || b >= nv) continue; const m = b * nu + a; if (cell[m] === want && !seen[m]) { seen[m] = 1; q.push(m); } }
      }
      if (!best || c.n > best.n) best = c;
    }
    // the place nearest the middle of the pocket
    const ci = best.si / best.n, cj = best.sj / best.n;
    let at = null, d = Infinity, out = 0;
    for (const k of best.cells) { const i = k % nu, j = (k - i) / nu, dd = (i - ci) ** 2 + (j - cj) ** 2; if (dd < d) { d = dd; at = g0.at(u0 + i * step, v0 + j * step); out = outMm[k]; } }
    return { ok: true, at: [Math.round(at[0]), Math.round(at[1])], playU: (best.i1 - best.i0) * step, playV: (best.j1 - best.j0) * step, out: Math.round(out), pockets: best.n };
  }

  /* the ways our tables look that do not run along the wall nearest the south (otherWays), in degrees from north; locked ones are the person's */
  const turnedOf = (plan, W, gs) => (plan.solar.facing === 'south' ? [] : [...new Set(gs.filter((g) => g.ours && !g.t.locked && g.surf && !directions(plan, g.surf, W).some((a) => Math.abs(G.norm180(a - (g.t.az || 0))) < 0.6)).map((g) => Math.round(G.norm360(W.faces - (g.t.az || 0)))))]);
  RP.layout = { place, best, spot, otherWays, waysApart, waysNow, turnedOf, yearOf, directions, roofs, partOf, noRoof, fitsHere, setsOf, emptyPlaces, lockedOver, NEAR };
  if (typeof module !== 'undefined' && module.exports) module.exports = RP.layout;
})(typeof globalThis !== 'undefined' ? globalThis : this);

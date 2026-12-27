/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved.
   Developed by Shravan Chaudhary for ST Green Energy, Agra. Proprietary software:
   not for copying or redistribution without his written permission. */
/* 6.7: the lightning arrester (LA). Bharat, 9 Dec (22:46): "put the la on purlin and on pillar option we can put
   pillar anywhere by moving it, or on purlin by default and let me move the la on the purlin side like on any
   purlin on the side of it without electirical setup let the la be there in the panel model and keep it very
   accurate real world shadow of it and have option of 1m(default), 2 and 3m".
   A plan's la: none at all (a plan made before 6.7): one LA of 1 m on the top purlin of the first of our tables,
   at its left end as seen from the front of the table; [] no LA; or a list of
     { id, on: 'purlin', t (the table), k (the purlin line, 0 the front one), side (-1 the left end, 1 the right), h }
       7.0.0: auto: nobody has moved it: in a plan of 7.0.0 (one with a city) it stands at the northern end of a top purlin (northEnd), in an older plan where it stood
     { id, on: 'pillar', at: [x, y], s (the roof it stands on), ph (the pillar, roof to the foot of the rod; none:
       level with the top of the panels on that roof), h }
   h: the length of the LA itself, 1,000 by default (1, 2 or 3 m).
   What it is made of (assumptions, as sold in India: a conventional copper LA of 1 to 3 m on a 25 mm rod or pipe):
   a copper rod of 25 mm with a spike head of five points, 300 tall; on a purlin it is clamped 45 mm out from the
   purlin's end, its foot 120 below the purlin's middle; on a pillar it stands on a GI pipe of 50 mm on a base
   plate of 200 × 200. Its shadow is worked out as the shadow of a rod (shade.js, rodBand): a thin line, dark
   near the rod and fading with distance, as the sun is a disc and not a point. */
(function (root) {
  const RP = root.RP || (root.RP = {});

  const ROD = 25, HEAD = 300, HEAD_D = 35, CLAMP = 45, FOOT = 120, PIPE = 50, PLATE = 200;
  const HEIGHTS = [1000, 2000, 3000];
  const DIRS = ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west'];

  /* the purlin ends of one of our tables, where an LA can be clamped: [{ t, k, side, n (purlin lines), p: [x, y, z]
     (the foot of the rod), top (the top of the purlin) }] */
  function ends(g) {
    const out = [];
    if (!g || !g.ours) return out;
    if (g.kg) {
      const f = g.kg.kit.frame, line = g.kg.line, n = f.E.length;
      f.E.forEach((a, k) => {
        const q = g.kg.at(a, f.hat.h / 2);   // [v, z] of the middle of the purlin
        for (const side of [-1, 1]) {
          const xy = g.at(side * (line / 2 + CLAMP), q[0]);
          out.push({ t: g.id, k, side, n, p: [xy[0], xy[1], g.base + q[1] - FOOT], top: g.base + q[1] + f.hat.h / 2 });
        }
      });
      return out;
    }
    // a structure cut on site: two purlins under each row of panels, at a fifth and at four fifths of the panel
    const ct = Math.cos(g.tilt), tn = Math.tan(g.tilt), UNDER = (RP.solar && RP.solar.UNDER) || 100, n = g.rows * 2;
    let k = 0;
    for (let r = 0; r < g.rows; r++) for (const fr of [0.2, 0.8]) {
      const s = r * (g.pl + g.gap) + g.pl * fr, sv = -g.Dv / 2 + s * ct, zm = g.base + g.front + (sv + g.Dv / 2) * tn - UNDER / 2 - 20;
      for (const side of [-1, 1]) {
        const xy = g.at(side * (g.Wu / 2 + CLAMP), sv);
        out.push({ t: g.id, k, side, n, p: [xy[0], xy[1], zm - FOOT], top: zm + 22 });
      }
      k++;
    }
    return out;
  }

  /* the LAs a plan asks for (none at all: the one of 6.7's default) */
  const DEFAULT = { id: 'la1', on: 'purlin', t: null, k: -1, side: -1, h: 1000 };
  const listOf = (plan) => (plan.la === undefined || plan.la === null ? [Object.assign({ auto: true }, DEFAULT)] : Array.isArray(plan.la) ? plan.la : []);
  const lenOf = (h) => (HEIGHTS.includes(h) ? h : Math.max(500, Math.min(6000, Math.round(h || 1000))));

  /* the compass word of a plan direction */
  function dirWord(W, v) {
    const b = W && W.faces != null && RP.plan && RP.plan.bearingOf ? RP.plan.bearingOf(W, v) : NaN;
    return isFinite(b) ? DIRS[Math.round((((b % 360) + 360) % 360) / 45) % 8] : null;
  }
  /* which purlin, in words: "top purlin", "front purlin", "second purlin" */
  function lineWord(k, n) {
    if (k === n - 1) return 'top purlin';
    if (k === 0) return 'front purlin';
    return ['second', 'third', 'fourth', 'fifth', 'sixth', 'seventh'][k - 1] + ' purlin';
  }

  /* 7.0.0: the end of a top purlin that lies furthest north, of the highest of our tables (what is lower than its tip is what a rod protects): from there its thin shadow falls away from the
     panels for most of the day. To 6.21 it stood at the left end of the first table: with a table that faces east of south its shadow ran along the panels all afternoon. Counted on 72 random
     sites: 0.3 points more solar access, about 25 units a year on 5 kW; the best end of all, found by counting the year for each, gives 0.02 more. No end 300 mm further north than the left end
     of the first table (a table that faces south): that one */
  function northEnd(W, ours) {
    const b = RP.plan && RP.plan.bearingOf && W && W.faces != null ? (RP.plan.bearingOf(W, [0, 1]) * Math.PI) / 180 : NaN;
    if (!isFinite(b)) return null;
    const all = [].concat(...ours.map((g) => ends(g).filter((e) => e.k === e.n - 1).map((e) => ({ g, side: e.side, top: e.top, north: e.p[1] * Math.cos(b) - e.p[0] * Math.sin(b) }))));
    const high = Math.max(...all.map((e) => e.top)), list = all.filter((e) => e.top > high - 500), left = list.find((e) => e.g === ours[0] && e.side === -1), far = Math.max(...list.map((e) => e.north));
    return left && far - left.north < 300 ? left : list.find((e) => e.north > far - 50) || null;
  }

  /* Every LA where it stands: [{ id, on, h (the LA's length), t, k, side, n, table (its name), base (the roof),
     foot, tip, above (the tip above the roof), pillar: { a, b, d } (a pillar), ph, rods: [{ id, a, b, d }] (for the
     shade), where (in words), moved (its table is gone: it went to the first table), none (no table to stand on) }] */
  function resolve(plan, W, tables) {
    const ours = (tables || []).filter((g) => g.ours && g.panels && g.panels.length), out = [];
    listOf(plan).forEach((L, i) => {
      const id = L.id || 'la' + (i + 1), h = lenOf(L.h);
      if (L.on === 'pillar') {
        const S = (L.s && W.by.get(L.s)) || W.house;
        if (!S || !Array.isArray(L.at)) return;
        const base = S.top;
        // its pillar: by default its top level with the highest edge of the panels on that roof
        const on = ours.filter((g) => g.on === S.id);
        const auto = on.length ? Math.round(Math.max(...on.map((g) => g.back)) / 50) * 50 : 1500;
        const ph = L.ph != null ? Math.max(300, Math.min(9000, Math.round(L.ph))) : auto;
        const x = L.at[0], y = L.at[1];
        out.push({ id, i, on: 'pillar', h, ph, autoPh: L.ph == null, phAuto: auto, s: S.id, base, at: [x, y], foot: [x, y, base + ph], tip: [x, y, base + ph + h], pillar: { a: [x, y, base], b: [x, y, base + ph], d: PIPE }, plate: PLATE });
        return;
      }
      let g = ours.find((x) => x.id === L.t), moved = false;
      if (!g) { g = ours[0]; moved = !!L.t; }
      const own = L.auto && g && plan.site && plan.site.cityId ? northEnd(W, ours) : null;
      if (own) g = own.g;
      if (!g) { out.push({ id, i, on: 'purlin', h, none: true }); return; }
      const E = ends(g), n = E.length / 2;
      const k = L.k == null || L.k < 0 ? n - 1 : Math.min(n - 1, L.k), side = own ? own.side : L.side === 1 ? 1 : -1;
      const e = E.find((x) => x.k === k && x.side === side);
      out.push({ id, i, on: 'purlin', h, t: g.id, k, side, n, moved, table: g.name, base: g.base, at: [e.p[0], e.p[1]], foot: e.p, tip: [e.p[0], e.p[1], e.p[2] + h], top: e.top, end: dirWord(W, [g.u[0] * side, g.u[1] * side]) || (side < 0 ? 'left' : 'right') });
    });
    for (const L of out) {
      if (L.none) { L.rods = []; L.where = 'No table for mounting'; continue; }
      const hz = L.tip[2] - HEAD;
      L.rods = [{ id: L.id, a: L.foot, b: [L.tip[0], L.tip[1], hz], d: ROD }, { id: L.id, a: [L.tip[0], L.tip[1], hz], b: L.tip, d: HEAD_D }];
      if (L.pillar) L.rods.push({ id: L.id, a: L.pillar.a, b: L.pillar.b, d: PIPE });
      L.above = L.tip[2] - L.base;
      L.where = L.on === 'pillar' ? 'On a pillar ' + fmt(L.ph) + ' mm high' : (L.table || 'Table') + ', ' + lineWord(L.k, L.n) + ', ' + L.end + ' end';
    }
    return out;
  }
  const fmt = (v) => (RP.units ? RP.units.mm(Math.round(v)) : String(Math.round(v)));

  /* the thin things of the LAs that throw shade: rods of a diameter (shade.js) */
  const rods = (las) => [].concat(...(las || []).map((L) => L.rods || []));

  /* the record of an LA of the plan as stored, for a change: the list made real (the default written out; auto stays until it is moved: `placed`) */
  function stored(plan) {
    if (!Array.isArray(plan.la)) plan.la = listOf(plan).map((L) => Object.assign({}, L));
    return plan.la;
  }
  // a person has given it its place
  function placed(L) { delete L.auto; return L; }
  function newId(plan) {
    const ids = new Set((Array.isArray(plan.la) ? plan.la : []).map((x) => x.id));
    let i = 1;
    while (ids.has('la' + i)) i++;
    return 'la' + i;
  }

  RP.la = { ROD, HEAD, HEAD_D, CLAMP, FOOT, PIPE, PLATE, HEIGHTS, DEFAULT, ends, listOf, resolve, rods, stored, placed, northEnd, newId, lineWord, dirWord };
  if (typeof module !== 'undefined' && module.exports) module.exports = RP.la;
})(typeof globalThis !== 'undefined' ? globalThis : this);

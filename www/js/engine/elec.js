/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved.
   Developed by Shravan Chaudhary for ST Green Energy, Agra. Proprietary software:
   not for copying or redistribution without his written permission. */
/* 6.8: the Electrical layout, laid by hand. Bharat, 9 Dec (18:49): "the main thing about wiring paths and inverter
   is that we decide it according to use not by the computer ... we are the one who put this not the app", "keep this
   optional this electrical section"; (19:14) "it could be any path ... consider practical real world thing and
   indian household typically or posh"; (22:46) "first let me try and use this electrical tab".
   The person places every part and taps every turn of every cable. This file only joins each point to the next
   along the building, measures, and says the way in words. It never chooses a way: where two points have no simple
   join it says so (need), and the person adds a point, a way through the wall, or a typed run.

   plan.elec = { on, show (in the design PDF), inverter: { type: 'ongrid' | 'hybrid', id (a model of equip.js) },
     parts: [{ id, kind: 'inverter' | 'meter' | 'pit', for (a pit: 'structure', 'inverter', 'la'), at: POINT | null }],
     cables: [{ id, pts: [POINT], laid }] }   the cables themselves follow from the parts, the tables and the LAs
   POINT: { on: block id, wall: i, side: 'out' | 'in', s (along the wall from its first corner), z (above the ground) }
          { on: block id, at: [x, y] }       on the top of a block (its roof)
          { on: 'ground', at: [x, y] }
          and how the run TO it is made: thru (through the wall: the point before is the same place on the other
          face), typed (mm: a run the model cannot follow, as measured), flip (the other of the two square ways),
          straight.
   Lengths in mm. Numbers marked as assumptions are Claude's until Bharat gives his (open point 125).
   6.9 (Bharat, 10 Dec: "build 6.9 ... do it by your assumptions you took and what will be better for the cables
   view"): a cable down a duct; the checks of the layout; what lies on one face of one wall (the Wall view); the
   cable to order by the rule of App settings. */
(function (root) {
  const RP = root.RP || (root.RP = {});
  const G = RP.geo;
  const WALL = 230;          // an outer wall's thickness: an assumption
  const GAP = 30;            // a cable runs this far off a face
  const BOARD = [220, 300, 110], METER = [300, 400, 150], PIT = 300;   // W, H, D of the boards and the meter board; a pit's cover: assumptions
  const INV0 = [330, 330, 180];  // an inverter whose size is not known
  const RUNS = { dc: 2, ac: 1, earth: 1, la: 1 };
  const NAMES = { dc: 'DC cable', ac: 'AC cable', earth: 'Earthing', la: 'LA down conductor' };
  const PITS = { structure: 'Structure', inverter: 'Inverter', la: 'Lightning arrester' };
  const RULE = { slack: 10, ends: 1 };   // 6.9: the cable to order: the route + 10% + 1 m at each end (App settings)
  const ruleOf = (S) => { const r = Object.assign({}, RULE, S && S.cableRule); r.slack = Math.max(0, Math.min(50, +r.slack || 0)); r.ends = Math.max(0, Math.min(5, +r.ends || 0)); return r; };
  const hyp = Math.hypot;

  /* the layout of a plan when it is switched on, else null */
  const of = (plan) => (plan && plan.elec && plan.elec.on ? plan.elec : null);
  /* the layout as it is first switched on: the parts, none placed yet */
  function make() {
    return { on: true, show: true, inverter: { type: 'ongrid', id: null }, parts: [
      { id: 'inv', kind: 'inverter', at: null },
      { id: 'meter', kind: 'meter', at: null },
      { id: 'pit1', kind: 'pit', for: 'structure', at: null },
      { id: 'pit2', kind: 'pit', for: 'inverter', at: null },
      { id: 'pit3', kind: 'pit', for: 'la', at: null },
    ], cables: [] };
  }

  /* ---------- the faces of the buildings ---------- */
  function faces(W, plan, S) {
    const fhOf = (w) => { const r = W.by.get(w.root) || w; return (r.b && r.b.floorH) || (plan && plan.floorH) || (S && S.floorH) || 3200; };
    function wall(w, i) {
      const n = w.poly.length, a = w.poly[i], b = w.poly[(i + 1) % n], L = hyp(b[0] - a[0], b[1] - a[1]) || 1, u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L];
      return { i, a, b, L, u, out: [u[1], -u[0]] };
    }
    const parOf = (w, i) => (w.par && w.par.edges && w.par.edges[i] && w.par.edges[i].h > 0 ? w.par.edges[i] : null);
    // how thick the wall is at the height z: the parapet above the roof, else an outer wall
    const thick = (w, i, z) => { const p = parOf(w, i); return z >= w.top - 1 && p ? p.t || 150 : WALL; };
    const offOf = (w, i, side, z) => (side === 'out' ? GAP : -(thick(w, i, z) + GAP));
    const at = (w, i, s, o) => { const e = wall(w, i); return [e.a[0] + e.u[0] * s + e.out[0] * o, e.a[1] + e.u[1] * s + e.out[1] * o]; };
    function xyz(p) {
      if (p.on === 'ground') return [p.at[0], p.at[1], 0];
      const w = W.by.get(p.on);
      if (!w) return null;
      if (p.wall == null) return [p.at[0], p.at[1], w.top];
      const q = at(w, p.wall, p.s, offOf(w, p.wall, p.side, p.z));
      return [q[0], q[1], p.z];
    }
    /* the floor a height is on, in a building: { n (0 the ground floor), word ('G', 'G+1', 'the roof'), above } */
    function floorOf(w, z) {
      const r = W.by.get(w.root) || w, fh = fhOf(w), base = r.z0 || 0;
      if (z >= r.top - 1) return { n: -1, word: 'the roof', above: Math.round(z - r.top) };
      const n = Math.max(0, Math.floor((z - base + 1) / fh));
      return { n, word: n ? 'G+' + n : 'G', above: Math.round(z - base - n * fh) };
    }
    return { wall, thick, offOf, at, xyz, floorOf, parOf, fhOf };
  }

  /* A point from a tap on the 3D view: hit { kind, id, p: [x, y, z], up }, side 'out' or 'in' for a wall */
  function pointOf(W, hit, side) {
    if (!hit) return null;
    if (hit.kind === 'ground') return { on: 'ground', at: [Math.round(hit.p[0]), Math.round(hit.p[1])] };
    if (hit.kind !== 'block') return null;
    const w = W.by.get(hit.id);
    // 6.9: a duct (an opening in a roof, its cover flush with it): a cable goes down it
    if (w && w.shape === 'hole') return { on: w.id, at: [Math.round(hit.p[0]), Math.round(hit.p[1])] };
    if (!w || w.shape !== 'prism' || w.round) return null;
    const P = hit.p, n = w.poly.length;
    // on the top: inside the roof's inner outline
    const ins = w.inner || w.poly;
    if (hit.up && P[2] >= w.top - 5 && P[2] <= w.top + 5) {
      if (G.inPoly(ins, P[0], P[1]) || G.distToPoly(ins, P) < 60) return { on: w.id, at: [Math.round(P[0]), Math.round(P[1])] };
    }
    // on the top of the parapet: the roof at the parapet's foot, 80 in from its inside face (a cable runs along
    // the foot of the parapet, not on its top)
    if (hit.up && P[2] > w.top + 5 && w.par) {
      let best = null;
      for (let i = 0; i < ins.length; i++) {
        const a = ins[i], b = ins[(i + 1) % ins.length], L = hyp(b[0] - a[0], b[1] - a[1]) || 1, u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L];
        const t = Math.max(0, Math.min(L, (P[0] - a[0]) * u[0] + (P[1] - a[1]) * u[1])), q = [a[0] + u[0] * t, a[1] + u[1] * t], d = hyp(P[0] - q[0], P[1] - q[1]);
        if (!best || d < best.d) best = { d, q: [q[0] - u[1] * 80, q[1] + u[0] * 80] };
      }
      if (best) return { on: w.id, at: [Math.round(best.q[0]), Math.round(best.q[1])] };
    }
    // 6.9: the floor of a storey cut open (Inside view): not a wall
    if (hit.up && P[2] < w.top - 5 && G.inPoly(w.poly, P[0], P[1]) && G.distToPoly(w.poly, P) > 300) return null;
    // the wall nearest to the point
    let best = null;
    for (let i = 0; i < n; i++) {
      const a = w.poly[i], b = w.poly[(i + 1) % n], d = G.distSeg(P, a, b);
      if (!best || d < best.d) best = { i, d, a, b };
    }
    if (!best) return null;
    const L = hyp(best.b[0] - best.a[0], best.b[1] - best.a[1]) || 1, u = [(best.b[0] - best.a[0]) / L, (best.b[1] - best.a[1]) / L];
    const s = Math.max(0, Math.min(L, (P[0] - best.a[0]) * u[0] + (P[1] - best.a[1]) * u[1]));
    const z = Math.max(w.z0 + 50, Math.min(P[2], w.top + ((w.par && w.par.edges[best.i] && w.par.edges[best.i].h) || 0) - 50));
    // a tap on the inside face of a parapet is inside, whichever face was asked (6.9: and of a wall cut open by
    // Inside view)
    const inner = G.inPoly(w.poly, P[0], P[1]) && best.d > 40;
    return { on: w.id, wall: best.i, side: inner || side === 'in' ? 'in' : 'out', s: Math.round(s), z: Math.round(z) };
  }

  /* ---------- the joins ---------- */
  function joiner(W, plan, S) {
    const F = faces(W, plan, S);
    const where = (p) => (p.on === 'ground' ? 'ground' : p.wall == null ? 'top' : 'wall');
    // the solid things standing on a roof, as boxes: a run across the roof goes round them
    const solids = (id) => (W.by.get(id) ? W.by.get(id).kids : []).map((k) => W.by.get(k)).filter((w) => w && RP.plan && !RP.plan.soft(w)).map((w) => [w.bb[0] - 60, w.bb[1] - 60, w.bb[2] + 60, w.bb[3] + 60]);
    const hits = (boxes, a, b) => boxes.some((r) => { const x0 = Math.min(a[0], b[0]), x1 = Math.max(a[0], b[0]), y0 = Math.min(a[1], b[1]), y1 = Math.max(a[1], b[1]); return x1 > r[0] && x0 < r[2] && y1 > r[1] && y0 < r[3]; });
    /* on one level: the two square ways, the one that crosses nothing, else the first; flip: the other */
    function square(a, b, flip, kind, boxes) {
      if (Math.abs(a[0] - b[0]) < 1 || Math.abs(a[1] - b[1]) < 1) return [{ to: b, kind }];
      const e1 = [b[0], a[1], a[2]], e2 = [a[0], b[1], a[2]], bx = boxes || [];
      let first = hits(bx, a, e1) || hits(bx, e1, b) ? (hits(bx, a, e2) || hits(bx, e2, b) ? e1 : e2) : e1;
      if (flip) first = first === e1 ? e2 : e1;
      return [{ to: first, kind }, { to: b, kind }];
    }
    /* on one face of one wall: up or down first, then level (flip: level first) */
    function onFace(p, q, flip, kind) {
      const a = F.xyz(p), b = F.xyz(q), mid = flip ? F.xyz(Object.assign({}, q, { z: p.z })) : F.xyz(Object.assign({}, p, { z: q.z }));
      const out = [];
      if (hyp(mid[0] - a[0], mid[1] - a[1], mid[2] - a[2]) > 1) out.push({ to: mid, kind });
      if (hyp(b[0] - mid[0], b[1] - mid[1], b[2] - mid[2]) > 1) out.push({ to: b, kind });
      return out;
    }
    /* where the faces of two walls side by side meet, o off their outer lines */
    function corner(w, i, j, o) {
      const ei = F.wall(w, i), ej = F.wall(w, j), A = F.at(w, i, 0, o), B = F.at(w, j, 0, o), d = ei.u[0] * ej.u[1] - ei.u[1] * ej.u[0];
      if (Math.abs(d) < 1e-9) return F.at(w, i, ei.L, o);
      const t = ((B[0] - A[0]) * ej.u[1] - (B[1] - A[1]) * ej.u[0]) / d;
      return [A[0] + ei.u[0] * t, A[1] + ei.u[1] * t];
    }
    /* the run from p to q: [{ to: [x, y, z], kind }] or { need } */
    function join(p, q) {
      const a = F.xyz(p), b = F.xyz(q);
      if (!a || !b) return { need: 'This point is on something that is no longer in the plan.' };
      if (q.typed != null) return [{ to: b, kind: 'typed', len: q.typed }];
      if (q.thru) {
        if (where(p) === 'wall' && where(q) === 'wall' && p.on === q.on && p.wall === q.wall && p.side !== q.side && Math.abs(p.s - q.s) < 5 && Math.abs(p.z - q.z) < 5) return [{ to: b, kind: 'thru' }];
        return { need: 'Through the wall: the point before must be the same place on the other face.' };
      }
      if (q.straight) return [{ to: b, kind: where(p) === 'wall' ? 'wall-' + p.side : where(p) === 'top' ? 'roof' : 'ground' }];
      const wp = where(p), wq = where(q);
      if (wp === 'ground' && wq === 'ground') return [{ to: b, kind: 'ground' }];
      if (wp === 'top' && wq === 'top') {
        if (p.on !== q.on) {
          // 6.9: to a duct in this roof, or from one
          const bp = W.by.get(p.on), bq = W.by.get(q.on);
          if (bq && bq.shape === 'hole' && bq.parent === p.on) return square(a, b, q.flip, 'roof', solids(p.on));
          if (bp && bp.shape === 'hole' && bp.parent === q.on) return square(a, b, q.flip, 'roof', solids(q.on));
          return { need: 'From one roof to another: add a point on the wall between, or a typed run.' };
        }
        return square(a, b, q.flip, 'roof', solids(p.on));
      }
      if (wp === 'top' && wq === 'wall') return isDuct(p) ? viaDuct(p, q, a, b, q.flip) : fromTop(p, q, a, b, q.flip);
      if (wp === 'wall' && wq === 'top') { const r = isDuct(q) ? viaDuct(q, p, b, a, q.flip) : fromTop(q, p, b, a, q.flip); return r.need ? r : back(r, a); }
      if (wp === 'wall' && wq === 'wall') {
        if (p.on !== q.on) return { need: 'From one building to another: add a point on the ground or the roof between, or a typed run.' };
        if (p.side !== q.side) return { need: 'From one face of the wall to the other: tap Through the wall at the point first.' };
        const w = W.by.get(p.on), kind = 'wall-' + p.side;
        if (p.wall === q.wall) return onFace(p, q, q.flip, kind);
        // level round the corners the shorter way, then up or down on the last wall
        const n = w.poly.length, o = F.offOf(w, p.wall, p.side, p.z), fwd = (q.wall - p.wall + n) % n, bk = (p.wall - q.wall + n) % n, dir = fwd <= bk ? 1 : -1, legs = [];
        let i = p.wall, c = null;
        while (i !== q.wall) { const j = (i + dir + n) % n; c = corner(w, dir > 0 ? i : j, dir > 0 ? j : i, o); legs.push({ to: [c[0], c[1], p.z], kind }); i = j; }
        const e = F.wall(w, q.wall), s0 = (c[0] - e.a[0]) * e.u[0] + (c[1] - e.a[1]) * e.u[1];
        return legs.concat(onFace({ on: q.on, wall: q.wall, side: q.side, s: s0, z: p.z }, q, true, kind));
      }
      if (wp === 'wall' && wq === 'ground') {
        if (p.side !== 'out') return { need: 'From inside to the ground: tap Through the wall at a point first.' };
        const w = W.by.get(p.on), r = W.by.get(w.root) || w;
        if (w.root !== w.id && w.base > (r.z0 || 0) + 1) return { need: 'This wall stands on a roof: go down the outside of the house first.' };
        const foot = F.xyz(Object.assign({}, p, { z: r.z0 || 0 }));
        return [{ to: foot, kind: 'wall-out' }, { to: b, kind: 'ground' }];
      }
      if (wp === 'ground' && wq === 'wall') { const r = join(q, Object.assign({}, p, { typed: undefined, thru: undefined, straight: undefined, flip: undefined })); return r.need ? r : back(r, a); }
      if (wp === 'top' && wq === 'ground') return { need: 'From the roof to the ground: add a point on the outside of a wall.' };
      if (wp === 'ground' && wq === 'top') return { need: 'From the ground to the roof: add a point on the outside of a wall.' };
      return { need: 'No simple join here: add a point between, a way through the wall, or a typed run.' };
    }
    /* from a point on a roof to a point on a wall: the roof's own wall (inside the parapet, or over it and down the
       outside) or the wall of something standing on that roof (a mumty) */
    function fromTop(p, q, a, b, flip) {
      const w = W.by.get(p.on), wq = W.by.get(q.on);
      if (!w || !wq) return { need: 'This point is on something that is no longer in the plan.' };
      const boxes = solids(p.on);
      if (q.on === p.on) {
        const foot = F.xyz({ on: q.on, wall: q.wall, side: 'in', s: q.s, z: w.top });
        const legs = square(a, foot, flip, 'roof', boxes);
        if (q.side === 'in') {
          if (q.z < w.top - 1) return { need: 'Below the roof: say how the cable gets inside (Through the wall, or a typed run).' };
          return Math.abs(q.z - w.top) > 1 ? legs.concat([{ to: b, kind: 'wall-in' }]) : legs;
        }
        const par = F.parOf(w, q.wall), zt = w.top + (par ? par.h : 0) + GAP;
        const up = [foot[0], foot[1], zt], over = F.xyz({ on: q.on, wall: q.wall, side: 'out', s: q.s, z: zt });
        return legs.concat([{ to: up, kind: 'wall-in' }, { to: over, kind: 'over' }, { to: b, kind: 'wall-out' }]);
      }
      if (wq.parent === p.on && q.side === 'out') {
        const foot = F.xyz({ on: q.on, wall: q.wall, side: 'out', s: q.s, z: w.top });
        const legs = square(a, foot, flip, 'roof', boxes.filter((r) => !(r[0] <= wq.bb[0] && r[2] >= wq.bb[2] && r[1] <= wq.bb[1] && r[3] >= wq.bb[3])));
        return Math.abs(q.z - w.top) > 1 ? legs.concat([{ to: b, kind: 'wall-out' }]) : legs;
      }
      return { need: 'From this roof to that wall: add a point on the roof beside it, or a typed run.' };
    }
    /* 6.9: down a duct. p on the duct (an opening in a roof), q on the inside face of a wall of the building under
       it: down the duct to 300 under the ceiling of q's floor, square along the ceiling to the wall, then down the
       inside face to q. The person decides the duct; the app only follows it down. */
    const isDuct = (p) => { const w = p && p.on !== 'ground' ? W.by.get(p.on) : null; return !!(w && w.shape === 'hole'); };
    function viaDuct(p, q, a, b, flip) {
      const d = W.by.get(p.on), host = W.by.get(q.on);
      if (!d || !host) return { need: 'This point is on something that is no longer in the plan.' };
      if (q.side !== 'in') return { need: 'From the duct to a wall: tap the inside face of the wall (Inside face). Through the wall then takes it out.' };
      if (q.z >= d.top - 1) return { need: 'The duct goes down: tap a wall below the roof.' };
      let under = false;
      for (let x = W.by.get(d.parent); x; x = x.parent ? W.by.get(x.parent) : null) if (x.id === host.id) { under = true; break; }
      if (!under || !G.inPoly(host.poly, a[0], a[1])) return { need: 'This duct is not over that wall: tap a wall of the building under the duct.' };
      const r = W.by.get(host.root) || host, f = F.floorOf(host, q.z), fh = F.fhOf(host);
      const ceil = Math.min(host.top, (r.z0 || 0) + (f.n + 1) * fh) - 300, zc = Math.round(Math.max(q.z, Math.min(ceil, a[2] - 300)));
      const legs = [{ to: [a[0], a[1], zc], kind: 'duct' }];
      const foot = F.xyz({ on: q.on, wall: q.wall, side: 'in', s: q.s, z: zc });
      for (const g of square([a[0], a[1], zc], foot, flip, 'ceil')) legs.push(g);
      if (Math.abs(zc - q.z) > 1) legs.push({ to: b, kind: 'wall-in' });
      return legs;
    }
    /* a run turned round: the legs of q to p as the legs of p to q (a: where p is) */
    function back(legs, a) {
      const out = [];
      for (let k = legs.length - 1; k >= 0; k--) out.push({ to: k ? legs[k - 1].to : a, kind: legs[k].kind, len: legs[k].len });
      return out;
    }
    /* a cable through its points: { L (mm), legs: [{ from, to, kind, len, at (the point it ends at) }], need, needAt } */
    function cable(points, rise0) {
      const legs = [];
      let at = F.xyz(points[0]), L = rise0 || 0;
      if (!at) return { L: 0, legs, need: 'The start of this cable is no longer in the plan.', needAt: 0 };
      for (let k = 1; k < points.length; k++) {
        const r = join(points[k - 1], points[k]);
        if (r.need) return { L: Math.round(L), legs, need: r.need, needAt: k, at };
        for (const g of r) {
          const len = g.len != null ? g.len : hyp(g.to[0] - at[0], g.to[1] - at[1], g.to[2] - at[2]);
          legs.push({ from: at.map(Math.round), to: g.to.map(Math.round), kind: g.kind, len: Math.round(len), at: k });
          L += len; at = g.to;
        }
      }
      return { L: Math.round(L), legs };
    }
    return { F, join, cable, xyz: F.xyz, floorOf: F.floorOf };
  }

  /* ---------- the parts ---------- */
  function sizeOf(E, S) {
    const EQ = RP.equip;
    const md = EQ ? (E.inverter && E.inverter.id ? EQ.byId(E.inverter.id) : null) : null;
    return md && md.W ? [md.W, md.H, md.D] : INV0;
  }
  /* the inverter model of the layout: the one chosen, else the default make of App settings for the system's size */
  function modelOf(E, S, kw) {
    const EQ = RP.equip;
    if (!EQ) return null;
    if (E.inverter && E.inverter.id && EQ.byId(E.inverter.id)) return EQ.byId(E.inverter.id);
    const type = (E.inverter && E.inverter.type) || 'ongrid', mk = (S && S.inverter && S.inverter[type]) || EQ.DEFAULT[type];
    return EQ.pick(type, kw, mk);
  }
  /* a part on a wall shifted along the wall and up or down, as a point */
  const shift = (at, ds, dz) => Object.assign({}, at, { s: at.s + ds, z: at.z + dz, thru: undefined, typed: undefined, flip: undefined, straight: undefined });
  /* where a part's cables meet it: the DCDB and the ACDB beside the inverter (left and right as one faces it) */
  function ports(P, inv) {
    if (!P.at) return null;
    if (P.kind === 'pit') return { earth: P.at };
    if (P.kind === 'meter') return { ac: shift(P.at, 0, -METER[1] / 2) };
    const lr = P.at.side === 'in' ? -1 : 1, d = inv[0] / 2 + 80 + BOARD[0] / 2;
    return { dc: shift(P.at, -lr * d, -BOARD[1] / 2), ac: shift(P.at, lr * d, -BOARD[1] / 2), earth: shift(P.at, 0, -inv[1] / 2), dcdb: shift(P.at, -lr * d, 0), acdb: shift(P.at, lr * d, 0) };
  }

  /* where a cable leaves a table: at the end of the table nearer to `toward`, down the back column of the end frame.
     { p: a point on the roof (the column's foot), rise (mm on the structure: along the top purlin from its middle,
     down the rafter and the column), words } */
  function fromTable(g, toward, dc) {
    if (!g) return null;
    let side = -1;
    if (toward) { const lu = g.local(toward); side = lu[0] >= 0 ? 1 : -1; }
    if (g.kg) {
      const kg = g.kg, f = kg.kit.frame, top = kg.at(f.E[f.E.length - 1], f.hat.h / 2), uE = side > 0 ? Math.max(...kg.us) : Math.min(...kg.us);
      const foot = g.at(uE, kg.vB), rise = dc ? Math.abs(uE) + hyp(top[0] - kg.vB, top[1] - kg.colTopB) + kg.colTopB : 0;
      return { p: { on: g.on, at: foot.map(Math.round) }, rise: Math.round(rise), side };
    }
    const foot = g.at(side * (g.Wu / 2 - 150), g.Dv / 2 - 150);
    return { p: { on: g.on, at: foot.map(Math.round) }, rise: dc ? Math.round(g.Wu / 2 + (g.back || 0)) : 0, side };
  }

  /* ---------- the whole layout ---------- */
  /* the cables the parts, the tables and the LAs ask for, each with what was laid of it */
  function cablesOf(E, res) {
    const keep = new Map((E.cables || []).map((c) => [c.id, c])), out = [];
    const add = (id, kind, from, to, words) => out.push(Object.assign({ id, kind, from, to, words, runs: RUNS[kind], pts: [], laid: false }, keep.get(id) ? { pts: keep.get(id).pts || [], laid: !!keep.get(id).laid } : {}));
    const ours = (res.ours || []).filter((g) => g.count);
    for (const g of ours) add('dc:' + g.id, 'dc', { table: g.id }, 'inv', g.name + ' to the DCDB');
    add('ac', 'ac', 'inv', 'meter', 'ACDB to the meter board');
    if (ours.length) add('e:structure', 'earth', { table: ours[0].id }, 'pit1', 'Structure to earthing pit 1');
    add('e:inverter', 'earth', 'inv', 'pit2', 'Inverter to earthing pit 2');
    for (const L of (res.la || []).filter((x) => !x.none)) add('la:' + L.id, 'la', { la: L.id }, 'pit3', 'Lightning arrester to earthing pit 3');
    return out;
  }
  /* the order length of a route: 10% slack and 1 m at each end, rounded up to a metre, for each run (an assumption,
     until Bharat gives his rule; 6.9: App settings, Electrical layout, Cable to order) */
  const order = (mm, runs, rule) => { const r = rule || RULE; return (runs || 1) * Math.ceil((mm / 1000) * (1 + r.slack / 100) + 2 * r.ends); };
  const ruleText = (r) => 'the route plus ' + r.slack + '% and ' + (r.ends === 1 ? '1 m' : U1(r.ends) + ' m') + ' at each end';
  const U1 = (v) => (Math.round(v * 10) / 10).toString();

  /* Everything of the layout where it stands: { parts, cables, totals, inv (the model), invSize } */
  function resolve(plan, W, res, S) {
    const E = of(plan);
    if (!E) return null;
    const J = joiner(W, plan, S), inv = modelOf(E, S, res.kwp), size = inv && inv.W ? [inv.W, inv.H, inv.D] : INV0, rule = ruleOf(S);
    const parts = (E.parts || []).map((P) => {
      const r = Object.assign({}, P, { size: P.kind === 'inverter' ? size : P.kind === 'meter' ? METER : [PIT, 0, PIT] });
      if (P.at) {
        r.xyz = J.xyz(P.at);
        if (!r.xyz) r.gone = true;
        else r.ports = ports(P, size);
        r.where = whereText(W, J, P.at, plan, S);
      }
      return r;
    });
    const byId = new Map(parts.map((P) => [P.id, P]));
    const cables = cablesOf(E, res).map((c) => {
      const end = (ref, kind) => {
        if (typeof ref === 'string') { const P = byId.get(ref); if (!P || !P.at || P.gone) return null; const pt = P.ports[kind === 'dc' ? 'dc' : kind === 'ac' ? 'ac' : 'earth']; return { p: pt, rise: 0, xyz: J.xyz(pt) }; }
        if (ref.table) {
          const g = res.ours.find((x) => x.id === ref.table), to = byId.get(c.to);
          const t = fromTable(g, to && to.xyz ? to.xyz : null, c.kind === 'dc');
          return t ? { p: t.p, rise: t.rise, xyz: J.xyz(t.p), words: 'on the structure of ' + g.name } : null;
        }
        if (ref.la) {
          const L = (res.la || []).find((x) => x.id === ref.la);
          if (!L || L.none) return null;
          if (L.on === 'pillar') return { p: { on: L.s, at: [Math.round(L.foot[0]), Math.round(L.foot[1])] }, rise: Math.round(L.ph), xyz: [L.foot[0], L.foot[1], L.base], words: 'down the pillar of the arrester' };
          const g = res.ours.find((x) => x.id === L.t), t = fromTable(g, L.foot, false);
          if (!t) return null;
          return { p: t.p, rise: Math.round(hyp(L.foot[0] - t.p.at[0], L.foot[1] - t.p.at[1]) + (L.foot[2] - g.base)), xyz: J.xyz(t.p), words: 'down the structure of ' + g.name };
        }
        return null;
      };
      const a = end(c.from, c.kind), b = end(c.to, c.kind);
      const r = Object.assign({}, c, { name: NAMES[c.kind], a, b, ready: !!(a && b) });
      if (!r.ready) { r.state = 'wait'; r.why = !a && !b ? 'Place its two ends first.' : 'Place ' + (!a ? 'its start' : partName(byId.get(c.to))) + ' first.'; return r; }
      if (!c.laid && !(c.pts && c.pts.length)) { r.state = 'open'; return r; }
      const pts = [a.p].concat(c.pts || []).concat(c.laid ? [b.p] : []);
      const run = J.cable(pts, a.rise);
      Object.assign(r, run, { rise: a.rise });
      r.state = run.need ? 'need' : c.laid ? 'laid' : 'laying';
      if (r.state === 'laid') { r.order = order(run.L, c.runs, rule); r.way = wayText(W, J, r, a, plan, S); }
      return r;
    });
    const sum = (kind, f) => cables.filter((c) => c.kind === kind && c.state === 'laid').reduce((x, c) => x + f(c), 0);
    const totals = {};
    for (const k of ['dc', 'ac', 'earth', 'la']) totals[k] = { route: sum(k, (c) => c.L), order: sum(k, (c) => c.order), n: cables.filter((c) => c.kind === k).length, laid: cables.filter((c) => c.kind === k && c.state === 'laid').length };
    // conduit: the DC and the AC routes off the structure, each counted once (AC and DC in conduits of their own)
    const cond = cables.filter((c) => (c.kind === 'dc' || c.kind === 'ac') && c.state === 'laid').reduce((x, c) => x + Math.max(0, c.L - (c.rise || 0)), 0);
    totals.conduit = { route: cond, order: cond ? Math.ceil((cond / 1000) * (1 + rule.slack / 100)) : 0 };
    const placed = parts.filter((P) => P.at && !P.gone).length;
    return { on: true, show: E.show !== false, inv, size, parts, cables, totals, placed, laid: cables.filter((c) => c.state === 'laid').length, J, rule, ruleText: ruleText(rule) };
  }

  /* ---------- 6.9: what lies on one face of one wall (the Wall view) ----------
     In the face's own frame: s along the wall from its first corner, z above the ground. { e (the wall), parts:
     [{ P, s, z, size, boards: [{ s, z }] }], runs: [{ c, segs: [{ a: [s, z], b: [s, z], kind, len }], L }],
     marks: [{ c, s, z, kind: 'thru' | 'over' | 'duct' }], gates: [{ s0, s1, z0, z1, label }] } */
  function onFace(R, W, w, i, side) {
    const F = R.J.F, e = F.wall(w, i);
    const loc = (p) => [(p[0] - e.a[0]) * e.u[0] + (p[1] - e.a[1]) * e.u[1], (p[0] - e.a[0]) * e.out[0] + (p[1] - e.a[1]) * e.out[1], p[2]];
    const along = (q) => q[0] > -250 && q[0] < e.L + 250;
    const onIt = (q) => along(q) && (side === 'out' ? q[1] > -5 && q[1] < 250 : q[1] < -60 && q[1] > -(WALL + 450));
    const parts = [], runs = [], marks = [], gates = [];
    for (const P of R.parts) {
      if (!P.at || P.gone || P.at.on !== w.id || P.at.wall !== i || P.at.side !== side) continue;
      parts.push({ P, s: P.at.s, z: P.at.z, size: P.kind === 'inverter' ? R.size : METER, boards: P.ports ? [P.ports.dcdb, P.ports.acdb].map((q) => ({ s: q.s, z: q.z })) : [] });
    }
    for (const c of R.cables) {
      const segs = [];
      for (const g of c.legs || []) {
        const A = loc(g.from), B = loc(g.to);
        if (g.kind === 'wall-' + side && onIt(A) && onIt(B)) segs.push({ a: [A[0], A[2]], b: [B[0], B[2]], kind: g.kind, len: g.len });
        else if (g.kind === 'thru' && along(A) && Math.abs(A[0] - B[0]) < 10 && Math.sign(A[1]) !== Math.sign(B[1])) marks.push({ c, s: A[0], z: A[2], kind: 'thru' });
        else if (g.kind === 'over' && along(A) && Math.abs(A[0] - B[0]) < 10 && Math.sign(A[1]) !== Math.sign(B[1])) marks.push({ c, s: A[0], z: A[2], kind: 'over' });
      }
      if (segs.length) runs.push({ c, segs, L: segs.reduce((x, q) => x + q.len, 0) });
    }
    if (side === 'out') for (const v of W.list) {
      if (v.kind !== 'gate' || !v.poly) continue;
      const q = v.poly.map((p) => loc([p[0], p[1], 0]));
      if (q.every((x) => x[1] > -60 && x[1] < 600 && along(x))) gates.push({ s0: Math.min(...q.map((x) => x[0])), s1: Math.max(...q.map((x) => x[0])), z0: v.z0, z1: v.top, label: v.label });
    }
    return { e, parts, runs, marks, gates };
  }

  /* ---------- 6.9: the checks of the layout ----------
     For the app's list (To look at) and the design PDF (when the layout is in it): [{ level, text, ref }].
     slow: the sun is worked out too (after a change settles, with the shade). */
  const MON = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const listText = (a) => (a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]);
  function checks(R, plan, W, res, S, slow) {
    const out = [];
    if (!R) return out;
    const add = (level, text, ref) => out.push({ level, text, ref: Object.assign({ elec: true }, ref) });
    const wallName = (at) => { const w = W.by.get(at.on); return 'wall ' + (at.wall + 1) + (w && w !== W.house ? ' of ' + theName(w) : ''); };
    // a part on an outside face where a building stands against it
    for (const P of R.parts) {
      if (!P.at || P.gone || P.at.wall == null || P.at.side !== 'out') continue;
      const w = W.by.get(P.at.on);
      if (!w) continue;
      const q = R.J.F.at(w, P.at.wall, P.at.s, 300), z = P.at.z;
      const v = W.list.find((x) => x.id !== w.id && x.shape === 'prism' && !x.round && !(RP.plan && RP.plan.soft(x)) && x.z0 <= z + 1 && x.top >= z - 1 && G.inPoly(x.poly, q[0], q[1]));
      if (v) add('warn', cap(partName(P)) + ' is on ' + wallName(P.at) + ', where ' + theName(v) + ' stands against it. Move it to a wall that is clear.', { part: P.id });
    }
    // the inverter outside in direct sun (its makers ask for shade)
    const inv = R.parts.find((P) => P.kind === 'inverter' && P.at && !P.gone && P.at.wall != null && P.at.side === 'out');
    if (inv && slow) {
      const sun = sunOn(R, W, inv, plan, S, res);
      if (sun && sun.hours > 1) add('warn', 'The inverter on ' + wallName(inv.at) + ' gets about ' + hoursText(sun.hours) + ' of direct sun between 11 am and 4 pm in ' + listText(sun.months.map((m) => MON[m])) + '. Put a canopy over it, or move it to a wall in shade.', { part: inv.id, sun: sun.hours });
    }
    // a cable across a keep free area or a gate
    const keep = W.list.filter((v) => v.shape === 'zone' || v.kind === 'gate');
    for (const c of keep.length ? R.cables : []) {
      let hit = null;
      for (const g of c.legs || []) {
        if (g.kind === 'typed' || g.kind === 'thru' || g.kind === 'duct' || g.kind === 'ceil' || g.kind === 'wall-in') continue;
        const n = Math.min(400, Math.ceil(g.len / 100));
        for (let k = 0; k <= n && !hit; k++) {
          const t = n ? k / n : 0, P = [0, 1, 2].map((j) => g.from[j] + (g.to[j] - g.from[j]) * t);
          hit = keep.find((v) => (v.kind === 'gate' ? P[2] >= v.z0 - 50 && P[2] <= v.top + 50 && G.distToPoly(v.poly, P) < 120 : Math.abs(P[2] - v.z0) < 200 && G.inPoly(v.poly, P[0], P[1])));
        }
        if (hit) break;
      }
      if (hit) add('warn', cableText(c) + ' crosses ' + (hit.shape === 'zone' ? 'the keep free area' : theName(hit)) + '. Lay it round.', { cable: c.id });
    }
    // for the team: what is still to place or to lay (not in the PDF)
    const un = R.parts.filter((P) => !P.at || P.gone);
    if (un.length) add('note', 'Electrical layout: place ' + listText(un.map(partName)) + '.', { part: un[0].id });
    const brk = R.cables.filter((c) => c.state === 'need');
    for (const c of brk) add('note', cableText(c) + ': ' + c.need, { cable: c.id });
    const open = R.cables.filter((c) => c.state === 'open' || c.state === 'laying');
    if (open.length) add('note', 'Electrical layout: ' + (open.length === 1 ? '1 cable' : open.length + ' cables') + ' not laid yet.', { cable: open[0].id });
    return out;
  }
  const cableText = (c) => 'The ' + c.name.toLowerCase().replace(/^(dc|ac|la)\b/, (x) => x.toUpperCase()) + ' (' + c.words + ')';
  const hoursText = (h) => { const q = Math.round(h * 2) / 2; return (q === 1 ? '1 hour' : String(q).replace('.5', '½') + ' hours'); };
  /* the direct sun on the face of a part on a wall in the hot hours (11 am to 4 pm) of the hot months (April to June,
     the 21st of each), every 15 minutes, at a point 40 in front of its face: an inverter in that sun runs hot and
     gives less (its makers ask for shade). Morning sun is left out. { hours (the most in a day), months } */
  function sunOn(R, W, P, plan, S, res) {
    const SH = RP.shade;
    if (!SH || !S || !S.location || plan.site.faces == null) return null;
    const w = W.by.get(P.at.on), e = R.J.F.wall(w, P.at.wall), size = P.kind === 'inverter' ? R.size : METER;
    const c = R.J.F.at(w, P.at.wall, P.at.s, GAP + size[2] + 40), pt = [c[0], c[1], P.at.z];
    const cs = SH.casters(W, res.tables).filter((x) => x.z1 > pt[2]);
    const mins = [];
    for (let m = 4; m <= 6; m++) {
      let n = 0;
      for (let h = 11; h < 16; h += 0.25) {
        const sn = SH.sunAt(S.location, plan.site.faces, m + '-21', h);
        if (sn.el < 3 || sn.s[0] * e.out[0] + sn.s[1] * e.out[1] < 0.05) continue;
        if (!SH.blocked(pt, sn.s, cs)) n += 15;
      }
      mins.push(n);
    }
    const mx = Math.max(...mins);
    return { hours: mx / 60, months: mins.map((v, i) => (v >= mx - 15 && mx > 0 ? i + 3 : -1)).filter((i) => i >= 0) };
  }

  /* ---------- words ---------- */
  const theName = (w) => (RP.plan && RP.plan.theName ? RP.plan.theName(w.label || '') : 'the ' + String(w.label || '').toLowerCase());
  function partName(P) {
    if (!P) return 'its end';
    if (P.kind === 'inverter') return 'the inverter';
    if (P.kind === 'meter') return 'the meter board';
    return 'earthing pit ' + P.id.replace('pit', '');
  }
  /* where a point is, in words: "Wall 2 of the house, outside, G+1, 1,500 above the floor" */
  function whereText(W, J, p, plan, S) {
    if (!p) return '';
    if (p.on === 'ground') return 'On the ground';
    const w = W.by.get(p.on);
    if (!w) return '';
    if (p.wall == null) return 'On the roof of ' + theName(w);
    const f = J.floorOf(w, p.z), fl = f.n < 0 ? 'above the roof' : f.word + ', ' + num(f.above) + ' above the floor';
    return 'Wall ' + (p.wall + 1) + ' of ' + theName(w) + ', ' + (p.side === 'in' ? 'inside' : 'outside') + ', ' + fl;
  }
  const num = (v) => (RP.units ? RP.units.num(Math.round(v)) : String(Math.round(v)));
  const mText = (mm) => (Math.round(mm / 100) / 10).toFixed(1) + ' m';
  /* the way of a cable in words, from its legs: "On the structure of Table 1, 6.2 m; across the roof, 7.9 m; ..." */
  function wayText(W, J, c, a, plan, S) {
    const bits = [];
    if (c.rise) bits.push(cap(a.words || 'on the structure') + ', ' + mText(c.rise));
    let cur = null;
    const pts = [a.p].concat(c.pts || []).concat([c.b.p]);
    const flush = () => { if (cur) bits.push(cur.text + (cur.kind === 'thru' || cur.kind === 'over' ? '' : ', ' + mText(cur.len))); cur = null; };
    for (const g of c.legs) {
      // a few cm round a corner or up to the edge: part of the next run, not a run of its own
      if (g.len < 100 && g.kind !== 'thru' && g.kind !== 'over' && g.kind !== 'typed' && g.kind !== 'duct') { if (cur) cur.len += g.len; continue; }
      const p = pts[g.at], prev = pts[g.at - 1];
      const ref = p && p.wall != null ? p : prev && prev.wall != null ? prev : null, w = ref ? W.by.get(ref.on) : p && p.on !== 'ground' ? W.by.get(p.on) : null;
      // 6.9: a run along a face names the wall it lies on (a run round a corner, each wall it passes)
      const lw = ref && w && (g.kind === 'wall-in' || g.kind === 'wall-out') ? wallOfLeg(J, w, g, g.kind.slice(5)) : null;
      const wi = lw != null ? lw : ref ? ref.wall : null;
      const wl = ref && w ? 'wall ' + (wi + 1) + (w === W.house ? '' : ' of ' + theName(w)) : 'the wall';
      const down = g.to[2] < g.from[2] - 1, up = g.to[2] > g.from[2] + 1;
      let text;
      if (g.kind === 'roof') { const wr = w && w.shape === 'hole' ? W.by.get(w.parent) || w : w; text = 'across the roof' + (wr ? ' of ' + theName(wr) : ''); }
      else if (g.kind === 'over') text = (ref && w && J.F.parOf(w, ref.wall) ? 'over the parapet of ' : 'over the roof edge at ') + wl;
      else if (g.kind === 'thru') text = 'through ' + wl;
      else if (g.kind === 'ground') text = 'across the ground';
      else if (g.kind === 'typed') text = 'a typed run';
      else if (g.kind === 'duct') text = (up ? 'up' : 'down') + ' the duct';
      else if (g.kind === 'ceil') { const f = w ? J.floorOf(w, g.to[2]) : null; text = 'along the ceiling' + (f && f.n >= 0 ? ' of ' + f.word : ''); }
      else text = (down ? 'down ' : up ? 'up ' : 'along ') + (g.kind === 'wall-in' ? 'the inside of ' : 'the outside of ') + wl;
      if (cur && cur.text === text) { cur.len += g.len; continue; }
      flush();
      cur = { text, kind: g.kind, len: g.len };
    }
    flush();
    return cap(bits.join('; ')) + '.';
  }
  const cap = (s) => (s ? s[0].toUpperCase() + s.slice(1) : s);
  /* the wall of a block a run on a face lies on: both its ends on that face, within the wall's length */
  function wallOfLeg(J, w, g, side) {
    if (!w || !w.poly) return null;
    for (let i = 0; i < w.poly.length; i++) {
      const e = J.F.wall(w, i);
      const on = (q) => { const s = (q[0] - e.a[0]) * e.u[0] + (q[1] - e.a[1]) * e.u[1], d = (q[0] - e.a[0]) * e.out[0] + (q[1] - e.a[1]) * e.out[1]; return Math.abs(d - J.F.offOf(w, i, side, q[2])) < 6 && s > -400 && s < e.L + 400; };
      if (on(g.from) && on(g.to)) return i;
    }
    return null;
  }

  RP.elec = { WALL, GAP, BOARD, METER, PIT, INV0, RUNS, NAMES, PITS, RULE, ruleOf, ruleText, of, make, faces, pointOf, joiner, ports, fromTable, cablesOf, order, resolve, whereText, wayText, partName, modelOf, sizeOf, mText, onFace, checks, sunOn };
  if (typeof module !== 'undefined' && module.exports) module.exports = RP.elec;
})(typeof globalThis !== 'undefined' ? globalThis : this);

/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved. */
/* 7.0.0: things tapped on roofs of eight shapes (a rectangle, four corners cut out, a U, a T, slanted walls), at random and in the corners, by the app's own placing (js/adding.js) and by the
   numbers of its pads (js/build.js). For each: is it where it was tapped, inside the walls and clear of the others; is its place called measured only where walls hold it; does a typed side or
   distance come out as typed, and do the walls it is measured from keep their numbers.
   The run of a release is short. By hand: PLACES=400 PLACES_SEED=7 tools/dev/fingers.sh places700 */
const flow = async (T, KIT) => {
  const { p, wait } = T, { ok } = KIT, N = Number(process.env.PLACES || 60), seed = Number(process.env.PLACES_SEED || 5);
  // the number pad answers by itself with the next number: what is looked at here is what the app does with it
  await p.route('**/js/ui.js*', async (r) => { const q = await r.fetch(), t = await q.text(); await r.fulfill({ response: q, body: t.replace('confirm, pick, pad, keypad,', 'confirm, pick, pad: (...a) => (root.__pad ? root.__pad(...a) : pad(...a)), keypad,') }); });
  await T.open('demo=1');
  await p.waitForFunction(() => window.RP && RP.app && RP.app.state.screen === 'edit' && RP.app.state.res && !RP.app.state.busy, null, { timeout: 90000 });
  const tools = () => p.evaluate(() => {
    const PL = RP.plan, G = RP.geo, A = RP.app, S = A.S, X = (window.__places = {});
    let x = 1; X.start = (s) => { x = (s * 48271) % 2147483647; };
    const rnd = (X.rnd = () => { x = (x * 48271) % 2147483647; return x / 2147483647; }); X.R = (a, b) => Math.round((a + (b - a) * rnd()) / 10) * 10; X.one = (l) => l[Math.floor(rnd() * l.length)];
    X.shapes = { rect: (l, w) => [[0, 0], [l, 0], [l, w], [0, w]], cut0: (l, w, a, c) => [[0, 0], [l - a, 0], [l - a, c], [l, c], [l, w], [0, w]], cut1: (l, w, a, c) => [[a, 0], [l, 0], [l, w], [0, w], [0, c], [a, c]], cut2: (l, w, a, c) => [[0, 0], [l, 0], [l, w - c], [l - a, w - c], [l - a, w], [0, w]],
      cut3: (l, w, a, c) => [[0, 0], [l, 0], [l, w], [a, w], [a, w - c], [0, w - c]], U: (l, w, a, c) => [[0, 0], [l * 0.33, 0], [l * 0.33, c], [l * 0.66, c], [l * 0.66, 0], [l, 0], [l, w], [0, w]], T: (l, w, a, c) => [[l * 0.3, 0], [l * 0.7, 0], [l * 0.7, c], [l, c], [l, w], [0, w], [0, c], [l * 0.3, c]], slant: (l, w, a, c) => [[0, 0], [l, a * 0.3], [l - a * 0.4, w], [a * 0.2, w - c * 0.2]] };
    X.roof = (k) => {
      const shape = X.one(Object.keys(X.shapes)), l = X.R(9000, 15000), w = X.R(10000, 16000), a = X.R(2500, l * 0.4), c = X.R(2500, w * 0.4), pl = PL.newPlan(S, { l, w, floors: 2, faces: 180, measured: true }), H = pl.blocks[0];
      H.pts = G.round(X.shapes[shape](l, w, a, c)); H.par = { h: 900, t: 150 }; pl.site.open = true; pl.id = 'pl' + k; A.state.plan = pl; A.state.res = RP.report.evaluate(pl, S); A.state.sel = null; A.state.undo = [];
      return { shape, l, w, a, c, inn: A.state.res.W.house.inner, H };
    };
    // a point on the roof: every second one exactly in a corner
    X.point = (r) => { if (rnd() < 0.45) return r.inn[Math.floor(rnd() * r.inn.length)].slice(); let q; do { q = [X.R(0, r.l), X.R(0, r.w)]; } while (!G.inPoly(r.inn, q[0], q[1])); return q; };
  });
  await tools();
  const put = await p.evaluate(({ N, seed }) => {
    const PL = RP.plan, G = RP.geo, A = RP.app, X = window.__places, kinds = ['mumty', 'room', 'liftroom', 'tank', 'stand', 'heater', 'duct', 'ac', 'shed', 'cooler', 'dish', 'box', 'mtank', 'vent', 'pots', 'dry'], bad = []; let n = 0; X.start(seed); window.__pad = null;
    for (let k = 0; k < N; k++) {
      const r = X.roof(k), done = [];
      for (let j = 0; j < 4; j++) {
        const kind = X.one(kinds), q = X.point(r), was = A.state.plan.blocks.length; RP.adding.place(kind, { on: r.H.id, c: q }); n++;
        if (A.state.plan.blocks.length === was) { bad.push([r.shape, kind, 'nothing placed', q]); continue; }
        const W = PL.world(A.state.plan, A.S), b = A.state.plan.blocks[A.state.plan.blocks.length - 1], me = W.by.get(b.id), d = PL.wallDists(W, me).slice(0, 4).map((z) => Math.round(z.d)), cc = G.centroid(me.poly), far = Math.hypot(cc[0] - q[0], cc[1] - q[1]), half = Math.hypot(me.bb[2] - me.bb[0], me.bb[3] - me.bb[1]) / 2;
        const say = (what) => bad.push([r.shape, kind, what, { roof: [r.l, r.w, r.a, r.c], q, d }]), mis = PL.misfit(W, me), inn = r.inn;
        // a corner that points into the roof has no wall beside the thing: standing on the corner itself is a place too
        const onCorner = inn.some((v, i) => { const u = inn[(i + inn.length - 1) % inn.length], t = inn[(i + 1) % inn.length]; return (v[0] - u[0]) * (t[1] - v[1]) - (v[1] - u[1]) * (t[0] - v[0]) < 0 && me.poly.some((z) => Math.hypot(z[0] - v[0], z[1] - v[1]) < 3); });
        if (b.m && b.m.pos && d.filter((z) => Math.abs(z) < 31).length < 2 && !onCorner) say('its place is called measured and no two walls hold it');
        if (!me.poly.every((v) => G.inPoly(W.house.inner, v[0], v[1]) || G.distToPoly(W.house.inner, v) < 200) || (mis && mis.wall)) say('past the walls');
        const over = PL.overlaps(W).filter(([u, v]) => u.id === b.id || v.id === b.id); if (over.length) say('overlaps');
        if (far > half + 950 && !done.some((z) => Math.hypot(z[0] - q[0], z[1] - q[1]) < 3500)) say('put ' + Math.round(far) + ' mm from the tap');
        done.push(cc);
      }
    }
    return { n, bad };
  }, { N, seed });
  // (240 placings; in 480 of 27 Dec one to three were off by a hand: a corner that no thing of that size fits into)
  ok('things tapped on roofs of eight shapes: where they were tapped, inside the walls, clear of each other, measured only where walls hold them', put.n === N * 4 && put.bad.length <= Math.ceil(put.n / 100), { of: put.n, off: put.bad.length, first: put.bad.slice(0, 6) });

  const copied = await p.evaluate(() => {
    const PL = RP.plan, A = RP.app, X = window.__places, out = {}; X.start(3); window.__pad = null; X.shapes = { rect: X.shapes.rect }; const r = X.roof(9000), last = () => A.state.plan.blocks[A.state.plan.blocks.length - 1];
    RP.adding.place('room', { on: r.H.id, c: r.inn[2].slice() }); const a = last(); a.m = Object.assign({}, a.m, { e0: 1 }); out.first = [!!a.m.pos, (a.m.at || []).length];
    A.state.res = RP.report.evaluate(A.state.plan, A.S); RP.build.copy(A.block(a.id)); const b = last(), wants = RP.report.toMeasure(A.state.plan, A.S, A.state.res).filter((x) => x.what === 'pos').map((x) => x.id);
    out.copy = [b.id !== a.id, !!b.m.pos, (b.m.at || []).length, !!b.m.e0, wants.includes(b.id), wants.includes(a.id)];
    const n = PL.makeBlock(A.state.plan, 'neighbour', [0, 0]); n.pts = PL.besideWall(A.state.res.W, 1, 0); n.side = { i: 1, gap: 0 }; A.change((p) => { p.blocks.push(n); }); RP.build.copy(A.block(n.id)); const m = last(); A.change((p) => { p.site.note = 'x'; });
    const W = PL.world(A.state.plan, A.S), c1 = W.by.get(n.id).c, c2 = W.by.get(m.id).c; out.beside = [m.id !== n.id, !!m.side, Math.round(Math.hypot(c1[0] - c2[0], c1[1] - c2[1])) > 3000];
    return out;
  });
  // (it goes along the wall the first one stands at: that distance is known, the other one is not)
  ok('a copy has the measured sizes and a place nobody measured; a copy of the building at a side stands beside it, not in it', copied.first.join() === 'true,2' && copied.copy.join() === 'true,false,1,true,true,false' && copied.beside.join() === 'true,false,true', copied);

  await tools();
  /* the run of numbers after a tap, as the person has it: the wall that the key Next has named is the wall the number is taken from. (28 Dec 2026: sizes typed, the opposite wall was the nearer one
     by then, and the number read off from wall 3 was kept as that from wall 1) */
  const asked = await p.evaluate(async ({ N, seed }) => {
    const PL = RP.plan, A = RP.app, X = window.__places, kinds = ['room', 'tank', 'heater', 'duct', 'ac', 'cooler', 'box', 'pots', 'dry'], bad = [], wrong = [], was = RP.build.runOf; let list = null, n = 0, cuts = 0, kept = 0; X.start(seed + 2); RP.build.runOf = (l) => { list = l; };
    try {
      for (let k = 0; k < N; k++) {
        const r = X.roof(k), kind = X.one(kinds), q = X.point(r); if (rnd2(X) < 0.5) { q[0] = (r.inn[0][0] + r.inn[1][0]) / 2 + X.R(-200, 200); q[1] = r.w / 2 + X.R(-200, 200); if (!RP.geo.inPoly(r.inn, q[0], q[1])) continue; }
        list = null; window.__pad = null; RP.adding.place(kind, { on: r.H.id, c: q }); for (let i = 0; i < 40 && !list; i++) await new Promise((ok) => setTimeout(ok, 20)); if (!list) continue;
        const id = A.state.plan.blocks[A.state.plan.blocks.length - 1].id, said = [];
        // the wall a text names ("From the rear wall to the room", "From right wall 2"): [the text, its number]
        const wallIn = (t) => { const P = A.state.res.W.by.get(A.block(id).parent), m = /^From (.+?)(?: to .*)?$/.exec(t || ''); if (!m || !P) return null; for (let i = 0; i < P.inner.length; i++) if (m[1] === PL.theWall(P, i) || m[1] === PL.theWall(P, i, true)) return [t, String(i + 1)]; return null; };
        for (const s of list) {
          let got = null; window.__pad = (o) => { got = o; }; if (s.open({ at: 1, of: 1, name: s.name, then: () => {}, skip: () => {}, stop: () => {} }) === false || !got) continue;
          const named = wallIn(s.name), real = wallIn(got.title);
          if (named) { n++; if (!real || real[1] !== named[1]) { if (PL.faces(A.state.res.W, A.block(id), Number(named[1]) - 1)) bad.push([r.shape, kind, s.name, got.title]); else cuts++; } }
          const v = got.value == null ? null : Math.max(got.min || 0, Math.round(got.value * (0.7 + X.rnd() * 0.6) / 10) * 10); if (v != null && !(got.check && got.check(v))) { got.onDone(v, { close: () => {} }); said.push([/^Length/.test(s.name) ? 'e0' : /^Width/.test(s.name) ? 'e1' : /^Height/.test(s.name) ? 'h' : named && real ? real[1] : '', v]); }
        }
        // and at its end every number of it stands as it was typed
        const w = A.block(id), sides = w.b.pts ? RP.geo.ccw(w.b.pts) : null;
        for (const [what, v] of said) {
          const is = what === 'e0' || what === 'e1' ? (sides ? RP.geo.edge(sides, Number(what[1])).len : v) : what === 'h' ? w.h : what ? PL.gapTo(A.state.res.W, w, Number(what) - 1).d : v; kept++;
          if (Math.abs(is - v) > 2.5) wrong.push([r.shape, kind, what, { typed: v, is: Math.round(is), all: said.map((z) => z.join(':')).join(' ') }]);
        }
      }
    } finally { RP.build.runOf = was; window.__pad = null; }
    function rnd2(x) { return x.rnd(); }
    return { n, cuts, bad, kept, wrong };
  }, { N: Math.min(N, 80), seed });
  ok('the wall that Next has named is the wall the number is taken from', asked.n > 25 && !asked.bad.length, { asked: asked.n, elsewhere: asked.cuts, off: asked.bad.slice(0, 6) });
  ok('at the end of such a run every number stands as it was typed: sizes, height, both distances', asked.kept > N && !asked.wrong.length, { numbers: asked.kept, off: asked.wrong.length, first: asked.wrong.slice(0, 6) });

  await tools();
  const typed = await p.evaluate(({ N, seed }) => {
    const PL = RP.plan, G = RP.geo, A = RP.app, B = RP.build, X = window.__places, kinds = ['mumty', 'room', 'tank', 'heater', 'duct', 'ac', 'cooler', 'box', 'pots'], bad = [], n = { sides: 0, distances: 0, refused: 0 }; let val = null, said = null; X.start(seed + 1);
    window.__pad = (o) => { const v = val; said = null; if (v == null) return; if (o.check) { const c = o.check(v); if (c && (c.stop || c.no || c.bad || typeof c === 'string')) { said = c; n.refused++; return; } } o.onDone(v, { close: () => {} }); };
    for (let k = 0; k < N; k++) {
      const r = X.roof(k), kind = X.one(kinds), q = X.point(r); val = null; RP.adding.place(kind, { on: r.H.id, c: q });
      const id = A.state.plan.blocks[A.state.plan.blocks.length - 1].id, now = () => A.block(id), W = () => A.state.res.W, gap = (i) => PL.gapTo(W(), now(), i), say = (what, more) => bad.push([r.shape, kind, what, Object.assign({ roof: [r.l, r.w, r.a, r.c], q }, more)]);
      if (now().b.pts) for (const i of [0, 1]) {
        const g0 = PL.wallDists(W(), now()).slice(0, 2).map((z) => [z.i, Math.round(z.d)]), e0 = G.edge(G.ccw(now().b.pts), i).len, v = Math.max(300, Math.round(e0 * (0.75 + X.rnd() * 0.6) / 10) * 10); val = v; B.pads.side(now(), i); if (said) continue; n.sides++;
        const e1 = Math.round(G.edge(G.ccw(now().b.pts), i).len), g1 = g0.map(([j]) => Math.round(gap(j).d)), mis = PL.misfit(W(), now());
        if (Math.abs(e1 - v) > 2) say('a side typed and not taken', { v, e1 }); if (g0.some(([, d], j) => Math.abs(d - g1[j]) > 3)) say('a side typed, and it left the walls it is measured from', { v, g0, g1 }); if (mis && mis.wall) say('a side typed, and it stands past the walls', { v });
      }
      const ds = PL.wallDists(W(), now()).slice(0, 2);
      if (ds.length < 2) { say('one wall alone to measure from'); continue; }
      if (Math.abs(ds[0].e.n[0] * ds[1].e.n[0] + ds[0].e.n[1] * ds[1].e.n[1]) > 0.7) say('both distances from walls that run the same way', { walls: ds.map((z) => z.i) });
      for (let j = 0; j < 2; j++) {
        const d = PL.wallDists(W(), now()).find((z) => z.i === ds[j].i) || ds[j], other = ds[1 - j].i, o0 = gap(other), held = ((now().b.m || {}).at || []).includes(other), v = Math.max(0, Math.round((d.d + X.R(-600, 900)) / 10) * 10); val = v; B.pads.dist(now(), d); if (said) continue; n.distances++;
        const g = Math.round(gap(d.i).d), o1 = gap(other); if (Math.abs(g - v) > 2) say('a distance typed and not taken', { v, g }); if (held && Math.abs(o0.d - o1.d) > 2) say('a distance typed, and the other one changed', { v, was: Math.round(o0.d), is: Math.round(o1.d) });
      }
    }
    window.__pad = null; return { n, bad };
  }, { N, seed });
  ok('a typed side and a typed distance come out as typed, and the other numbers stay', typed.n.sides > N * 0.6 && typed.n.distances > N * 0.9 && typed.bad.length <= Math.ceil(N / 40), { counted: typed.n, off: typed.bad.length, first: typed.bad.slice(0, 6) });
  await wait(100);
};
module.exports = { name: 'places700', seconds: 60, flow };

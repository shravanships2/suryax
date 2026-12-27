/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved. */
/* 7.0.0: the number that is typed stands in the 3D view where it can be read: not under a button of the view, not at its edge, at 360 x 640 and 360 x 740, wherever on the roof the thing is: in the
   four corners and the middle of a plain roof, of an L, and beyond the part in use of a shared terrace */
const flow = async (T, KIT) => {
  const { p, wait } = T, { ok } = KIT, off = []; let n = 0;
  await T.open('demo=1');
  for (const h of [640, 740]) {
    await p.setViewportSize({ width: 360, height: h }); await wait(400);
    for (const roof of ['plain', 'cut', 'part']) for (const yaw of [0.55, -0.9, 2.4]) {
      const ids = await p.evaluate(({ roof, yaw }) => {
        const PL = RP.plan, A = RP.app, S = A.S, G = RP.geo, pl = PL.newPlan(S, { l: 8800, w: 11600, floors: 3, faces: 200, measured: true }), H = pl.blocks[0];
        if (roof === 'cut') H.pts = [[0, 0], [5600, 0], [5600, 4200], [8800, 4200], [8800, 11600], [0, 11600]];
        if (roof === 'part') { H.pts = [[0, 0], [7200, 0], [7200, 5600], [0, 5600]]; H.cont = [0, 1, 1, 0]; pl.scope = 'roof'; pl.use = 'shared'; }
        H.par = { h: 1000, t: 150 }; pl.site.open = true; pl.id = 'dim-' + roof;
        const q = roof === 'part' ? [[900, 900], [6300, 900], [10500, 9000], [900, 9500], [3600, 2800]] : [[900, 900], [roof === 'cut' ? 4700 : 7900, 900], [7900, 10700], [900, 10700], [4400, 6000]];
        const out = q.map((c) => { const b = PL.makeBlock(pl, 'tank', c, { on: H.id }); pl.blocks.push(b); return b.id; });
        A.state.plan = pl; A.state.sel = null; A.state.undo = []; A.setTab('build'); A.evaluate({ fit: true }); RP.cam.setState(Object.assign(RP.cam.state(), { yaw })); RP.views.go(); return out;
      }, { roof, yaw });
      await wait(900);
      for (const id of ids) {
        const r = await p.evaluate(async (id) => {
          const A = RP.app, w = A.block(id), d = RP.plan.wallDists(A.state.res.W, w)[0]; if (!d) return null; A.select({ kind: 'block', id }); RP.build.pads.dist(w, d, { at: 1, of: 2, name: 'x', then: () => {}, skip: () => {}, stop: () => {} });
          for (let i = 0, still = 0, was = ''; i < 60 && still < 4; i++) { await new Promise((ok) => setTimeout(ok, 90)); const t = document.querySelector('#view .dimt'), now = t ? t.style.left + t.style.top + RP.cam.gliding() : ''; still = now && now === was && !RP.cam.gliding() ? still + 1 : 0; was = now; }
          const t = document.querySelector('#view .dimt'), v = document.getElementById('view').getBoundingClientRect(); if (!t) return { none: true };
          const a = t.getBoundingClientRect(), under = [...document.querySelectorAll('#view .view-tl > *, #view .bartab, #view .fullb, #view .view-bl > *')].filter((b) => { const q = b.getBoundingClientRect(); return b.checkVisibility() && getComputedStyle(b).visibility !== 'hidden' && Math.min(a.right, q.right) - Math.max(a.left, q.left) > 1 && Math.min(a.bottom, q.bottom) - Math.max(a.top, q.top) > 1; }).map((b) => b.id || b.className);
          const out = a.left < v.left || a.right > v.right || a.top < v.top || a.bottom > v.bottom; while (RP.ui.back()) { /* the pad closed */ } A.select(null); return { under, out, at: [Math.round(a.left - v.left), Math.round(a.top - v.top)] };
        }, id);
        if (!r) continue; n++; if (r.none || r.out || r.under.length) off.push([h, roof, yaw, ids.indexOf(id), r]);
      }
    }
  }
  ok('the number being typed is never under a button of the view nor at its edge, wherever its thing stands', n >= 70 && !off.length, { looked: n, off: off.length, first: off.slice(0, 5) });
};
module.exports = { name: 'dims700', seconds: 120, flow };

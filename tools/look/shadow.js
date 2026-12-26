/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved.
   Developed by Shravan Chaudhary for ST Green Energy, Agra. Proprietary software:
   not for copying or redistribution without his written permission. */
/* The shadows as the 3D view draws them, for the bench (lab.cjs): a post of 200 x 200 x 3,000 mm in the middle of a bare roof of 40 x 40 m, seen straight from above,
   at morning, noon and evening of 21 June and 21 December, on a house that faces south and on one turned by 25 degrees. Each picture is
   taken twice, with the post and without it: what differs is the post and its shadow. FRAMES: 1 as the view shows it while it moves, else the mean of so many
   frames, as at rest (look/still.js; 24 on the phone). tools/look/shadow-check.py measures them against
   the NREL algorithm. The same for the edge of a table's shadow on the roof: the engine's shade polygon laid over the picture */
const fs = require('fs'), rows = [], H = 3000, frames = Number(process.env.FRAMES || 24);
await page.evaluate((n) => { window.SURYAX_GATHER = n; if (RP.look && RP.look.still) RP.look.still.plain = true; }, frames);
for (const faces of [180, 205]) {
  for (const post of [1, 0]) {
    await page.evaluate(async ([faces, post, H]) => {
      const PL = RP.plan, p = PL.newPlan(RP.app.S, { faces, l: 40000, w: 40000, floors: 1, measured: true }); p.site.customer = 'Lab'; const R0 = p.blocks[0]; R0.par = { h: 0, t: 115 }; Object.assign(p.solar, { watt: 625, L: 2382, W: 1134, T: 30, mode: 'hand' }); const tb = RP.solar.makeTable(p, R0.id, [36000, 4000], 0, null, null, '2x3'); tb.locked = 'pos'; p.tables = [tb];
      if (post) { const b = PL.makeBlock(p, 'box', [20000, 20000], { on: R0.id, l: 200, w: 200, h: H }); Object.assign(b, { h: H }); p.blocks.push(b); }
      p.view = { day: '12-21', time: 12 }; await LAB.open(p);
    }, [faces, post, H]);
    for (const [day, name] of [['06-21', 'summer'], ['12-21', 'winter']]) for (const [t, part] of [[8.5, 'morning'], [12, 'noon'], [16, 'evening']]) {
      const q = await page.evaluate(([day, t, post]) => {
        LAB.hour(day, t); const SC = RP.scene, st = RP.app.state.res, w = st.W.list.find((x) => x.kind === 'box'); if (w) window.POST = { c: w.c, z0: w.z0, z1: w.z1, poly: w.poly };
        const v = RP.app.state.plan.view, sun = RP.shade.sunAt(RP.app.S.location, st.W.faces, v.day, v.time), c = window.POST.c, R = 14000, box = [c[0] - R, c[1] - R, c[0] + R, c[1] + R, 9000];
        SC.shotMode && SC.shotMode(false);
        // the light itself, not as the tone curve shows it: half of the light is then half way between lit and shaded
        const R0 = SC.three.renderer, was = R0.toneMapping; R0.toneMapping = THREE.NoToneMapping; let url; try { url = SC.shot(2000, 2000, null, box).toDataURL('image/png'); } finally { R0.toneMapping = was; }
        return { url, box, post: window.POST, s: sun.s, az: sun.az, el: sun.el, loc: RP.app.S.location, faces: st.W.faces, time: v.time, day: v.day };
      }, [day, t, post]).catch((e) => ({ err: e.message }));
      if (q.err) { L('FAILED', q.err.slice(0, 200)); continue; }
      const id = 'sh-' + faces + '-' + name + '-' + part; save(id + (post ? '-a' : '-b'), q.url); if (post) { delete q.url; rows.push(Object.assign({ id, name, part }, q)); }
    }
  }
}
fs.writeFileSync(process.argv[3] + '/shadow.json', JSON.stringify(rows)); L(rows.length, 'cases');

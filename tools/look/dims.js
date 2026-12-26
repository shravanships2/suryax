/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved.
   Developed by Shravan Chaudhary for ST Green Energy, Agra. Proprietary software:
   not for copying or redistribution without his written permission. */
/* Every measurement of the sample plans as the app has them, and what the 3D view draws of them. For the bench (lab.cjs): writes
   dims.json into the folder of the pictures. Run on the old build and on the new one, then: python3 tools/look/dims-check.py old new */
const fs = require('fs'), out = {};
// TD: the stored layouts of another build (its training-data.js), so that both builds measure the same tables
if (process.env.TD) await page.evaluate(fs.readFileSync(process.env.TD, 'utf8'));
const ids = (process.env.IDS || 'ref,b1,b2,b3,i1,i2,i3,a1,a2,a3,tight,colony,most').split(',');
for (const id of ids) {
  out[id] = await page.evaluate(async (id) => {
    const p = id === 'ref' ? null : /^[abi]\d$/.test(id) ? RP.training.build(id, RP.app.S) : RP.examples.build(id, RP.app.S);
    if (id === 'ref') await LAB.openRef(); else if (p) await LAB.open(p); else return null;
    const st = RP.app.state.res, W = st.W, r1 = (v) => (typeof v === 'number' ? Math.round(v * 10) / 10 : Array.isArray(v) ? v.map(r1) : v), PL = RP.plan;
    const blocks = W.list.map((w) => { const d = w.kind === 'mumty' && PL.doorOf(w, W); return { kind: w.kind, poly: r1(w.poly || null), c: r1(w.c || null), d: r1((w.b && w.b.d) || 0), z0: r1(w.z0), z1: r1(w.z1), h: r1(w.h), par: w.par ? w.par.edges.map((e) => r1([e.h, e.t])) : null, leaves: (w.b && w.b.leaves) || null, door: d ? r1([d.wall, d.at, d.w, d.h]).concat(d.hinge, d.out) : null }; });
    const chajjas = (W.extra || []).map((c) => ({ kind: c.kind, poly: r1(c.poly), z0: r1(c.z0), z1: r1(c.z1) }));
    const tables = st.tables.map((t) => ({ ours: !!t.ours, tilt: Math.round((t.tilt * 180 / Math.PI) * 1000) / 1000, a: Math.round(((t.a || 0) * 180 / Math.PI) * 1000) / 1000, base: r1(t.base), rows: t.rows, cols: t.cols, gap: r1(t.gap), pl: t.pl, pw: t.pw, foot: r1(t.foot), panels: t.panels.map((q) => ({ c: r1(q.corners), skip: !!q.skip })), steel: (t.steel || []).map((s) => [s.type].concat(r1([s.a, s.b, s.w, s.h].flat()))) }));
    // what is drawn: a box round the drawn parts of each block, by the finish; the corners of each pane of glass
    const T = THREE, drawn = {}, panes = []; RP.scene.three.scene.updateMatrixWorld(true);
    RP.scene.three.scene.traverse((x) => {
      if (!x.isMesh || !x.geometry.attributes.position || !x.userData || !x.userData.id || (x.userData.decor)) return;
      const w = W.by.get(x.userData.id), P = x.geometry.attributes.position, v = new T.Vector3();
      if (x.userData.kind === 'table') { if (x.userData.part === 'panel' && x.userData.panel != null && P.count === 6) { const e = [0, 1, 2].map((i) => v.fromBufferAttribute(P, i).clone()); if (e[1].sub(e[0]).cross(e[2].sub(e[0])).y <= 0) return; const q = []; for (const i of [0, 1, 2, 5]) { v.fromBufferAttribute(P, i).applyMatrix4(x.matrixWorld); q.push([v.x * 1000, -v.z * 1000, v.y * 1000].map((n) => Math.round(n * 10) / 10)); } panes.push([x.userData.id, x.userData.panel, q]); } return; }
      if (!w) return; const g = x.geometry; g.computeBoundingBox(); const b = g.boundingBox.clone().applyMatrix4(x.matrixWorld), o = drawn[x.userData.id] || (drawn[x.userData.id] = { kind: w.kind, own: w.own !== false, plan: [w.bb || null, w.z0, w.z1, w.par ? Math.max(0, ...w.par.edges.map((e) => e.h || 0)) : 0].flat().map((n) => (n == null ? null : Math.round(n * 10) / 10)), box: null });
      const q = [b.min.x * 1000, -b.max.z * 1000, b.max.x * 1000, -b.min.z * 1000, b.min.y * 1000, b.max.y * 1000];
      o.box = o.box ? [Math.min(o.box[0], q[0]), Math.min(o.box[1], q[1]), Math.max(o.box[2], q[2]), Math.max(o.box[3], q[3]), Math.min(o.box[4], q[4]), Math.max(o.box[5], q[5])] : q;
    });
    for (const o of Object.values(drawn)) o.box = o.box.map((n) => Math.round(n * 10) / 10);
    return { faces: W.faces, blocks, chajjas, tables, drawn, panes };
  }, id);
  L(id, out[id] ? out[id].blocks.length + ' blocks, ' + out[id].tables.length + ' tables, ' + out[id].panes.length + ' panes' : 'not there');
}
fs.writeFileSync(process.argv[3] + '/dims.json', JSON.stringify(out));

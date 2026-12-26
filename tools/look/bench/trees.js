await page.evaluate((n) => { window.LABG = n; }, Number(process.env.G || 24));
const jobs = [['round', { d: 5000, h: 8000 }], ['wide', { d: 8000, h: 8000, form: 'wide' }], ['tall', { d: 2400, h: 9000, form: 'tall' }], ['thin', { d: 5000, h: 8000, leaves: 'thin' }], ['small', { d: 2500, h: 4000 }], ['palm', { d: 4000, h: 9000, form: 'palm' }]];
for (const [key, q] of jobs) {
  const r = await page.evaluate(async ([key, q]) => {
    const PL = RP.plan, A = RP.app, p = PL.newPlan(A.S, { faces: 180, l: 8000, w: 8000, floors: 1, measured: true }), H = p.blocks[0]; H.par = { h: 900, t: 150 }; p.solar.target = { kw: 0 }; p.solar.mode = 'hand';
    const b = PL.makeBlock(p, 'tree', [4000, -8000], Object.assign({}, q)); if (q.form) b.form = q.form; if (q.leaves) b.leaves = q.leaves; p.blocks.push(b); p.view = { day: '12-21', time: 12 };
    await LAB.open(p); LAB.hour('12-21', 12); await LAB.wait(150);
    const w = A.state.res.W.by.get(b.id), bb = w.bb, pts = []; for (const x of [bb[0], bb[2]]) for (const y of [bb[1], bb[3]]) for (const z of [0, w.z1]) pts.push([x, y, z]);
    let tri = 0; RP.scene.group('b:' + b.id) && RP.scene.group('b:' + b.id).traverse((x) => { if (x.isMesh) tri += (x.geometry.index ? x.geometry.index.count : x.geometry.attributes.position.count) / 3; });
    return [LAB.shot(640, 640, LAB.blenderCam(pts, [0.60, -0.64, 0.52], 55, 1, 0.1)), tri];
  }, [key, q]).catch((e) => { L(key, e.message.slice(0, 300)); return null; });
  if (r) { save('t-' + key, r[0]); L(key, 'triangles', r[1]); }
}

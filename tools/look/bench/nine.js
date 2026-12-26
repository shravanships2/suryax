await page.evaluate((n) => { window.LABG = n; }, Number(process.env.G || 24));
// the nine sample plans of the training, each whole from the references' direction, and our roof from nearer
const ids = (process.env.IDS || 'b1,b2,b3,i1,i2,i3,a1,a2,a3').split(','), hr = +(process.env.HOUR || 12);
for (const id of ids) {
  const r = await page.evaluate(async ([id, hr]) => {
    const p = RP.training.build(id, RP.app.S); await LAB.open(p); LAB.hour('12-21', hr); await LAB.wait(200);
    const W = RP.app.state.res.W, b = W.bb, H = W.house, hb = H.bb, site = [], roof = [];
    for (const x of [b[0], b[2]]) for (const y of [b[1], b[3]]) for (const z of [0, W.zmax]) site.push([x, y, z]);
    for (const x of [hb[0], hb[2]]) for (const y of [hb[1], hb[3]]) for (const z of [H.top - 2500, H.top + 2500]) roof.push([x, y, z]);
    const kinds = {}; for (const w of W.list) kinds[w.kind] = (kinds[w.kind] || 0) + 1;
    return [LAB.shot(960, 720, LAB.blenderCam(site, [0.60, -0.64, 0.52], 55, 4 / 3, -0.06)), LAB.shot(960, 720, LAB.blenderCam(roof, [0.60, -0.64, 0.60], 55, 4 / 3, 0.02)), JSON.stringify(kinds)];
  }, [id, hr]);
  save('n-' + id + '-site', r[0]); save('n-' + id + '-roof', r[1]); L(id, r[2]);
}

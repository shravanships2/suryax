// the view as it moves (one frame) and at rest (24 frames): the same cameras; and where the two differ in flat places
await page.evaluate(() => LAB.openRef()); await page.evaluate((t) => { LAB.hour('12-21', t); }, Number(process.env.HOUR || 12)); await page.waitForTimeout(250);
await page.evaluate(() => { const B = RP.look && RP.look.bake; if (B) B.finish(); });
const cams = await page.evaluate(() => {
  const st = RP.app.state.res, t = st.tables.find((x) => x.ours), kg = t.kg, z = t.base, P = (u, v, h) => { const q = t.at(u, v); return [q[0] / 1000, q[1] / 1000, (z + h) / 1000]; }, H = st.W.house, u1 = kg.us[kg.us.length - 1];
  return { hero: LAB.spinCam(0, 4 / 3, H.z1), foot: { eye: P(u1 - 2900, kg.vF - 1900, 1500), at: P(u1 - 1500, kg.vF + 300, 100), fovY: 36 }, floor: { eye: P(u1 - 1200, kg.vF - 2600, 1700), at: P(u1 - 1400, kg.vB - 200, 0), fovY: 34 }, tank: { eye: [5.5, -1.5, H.z1 / 1000 + 5.2], at: [1.6, 1.8, H.z1 / 1000 + 2.9], fovY: 24 } };
});
for (const [n, c] of Object.entries(cams)) {
  const t0 = Date.now(); save(n + '-1', await page.evaluate((c) => LAB.shot(1200, 900, c), c)); const t1 = Date.now();
  save(n + '-24', await page.evaluate((c) => LAB.shot(1200, 900, c, { gather: 24 }), c)); L(n, t1 - t0, Date.now() - t1, JSON.stringify(await page.evaluate(() => [RP.look.still.stats, RP.look.light.stats])));
}

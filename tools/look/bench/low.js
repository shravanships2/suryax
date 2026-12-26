// a low sun: sets of LT.LOW, at hours, from the street and above
await page.evaluate((n) => { window.LABG = n; }, Number(process.env.G || 6));
const plan = process.env.PLAN || 'b3', hrs = (process.env.HRS || '7.3,16.4,17.1').split(',').map(Number), sets = JSON.parse(process.env.SETS);
await page.evaluate(async (plan) => { await LAB.open(RP.training.build(plan, RP.app.S)); }, plan);
for (const [name, low] of sets) {
  await page.evaluate((low) => { Object.assign(RP.look.light.LOW, low); }, low);
  for (const h of hrs) for (const v of (process.env.VIEWS || 'street').split(',')) save('l-' + String(Math.round(h * 100)).padStart(4, '0') + '-' + v + '-' + name, await page.evaluate(async ([h, v, day]) => {
    LAB.hour(day, 12); await LAB.wait(60); LAB.hour(day, h); await LAB.wait(120); const st = RP.app.state.res, W = st.W, H = W.house, hb = H.bb, o = [];
    for (const x of [hb[0], hb[2]]) for (const y of [hb[1], hb[3]]) for (const z of [0, H.top + 2600]) o.push([x, y, z]);
    const c = v === 'above' ? LAB.blenderCam(o, [0.60, -0.68, 0.46], 50, 4 / 3, 0.22) : { eye: [(hb[0] - 9000) / 1000, (hb[1] - 15000) / 1000, 1.7], at: [(hb[0] * 0.5 + hb[2] * 0.5) / 1000, hb[1] / 1000, H.top / 1000 * 0.72], fovY: 42 };
    return LAB.shot(800, 600, c);
  }, [h, v, '12-21']));
}

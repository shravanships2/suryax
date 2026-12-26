await page.evaluate((n) => { window.LABG = n; }, Number(process.env.G || 24));
// one site through a day: from above and from the street
const hrs = (process.env.HRS || '7.1,7.75,9,12,15,16.5,17.2,17.6,18.2').split(',').map(Number), plan = process.env.PLAN || 'b3', day = process.env.DAY || '12-21', views = (process.env.VIEWS || 'above,street').split(',');
await page.evaluate(async (plan) => { if (plan === 'ref') await LAB.openRef(); else await LAB.open(RP.training.build(plan, RP.app.S)); }, plan);
for (const h of hrs) for (const v of views) save('h-' + v + '-' + String(Math.round(h * 100)).padStart(4, '0'), await page.evaluate(async ([h, v, day]) => {
  LAB.hour(day, h); const st = RP.app.state.res, W = st.W, H = W.house, hb = H.bb, o = [];
  for (const x of [hb[0], hb[2]]) for (const y of [hb[1], hb[3]]) for (const z of [0, H.top + 2600]) o.push([x, y, z]);
  const c = v === 'above' ? LAB.blenderCam(o, [0.60, -0.68, 0.46], 50, 4 / 3, 0.22) : { eye: [(hb[0] - 9000) / 1000, (hb[1] - 15000) / 1000, 1.7], at: [(hb[0] * 0.5 + hb[2] * 0.5) / 1000, hb[1] / 1000, H.top / 1000 * 0.72], fovY: 42 };
  return LAB.shot(800, 600, c);
}, [h, v, day]));

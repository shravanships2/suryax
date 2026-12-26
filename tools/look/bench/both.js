await page.evaluate(([n, k]) => { window.LABG = n; window.LABSIDE = k; }, [Number(process.env.G || 24), Number(process.env.SIDE || 1)]);   // SIDE=-1: the site from the front left
// the same cameras for the app and for Blender: the app's pictures (a-<name>.png), the cameras (cams.json) and the scene (dump.json)
// PLAN: ref (the reference house) or a sample plan's id; DAY, HOUR; ONLY: names
const only = (process.env.ONLY || '').split(',').filter(Boolean), plan = process.env.PLAN || 'ref', day = process.env.DAY || '12-21', hr = Number(process.env.HOUR || 12), fs = require('fs');
const cams = await page.evaluate(async ([plan, day, hr]) => {
  if (plan === 'ref') await LAB.openRef(); else await LAB.open(plan === 'sample' ? RP.plan.samplePlan(RP.app.S) : plan.startsWith('ex:') ? RP.examples.build(plan.slice(3), RP.app.S) : RP.training.build(plan, RP.app.S));
  LAB.hour(day, hr); await LAB.wait(300);
  const st = RP.app.state.res, t = st.tables.find((x) => x.ours), kg = t.kg, z = t.base, P = (u, v, h) => { const q = t.at(u, v); return [q[0] / 1000, q[1] / 1000, (z + h) / 1000]; }, H = st.W.house, u1 = kg.us[kg.us.length - 1], b = H.bb, W = st.W.bb;
  const box = (b, z0, z1) => { const o = []; for (const x of [b[0], b[2]]) for (const y of [b[1], b[3]]) for (const q of [z0, z1]) o.push([x, y, q]); return o; };
  const C = { hero: LAB.blenderCam(box(b, 0, H.top + 2600), [0.60, -0.64, 0.52], 55, 4 / 3, 0.02), roof: LAB.blenderCam(box(b, H.top - 900, H.top + 2200), [0.52, -0.66, 0.44], 55, 4 / 3, 0.02) };
  C.site = LAB.blenderCam(box(W, 0, st.W.zmax), [0.60 * Number(window.LABSIDE || 1), -0.64, 0.52], 55, 4 / 3, -0.04);
  C.under = { eye: P(u1 - 2600, kg.vB - 2600, 900), at: P(u1 - 500, kg.vB - 100, 1700), fovY: 42 };
  C.foot = { eye: P(u1 - 2900, kg.vF - 1900, 1500), at: P(u1 - 1500, kg.vF + 300, 100), fovY: 36 }; C.floor = { eye: P(u1 - 1200, kg.vF - 2600, 1700), at: P(u1 - 1400, kg.vB - 200, 0), fovY: 34 };
  C.glass = { eye: P(u1 + 700, kg.vF - 2300, 3400), at: P(u1 - 500, kg.vF + 500, 1900), fovY: 26 };
  C.close = LAB.blenderCam(box(b, H.top - 200, H.top + 1200), [0.30, -0.72, 0.78], 55, 4 / 3, 0.0);
  C.top = LAB.blenderCam(box(b, H.top - 100, H.top + 300), [0.02, -0.16, 1.0], 55, 4 / 3, 0.0);
  C.street = { eye: [(b[2] + 9000) / 1000, (b[1] - 15000) / 1000, 1.7], at: [(b[0] * 0.45 + b[2] * 0.55) / 1000, b[1] / 1000, H.top / 1000 * 0.62], fovY: 36 };
  C.low = LAB.blenderCam(box(b, 0, H.top + 2600), [0.62, -0.74, 0.20], 45, 4 / 3, -0.25);
  C.front = { eye: [(b[2] + 1500) / 1000, (b[1] - 9000) / 1000, 2.6], at: [(b[0] + b[2]) / 2000 + 0.6, b[1] / 1000, 1.9], fovY: 34 };
  return C;
}, [plan, day, hr]);
fs.writeFileSync(process.argv[3] + '/cams.json', JSON.stringify(cams));
for (const [n, c] of Object.entries(cams)) { if (only.length && !only.includes(n)) continue; save('a-' + n, await page.evaluate((c) => LAB.shot(960, 720, c), c)); }
if (process.env.DUMP !== '0') { const j = await page.evaluate(() => LAB.dump2()); fs.writeFileSync(process.argv[3] + '/dump.json', j); L('dump', (j.length / 1e6).toFixed(1), 'MB'); }

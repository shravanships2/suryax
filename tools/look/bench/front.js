await page.evaluate((n) => { window.LABG = n; }, Number(process.env.G || 24));
const r = await page.evaluate(async () => { await LAB.openRef(); LAB.hour('12-21', 12); await LAB.wait(300); return RP.look.doors.list().map((d) => ({ key: d.key, type: d.type, at: d.at })); });
L(JSON.stringify(r));
const f = r.find((d) => d.type !== 'stair' && d.type !== 'gate');
const settle = async (key, on) => { await page.evaluate(async ([key, on]) => { const D = RP.look.doors; D.set(key, on); D.tick(performance.now() + 60000); D.tick(performance.now() + 120000); RP.scene.request(); await LAB.wait(200); }, [key, on]); };
if (f) { const c = { eye: [f.at[0] / 1000 + 1.7, f.at[1] / 1000 - 3.9, 2.0], at: [f.at[0] / 1000 - 0.05, f.at[1] / 1000, 1.25], fovY: 42 }; save('d-front-shut', await page.evaluate((c) => LAB.shot(960, 720, c), c)); await settle(f.key, true); save('d-front-open', await page.evaluate((c) => LAB.shot(960, 720, c), c)); }

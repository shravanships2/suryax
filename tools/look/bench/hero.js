await page.evaluate((n) => { window.LABG = n; }, Number(process.env.G || 24));
// the hero: the reference house, from the angles of the references (r-000 to r-040, 6 degrees a step) and from close by (c-...)
const cams = JSON.parse(require('fs').readFileSync('/tmp/look/lab/cams.json', 'utf8')), only = (process.env.ONLY || '').split(',').filter(Boolean);
await page.evaluate(() => LAB.openRef()); await page.evaluate((t) => { LAB.hour('12-21', t); }, Number(process.env.HOUR || 12)); await page.waitForTimeout(250);
L(JSON.stringify(await page.evaluate(() => { const B = RP.look && RP.look.bake; if (!B) return 'no bake'; B.finish(); return Object.assign({ state: B.state() }, B.stats); })));
if (process.env.GREEN) await page.evaluate(() => LAB.green());
for (const f of [0, 9, 20, 30, 40]) { const n = 'r-' + String(f).padStart(3, '0'); if (only.length && !only.includes(n)) continue; save(n, await page.evaluate((f) => LAB.shot(960, 720, LAB.spinCam(f * 6, 960 / 720, RP.app.state.res.W.house.z1)), f)); }
for (const [n, c] of Object.entries(cams)) { if (only.length && !only.includes('c-' + n)) continue; save('c-' + n, await page.evaluate((c) => { const z = RP.app.state.res.W.house.z1, m = (p) => [(p[0] + 6000) / 1000, (p[1] + 4500) / 1000, (p[2] + z) / 1000]; return LAB.shot(960, 720, { eye: m(c.eye), at: m(c.at), fovY: c.fov }); }, c)); }

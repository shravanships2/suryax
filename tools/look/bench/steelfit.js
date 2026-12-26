// the steel's numbers against Blender's picture of the same scene: a set = [foot x3, shed x3, shut x3, hue, rough, env]
const fs = require('fs'), cams = JSON.parse(fs.readFileSync('/tmp/look/w3/r7base/cams.json')); Object.assign(cams, JSON.parse(fs.readFileSync('/tmp/look/w2/round6/ref/cams.json')));
await page.evaluate((n) => { window.LABG = n; }, 1);
await page.evaluate(async () => { await LAB.openRef(); LAB.hour('12-21', 12); await LAB.wait(300); RP.look.bake.finish(); });
const sets = JSON.parse(fs.readFileSync(process.env.SETS));
for (const v of (process.env.V || 'foot,floor,under,low').split(',')) for (const [name, q] of sets) {
  await page.evaluate((q) => { const T = THREE; RP.scene.three.scene.traverse((x) => { for (const m of (x.isMesh ? (Array.isArray(x.material) ? x.material : [x.material]) : [])) if (m && m.roofShed) { m.roofFoot.value.set(q[0], q[1], q[2]); m.roofShed.value.set(q[3], q[4], q[5]); m.roofShut.value.set(q[6], q[7], q[8]); m.roofLit.value.w = q[9]; m.roughness = q[10]; m.envMapIntensity = q[11]; } }); }, q);
  save(`s-${v}-${name}`, await page.evaluate((c) => LAB.shot(960, 720, c), cams[v]));
}

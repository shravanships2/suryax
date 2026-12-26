// the steel's four numbers against Blender's picture of the same scene: a search over sets; the mask of steel by the pictures themselves
const fs = require('fs'), cams = JSON.parse(fs.readFileSync('/tmp/look/w3/r7base/cams.json')), views = (process.env.V || 'foot,floor,under').split(',');
Object.assign(cams, JSON.parse(fs.readFileSync('/tmp/look/w2/round6/ref/cams.json')));
await page.evaluate((n) => { window.LABG = n; }, 1);
await page.evaluate(async () => { await LAB.openRef(); LAB.hour('12-21', 12); await LAB.wait(300); RP.look.bake.finish(); });
const sets = JSON.parse(fs.readFileSync(process.env.SETS || '/tmp/look/w3/sets.json'));
const steelOf = `(() => { const s = new Set(); RP.scene.three.scene.traverse((x) => { for (const m of (x.isMesh ? (Array.isArray(x.material) ? x.material : [x.material]) : [])) if (m && m.roofSee && m.roofSee.value.w === undefined) 0; else if (m && m.roofSee && /^(coat|zam|steel|hdg|gal|coatTint)/.test(m.userData.key || '')) s.add(m); }); return [...s]; })()`;
L('steel materials', JSON.stringify(await page.evaluate((e) => eval(e).map((m) => m.userData.key), steelOf)));
for (const v of views) for (const [name, q] of sets) {
  await page.evaluate(([e, q]) => { for (const m of eval(e)) { m.roofSee.value.set(q[0], q[1], q[2], q[3]); if (q.length > 4 && m.roofFoot) m.roofFoot.value.set(q[4], q[5], q[6]); if (q.length > 7) m.roofLit.value.w = q[7]; } }, [steelOf, q]);
  save(`s-${v}-${name}`, await page.evaluate((c) => LAB.shot(960, 720, c), cams[v]));
}

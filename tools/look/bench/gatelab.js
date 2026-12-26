await page.evaluate((n) => { window.LABG = n; }, Number(process.env.G || 24));
// doors and gates from near: the front door shut and open, a gate shut and open, the stair room's door open
const r = await page.evaluate(async () => {
  const PL = RP.plan; await LAB.openRef({ next: [(p, add, H) => { const b = PL.makeBlock(p, 'gate', [9300, -25], { on: H.id }); Object.assign(b, { att: 1, pts: PL.wallPts(H.pts, 0, 9300, 3000, 50), leaves: 2, lift: 0, h: 2100 }); p.blocks.push(b); }] }); LAB.hour('12-21', 11); await LAB.wait(300);
  const D = RP.look.doors, L = D.list(); return L.map((d) => ({ key: d.key, type: d.type, at: d.at }));
});
L(JSON.stringify(r));
const snap = async (name, cam) => save(name, await page.evaluate((c) => LAB.shot(960, 720, c), cam));
const by = (t) => r.find((d) => d.type === t);
const settle = async (key, on) => { await page.evaluate(async ([key, on]) => { const D = RP.look.doors; D.set(key, on); D.tick(performance.now() + 60000); D.tick(performance.now() + 120000); RP.scene.request(); await LAB.wait(200); }, [key, on]); };
const m = (q) => q.map((v) => v / 1000), f = by('front'), g = by('gate'), s = by('stair');
if (f) { const c = { eye: [f.at[0] / 1000 + 1.7, f.at[1] / 1000 - 3.9, 2.0], at: [f.at[0] / 1000 - 0.05, f.at[1] / 1000, 1.25], fovY: 42 }; await snap('d-front-shut', c); await settle(f.key, true); await snap('d-front-open', c); await settle(f.key, false); }
if (g) { const c = { eye: [g.at[0] / 1000 - 2.6, g.at[1] / 1000 - 6.4, 2.1], at: [g.at[0] / 1000, g.at[1] / 1000, 1.15], fovY: 38 }; await snap('d-gate-shut', c); await settle(g.key, true); await snap('d-gate-open', c); await settle(g.key, false); }
if (s) { const z = s.at[2] / 1000, c = { eye: [s.at[0] / 1000 + 4.2, s.at[1] / 1000 - 1.6, z + 1.0], at: [s.at[0] / 1000, s.at[1] / 1000, z], fovY: 40 }; await snap('d-stair-shut', c); await settle(s.key, true); await snap('d-stair-open', c); }

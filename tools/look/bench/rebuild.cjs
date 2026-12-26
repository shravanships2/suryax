/* node rebuild.cjs <app> <js before>: what one change of the plan costs with software drawing: build, count, frame, all of it through */
const { chromium } = require('/opt/node-tools/node_modules/playwright'); const { spawn } = require('child_process'); const path = require('path');
(async () => {
  const dir = process.argv[2], port = 8800 + Math.floor(Math.random() * 180), srv = spawn('node', [path.join(dir, 'tools/serve.mjs'), String(port)], { stdio: 'ignore', cwd: dir }); await new Promise((r) => setTimeout(r, 900));
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const cx = await b.newContext({ viewport: { width: 412, height: 839 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true }); await cx.addInitScript('window.SURYAX_GATHER = 1;' + (process.argv[3] || ''));
  const p = await cx.newPage(); await p.goto(`http://localhost:${port}/index.html?demo=1`);
  await p.waitForFunction(() => window.RP && RP.app && RP.app.state.res && !RP.app.state.busy && RP.scene.ok, null, { timeout: 60000 }); await p.waitForTimeout(4000);
  const r = await p.evaluate(async () => {
    const R = RP.scene.three.renderer, g = R.getContext(), px = new Uint8Array(4), done = () => { g.finish(); g.readPixels(0, 0, 1, 1, g.RGBA, g.UNSIGNED_BYTE, px); };
    const med = (a) => Math.round(a.sort((x, y) => x - y)[a.length >> 1]), A = RP.app, w = A.state.plan.blocks.find((x) => x.kind === 'mumty'), J = [], G = [], F = [];
    for (let i = 0; i < 7; i++) {
      for (const q of w.pts) q[0] += (i & 1 ? -50 : 50); done();
      let t = performance.now(); RP.scene.build(A.state.res, A.state.plan, {}); J.push(performance.now() - t); done(); G.push(performance.now() - t);
      t = performance.now(); R.render(RP.scene.three.scene, RP.scene.view()); done(); F.push(performance.now() - t);
    }
    // a turn: seven frames, nothing built
    const S = []; for (let i = 0; i < 5; i++) { const t = performance.now(); R.render(RP.scene.three.scene, RP.scene.view()); done(); S.push(performance.now() - t); }
    return { js: med(J), build: med(G), frame: med(F), again: med(S), programs: R.info.programs.length };
  });
  console.log(path.basename(dir), process.argv[3] || '', JSON.stringify(r)); await b.close(); srv.kill();
})();

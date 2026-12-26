/* the view under a table and the view from above after 12, 24, 48 directions: what a slow phone shows at first. node few.cjs <app> <out name> */
const { chromium } = require('/opt/node-tools/node_modules/playwright'); const { spawn } = require('child_process'); const path = require('path');
(async () => {
  const [dir, name] = process.argv.slice(2), port = 8800 + Math.floor(Math.random() * 180);
  const srv = spawn('node', [path.join(dir, 'tools/serve.mjs'), String(port)], { stdio: 'ignore', cwd: dir }); await new Promise((r) => setTimeout(r, 900));
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const cx = await b.newContext({ viewport: { width: 412, height: 818 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true }); await cx.addInitScript('window.SURYAX_STILL = 0; window.SURYAX_GATHER = 1;');
  for (const [v, l] of [['under', 'tab=solar&view=under'], ['above', 'x=1'], ['colony', 'example=colony']]) {
    const p = await cx.newPage(); p.setDefaultTimeout(200000); p.on('pageerror', (e) => console.log('PAGE', e.message)); p.on('console', (m) => { if (/Shader Error|ERROR:/.test(m.text())) console.log(m.text().slice(0, 400)); });
    await p.goto('http://localhost:' + port + '/index.html?demo=1&' + l);
    await p.waitForFunction(() => window.RP && RP.app && RP.app.state && RP.app.state.res && !RP.app.state.busy, null, { timeout: 200000 }); await p.waitForTimeout(5000);
    for (const n of [12, 24, 48, 128]) {
      // counted anew for the same site, so many directions, and the pace held still
      await p.evaluate(async (n) => { const B = RP.look.bake, P = RP.look.pace; P.lost(); B.dirs = 512; B.again(); B.count(n, true); B.show(); RP.scene.request(); await new Promise((r) => setTimeout(r, 900)); }, n);
      await p.screenshot({ path: '/tmp/emu/offs/few-' + name + '-' + v + '-' + n + '.png', clip: { x: 0, y: 50, width: 412, height: 392 } });
    }
    await p.close();
  }
  await b.close(); srv.kill(); process.exit(0);
})();

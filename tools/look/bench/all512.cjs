/* node all512.cjs <app> <out name>: several sites with all of the light, still pictures of the 3D window */
const { chromium } = require('/opt/node-tools/node_modules/playwright'); const { spawn } = require('child_process'); const path = require('path');
(async () => {
  const [dir, name] = process.argv.slice(2), port = 8800 + Math.floor(Math.random() * 180);
  const srv = spawn('node', [path.join(dir, 'tools/serve.mjs'), String(port)], { stdio: 'ignore', cwd: dir }); await new Promise((r) => setTimeout(r, 900));
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const cx = await b.newContext({ viewport: { width: 412, height: 818 }, deviceScaleFactor: 1.5, isMobile: true, hasTouch: true }); await cx.addInitScript('window.SURYAX_STILL = 0; window.SURYAX_GATHER = 1;');
  for (const [v, l] of [['under', 'tab=solar&view=under'], ['above', 'x=1'], ['colony', 'example=colony'], ['objects', 'objects=1&road=1'], ['things', 'example=things'], ['show', 'example=showcase'], ['house', 'example=house&kw=3']]) {
    const p = await cx.newPage(); p.setDefaultTimeout(200000); p.on('pageerror', (e) => console.log('PAGE', e.message));
    await p.goto('http://localhost:' + port + '/index.html?demo=1&' + l);
    await p.waitForFunction(() => window.RP && RP.app && RP.app.state && RP.app.state.res && !RP.app.state.busy, null, { timeout: 200000 }); await p.waitForTimeout(4500);
    const s = await p.evaluate(async () => { const B = RP.look.bake; RP.look.pace.finish(); RP.scene.request(); await new Promise((r) => setTimeout(r, 1200)); return [B.done, B.state()]; });
    await p.screenshot({ path: '/tmp/emu/offs/all-' + name + '-' + v + '.png', clip: { x: 0, y: 50, width: 412, height: 392 } }); console.log(name, v, s.join(' '));
    await p.close();
  }
  await b.close(); srv.kill(); process.exit(0);
})();

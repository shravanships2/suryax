/* node bakeoff.cjs <app> <out> <name> <js set before the app> <link>...: pictures of the live view, every error of a shader said */
const { chromium } = require('/opt/node-tools/node_modules/playwright'); const { spawn } = require('child_process'); const path = require('path');
(async () => {
  const [dir, out, name, js] = process.argv.slice(2), links = process.argv.slice(6), port = 8800 + Math.floor(Math.random() * 180);
  const srv = spawn('node', [path.join(dir, 'tools/serve.mjs'), String(port)], { stdio: 'ignore', cwd: dir }); await new Promise((r) => setTimeout(r, 900));
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const cx = await b.newContext({ viewport: { width: 412, height: 818 }, deviceScaleFactor: 1.5, isMobile: true, hasTouch: true }); if (js) await cx.addInitScript(js);
  let i = 0; for (const l of links) { const p = await cx.newPage(); p.setDefaultTimeout(200000); const E = []; p.on('pageerror', (e) => E.push('PAGE ' + e.message)); p.on('console', (m) => { const t = m.text(); if (/error|warn/i.test(t)) E.push(t.slice(0, 500)); });
    await p.goto('http://localhost:' + port + '/index.html?demo=1&' + l);
    await p.waitForFunction(() => window.RP && RP.app && RP.app.state && RP.app.state.res && !RP.app.state.busy, null, { timeout: 200000 }).catch((e) => E.push(e.message)); await p.waitForTimeout(8000);
    await p.screenshot({ path: path.join(out, name + '-' + i++ + '.png') }); console.log(l, '| errors', E.length, E.slice(0, 2).join(' || ')); await p.close(); }
  await b.close(); srv.kill(); process.exit(0);
})();

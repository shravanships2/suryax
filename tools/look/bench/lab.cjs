/* node lab.cjs <app folder> <out folder> <script.js>: the script is run as an async function (page, save, L) */
const { chromium } = require('/opt/node-tools/node_modules/playwright');
const { spawn } = require('child_process'); const fs = require('fs'), path = require('path');
(async () => {
  const [dir, out, script] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true });
  const port = 8800 + Math.floor(Math.random() * 180);
  const srv = spawn('node', [path.join(dir, 'tools/serve.mjs'), String(port)], { stdio: 'ignore', cwd: dir }); await new Promise((r) => setTimeout(r, 900));
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  let code = 0;
  try {
    const cx = await b.newContext({ viewport: { width: 412, height: 818 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
    const p = await cx.newPage(); p.setDefaultTimeout(240000);
    p.on('pageerror', (e) => console.log('PAGE ERROR', e.message)); p.on('console', (m) => { const t = m.text(); if (/error|warn|LAB/i.test(t)) console.log('  >', t.slice(0, 400)); });
    await p.goto('http://localhost:' + port + '/index.html?demo=1&example=house&kw=3');
    await p.waitForFunction(() => window.RP && RP.app && RP.app.state && RP.app.state.res && !RP.app.state.busy, null, { timeout: 240000 });
    await p.evaluate(fs.readFileSync(path.join(__dirname, 'inpage.js'), 'utf8'));
    const save = (name, url) => { fs.writeFileSync(path.join(out, name + '.png'), Buffer.from(url.split(',')[1], 'base64')); };
    const fn = new Function('page', 'save', 'L', 'require', 'return (async () => {' + fs.readFileSync(script, 'utf8') + '\n})()');
    const t0 = Date.now(); await fn(p, save, console.log, require).catch((e) => { throw e; }); console.log('done in', ((Date.now() - t0) / 1000).toFixed(1), 's');
  } catch (e) { console.log('FAILED', e.message.slice(0, 1200)); code = 1; }
  await b.close(); srv.kill(); process.exit(code);
})();

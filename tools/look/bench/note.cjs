/* the phone's note: set while the first count is on its way, gone after it; still there at a start: the light is left out; a page put away; a drawing taken away in the middle */
const { chromium } = require('/opt/node-tools/node_modules/playwright'); const { spawn } = require('child_process'); const path = require('path');
(async () => {
  const dir = process.argv[2], port = 8800 + Math.floor(Math.random() * 180);
  const srv = spawn('node', [path.join(dir, 'tools/serve.mjs'), String(port)], { stdio: 'ignore', cwd: dir }); await new Promise((r) => setTimeout(r, 900));
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const cx = await b.newContext({ viewport: { width: 412, height: 818 }, isMobile: true, hasTouch: true });
  const K = 'suryax.skylight.1', open = async (name, init) => {
    const p = await cx.newPage(), E = []; p.on('pageerror', (e) => E.push(e.message)); p.on('console', (m) => { const t = m.text(); if (/error|ROOFAPP (light|drawn|failed)/i.test(t)) E.push(t.slice(0, 200)); });
    await p.addInitScript(() => { window.__n = []; const s = Storage.prototype.setItem, r = Storage.prototype.removeItem; Storage.prototype.setItem = function (k, v) { if (String(k).startsWith('suryax.skylight')) __n.push([Math.round(performance.now()), v]); return s.call(this, k, v); }; Storage.prototype.removeItem = function (k) { if (String(k).startsWith('suryax.skylight')) __n.push([Math.round(performance.now()), 'gone']); return r.call(this, k); }; });
    if (init) await p.addInitScript(init);
    await p.goto('http://localhost:' + port + '/index.html?demo=1&example=house&kw=3'); await p.waitForFunction(() => window.RP && RP.app && RP.app.state && RP.app.state.res && !RP.app.state.busy, null, { timeout: 120000 }); await p.waitForTimeout(4000);
    const o = await p.evaluate((K) => ({ note: localStorage.getItem(K), notes: __n, ok: RP.look.bake.ok, state: RP.look.bake.state(), done: RP.look.bake.done, unsure: RP.look.bake.unsure() }), K); console.log(name, JSON.stringify(o), E.join(' | ')); return p; };
  let p = await open('first start'); await p.close();
  p = await open('second start'); await p.evaluate((K) => localStorage.setItem(K, 'counting'), K); await p.close();
  p = await open('after an end in the middle'); await p.close();
  p = await open('the start after that'); await p.evaluate((K) => localStorage.removeItem(K), K); await p.close();
  // the drawing taken away while the first count is on its way
  p = await open('taken away', () => { let n = 0; const f = WebGL2RenderingContext.prototype.fenceSync; WebGL2RenderingContext.prototype.fenceSync = function (...a) { if (n++ === 0 && !window.__lost) { window.__lost = 1; const x = this.getExtension('WEBGL_lose_context'); setTimeout(() => { x.loseContext(); setTimeout(() => x.restoreContext(), 600); }, 0); } return f.apply(this, a); }; });
  await p.waitForTimeout(2500); console.log('   later', await p.evaluate((K) => JSON.stringify({ note: localStorage.getItem(K), state: RP.look.bake.state(), lost: RP.scene.lost, frames: RP.scene.frames() }), K)); await p.screenshot({ path: '/tmp/emu/offs/lost.png' }); await p.close();
  await b.close(); srv.kill(); process.exit(0);
})();

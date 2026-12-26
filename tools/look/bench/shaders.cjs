/* node shaders.cjs <app folder> <out folder>: every shader program of several sites as three.js gives it to the graphics chip */
const { chromium } = require('/opt/node-tools/node_modules/playwright');
const { spawn } = require('child_process'); const fs = require('fs'), path = require('path');
(async () => {
  const [dir, out] = process.argv.slice(2); fs.rmSync(out, { recursive: true, force: true }); fs.mkdirSync(out, { recursive: true });
  const port = 8800 + Math.floor(Math.random() * 180);
  const srv = spawn('node', [path.join(dir, 'tools/serve.mjs'), String(port)], { stdio: 'ignore', cwd: dir }); await new Promise((r) => setTimeout(r, 900));
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const cx = await b.newContext({ viewport: { width: 412, height: 818 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
  await cx.addInitScript(() => {
    const P = WebGL2RenderingContext.prototype, link = P.linkProgram; window.__pr = new Map();
    P.linkProgram = function (p) { const a = this.getAttachedShaders(p) || [], s = {}; for (const x of a) s[this.getShaderParameter(x, this.SHADER_TYPE) === this.VERTEX_SHADER ? 'v' : 'f'] = this.getShaderSource(x); window.__pr.set((s.v || '') + '\u0001' + (s.f || ''), 1); return link.call(this, p); };
  });
  const all = new Set(); let lim = null;
  const links = (process.env.LINKS || 'example=house&kw=3|objects=1&road=1|example=colony|example=most|example=things|example=showcase|example=house&tab=solar&view=under|map=1&path=1|time=18|steel=1&tab=solar').split('|');
  for (const l of links) {
    const p = await cx.newPage(); p.setDefaultTimeout(240000); p.on('pageerror', (e) => console.log('PAGE ERROR', e.message));
    try {
      await p.goto('http://localhost:' + port + '/index.html?demo=1&' + l);
      await p.waitForFunction(() => window.RP && RP.app && RP.app.state && RP.app.state.res && !RP.app.state.busy, null, { timeout: 240000 });
      await p.waitForTimeout(6000);
      const r = await p.evaluate(() => [...window.__pr.keys()]); const n0 = all.size; for (const x of r) all.add(x);
      if (!lim) lim = await p.evaluate(() => { const g = RP.scene.three.renderer.getContext(), o = {}; for (const k of ['MAX_VARYING_VECTORS', 'MAX_VARYING_COMPONENTS', 'MAX_FRAGMENT_UNIFORM_VECTORS', 'MAX_VERTEX_UNIFORM_VECTORS', 'MAX_TEXTURE_IMAGE_UNITS', 'MAX_VERTEX_ATTRIBS']) o[k] = g.getParameter(g[k]); return o; });
      console.log(l, r.length, 'programs,', all.size - n0, 'new');
    } catch (e) { console.log(l, 'FAILED', e.message.slice(0, 200)); }
    await p.close();
  }
  console.log(JSON.stringify(lim)); let i = 0;
  for (const x of all) { const [v, f] = x.split('\u0001'); const n = String(i++).padStart(3, '0'); fs.writeFileSync(path.join(out, n + '.vert'), v); fs.writeFileSync(path.join(out, n + '.frag'), f); }
  await b.close(); srv.kill(); process.exit(0);
})();

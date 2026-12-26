/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved. */
/* 6.19.1: every page of tools/screens.txt in an older build and in this folder, laid over each other: which look
   different, and where. A change of a style that was not meant for a screen shows here (a class name used twice made
   every grey chip 18 px wide in 6.19.1; one check of 900 found it).
     mkdir -p /tmp/was && git archive <the last build's commit> | tar -xf - -C /tmp/was
     NODE_PATH=/opt/node-tools/node_modules node tools/compare.cjs /tmp/was /tmp/pictures [names, as 08-solar 28]
   About five seconds a page; the pictures of both stand in the folder given. Pages that make something of their own
   (the start, the design document, the probes) are left out. */
const { spawn } = require('child_process'), fs = require('fs'), path = require('path'), { chromium, devices } = require('playwright');
const [was, out, ...only] = process.argv.slice(2), here = path.join(__dirname, '..');
if (!was || !out) { console.log('node tools/compare.cjs <folder of the older build> <folder for the pictures> [names]'); process.exit(1); }
const SKIP = /^(02|27|73|75)-/, PORT = { was: 8961, now: 8962 };
(async () => {
  fs.mkdirSync(out, { recursive: true });
  const list = fs.readFileSync(path.join(here, 'tools', 'screens.txt'), 'utf8').split('\n').filter((l) => l.trim() && !l.startsWith('#')).map((l) => l.trim().replace(/^last:/, '').split(/\s+/)).filter((x) => !SKIP.test(x[0]) && (!only.length || only.some((o) => x[0].startsWith(o))));
  const served = [['was', was], ['now', here]].map(([k, dir]) => spawn('node', [path.join(dir, 'tools', 'serve.mjs'), String(PORT[k])], { stdio: 'ignore' }));
  await new Promise((r) => setTimeout(r, 900));
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), pages = {}, rows = [];
  try {
    for (const k of ['was', 'now']) { const c = await b.newContext({ ...devices['Pixel 7'], viewport: { width: 393, height: 830 }, deviceScaleFactor: 1, timezoneId: 'Asia/Kolkata', locale: 'en-IN' }); pages[k] = await c.newPage(); pages[k].on('pageerror', (e) => console.log('error', k, e.message)); }
    const eye = await b.newPage();
    for (const [name, q] of list) {
      const pic = {};
      for (const k of ['was', 'now']) {
        const p = pages[k];
        await p.goto('http://localhost:' + PORT[k] + '/' + q.replace('index.html?', 'index.html?opening=0&'));
        await p.waitForFunction(() => window.RP && RP.app && RP.app.state.res && !RP.app.state.busy && !RP.app.state.shadeDue && !document.querySelector('#view .ld'), null, { timeout: 60000 }).catch(() => console.log('slow', k, name));
        await p.waitForTimeout(/training|train-|compare|options/.test(name + q) ? 6000 : 900);
        pic[k] = await p.screenshot({ path: path.join(out, name + '-' + k + '.png'), animations: 'disabled' });
      }
      const d = await eye.evaluate(async ([x, y]) => {
        const get = async (s) => { const i = new Image(); i.src = 'data:image/png;base64,' + s; await i.decode(); const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const g = c.getContext('2d'); g.drawImage(i, 0, 0); return g.getImageData(0, 0, c.width, c.height); };
        const a = await get(x), b2 = await get(y); let n = 0, x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1;
        for (let i = 0; i < a.data.length; i += 4) if (Math.max(Math.abs(a.data[i] - b2.data[i]), Math.abs(a.data[i + 1] - b2.data[i + 1]), Math.abs(a.data[i + 2] - b2.data[i + 2])) > 24) { n++; const px = (i / 4) % a.width, py = Math.floor(i / 4 / a.width); x0 = Math.min(x0, px); x1 = Math.max(x1, px); y0 = Math.min(y0, py); y1 = Math.max(y1, py); }
        return { share: Math.round((10000 * n) / (a.width * a.height)) / 100, box: n ? [x0, y0, x1, y1].join(' ') : '' };
      }, [pic.was.toString('base64'), pic.now.toString('base64')]);
      rows.push([d.share, name, d.box]);
    }
  } finally { await b.close(); for (const s of served) s.kill(); }
  rows.sort((x, y) => y[0] - x[0]);
  for (const r of rows.filter((x) => x[0] > 0)) console.log(String(r[0]).padStart(6) + ' %  ' + r[1].padEnd(26) + r[2]);
  console.log(rows.length + ' pages, ' + rows.filter((x) => x[0] === 0).length + ' the same');
})().catch((e) => { console.log('stopped: ' + e.message); process.exit(1); });

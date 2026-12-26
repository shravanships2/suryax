// SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved.
// The pictures of the objects (RP.thumbs) as this browser draws them, to compare two versions of the code that
// draws them (23 Dec 2026, build 158: the picture emptied by a drawing).
//   node tools/serve.mjs 8771 &
//   NODE_PATH=/opt/node-tools/node_modules node docs/prototypes/pictures/pics.cjs old.json
//   (change the code)   ... pics.cjs new.json     then: node docs/prototypes/pictures/compare.cjs old.json new.json
// For each picture: its size, the count of points drawn (ink), the sum of its alpha, its mean colour and a hash of
// its alpha (ah). Two drawings of the same code give the same alpha but not the same colours (the textures are made
// with random numbers). Q='&thumbprobe=1' in front adds that to the link (the log's ROOFAPP lines are kept in the
// file); SHOT=<file.png> saves the page.
const { chromium } = require('playwright');
const crypto = require('crypto');
(async () => {
  const [out, base] = process.argv.slice(2);
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: 412, height: 892 }, deviceScaleFactor: 2 });
  const errs = [], logs = [];
  p.on('pageerror', (e) => errs.push(String(e)));
  p.on('console', (m) => { const t = m.text(); if (/ROOFAPP/.test(t)) logs.push(t.slice(0, 300)); if (m.type() === 'error') errs.push(t); });
  await p.goto((base || 'http://localhost:8771/') + 'index.html?demo=1&sheet=add' + (process.env.Q || ''));
  await p.waitForFunction(() => window.RP && RP.thumbs && RP.scene && RP.scene.ok, null, { timeout: 30000 });
  await p.waitForTimeout(3000);
  await p.evaluate(() => RP.thumbs.warm());
  await p.waitForFunction(() => RP.thumbs.pending() === 0, null, { timeout: 180000 });
  await p.waitForTimeout(2500);
  const pics = await p.evaluate(() => JSON.parse(localStorage.getItem('suryax.thumbs') || '{}').pics || {});
  const st = await p.evaluate(async () => {
    const pics = JSON.parse(localStorage.getItem('suryax.thumbs') || '{}').pics || {}, o = {};
    for (const k of Object.keys(pics)) {
      const im = new Image(); im.src = pics[k]; await im.decode();
      const c = document.createElement('canvas'); c.width = im.width; c.height = im.height;
      const x = c.getContext('2d'); x.drawImage(im, 0, 0);
      const d = x.getImageData(0, 0, c.width, c.height).data;
      let ink = 0, as = 0, rs = 0, gs = 0, bs = 0, h = 0;
      for (let i = 0; i < d.length; i += 4) { const a = d[i + 3]; if (a) { ink++; as += a; rs += d[i]; gs += d[i + 1]; bs += d[i + 2]; } h = (h * 31 + a) >>> 0; }
      o[k] = { w: im.width, ink, as, rgb: [Math.round(rs / Math.max(1, ink)), Math.round(gs / Math.max(1, ink)), Math.round(bs / Math.max(1, ink))], ah: h };
    }
    return o;
  });
  const r = {};
  for (const k of Object.keys(pics).sort()) r[k] = Object.assign({ len: pics[k].length, md5: crypto.createHash('md5').update(pics[k]).digest('hex') }, st[k]);
  require('fs').writeFileSync(out, JSON.stringify({ r, logs, errs }, null, 1));
  if (process.env.SHOT) await p.screenshot({ path: process.env.SHOT });
  console.log(Object.keys(r).length + ' pictures', errs.length ? 'ERRORS ' + errs.slice(0, 3).join(' | ') : '', logs.filter((x) => /thumb/.test(x)).join(' | '));
  await b.close();
})();

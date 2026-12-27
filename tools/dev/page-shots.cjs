// SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved.
/* 7.0.0: screenshots of the customer's page from a design file, without Arka: node tools/dev/page-shots.cjs <design.json> <folder> [what ...]
   what: a part's name (cover, position, structure, ...), "steps:0.4" (the steps with the reading line that far down their list), "y:1200" (a place of the scroll),
   "hold" (the scroll through Position on the roof in five steps, with where the camera's story stands). Default: every part, the steps and the foot.
   W=360 H=740 DPR=2 in front: the window. */
const { chromium } = require('playwright'), { spawn } = require('child_process'), fs = require('fs'), path = require('path');
const [file, out, ...what] = process.argv.slice(2), PORT = 8950 + Math.floor(Math.random() * 40), W = Number(process.env.W || 390), H = Number(process.env.H || 760), DPR = Number(process.env.DPR || 1);
(async () => {
  fs.mkdirSync(out, { recursive: true });
  const srv = spawn('node', [path.join(__dirname, '..', 'serve.mjs'), String(PORT)], { stdio: 'ignore' });
  for (let i = 0; i < 60; i++) { try { if ((await fetch('http://localhost:' + PORT + '/design.html')).ok) break; } catch (e) { await new Promise((r) => setTimeout(r, 250)); } }
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  try {
    const p = await (await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: DPR, isMobile: W < 700, hasTouch: true, reducedMotion: process.env.MOTION ? 'no-preference' : 'reduce' })).newPage();
    const errs = []; p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => { if (/Shader Error|ROOFAPP (error|failed)/.test(m.text())) errs.push(m.text().slice(0, 200)); });
    const d = JSON.parse(fs.readFileSync(file, 'utf8'));
    await p.route('**/sample.json', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(d.design || d) }));
    await p.goto('http://localhost:' + PORT + '/design.html?c=sample');
    await p.waitForFunction(() => document.body.classList.contains('ready') || document.body.classList.contains('gone'), null, { timeout: 90000 });
    await p.waitForTimeout(400);
    const snap = async (n) => { await p.evaluate(() => { RP.stage.rest(); if (RP.look && RP.look.still && RP.look.still.finish) RP.look.still.finish(); }); await p.waitForTimeout(250); await p.screenshot({ path: path.join(out, n + '.png') }); };
    const parts = await p.evaluate(() => RP.stage.parts), list = what.length ? what : [...parts, 'steps:0', 'steps:0.5', 'steps:1', 'foot'];
    for (const w of list) {
      if (parts.includes(w)) { await p.evaluate((k) => { const i = RP.stage.parts.indexOf(k); window.scrollTo(0, RP.page.anchors()[i]); }, w); await p.waitForTimeout(150); await snap(w); }
      else if (w === 'foot') { await p.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight)); await p.waitForTimeout(150); await snap('foot'); }
      else if (w.startsWith('y:')) { await p.evaluate((y) => window.scrollTo(0, y), Number(w.slice(2))); await p.waitForTimeout(150); await snap(w.replace(':', '')); }
      else if (w.startsWith('steps')) {
        const at = await p.evaluate((k) => { const l = document.querySelector('.steps'), r = l.getBoundingClientRect(), last = l.lastElementChild.getBoundingClientRect().top + 11.5, first = l.firstElementChild.getBoundingClientRect().top + 11.5; window.scrollTo(0, window.scrollY + first + (last - first) * k - window.innerHeight * 0.62 + (k === 0 ? -6 : 1)); return r.height; }, Number(w.split(':')[1] || 1));
        await p.waitForTimeout(500); console.log(w, 'list', Math.round(at), await p.evaluate(() => [...document.querySelectorAll('.steps li')].map((e) => (e.classList.contains('on') ? 'on' : 'off') + (e.querySelector('.way') ? ' ' + e.querySelector('.way').style.getPropertyValue('--f') : '')).join(' | ')));
        await snap(w.replace(':', ''));
      } else if (w === 'hold') {
        const [a, z] = await p.evaluate(() => [RP.page.anchors()[1], RP.page.anchors()[2]]);
        for (const k of [0, 0.25, 0.5, 0.75, 1]) { await p.evaluate((y) => window.scrollTo(0, y), a + (z - a) * k); await p.waitForTimeout(120); console.log('hold', k, 'story', await p.evaluate(() => RP.page.placeOf(window.scrollY).toFixed(2)), 'words at', await p.evaluate(() => Math.round(document.querySelector('[data-part=position] h2').getBoundingClientRect().top))); await snap('hold-' + k); }
      }
    }
    console.log('parts', parts.join(' '), '; anchors', (await p.evaluate(() => RP.page.anchors().map(Math.round))).join(' '), '; errors', errs.length ? errs : 'none');
  } finally { await b.close(); srv.kill(); }
})();

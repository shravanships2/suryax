// SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved.
/* 6.20.0: the sample design of the customer's page (/d/sample) and the picture a design link shows in a chat, both made
   by the app itself in a browser: node tools/web-sample.cjs <folder to write sample.json and card.jpg into>
   The sample is the corner house of Training (5 kW, the 6 x 8 ft structure): nobody's house. */
const { chromium } = require('playwright');
const { spawn } = require('child_process');
const fs = require('fs'), path = require('path');
const out = process.argv[2], PORT = 8791;
if (!out) { console.error('node tools/web-sample.cjs <folder>'); process.exit(1); }
(async () => {
  fs.mkdirSync(out, { recursive: true });
  const srv = spawn('node', [path.join(__dirname, 'serve.mjs'), String(PORT)], { stdio: 'ignore' });
  // (until it answers: a busy machine takes more than a moment)
  for (let i = 0; i < 60; i++) { try { if ((await fetch('http://localhost:' + PORT + '/index.html')).ok) break; } catch (e) { await new Promise((r) => setTimeout(r, 250)); } }
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  try {
    const p = await (await b.newContext({ viewport: { width: 1000, height: 900 }, deviceScaleFactor: 1 })).newPage();
    p.on('pageerror', (e) => console.log('error', e.message));
    await p.goto('http://localhost:' + PORT + '/index.html?opening=0');
    // Home drawn: from its first moment the app says "home", and the start still closes a plan opened before it is over
    await p.waitForFunction(() => window.RP && RP.app && RP.app.state.screen === 'home' && document.querySelector('#homeBody') && document.querySelector('#homeBody').children.length, null, { timeout: 60000 });
    await p.waitForTimeout(700);
    const r = await p.evaluate(async () => {
      const A = RP.app, pl = RP.training.build('b3', A.S);
      pl.id = 'web-sample'; Object.assign(pl.site, { customer: 'Sample house', city: 'Agra', executive: '', address: '', mobile: '' });
      await RP.store.savePlan(pl); await A.openPlan(pl.id);
      for (let i = 0; i < 400 && (A.state.busy || A.state.shadeDue || !(A.state.res && A.state.res.shade)); i++) await new Promise((ok) => setTimeout(ok, 100));
      const d = await RP.linkui.pack({ poster: true });
      d.at = '2026-12-25T06:30:00.000Z';
      // the picture for a chat: the roof at the right, whose it is and what it is at the left, large enough for a small card
      await document.fonts.load('64px Marcellus'); await document.fonts.load('500 30px Inter');
      const W = 1200, H = 630, SPLIT = 430, SC = RP.scene, VW = RP.views, res = A.state.res;
      SC.shotMode(true); SC.build(res, A.state.plan, {});
      const pic = SC.shot(W - SPLIT, H, () => { SC.setSun(RP.shade.sunAt(A.S.location, res.W.faces, '12-21', 10.6)); RP.cam.go(VW.best(res, { aspect: (W - SPLIT) / H, pitch: 0.66, margin: 0.02 }), { now: true, keepOut: false }); });
      SC.shotMode(false);
      const cv = document.createElement('canvas'), c = cv.getContext('2d');
      cv.width = W; cv.height = H;
      c.fillStyle = '#FFFFFF'; c.fillRect(0, 0, W, H); c.drawImage(pic, SPLIT, 0);
      const im = new Image(); im.src = 'img/stg-logo.svg'; await im.decode();
      const lh = 150, lw = (im.width / im.height) * lh;
      c.drawImage(im, 48, 74, lw, lh);
      c.fillStyle = '#16401F'; c.font = '64px Marcellus';
      ['Your roof', 'in 3D'].forEach((t, i) => c.fillText(t, 48, 342 + i * 72));
      c.fillStyle = '#4C5448'; c.font = '500 30px Inter';
      ['Panels, height,', 'sun and units'].forEach((t, i) => c.fillText(t, 48, 482 + i * 42));
      return { d, card: cv.toDataURL('image/jpeg', 0.84).split(',')[1] };
    });
    fs.writeFileSync(path.join(out, 'sample.json'), JSON.stringify(r.d));
    fs.writeFileSync(path.join(out, 'card.jpg'), Buffer.from(r.card, 'base64'));
    console.log('sample', r.d.sum.units, 'units,', JSON.stringify(r.d).length, 'bytes, picture', r.d.poster.length, '; card', r.card.length);
  } finally { await b.close(); srv.kill(); }
})();

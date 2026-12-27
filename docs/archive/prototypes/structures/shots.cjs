// The screens of the proposal of 10 Dec (21:03): the app's own page in a phone-size browser, with the mock screens.
const L = require(__dirname + '/lib.cjs');
const fs = require('fs');
const OUT = (process.env.OUT || '/tmp/structures-shots/');
fs.mkdirSync(OUT, { recursive: true });
const ONLY = process.argv.slice(2);
const want = (n) => !ONLY.length || ONLY.includes(n);
L.run(require('path').join(__dirname, '../../../www'), 8811, async (T) => {
  const p = T.p, wait = T.wait;
  await T.open('demo=1&example=sixone');
  await T.idle(); await wait(800);
  const shot = (w, h, pitch, yawOff, pad) => p.evaluate(([w, h, pitch, yawOff, pad]) => {
    const res = RP.app.state.res, g = res.ours[0], VW = RP.views;
    const box = VW.box(res, { table: g, pad }), y0 = VW.yawTo(g.v);
    const c = RP.scene.shot(w, h, () => {
      try { RP.scene.setSun(RP.shade.sunAt(RP.app.S.location, res.W.faces, '03-15', 10.6)); } catch (e) {}
      const pose = VW.best(res, { aspect: w / h, box, table: g, yaws: [y0 + yawOff, y0 - yawOff, y0 + yawOff + 0.3], pitch, margin: 0.02 });
      RP.cam.go(pose, { now: true, keepOut: false });
    });
    return c ? c.toDataURL('image/png') : null;
  }, [w, h, pitch, yawOff, pad]);
  const save = (name, url) => { fs.writeFileSync(OUT + name + '.png', Buffer.from(url.split(',')[1], 'base64')); return url; };
  const H = {};
  H.hdg = save('hero-hdg', await shot(416, 320, 0.36, 0.62, 300));
  H.hdg5 = save('hero-hdg5', await shot(760, 400, 0.3, 0.58, 500));
  // the plan's Structure sheet over its 3D view
  await p.addScriptTag({ path: __dirname + '/prof.js' });
  await p.addScriptTag({ path: __dirname + '/screens.js' });
  if (want('s4')) {
    await p.evaluate(() => { const b = document.getElementById('btnFit'); if (b) b.click(); RP.app.setTab && RP.app.setTab('solar'); });
    await wait(1400);
    await p.evaluate(() => MOCK.s4()); await wait(900);
    await p.screenshot({ path: OUT + 's4.png' });
    await p.evaluate(() => MOCK.clear()); await wait(300);
  }
  // the Steel view: see-through panels, the worker under them
  await p.evaluate(() => { RP.app.state.steel = true; RP.app.rebuild(); }); await wait(900);
  H.steel = save('hero-steel', await shot(760, 420, 0.22, 0.7, 500));
  await p.evaluate(() => { RP.app.state.steel = false; RP.app.rebuild(); }); await wait(500);
  // ZAM: the same set in its own colour
  await p.evaluate(() => RP.app.change((pl) => { pl.solar.structure.set = 'zam'; }, { keepPanels: true }));
  await T.idle(); await wait(900);
  H.zam = save('hero-zam', await shot(416, 320, 0.36, 0.62, 300));
  // the settings screens, over Home
  await p.goto('http://localhost:8811/index.html');
  await p.waitForFunction(() => window.RP && RP.app && RP.app.state && RP.app.state.screen === 'home', null, { timeout: 30000 });
  await wait(1200);
  await p.addScriptTag({ path: __dirname + '/prof.js' });
  await p.addScriptTag({ path: __dirname + '/screens.js' });
  await p.evaluate((H) => { window.HERO = H; }, H);
  for (const n of ['s1', 's2', 's3', 's5', 's6', 's7', 's8', 's9', 's10', 's11', 's12', 's13', 's14', 's15']) {
    if (!want(n)) continue;
    await p.evaluate(() => MOCK.clear()); await wait(250);
    await p.evaluate((n) => MOCK[n](window.HERO), n);
    await wait(n === 's10' ? 1300 : 900);
    await p.screenshot({ path: OUT + n + '.png' });
    console.log('shot ' + n);
  }
});

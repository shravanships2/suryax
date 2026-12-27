/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved. */
/* 7.0.0: Full view and the controls over the 3D view that leave when they are not needed (Bharat, 27 Dec 2026: "One button, in the same place in every tab, hides
   everything except the 3D view and a small button to come back. Objects can still be selected and moved in it. While building, controls fold away when not needed.") */
const flow = async (T, KIT) => {
  const { p, wait } = T, { ok } = KIT;
  await p.addInitScript(() => { window.__full = []; const had = window.RoofNative || {}; window.RoofNative = Object.assign(had, { fullView: (v) => window.__full.push(v) }); });
  await p.setViewportSize({ width: 360, height: 740 });
  await T.open('demo=1');
  await p.waitForFunction(() => RP.app.state.res && RP.app.state.res.shade && !RP.app.state.busy, null, { timeout: 60000 });
  const box = (s) => p.evaluate((q) => { const e = document.querySelector(q); if (!e) return null; const r = e.getBoundingClientRect(); return [r.left, r.top, r.width, r.height].map(Math.round); }, s);
  const over = () => p.evaluate(() => { const b = document.getElementById('btnFull').getBoundingClientRect(), e = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2); return !!(e && e.closest('#btnFull')); });
  const seen = {}; let clear = true;
  for (const t of ['build', 'solar', 'sun', 'share']) { await p.evaluate((x) => { RP.app.trayLow(false); RP.app.setTab(x); }, t); await wait(300); seen[t] = await box('#btnFull'); clear = clear && await over(); }
  await p.evaluate(() => RP.app.trayLow(true)); await wait(600); seen.lowered = await box('#btnFull'); clear = clear && await over(); await p.evaluate(() => RP.app.trayLow(false)); await wait(500);
  ok('one button for Full view, at the same place in every tab and with the tray lowered, 44 px, nothing over it', clear && new Set(Object.values(seen).map(String)).size === 1 && seen.build[2] >= 44 && seen.build[3] >= 44, seen);

  // the view's bar: folded while nothing of it is needed; a choice folds it again; a layer that is on is told on its tab
  const bar = () => p.evaluate(() => { const b = document.getElementById('viewBar').getBoundingClientRect(), t = document.getElementById('barTab'); return { open: RP.app.viewBar(), tab: !t.hidden, on: t.classList.contains('on'), left: Math.round(b.left), foot: Math.round(b.bottom - document.getElementById('view').getBoundingClientRect().top), room: document.getElementById('view').clientHeight }; });
  await p.evaluate(() => RP.app.setTab('build')); await wait(300);
  const b0 = await bar(); await p.locator('#barTab').click(); await wait(400); const b1 = await bar();
  await p.locator('#btnSteel').click(); await wait(1500); const b2 = await bar();
  await p.locator('#barTab').click(); await wait(300); await p.locator('#btnSteel').click(); await wait(1500); const b3 = await bar();
  ok('the options of the view stand folded at the edge; the tab opens them, all inside the view, and a choice folds them again; a layer that is on is told on the tab', !b0.open && b0.tab && b1.open && !b1.tab && b1.foot <= b1.room && !b2.open && b2.on && !b3.open && !b3.on, [b0, b1, b2, b3]);

  // a finger that moves the view: the controls are clear meanwhile, the compass stays; a tap leaves them
  const ink = () => p.evaluate(() => Object.fromEntries(['.pill', '.turnpad', '.bartab', '.fullb', '.north'].map((s) => { const e = document.querySelector('#view ' + s); return [s, e && !e.hidden ? getComputedStyle(e).opacity + (getComputedStyle(e).pointerEvents === 'none' ? ' off' : '') : null]; })));
  const v = await box('#view'), x = v[0] + 150, y = v[1] + 200;
  const i0 = await ink();
  await T.touch('touchStart', [[x, y]]); await wait(60);
  for (let i = 1; i <= 8; i++) { await T.touch('touchMove', [[x + i * 7, y + i * 2]]); await wait(25); }
  await wait(320); const i1 = await ink(); await T.touch('touchEnd', []); await wait(900); const i2 = await ink();
  ok('while a finger moves the view nothing stands over it but the compass, and all is back a moment later', ['.turnpad', '.bartab', '.fullb'].every((s) => i0[s] === '1' && i1[s] === '0 off' && i2[s] === '1') && i1['.north'] === '1', [i0, i1, i2]);

  // Full view
  await p.evaluate(() => { RP.app.select(null); RP.views.go(); }); await wait(1200);
  await p.locator('#btnFull').click(); await wait(900);
  const f = await p.evaluate(() => {
    const r = document.getElementById('view').getBoundingClientRect(), other = new Set();
    for (let y = 4; y < innerHeight; y += 12) for (let x = 4; x < innerWidth; x += 12) { const e = document.elementFromPoint(x, y); if (e && !e.closest('canvas,#btnFull') && e.id !== 'view') other.add(e.id || e.className || e.tagName); }
    return { on: RP.full.on(), view: [r.left, r.top, r.width, r.height], win: [innerWidth, innerHeight], other: [...other], told: window.__full.slice(), btn: document.getElementById('btnFull').getAttribute('aria-label') };
  });
  ok('Full view: the 3D view has the whole screen and nothing else is on it but the button back; the phone is told', f.on && f.view[2] === f.win[0] && f.view[3] === f.win[1] && !f.other.length && f.told.join() === 'true' && f.btn === 'Exit full view', f);

  // a thing is selected and moved in it
  const mum = (await T.blocks()).find((w) => w.kind === 'mumty' && w.own), tank = (await T.blocks()).find((w) => w.kind === 'tank' && w.own) || mum;
  const at = await T.scr(tank.c[0], tank.c[1], tank.top); await T.tap(...at); await wait(500);
  const s1 = await p.evaluate(() => ({ sel: RP.app.state.sel, on: RP.full.on(), hd: document.querySelectorAll('#overlay .hd, #overlay .wl').length }));
  ok('a thing is selected in Full view: its handles and distances are on the model, Full view stays', s1.on && s1.sel && s1.sel.id === tank.id && s1.hd > 0, s1);
  await T.drag(at[0], at[1], at[0] - 26, at[1] + 6, 12, 620); await wait(500);
  const m = (await T.blocks()).find((w) => w.id === tank.id), s2 = await p.evaluate(() => ({ on: RP.full.on(), undo: !document.getElementById('fullUndo').hidden }));
  ok('and moved, with an Undo for the change', s2.on && s2.undo && Math.hypot(m.c[0] - tank.c[0], m.c[1] - tank.c[1]) > 60, [s2, tank.c, m.c]);
  await p.locator('#fullUndo').click(); await wait(500);
  const u = (await T.blocks()).find((w) => w.id === tank.id), s3 = await p.evaluate(() => ({ on: RP.full.on(), undo: !document.getElementById('fullUndo').hidden }));
  ok('Undo puts it back and leaves', s3.on && !s3.undo && Math.hypot(u.c[0] - tank.c[0], u.c[1] - tank.c[1]) < 1, [s3, u.c]);

  /* what is picked stays free for the finger, however small it is on the screen: under its middle is the 3D view or a handle of its own, not a number of its distances (tank 26 px wide:
     both of its numbers lay on it and on its handle, and a drag moved nothing). In the usual view and in Full view */
  const free = () => p.evaluate(async () => {
    const A = RP.app, W = A.state.res.W, out = [], sleep = (n) => new Promise((r) => setTimeout(r, n)), v = () => document.getElementById('view').getBoundingClientRect();
    const list = ['tank', 'dish', 'ac', 'tree', 'mumty', 'vent', 'heater', 'duct', 'cooler'].map((k) => W.list.find((w) => w.kind === k && (w.own || k === 'tree') && !w.b.att && w.onPar == null)).filter(Boolean).map((w) => ({ name: w.kind, sel: { kind: 'block', id: w.id }, c: [w.c[0], w.c[1], w.z1] }));
    const g = A.state.res.ours[0]; list.push({ name: 'table', sel: { kind: 'table', id: g.id }, c: [g.t.cx, g.t.cy, g.base + (g.front0 + g.back0) / 2] });
    for (const x of list) {
      A.select(x.sel, { view: true }); await sleep(260);
      const s = RP.scene.toScreen(...x.c), r = v(), at = s && [r.left + s[0], r.top + s[1]]; if (!at || at[0] < r.left + 10 || at[0] > r.right - 10 || at[1] < r.top + 10 || at[1] > r.bottom - 10) { out.push([x.name, 'out of sight']); continue; }
      const e = document.elementFromPoint(at[0], at[1]), rect = (n) => { const b = n.getBoundingClientRect(); return [b.left, b.top, b.right, b.bottom]; }, hit = (a, b) => Math.min(a[2], b[2]) - Math.max(a[0], b[0]) > 1 && Math.min(a[3], b[3]) - Math.max(a[1], b[1]) > 1;
      const labels = [...document.querySelectorAll('#overlay .wl.dd')].map((n) => ({ t: n.textContent, r: rect(n) })), hands = [...document.querySelectorAll('#overlay .hd i, #overlay .hd svg')].map(rect);
      const near = labels.map((l) => Math.hypot((l.r[0] + l.r[2]) / 2 - at[0], (l.r[1] + l.r[3]) / 2 - at[1])).filter((d) => d < 43.5).map(Math.round);
      out.push([x.name, e && (e.tagName === 'CANVAS' || e.id === 'view' || e.closest('.hd')) ? 'free' : 'under ' + (e && (e.className || e.id)), labels.map((l) => l.t).join(), near.join(), labels.filter((l) => hands.some((h) => hit(l.r, h))).map((l) => l.t).join()]);
    }
    A.select(null, { view: true }); return out;
  });
  const f1 = await free(); await p.evaluate(() => { if (RP.full.on()) RP.full.to(false); RP.app.select(null); RP.app.trayLow(false); RP.views.go({ now: true }); }); await wait(900); const f0 = await free(); await p.evaluate(() => { RP.app.select(null); RP.full.to(true); }); await wait(700);
  const fine = (l) => l.length > 4 && l.every((x) => x[1] === 'out of sight' || (x[1] === 'free' && !x[3] && !x[4])) && l.filter((x) => x[1] === 'free').length >= 4;
  ok('a thing that is picked is free for the finger, its handles too: the numbers of its distances stand a finger\'s width away', fine(f0) && fine(f1), [f0, f1]);
  await p.evaluate((id) => RP.app.select({ kind: 'block', id }, { view: true }), tank.id); await wait(300);

  // a number tapped on the model: the pad has the place of the tray, then Full view is back
  await p.evaluate(() => RP.ui.pad({ title: 'Height', value: 1000, min: 1, max: 9000, onDone: () => {} })); await wait(600);
  const k1 = await p.evaluate(() => ({ on: RP.full.on(), tabs: document.getElementById('tabs').getBoundingClientRect().height }));
  await p.locator('.kp-k.go').click(); await wait(900);
  const k2 = await p.evaluate(() => ({ on: RP.full.on(), pad: RP.ui.sheetOpen() }));
  ok('the number pad ends Full view while it is open, and it comes back after it', !k1.on && k1.tabs > 40 && k2.on && !k2.pad, [k1, k2]);

  // Back, the tray as it was, and what asks for a card
  await p.evaluate(() => RoofApp.back()); await wait(500);
  const a1 = await p.evaluate(() => ({ on: RP.full.on(), screen: RP.app.state.screen, low: RP.app.trayLow(), sel: !!RP.app.state.sel, told: window.__full.slice() }));
  await p.evaluate(() => { RP.app.select(null); RP.app.trayLow(true); RP.full.to(true); }); await wait(400); await p.locator('#btnFull').click(); await wait(400);
  const a2 = await p.evaluate(() => ({ on: RP.full.on(), low: RP.app.trayLow(), top: document.querySelector('.topbar').getBoundingClientRect().height }));
  await p.evaluate(() => { RP.full.to(true); RP.app.select({ kind: 'block', id: RP.app.state.res.W.house.id }); }); await wait(400);
  const a3 = await p.evaluate(() => ({ on: RP.full.on(), low: RP.app.trayLow(), card: !!document.querySelector('#tray .cards') }));
  ok('the Back key ends Full view and not the plan; the tray stands as it stood before', !a1.on && a1.screen === 'edit' && !a1.low && a1.sel && a1.told[a1.told.length - 1] === false && !a2.on && a2.low && a2.top >= 50, [a1, a2]);
  ok('a thing asked for from a list ends it, and its card is there', !a3.on && !a3.low && a3.card, a3);
  await p.evaluate(() => { RP.app.select(null); RP.full.to(true); }); await wait(300); await p.evaluate(() => RP.app.showHome()); await wait(500);
  ok('the plan left, Full view is over', await p.evaluate(() => !RP.full.on() && window.__full[window.__full.length - 1] === false && !document.getElementById('home').hidden));
};
module.exports = { name: 'full700', seconds: 60, flow };

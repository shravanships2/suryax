/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved. */
/* 7.0.0: no digit is ever lost. The numbers of a run typed one after the other without a pause, the next one 0, 40, 80, 160 and 300 ms after Next while the plan of the number before
   is still being worked out, by real touches, on a fast and on a four times slower page; the keys of all pads of a run at one place; the question "Outside the usual range" ends with
   the next key (found by hand on build 7.0.0's first steps: "11890" came in as 1,890, in silence). */
const flow = async (T, KIT) => {
  const { p, wait } = T, { ok } = KIT, cdp = await p.context().newCDPSession(p);
  const at = (k) => p.evaluate((k) => { const n = [...document.querySelectorAll('.sheet.kpad.in .kp-k')].filter((x) => x.dataset.key === k).pop(), r = n && n.getBoundingClientRect(); return r ? [r.left + r.width / 2, r.top + r.height / 2] : null; }, k);
  const keys = async () => { const K = {}; for (const k of '0123456789') K[k] = await at(k); K.next = await at('done'); return K; };
  // a touch as it comes from the glass: not waited for, so that the next one can come while the page is still busy
  const press = (q) => { cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: q[0], y: q[1], id: 0 }] }).catch(() => {}); return cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }).catch(() => {}); };
  const typed = async (K, list, gap) => { for (const n of list) { for (const c of String(n)) { press(K[c]); await p.waitForTimeout(Math.min(60, 12 + gap / 3)); } press(K.next); await p.waitForTimeout(gap); } };
  const pad = () => p.waitForFunction(() => { const s = [...document.querySelectorAll('.sheet.kpad.in')].pop(); return s && !RP.ui.typing() && !document.getAnimations().some((a) => a instanceof CSSTransition && a.playState === 'running'); }, null, { timeout: 60000 });
  const over = () => p.waitForFunction(() => !document.querySelector('.sheet.kpad') && !RP.ui.typing(), null, { timeout: 60000 }).then(() => true, () => false);
  const plan = async () => { await T.open(''); await p.evaluate(() => RP.app.newPlan({ customer: 'Test Digits', floors: 2, kw: 5, city: RP.cities.get('agra', RP.app.S), mobile: '', address: '' }, {})); await p.waitForFunction(() => RP.app.state.screen === 'edit' && RP.app.state.res && document.querySelector('[data-pick="concrete"]'), null, { timeout: 60000 }); await wait(900); };
  const roof = () => p.evaluate(() => { const b = RP.app.state.plan.blocks[0], q = b.pts; return [q[1][0] - q[0][0], q[2][1] - q[1][1], b.par && b.par.h, RP.app.state.plan.site.faces].join(); });
  for (const slow of [1, 4]) {
    const got = [];
    for (const gap of [0, 40, 80, 160, 300]) {
      if (slow > 1) await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
      await plan();
      await p.locator('[data-pick="concrete"]').click(); await pad();
      if (slow > 1) await cdp.send('Emulation.setCPUThrottlingRate', { rate: slow });
      const K = await keys(); await typed(K, [8840, 11890, 930, 95], gap); await over();
      got.push([gap, await roof()]);
    }
    ok('the roof typed without a pause, the next number 0 to 300 ms after Next: every digit is there' + (slow > 1 ? ', on a page ' + slow + ' times slower' : ''), got.every((x) => x[1] === '8840,11890,930,95'), got);
  }
  // the numbers of a thing just placed, its corner and its size changing the plan each time
  const things = [];
  for (const gap of [0, 80, 300]) {
    await p.evaluate(() => { const w = RP.app.state.res.W.list.find((x) => x.kind === 'mumty'); if (w) RP.build.del(w); }); await wait(300);
    await p.locator('#tray .tile[data-kind="mumty"]').click(); await wait(700);
    const s = await p.evaluate(() => { const H = RP.app.state.res.W.house, r = document.getElementById('view').getBoundingClientRect(), q = RP.scene.toScreen(H.inner[3][0], H.inner[3][1], H.top + H.par.h); return [r.left + q[0], r.top + q[1]]; });
    await T.tap(...s); await pad();
    await typed(await keys(), [2450, 4300, 2350], gap); await over();
    things.push([gap, await p.evaluate(() => { const w = RP.app.state.res.W.list.find((x) => x.kind === 'mumty'), q = w.b.pts, G = RP.geo; return [G.edge(G.ccw(q), 0).len, G.edge(G.ccw(q), 1).len, w.h, ...RP.plan.wallDists(RP.app.state.res.W, w).slice(0, 2).map((d) => Math.round(d.d))].join(); })]);
  }
  ok('the three numbers of a headroom in a corner, typed 0 to 300 ms after Next: all digits, and it stays in its corner', things.every((x) => x[1] === '2450,4300,2350,0,0'), things);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });

  // one element for the whole run, its keys at one place, whatever a number has beside it (chips, a link, feet)
  const seen = [], look = async () => { await pad(); seen.push(await p.evaluate(() => { const s = [...document.querySelectorAll('.sheet.kpad.in')].pop(); window.__pad = window.__pad && window.__pad.isConnected ? window.__pad : s; return { same: window.__pad === s, name: s.querySelector('h2').textContent, beside: s.querySelectorAll('.kp-pre .chip, .kp-link button').length, keys: [...s.querySelectorAll('.kp-k')].map((k) => { const r = k.getBoundingClientRect(); return [r.left, r.top, r.height].map(Math.round).join(':'); }).join(' ') }; })); };
  await p.evaluate(() => { window.__pad = null; }); await p.locator('#tray .tile[data-kind="tank"]').click(); await wait(600);
  await look(); for (let i = 0; i < 2; i++) { await p.evaluate(() => { const l = [...document.querySelectorAll('.sheet.kpad.in .kp-k')]; (l.find((k) => k.dataset.key === 'skip') || l.find((k) => k.dataset.key === 'done')).click(); }); await wait(300); await look(); }
  ok('the pads of a run are one pad and its keys keep their place, with chips, with a link and with neither', seen.length === 3 && seen.every((x) => x.same && x.keys === seen[0].keys) && seen.some((x) => x.beside > 2) && seen.some((x) => x.beside === 1), seen);
  await p.evaluate(() => RoofApp.back()); await wait(500);

  // the question for a number far from usual: a key ends it and begins the number anew; past the limit there is nothing to keep
  await p.evaluate(() => RP.adding.runRoof('w', true)); await pad();
  const type = async (l) => { for (const k of l) await p.evaluate((k) => [...document.querySelectorAll('.sheet.kpad.in .kp-k')].find((x) => x.dataset.key === k).click(), k); await wait(250); };
  const now = () => p.evaluate(() => { const a = document.querySelector('.sheet.kpad.in .kp-ask'); return { ask: !!a && !a.hidden, keep: a && !a.hidden ? a.querySelector('[data-act="keep"]').textContent : '', num: document.querySelector('.sheet.kpad.in .kp-num').textContent }; });
  await type(['1', '8', '9', '0', 'done']); const a = await now(); await type(['9', '3']); const b = await now(); await type(['0', '0', '0', '0', '0', 'done']); const c = await now();
  ok('Outside the usual range: Keep 1,890 mm; the next key closes the question and begins the number anew', a.ask && a.keep === 'Keep 1,890 mm' && !b.ask && b.num === '93 mm', [a, b]);
  ok('a number past the limit has no Keep; numbers have one form', !c.ask && c.num === '93,00,000 mm', c);
  await p.evaluate(() => RoofApp.back()); await wait(400);
  ok('closed without Done, the roof is as it was', (await roof()) === '8840,11890,930,95', await roof());
};
module.exports = { name: 'digits700', seconds: 150, flow };

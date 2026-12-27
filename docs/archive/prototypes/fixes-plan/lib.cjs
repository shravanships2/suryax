/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved.
   Developed by Shravan Chaudhary for ST Green Energy, Agra. Proprietary software:
   not for copying or redistribution without his written permission. */
/* Trials of the fifth paper (docs/fixes-plan-proposal.md, 15 Dec 2026). Not part of the app.
   A phone-size Chrome on the app served locally (node tools/serve.mjs 8770), with fingers as the app's own finger
   tests make them (test/ui/fingers.cjs): open(query) gives tap, drag, press (the number pad), cell (a card's cell),
   block (where a thing of ours is and what PL.clash says of it), shot.
   Run a trial: NODE_PATH=/opt/node-tools/node_modules node repro-edits.cjs <outdir> */
const { chromium, devices } = require('playwright');
const fs = require('fs'), path = require('path');
exports.open = async (query, o) => {
  o = o || {};
  const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const ctx = await browser.newContext({ ...devices['Pixel 7'], deviceScaleFactor: o.scale || 2 });
  const p = await ctx.newPage();
  p.setDefaultTimeout(20000);
  p.on('pageerror', (e) => console.log('pageerror', e.message));
  const cdp = await ctx.newCDPSession(p);
  const touch = (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map(([x, y], i) => ({ x, y, id: i })) });
  const wait = (ms) => p.waitForTimeout(ms);
  await p.goto('http://localhost:' + (o.port || 8770) + '/index.html?' + query);
  await p.waitForFunction(() => window.RP && RP.app && RP.app.state.res && !RP.app.state.busy && RP.app.state.res.count > 0, null, { timeout: 60000 });
  await wait(o.settle || 2500);
  const T = {
    browser, p, wait, touch,
    tap: async (x, y) => { await touch('touchStart', [[x, y]]); await wait(40); await touch('touchEnd', []); await wait(420); },
    drag: async (x0, y0, x1, y1, n = 14, hold = 0) => {
      await touch('touchStart', [[x0, y0]]); await wait(40 + hold);
      for (let i = 1; i <= n; i++) { await touch('touchMove', [[x0 + ((x1 - x0) * i) / n, y0 + ((y1 - y0) * i) / n]]); await wait(22); }
      await touch('touchEnd', []); await wait(700);
    },
    scr: (x, y, z) => p.evaluate(([x, y, z]) => { const r = document.getElementById('view').getBoundingClientRect(), s = RP.scene.toScreen(x, y, z); return s ? [r.left + s[0], r.top + s[1]] : null; }, [x, y, z]),
    idle: () => p.waitForFunction(() => RP.app.state.res && !RP.app.state.busy, null, { timeout: 30000 }),
    press: async (keys) => { for (const k of keys) await p.locator('.kp-k', { hasText: new RegExp('^' + k.replace(/[.'+]/g, '\\$&') + '$') }).first().click(); await p.locator('.kp-k.go').click(); await wait(600); },
    cell: (label) => p.locator('.cards .cd', { has: p.locator('small', { hasText: new RegExp('^' + label) }) }).first(),
    shot: async (file) => { await p.screenshot({ path: file, type: 'jpeg', quality: 88 }); console.log('shot', path.basename(file)); },
    block: (kind) => p.evaluate((kind) => { const W = RP.app.state.res.W, w = W.list.find((x) => x.kind === kind && x.own); if (!w) return null; const P = w.parent ? W.by.get(w.parent) : null, r = (q) => q.map((v) => v.map(Math.round));
      const cl = RP.plan.clash(W, w.poly, w.parent, [w.id], { room: !!w.k.room, wallsOnly: RP.plan.soft(w) });
      return { id: w.id, poly: r(w.poly), bb: w.bb.map(Math.round), on: w.parent, onLabel: P && P.label, clash: cl ? (cl.wall ? 'wall of ' + cl.wall.label : 'block ' + (cl.block && cl.block.label)) : null }; }, kind),
    cells: () => p.evaluate(() => [...document.querySelectorAll('.cards .cd')].map((x) => x.innerText.replace(/\s*\n\s*/g, ' | ').slice(0, 90))),
    handles: () => p.evaluate(() => [...document.querySelectorAll('.hd')].map((n) => { const r = n.getBoundingClientRect(); return { cls: n.className, x: r.left + r.width / 2, y: r.top + r.height / 2 }; })),
    close: () => browser.close(),
  };
  return T;
};
